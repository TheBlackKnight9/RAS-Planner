import { NextResponse } from "next/server"
import { clearSessionCookie } from "@/lib/auth"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const res = NextResponse.json({ ok: true })
  clearSessionCookie(res, request)
  return res
}
