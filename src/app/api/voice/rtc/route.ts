import { closeRtcCall, readSdp, rtcAcceptingCalls, startRtcCall, validOffer } from '@/features/chat/rtc-provider';
import { rtcConfig } from '@/features/chat/server-config';
import type { Locale } from '@/features/chat/protocol';
import { getSession, isSameOrigin } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

export async function GET(request: Request) {
  if (!await getSession(request)) return fail(401, 'session');
  return Response.json({ available: Boolean(rtcConfig()) && rtcAcceptingCalls() }, { headers });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, 'origin');
  const session = await getSession(request);
  if (!session) return fail(401, 'session');
  if (request.headers.get('x-foster-voice-consent') !== 'azure-realtime') return fail(403, 'consent');
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/sdp') return fail(415, 'content_type');
  const locale = request.headers.get('x-foster-locale');
  if (!locale || !['en', 'es', 'de', 'fr', 'it'].includes(locale)) return fail(400, 'locale');
  const config = rtcConfig();
  if (!config) return fail(503, 'voice_unavailable');
  let offer: string;
  try { offer = await readSdp(request); }
  catch (error) { return fail(error instanceof RangeError ? 413 : 400, 'invalid_offer'); }
  if (!validOffer(offer)) return fail(400, 'invalid_offer');
  try {
    const call = await startRtcCall(config, session.id, locale as Locale, offer, request.signal);
    if (!call) return fail(429, 'busy');
    return new Response(call.answer, { status: 201,
      headers: { ...headers, 'Content-Type': 'application/sdp', 'X-Foster-RTC-Session': call.handle } });
  } catch { return fail(502, 'voice_unavailable'); }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return fail(403, 'origin');
  const session = await getSession(request);
  if (!session) return fail(401, 'session');
  if (request.headers.get('x-foster-voice-consent') !== 'azure-realtime') return fail(403, 'consent');
  const handle = request.headers.get('x-foster-rtc-session');
  if (!handle || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(handle)) return fail(400, 'invalid_handle');
  const release = await closeRtcCall(session.id, handle);
  if (release === 'unconfirmed') return fail(503, 'release_unconfirmed');
  const responseHeaders = new Headers(headers);
  if (release === 'provider-confirmed') responseHeaders.set('X-Foster-RTC-Release', release);
  return new Response(null, { status: 204, headers: responseHeaders });
}
