import archived from "../../../public/evidence/kaggle/public-score.json" with { type: "json" };
import type { KaggleResults } from "../dashboard/kaggle-results";
import type { Slide } from "./content";

const copy = {
  en: {
    publicTitle: "Foster on the public leaderboard", finalTitle: "Foster’s final Kaggle result",
    publicShort: "Public leaderboard", finalShort: "Final leaderboard", publicScore: "Best public score", finalScore: "Final private score",
    publicRank: "Public rank", finalRank: "Final rank", tied: "tied", submissions: "Team submissions",
    pilot: "We are seeking an accounts-payable team for a supervised on-premises pilot.",
    waveMethod: "The team reports normalizing INV- prefixes, recovering 73 invoice numbers from headers and applying 14 calibrated rules.",
    waveEntry: (ref: number) => `Kaggle ranked entry #${ref}. Foster calls it Wave 3.`,
    unverified: (ref: number) => `Team entry #${ref} matched the final score. Its method is unverified.`,
    publicNote: "Kaggle public leaderboard", finalNote: "Kaggle final private leaderboard", pending: "The final standings depend on Kaggle’s private test set.", missing: "Kaggle has not reported the team’s rank.",
  },
  es: {
    publicTitle: "Foster en la clasificación pública", finalTitle: "Resultado final de Foster en Kaggle",
    publicShort: "Clasificación pública", finalShort: "Clasificación final", publicScore: "Mejor puntuación pública", finalScore: "Puntuación privada final",
    publicRank: "Puesto público", finalRank: "Puesto final", tied: "empatado", submissions: "Envíos del equipo",
    pilot: "Buscamos un equipo de cuentas por pagar para realizar un piloto supervisado en sus instalaciones.",
    waveMethod: "El equipo informa que normalizó prefijos INV-, recuperó 73 números de factura de los encabezados y aplicó 14 reglas calibradas.",
    waveEntry: (ref: number) => `Kaggle clasificó el envío n.º ${ref}. Foster lo denomina «Wave 3».`,
    unverified: (ref: number) => `El envío del equipo n.º ${ref} obtuvo la puntuación final. Su método sigue sin verificar.`,
    publicNote: "Clasificación pública de Kaggle", finalNote: "Clasificación privada final de Kaggle", pending: "La clasificación final depende del conjunto de prueba privado de Kaggle.", missing: "Kaggle aún no ha publicado el puesto del equipo.",
  },
  de: {
    publicTitle: "Foster auf der öffentlichen Rangliste", finalTitle: "Fosters Endergebnis auf Kaggle",
    publicShort: "Öffentliche Rangliste", finalShort: "Schlussrangliste", publicScore: "Beste öffentliche Punktzahl", finalScore: "Endgültige private Punktzahl",
    publicRank: "Öffentlicher Rang", finalRank: "Schlussrang", tied: "geteilt", submissions: "Einreichungen des Teams",
    pilot: "Für einen begleiteten Pilotversuch vor Ort suchen wir ein Team aus der Kreditorenbuchhaltung.",
    waveMethod: "Nach Angaben des Teams vereinheitlichte es das Präfix „INV-“, gewann 73 Rechnungsnummern aus Kopfzeilen und nutzte 14 kalibrierte Regeln.",
    waveEntry: (ref: number) => `Kaggle wertete Einreichung Nr. ${ref}. Foster nennt sie „Wave 3“.`,
    unverified: (ref: number) => `Die Teameinreichung Nr. ${ref} erreichte die endgültige Punktzahl. Ihre Methode ist unbestätigt.`,
    publicNote: "Öffentliche Kaggle-Rangliste", finalNote: "Endgültige private Kaggle-Rangliste", pending: "Für die Schlussrangliste zählt der private Testsatz von Kaggle.", missing: "Kaggle hat den Rang des Teams noch nicht veröffentlicht.",
  },
  fr: {
    publicTitle: "Foster au classement public", finalTitle: "Résultat final de Foster sur Kaggle",
    publicShort: "Classement public", finalShort: "Classement final", publicScore: "Meilleur score public", finalScore: "Score privé final",
    publicRank: "Rang public", finalRank: "Rang final", tied: "ex æquo", submissions: "Soumissions de l’équipe",
    pilot: "Nous cherchons une équipe de comptabilité fournisseurs pour un essai supervisé sur site.",
    waveMethod: "L’équipe indique avoir normalisé les préfixes INV-, récupéré 73 numéros de facture dans les en-têtes et appliqué 14 règles calibrées.",
    waveEntry: (ref: number) => `Kaggle a classé la soumission nº ${ref}. Foster l’appelle « Wave 3 ».`,
    unverified: (ref: number) => `La soumission d’équipe nº ${ref} a obtenu le score final. Sa méthode reste à vérifier.`,
    publicNote: "Classement public Kaggle", finalNote: "Classement privé final Kaggle", pending: "Le classement final dépend du jeu de test privé de Kaggle.", missing: "Kaggle n’a pas encore publié le rang de l’équipe.",
  },
  it: {
    publicTitle: "Foster nella classifica pubblica", finalTitle: "Risultato finale di Foster su Kaggle",
    publicShort: "Classifica pubblica", finalShort: "Classifica finale", publicScore: "Miglior punteggio pubblico", finalScore: "Punteggio privato finale",
    publicRank: "Posizione pubblica", finalRank: "Posizione finale", tied: "a pari merito", submissions: "Invii della squadra",
    pilot: "Cerchiamo una squadra di contabilità fornitori per un progetto pilota supervisionato presso l’azienda.",
    waveMethod: "Il team riferisce di aver normalizzato i prefissi INV-, recuperato 73 numeri di fattura dalle intestazioni e applicato 14 regole calibrate.",
    waveEntry: (ref: number) => `Kaggle ha classificato l’invio n. ${ref}. Foster lo chiama «Wave 3».`,
    unverified: (ref: number) => `L’invio della squadra n. ${ref} ha ottenuto il punteggio finale. Il metodo resta da verificare.`,
    publicNote: "Classifica pubblica di Kaggle", finalNote: "Classifica privata finale di Kaggle", pending: "La classifica finale dipende dal set di test privato di Kaggle.", missing: "Kaggle non ha ancora pubblicato la posizione della squadra.",
  },
};

export function currentResultSlide(locale: keyof typeof copy, results: KaggleResults): (Slide & { waveProvenance: boolean }) | null {
  const board = results.public_leaderboard;
  const final = results.private_leaderboard;
  const publicChanged = Number(board.score) !== Number(archived.public_score)
    || (board.rank !== null && board.rank !== archived.rank)
    || (board.ranked_teams !== null && board.ranked_teams !== archived.ranked_teams)
    || (board.tied !== null && board.tied !== archived.tied);
  if (!publicChanged && !final) return null;

  const t = copy[locale];
  const observed = final ?? board;
  const stamp = observed.observed_utc.replace("T", " ").replace(/Z$/, " UTC");
  const rank = observed.rank === null ? "—" : [observed.rank, observed.ranked_teams].filter((n) => n !== null).join("/");
  const rankLabel = final ? t.finalRank : t.publicRank;
  const rankItem = { value: rank, label: observed.rank !== null && observed.tied ? `${rankLabel} (${t.tied})` : rankLabel };
  const notes = [`${final ? t.finalNote : t.publicNote} · ${stamp}.`];
  const rankedWave = final && results.submissions.find(entry =>
    entry.ref === results.ranked_submission_ref && entry.method === "wave3"
    && entry.public_score === board.score && entry.private_score === final.score);
  if (!final) notes.push(t.pending);
  if (observed.rank === null) notes.push(t.missing);
  if (rankedWave) {
    notes.push(t.waveEntry(rankedWave.ref));
  } else if (final) {
    const matches = results.submissions.filter(entry => entry.private_score !== null && Number(entry.private_score) === Number(final.score));
    if (matches.length === 1 && matches[0].method === "unverifiedTeam") notes.push(t.unverified(matches[0].ref));
  }

  return {
    short: final ? t.finalShort : t.publicShort,
    title: final ? t.finalTitle : t.publicTitle,
    body: rankedWave ? `${t.waveMethod} ${t.pilot}` : t.pilot,
    items: [
      { label: t.publicScore, value: board.score },
      final ? { label: t.finalScore, value: final.score } : rankItem,
      final ? rankItem : { label: t.submissions, value: String(results.submissions.length) },
    ],
    note: notes.join(" "),
    waveProvenance: Boolean(rankedWave),
  };
}
