import assessment from "../../../public/evidence/supplier-holdout/assessment.json";
import styles from "./SupplierHoldoutDetails.module.css";

type Labels = {
  caption: string;
  metric: string;
  baseline: string;
  challenger: string;
  extraction: string;
  score: string;
  balanced: string;
  uid: string;
  iban: string;
  wrongUid: string;
  pay: string;
  hold: string;
};

const labels = {
  en: {
    caption: "Performance by method", metric: "Metric", baseline: "Baseline",
    challenger: "Read the printed UID and IBAN", extraction: "Weighted field accuracy",
    score: "Product score", balanced: "Balanced decision accuracy", uid: "Printed supplier UIDs read correctly",
    iban: "Printed payment IBANs read correctly", wrongUid: "Printed supplier UIDs read incorrectly",
    pay: "Payable invoices correctly approved", hold: "Invoices requiring review correctly held",
  },
  es: {
    caption: "Resultados por método", metric: "Métrica", baseline: "Método de referencia",
    challenger: "Lectura del UID y el IBAN impresos", extraction: "Exactitud ponderada de los campos",
    score: "Puntuación conjunta (producto)", balanced: "Exactitud equilibrada de la decisión",
    uid: "UID impresos de proveedores leídos correctamente", iban: "IBAN de pago impresos leídos correctamente",
    wrongUid: "UID impresos de proveedores leídos incorrectamente", pay: "Facturas pagaderas aprobadas correctamente",
    hold: "Facturas que requerían revisión retenidas correctamente",
  },
  de: {
    caption: "Ergebnisse nach Verfahren", metric: "Kennzahl", baseline: "Referenzverfahren",
    challenger: "Auslesen von gedruckter UID und IBAN", extraction: "Gewichtete Feldgenauigkeit",
    score: "Gesamtwert (Produkt)", balanced: "Ausgewogene Entscheidungsgenauigkeit",
    uid: "Korrekt gelesene gedruckte Lieferanten-UIDs", iban: "Korrekt gelesene gedruckte Zahlungs-IBANs",
    wrongUid: "Falsch gelesene gedruckte Lieferanten-UIDs", pay: "Korrekt zur Zahlung freigegebene Rechnungen",
    hold: "Korrekt zurückgestellte prüfpflichtige Rechnungen",
  },
  fr: {
    caption: "Résultats par méthode", metric: "Indicateur", baseline: "Méthode de référence",
    challenger: "Lecture de l’IDE et de l’IBAN imprimés", extraction: "Exactitude pondérée des champs",
    score: "Score global (produit)", balanced: "Exactitude équilibrée des décisions",
    uid: "IDE fournisseurs imprimés lus correctement", iban: "IBAN de paiement imprimés lus correctement",
    wrongUid: "IDE fournisseurs imprimés mal lus", pay: "Factures à payer approuvées à juste titre",
    hold: "Factures à vérifier retenues à juste titre",
  },
  it: {
    caption: "Risultati per metodo", metric: "Metrica", baseline: "Metodo di riferimento",
    challenger: "Lettura di IDI e IBAN stampati", extraction: "Accuratezza ponderata dei campi",
    score: "Punteggio complessivo (prodotto)", balanced: "Accuratezza bilanciata delle decisioni",
    uid: "IDI dei fornitori stampati e letti correttamente", iban: "IBAN di pagamento stampati e letti correttamente",
    wrongUid: "IDI dei fornitori stampati e letti erroneamente", pay: "Fatture pagabili approvate correttamente",
    hold: "Fatture da verificare sospese correttamente",
  },
} satisfies Record<"en" | "es" | "de" | "fr" | "it", Labels>;

export default function SupplierHoldoutDetails({ locale }: { locale: keyof typeof labels }) {
  const t = labels[locale];
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
  const score = new Intl.NumberFormat(locale, { minimumFractionDigits: 5, maximumFractionDigits: 5 });
  const integer = new Intl.NumberFormat(locale);
  const ratio = (value: number, total: number) => `${integer.format(value)} / ${integer.format(total)}`;
  const { baseline, challenger } = assessment.methods;
  const { issuer_uid: uid, payment_iban: iban } = assessment.target_fields;
  const rows = [
    [t.extraction, percent.format(baseline.weighted_extraction), percent.format(challenger.weighted_extraction)],
    [t.score, score.format(baseline.product), score.format(challenger.product)],
    [t.balanced, percent.format(baseline.balanced_decision_accuracy), percent.format(challenger.balanced_decision_accuracy)],
    [t.uid, integer.format(uid.baseline_correct_printed), integer.format(uid.challenger_correct_printed)],
    [t.iban, integer.format(iban.baseline_correct_printed), integer.format(iban.challenger_correct_printed)],
    [t.wrongUid, integer.format(uid.baseline_wrong_printed), integer.format(uid.challenger_wrong_printed)],
    [t.pay, ratio(baseline.correct.pay, assessment.expected.pay), ratio(challenger.correct.pay, assessment.expected.pay)],
    [t.hold, ratio(baseline.correct.hold, assessment.expected.hold), ratio(challenger.correct.hold, assessment.expected.hold)],
  ];

  return (
    <table className={styles.comparison}>
      <caption>{t.caption}</caption>
      <thead><tr><th scope="col">{t.metric}</th><th scope="col">{t.baseline}</th><th scope="col">{t.challenger}</th></tr></thead>
      <tbody>{rows.map(([label, reference, candidate]) => (
        <tr key={label}><th scope="row">{label}</th><td>{reference}</td><td>{candidate}</td></tr>
      ))}</tbody>
    </table>
  );
}
