import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { openSpeakerSocket } from './gateway-speakers.mjs';

// Only the public listener is reachable outside the container. Never derive
// an upstream destination from a request URL, Host, or forwarding header.
function port(name) {
  const value = Number(process.env[name]);
  if (!Number.isInteger(value) || value < 1 || value > 65535) throw new Error(`Invalid ${name}`);
  return value;
}

const internalHost = process.env.NEXT_INTERNAL_HOST;
if (internalHost !== '127.0.0.1') throw new Error('NEXT_INTERNAL_HOST must be IPv4 loopback');
const internalPort = port('NEXT_INTERNAL_PORT');
const publicPort = port('PORT');
const hostname = process.env.HOSTNAME;
if (!hostname || internalPort === publicPort) throw new Error('Two distinct listeners are required');
const internalOrigin = `http://${internalHost}:${internalPort}`;
const maximumSockets = 64;
const maximumRequestBytes = 32768;
const maximumEventBytes = 65536;
const maximumResponseBytes = 524288;
let socketReservations = 0;
let reviewReservations = 0;
let speakerReservations = 0;

const configuredReviewOrigin = process.env.FOSTER_REVIEW_ORIGIN;
const reviewOrigin = /^https:\/\/foster-review\.internal\.[a-z0-9-]+\.[a-z0-9-]+\.azurecontainerapps\.io$/.test(configuredReviewOrigin ?? '')
  ? configuredReviewOrigin : null;
const reviewIds = reviewOrigin ? new Set(JSON.parse(readFileSync(
  new URL('./public/evidence/598c1a8/text-cases.json', import.meta.url), 'utf8',
)).cases.map(item => item.id)) : new Set();

function cleanHeaders(input) {
  const headers = new Headers(input);
  const nominated = (headers.get('connection') || '').split(',').map(value => value.trim());
  for (const name of ['connection', 'upgrade', 'keep-alive', 'proxy-connection', 'te', 'trailer', 'transfer-encoding', ...nominated]) {
    if (/^[A-Za-z0-9-]+$/.test(name)) headers.delete(name);
  }
  return headers;
}

function requestAuthority(request) {
  const host = request.headers.get('host');
  if (!host || !/^[\w.-]+(?::\d{1,5})?$/.test(host)) return null;
  // Production ingress terminates TLS. Plain HTTP is restricted to loopback development.
  const loopback = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  const protocol = loopback && request.headers.get('x-forwarded-proto') !== 'https' ? 'http' : 'https';
  return { host, protocol, origin: `${protocol}://${host}` };
}

function sessionCookie(request) {
  const cookies = (request.headers.get('cookie') || '').split(';').map(value => value.trim());
  const sessions = cookies.filter(value => value.startsWith('__Host-foster_demo='));
  if (sessions.length !== 1 || !/^__Host-foster_demo=[a-zA-Z0-9._~-]{1,1024}$/.test(sessions[0])) return null;
  return sessions[0];
}

function privateHeaders(authority, cookie) {
  return { host: authority.host, 'x-forwarded-host': authority.host, 'x-forwarded-proto': authority.protocol,
    origin: authority.origin, 'sec-fetch-site': 'same-origin', cookie };
}

async function upgrade(request, authority, server, reviewTarget = null, speakers = false) {
  if (request.method !== 'GET' || request.headers.get('origin') !== authority.origin ||
      ![null, 'same-origin'].includes(request.headers.get('sec-fetch-site'))) {
    return new Response(null, { status: 403 });
  }
  const cookie = sessionCookie(request);
  if (!cookie) return new Response(null, { status: 401 });
  if (socketReservations >= maximumSockets || (reviewTarget && reviewReservations >= 32) || (speakers && speakerReservations >= 8)) return new Response(null, { status: 429 });
  socketReservations++;
  if (reviewTarget) reviewReservations++;
  if (speakers) speakerReservations++;
  let upgraded = false;
  try {
    const headers = privateHeaders(authority, cookie);
    const session = await fetch(`${internalOrigin}/api/session`, { headers, redirect: 'error', signal: AbortSignal.timeout(5000) });
    if (!session.ok) return new Response(null, { status: 503 });
    if ((await session.json()).authenticated !== true) return new Response(null, { status: 401 });
    upgraded = server.upgrade(request, { data: { headers, active: null, closed: false, reviewTarget, speakers } });
    if (!upgraded) return new Response(null, { status: 400 });
  } catch {
    return new Response(null, { status: 503 });
  } finally {
    if (!upgraded) {
      socketReservations--;
      if (reviewTarget) reviewReservations--;
      if (speakers) speakerReservations--;
    }
  }
}

function reviewUpgrade(request, authority, server, id, url) {
  if (!reviewOrigin) return new Response(null, { status: 503 });
  if (!reviewIds.has(id)) return new Response(null, { status: 404 });
  if (url.search && !/^\?after=(0|[1-9]\d{0,2})$/.test(url.search)) return new Response(null, { status: 400 });
  const after = Number(url.searchParams.get('after') ?? 0);
  if (after > 512) return new Response(null, { status: 400 });
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response(null, { status: 426 });
  const upstream = new URL(`/v1/reviews/${id}/live`, reviewOrigin);
  upstream.protocol = 'wss:';
  upstream.searchParams.set('after', String(after));
  return upgrade(request, authority, server, upstream.href);
}

function openReview(socket) {
  const { reviewTarget, headers } = socket.data;
  if (!reviewTarget) return;
  try {
    const upstream = new WebSocket(reviewTarget, { headers: {
      Origin: headers.origin, Cookie: headers.cookie, 'Sec-Fetch-Site': 'same-origin',
    } });
    socket.data.upstream = upstream;
    socket.data.connectTimer = setTimeout(() => socket.close(1011, 'Review connection timed out'), 8000);
    // The Rust service also checks the signed cookie expiration during the live stream.
    socket.data.lifetimeTimer = setTimeout(() => socket.close(1000, 'Session ended'), 30 * 60 * 1000);
    upstream.onopen = () => clearTimeout(socket.data.connectTimer);
    upstream.onmessage = ({ data }) => {
      if (socket.data.closed) return;
      if (typeof data !== 'string' || Buffer.byteLength(data) > maximumEventBytes) {
        socket.close(1009, 'Invalid review frame');
        return;
      }
      if (socket.send(data) === 0) socket.close(1011, 'Review delivery interrupted');
    };
    upstream.onerror = () => { if (!socket.data.closed) socket.close(1011, 'Review unavailable'); };
    upstream.onclose = ({ code }) => {
      if (!socket.data.closed) socket.close(code === 1000 ? 1000 : 1011, 'Review connection closed');
    };
  } catch {
    socket.close(1011, 'Review unavailable');
  }
}

function sendReview(socket, raw) {
  if (typeof raw !== 'string') return socket.close(1003, 'Text only');
  let command;
  try { command = JSON.parse(raw); } catch { return socket.close(1007, 'Invalid JSON'); }
  // Only the server-side proposal route can assert agent provenance.
  if (!['steer', 'verify'].includes(command?.action?.type)) {
    return reply(socket, { type: 'error', code: 'invalid_command' });
  }
  const upstream = socket.data.upstream;
  if (!upstream || upstream.readyState !== WebSocket.OPEN) return socket.close(1011, 'Review not ready');
  if (upstream.bufferedAmount + Buffer.byteLength(raw) > maximumResponseBytes) return socket.close(1009, 'Review backlog');
  try { upstream.send(raw); } catch { socket.close(1011, 'Review unavailable'); }
}

function reply(socket, packet) {
  if (!socket.data.closed) socket.send(JSON.stringify(packet));
}

async function streamEvents(socket, response) {
  if (!response.body || !response.headers.get('content-type')?.startsWith('application/x-ndjson')) throw new Error('Unexpected chat response');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let pending = '';
  let size = 0;
  function forward(line) {
    if (!line.trim()) return;
    if (line.length > maximumEventBytes) throw new Error('Oversize event');
    const event = JSON.parse(line);
    if (!event || typeof event !== 'object' || typeof event.type !== 'string') throw new Error('Invalid chat event');
    reply(socket, { type: 'event', event });
  }
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > maximumResponseBytes) throw new Error('Oversize response');
    const lines = (pending + decoder.decode(chunk, { stream: true })).split('\n');
    pending = lines.pop();
    for (const line of lines) forward(line);
    if (pending.length > maximumEventBytes) throw new Error('Oversize event');
  }
  forward(pending + decoder.decode());
}

async function dispatch(socket, raw) {
  if (typeof raw !== 'string') return socket.close(1003, 'Text only');
  let packet;
  try { packet = JSON.parse(raw); } catch { return socket.close(1007, 'Invalid JSON'); }
  if (packet?.type === 'cancel' && Object.keys(packet).length === 1) {
    socket.data.active?.abort();
    return;
  }
  if (packet?.type !== 'send' || Object.keys(packet).length !== 2 || !packet.request || typeof packet.request !== 'object') {
    return socket.close(1008, 'Invalid request');
  }
  if (socket.data.active) return socket.close(1008, 'A request is already active');
  const controller = new AbortController();
  socket.data.active = controller;
  const timeout = setTimeout(() => controller.abort(new Error('Chat timeout')), 120000);
  try {
    // The authenticated HTTP handler validates every field and enforces the
    // same model limits for sockets and browsers using the HTTP fallback.
    const response = await fetch(`${internalOrigin}/api/chat`, {
      method: 'POST', headers: { ...socket.data.headers, 'content-type': 'application/json' },
      body: JSON.stringify(packet.request), redirect: 'error', signal: controller.signal,
    });
    if (!response.ok) {
      await response.body?.cancel();
      reply(socket, { type: 'failure', status: response.status });
      return;
    }
    await streamEvents(socket, response);
    reply(socket, { type: 'end' });
  } catch {
    if (controller.signal.aborted && controller.signal.reason?.name === 'AbortError') reply(socket, { type: 'end' });
    else reply(socket, { type: 'failure', status: controller.signal.aborted ? 504 : 502 });
  } finally {
    clearTimeout(timeout);
    controller.abort();
    socket.data.active = null;
  }
}

async function proxy(request, authority, url) {
  const target = new URL(internalOrigin);
  target.pathname = url.pathname;
  target.search = url.search;
  const headers = cleanHeaders(request.headers);
  headers.delete('forwarded');
  for (const name of Array.from(headers.keys())) if (name.startsWith('x-forwarded-')) headers.delete(name);
  headers.set('host', authority.host);
  headers.set('x-forwarded-host', authority.host);
  headers.set('x-forwarded-proto', authority.protocol);
  try {
    const upstream = await fetch(target, {
      method: request.method, headers, body: request.body, redirect: 'manual', decompress: false, signal: request.signal,
    });
    const outgoing = cleanHeaders(upstream.headers);
    return new Response(upstream.body, { headers: outgoing, status: upstream.status });
  } catch {
    return new Response(null, { status: 503 });
  }
}

const next = spawn('node', ['server.js'], {
  stdio: 'inherit', env: { ...process.env, HOSTNAME: internalHost, PORT: String(internalPort) },
});
const server = Bun.serve({
  hostname, port: publicPort, idleTimeout: 150,
  async fetch(request, server) {
    const authority = requestAuthority(request);
    if (!authority) return new Response(null, { status: 400 });
    const url = new URL(request.url);
    if (url.pathname === '/api/chat/socket' && !url.search) return upgrade(request, authority, server);
    if (url.pathname === '/api/diarize/live/socket' && !url.search) {
      if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response(null, { status: 426 });
      return upgrade(request, authority, server, null, true);
    }
    const review = /^\/api\/reviews\/([a-z-]+)\/live$/.exec(url.pathname);
    if (review) return reviewUpgrade(request, authority, server, review[1], url);
    if (request.headers.has('upgrade')) return new Response(null, { status: 404 });
    return proxy(request, authority, url);
  },
  websocket: {
    maxPayloadLength: maximumRequestBytes, backpressureLimit: maximumResponseBytes, closeOnBackpressureLimit: true,
    idleTimeout: 150, perMessageDeflate: false,
    open(socket) {
      if (socket.data.speakers) socket.data.speakerStream = openSpeakerSocket(socket, internalOrigin);
      else openReview(socket);
    },
    message(socket, raw) {
      if (socket.data.speakers) return socket.data.speakerStream.message(raw);
      return socket.data.reviewTarget ? sendReview(socket, raw) : dispatch(socket, raw);
    },
    close(socket) {
      socket.data.closed = true;
      socket.data.active?.abort();
      if (socket.data.speakers) {
        socket.data.speakerStream?.dispose();
        speakerReservations--;
      }
      if (socket.data.reviewTarget) {
        clearTimeout(socket.data.connectTimer);
        clearTimeout(socket.data.lifetimeTimer);
        socket.data.upstream?.close();
        reviewReservations--;
      }
      socketReservations--;
    },
  },
});
function stop() { server.stop(true); next.kill('SIGTERM'); }
process.once('SIGTERM', stop);
process.once('SIGINT', stop);
next.once('error', () => { server.stop(true); process.exit(1); });
next.once('exit', code => { server.stop(true); process.exit(code ?? 0); });
