import { kaggleMethodName, kaggleResults, type KaggleLeaderboardObservation } from "./kaggle-results";
import styles from "./KaggleLeaderboard.module.css";

const labels = {
  en: {
    heading: "Public Kaggle leaderboard", team: "Team", score: "Best public score", rank: "Public rank", rankOf: "{rank} of {total} ranked teams",
    rankPending: "Rank unavailable", tie: "Tied at this rank", observed: "Last checked", board: "View official leaderboard", receipt: "View JSON evidence",
    waveReceipt: "Verified wave SHA-256 receipt", csvSha: "CSV SHA-256",
    entries: "Team submissions", sent: "Submitted", ref: "Submission", publicScore: "Public score", privateScore: "Private score", unavailable: "Unavailable",
    final: "Final private leaderboard", finalRank: "Final rank", pending: "The final private leaderboard was unavailable at the last check.", archive: "First public leaderboard observation",
  },
  es: {
    heading: "Clasificación pública de Kaggle", team: "Equipo", score: "Mejor puntuación pública", rank: "Puesto público", rankOf: "{rank} de {total} equipos clasificados",
    rankPending: "Puesto no disponible", tie: "Puesto compartido", observed: "Última comprobación", board: "Ver la clasificación oficial", receipt: "Ver el registro JSON",
    waveReceipt: "Recibo SHA-256 de las olas verificadas", csvSha: "SHA-256 del CSV",
    entries: "Envíos del equipo", sent: "Fecha de envío", ref: "Envío", publicScore: "Puntuación pública", privateScore: "Puntuación privada", unavailable: "No disponible",
    final: "Clasificación privada final", finalRank: "Puesto final", pending: "La clasificación privada final no estaba disponible en la última comprobación.", archive: "Primer registro de la clasificación pública",
  },
  de: {
    heading: "Öffentliche Kaggle-Rangliste", team: "Team", score: "Beste öffentliche Punktzahl", rank: "Öffentlicher Rang", rankOf: "{rank} von {total} gewerteten Teams",
    rankPending: "Rang nicht verfügbar", tie: "Geteilter Rang", observed: "Zuletzt geprüft", board: "Offizielle Rangliste ansehen", receipt: "JSON-Nachweis ansehen",
    waveReceipt: "Verifizierter Wellen-Nachweis (SHA-256)", csvSha: "CSV-SHA-256",
    entries: "Einreichungen des Teams", sent: "Eingereicht", ref: "Einreichung", publicScore: "Öffentliche Punktzahl", privateScore: "Private Punktzahl", unavailable: "Nicht verfügbar",
    final: "Endgültige private Rangliste", finalRank: "Endrang", pending: "Die endgültige private Rangliste war bei der letzten Prüfung noch nicht verfügbar.", archive: "Erster Stand der öffentlichen Rangliste",
  },
  fr: {
    heading: "Classement public Kaggle", team: "Équipe", score: "Meilleur score public", rank: "Rang public", rankOf: "{rank} sur {total} équipes classées",
    rankPending: "Rang indisponible", tie: "Ex æquo à ce rang", observed: "Dernière vérification", board: "Voir le classement officiel", receipt: "Consulter le justificatif JSON",
    waveReceipt: "Reçu SHA-256 des vagues vérifiées", csvSha: "SHA-256 du CSV",
    entries: "Soumissions de l’équipe", sent: "Date de soumission", ref: "Soumission", publicScore: "Score public", privateScore: "Score privé", unavailable: "Indisponible",
    final: "Classement privé final", finalRank: "Rang final", pending: "Le classement privé final était indisponible lors de la dernière vérification.", archive: "Premier relevé du classement public",
  },
  it: {
    heading: "Classifica pubblica di Kaggle", team: "Squadra", score: "Miglior punteggio pubblico", rank: "Posizione pubblica", rankOf: "{rank} su {total} squadre in classifica",
    rankPending: "Posizione non disponibile", tie: "A pari merito", observed: "Ultima verifica", board: "Apri la classifica ufficiale", receipt: "Visualizza il riscontro in JSON",
    waveReceipt: "Ricevuta SHA-256 delle ondate verificate", csvSha: "SHA-256 del CSV",
    entries: "Invii della squadra", sent: "Data di invio", ref: "Invio", publicScore: "Punteggio pubblico", privateScore: "Punteggio privato", unavailable: "Non disponibile",
    final: "Classifica privata finale", finalRank: "Posizione finale", pending: "La classifica privata finale non era disponibile all’ultima verifica.", archive: "Prima rilevazione della classifica pubblica",
  },
};

type Locale = keyof typeof labels;
const canonicalBoard = "https://www.kaggle.com/competitions/hackapertus-artificialy/leaderboard";

function Timestamp({ utc, locale, seconds = true }: { utc: string; locale: Locale; seconds?: boolean }) {
  const format = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    second: seconds ? "2-digit" : undefined, timeZoneName: "short",
  });
  return <time dateTime={utc}>{format.format(new Date(utc))}</time>;
}

function BoardFacts({ observation, locale, privateBoard = false }: { observation: KaggleLeaderboardObservation; locale: Locale; privateBoard?: boolean }) {
  const t = labels[locale];
  const { rank, ranked_teams: total } = observation;
  const number = new Intl.NumberFormat(locale);
  const rankLabel = rank === null ? t.rankPending : total === null ? number.format(rank)
    : t.rankOf.replace("{rank}", number.format(rank)).replace("{total}", number.format(total));
  return (
    <dl className={styles.facts} data-leaderboard={privateBoard ? "private" : "public"}>
      <div><dt>{t.team}</dt><dd>{kaggleResults.team}</dd></div>
      <div><dt>{privateBoard ? t.privateScore : t.score}</dt><dd data-score><bdi dir="ltr">{observation.score}</bdi></dd></div>
      <div><dt>{privateBoard ? t.finalRank : t.rank}</dt><dd data-rank>{rankLabel}{rank !== null && observation.tied ? ` · ${t.tie}` : ""}</dd></div>
      <div><dt>{t.observed}</dt><dd><Timestamp locale={locale} utc={observation.observed_utc} /></dd></div>
    </dl>
  );
}

export default function KaggleLeaderboard({ locale, receipt }: { locale: Locale; receipt: { leaderboard_url?: string } }) {
  const t = labels[locale];
  const boardVerified = receipt.leaderboard_url === canonicalBoard || receipt.leaderboard_url === canonicalBoard + "/";
  return (
    <section className={styles.leaderboard} aria-labelledby="kaggle-leaderboard-title">
      <h3 id="kaggle-leaderboard-title">{t.heading}</h3>
      <BoardFacts locale={locale} observation={kaggleResults.public_leaderboard} />
      {kaggleResults.private_leaderboard ? (
        <>
          <h4>{t.final}</h4>
          <BoardFacts locale={locale} observation={kaggleResults.private_leaderboard} privateBoard />
        </>
      ) : <p className={styles.pending} data-private-pending>{t.pending}</p>}
      <h4>{t.entries}</h4>
      <ul className={styles.entries}>
        {kaggleResults.submissions.map(entry => (
          <li key={entry.ref} data-submission-ref={entry.ref}>
            <h5>{kaggleMethodName(locale, entry.method)}</h5>
            <dl className={styles.facts}>
              <div><dt>{t.ref}</dt><dd><bdi dir="ltr">{entry.ref}</bdi></dd></div>
              <div><dt>{t.sent}</dt><dd><Timestamp locale={locale} utc={entry.submitted_utc} seconds={false} /></dd></div>
              <div><dt>{t.publicScore}</dt><dd data-public-score><bdi dir="ltr">{entry.public_score ?? t.unavailable}</bdi></dd></div>
              {(entry.private_score !== null || kaggleResults.private_leaderboard !== null) && (
                <div><dt>{t.privateScore}</dt><dd data-private-score><bdi dir="ltr">{entry.private_score ?? t.unavailable}</bdi></dd></div>
              )}
              {entry.file_sha256 && (
                <div><dt>{t.csvSha}</dt><dd className={styles.hash}><bdi dir="ltr">{entry.file_sha256.slice(0, 12)}…</bdi></dd></div>
              )}
            </dl>
          </li>
        ))}
      </ul>
      <div className={styles.sources}>
        {boardVerified && <a href={canonicalBoard}>{t.board} ↗</a>}
        <a href="/evidence/kaggle/wave-receipt.json">{t.waveReceipt} ↗</a>
        <a href="/evidence/kaggle/submissions.json">{t.receipt} ↗</a>
        <a href="/evidence/kaggle/public-score.json">{t.archive} ↗</a>
      </div>
    </section>
  );
}
