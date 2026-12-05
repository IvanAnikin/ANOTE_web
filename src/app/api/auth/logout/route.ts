import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-core";
import { clearSignedInHintCookie } from "@/lib/auth-hint";
import { json, sessionCookieOptions } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: NextRequest) {
  const response = json({ ok: true });
  const { secure } = sessionCookieOptions();
  response.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
  );
  response.headers.append("Set-Cookie", clearSignedInHintCookie(secure));
  return response;
}
