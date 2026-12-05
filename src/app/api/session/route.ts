import { clearSessionCookie, createSessionCookie, getSession, isSameOrigin } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function status(authenticated: boolean, code = 200, cookie?: string): Response {
  const headers = new Headers({ "Cache-Control": "no-store", Vary: "Cookie" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json({ authenticated }, { status: code, headers });
}

export async function GET(request: Request): Promise<Response> {
  return status((await getSession(request)) !== null);
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return status(false, 403);
  if (await getSession(request)) return status(true);
  const cookie = createSessionCookie();
  return cookie ? status(true, 200, cookie) : status(false, 503);
}

export async function DELETE(request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return status(false, 403);
  return status(false, 200, clearSessionCookie());
}
