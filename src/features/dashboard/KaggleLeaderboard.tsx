import { kaggleMethodName, kaggleResults, waveProvenance, waveProvenanceUrl, type KaggleLeaderboardObservation } from "./kaggle-results";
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
const attribution = {
  en: {
    onTime: "Entries accepted before the deadline", ranked: "Ranked entry", margin: "Seconds before the deadline", checked: "Method descriptions checked",
    source: "Team methods and Kaggle acceptance records", archive: "Archived official scores and ranks",
    method: "Kaggle records submission references, acceptance times and scores. The team describes how it produced the three waves.",
    audit: "Independent SHA-256 check of the team’s retained wave CSVs", checksum: "Kaggle did not provide file checksums.",
    practice: "Practice entries after the deadline", late: "Kaggle accepted these entries after the competition closed. The final standings use the on-time entry above.",
  },
  es: {
    onTime: "Envíos aceptados antes del cierre", ranked: "Envío que determinó la clasificación", margin: "Segundos antes del cierre", checked: "Verificación de las descripciones de los métodos",
    source: "Métodos del equipo y registros de aceptación de Kaggle", archive: "Archivo de puntuaciones y puestos oficiales",
    method: "Kaggle registra las referencias, las horas de aceptación y las puntuaciones. El equipo describe cómo produjo las tres olas.",
    audit: "Verificación independiente de las huellas SHA-256 de los CSV conservados por el equipo", checksum: "Kaggle no facilitó huellas de los archivos.",
    practice: "Envíos de práctica posteriores al cierre", late: "Kaggle aceptó estos envíos después del cierre. La clasificación final corresponde al envío presentado a tiempo que aparece arriba.",
  },
  de: {
    onTime: "Fristgerecht angenommene Einreichungen", ranked: "Gewertete Einreichung", margin: "Sekunden vor Fristablauf", checked: "Methodenbeschreibungen geprüft",
    source: "Teamangaben zu Methoden und Kaggle-Eingangsbestätigungen", archive: "Archiv der offiziellen Punktzahlen und Ränge",
    method: "Kaggle dokumentiert die Einreichungsnummern, Eingangszeiten und Punktzahlen. Das Team beschreibt die Methoden der drei Wellen.",
    audit: "Unabhängige SHA-256-Prüfung der vom Team aufbewahrten Wellen-CSV-Dateien", checksum: "Kaggle stellte keine Dateiprüfsummen bereit.",
    practice: "Übungseinreichungen nach Fristablauf", late: "Diese Einreichungen gingen nach Fristablauf ein. Für die Schlussrangliste zählt die oben gekennzeichnete fristgerechte Einreichung.",
  },
  fr: {
    onTime: "Soumissions acceptées avant la clôture", ranked: "Soumission retenue au classement", margin: "Secondes avant la clôture", checked: "Vérification des descriptions des méthodes",
    source: "Méthodes déclarées par l’équipe et relevés de réception Kaggle", archive: "Archive des scores et rangs officiels",
    method: "Kaggle consigne les références, les heures de réception et les scores. L’équipe décrit les méthodes utilisées lors des trois vagues.",
    audit: "Vérification indépendante des empreintes SHA-256 des CSV conservés par l’équipe", checksum: "Kaggle n’a pas fourni d’empreintes des fichiers.",
    practice: "Soumissions d’essai après la clôture", late: "Kaggle a accepté ces soumissions après la clôture. Le classement final tient compte de la soumission identifiée ci-dessus, reçue dans les délais.",
  },
  it: {
    onTime: "Invii accettati prima della scadenza", ranked: "Invio valido per la classifica", margin: "Secondi prima della scadenza", checked: "Verifica delle descrizioni dei metodi",
    source: "Metodi dichiarati dal team e registri di accettazione Kaggle", archive: "Archivio dei punteggi e delle posizioni ufficiali",
    method: "Kaggle registra i riferimenti degli invii, gli orari di accettazione e i punteggi. Il team descrive i metodi usati nelle tre ondate.",
    audit: "Verifica indipendente delle impronte SHA-256 dei CSV conservati dal team", checksum: "Kaggle non ha fornito le impronte dei file.",
    practice: "Invii di prova dopo la scadenza", late: "Questi invii sono stati accettati dopo la chiusura. Per la classifica finale conta l’invio puntuale indicato sopra.",
  },
};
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
  const info = attribution[locale];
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
      <h4>{info.onTime}</h4>
      <p>{info.method} {info.checked} · <Timestamp locale={locale} utc={waveProvenance.observed_utc} /></p>
      <p>{info.audit} · <Timestamp locale={locale} utc={waveProvenance.retained_csv_audit.observed_utc} />. {info.checksum}</p>
      <ul className={styles.entries}>
        {kaggleResults.submissions.map(entry => (
          <li key={entry.ref} data-submission-ref={entry.ref} data-ranked-entry={entry.ref === kaggleResults.ranked_submission_ref || undefined}>
            <h5>{kaggleMethodName(locale, entry.method)}</h5>
            <dl className={styles.facts}>
              <div><dt>{entry.ref === kaggleResults.ranked_submission_ref ? info.ranked : t.ref}</dt><dd><bdi dir="ltr">{entry.ref}</bdi></dd></div>
              <div><dt>{t.sent}</dt><dd><Timestamp locale={locale} utc={entry.submitted_utc} seconds={false} /></dd></div>
              <div><dt>{t.publicScore}</dt><dd data-public-score><bdi dir="ltr">{entry.public_score ?? t.unavailable}</bdi></dd></div>
              {(entry.private_score !== null || kaggleResults.private_leaderboard !== null) && (
                <div><dt>{t.privateScore}</dt><dd data-private-score><bdi dir="ltr">{entry.private_score ?? t.unavailable}</bdi></dd></div>
              )}
              {entry.ref === kaggleResults.ranked_submission_ref && (
                <div><dt>{info.margin}</dt><dd data-seconds-before-close={waveProvenance.ranked_submission_seconds_before_close}>{new Intl.NumberFormat(locale).format(waveProvenance.ranked_submission_seconds_before_close)}</dd></div>
              )}
              {entry.file_sha256 && (
                <div><dt>{t.csvSha}</dt><dd className={styles.hash}><bdi dir="ltr">{entry.file_sha256.slice(0, 12)}…</bdi></dd></div>
              )}
            </dl>
          </li>
        ))}
      </ul>
      <details className={styles.practice} data-practice>
        <summary>{info.practice} ({waveProvenance.practice.length})</summary>
        <p>{info.late}</p>
        <ul className={styles.entries}>
          {waveProvenance.practice.map(entry => (
            <li key={entry.ref} data-practice-ref={entry.ref}>
              <h5>{entry.label} · <bdi dir="ltr">#{entry.ref}</bdi></h5>
              <dl className={styles.facts}>
                <div><dt>{t.sent}</dt><dd><Timestamp locale={locale} utc={entry.accepted_utc} /></dd></div>
                <div><dt>{t.publicScore}</dt><dd><bdi dir="ltr">{entry.public_score}</bdi></dd></div>
                <div><dt>{t.privateScore}</dt><dd><bdi dir="ltr">{entry.private_score}</bdi></dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </details>
      <div className={styles.sources}>
        {boardVerified && <a href={canonicalBoard}>{t.board} ↗</a>}
        <a href={waveProvenanceUrl}>{info.source} ↗</a>
        <a href="/evidence/kaggle/wave-receipt.json">{t.waveReceipt} ↗</a>
        <a href="/evidence/kaggle/submissions.json">{t.receipt} ↗</a>
        <a href="/evidence/kaggle/public-score.json">{t.archive} ↗</a>
      </div>
    </section>
  );
}
