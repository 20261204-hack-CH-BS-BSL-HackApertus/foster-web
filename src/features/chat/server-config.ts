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
