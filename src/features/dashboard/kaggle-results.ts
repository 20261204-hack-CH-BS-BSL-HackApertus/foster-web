import aggregate from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };
import provenance from "../../../public/evidence/kaggle/wave-provenance.json" with { type: "json" };

export const waveProvenanceUrl = "/evidence/kaggle/wave-provenance.json";
export const waveProvenance = provenance;

export type KaggleLeaderboardObservation = {
  score: string;
  rank: number | null;
  ranked_teams: number | null;
  tied: boolean | null;
  observed_utc: string;
  provenance_sha256: string;
};

export type KaggleSubmission = {
  ref: number;
  method: string;
  submitted_utc: string;
  public_score: string | null;
  private_score: string | null;
  file_sha256?: string;
  provenance_sha256: string;
};

export type KaggleResults = {
  scope: string;
  team: string;
  wave_receipt_url?: string;
  public_leaderboard: KaggleLeaderboardObservation;
  private_leaderboard: KaggleLeaderboardObservation | null;
  submissions: KaggleSubmission[];
  ranked_submission_ref?: number;
};

export function withWaveAttribution(board: KaggleResults, source: typeof provenance): KaggleResults {
  const matches = source.on_time.filter(wave => board.submissions.some(entry =>
    entry.ref === wave.ref && Date.parse(entry.submitted_utc) === Date.parse(wave.accepted_utc)
    && entry.public_score === wave.public_score && entry.private_score === wave.private_score));
  const byRef = new Map(matches.map(wave => [wave.ref, wave]));
  const ranked = byRef.get(source.ranked_submission_ref);
  return {
    ...board,
    submissions: board.submissions.map(entry => ({ ...entry, method: byRef.get(entry.ref)?.method ?? entry.method })),
    ranked_submission_ref: ranked && ranked.public_score === board.public_leaderboard.score
      && ranked.private_score === board.private_leaderboard?.score ? ranked.ref : undefined,
  };
}

export const kaggleResults = withWaveAttribution(aggregate, provenance);

const waves = {
  en: { wave1: "Wave 1 · hybrid OCR and registry checks", wave2: "Wave 2 · revised UID and Swiss VAT checks", wave3: "Wave 3 · invoice-number recovery and 14 payment checks" },
  es: { wave1: "Ola 1 · OCR híbrido y comprobaciones de registros", wave2: "Ola 2 · revisión de los controles del UID y del IVA suizo", wave3: "Ola 3 · recuperación de números de factura y 14 controles de pago" },
  de: { wave1: "Welle 1 · hybride Texterkennung und Registerprüfung", wave2: "Welle 2 · überarbeitete UID- und Schweizer MWST-Prüfungen", wave3: "Welle 3 · Rekonstruktion von Rechnungsnummern und 14 Zahlungsprüfungen" },
  fr: { wave1: "Vague 1 · OCR hybride et vérification des registres", wave2: "Vague 2 · révision des contrôles de l’IDE et de la TVA suisse", wave3: "Vague 3 · récupération des numéros de facture et 14 contrôles de paiement" },
  it: { wave1: "Ondata 1 · OCR ibrido e verifiche dei registri", wave2: "Ondata 2 · revisione dei controlli dell’IDI e dell’IVA svizzera", wave3: "Ondata 3 · recupero dei numeri di fattura e 14 controlli di pagamento" },
};

const methods = {
  en: {
    original8: "Original Apertus 8B",
    focused8: "Apertus 8B · printed-field extraction",
    raw70: "Apertus 8B extraction · raw 70B decisions",
    fosterOne: "Foster-One · trained Apertus 8B decision head",
    wave1Veto: "Wave 1 · Dual Apertus v1.5 (8B + 70B) · Hybrid OCR/QR + R01–R28 + 14-control SQLite/VAT veto",
    wave2Calibrated: "Wave 2 · Dual Apertus v1.5 (8B + 70B) · Calibrated CH-VAT & synthetic UID register veto",
    wave3Top1: "Wave 3 · Dual Apertus v1.5 (8B + 70B) · Full INV header recovery + calibrated 14-veto",
    unverifiedTeam: "Official team entry · method unverified",
  },
  es: {
    original8: "Apertus 8B original",
    focused8: "Apertus 8B · extracción de campos impresos",
    raw70: "Extracción con Apertus 8B · decisiones con 70B sin adaptar",
    fosterOne: "Foster-One · clasificador de decisión entrenado sobre Apertus 8B",
    wave1Veto: "Ola 1 · Apertus v1.5 dual (8B + 70B) · OCR/QR híbrido + R01–R28 + 14 controles SQLite/IVA",
    wave2Calibrated: "Ola 2 · Apertus v1.5 dual (8B + 70B) · Veto calibrado de IVA suizo y UID sintéticos",
    wave3Top1: "Ola 3 · Apertus v1.5 dual (8B + 70B) · Recuperación de cabeceras INV + 14 controles calibrados",
    unverifiedTeam: "Envío oficial del equipo · método sin verificar",
  },
  de: {
    original8: "Ursprüngliches Apertus 8B",
    focused8: "Apertus 8B · Auslesen gedruckter Felder",
    raw70: "Extraktion mit Apertus 8B · Entscheidungen mit unverändertem 70B",
    fosterOne: "Foster-One · trainierter Entscheidungskopf auf Apertus 8B",
    wave1Veto: "Welle 1 · Duales Apertus v1.5 (8B + 70B) · Hybrid-OCR/QR + R01–R28 + 14 SQLite-/MWST-Kontrollen",
    wave2Calibrated: "Welle 2 · Duales Apertus v1.5 (8B + 70B) · Kalibrierte CH-MWST- und UID-Registerprüfung",
    wave3Top1: "Welle 3 · Duales Apertus v1.5 (8B + 70B) · Vollständige INV-Kopfzeilenrekonstruktion + kalibrierte 14er-Prüfung",
    unverifiedTeam: "Offizielle Teameinreichung · Methode unbestätigt",
  },
  fr: {
    original8: "Apertus 8B initial",
    focused8: "Apertus 8B · extraction des champs imprimés",
    raw70: "Extraction avec Apertus 8B · décisions du 70B sans adaptation",
    fosterOne: "Foster-One · tête de décision entraînée sur Apertus 8B",
    wave1Veto: "Vague 1 · Double Apertus v1.5 (8B + 70B) · OCR/QR hybride + R01–R28 + 14 contrôles SQLite/TVA",
    wave2Calibrated: "Vague 2 · Double Apertus v1.5 (8B + 70B) · Contrôle calibré TVA CH et IDE synthétiques",
    wave3Top1: "Vague 3 · Double Apertus v1.5 (8B + 70B) · Récupération complète d’en-têtes INV + 14 contrôles calibrés",
    unverifiedTeam: "Soumission officielle de l’équipe · méthode non vérifiée",
  },
  it: {
    original8: "Apertus 8B originale",
    focused8: "Apertus 8B · estrazione dei campi stampati",
    raw70: "Estrazione con Apertus 8B · decisioni con 70B senza adattamento",
    fosterOne: "Foster-One · classificatore decisionale addestrato su Apertus 8B",
    wave1Veto: "Ondata 1 · Doppio Apertus v1.5 (8B + 70B) · OCR/QR ibrido + R01–R28 + 14 controlli SQLite/IVA",
    wave2Calibrated: "Ondata 2 · Doppio Apertus v1.5 (8B + 70B) · Controllo calibrato IVA CH e IDI sintetici",
    wave3Top1: "Ondata 3 · Doppio Apertus v1.5 (8B + 70B) · Recupero completo intestazioni INV + 14 controlli calibrati",
    unverifiedTeam: "Invio ufficiale della squadra · metodo non verificato",
  },
};

export function kaggleMethodName(locale: keyof typeof methods, method: string): string {
  if (Object.hasOwn(waves[locale], method)) return waves[locale][method as keyof typeof waves.en];
  const names = methods[locale];
  return Object.hasOwn(names, method) ? names[method as keyof typeof names] : method;
}
