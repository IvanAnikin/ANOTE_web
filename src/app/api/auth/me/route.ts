import type { NextRequest } from "next/server";
import { authenticate, json } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await authenticate(request);
  if (user instanceof Response) return user;
  return json({ email: user.email, display_name: user.displayName, clinic: user.clinic, edition: user.edition });
}
