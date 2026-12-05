import 'server-only';
import { randomUUID } from 'node:crypto';
import { mintRtcCredential, rtcAccessToken } from './rtc-identity';
import type { Locale } from './protocol';
import type { RtcConfig } from './server-config';

const sdpLimit = 65536;
const windowMs = 10 * 60_000;
interface ActiveCall { owner: string; unconfirmed: boolean; end: () => Promise<boolean> }
const active = new Map<string, ActiveCall>();
const starts: { owner: string; at: number }[] = [];

export function rtcAcceptingCalls(): boolean {
  return ![...active.values()].some((call) => call.unconfirmed);
}

export async function readSdp(message: Request | Response): Promise<string> {
  if (Number(message.headers.get('content-length')) > sdpLimit) throw new RangeError('sdp_size');
  const reader = message.body?.getReader();
  if (!reader) throw new Error('sdp_body');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0, text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > sdpLimit) { await reader.cancel(); throw new RangeError('sdp_size'); }
      text += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
}

export function validOffer(sdp: string): boolean {
  if (!sdp.startsWith('v=0\r\n') || /[^\x09\x0a\x0d\x20-\x7e]/.test(sdp)) return false;
  const sections = sdp.split(/\r\nm=/).slice(1);
  const audio = sections.find((section) => /^audio [0-9]+ UDP\/TLS\/RTP\/SAVPF /.test(section));
  const events = sections.find((section) => /^application [0-9]+ UDP\/DTLS\/SCTP webrtc-datachannel\r\n/.test(section));
  return sections.length === 2 && !!audio && !!events && /\r\na=sendonly(?:\r\n|$)/.test(audio)
    && /\r\na=fingerprint:sha-256 /i.test(sdp);
}

function reserve(owner: string): string | null {
  const now = Date.now();
  while (starts.length && now - starts[0].at >= windowMs) starts.shift();
  if (!rtcAcceptingCalls() || active.size >= 2 || [...active.values()].some((call) => call.owner === owner)
      || starts.length >= 12 || starts.filter((entry) => entry.owner === owner).length >= 6) return null;
  const handle = randomUUID();
  starts.push({ owner, at: now });
  active.set(handle, { owner, unconfirmed: false, end: async () => false });
  return handle;
}

export async function closeRtcCall(owner: string, handle: string): Promise<'absent' | 'provider-confirmed' | 'unconfirmed'> {
  const call = active.get(handle);
  if (call?.owner !== owner) return 'absent';
  return await call.end() ? 'provider-confirmed' : 'unconfirmed';
}

async function hangUp(config: RtcConfig, callId: string): Promise<boolean> {
  const signal = AbortSignal.timeout(5000);
  const url = `${config.origin}/openai/v1/realtime/calls/${callId}/hangup`;
  // Scoped start credentials do not authorize call administration.
  const token = await rtcAccessToken(config, signal);
  const response = await fetch(url, { method: 'POST', signal, cache: 'no-store', redirect: 'error',
    headers: { Authorization: `Bearer ${token}` } });
  console.info('foster.voice.provider_hangup', response.status);
  await response.body?.cancel();
  return response.ok;
}

export async function startRtcCall(config: RtcConfig, owner: string, locale: Locale, offer: string, client: AbortSignal) {
  const handle = reserve(owner);
  if (!handle) return null;
  const signal = AbortSignal.any([client, AbortSignal.timeout(15000)]);
  let release: (() => Promise<boolean>) | undefined;
  try {
    const token = await mintRtcCredential(config, locale, signal);
    const response = await fetch(`${config.origin}/openai/v1/realtime/calls`, {
      method: 'POST', signal, cache: 'no-store', redirect: 'error',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/sdp' }, body: offer,
    });
    if (!response.ok) { await response.body?.cancel(); throw new Error('voice_unavailable'); }
    const location = response.headers.get('location');
    const callId = location && new URL(location, config.origin).pathname.split('/').at(-1);
    if (!callId || !/^[A-Za-z0-9_-]{8,128}$/.test(callId)) {
      await response.body?.cancel(); throw new Error('voice_call_identifier');
    }
    const id = callId;
    const callHandle = handle;
    let stopping: Promise<boolean> | undefined;
    let retried = false;
    const timer = setTimeout(() => { void end(); }, 55_000);
    timer.unref();
    const entry = { owner, unconfirmed: false, end };
    function end(): Promise<boolean> {
      clearTimeout(timer);
      if (!stopping) stopping = hangUp(config, id).catch(() => false).then((confirmed) => {
        if (confirmed) active.delete(callHandle);
        else {
          entry.unconfirmed = true;
          console.warn('Azure realtime call closure unconfirmed; new calls paused on this instance.');
          if (!retried) {
            retried = true;
            setTimeout(() => { if (active.has(callHandle)) void end(); }, 5000).unref();
          }
        }
        stopping = undefined;
        return confirmed;
      });
      return stopping;
    }
    release = end;
    active.set(handle, entry);
    const answer = await readSdp(response);
    if (!answer.startsWith('v=0') || !/\r?\nm=audio /.test(answer) || !/\r?\nm=application /.test(answer)) throw new Error('voice_answer');
    signal.throwIfAborted();
    return { answer, handle };
  } catch (error) {
    if (release) await release();
    else active.delete(handle);
    throw error;
  }
}
