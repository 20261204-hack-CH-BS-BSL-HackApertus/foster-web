import { isEvidenceSource, type Evidence, type Locale } from "./protocol";
import { kaggleLinks, originalPublicScoreUrl, submissionsUrl } from "./kaggle-links";
import { waveProvenanceUrl } from "../dashboard/kaggle-results";
import styles from "./EvidenceCard.module.css";

export default function EvidenceCard({ evidence, locale }: { evidence: Evidence; locale: Locale }) {
  const showKaggleHistory = (evidence.id === "kaggle-public" || evidence.id === "kaggle-comparison") && evidence.source.url === originalPublicScoreUrl;
  return (
    <article className={styles.card} aria-label={evidence.title}>
      <h3>{evidence.title}</h3>
      <dl>
        {evidence.rows.map(({ label, value }) => (
          <div className={styles.row} key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{evidence.note}</p>
      {showKaggleHistory && (
        <>
          <a href={submissionsUrl} rel="noopener noreferrer" target="_blank">
            {kaggleLinks[locale].history} <span aria-hidden="true">↗</span>
          </a>
          <a href={waveProvenanceUrl} rel="noopener noreferrer" target="_blank">
            {kaggleLinks[locale].methods} <span aria-hidden="true">↗</span>
          </a>
        </>
      )}
      {isEvidenceSource(evidence.source.url) && (
        <a href={evidence.source.url} rel="noopener noreferrer" target="_blank">
          {evidence.source.title} <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  );
}
