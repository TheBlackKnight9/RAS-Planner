import { NextResponse } from "next/server"
import { attachSessionCookie, verifyPassword } from "@/lib/auth"
import {
  ensureProfileSeeded,
  ensureSchema,
  getPool,
  GuestImportPayload,
  importGuestProgress,
} from "@/lib/db"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    await ensureSchema()
    const pool = getPool()
    const body = (await request.json()) as {
      email?: string
      password?: string
      importState?: GuestImportPayload
    }

    const email = String(body.email ?? "").trim().toLowerCase()
    const password = String(body.password ?? "")

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      )
    }

    const resUser = await pool.query<{
      id: string
      email: string
      name: string
      password_hash: string
    }>(
      `SELECT id, email, name, password_hash FROM ras_users WHERE email = $1`,
      [email]
    )

    if (resUser.rowCount === 0) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      )
    }

    const userRow = resUser.rows[0]
    if (!verifyPassword(password, userRow.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      )
    }

    if (body.importState) {
      await importGuestProgress(userRow.id, body.importState)
    } else {
      await ensureProfileSeeded(userRow.id)
    }

    const res = NextResponse.json({
      user: { id: userRow.id, email: userRow.email, name: userRow.name },
    })
    attachSessionCookie(res, userRow.id, request)
    return res
  } catch (error) {
    console.error("POST /api/auth/login failed:", error)
    return NextResponse.json(
      { error: "Failed to sign in." },
      { status: 500 }
    )
  }
}
