import type { Evidence, Locale } from "./protocol";

type SupplierAssessment = typeof import("../../../public/evidence/supplier-holdout/assessment.json");
type Findings = {
  baselineHeld: number;
  challengerHeld: number;
  invoices: number;
  expectedPay: number;
  correctUidGain: number;
  wrongUidGain: number;
  correctIbanGain: number;
};

const copy = {
  en: {
    title: "Supplier holdout · targeted PDF rereading", source: "Supplier holdout assessment",
    verdict: "Formal verdict", inconclusive: "Inconclusive", cohort: "Labeled invoices / suppliers",
    expected: "Expected to pay / expected to hold", methods: "Baseline → targeted rereading",
    extraction: "Weighted extraction", accuracy: "Balanced decision accuracy", product: "Product score",
    gain: "Observed product gain / required gain", paid: "Predicted payments", held: "Predicted holds",
    correctUid: "Correct printed supplier tax IDs (UID)", wrongUid: "Incorrect printed supplier tax IDs (UID)",
    correctIban: "Correct printed payment IBANs", classSize: "Payable invoices / required minimum per class",
    bootstrap: "Bootstrap replicates", submitted: "Submitted to Kaggle", yes: "Yes", no: "No",
    note: (v: Findings) => `The challenger reread the printed supplier tax ID and payment IBAN. It recovered ${v.correctUidGain} additional correct tax IDs and ${v.correctIbanGain} additional correct IBANs, and introduced ${v.wrongUidGain} incorrect tax ID. The baseline held ${v.baselineHeld} of ${v.invoices} invoices and the challenger held ${v.challengerHeld} of ${v.invoices}, including all ${v.expectedPay} payable invoices. Extraction improved. Both the product gain and the payable sample fell below their required minima.`,
  },
  es: {
    title: "Evaluación por proveedor · relectura selectiva del PDF", source: "Evaluación de proveedores reservados",
    verdict: "Conclusión formal", inconclusive: "No concluyente", cohort: "Facturas etiquetadas / proveedores",
    expected: "Pagos esperados / retenciones esperadas", methods: "Referencia → relectura selectiva",
    extraction: "Extracción ponderada", accuracy: "Exactitud equilibrada de las decisiones", product: "Puntuación producto",
    gain: "Aumento observado del producto / mínimo exigido", paid: "Pagos autorizados por el modelo", held: "Pagos retenidos por el modelo",
    correctUid: "Identificadores fiscales impresos del proveedor (UID) correctos", wrongUid: "Identificadores fiscales impresos del proveedor (UID) incorrectos",
    correctIban: "IBAN de pago impresos correctos", classSize: "Facturas que debían pagarse / mínimo exigido por clase",
    bootstrap: "Réplicas de bootstrap", submitted: "Enviado a Kaggle", yes: "Sí", no: "No",
    note: (v: Findings) => `La variante volvió a leer el identificador fiscal y el IBAN impresos. Recuperó ${v.correctUidGain} identificadores fiscales y ${v.correctIbanGain} IBAN correctos adicionales e introdujo ${v.wrongUidGain} identificador fiscal erróneo. El método de referencia retuvo ${v.baselineHeld} de ${v.invoices} pagos y la variante retuvo ${v.challengerHeld} de ${v.invoices}, incluidos los ${v.expectedPay} que debían pagarse. La extracción mejoró. El aumento del producto y el número de facturas pagaderas quedaron por debajo de los mínimos exigidos.`,
  },
  de: {
    title: "Lieferantentest · gezieltes Nachlesen im PDF", source: "Auswertung der zurückgehaltenen Lieferantenstichprobe",
    verdict: "Formales Ergebnis", inconclusive: "Nicht eindeutig", cohort: "Beschriftete Rechnungen / Lieferanten",
    expected: "Erwartete Freigaben / erwartete Rückstellungen", methods: "Referenz → gezieltes Nachlesen",
    extraction: "Gewichtete Extraktion", accuracy: "Balancierte Entscheidungsgenauigkeit", product: "Produktwert",
    gain: "Beobachteter Produktzuwachs / erforderlicher Zuwachs", paid: "Vom Modell freigegebene Zahlungen", held: "Vom Modell zurückgehaltene Zahlungen",
    correctUid: "Korrekt erfasste gedruckte Lieferanten-UIDs", wrongUid: "Falsch erfasste gedruckte Lieferanten-UIDs",
    correctIban: "Korrekt erfasste gedruckte Zahlungs-IBANs", classSize: "Zahlbare Rechnungen / erforderliche Mindestzahl je Klasse",
    bootstrap: "Bootstrap-Wiederholungen", submitted: "Bei Kaggle eingereicht", yes: "Ja", no: "Nein",
    note: (v: Findings) => `Die Variante las die gedruckte Lieferanten-UID und die Zahlungs-IBAN nochmals aus. Sie erfasste ${v.correctUidGain} zusätzliche UIDs und ${v.correctIbanGain} zusätzliche IBANs korrekt. Die Zahl der falsch erfassten UIDs stieg um ${v.wrongUidGain}. Die Referenz hielt ${v.baselineHeld} von ${v.invoices} Zahlungen zurück, die Variante ${v.challengerHeld} von ${v.invoices}, darunter alle ${v.expectedPay} zahlbaren Rechnungen. Die Extraktion verbesserte sich. Der Produktzuwachs und die Zahl der zahlbaren Rechnungen blieben unter den festgelegten Mindestwerten.`,
  },
  fr: {
    title: "Évaluation sur fournisseurs réservés · relecture ciblée des PDF", source: "Évaluation sur fournisseurs réservés",
    verdict: "Verdict formel", inconclusive: "Non concluant", cohort: "Factures annotées / fournisseurs",
    expected: "Paiements attendus / retenues attendues", methods: "Référence → relecture ciblée",
    extraction: "Extraction pondérée", accuracy: "Exactitude équilibrée des décisions", product: "Score produit",
    gain: "Gain observé du score produit / gain minimal requis", paid: "Paiements autorisés par le modèle", held: "Paiements retenus par le modèle",
    correctUid: "Identifiants fiscaux imprimés des fournisseurs (IDE) correctement lus", wrongUid: "Identifiants fiscaux imprimés des fournisseurs (IDE) mal lus",
    correctIban: "IBAN de paiement imprimés correctement lus", classSize: "Factures à payer / minimum requis par classe",
    bootstrap: "Répétitions du bootstrap", submitted: "Soumis à Kaggle", yes: "Oui", no: "Non",
    note: (v: Findings) => `La variante a relu l’identifiant fiscal et l’IBAN de paiement imprimés. Elle a relevé correctement ${v.correctUidGain} identifiants fiscaux et ${v.correctIbanGain} IBAN supplémentaires, et introduit ${v.wrongUidGain} erreur sur un identifiant fiscal. La référence a retenu ${v.baselineHeld} paiements sur ${v.invoices} et la variante en a retenu ${v.challengerHeld} sur ${v.invoices}, dont les ${v.expectedPay} paiements dus. L’extraction a progressé. Le gain du score produit et le nombre de factures à payer sont restés sous les seuils requis.`,
  },
  it: {
    title: "Valutazione su fornitori riservati · rilettura mirata dei PDF", source: "Valutazione sui fornitori riservati",
    verdict: "Esito formale", inconclusive: "Inconcludente", cohort: "Fatture etichettate / fornitori",
    expected: "Pagamenti attesi / sospensioni attese", methods: "Riferimento → rilettura mirata",
    extraction: "Estrazione ponderata", accuracy: "Accuratezza bilanciata delle decisioni", product: "Punteggio prodotto",
    gain: "Aumento osservato del prodotto / aumento minimo richiesto", paid: "Pagamenti autorizzati dal modello", held: "Pagamenti sospesi dal modello",
    correctUid: "Identificativi fiscali stampati del fornitore (IDI) letti correttamente", wrongUid: "Identificativi fiscali stampati del fornitore (IDI) letti erroneamente",
    correctIban: "IBAN di pagamento stampati letti correttamente", classSize: "Fatture da pagare / minimo richiesto per classe",
    bootstrap: "Repliche bootstrap", submitted: "Inviato a Kaggle", yes: "Sì", no: "No",
    note: (v: Findings) => `La variante ha riletto l’identificativo fiscale e l’IBAN di pagamento stampati. Ha letto correttamente ${v.correctUidGain} identificativi fiscali e ${v.correctIbanGain} IBAN in più, introducendo ${v.wrongUidGain} errore di lettura su un identificativo fiscale. Il metodo di riferimento ha sospeso ${v.baselineHeld} pagamenti su ${v.invoices} e la variante ne ha sospesi ${v.challengerHeld} su ${v.invoices}, compresi tutti i ${v.expectedPay} pagamenti dovuti. L’estrazione è migliorata. L’aumento del prodotto e il numero di fatture da pagare sono rimasti sotto le soglie richieste.`,
  },
} as const;

export function supplierAssessmentCard(locale: Locale, audit: SupplierAssessment): Evidence {
  if (audit.scope !== "prospective-supplier-extraction" || audit.assessment.outcome !== "inconclusive") {
    throw new RangeError("Unexpected supplier assessment");
  }
  const t = copy[locale];
  const { baseline, challenger } = audit.methods;
  const { issuer_uid: uid, payment_iban: iban } = audit.target_fields;
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 8 });
  const pair = (before: number | string, after: number | string) => `${before} → ${after}`;
  const row = (label: string, value: string): Evidence["rows"][number] => ({ label, value });
  const methodRow = (label: string, value: string) => row(`${label} · ${t.methods}`, value);
  const outOfInvoices = (count: number) => `${count} / ${audit.invoice_count}`;

  return {
    id: "supplier-holdout", kind: "benchmark", title: t.title,
    source: { title: t.source, url: "/evidence/supplier-holdout/assessment.json" },
    rows: [
      row(t.verdict, t.inconclusive),
      row(t.cohort, `${audit.invoice_count} / ${audit.supplier_count}`),
      row(t.expected, `${audit.expected.pay} / ${audit.expected.hold}`),
      methodRow(t.extraction, pair(decimal.format(baseline.weighted_extraction), decimal.format(challenger.weighted_extraction))),
      methodRow(t.accuracy, pair(decimal.format(baseline.balanced_decision_accuracy), decimal.format(challenger.balanced_decision_accuracy))),
      methodRow(t.product, pair(decimal.format(baseline.product), decimal.format(challenger.product))),
      row(t.gain, `${decimal.format(audit.gain.product)} / ${decimal.format(audit.assessment.minimum_product_gain)}`),
      methodRow(t.paid, pair(outOfInvoices(baseline.predicted.pay), outOfInvoices(challenger.predicted.pay))),
      methodRow(t.held, pair(outOfInvoices(baseline.predicted.hold), outOfInvoices(challenger.predicted.hold))),
      methodRow(t.correctUid, pair(uid.baseline_correct_printed, uid.challenger_correct_printed)),
      methodRow(t.wrongUid, pair(uid.baseline_wrong_printed, uid.challenger_wrong_printed)),
      methodRow(t.correctIban, pair(iban.baseline_correct_printed, iban.challenger_correct_printed)),
      row(t.classSize, `${audit.expected.pay} / ${audit.assessment.minimum_per_class}`),
      row(t.bootstrap, String(audit.assessment.bootstrap_replicates)),
      row(t.submitted, audit.assessment.submitted_to_kaggle ? t.yes : t.no),
    ],
    note: t.note({
      baselineHeld: baseline.predicted.hold, challengerHeld: challenger.predicted.hold,
      invoices: audit.invoice_count, expectedPay: audit.expected.pay,
      correctUidGain: uid.challenger_correct_printed - uid.baseline_correct_printed,
      wrongUidGain: uid.challenger_wrong_printed - uid.baseline_wrong_printed,
      correctIbanGain: iban.challenger_correct_printed - iban.baseline_correct_printed,
    }),
  };
}
