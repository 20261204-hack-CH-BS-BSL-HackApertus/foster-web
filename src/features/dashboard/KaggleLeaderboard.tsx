import styles from "./KaggleLeaderboard.module.css";

const labels = {
  en: { heading: "Public Kaggle leaderboard", team: "Team", score: "Public score", rank: "Rank", rankOf: "{rank} of {total} ranked teams", rankPending: "Awaiting ranked result", tie: "Tied at this rank", observed: "Last checked", board: "View official leaderboard", receipt: "View JSON evidence" },
  es: { heading: "Clasificación pública de Kaggle", team: "Equipo", score: "Puntuación pública", rank: "Puesto", rankOf: "{rank} de {total} equipos clasificados", rankPending: "Pendiente de confirmación", tie: "Puesto compartido", observed: "Última comprobación", board: "Ver la clasificación oficial", receipt: "Ver el registro JSON" },
  de: { heading: "Öffentliche Kaggle-Rangliste", team: "Team", score: "Öffentliche Punktzahl", rank: "Rang", rankOf: "{rank} von {total} gewerteten Teams", rankPending: "Rang noch unbestätigt", tie: "Geteilter Rang", observed: "Zuletzt geprüft", board: "Offizielle Rangliste ansehen", receipt: "JSON-Nachweis ansehen" },
  fr: { heading: "Classement public Kaggle", team: "Équipe", score: "Score public", rank: "Rang", rankOf: "{rank} sur {total} équipes classées", rankPending: "En attente de confirmation", tie: "Ex æquo à ce rang", observed: "Dernière vérification", board: "Voir le classement officiel", receipt: "Consulter le justificatif JSON" },
  it: { heading: "Classifica pubblica di Kaggle", team: "Squadra", score: "Punteggio pubblico", rank: "Posizione", rankOf: "{rank} su {total} squadre in classifica", rankPending: "In attesa di conferma", tie: "A pari merito", observed: "Ultima verifica", board: "Apri la classifica ufficiale", receipt: "Visualizza il riscontro in JSON" },
};

type ScoreReceipt = {
  scope: string;
  team: string;
  public_score: string;
  observed_utc: string;
  rank?: number | null;
  ranked_teams?: number;
  tied?: boolean;
  leaderboard_url?: string;
};

const schemaScope = "kaggle-public-leaderboard";
const canonicalBoard = "https://www.kaggle.com/competitions/hackapertus-artificialy/leaderboard";
const evidence = "/evidence/kaggle/public-score.json";

export default function KaggleLeaderboard({ locale, receipt }: { locale: keyof typeof labels; receipt: ScoreReceipt }) {
  const t = labels[locale];
  const checked = new Date(receipt.observed_utc);
  if (receipt.scope !== schemaScope || !receipt.team.trim() || typeof receipt.public_score !== "string" || !receipt.public_score || !Number.isFinite(checked.getTime())) return null;

  const rank = typeof receipt.rank === "number" && Number.isSafeInteger(receipt.rank) && receipt.rank > 0 ? receipt.rank : undefined;
  const total = receipt.ranked_teams;
  const number = new Intl.NumberFormat(locale);
  let rankLabel = t.rankPending;
  if (rank !== undefined) {
    rankLabel = typeof total === "number" && Number.isSafeInteger(total) && total >= rank
      ? t.rankOf.replace("{rank}", number.format(rank)).replace("{total}", number.format(total))
      : number.format(rank);
  }
  const boardVerified = receipt.leaderboard_url === canonicalBoard || receipt.leaderboard_url === canonicalBoard + "/";
  const checkedLabel = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
  }).format(checked);
  return (
    <section className={styles.leaderboard} aria-labelledby="kaggle-leaderboard-title">
      <h3 id="kaggle-leaderboard-title">{t.heading}</h3>
      <dl className={styles.facts}>
        <div><dt>{t.team}</dt><dd>{receipt.team}</dd></div>
        <div><dt>{t.score}</dt><dd><bdi dir="ltr">{receipt.public_score}</bdi></dd></div>
        <div><dt>{t.rank}</dt><dd>{rankLabel}{rank && receipt.tied === true ? ` · ${t.tie}` : ""}</dd></div>
        <div><dt>{t.observed}</dt><dd><time dateTime={receipt.observed_utc}>{checkedLabel}</time></dd></div>
      </dl>
      <div className={styles.sources}>
        {boardVerified && <a href={canonicalBoard}>{t.board} ↗</a>}
        <a href={evidence}>{t.receipt} ↗</a>
      </div>
    </section>
  );
}
