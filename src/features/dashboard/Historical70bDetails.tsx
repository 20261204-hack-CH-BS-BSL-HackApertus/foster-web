import assessment from "../../../public/evidence/native-70b/historical24.json";
import styles from "./SupplierHoldoutDetails.module.css";

const copy = {
  en: {
    caption: "Decisions on the historical invoice cohort", metric: "Metric", baseline: "Hold all", challenger: "Raw 70B",
    falsePay: "Invoices requiring review incorrectly approved", correctPay: "Payable invoices correctly approved",
    correctHold: "Invoices requiring review correctly held", total: "All correct decisions", fields: "Fixed weighted field accuracy",
    balanced: "Balanced decision accuracy", product: "Product score",
    veto: (changes: string) => `The ledger veto changed ${changes} decisions.`,
    operationalPass: "Operational review passed.", operationalFail: "Operational review failed.",
    scorePass: "Reconsideration on competition score alone passed.", scoreFail: "Reconsideration on competition score alone failed.",
    folds: (positive: string, total: string) => `Balanced decision accuracy improved in ${positive} of ${total} comparisons that each left out one supplier.`,
  },
  es: {
    caption: "Decisiones sobre el conjunto histórico de facturas", metric: "Métrica", baseline: "Retener todas", challenger: "70B sin ajustes",
    falsePay: "Facturas que requerían revisión aprobadas por error", correctPay: "Facturas pagaderas aprobadas correctamente",
    correctHold: "Facturas que requerían revisión retenidas correctamente", total: "Total de decisiones correctas", fields: "Exactitud ponderada fija de los campos",
    balanced: "Exactitud equilibrada de las decisiones", product: "Puntuación conjunta (producto)",
    veto: (changes: string) => `El veto del registro cambió ${changes} decisiones.`,
    operationalPass: "Se superó la revisión operativa.", operationalFail: "No se superó la revisión operativa.",
    scorePass: "Se superó la reevaluación basada únicamente en la puntuación del concurso.", scoreFail: "No se superó la reevaluación basada únicamente en la puntuación del concurso.",
    folds: (positive: string, total: string) => `La exactitud equilibrada de las decisiones mejoró en ${positive} de las ${total} comparaciones en las que se excluyó a un proveedor cada vez.`,
  },
  de: {
    caption: "Entscheidungen im historischen Rechnungssatz", metric: "Kennzahl", baseline: "Alle zurückstellen", challenger: "70B ohne Nachprüfung",
    falsePay: "Prüfpflichtige Rechnungen fälschlich freigegeben", correctPay: "Zahlbare Rechnungen korrekt freigegeben",
    correctHold: "Prüfpflichtige Rechnungen korrekt zurückgestellt", total: "Alle richtigen Entscheidungen", fields: "Festgelegte gewichtete Feldgenauigkeit",
    balanced: "Ausgewogene Entscheidungsgenauigkeit", product: "Gesamtwert (Produkt)",
    veto: (changes: string) => `Das Registerveto änderte ${changes} Entscheidungen.`,
    operationalPass: "Die Prüfung für den Betrieb wurde bestanden.", operationalFail: "Die Prüfung für den Betrieb wurde nicht bestanden.",
    scorePass: "Die erneute Prüfung allein anhand der Wettbewerbswertung wurde bestanden.", scoreFail: "Die erneute Prüfung allein anhand der Wettbewerbswertung wurde nicht bestanden.",
    folds: (positive: string, total: string) => `In ${positive} von ${total} Vergleichen mit jeweils einem ausgelassenen Lieferanten stieg die ausgewogene Entscheidungsgenauigkeit.`,
  },
  fr: {
    caption: "Décisions sur le lot historique de factures", metric: "Indicateur", baseline: "Tout retenir", challenger: "70B brut",
    falsePay: "Factures à vérifier approuvées à tort", correctPay: "Factures à payer approuvées à juste titre",
    correctHold: "Factures à vérifier retenues à juste titre", total: "Total des décisions correctes", fields: "Exactitude pondérée fixe des champs",
    balanced: "Exactitude équilibrée des décisions", product: "Score global (produit)",
    veto: (changes: string) => `Le veto du registre a modifié ${changes} décisions.`,
    operationalPass: "L’évaluation opérationnelle a réussi.", operationalFail: "L’évaluation opérationnelle a échoué.",
    scorePass: "Le réexamen fondé uniquement sur le score du concours a réussi.", scoreFail: "Le réexamen fondé uniquement sur le score du concours a échoué.",
    folds: (positive: string, total: string) => `L’exactitude équilibrée des décisions a augmenté dans ${positive} des ${total} comparaisons excluant chacune un fournisseur.`,
  },
  it: {
    caption: "Decisioni sul campione storico di fatture", metric: "Metrica", baseline: "Sospendi tutte", challenger: "70B senza correzioni",
    falsePay: "Fatture da verificare approvate per errore", correctPay: "Fatture pagabili approvate correttamente",
    correctHold: "Fatture da verificare sospese correttamente", total: "Totale delle decisioni corrette", fields: "Accuratezza ponderata fissa dei campi",
    balanced: "Accuratezza bilanciata delle decisioni", product: "Punteggio complessivo (prodotto)",
    veto: (changes: string) => `Il veto del registro ha cambiato ${changes} decisioni.`,
    operationalPass: "La valutazione operativa è stata superata.", operationalFail: "La valutazione operativa non è stata superata.",
    scorePass: "Il riesame basato solo sul punteggio della competizione è stato superato.", scoreFail: "Il riesame basato solo sul punteggio della competizione non è stato superato.",
    folds: (positive: string, total: string) => `L’accuratezza bilanciata delle decisioni è aumentata in ${positive} dei ${total} confronti che escludevano un fornitore alla volta.`,
  },
};

export default function Historical70bDetails({ locale }: { locale: keyof typeof copy }) {
  const t = copy[locale];
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 9 });
  const integer = new Intl.NumberFormat(locale);
  const ratio = (part: number, total: number) => `${integer.format(part)} / ${integer.format(total)}`;
  const { expected, invoice_count: size, criteria, ledger_veto: veto } = assessment;
  const { all_hold: baseline, native_70b: native } = assessment.methods;
  const rows = [
    [t.falsePay, ratio(baseline.false_approvals, expected.hold), ratio(native.false_approvals, expected.hold)],
    [t.correctPay, ratio(baseline.correct.pay, expected.pay), ratio(native.correct.pay, expected.pay)],
    [t.correctHold, ratio(baseline.correct.hold, expected.hold), ratio(native.correct.hold, expected.hold)],
    [t.total, ratio(baseline.total_correct, size), ratio(native.total_correct, size)],
    [t.fields, decimal.format(baseline.weighted_extraction), decimal.format(native.weighted_extraction)],
    [t.balanced, decimal.format(baseline.balanced_decision_accuracy), decimal.format(native.balanced_decision_accuracy)],
    [t.product, decimal.format(baseline.product), decimal.format(native.product)],
  ];

  return (
    <>
      <table className={styles.comparison}>
        <caption>{t.caption}</caption>
        <thead><tr><th scope="col">{t.metric}</th><th scope="col">{t.baseline}</th><th scope="col">{t.challenger}</th></tr></thead>
        <tbody>{rows.map(([label, reference, candidate]) => (
          <tr key={label}><th scope="row">{label}</th><td>{reference}</td><td>{candidate}</td></tr>
        ))}</tbody>
      </table>
      <p>
        {t.veto(integer.format(veto.decisions_changed))}{" "}
        {criteria.operational_pass ? t.operationalPass : t.operationalFail}{" "}
        {criteria.competition_score_only_pass ? t.scorePass : t.scoreFail}{" "}
        {t.folds(integer.format(criteria.positive_supplier_folds), integer.format(criteria.supplier_folds))}
      </p>
    </>
  );
}
