import { isChatEvent, type ChatEvent, type ChatRequest } from './protocol';

type Listener = (event: ChatEvent) => void;
const maximumLineLength = 65536;
const maximumResponseBytes = 524288;
const beforeSendFailure = Symbol('socket unavailable');

function parseOutput(value: unknown, listener: Listener) {
  if (!isChatEvent(value)) throw new Error('invalid_stream');
  listener(value);
}

async function readHttp(body: ChatRequest, signal: AbortSignal, listener: Listener) {
  const controller = new AbortController();
  const cancel = () => controller.abort(signal.reason);
  signal.addEventListener('abort', cancel, { once: true });
  if (signal.aborted) cancel();
  const timer = setTimeout(() => controller.abort(new Error('http_504')), 125000);
  try {
    const response = await fetch('/api/chat', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      headers: { 'content-type': 'application/json', accept: 'application/x-ndjson' },
      body: JSON.stringify(body), signal: controller.signal,
    });
    if (!response.ok) throw new Error(`http_${response.status}`);
    if (!response.body || !response.headers.get('content-type')?.startsWith('application/x-ndjson')) throw new Error('invalid_stream');
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let pending = '';
    let size = 0;
    function readLine(line: string) {
      if (!line.trim()) return;
      if (line.length > maximumLineLength) throw new Error('invalid_stream');
      parseOutput(JSON.parse(line), listener);
    }
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maximumResponseBytes) throw new Error('invalid_stream');
        const lines = (pending + decoder.decode(value, { stream: true })).split('\n');
        pending = lines.pop() || '';
        for (const line of lines) readLine(line);
        if (pending.length > maximumLineLength) throw new Error('invalid_stream');
      }
      readLine(pending + decoder.decode());
    } finally {
      reader.releaseLock();
    }
  } finally {
    controller.abort();
    signal.removeEventListener('abort', cancel);
    clearTimeout(timer);
  }
}

function streamSocket(request: ChatRequest, signal: AbortSignal, listener: Listener): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const endpoint = new URL('/api/chat/socket', window.location.origin);
    endpoint.protocol = endpoint.protocol === 'https:' ? 'wss:' : 'ws:';
    let socket: WebSocket;
    try { socket = new WebSocket(endpoint); } catch { reject(beforeSendFailure); return; }
    let sent = false;
    let finished = false;
    let received = 0;
    const timer = setTimeout(() => finish(beforeSendFailure), 4000);
    const deadline = setTimeout(() => finish(new Error('http_504')), 125000);
    function finish(error?: unknown) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      clearTimeout(deadline);
      signal.removeEventListener('abort', cancel);
      socket.onopen = null;
      socket.onclose = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.close();
      if (error === undefined) resolve(); else reject(error);
    }
    function cancel() {
      if (sent && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'cancel' }));
      finish(signal.reason || new DOMException('Aborted', 'AbortError'));
    }
    signal.addEventListener('abort', cancel, { once: true });
    if (signal.aborted) { cancel(); return; }
    socket.onopen = () => {
      clearTimeout(timer);
      try {
        socket.send(JSON.stringify({ type: 'send', request }));
        sent = true;
      } catch { finish(beforeSendFailure); }
    };
    socket.onerror = socket.onclose = () => finish(sent ? new Error('interrupted_stream') : beforeSendFailure);
    socket.onmessage = ({ data }) => {
      try {
        if (typeof data !== 'string' || data.length > maximumLineLength + 128) throw new Error('invalid_stream');
        received += data.length;
        if (received > maximumResponseBytes) throw new Error('invalid_stream');
        const packet = JSON.parse(data);
        if (packet?.type === 'event') parseOutput(packet.event, listener);
        else if (packet?.type === 'end') finish();
        else if (packet?.type === 'failure' && Number.isInteger(packet.status) && packet.status >= 400 && packet.status <= 599) {
          finish(new Error(`http_${packet.status}`));
        } else throw new Error('invalid_stream');
      } catch (error) { finish(error); }
    };
  });
}

export async function runChat(request: ChatRequest, signal: AbortSignal, onEvent: Listener): Promise<void> {
  let terminal = false;
  function dispatch(event: ChatEvent) {
    if (terminal) throw new Error('invalid_stream');
    terminal = event.type === 'done' || event.type === 'error';
    onEvent(event);
  }
  try { await streamSocket(request, signal, dispatch); }
  catch (error) {
    // A lost response must never trigger a second billable inference.
    if (error !== beforeSendFailure) throw error;
    signal.throwIfAborted();
    await readHttp(request, signal, dispatch);
  }
  if (!terminal) throw new Error('interrupted_stream');
}
