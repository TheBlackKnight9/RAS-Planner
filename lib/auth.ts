import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { ensureSchema, getPool } from "./db"

export const SESSION_COOKIE_NAME = "ras_session"
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days

export interface AuthUser {
  id: string
  email: string
  name: string
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "ras-planner-fallback-dev-secret"
  )
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex")
  const hash = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":")
  if (parts.length !== 2) return false
  const [salt, originalHex] = parts
  const derived = crypto.scryptSync(password, salt, 64)
  const originalBuf = Buffer.from(originalHex, "hex")
  if (derived.length !== originalBuf.length) return false
  return crypto.timingSafeEqual(derived, originalBuf)
}

function signTokenPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadB64)
    .digest("base64url")
}

export function createSessionToken(userId: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS
  const payloadB64 = Buffer.from(JSON.stringify({ uid: userId, exp })).toString(
    "base64url"
  )
  const sig = signTokenPayload(payloadB64)
  return `${payloadB64}.${sig}`
}

export function verifySessionToken(token: string): { uid: string } | null {
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [payloadB64, sig] = parts
  const expectedSig = signTokenPayload(payloadB64)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { uid?: string; exp?: number }
    if (!decoded.uid || !decoded.exp) return null
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null
    return { uid: decoded.uid }
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
    if (!token) return null
    const verified = verifySessionToken(token)
    if (!verified) return null

    await ensureSchema()
    const pool = getPool()
    const res = await pool.query<AuthUser>(
      `SELECT id, email, name FROM ras_users WHERE id = $1`,
      [verified.uid]
    )
    if (res.rowCount === 0) return null
    return res.rows[0]
  } catch {
    return null
  }
}

function isHttpsRequest(request?: Request): boolean {
  if (!request) return process.env.NODE_ENV === "production"
  const proto = request.headers.get("x-forwarded-proto")
  if (proto) return proto.split(",")[0].trim() === "https"
  try {
    return new URL(request.url).protocol === "https:"
  } catch {
    return false
  }
}

export function attachSessionCookie(
  res: NextResponse,
  userId: string,
  request?: Request
): void {
  const token = createSessionToken(userId)
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export function clearSessionCookie(res: NextResponse, request?: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  })
}
