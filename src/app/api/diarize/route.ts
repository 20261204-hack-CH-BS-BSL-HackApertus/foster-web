import { diarizationConfig } from "@/features/chat/server-config";
import { getSession, isSameOrigin } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WAV_HEADER = 44;
const MAX_CLIP_BYTES = WAV_HEADER + 30 * 16_000 * 2;
const MAX_RESULT_BYTES = 256 * 1024;
const MODEL = "nvidia/Nemotron-3-Diarization";
const headers = { "Cache-Control": "no-store", Vary: "Cookie" };
const activeSessions = new Set<string>();
let starts: { session: string; time: number }[] = [];

function fail(status: number, error: string) {
  return Response.json({ error }, { status, headers });
}

function admit(session: string) {
  const now = Date.now();
  starts = starts.filter(({ time }) => now - time < 60_000);
  if (
    activeSessions.has(session) || activeSessions.size >= 2 || starts.length >= 12 ||
    starts.filter((start) => start.session === session).length >= 4
  ) return false;
  activeSessions.add(session);
  starts.push({ session, time: now });
  return true;
}

class SizeLimit extends Error {}

async function readBounded(
  message: Request | Response, limit: number, signal: AbortSignal,
): Promise<Uint8Array<ArrayBuffer>> {
  const declared = message.headers.get("content-length");
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > limit)) {
    void message.body?.cancel().catch(() => undefined);
    throw new SizeLimit();
  }
  if (!message.body) throw new Error("Missing body");
  signal.throwIfAborted();
  const reader = message.body.getReader();
  const stopReading = () => { void reader.cancel().catch(() => undefined); };
  signal.addEventListener("abort", stopReading, { once: true });
  const bytes = new Uint8Array(limit);
  let used = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      if (value.byteLength > limit - used) { stopReading(); throw new SizeLimit(); }
      bytes.set(value, used);
      used += value.byteLength;
    }
  } finally {
    signal.removeEventListener("abort", stopReading);
    reader.releaseLock();
  }
  return bytes.subarray(0, used);
}

function durationMs(wav: Uint8Array) {
  const payload = wav.byteLength - WAV_HEADER;
  if (payload <= 0 || payload % 2 !== 0) return null;
  const data = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  const tag = (start: number) => String.fromCharCode(...wav.subarray(start, start + 4));
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE" || tag(12) !== "fmt " || tag(36) !== "data") return null;
  if (data.getUint32(4, true) !== wav.byteLength - 8 || data.getUint32(40, true) !== payload) return null;
  if (
    data.getUint32(16, true) !== 16 || data.getUint16(20, true) !== 1 ||
    data.getUint16(22, true) !== 1 || data.getUint32(24, true) !== 16_000 ||
    data.getUint32(28, true) !== 32_000 || data.getUint16(32, true) !== 2 ||
    data.getUint16(34, true) !== 16
  ) return null;
  return payload / 32;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function integer(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function validatedResult(value: unknown, clipMs: number) {
  if (!record(value) || value.model !== MODEL || !integer(value.duration_ms) ||
      value.duration_ms < 0 || value.duration_ms > 30_000 || Math.abs(value.duration_ms - clipMs) > 1 ||
      !integer(value.speakers) || value.speakers < 0 || value.speakers > 8 || !Array.isArray(value.turns)) return null;
  const turns: { speaker: string; start_ms: number; end_ms: number }[] = [];
  for (const turn of value.turns) {
    if (!record(turn) || typeof turn.speaker !== "string" || !/^speaker_[0-7]$/.test(turn.speaker) ||
        !integer(turn.start_ms) || !integer(turn.end_ms) ||
        turn.start_ms < 0 || turn.end_ms <= turn.start_ms || turn.end_ms > value.duration_ms) return null;
    turns.push({ speaker: turn.speaker, start_ms: turn.start_ms, end_ms: turn.end_ms });
  }
  if (new Set(turns.map((turn) => turn.speaker)).size !== value.speakers) return null;
  return { model: MODEL, duration_ms: value.duration_ms, speakers: value.speakers, turns };
}

export async function GET(request: Request) {
  const authenticated = await getSession(request);
  return Response.json({ available: Boolean(authenticated && diarizationConfig()) }, {
    status: authenticated ? 200 : 401, headers,
  });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "origin");
  const session = await getSession(request);
  if (!session) return fail(401, "session");
  const config = diarizationConfig();
  if (!config) return fail(503, "unavailable");
  if (request.headers.get("content-type")?.trim().toLowerCase() !== "audio/wav" ||
      (request.headers.get("content-encoding") ?? "identity") !== "identity") return fail(415, "format");
  if (!admit(session.id)) return fail(429, "busy");
  const timeout = AbortSignal.timeout(90_000);
  const signal = AbortSignal.any([request.signal, timeout]);
  try {
    let audio: Uint8Array<ArrayBuffer>;
    try {
      audio = await readBounded(request, MAX_CLIP_BYTES, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      return error instanceof SizeLimit ? fail(413, "size") : fail(400, "audio");
    }
    const clipMs = durationMs(audio);
    if (clipMs === null) return fail(400, "audio");
    const response = await fetch(new URL("/v1/diarize", config.origin), {
      method: "POST", body: audio, signal, redirect: "error", cache: "no-store",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "audio/wav", Accept: "application/json" },
    });
    if (!response.ok || response.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      await response.body?.cancel();
      return response.status === 429 ? fail(429, "busy") : fail(502, "service");
    }
    const bytes = await readBounded(response, MAX_RESULT_BYTES, signal);
    const result = validatedResult(JSON.parse(new TextDecoder().decode(bytes)), clipMs);
    return result ? Response.json(result, { headers }) : fail(502, "response");
  } catch {
    if (request.signal.aborted) return fail(499, "cancelled");
    return timeout.aborted ? fail(504, "timeout") : fail(502, "service");
  } finally {
    activeSessions.delete(session.id);
  }
}
