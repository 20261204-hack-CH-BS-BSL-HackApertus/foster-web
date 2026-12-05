import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sessionSecret } from "@/features/chat/server-config";

const COOKIE_NAME = "__Host-foster_demo";
const COOKIE_FLAGS = "Path=/; HttpOnly; Secure; SameSite=Strict";
const LIFETIME_SECONDS = 30 * 60;
const TOKEN = /^v1\.([A-Za-z0-9_-]{22})\.([0-9]{10})\.([A-Za-z0-9_-]{43})$/;

interface DemoSession {
  id: string;
  expiresAt: number;
}

function signature(secret: string, payload: string): string {
  return createHmac("sha256", secret).update("foster-demo-session\0").update(payload).digest("base64url");
}

function verify(token: string | undefined): DemoSession | null {
  const secret = sessionSecret();
  if (!secret || !token || token.length !== 80) return null;
  const fields = TOKEN.exec(token);
  if (!fields) return null;
  const [, id, expiry, received] = fields;
  const expected = signature(secret, `v1.${id}.${expiry}`);
  if (!timingSafeEqual(Buffer.from(received), Buffer.from(expected))) return null;
  const expiresAt = Number(expiry);
  const now = Math.floor(Date.now() / 1000);
  if (expiresAt <= now || expiresAt > now + LIFETIME_SECONDS) return null;
  return { id, expiresAt };
}

export async function getSession(request: Request): Promise<DemoSession | null> {
  const pairs = (request.headers.get("cookie") ?? "").split(";").map((entry) => entry.trim());
  const matches = pairs.filter((entry) => entry.startsWith(`${COOKIE_NAME}=`));
  return matches.length === 1 ? verify(matches[0].slice(COOKIE_NAME.length + 1)) : null;
}

export async function hasSession(): Promise<boolean> {
  const matches = (await cookies()).getAll(COOKIE_NAME);
  return matches.length === 1 && verify(matches[0].value) !== null;
}

export function createSessionCookie(): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + LIFETIME_SECONDS;
  const payload = `v1.${randomBytes(16).toString("base64url")}.${expiresAt}`;
  return `${COOKIE_NAME}=${payload}.${signature(secret, payload)}; Max-Age=${LIFETIME_SECONDS}; ${COOKIE_FLAGS}`;
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Max-Age=0; ${COOKIE_FLAGS}`;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || (fetchSite && fetchSite !== "same-origin")) return false;
  // Container Apps terminates TLS and preserves Host on the internal HTTP request.
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (origin === `https://${host}`) return true;
  const url = new URL(request.url);
  return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    && url.host === host && url.origin === origin;
}
