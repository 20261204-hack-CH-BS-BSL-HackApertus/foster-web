import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
  const host = request.headers.get("host") ?? "";
  const socket = /^[a-z0-9.-]+(?::[0-9]{1,5})?$/i.test(host) ? ` wss://${host}` : "";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self'${socket}`,
    "media-src 'self' blob:", "worker-src 'self'", "object-src 'none'",
    "frame-src 'self' https://player.vimeo.com",
    "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|sw\\.js|manifest\\.json|icons/|offline).*)"],
};
