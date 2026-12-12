import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { ensureSchema, getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    }

    const profileId = user.id
    await ensureSchema()
    const pool = getPool()
    const body = (await request.json()) as {
      id?: string
      label?: string
      date?: string
      correct?: number
      wrong?: number
      optionE?: number
    }

    const id = String(body.id ?? `mock-${Date.now()}`)
    const label = String(body.label ?? "Practice Mock").slice(0, 120)
    const testDate = String(body.date ?? new Date().toISOString().slice(0, 10))
    const correct = Math.max(0, Math.min(150, Math.round(Number(body.correct) || 0)))
    const wrong = Math.max(0, Math.min(150, Math.round(Number(body.wrong) || 0)))
    const optionE = Math.max(0, Math.min(150, Math.round(Number(body.optionE) || 0)))

    await pool.query(
      `INSERT INTO ras_mock_logs (id, profile_id, label, test_date, correct, wrong, option_e)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         label = EXCLUDED.label,
         test_date = EXCLUDED.test_date,
         correct = EXCLUDED.correct,
         wrong = EXCLUDED.wrong,
         option_e = EXCLUDED.option_e`,
      [id, profileId, label, testDate, correct, wrong, optionE]
    )

    return NextResponse.json({
      ok: true,
      log: { id, label, date: testDate, correct, wrong, optionE },
    })
  } catch (error) {
    console.error("POST /api/progress/mocks failed:", error)
    return NextResponse.json(
      { error: "Failed to save mock test log" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 })
    }

    const profileId = user.id
    await ensureSchema()
    const pool = getPool()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "Missing mock log id" }, { status: 400 })
    }

    await pool.query(
      `DELETE FROM ras_mock_logs WHERE profile_id = $1 AND id = $2`,
      [profileId, id]
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("DELETE /api/progress/mocks failed:", error)
    return NextResponse.json(
      { error: "Failed to delete mock test log" },
      { status: 500 }
    )
  }
}
