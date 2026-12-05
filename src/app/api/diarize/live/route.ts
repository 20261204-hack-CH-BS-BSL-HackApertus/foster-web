import { available, close, feed, LiveError, start } from '@/features/chat/live-relay';
import { diarizationConfig } from '@/features/chat/server-config';
import { getSession, isSameOrigin } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Cookie' };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

export async function GET(request: Request) {
  const off = { available: false, transcription: false };
  if (!await getSession(request)) return Response.json(off, { status: 401, headers });
  const config = diarizationConfig();
  return Response.json(config ? await available(config) : off, { headers });
}

async function mutate(request: Request, remove = false) {
  if (!isSameOrigin(request)) return fail(403, 'origin');
  const session = await getSession(request);
  if (!session) return fail(401, 'session');
  const config = diarizationConfig();
  if (!config) return fail(503, 'unavailable');
  try {
    if (remove) {
      close(request, session.id);
      return new Response(null, { status: 204, headers });
    }
    const action = request.headers.get('x-foster-action');
    if (action === 'start') {
      return Response.json(await start(config, session.id, request), { status: 201, headers });
    }
    if (action !== 'chunk' && action !== 'final') return fail(400, 'action');
    return Response.json(await feed(request, session.id, action === 'final'), { headers });
  } catch (error) {
    if (request.signal.aborted) return fail(499, 'cancelled');
    if (error instanceof LiveError) return fail(error.status, error.message);
    if (error instanceof Error && error.name === 'TimeoutError') return fail(504, 'timeout');
    return fail(502, 'service');
  }
}

export const POST = (request: Request) => mutate(request);
export const DELETE = (request: Request) => mutate(request, true);
