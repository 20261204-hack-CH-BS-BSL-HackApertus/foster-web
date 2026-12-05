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
  provenance_sha256: string;
};

export type KaggleResults = {
  scope: string;
  team: string;
  public_leaderboard: KaggleLeaderboardObservation;
  private_leaderboard: KaggleLeaderboardObservation | null;
  submissions: KaggleSubmission[];
};

export const kaggleResults: KaggleResults = aggregate;

const methods = {
  en: { original8: "Original Apertus 8B", focused8: "Apertus 8B · printed-field extraction", raw70: "Apertus 8B extraction · raw 70B decisions", fosterOne: "Foster-One · trained Apertus 8B decision head", unverifiedTeam: "Official team entry · method unverified" },
  es: { original8: "Apertus 8B original", focused8: "Apertus 8B · extracción de campos impresos", raw70: "Extracción con Apertus 8B · decisiones con 70B sin adaptar", fosterOne: "Foster-One · clasificador de decisión entrenado sobre Apertus 8B", unverifiedTeam: "Envío oficial del equipo · método sin verificar" },
  de: { original8: "Ursprüngliches Apertus 8B", focused8: "Apertus 8B · Auslesen gedruckter Felder", raw70: "Extraktion mit Apertus 8B · Entscheidungen mit unverändertem 70B", fosterOne: "Foster-One · trainierter Entscheidungskopf auf Apertus 8B", unverifiedTeam: "Offizielle Teameinreichung · Methode unbestätigt" },
  fr: { original8: "Apertus 8B initial", focused8: "Apertus 8B · extraction des champs imprimés", raw70: "Extraction avec Apertus 8B · décisions du 70B sans adaptation", fosterOne: "Foster-One · tête de décision entraînée sur Apertus 8B", unverifiedTeam: "Soumission officielle de l’équipe · méthode non vérifiée" },
  it: { original8: "Apertus 8B originale", focused8: "Apertus 8B · estrazione dei campi stampati", raw70: "Estrazione con Apertus 8B · decisioni con 70B senza adattamento", fosterOne: "Foster-One · classificatore decisionale addestrato su Apertus 8B", unverifiedTeam: "Invio ufficiale della squadra · metodo non verificato" },
};

export function kaggleMethodName(locale: keyof typeof methods, method: string): string {
  const names = methods[locale];
  return Object.hasOwn(names, method) ? names[method as keyof typeof names] : method;
}
