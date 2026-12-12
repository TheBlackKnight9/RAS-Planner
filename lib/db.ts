import { Pool } from "pg"

const globalForPg = globalThis as unknown as {
  rasPgPool?: Pool
  rasSchemaPromise?: Promise<void>
}

export const DEFAULT_PROFILE_ID = "default"

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not configured.")
  }

  if (!globalForPg.rasPgPool) {
    globalForPg.rasPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  }

  return globalForPg.rasPgPool
}

export async function ensureSchema(): Promise<void> {
  if (!globalForPg.rasSchemaPromise) {
    globalForPg.rasSchemaPromise = (async () => {
      const pool = getPool()
      await pool.query(`
        CREATE TABLE IF NOT EXISTS ras_users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS ras_profiles (
          profile_id TEXT PRIMARY KEY,
          seeded BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS ras_concept_progress (
          profile_id TEXT NOT NULL,
          concept_key TEXT NOT NULL,
          status TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, concept_key)
        );

        CREATE TABLE IF NOT EXISTS ras_topic_order_progress (
          profile_id TEXT NOT NULL,
          topic_id TEXT NOT NULL,
          status TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, topic_id)
        );

        CREATE TABLE IF NOT EXISTS ras_syllabus_progress (
          profile_id TEXT NOT NULL,
          bullet_id TEXT NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, bullet_id)
        );

        CREATE TABLE IF NOT EXISTS ras_daily_progress (
          profile_id TEXT NOT NULL,
          day_id TEXT NOT NULL,
          status TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, day_id)
        );

        CREATE TABLE IF NOT EXISTS ras_subject_overrides (
          profile_id TEXT NOT NULL,
          subject_id TEXT NOT NULL,
          study_hours INTEGER NOT NULL,
          ease INTEGER NOT NULL,
          expected_accuracy DOUBLE PRECISION NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (profile_id, subject_id)
        );

        CREATE TABLE IF NOT EXISTS ras_mock_logs (
          id TEXT PRIMARY KEY,
          profile_id TEXT NOT NULL,
          label TEXT NOT NULL,
          test_date TEXT NOT NULL,
          correct INTEGER NOT NULL,
          wrong INTEGER NOT NULL,
          option_e INTEGER NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
    })().catch((err) => {
      globalForPg.rasSchemaPromise = undefined
      throw err
    })
  }

  await globalForPg.rasSchemaPromise
}

export async function ensureProfileSeeded(
  profileId: string = DEFAULT_PROFILE_ID
): Promise<void> {
  await ensureSchema()
  const pool = getPool()

  const existing = await pool.query<{ seeded: boolean }>(
    `SELECT seeded FROM ras_profiles WHERE profile_id = $1`,
    [profileId]
  )

  if (existing.rowCount === 0) {
    await pool.query(
      `INSERT INTO ras_profiles (profile_id, seeded) VALUES ($1, TRUE)
       ON CONFLICT (profile_id) DO NOTHING`,
      [profileId]
    )
    await pool.query(
      `INSERT INTO ras_mock_logs (id, profile_id, label, test_date, correct, wrong, option_e)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [
        `sample-1-${profileId}`,
        profileId,
        "Excel Sample Benchmark",
        "2026-12-14",
        90,
        30,
        30,
      ]
    )
  } else if (!existing.rows[0].seeded) {
    await pool.query(
      `UPDATE ras_profiles SET seeded = TRUE WHERE profile_id = $1`,
      [profileId]
    )
  }
}

export interface GuestImportPayload {
  conceptStatuses?: Record<string, string>
  topicOrderStatuses?: Record<string, string>
  syllabusDone?: Record<string, boolean>
  dayStatuses?: Record<string, string>
  subjectOverrides?: Record<
    string,
    { studyHours?: number; ease?: number; expectedAccuracy?: number }
  >
  mockLogs?: Array<{
    id?: string
    label?: string
    date?: string
    correct?: number
    wrong?: number
    optionE?: number
  }>
}

export async function importGuestProgress(
  profileId: string,
  payload: GuestImportPayload
): Promise<void> {
  await ensureProfileSeeded(profileId)
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query("BEGIN")

    if (payload.conceptStatuses) {
      for (const [key, status] of Object.entries(payload.conceptStatuses)) {
        if (status === "In progress" || status === "Done") {
          await client.query(
            `INSERT INTO ras_concept_progress (profile_id, concept_key, status, updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (profile_id, concept_key)
             DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
            [profileId, key, status]
          )
        }
      }
    }

    if (payload.topicOrderStatuses) {
      for (const [id, status] of Object.entries(payload.topicOrderStatuses)) {
        if (status === "In progress" || status === "Done") {
          await client.query(
            `INSERT INTO ras_topic_order_progress (profile_id, topic_id, status, updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (profile_id, topic_id)
             DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
            [profileId, id, status]
          )
        }
      }
    }

    if (payload.syllabusDone) {
      for (const [bulletId, done] of Object.entries(payload.syllabusDone)) {
        if (done) {
          await client.query(
            `INSERT INTO ras_syllabus_progress (profile_id, bullet_id, done, updated_at)
             VALUES ($1, $2, TRUE, NOW())
             ON CONFLICT (profile_id, bullet_id)
             DO UPDATE SET done = TRUE, updated_at = NOW()`,
            [profileId, bulletId]
          )
        }
      }
    }

    if (payload.dayStatuses) {
      for (const [dayId, status] of Object.entries(payload.dayStatuses)) {
        if (status === "done" || status === "deferred") {
          await client.query(
            `INSERT INTO ras_daily_progress (profile_id, day_id, status, updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (profile_id, day_id)
             DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
            [profileId, dayId, status]
          )
        }
      }
    }

    if (payload.subjectOverrides) {
      for (const [subjectId, ov] of Object.entries(payload.subjectOverrides)) {
        if (ov) {
          const studyHours = Math.max(1, Math.min(500, Math.round(Number(ov.studyHours) || 1)))
          const ease = Math.max(1, Math.min(5, Math.round(Number(ov.ease) || 1)))
          const expectedAccuracy = Math.max(
            0,
            Math.min(1, Number(ov.expectedAccuracy) || 0)
          )
          await client.query(
            `INSERT INTO ras_subject_overrides (profile_id, subject_id, study_hours, ease, expected_accuracy, updated_at)
             VALUES ($1, $2, $3, $4, $5, NOW())
             ON CONFLICT (profile_id, subject_id)
             DO UPDATE SET study_hours = EXCLUDED.study_hours, ease = EXCLUDED.ease, expected_accuracy = EXCLUDED.expected_accuracy, updated_at = NOW()`,
            [profileId, subjectId, studyHours, ease, expectedAccuracy]
          )
        }
      }
    }

    if (Array.isArray(payload.mockLogs)) {
      for (const log of payload.mockLogs) {
        if (!log?.id || log.id === "sample-1") continue
        const scopedId = `${profileId}-${log.id}`
        await client.query(
          `INSERT INTO ras_mock_logs (id, profile_id, label, test_date, correct, wrong, option_e)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING`,
          [
            scopedId,
            profileId,
            String(log.label ?? "Practice Mock").slice(0, 120),
            String(log.date ?? "2026-12-14"),
            Math.max(0, Math.min(150, Math.round(Number(log.correct) || 0))),
            Math.max(0, Math.min(150, Math.round(Number(log.wrong) || 0))),
            Math.max(0, Math.min(150, Math.round(Number(log.optionE) || 0))),
          ]
        )
      }
    }

    await client.query("COMMIT")
  } catch (err) {
    await client.query("ROLLBACK")
    throw err
  } finally {
    client.release()
  }
}
