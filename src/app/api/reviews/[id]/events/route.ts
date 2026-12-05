import { reviewRoute } from '@/lib/review-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, context: Context) {
  return reviewRoute(request, context, 'history');
}

export function POST(request: Request, context: Context) {
  return reviewRoute(request, context, 'operator');
}
