import 'server-only';

export function sessionSecret(): string | null {
  const secret = process.env.FOSTER_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function providerConfig(): { endpoint: string; token: string; model: string } | null {
  const base = process.env.KEERA_BASE_URL?.replace(/\/$/, '');
  const token = process.env.KEERA_API_KEY;
  const model = process.env.KEERA_MODEL || 'apertus-v1-5-8b';
  // Only the explicitly authorized recipient can receive this credential.
  if (base !== 'https://gateway.keera.ch/api/v1' || !token || !['apertus-v1-5-8b','apertus-v1-5-70b'].includes(model)) return null;
  return { endpoint: `${base}/chat/completions`, token, model };
}

export function diarizationConfig(): { origin: string; token: string } | null {
  const origin = process.env.FOSTER_DIARIZATION_ORIGIN;
  const token = process.env.FOSTER_DIARIZATION_TOKEN;
  if (!origin || !token || !/^https:\/\/[a-z0-9-]+\.internal\.[a-z0-9-]+\.[a-z0-9-]+\.azurecontainerapps\.io\/?$/.test(origin)) return null;
  return { origin: origin.replace(/\/$/, ''), token };
}

export interface RtcConfig {
  origin: string;
  clientId: string;
  identityEndpoint: string;
  identityHeader: string;
}

export function rtcConfig(): RtcConfig | null {
  if (process.env.FOSTER_RTC_ENABLED !== 'true') return null;
  const origin = process.env.FOSTER_RTC_AZURE_ORIGIN;
  const clientId = process.env.FOSTER_RTC_IDENTITY_CLIENT_ID;
  const identityEndpoint = process.env.IDENTITY_ENDPOINT;
  const identityHeader = process.env.IDENTITY_HEADER;
  if (!origin || !/^https:\/\/[a-z0-9][a-z0-9-]{1,62}\.openai\.azure\.com$/.test(origin)
      || !clientId || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(clientId)
      || !identityEndpoint || !identityHeader) return null;
  try {
    const url = new URL(identityEndpoint);
    const match = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]'
      || /^169\.254\.\d{1,3}\.\d{1,3}$/.test(url.hostname);
    if (!match || url.protocol !== 'http:' || url.username || url.password || url.search || url.hash || url.pathname !== '/msi/token') return null;
  } catch { return null; }
  return { origin, clientId, identityEndpoint, identityHeader };
}
