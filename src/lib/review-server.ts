import 'server-only';
import { isObject, type Locale } from '@/features/chat/protocol';
import { acquireChat } from '@/features/chat/chat-capacity';
import { getSession, isSameOrigin } from '@/lib/session';
import fixtures from '../../public/evidence/598c1a8/text-cases.json';
import { generateProposal, ProposalFailure } from '@/app/api/reviews/propose-model';

type RouteContext = { params: Promise<{ id: string }> };
type Method = 'history' | 'operator' | 'proposal';
type Fixture = typeof fixtures.cases[number];
type OperatorAction = { type: 'steer'; note: string }
  | { type: 'verify'; proposal_revision: number; outcome: 'accepted' | 'needs_revision'; note: string };
type Action = OperatorAction | { type: 'propose'; disposition: 'pay' | 'not_pay'; evidence: string };
type Event = { event_id: string; revision: number; recorded_at_ms: number; actor: 'agent' | 'operator'; action: Action };
type RequestScope = { request: Request; sessionId: string; publicOrigin: string; cookie: string; fixture: Fixture; service: string };
const privacy = { 'Cache-Control': 'private, no-store', Vary: 'Cookie, Origin', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: privacy });

class RelayError extends Error {
  constructor(readonly status: number, readonly code: string, readonly revision?: number) { super(code); }
}
function badInput(): never { throw new RelayError(400, 'invalid_command'); }
function badUpstream(): never { throw new RelayError(502, 'invalid_service_response'); }
function exact(value: unknown, keys: string[]): value is Record<string, unknown> {
  return isObject(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}
const ordinal = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const eventId = (v: unknown): v is string => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(v);
// The Rust socket also accepts non-ASCII event IDs. History must remain readable
// when a trusted Rust client supplied an ID outside the browser's narrower form.
const storedId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && Buffer.byteLength(v) <= 128
  && !Array.from(v).some(c => c.trim() === '' || c.charCodeAt(0) < 32 || (c.charCodeAt(0) >= 127 && c.charCodeAt(0) <= 159));
const note = (v: unknown, required: boolean): v is string => typeof v === 'string' && (!required || Boolean(v.trim()))
  && Buffer.byteLength(v) <= 4096 && !Array.from(v).some(c => (c.charCodeAt(0) < 32 && !['\t','\n','\r'].includes(c)) || c.charCodeAt(0) === 127);
function operatorAction(v: unknown): v is OperatorAction {
  return (exact(v, ['type', 'note']) && v.type === 'steer' && note(v.note, true))
    || (exact(v, ['type', 'proposal_revision', 'outcome', 'note']) && v.type === 'verify'
      && ordinal(v.proposal_revision) && v.proposal_revision > 0 && (v.outcome === 'accepted' || v.outcome === 'needs_revision') && note(v.note, false));
}
function reviewEvent(v: unknown): v is Event {
  if (!exact(v, ['event_id','revision','recorded_at_ms','actor','action']) || !storedId(v.event_id)
    || !ordinal(v.revision) || v.revision === 0 || !ordinal(v.recorded_at_ms) || (v.actor !== 'agent' && v.actor !== 'operator')) return false;
  const a = v.action;
  return operatorAction(a) || (exact(a, ['type','disposition','evidence']) && a.type === 'propose'
    && (a.disposition === 'pay' || a.disposition === 'not_pay') && note(a.evidence, true));
}

// Each connected browser may fetch history while it appends or requests a model proposal.
const active = new Map<string, number>();
let activeCount = 0;
function enter(session: string) {
  const count = active.get(session) ?? 0;
  if (count >= 8 || activeCount >= 48) throw new RelayError(429, 'busy');
  active.set(session, count + 1);
  activeCount++;
  return () => {
    const remaining = (active.get(session) ?? 1) - 1;
    if (remaining) active.set(session, remaining);
    else active.delete(session);
    activeCount--;
  };
}

async function boundedJson(source: Request | Response, limit: number, incoming = false): Promise<unknown> {
  const failure = (size: boolean) => new RelayError(incoming ? (size ? 413 : 400) : 502, incoming ? 'invalid_command' : 'invalid_service_response');
  const len = source.headers.get('content-length');
  if ((len !== null && (!/^\d+$/.test(len) || Number(len) > limit)) || !source.body) {
    await source.body?.cancel().catch(() => undefined);
    throw failure(true);
  }
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const reader = source.body.getReader();
  const deadline = AbortSignal.timeout(incoming ? 8_000 : 20_000);
  const cancel = () => { void reader.cancel().catch(() => undefined); };
  deadline.addEventListener('abort', cancel, { once: true });
  let bytes = 0;
  let data = '';
  try {
    for (;;) {
      const part = await reader.read();
      if (deadline.aborted) throw new RelayError(incoming ? 408 : 504, 'timeout');
      if (part.done) return JSON.parse(data + decoder.decode());
      bytes += part.value.byteLength;
      if (bytes > limit) throw failure(true);
      data += decoder.decode(part.value, { stream: true });
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error instanceof RelayError ? error : failure(false);
  } finally {
    deadline.removeEventListener('abort', cancel);
    reader.releaseLock();
  }
}

async function authorize(request: Request, id: string): Promise<RequestScope> {
  const session = await getSession(request);
  if (!session) throw new RelayError(401, 'session');
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') throw new RelayError(403, 'origin');
  const origin = request.headers.get('origin');
  if ((request.method !== 'GET' || origin !== null) && !isSameOrigin(request)) throw new RelayError(403, 'origin');
  const host = request.headers.get('host') ?? new URL(request.url).host;
  if (!/^[a-z0-9.-]+(?::[0-9]{1,5})?$/i.test(host)) throw new RelayError(403, 'origin');
  const cookie = (request.headers.get('cookie') ?? '').split(';').map(e => e.trim()).find(e => e.startsWith('__Host-foster_demo='));
  if (!cookie) throw new RelayError(401, 'session');
  const fixture = fixtures.cases.find(item => item.id === id);
  if (!fixture) throw new RelayError(404, 'unknown_case');
  const destination = process.env.FOSTER_REVIEW_ORIGIN;
  if (!destination || !/^https:\/\/foster-review\.internal\.[a-z0-9-]+\.[a-z0-9-]+\.azurecontainerapps\.io\/?$/.test(destination)) {
    throw new RelayError(503, 'review_unavailable');
  }
  return { request, fixture, cookie, publicOrigin: origin ?? `https://${host}`, sessionId: session.id,
    service: `${destination.replace(/\/$/, '')}/v1/reviews/${id}/events` };
}

async function serviceCall(scope: RequestScope, after: number | null, body?: unknown, token?: string) {
  const headers = new Headers({ Accept: 'application/json', Cookie: scope.cookie, Origin: scope.publicOrigin, 'Sec-Fetch-Site': 'same-origin' });
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (body) headers.set('Content-Type', 'application/json');
  const timeout = AbortSignal.timeout(20_000);
  let response: Response;
  try {
    response = await fetch(scope.service + (after !== null ? `?after=${after}` : ''), {
      method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined,
      redirect: 'error', cache: 'no-store', signal: AbortSignal.any([scope.request.signal, timeout]),
    });
  } catch { throw new RelayError(timeout.aborted ? 504 : 503, 'review_unavailable'); }
  if (!response.headers.get('content-type')?.startsWith('application/json')) {
    await response.body?.cancel();
    if (response.status === 503) throw new RelayError(503, 'review_unavailable');
    badUpstream();
  }
  const result = await boundedJson(response, 2 * 1024 * 1024);
  if (!response.ok) {
    if (!isObject(result) || typeof result.code !== 'string' || !/^[a-z_]{1,40}$/.test(result.code)
      || ![400,401,403,409,413,422,429,500,503].includes(response.status)) badUpstream();
    throw new RelayError(response.status, result.code, ordinal(result.current_revision) ? result.current_revision : undefined);
  }
  return { result, status: response.status };
}

async function history(scope: RequestScope, after: number): Promise<Event[]> {
  const { result, status } = await serviceCall(scope, after);
  if (status !== 200 || !exact(result, ['events']) || !Array.isArray(result.events)
    || result.events.length > 128 || !result.events.every((v, i) => reviewEvent(v) && v.revision === after + i + 1)) badUpstream();
  return result.events;
}

async function append(scope: RequestScope, body: {event_id: string; expected_revision: number; action: Action}, token?: string) {
  const { result, status } = await serviceCall(scope, null, body, token);
  if (!exact(result, ['event','inserted']) || typeof result.inserted !== 'boolean'
    || status !== (result.inserted ? 201 : 200) || !reviewEvent(result.event)
    || result.event.event_id !== body.event_id || result.event.revision !== body.expected_revision + 1
    || result.event.actor !== (token ? 'agent' : 'operator')) badUpstream();
  return json(result, status);
}

async function propose(scope: RequestScope, id: string, revision: number, locale: Locale) {
  const token = process.env.FOSTER_REVIEW_AGENT_TOKEN;
  if (!token || token.length < 32 || !/^[!-~]+$/.test(token)) throw new RelayError(503, 'review_unavailable');
  // Check the originally requested slot even after subsequent reviews. A browser
  // replay must retrieve the committed proposal before starting another model call.
  const page = await history(scope, Math.max(0, revision - 1));
  const prior = page.find(item => item.revision === revision + 1);
  if (prior && prior.event_id === id) {
    if (prior.actor !== 'agent' || prior.action.type !== 'propose') throw new RelayError(409, 'event_id_conflict');
    return json({ event: prior, inserted: false });
  }
  if (prior || (revision > 0 && page[0]?.revision !== revision)) throw new RelayError(409, 'revision_conflict');
  if (revision >= 512) throw new RelayError(409, 'review_history_full');
  const release = acquireChat(scope.sessionId);
  if (!release) throw new RelayError(429, 'busy');
  try {
    const { page: printed, register } = scope.fixture;
    const action = await generateProposal({ page: printed, register }, locale, scope.request.signal);
    return await append(scope, { event_id: id, expected_revision: revision, action }, token);
  } finally { release(); }
}

export async function reviewRoute(request: Request, context: RouteContext, method: Method): Promise<Response> {
  let release: (() => void) | undefined;
  try {
    const scope = await authorize(request, (await context.params).id);
    release = enter(scope.sessionId);
    const query = new URL(request.url).searchParams;
    if (method === 'history') {
      const raw = query.get('after') ?? '0';
      if ([...query.keys()].some(k => k !== 'after') || query.getAll('after').length > 1 || !/^\d{1,3}$/.test(raw)) badInput();
      return json({ events: await history(scope, Number(raw)) });
    }
    if (query.size) badInput();
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
      || (request.headers.get('content-encoding') ?? 'identity') !== 'identity') throw new RelayError(415, 'content_type');
    const value = await boundedJson(request, 32 * 1024, true);
    if (!isObject(value) || !eventId(value.event_id) || !ordinal(value.expected_revision) || value.expected_revision > 512) badInput();
    if (method === 'operator') {
      if (!exact(value, ['event_id','expected_revision','action']) || !operatorAction(value.action)) badInput();
      return await append(scope, { event_id: value.event_id, expected_revision: value.expected_revision, action: value.action });
    }
    if (!exact(value, ['event_id','expected_revision','locale']) || typeof value.locale !== 'string'
      || !['en','es','de','fr','it'].includes(value.locale)) badInput();
    return await propose(scope, value.event_id, value.expected_revision, value.locale as Locale);
  } catch (error) {
    if (error instanceof RelayError) return json({ code: error.code, current_revision: error.revision ?? null }, error.status);
    if (error instanceof ProposalFailure) return json({ code: error.code }, error.status);
    return json({ code: 'review_unavailable' }, 503);
  } finally { release?.(); }
}
