import { randomBytes } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { LiveTranscription } from './live-transcription';

type Service = { origin: string; token: string };
const chunkLimit = 32_000;
const audioLimit = 30 * chunkLimit;
const frameBytes = 320;
const idleMs = 30_000;
const lifetimeMs = 120_000;

export class LiveError extends Error {
  readonly status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function boundedBytes(message: Request | Response, limit: number, signal: AbortSignal) {
  signal.throwIfAborted();
  const declared = message.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > limit)) {
    void message.body?.cancel().catch(() => undefined);
    throw new LiveError(413, 'size');
  }
  const reader = message.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const stop = () => { void reader.cancel().catch(() => undefined); };
  signal.addEventListener('abort', stop, { once: true });
  const buffer = new Uint8Array(limit);
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) return buffer.subarray(0, offset);
      if (value.length > limit - offset) { stop(); throw new LiveError(413, 'size'); }
      buffer.set(value, offset);
      offset += value.length;
    }
  } finally {
    signal.removeEventListener('abort', stop);
    reader.releaseLock();
  }
}

async function serviceCall(config: Service, path: string, method: string, signal: AbortSignal, body?: Uint8Array<ArrayBuffer>, responseLimit = 144_000) {
  const headers = new Headers({ Authorization: `Bearer ${config.token}`, Accept: 'application/json' });
  if (body) headers.set('Content-Type', 'application/octet-stream');
  const response = await fetch(new URL(path, config.origin), {
    method, headers, body, signal, redirect: 'error', cache: 'no-store', credentials: 'omit',
  });
  if (!response.ok) {
    void response.body?.cancel().catch(() => undefined);
    if (response.status === 429 || response.status === 503) throw new LiveError(429, 'busy');
    throw new LiveError(502, 'service');
  }
  if (method === 'DELETE') { await response.body?.cancel(); return null; }
  if (response.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    void response.body?.cancel().catch(() => undefined);
    throw new LiveError(502, 'response');
  }
  try {
    const bytes = await boundedBytes(response, responseLimit, signal);
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    signal.throwIfAborted();
    throw new LiveError(502, 'response');
  }
}

type Capabilities = { available: boolean; transcription: boolean };
let readiness: { origin: string; expires: number; result: Promise<Capabilities> } | undefined;
export async function available(config: Service) {
  if (readiness?.origin === config.origin && readiness.expires > Date.now()) return readiness.result;
  const result = serviceCall(config, '/healthz', 'GET', AbortSignal.timeout(5000))
    .then(value => {
      if (!object(value) || value.status !== 'ready' || value.streaming !== true) {
        return { available: false, transcription: false };
      }
      return { available: true, transcription: value.transcription === true };
    })
    .catch(() => ({ available: false, transcription: false }));
  readiness = { origin: config.origin, expires: Date.now() + 5000, result };
  return result;
}

function transcription(config: Service, language: string) {
  return new LiveTranscription(async (pcm, signal, commit) => {
    const timeout = AbortSignal.any([signal, AbortSignal.timeout(8000)]);
    const decode = () => serviceCall(config, `/v1/transcribe?lang=${language}`, 'POST', timeout, pcm, 12_288);
    let result: unknown;
    try { result = await decode(); }
    catch (error) {
      // A saturated worker rejected admission. Skip an optional preview and
      // allow the next update to proceed. Retry a committed snapshot once.
      if (!(error instanceof LiveError) || error.status !== 429) throw error;
      if (!commit) return null;
      await pause(350, undefined, { signal: timeout });
      result = await decode();
    }
    if (!object(result) || result.language !== language || typeof result.text !== 'string' ||
        result.text.length > 2000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(result.text)) {
      throw new LiveError(502, 'transcription_response');
    }
    return result.text.trim().replace(/\s+/g, ' ');
  });
}

interface Stream {
  handle: string;
  owner: string;
  id?: string;
  config: Service;
  deadline: number;
  seq: number;
  received: number;
  frames: number;
  busy: boolean;
  controller: AbortController;
  transcript?: LiveTranscription;
  timer?: ReturnType<typeof setTimeout>;
}

// The demo web replica owns each short-lived handle. The private model also expires orphaned streams.
const streams = new Map<string, Stream>();
let starts: { time: number; owner: string }[] = [];

function retire(stream: Stream) {
  if (!streams.delete(stream.handle)) return;
  clearTimeout(stream.timer);
  stream.controller.abort();
  stream.transcript?.dispose();
  if (stream.id) {
    void serviceCall(stream.config, `/v1/streams/${stream.id}`, 'DELETE', AbortSignal.timeout(3000))
      .catch(() => undefined);
  }
}

function arm(stream: Stream) {
  clearTimeout(stream.timer);
  stream.timer = setTimeout(() => retire(stream), Math.max(0, Math.min(idleMs, stream.deadline - Date.now())));
  stream.timer.unref();
}

function reserve(config: Service, owner: string) {
  const now = Date.now();
  starts = starts.filter(start => now - start.time < 60_000);
  if (streams.size >= 2 || [...streams.values()].some(stream => stream.owner === owner) ||
      starts.length >= 12 || starts.filter(start => start.owner === owner).length >= 4) {
    throw new LiveError(429, 'busy');
  }
  const stream: Stream = {
    handle: randomBytes(16).toString('hex'), owner, config, deadline: now + lifetimeMs,
    seq: 0, received: 0, frames: 0, busy: true, controller: new AbortController(),
  };
  starts.push({ time: now, owner });
  streams.set(stream.handle, stream);
  arm(stream);
  return stream;
}

export async function start(config: Service, owner: string, request: Request) {
  const language = request.headers.get('x-foster-transcription-language');
  if (language !== null && !['en', 'es', 'de', 'fr', 'it'].includes(language)) throw new LiveError(400, 'language');
  const capabilities = await available(config);
  if (!capabilities.available || (language && !capabilities.transcription)) throw new LiveError(503, 'unavailable');
  const stream = reserve(config, owner);
  try {
    const signal = AbortSignal.any([request.signal, stream.controller.signal, AbortSignal.timeout(15_000)]);
    // Next may expose an empty POST as a non-null stream even with zero Content-Length.
    await boundedBytes(request, 0, AbortSignal.any([signal, AbortSignal.timeout(3000)]));
    const result = await serviceCall(config, '/v1/streams', 'POST', signal);
    if (!object(result) || typeof result.id !== 'string' || !/^[a-f0-9]{32}$/.test(result.id)) {
      throw new LiveError(502, 'response');
    }
    stream.id = result.id;
    if (language) stream.transcript = transcription(config, language);
    stream.busy = false;
    arm(stream);
    return { handle: stream.handle, next_seq: 0 };
  } catch (error) {
    retire(stream);
    throw error;
  }
}

function lookup(request: Request, owner: string) {
  const handle = request.headers.get('x-foster-handle');
  const stream = handle && streams.get(handle);
  if (!stream || stream.owner !== owner || !stream.id) throw new LiveError(404, 'handle');
  return stream;
}

export function close(request: Request, owner: string) { retire(lookup(request, owner)); }

function validateEvent(value: unknown, final: boolean, stream: Stream, received: number) {
  if (!object(value) || value.start_ms !== stream.frames * 10 || value.frame_ms !== 10 ||
      value.final !== final || !Array.isArray(value.activity)) throw new LiveError(502, 'response');
  const maxFrames = Math.floor(received / frameBytes);
  const count = stream.frames + value.activity.length;
  if (count > maxFrames || (final && count !== maxFrames)) throw new LiveError(502, 'response');
  for (const row of value.activity) {
    if (!Array.isArray(row) || row.length !== 8 ||
        !row.every((p: unknown) => typeof p === 'number' && Number.isFinite(p) && p >= 0 && p <= 1)) {
      throw new LiveError(502, 'response');
    }
  }
  return { start_ms: stream.frames * 10, frame_ms: 10, activity: value.activity, final, next_seq: stream.seq + 1 };
}

export async function feed(request: Request, owner: string, final: boolean) {
  const stream = lookup(request, owner);
  if (stream.busy || String(stream.seq) !== request.headers.get('x-foster-sequence')) {
    throw new LiveError(409, 'sequence');
  }
  if (request.headers.get('content-type')?.toLowerCase().trim() !== 'application/octet-stream' ||
      (request.headers.get('content-encoding') ?? 'identity') !== 'identity') throw new LiveError(415, 'format');
  stream.busy = true;
  arm(stream);
  let dispatched = false;
  const signal = AbortSignal.any([request.signal, stream.controller.signal, AbortSignal.timeout(25_000)]);
  try {
    const bytes = await boundedBytes(request, chunkLimit, signal);
    if ((!final && !bytes.length) || bytes.length % 2) throw new LiveError(400, 'audio');
    const received = stream.received + bytes.length;
    if (received > audioLimit || stream.seq >= 301) throw new LiveError(413, 'size');
    const path = `/v1/streams/${stream.id}?seq=${stream.seq}${final ? '&final=1' : ''}`;
    dispatched = true;
    const result = await serviceCall(stream.config, path, 'POST', signal, bytes);
    const event = validateEvent(object(result) ? result.event : null, final, stream, received);
    stream.seq = event.next_seq;
    stream.received = received;
    stream.frames += event.activity.length;
    const transcript = await stream.transcript?.feed(bytes, final, signal);
    signal.throwIfAborted();
    if (final) retire(stream);
    else arm(stream);
    return transcript ? { ...event, transcript } : event;
  } catch (error) {
    // Delivery is uncertain after dispatch. Never replay into a potentially mutated speaker cache.
    if (dispatched || signal.aborted) retire(stream);
    throw error;
  } finally {
    stream.busy = false;
  }
}
