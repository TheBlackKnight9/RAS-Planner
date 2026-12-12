import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { attachSessionCookie, hashPassword } from "@/lib/auth"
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
      name?: string
      email?: string
      password?: string
      importState?: GuestImportPayload
    }

    const name = String(body.name ?? "").trim().slice(0, 80)
    const email = String(body.email ?? "").trim().toLowerCase()
    const password = String(body.password ?? "")

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      )
    }
    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      )
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      )
    }

    const existing = await pool.query<{ id: string }>(
      `SELECT id FROM ras_users WHERE email = $1`,
      [email]
    )
    if ((existing.rowCount ?? 0) > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      )
    }

    const userId = `usr_${crypto.randomUUID()}`
    const passwordHash = hashPassword(password)

    await pool.query(
      `INSERT INTO ras_users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)`,
      [userId, email, name, passwordHash]
    )

    if (body.importState) {
      await importGuestProgress(userId, body.importState)
    } else {
      await ensureProfileSeeded(userId)
    }

    const res = NextResponse.json({
      user: { id: userId, email, name },
    })
    attachSessionCookie(res, userId, request)
    return res
  } catch (error) {
    console.error("POST /api/auth/signup failed:", error)
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    )
  }
}
