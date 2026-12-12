import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { ensureProfileSeeded, ensureSchema, getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

const VALID_STUDY_STATUSES = new Set(["Not started", "In progress", "Done"])
const VALID_DAY_STATUSES = new Set(["pending", "done", "deferred"])

export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null })
    }

    const profileId = user.id
    await ensureProfileSeeded(profileId)
    const pool = getPool()

    const [conceptsRes, topicsRes, syllabusRes, daysRes, overridesRes, mocksRes] =
      await Promise.all([
        pool.query<{ concept_key: string; status: string }>(
          `SELECT concept_key, status FROM ras_concept_progress WHERE profile_id = $1`,
          [profileId]
        ),
        pool.query<{ topic_id: string; status: string }>(
          `SELECT topic_id, status FROM ras_topic_order_progress WHERE profile_id = $1`,
          [profileId]
        ),
        pool.query<{ bullet_id: string; done: boolean }>(
          `SELECT bullet_id, done FROM ras_syllabus_progress WHERE profile_id = $1 AND done = TRUE`,
          [profileId]
        ),
        pool.query<{ day_id: string; status: string }>(
          `SELECT day_id, status FROM ras_daily_progress WHERE profile_id = $1`,
          [profileId]
        ),
        pool.query<{
          subject_id: string
          study_hours: number
          ease: number
          expected_accuracy: number
        }>(
          `SELECT subject_id, study_hours, ease, expected_accuracy FROM ras_subject_overrides WHERE profile_id = $1`,
          [profileId]
        ),
        pool.query<{
          id: string
          label: string
          test_date: string
          correct: number
          wrong: number
          option_e: number
        }>(
          `SELECT id, label, test_date, correct, wrong, option_e FROM ras_mock_logs WHERE profile_id = $1 ORDER BY created_at DESC`,
          [profileId]
        ),
      ])

    const conceptStatuses: Record<string, string> = {}
    for (const r of conceptsRes.rows) conceptStatuses[r.concept_key] = r.status

    const topicOrderStatuses: Record<string, string> = {}
    for (const r of topicsRes.rows) topicOrderStatuses[r.topic_id] = r.status

    const syllabusDone: Record<string, boolean> = {}
    for (const r of syllabusRes.rows) syllabusDone[r.bullet_id] = r.done

    const dayStatuses: Record<string, string> = {}
    for (const r of daysRes.rows) dayStatuses[r.day_id] = r.status

    const subjectOverrides: Record<
      string,
      { studyHours: number; ease: number; expectedAccuracy: number }
    > = {}
    for (const r of overridesRes.rows) {
      subjectOverrides[r.subject_id] = {
        studyHours: r.study_hours,
        ease: r.ease,
        expectedAccuracy: r.expected_accuracy,
      }
    }

    const mockLogs = mocksRes.rows.map((r) => ({
      id: r.id,
      label: r.label,
      date: r.test_date,
      correct: r.correct,
      wrong: r.wrong,
      optionE: r.option_e,
    }))

    return NextResponse.json({
      authenticated: true,
      user,
      conceptStatuses,
      topicOrderStatuses,
      syllabusDone,
      dayStatuses,
      subjectOverrides,
      mockLogs,
    })
  } catch (error) {
    console.error("GET /api/progress failed:", error)
    return NextResponse.json(
      { error: "Failed to load progress from PostgreSQL" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: "Sign in required for cloud sync" }, { status: 401 })
    }

    const profileId = user.id
    await ensureSchema()
    const pool = getPool()
    const body = (await request.json()) as Record<string, unknown>
    const type = body?.type

    if (type === "concept") {
      const key = String(body.key ?? "")
      const status = String(body.status ?? "")
      if (!key || !VALID_STUDY_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid concept payload" }, { status: 400 })
      }
      if (status === "Not started") {
        await pool.query(
          `DELETE FROM ras_concept_progress WHERE profile_id = $1 AND concept_key = $2`,
          [profileId, key]
        )
      } else {
        await pool.query(
          `INSERT INTO ras_concept_progress (profile_id, concept_key, status, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (profile_id, concept_key)
           DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
          [profileId, key, status]
        )
      }
      return NextResponse.json({ ok: true })
    }

    if (type === "topicOrder") {
      const id = String(body.id ?? "")
      const status = String(body.status ?? "")
      if (!id || !VALID_STUDY_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid topicOrder payload" }, { status: 400 })
      }
      if (status === "Not started") {
        await pool.query(
          `DELETE FROM ras_topic_order_progress WHERE profile_id = $1 AND topic_id = $2`,
          [profileId, id]
        )
      } else {
        await pool.query(
          `INSERT INTO ras_topic_order_progress (profile_id, topic_id, status, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (profile_id, topic_id)
           DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
          [profileId, id, status]
        )
      }
      return NextResponse.json({ ok: true })
    }

    if (type === "syllabus") {
      const id = String(body.id ?? "")
      const done = Boolean(body.done)
      if (!id) {
        return NextResponse.json({ error: "Invalid syllabus payload" }, { status: 400 })
      }
      if (!done) {
        await pool.query(
          `DELETE FROM ras_syllabus_progress WHERE profile_id = $1 AND bullet_id = $2`,
          [profileId, id]
        )
      } else {
        await pool.query(
          `INSERT INTO ras_syllabus_progress (profile_id, bullet_id, done, updated_at)
           VALUES ($1, $2, TRUE, NOW())
           ON CONFLICT (profile_id, bullet_id)
           DO UPDATE SET done = TRUE, updated_at = NOW()`,
          [profileId, id]
        )
      }
      return NextResponse.json({ ok: true })
    }

    if (type === "day") {
      const dayId = String(body.dayId ?? "")
      const status = String(body.status ?? "")
      if (!dayId || !VALID_DAY_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid day payload" }, { status: 400 })
      }
      if (status === "pending") {
        await pool.query(
          `DELETE FROM ras_daily_progress WHERE profile_id = $1 AND day_id = $2`,
          [profileId, dayId]
        )
      } else {
        await pool.query(
          `INSERT INTO ras_daily_progress (profile_id, day_id, status, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (profile_id, day_id)
           DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
          [profileId, dayId, status]
        )
      }
      return NextResponse.json({ ok: true })
    }

    if (type === "subjectOverride") {
      const subjectId = String(body.subjectId ?? "")
      const ov = body.override as
        | { studyHours?: number; ease?: number; expectedAccuracy?: number }
        | undefined
      if (!subjectId || !ov) {
        return NextResponse.json({ error: "Invalid override payload" }, { status: 400 })
      }
      const studyHours = Math.max(1, Math.min(500, Math.round(Number(ov.studyHours) || 1)))
      const ease = Math.max(1, Math.min(5, Math.round(Number(ov.ease) || 1)))
      const expectedAccuracy = Math.max(
        0,
        Math.min(1, Number(ov.expectedAccuracy) || 0)
      )
      await pool.query(
        `INSERT INTO ras_subject_overrides (profile_id, subject_id, study_hours, ease, expected_accuracy, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (profile_id, subject_id)
         DO UPDATE SET study_hours = EXCLUDED.study_hours, ease = EXCLUDED.ease, expected_accuracy = EXCLUDED.expected_accuracy, updated_at = NOW()`,
        [profileId, subjectId, studyHours, ease, expectedAccuracy]
      )
      return NextResponse.json({ ok: true })
    }

    if (type === "resetOverrides") {
      await pool.query(
        `DELETE FROM ras_subject_overrides WHERE profile_id = $1`,
        [profileId]
      )
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: "Unsupported update type" }, { status: 400 })
  } catch (error) {
    console.error("PATCH /api/progress failed:", error)
    return NextResponse.json(
      { error: "Failed to save progress to PostgreSQL" },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    }

    const profileId = user.id
    await ensureSchema()
    const pool = getPool()
    const client = await pool.connect()
    try {
      await client.query("BEGIN")
      await client.query(`DELETE FROM ras_concept_progress WHERE profile_id = $1`, [profileId])
      await client.query(`DELETE FROM ras_topic_order_progress WHERE profile_id = $1`, [profileId])
      await client.query(`DELETE FROM ras_syllabus_progress WHERE profile_id = $1`, [profileId])
      await client.query(`DELETE FROM ras_daily_progress WHERE profile_id = $1`, [profileId])
      await client.query(`DELETE FROM ras_subject_overrides WHERE profile_id = $1`, [profileId])
      await client.query(`DELETE FROM ras_mock_logs WHERE profile_id = $1`, [profileId])
      await client.query(
        `INSERT INTO ras_mock_logs (id, profile_id, label, test_date, correct, wrong, option_e)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [`sample-1-${profileId}`, profileId, "Excel Sample Benchmark", "2026-12-14", 90, 30, 30]
      )
      await client.query("COMMIT")
    } catch (txError) {
      await client.query("ROLLBACK")
      throw txError
    } finally {
      client.release()
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("DELETE /api/progress failed:", error)
    return NextResponse.json(
      { error: "Failed to reset progress in PostgreSQL" },
      { status: 500 }
    )
  }
}
