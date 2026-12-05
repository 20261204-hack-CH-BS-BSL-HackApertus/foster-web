import manifest from "../../../../public/evidence/organizer-preparation/manifest.json";
import { dataset } from "../data";
import { preparationCopy } from "./preparation-copy";
import styles from "./PreparationPanel.module.css";

const fieldKeys = ["payment.reference", "issuer.uid", "payment.iban", "total", "number"] as const;

export default function PreparationPanel({ locale }: { locale: keyof typeof preparationCopy }) {
  const t = preparationCopy[locale];
  const rows = [
    [t.original, manifest.split_invoices.train, manifest.split_invoices.validation],
    [t.groups, manifest.split_issuer_groups.train, manifest.split_issuer_groups.validation],
    [t.prepared, manifest.prepared_examples.train, manifest.prepared_examples.validation],
  ] as const;
  const overlaps = [
    [t.group, manifest.issuer_overlap], [t.name, manifest.printed_name_overlap], [t.uid, manifest.printed_uid_overlap],
  ] as const;
  return (
    <section className={styles.panel} aria-labelledby="preparation-title">
      <header className={styles.heading}>
        <h3 id="preparation-title">{t.title}</h3>
        <a href="/evidence/organizer-preparation/manifest.json">{t.source} ↗</a>
      </header>
      <table>
        <thead><tr><th scope="col">{manifest.source_invoices} · {t.original}</th><th scope="col">{t.train}</th><th scope="col">{t.validation}</th></tr></thead>
        <tbody>{rows.map(([label, fit, validation]) => (
          <tr key={label}><th scope="row">{label}</th><td>{fit}</td><td>{validation}</td></tr>
        ))}</tbody>
      </table>
      <p>{manifest.augmentation_examples} {t.augmentation}</p>
      <p>{dataset.test} {t.hidden}</p>
      <div className={styles.metrics}>
        <div><h4>{t.overlap}</h4><dl>{overlaps.map(([label, count]) => (
          <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
        ))}</dl></div>
        <div><h4>{t.missing} · {manifest.review_queue_items}</h4><dl>{fieldKeys.map((field, index) => (
          <div key={field}><dt>{t.fields[index]}</dt><dd>{manifest.review_queue_by_field[field]}</dd></div>
        ))}</dl></div>
      </div>
    </section>
  );
}
