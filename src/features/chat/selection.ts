import type { ChatMessage, EvidenceKind } from './protocol';
import type { EvidenceView } from './evidence';

type Selection = {topic: EvidenceKind; caseId?: string; view?: EvidenceView};
const evidenceCases = ['en-match','en-account','de-match','de-paid','fr-match','fr-total','it-match','it-absent'];
const caseNumbers: Record<string,string> = {'en-w7':'en-match','en-n4':'en-account','de-p3':'de-match','de-h9':'de-paid','fr-c8':'fr-match','fr-k2':'fr-total','it-g6':'it-match','it-j5':'it-absent'};

function select(question: string): Selection | undefined {
  const text = question.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '');
  if (/(?:^|\s)(?:\/waves|@wave3-top1)\b/.test(text)) return {topic:'benchmark',view:'kaggle-public'};
  if (/(?:^|\s)(?:\/formula|@foster-one)\b/.test(text)) return {topic:'benchmark',view:'native'};
  if (/(?:^|\s)@apertus-70b\b/.test(text)) return {topic:'benchmark',view:'paired'};
  if (/(?:^|\s)@dataset-400\b/.test(text)) return {topic:'dataset',view:'preparation'};
  if (/(?:^|\s)@elsinore-sqlite\b/.test(text)) return {topic:'case'};
  const caseId = evidenceCases.find(id => text.includes(id)) ?? Object.entries(caseNumbers).find(([number]) => text.includes(number))?.[1];
  if (caseId) return {topic:'case',caseId};
  const supplier = /supplier|vendor|proveedor|lieferant|fournisseur|fornitor/.test(text);
  const count24 = /\b(?:24|twenty[ -]four|veinticuatro|vierundzwanzig|vingt[ -]quatre|ventiquattro)\b/.test(text);
  const heldOut = /hold[ -]?out|held[ -]?out|prospecti|reservad|reserves?|riservat|zuruckgehalt|abgetrennt|unbenutzt/.test(text);
  const challenger = /challenger|ablation|ablacion|ablazione|retador|variante|candidat|kandidat|herausforder/.test(text);
  const rerun = /re[ -]?run|retest|nueva ejecucion|nueva prueba|repeticion|neulauf|erneute[rnms]? (?:lauf|auswertung|prufung)|nouvel essai|nouvelle execution|riesecuzione|nuova esecuzione/.test(text);
  const pdf = /\bpdfs?\b/.test(text);
  const eightControls = /\b(?:eight|ocho|acht|huit|otto|8)\b/.test(text);
  if ((supplier && (count24 || heldOut || challenger || rerun)) || (challenger && count24) || (pdf && !eightControls && (challenger || rerun))) {
    return {topic:'benchmark',view:'supplier-holdout'};
  }
  const leaderboard = /\bleaderboard\b|clasificacion publica|tabla de posiciones|offentliche rangliste|classement public|classifica pubblica/.test(text);
  const standing = /score|rank|standing|result|puntuacion|puesto|posicion|punto|rang|platz|wertung|punkt|rangliste|classifica|classement|punteggio|posizione|comp[ae]|vergleich|publi|offentlich|submission|envio|einreichung|soumission|invii|invio|privat|final|method|metod|verfahren|practice|practica|pratique|ubung|esercitazion/.test(text);
  const wave = /\b(?:wave|ola|oleada|welle|vague|ondata)[ -]*[123]\b/.test(text);
  const kaggle = leaderboard || wave || /\bkaggle\b/.test(text) && (standing || /^kaggle[ ?!.]*$/.test(text));
  if (kaggle) {
    const controls = /\bpdfs?\b/.test(text) && /organi[sz]|veranstalter|sponsor|etiquet|beschriftet|etichett|annot|label(?:l)?ed/.test(text) ||
      /(?:eight|ocho|acht|huit|otto|8)\s+(?:labeled\s+|etiquetados\s+|beschriftete\w*\s+|annotes?\s+|etichettati\s+)?(?:control|kontroll|controll)/.test(text);
    return {topic:'benchmark',view:controls ? 'kaggle-comparison' : 'kaggle-public'};
  }
  const t4 = /\b(?:t[ -]?4|tesla t four|tesla te cuatro|tesla t vier|tesla te quatre|tesla ti quattro|nf[ -]?4)\b/.test(text);
  const h200 = /\b(?:h[ -]?200|bf[ -]?16)\b/.test(text);
  const hosted = /gemini|\bcarbon\b|\bdecision[ -]?1\b/.test(text);
  if ((t4 && (h200 || hosted)) || /\b(?:six[ -]runs?|seis ejecuciones|sechs laufe|six essais|sei esecuzioni)\b/.test(text)) return {topic:'benchmark',view:'paired'};
  if (t4) return {topic:'benchmark',view:'organizer-t4'};
  const organizer = /organi[sz]|sponsor|artificialy|veranstalter|patrocin|offiziell|official|oficial|officiel|ufficial|labeled|labelled|etiquet|beschriftet|annot[eié]|etichett/.test(text);
  const invoiceScore = /\bpdfs?\b|\bocr\b|weighte?d extraction|\bscorer\b|\bscore\b|puntuaci|evaluador|bewertung|auswertung|punteggio|evaluation|benchmark/.test(text);
  const competitionScore = /\b(?:challenge score|competition score|puntuacion del reto|wettbewerbswertung|score du defi|punteggio della sfida)\b/.test(text);
  if (competitionScore && !/\bpdfs?\b/.test(text)) return {topic:'benchmark',view:'kaggle-public'};
  if (organizer && invoiceScore) return {topic:'benchmark',view:'organizer-pdf'};
  if (/grounding|locali[sz]|lokalisier|recuadro|bounding box|\biou\b|\bp95\b.*\bpng\b/.test(text)) return {topic:'benchmark',view:'grounding'};
  if (/\bpdfs?\b|\bocr\b|falso (?:bloqueo|positivo)|false hold/.test(text)) return {topic:'benchmark',view:'pdf'};
  if (hosted && h200) return {topic:'benchmark',view:'h200-paired'};
  if (hosted) {
    return {topic:'benchmark',view:/apertus|foster[ -]?one|\bh200\b|\bbf16\b/.test(text) ? 'paired' : 'hosted'};
  }
  if (/^\/benchmark\s*$/.test(text)) return {topic:'benchmark',view:'organizer-pdf'};
  if (/foster[ -]?one|\bh200\b|\bbf16\b|rank.one/.test(text)) return {topic:'benchmark',view:'native'};
  if (/\b322\b|\b644\b|\b78\b|augment|aument|erweiter|augmentation|prepar|aufbereit|issuer.group|grouped split|particion|aufteilung|validaci|validier|validation|validazion/.test(text)) return {topic:'dataset',view:'preparation'};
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
