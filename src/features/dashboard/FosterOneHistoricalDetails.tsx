import assessment from "../../../public/evidence/decision-controls/foster-one-focused32.json";
import styles from "./SupplierHoldoutDetails.module.css";

const copy = {
  en: {
    focused24: "24 invoices from 24 suppliers", corrected8: "Eight controls with corrected fields",
    metric: "Metric", raw: "Apertus 8B without adapter", allHold: "Hold all",
    correctPay: "Payable invoices correctly approved", falsePay: "False approvals",
    correctHold: "Correct holds", falseHold: "False holds",
    extraction: "Weighted field accuracy", balanced: "Balanced decision accuracy", product: "Field accuracy × balanced decision accuracy",
  },
  es: {
    focused24: "24 facturas de 24 proveedores", corrected8: "Ocho controles con campos corregidos",
    metric: "Métrica", raw: "Apertus 8B sin adaptador", allHold: "Retener todas",
    correctPay: "Facturas pagaderas aprobadas correctamente", falsePay: "Aprobaciones indebidas",
    correctHold: "Retenciones correctas", falseHold: "Retenciones indebidas",
    extraction: "Exactitud ponderada de los campos", balanced: "Exactitud equilibrada de las decisiones", product: "Exactitud de los campos × exactitud equilibrada de las decisiones",
  },
  de: {
    focused24: "24 Rechnungen von 24 Lieferanten", corrected8: "Acht Kontrollrechnungen mit korrigierten Feldern",
    metric: "Kennzahl", raw: "Apertus 8B ohne Adapter", allHold: "Alle zurückstellen",
    correctPay: "Zahlbare Rechnungen korrekt freigegeben", falsePay: "Falsche Freigaben",
    correctHold: "Korrekte Rückstellungen", falseHold: "Falsche Rückstellungen",
    extraction: "Gewichtete Feldgenauigkeit", balanced: "Ausgewogene Entscheidungsgenauigkeit", product: "Feldgenauigkeit × ausgewogene Entscheidungsgenauigkeit",
  },
  fr: {
    focused24: "24 factures de 24 fournisseurs", corrected8: "Huit factures témoins aux champs corrigés",
    metric: "Indicateur", raw: "Apertus 8B sans adaptateur", allHold: "Tout retenir",
    correctPay: "Paiements dus approuvés à juste titre", falsePay: "Autorisations erronées",
    correctHold: "Retenues justifiées", falseHold: "Retenues injustifiées",
    extraction: "Exactitude pondérée des champs", balanced: "Exactitude équilibrée des décisions", product: "Exactitude des champs × exactitude équilibrée des décisions",
  },
  it: {
    focused24: "24 fatture di 24 fornitori", corrected8: "Otto fatture di controllo con campi corretti",
    metric: "Metrica", raw: "Apertus 8B senza adattatore", allHold: "Sospendi tutte",
    correctPay: "Pagamenti dovuti approvati correttamente", falsePay: "Approvazioni errate",
    correctHold: "Sospensioni corrette", falseHold: "Sospensioni errate",
    extraction: "Accuratezza ponderata dei campi", balanced: "Accuratezza bilanciata delle decisioni", product: "Accuratezza dei campi × accuratezza bilanciata delle decisioni",
  },
};

export default function FosterOneHistoricalDetails({ locale }: { locale: keyof typeof copy }) {
  const t = copy[locale];
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 8 }).format;

  const tables = (["focused24", "corrected8"] as const).map((id) => {
    const cohort = assessment.cohorts[id];
    const { pay, not_pay: hold } = cohort.previously_known_class_counts;
    const methods = [cohort.methods.adapter, cohort.methods.raw, cohort.methods.all_hold];
    const rows = [
      [t.correctPay, methods.map((m) => `${m.correct_approvals} / ${pay}`)],
      [t.falsePay, methods.map((m) => `${m.false_approvals} / ${hold}`)],
      [t.correctHold, methods.map((m) => `${m.correct_holds} / ${hold}`)],
      [t.falseHold, methods.map((m) => `${m.false_holds} / ${pay}`)],
      [t.balanced, methods.map((m) => format(m.balanced_accuracy.value))],
      [t.product, methods.map((m) => format(m.extraction_times_balanced_accuracy.value))],
    ] as const;

    return (
      <div key={id} className={styles.tableViewport} role="region" aria-label={t[id]} tabIndex={0}>
        <table data-cohort={id} className={styles.comparison}>
          <caption>{t[id]} · {t.extraction} {format(cohort.fixed_extraction.value)}</caption>
          <thead>
            <tr><th scope="col">{t.metric}</th><th scope="col">Foster-One</th><th scope="col">{t.raw}</th><th scope="col">{t.allHold}</th></tr>
          </thead>
          <tbody>{rows.map(([label, values]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {values.map((value, index) => <td key={index}>{value}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    );
  });

  return <>{tables}</>;
}
