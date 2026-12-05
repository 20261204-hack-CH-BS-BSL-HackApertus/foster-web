import aggregate from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };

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
};

export const kaggleResults: KaggleResults = aggregate;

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
  const names = methods[locale];
  return Object.hasOwn(names, method) ? names[method as keyof typeof names] : method;
}
