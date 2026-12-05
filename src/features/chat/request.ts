import { isObject, type ChatRequest, type Locale } from './protocol';

export function parseRequest(value: unknown): ChatRequest | null {
  if (!isObject(value) || Object.keys(value).length !== 2 || typeof value.locale !== 'string' || !['en','es','de','fr','it'].includes(value.locale)) return null;
  if (!Array.isArray(value.messages) || value.messages.length < 1 || value.messages.length > 12) return null;
  const messages: ChatRequest['messages'] = [];
  let total = 0;
  for (const item of value.messages) {
    if (!isObject(item) || Object.keys(item).length !== 2 || (item.role !== 'assistant' && item.role !== 'user') || typeof item.content !== 'string') return null;
    const content = item.content.trim();
    if (!content || item.content.length > 1800 || (total += item.content.length) > 9600) return null;
    messages.push({ role: item.role, content });
  }
  return messages.at(-1)?.role === 'user' ? { locale: value.locale as Locale, messages } : null;
}

export async function readBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('content-length')) > 65536) throw new Error('payload_size');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('invalid_body');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let body = '', bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      bytes += value.byteLength;
      if (bytes > 65536) { await reader.cancel(); throw new Error('payload_size'); }
      body += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
}
