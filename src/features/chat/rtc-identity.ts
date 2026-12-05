import 'server-only';
import type { Locale } from './protocol';
import type { RtcConfig } from './server-config';

export async function rtcAccessToken(config: RtcConfig, signal: AbortSignal): Promise<string> {
  const url = new URL(config.identityEndpoint);
  url.search = new URLSearchParams({ 'api-version': '2019-08-01', resource: 'https://ai.azure.com', client_id: config.clientId }).toString();
  const response = await fetch(url, {
    signal, cache: 'no-store', redirect: 'error', headers: { 'X-IDENTITY-HEADER': config.identityHeader },
  });
  if (!response.ok) { await response.body?.cancel(); throw new Error('identity_unavailable'); }
  const value = (await response.json()).access_token;
  if (typeof value !== 'string' || !value.length || value.length > 16384) throw new Error('identity_unavailable');
  return value;
}

export async function mintRtcCredential(config: RtcConfig, locale: Locale, signal: AbortSignal): Promise<string> {
  const token = await rtcAccessToken(config, signal);
  const response = await fetch(`${config.origin}/openai/v1/realtime/client_secrets`, {
    method: 'POST', signal, cache: 'no-store', redirect: 'error',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      expires_after: { anchor: 'created_at', seconds: 60 },
      session: {
        type: 'realtime', model: 'gpt-realtime-2.1', output_modalities: ['text'],
        audio: { input: { transcription: { model: 'gpt-live-transcribe', language: locale }, turn_detection: null } },
      },
    }),
  });
  if (!response.ok) { await response.body?.cancel(); throw new Error('voice_unavailable'); }
  const value = (await response.json()).value;
  if (typeof value !== 'string' || !value.length || value.length > 16384) throw new Error('voice_unavailable');
  return value;
}
