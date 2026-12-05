import assessment from "../../../public/evidence/native-70b/assessment.json";
import styles from "./SupplierHoldoutDetails.module.css";

const labels = {
  en: {
    caption: "Native Apertus on the same eight invoices", metric: "Metric", corrected: "Corrected 8B", native: "Native 70B",
    extraction: "Weighted field accuracy", balanced: "Balanced decision accuracy", product: "Product score",
    pay: "Payable invoices correctly approved", falsePay: "Invoices requiring review incorrectly approved",
    hold: "Invoices requiring review correctly held",
    veto: (changed: string, prevented: string, product: string) =>
      `The ledger veto reversed ${changed} approvals and prevented ${prevented} false approvals. The 70B product score remained ${product}.`,
  },
  es: {
    caption: "Apertus nativo en las mismas ocho facturas", metric: "Métrica", corrected: "8B corregido", native: "70B nativo",
    extraction: "Exactitud ponderada de los campos", balanced: "Exactitud equilibrada de las decisiones", product: "Puntuación conjunta (producto)",
    pay: "Facturas pagaderas aprobadas correctamente", falsePay: "Facturas que requerían revisión aprobadas por error",
    hold: "Facturas que requerían revisión retenidas correctamente",
    veto: (changed: string, prevented: string, product: string) =>
      `El veto del registro revocó ${changed} aprobaciones y evitó ${prevented} aprobaciones erróneas. La puntuación conjunta del 70B se mantuvo en ${product}.`,
  },
  de: {
    caption: "Natives Apertus auf denselben acht Rechnungen", metric: "Kennzahl", corrected: "Korrigiertes 8B", native: "Natives 70B",
    extraction: "Gewichtete Feldgenauigkeit", balanced: "Ausgewogene Entscheidungsgenauigkeit", product: "Gesamtwert (Produkt)",
    pay: "Zahlbare Rechnungen korrekt freigegeben", falsePay: "Prüfpflichtige Rechnungen fälschlich freigegeben",
    hold: "Prüfpflichtige Rechnungen korrekt zurückgestellt",
    veto: (changed: string, prevented: string, product: string) =>
      `Das Veto anhand des Registers nahm ${changed} Freigaben zurück und verhinderte ${prevented} Fehlfreigaben. Der Gesamtwert des 70B-Modells blieb bei ${product}.`,
  },
  fr: {
    caption: "Apertus natif sur les huit mêmes factures", metric: "Indicateur", corrected: "8B corrigé", native: "70B natif",
    extraction: "Exactitude pondérée des champs", balanced: "Exactitude équilibrée des décisions", product: "Score global (produit)",
    pay: "Factures à payer approuvées à juste titre", falsePay: "Factures à vérifier approuvées à tort",
    hold: "Factures à vérifier retenues à juste titre",
    veto: (changed: string, prevented: string, product: string) =>
      `Le veto fondé sur le registre a annulé ${changed} approbations et évité ${prevented} approbations erronées. Le score global du 70B est resté à ${product}.`,
  },
  it: {
    caption: "Apertus nativo sulle stesse otto fatture", metric: "Metrica", corrected: "8B corretto", native: "70B nativo",
    extraction: "Accuratezza ponderata dei campi", balanced: "Accuratezza bilanciata delle decisioni", product: "Punteggio complessivo (prodotto)",
    pay: "Fatture pagabili approvate correttamente", falsePay: "Fatture da verificare approvate per errore",
    hold: "Fatture da verificare sospese correttamente",
    veto: (changed: string, prevented: string, product: string) =>
      `Il veto basato sul registro ha revocato ${changed} approvazioni ed evitato ${prevented} approvazioni errate. Il punteggio complessivo del 70B è rimasto a ${product}.`,
  },
};

export default function Native70bDetails({ locale }: { locale: keyof typeof labels }) {
  const t = labels[locale];
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
  const score = new Intl.NumberFormat(locale, { maximumFractionDigits: 7 });
  const integer = new Intl.NumberFormat(locale);
  const ratio = (value: number, total: number) => `${integer.format(value)} / ${integer.format(total)}`;
  const { corrected_8b: eight, native_70b: seventy } = assessment.methods;
  const { expected, ledger_veto: veto } = assessment;
  const rows = [
    [t.extraction, percent.format(eight.weighted_extraction), percent.format(seventy.weighted_extraction)],
    [t.balanced, percent.format(eight.balanced_decision_accuracy), percent.format(seventy.balanced_decision_accuracy)],
    [t.product, score.format(eight.product), score.format(seventy.product)],
    [t.pay, ratio(eight.correct.pay, expected.pay), ratio(seventy.correct.pay, expected.pay)],
    [t.falsePay, ratio(eight.false_approvals, expected.hold), ratio(seventy.false_approvals, expected.hold)],
    [t.hold, ratio(eight.correct.hold, expected.hold), ratio(seventy.correct.hold, expected.hold)],
  ];

  return (
    <>
      <table className={styles.comparison}>
        <caption>{t.caption}</caption>
        <thead><tr><th scope="col">{t.metric}</th><th scope="col">{t.corrected}</th><th scope="col">{t.native}</th></tr></thead>
        <tbody>{rows.map(([label, baseline, candidate]) => (
          <tr key={label}><th scope="row">{label}</th><td>{baseline}</td><td>{candidate}</td></tr>
        ))}</tbody>
      </table>
      <p>{t.veto(integer.format(veto.decisions_changed), integer.format(veto.false_approvals_prevented), score.format(veto.product))}</p>
    </>
  );
}
