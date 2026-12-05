import { waveProvenanceUrl } from "../dashboard/kaggle-results";
import styles from "./EvidenceCard.module.css";
import { kaggleLinks, originalPublicScoreUrl, submissionsUrl, waveReceiptUrl } from "./kaggle-links";
import { type Evidence, isEvidenceSource, type Locale } from "./protocol";

export default function EvidenceCard({ evidence, locale }: { evidence: Evidence; locale: Locale }) {
  const showKaggleHistory = (evidence.id === "kaggle-public" || evidence.id === "kaggle-comparison") && evidence.source.url === originalPublicScoreUrl;
  return (
    <article className={styles.card} aria-label={evidence.title}>
      <div className={styles.header}>
        <span className={styles.badge}>{evidence.kind.toUpperCase()}</span>
        <h3>{evidence.title}</h3>
      </div>
      <dl className={styles.rows}>
        {evidence.rows.map(({ label, value }) => (
          <div className={styles.row} key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.note}>{evidence.note}</p>
      <div className={styles.links}>
        {showKaggleHistory && (
          <>
            <a href={waveReceiptUrl} rel="noopener noreferrer" target="_blank">
              {kaggleLinks[locale].waves} <span aria-hidden="true">↗</span>
            </a>
            <a href={waveProvenanceUrl} rel="noopener noreferrer" target="_blank">
              {kaggleLinks[locale].methods} <span aria-hidden="true">↗</span>
            </a>
            <a href={submissionsUrl} rel="noopener noreferrer" target="_blank">
              {kaggleLinks[locale].history} <span aria-hidden="true">↗</span>
            </a>
          </>
        )}
        {isEvidenceSource(evidence.source.url) && (
          <a href={evidence.source.url} rel="noopener noreferrer" target="_blank">
            {evidence.source.title} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}
