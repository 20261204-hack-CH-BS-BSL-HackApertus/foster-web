import { openSpeakerSocket } from "./live-socket";
import type { Locale } from "./protocol";

const endpoint = "/api/diarize/live";
const bytesPerSecond = 32_000;
const frameMs = 10;
const requestTimeout = 30_000;
const common: RequestInit = { mode: "same-origin", credentials: "same-origin", cache: "no-store", redirect: "error" };
const transcriptionLanguages: ReadonlySet<Locale> = new Set(["en", "es", "de", "fr", "it"]);

export type LiveTranscript = { status: "interim" | "final"; text: string } | { status: "error" };
export interface LiveCapabilities { available: boolean; transcription: boolean }

export interface SpeakerFrames {
  start_ms: number;
  frame_ms: number;
  activity: number[][];
  final: boolean;
  next_seq: number;
  transcript?: LiveTranscript;
}

export class SpeakerStreamError extends Error {
  readonly status: number;
  constructor(status: number, code = "speaker_stream_failed") {
    super(code);
    this.name = "SpeakerStreamError";
    this.status = status;
  }
}

function secureBrowser(): boolean {
  if (typeof window === "undefined" || !window.isSecureContext) return false;
  const { protocol, hostname } = window.location;
  return protocol === "https:" || (protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(hostname));
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function json(init: RequestInit, maxBytes: number): Promise<unknown> {
  const response = await fetch(endpoint, { ...common, ...init });
  if (!response.ok || !response.body || response.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    void response.body?.cancel().catch(() => undefined);
    throw new SpeakerStreamError(response.ok ? 0 : response.status);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode()) as unknown;
      size += value.byteLength;
      if (size > maxBytes) throw new SpeakerStreamError(0, "invalid_speaker_response");
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export async function getLiveCapabilities(signal: AbortSignal): Promise<LiveCapabilities> {
  const unavailable = { available: false, transcription: false };
  if (!secureBrowser() || signal.aborted) return unavailable;
  try {
    const body = await json({ signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) }, 1024);
    if (!object(body) || body.available !== true) return unavailable;
    return { available: true, transcription: body.transcription === true };
  } catch { return unavailable; }
}

export async function hasLiveSpeakers(signal: AbortSignal): Promise<boolean> {
  return (await getLiveCapabilities(signal)).available;
}

function release(handle: string): void {
  // A fresh signal lets cleanup proceed after the caller has cancelled capture.
  void fetch(endpoint, {
    ...common, method: "DELETE", headers: { "X-Foster-Handle": handle },
    keepalive: true, signal: AbortSignal.timeout(5000),
  }).then((response) => response.body?.cancel()).catch(() => undefined);
}

function checkedTranscript(value: unknown, final: boolean): LiveTranscript | undefined {
  if (value === undefined && !final) return undefined;
  const expected = final ? "final" : "interim";
  if (object(value) && value.status === expected && typeof value.text === "string" && value.text.length <= 1800) {
    return { status: expected, text: value.text };
  }
  return { status: "error" };
}

function checkedFrames(body: unknown, sequence: number, confirmedMs: number, submittedBytes: number, final: boolean, transcribing: boolean): SpeakerFrames {
  if (!object(body) || body.start_ms !== confirmedMs || body.frame_ms !== frameMs || body.final !== final
    || body.next_seq !== sequence + 1 || !Array.isArray(body.activity)) {
    throw new SpeakerStreamError(0, "invalid_speaker_response");
  }
  const activity = body.activity;
  const lastMs = confirmedMs + activity.length * frameMs;
  const audioMs = Math.floor(submittedBytes / (bytesPerSecond * frameMs / 1000)) * frameMs;
  if (lastMs > audioMs || (final && lastMs !== audioMs) || !activity.every(
    (row: unknown): row is number[] => Array.isArray(row) && row.length === 8 &&
      row.every((p: unknown) => typeof p === "number" && Number.isFinite(p) && p >= 0 && p <= 1),
  )) throw new SpeakerStreamError(0, "invalid_speaker_response");
  const frames: SpeakerFrames = { start_ms: confirmedMs, frame_ms: frameMs, activity, final, next_seq: sequence + 1 };
  if (transcribing) {
    const transcript = checkedTranscript(body.transcript, final);
    if (transcript) frames.transcript = transcript;
  }
  return frames;
}

interface SpeakerStream {
  send(pcm: ArrayBuffer, final?: boolean): Promise<SpeakerFrames>;
  close(): void;
}

export async function openSpeakerStream(signal: AbortSignal, language?: Locale): Promise<SpeakerStream> {
  signal.throwIfAborted();
  if (!secureBrowser()) throw new SpeakerStreamError(0, "secure_context_required");
  if (language !== undefined && !transcriptionLanguages.has(language)) throw new SpeakerStreamError(400, "invalid_transcription_language");

  const socket = await openSpeakerSocket(signal, (status) => new SpeakerStreamError(status), language);
  signal.throwIfAborted();
  if (socket) {
    return session(signal, language !== undefined, (pcm, final, sequence) => socket.send(pcm, final, sequence), () => socket.close());
  }

  // An abort can race an accepted start. Read its bounded response and release
  // the resulting handle even when the caller has already left the page.
  const opening = json({
    method: "POST", headers: { "X-Foster-Action": "start", ...(language && { "X-Foster-Transcription-Language": language }) },
    signal: AbortSignal.timeout(requestTimeout),
  }, 2048).then((body) => {
    if (!object(body) || typeof body.handle !== "string" || !/^[a-f0-9]{32}$/.test(body.handle) || body.next_seq !== 0) {
      throw new SpeakerStreamError(0, "invalid_speaker_response");
    }
    return body.handle;
  });
  let rejectAbort!: (reason: unknown) => void;
  const cancelled = new Promise<never>((_, reject) => { rejectAbort = reject; });
  const abortOpen = () => rejectAbort(signal.reason);
  signal.addEventListener("abort", abortOpen, { once: true });
  let handle: string;
  try {
    handle = await Promise.race([opening, cancelled]);
  } catch (error) {
    if (signal.aborted) {
      void opening.then(release).catch(() => undefined);
      signal.throwIfAborted();
    }
    if (error instanceof SpeakerStreamError) throw error;
    throw new SpeakerStreamError(0);
  } finally { signal.removeEventListener("abort", abortOpen); }

  return session(signal, language !== undefined, (pcm, final, sequence, lifetime) => json({
    method: "POST", signal: AbortSignal.any([lifetime, AbortSignal.timeout(requestTimeout)]),
    headers: {
      "X-Foster-Action": final ? "final" : "chunk", "X-Foster-Handle": handle,
      "X-Foster-Sequence": String(sequence), "Content-Type": "application/octet-stream",
    }, body: pcm,
  }, 768 * 1024), () => release(handle));
}

function session(
  signal: AbortSignal,
  transcribing: boolean,
  exchange: (pcm: ArrayBuffer, final: boolean, sequence: number, lifetime: AbortSignal) => Promise<unknown>,
  dispose: () => void,
): SpeakerStream {
  let sequence = 0;
  let submittedBytes = 0;
  let confirmedMs = 0;
  let closed = false;
  let busy = false;
  const lifetime = new AbortController();
  function close() {
    if (closed) return;
    closed = true;
    signal.removeEventListener("abort", close);
    lifetime.abort();
    dispose();
  }
  signal.addEventListener("abort", close, { once: true });
  if (signal.aborted) { close(); signal.throwIfAborted(); }

  async function send(pcm: ArrayBuffer, final = false): Promise<SpeakerFrames> {
    if (closed || busy) throw new SpeakerStreamError(409, "speaker_stream_state");
    const length = pcm.byteLength;
    if (length % 2 || length > bytesPerSecond || (!length && !final) || length + submittedBytes > bytesPerSecond * 30) {
      throw new SpeakerStreamError(400, "invalid_audio_chunk");
    }
    busy = true;
    try {
      const body = await exchange(pcm, final, sequence, lifetime.signal);
      lifetime.signal.throwIfAborted();
      const frames = checkedFrames(body, sequence, confirmedMs, submittedBytes + length, final, transcribing);
      sequence = frames.next_seq;
      submittedBytes += length;
      confirmedMs += frames.activity.length * frameMs;
      if (final) { closed = true; signal.removeEventListener("abort", close); }
      return frames;
    } catch (error) {
      // The upstream may have consumed this sequence even if its reply was lost.
      close();
      if (signal.aborted) signal.throwIfAborted();
      if (error instanceof SpeakerStreamError || (error instanceof DOMException && error.name === "AbortError")) throw error;
      throw new SpeakerStreamError(0);
    } finally { busy = false; }
  }
  return { send, close };
}
