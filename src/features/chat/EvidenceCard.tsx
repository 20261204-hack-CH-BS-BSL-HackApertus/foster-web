import { isEvidenceSource, type Evidence } from "./protocol";
import styles from "./EvidenceCard.module.css";

export default function EvidenceCard({ evidence }: { evidence: Evidence }) {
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
      {isEvidenceSource(evidence.source.url) && (
        <a href={evidence.source.url} rel="noopener noreferrer" target="_blank">
          {evidence.source.title} <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  );
}
