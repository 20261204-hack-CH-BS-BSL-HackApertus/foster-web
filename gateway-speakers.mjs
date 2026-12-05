// One private relay handle per socket. The signed session headers are the
// ones verified at upgrade and are revalidated by Next for each operation.
const maxChunk = 32000;
const maxAudio = 30 * maxChunk;
const maximumFrameResponse = 256 * 1024;
const transcriptionLanguages = new Set(['en', 'es', 'de', 'fr', 'it']);

function checkedTranscript(value, final) {
  if (value === undefined && !final) return undefined;
  const expected = final ? 'final' : 'interim';
  if (value && !Array.isArray(value) && value.status === expected && typeof value.text === 'string' && value.text.length <= 1800) {
    return { status: expected, text: value.text };
  }
  return { status: 'error' };
}

async function jsonResponse(response, limit) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Empty relay response');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    if (response.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') throw new Error('Invalid relay type');
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > limit) throw new Error('Invalid relay size');
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export function openSpeakerSocket(socket, internalOrigin) {
  const url = `${internalOrigin}/api/diarize/live`;
  const headers = socket.data.headers;
  const lifetime = new AbortController();
  let phase = 'ready';
  let handle = null;
  let received = 0;
  let sequence = 0;
  let confirmedMs = 0;
  let transcribing = false;
  let timer;
  function release() {
    if (!handle) return;
    const current = handle;
    handle = null;
    void fetch(url, { method: 'DELETE', headers: { ...headers, 'x-foster-handle': current },
      redirect: 'error', signal: AbortSignal.timeout(5000) }).then(response => response.body?.cancel()).catch(() => undefined);
  }
  function dispose() {
    phase = 'closed';
    clearTimeout(timer);
    lifetime.abort();
    release();
  }
  function finish(code, reason) {
    if (phase === 'closed') return;
    dispose();
    socket.close(code, reason);
  }
  function emit(packet) {
    if (phase !== 'closed' && socket.send(JSON.stringify(packet)) === 0) finish(1011, 'Delivery interrupted');
  }
  function fail(status) {
    emit({ type: 'error', status });
    finish(1008, 'Speaker stream ended');
  }
  async function request(action, extras = {}, body) {
    // A close during start can race creation. Read the bounded response so
    // its newly allocated handle can still be retired immediately.
    const timeout = AbortSignal.timeout(30000);
    const signal = action === 'start' ? timeout : AbortSignal.any([timeout, lifetime.signal]);
    const response = await fetch(url, { method: 'POST', headers: { ...headers, 'x-foster-action': action, ...extras },
      body, redirect: 'error', signal });
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      fail(response.status >= 400 && response.status < 600 ? response.status : 502);
      return null;
    }
    return jsonResponse(response, action === 'start' ? 1024 : maximumFrameResponse);
  }
  async function start(language) {
    if (phase !== 'ready') return fail(409);
    if (language !== undefined && !transcriptionLanguages.has(language)) return fail(400);
    transcribing = language !== undefined;
    phase = 'starting';
    clearTimeout(timer);
    timer = setTimeout(() => fail(408), 120000);
    const opened = await request('start', transcribing ? { 'x-foster-transcription-language': language } : {});
    if (!opened || !/^[a-f0-9]{32}$/.test(opened.handle) || opened.next_seq !== 0) return fail(502);
    handle = opened.handle;
    if (phase === 'closed') { release(); return; }
    phase = 'open';
    emit({ type: 'opened', next_seq: sequence });
  }
  async function audio(raw) {
    if (phase !== 'open') return fail(409);
    if (!(raw instanceof Uint8Array) || raw.byteLength < 5 || raw.byteLength > maxChunk + 5) return fail(400);
    const seq = new DataView(raw.buffer, raw.byteOffset, 5).getUint32(0);
    const flag = raw[4];
    const bytes = raw.subarray(5);
    if (seq !== sequence) return fail(409);
    if (flag > 1 || bytes.byteLength % 2 || (!flag && bytes.byteLength === 0)) return fail(400);
    if (received + bytes.byteLength > maxAudio || seq >= 301) return fail(413);
    phase = 'feeding';
    const final = flag === 1;
    const result = await request(final ? 'final' : 'chunk', { 'x-foster-handle': handle,
      'x-foster-sequence': String(seq), 'content-type': 'application/octet-stream' }, bytes);
    if (phase === 'closed') return;
    const audioMs = Math.floor((received + bytes.byteLength) / 320) * 10;
    if (!result || result.next_seq !== seq + 1 || result.start_ms !== confirmedMs || result.frame_ms !== 10 ||
        result.final !== final || !Array.isArray(result.activity) || !result.activity.every(row => Array.isArray(row) &&
          row.length === 8 && row.every(p => Number.isFinite(p) && p >= 0 && p <= 1))) return fail(502);
    confirmedMs += result.activity.length * 10;
    if (confirmedMs > audioMs || (final && confirmedMs !== audioMs)) return fail(502);
    received += bytes.byteLength;
    sequence++;
    phase = 'open';
    const frames = { start_ms: result.start_ms, frame_ms: 10, activity: result.activity, final, next_seq: sequence };
    if (transcribing) {
      const transcript = checkedTranscript(result.transcript, final);
      if (transcript) frames.transcript = transcript;
    }
    emit({ type: 'frames', frames });
    if (final) { handle = null; finish(1000, 'Complete'); }
  }
  async function message(raw) {
    if (phase === 'closed') return;
    try {
      if (typeof raw !== 'string') return await audio(raw);
      if (raw.length > 128) return fail(400);
      let packet;
      try { packet = JSON.parse(raw); } catch { return fail(400); }
      if (!packet || typeof packet !== 'object' || Array.isArray(packet)) return fail(400);
      const keys = Object.keys(packet);
      if (packet.type === 'abort' && keys.length === 1) return finish(1000, 'Cancelled');
      if (packet.type === 'start' && keys.every(key => key === 'type' || key === 'language')) return await start(packet.language);
      fail(400);
    } catch (error) { fail(error?.name === 'TimeoutError' ? 504 : 502); }
  }
  timer = setTimeout(() => fail(408), 8000);
  emit({ type: 'ready' });
  return { message, dispose };
}
