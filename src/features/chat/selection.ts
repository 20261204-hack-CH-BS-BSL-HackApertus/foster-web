import type { ChatMessage, EvidenceKind } from './protocol';

type Selection = {topic: EvidenceKind; caseId?: string};
const evidenceCases = ['en-match','en-account','de-match','de-paid','fr-match','fr-total','it-match','it-absent'];
const caseNumbers: Record<string,string> = {'en-w7':'en-match','en-n4':'en-account','de-p3':'de-match','de-h9':'de-paid','fr-c8':'fr-match','fr-k2':'fr-total','it-g6':'it-match','it-j5':'it-absent'};

function select(question: string): Selection | undefined {
  const text = question.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '');
  const caseId = evidenceCases.find(id => text.includes(id)) ?? Object.entries(caseNumbers).find(([number]) => text.includes(number))?.[1];
  if (caseId) return {topic:'case',caseId};
  if (/(?:\/benchmark|benchmark|score|metric|compar|accuracy|performance|genauigkeit|bewertung|precision|punteggi|latenz|latenc|rendimiento)/.test(text)) return {topic:'benchmark'};
  if (/(?:\/cases|\bcases?\b|beispiel|ejemplo|exemple|esempi|casos|fattur[ae]|factur[ae]s?|rechnung|invoices?)/.test(text) && !/dataset|daten|corpus|donnees|conjunto|quante|how many|combien|wie viele|cuantas/.test(text)) return {topic:'case'};
  if (/(?:\/dataset|dataset|data set|corpus|train|test|dataset|datos|daten|donnees|dati|payment|zahlun|paiement|paghi|pagos)/.test(text)) return {topic:'dataset'};
}

export function selectEvidence(messages: ChatMessage[]): Selection {
  const queries = messages.filter(message => message.role === 'user');
  const current = select(queries.at(-1)?.content ?? '');
  // Short follow-ups inherit the specific case the reviewer was inspecting.
  if (current?.topic !== 'case' && current?.topic) return current;
  if (current?.caseId || /\/cases\b/.test(queries.at(-1)?.content ?? '')) return current ?? {topic:'case'};
  for (const message of queries.slice(0,-1).reverse()) {
    const previous = select(message.content);
    if (previous && (!current || previous.topic === 'case')) return previous;
  }
  return current ?? {topic:'dataset'};
}
