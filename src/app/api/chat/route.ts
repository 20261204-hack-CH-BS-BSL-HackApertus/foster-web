import { getSession, isSameOrigin } from '@/lib/session';
import { acquireChat } from '@/features/chat/chat-capacity';
import { lookupEvidence } from '@/features/chat/evidence';
import { generateReply, ModelError } from '@/features/chat/provider';
import type { ChatEvent, ErrorCode } from '@/features/chat/protocol';
import { parseRequest, readBody } from '@/features/chat/request';
import { selectEvidence } from '@/features/chat/selection';
import { providerConfig } from '@/features/chat/server-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const noStore = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const fail = (status: number, error: string) => Response.json({error},{status,headers:noStore});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403,'origin');
  const session = await getSession(request);
  if (!session) return fail(401,'session');
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return fail(415,'content_type');
  let input;
  try { input = parseRequest(await readBody(request)); }
  catch (error) { return fail(error instanceof Error && error.message === 'payload_size' ? 413 : 400,'invalid_request'); }
  if (!input) return fail(400,'invalid_request');
  const release = acquireChat(session.id);
  if (!release) return fail(429,'busy');
  const config = providerConfig();
  const upstream = new AbortController();
  const timeout = AbortSignal.timeout(90000);
  const signal = AbortSignal.any([upstream.signal, timeout, request.signal]);
  const encoder = new TextEncoder();
  let disconnected = false;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => { if (!disconnected && !request.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event)+'\n')); };
      let step: 'evidence' | 'apertus' = 'evidence';
      const trace = (state:'started'|'completed'|'failed') => send({type:'trace', step, state, at:new Date().toISOString()});
      try {
        trace('started');
        const {topic,caseId,view} = selectEvidence(input.messages);
        const evidence = await lookupEvidence(topic, input.locale, caseId, view);
        send({type:'evidence',evidence}); trace('completed');
        step = 'apertus';
        if (!config) { send({type:'error',code:'provider_unavailable'}); return; }
        trace('started');
        await generateReply(config,input,evidence,signal,(text)=>send({type:'text',text}));
        trace('completed'); send({type:'done'});
      } catch (error) {
        if (!disconnected && !request.signal.aborted) {
          const code: ErrorCode = timeout.aborted ? 'provider_timeout' : error instanceof ModelError ? error.code : 'provider_unavailable';
          trace('failed'); send({type:'error',code});
        }
      } finally {
        release();
        if (!disconnected) controller.close();
      }
    },
    cancel() { disconnected = true; upstream.abort(); },
  });
  return new Response(body,{headers:{...noStore,'Content-Type':'application/x-ndjson; charset=utf-8','X-Accel-Buffering':'no'}});
}
