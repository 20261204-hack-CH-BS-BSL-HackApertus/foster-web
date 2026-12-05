export type Locale = 'en' | 'es' | 'de' | 'fr' | 'it';
export interface ChatMessage { role: 'user' | 'assistant'; content: string }
export interface ChatRequest { locale: Locale; messages: ChatMessage[] }
export type EvidenceKind = 'dataset' | 'benchmark' | 'case';
export interface Evidence {
  id: string;
  kind: EvidenceKind;
  title: string;
  rows: { label: string; value: string }[];
  source: { title: string; url: string };
  note: string;
}
export type ErrorCode = 'provider_unavailable' | 'provider_timeout' | 'empty_answer' | 'invalid_response' | 'cancelled';
export type ChatEvent =
  | {type:'trace'; step:'evidence' | 'apertus'; state:'started' | 'completed' | 'failed'; at:string}
  | {type:'evidence'; evidence:Evidence}
  | {type:'text'; text:string}
  | {type:'error'; code:ErrorCode}
  | {type:'done'};

export function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const oneOf = (value: unknown, options: string[]) => typeof value === 'string' && options.includes(value);
const str = (value: unknown, max: number) => typeof value === 'string' && value.length <= max;

const sources = new Set([
  '/evidence/598c1a8/dataset.json', '/evidence/598c1a8/text-cases.json',
  '/evidence/598c1a8/pdf-cases.json', '/evidence/598c1a8/grounding.json',
  '/evidence/decision-controls/hosted.json', '/evidence/decision-controls/native.json',
  '/evidence/decision-controls/organizer-t4.json',
  '/evidence/organizer-preparation/manifest.json',
  '/evidence/organizer-pdf/score.json', '/evidence/kaggle/public-score.json',
  '/evidence/supplier-holdout/assessment.json',
]);
export function isEvidenceSource(value: unknown): value is string {
  return typeof value === 'string' && sources.has(value);
}

export function isChatEvent(value: unknown): value is ChatEvent {
  if (!isObject(value)) return false;
  if (value.type === 'done') return true;
  if (value.type === 'text') return str(value.text, 16384);
  if (value.type === 'error') return oneOf(value.code, ['provider_unavailable','provider_timeout','empty_answer','invalid_response','cancelled']);
  if (value.type === 'trace') return oneOf(value.step,['evidence','apertus']) && oneOf(value.state,['started','completed','failed']) && typeof value.at === 'string' && Number.isFinite(Date.parse(value.at));
  if (value.type !== 'evidence' || !isObject(value.evidence)) return false;
  const e=value.evidence;
  return oneOf(e.kind,['dataset','benchmark','case']) && str(e.id,120) && str(e.title,350) && str(e.note,4096) && Array.isArray(e.rows) && e.rows.length <= 64 && e.rows.every(row=>isObject(row) && str(row.label,512) && str(row.value,4096)) && isObject(e.source) && str(e.source.title,512) && isEvidenceSource(e.source.url);
}
