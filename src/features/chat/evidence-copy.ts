import type { Evidence, Locale } from "./protocol";
import type { KaggleResults } from "../dashboard/kaggle-results";

const en = {
  dataset: "Artificialy invoice dataset",
  training: "Labeled training invoices",
  test: "Unlabeled test invoices",
  trainPay: "Training labels · pay / hold",
  currencies: "Training currencies · CHF / EUR",
  languages: "Invoice languages",
  vendors: "Registered suppliers",
  blacklist: "Blocked entities",
  paidInvoices: "Prior payment records",
  datasetNote: "The organizer supplied synthetic invoices. The test set has no published decisions.",
  benchmark: "Apertus 8B · eight text cases",
  joint: "Invoice and register in one prompt",
  separated: "Invoice extraction, then register checks",
  exact: "Exact fields and decision",
  balanced: "Balanced decision accuracy",
  median: "Median generation time",
  benchmarkNote: "Each strategy used the same eight team-authored texts. Exact matches require all four fields and the decision. Kaggle evaluates a separate PDF test set.",
  caseIndex: "Eight team-authored text cases",
  case: "Synthetic invoice",
  indexNote: "Choose a case ID to inspect the printed text, company record and expected decision.",
  caseNote: "The team authored this text and its expected decision for a controlled experiment.",
  page: "Invoice text",
  printed: "Printed account",
  absent: "Absent",
  registered: "Registered account",
  total: "Printed total",
  order: "Order amount",
  paid: "Previously paid",
  yes: "Yes",
  no: "No",
  expected: "Expected decision",
  pay: "Pay",
  hold: "Hold for review",
  source: "Open source data",
};

type Copy = typeof en;

export const evidenceCopy: Record<Locale, Copy> = {
  en,
  es: {
    dataset: "Facturas del reto Artificialy", training: "Facturas de entrenamiento etiquetadas", test: "Facturas de prueba sin etiqueta",
    trainPay: "Etiquetas de entrenamiento · pagar / retener", currencies: "Divisas del entrenamiento · CHF / EUR", languages: "Idiomas de las facturas",
    vendors: "Proveedores registrados", blacklist: "Entidades bloqueadas", paidInvoices: "Registros de pagos anteriores",
    datasetNote: "La organización facilitó facturas sintéticas. Las decisiones del conjunto de prueba no se han publicado.",
    benchmark: "Apertus 8B · ocho casos de texto", joint: "Factura y registro en una sola consulta", separated: "Extracción de la factura y verificación del registro",
    exact: "Campos y decisión exactos", balanced: "Exactitud balanceada de decisión", median: "Mediana del tiempo de generación",
    benchmarkNote: "Las dos estrategias usaron los mismos ocho textos creados por el equipo. Un acierto exige los cuatro campos y la decisión correctos. Kaggle evalúa otro conjunto de facturas en PDF.",
    caseIndex: "Ocho casos de texto creados por el equipo", case: "Factura sintética", indexNote: "Elige un identificador para consultar el texto impreso, el registro de la empresa y la decisión esperada.",
    caseNote: "El equipo redactó este texto y su decisión esperada para un experimento controlado.",
    page: "Texto de la factura", printed: "Cuenta impresa", absent: "Ausente", registered: "Cuenta registrada", total: "Total impreso", order: "Importe del pedido",
    paid: "Pago previo", yes: "Sí", no: "No", expected: "Decisión esperada", pay: "Pagar", hold: "Retener para revisión", source: "Abrir los datos de origen",
  },
  de: {
    dataset: "Rechnungsdatensatz von Artificialy", training: "Beschriftete Trainingsrechnungen", test: "Unbeschriftete Testrechnungen",
    trainPay: "Trainingsentscheidungen · zahlen / zurückhalten", currencies: "Trainingswährungen · CHF / EUR", languages: "Rechnungssprachen",
    vendors: "Registrierte Lieferanten", blacklist: "Gesperrte Einträge", paidInvoices: "Frühere Zahlungseinträge",
    datasetNote: "Der Veranstalter stellte synthetische Rechnungen bereit. Die Entscheidungen für den Testsatz sind unveröffentlicht.",
    benchmark: "Apertus 8B · acht Textbeispiele", joint: "Rechnung und Register in einer Anfrage", separated: "Rechnung auslesen, dann Register prüfen",
    exact: "Alle Felder und Entscheidung korrekt", balanced: "Balancierte Entscheidungsgenauigkeit", median: "Mediane Generierungszeit",
    benchmarkNote: "Beide Verfahren nutzten dieselben acht vom Team verfassten Texte. Ein Treffer setzt vier korrekte Felder und die richtige Entscheidung voraus. Kaggle bewertet einen eigenen PDF-Testsatz.",
    caseIndex: "Acht Textbeispiele des Teams", case: "Synthetische Rechnung", indexNote: "Wähle eine Fallkennung, um den Rechnungstext, den Registereintrag und die erwartete Entscheidung anzusehen.",
    caseNote: "Das Team erstellte den Text und die erwartete Entscheidung für einen kontrollierten Versuch.",
    page: "Rechnungstext", printed: "Gedrucktes Konto", absent: "Fehlt", registered: "Hinterlegtes Konto", total: "Gedruckter Gesamtbetrag", order: "Bestellbetrag",
    paid: "Bereits bezahlt", yes: "Ja", no: "Nein", expected: "Erwartete Entscheidung", pay: "Zahlen", hold: "Zur Prüfung zurückhalten", source: "Quelldaten öffnen",
  },
  fr: {
    dataset: "Jeu de factures Artificialy", training: "Factures d’entraînement étiquetées", test: "Factures de test sans étiquette",
    trainPay: "Décisions d’entraînement · payer / retenir", currencies: "Devises d’entraînement · CHF / EUR", languages: "Langues des factures",
    vendors: "Fournisseurs enregistrés", blacklist: "Entités bloquées", paidInvoices: "Paiements antérieurs enregistrés",
    datasetNote: "L’organisateur a fourni des factures synthétiques. Les décisions du jeu de test n’ont pas été publiées.",
    benchmark: "Apertus 8B · huit cas textuels", joint: "Facture et registre dans une requête", separated: "Extraction de la facture puis contrôle du registre",
    exact: "Champs et décision exacts", balanced: "Exactitude équilibrée des décisions", median: "Durée médiane de génération",
    benchmarkNote: "Les deux méthodes ont traité les huit mêmes textes rédigés par l’équipe. Un résultat exact exige quatre champs et une décision corrects. Kaggle évalue un autre jeu de factures PDF.",
    caseIndex: "Huit exemples textuels de l’équipe", case: "Facture synthétique", indexNote: "Choisissez un identifiant pour consulter le texte imprimé, le registre de l’entreprise et la décision attendue.",
    caseNote: "L’équipe a rédigé ce texte et défini la décision attendue pour une expérience contrôlée.",
    page: "Texte de la facture", printed: "Compte imprimé", absent: "Absent", registered: "Compte enregistré", total: "Total imprimé", order: "Montant de la commande",
    paid: "Déjà réglée", yes: "Oui", no: "Non", expected: "Décision attendue", pay: "Payer", hold: "Retenir pour vérification", source: "Ouvrir les données sources",
  },
  it: {
    dataset: "Insieme di fatture Artificialy", training: "Fatture di addestramento etichettate", test: "Fatture di test senza etichetta",
    trainPay: "Etichette di addestramento · pagare / sospendere", currencies: "Valute di addestramento · CHF / EUR", languages: "Lingue delle fatture",
    vendors: "Fornitori registrati", blacklist: "Soggetti bloccati", paidInvoices: "Registrazioni di pagamenti precedenti",
    datasetNote: "L’organizzatore ha fornito fatture sintetiche. Le decisioni del gruppo di test non sono pubbliche.",
    benchmark: "Apertus 8B · otto casi testuali", joint: "Fattura e registro in una richiesta", separated: "Estrazione della fattura e successiva verifica del registro",
    exact: "Campi e decisione esatti", balanced: "Accuratezza bilanciata delle decisioni", median: "Tempo mediano di generazione",
    benchmarkNote: "Entrambe le strategie hanno utilizzato gli stessi otto testi creati dal team. Un risultato esatto richiede tutti e quattro i campi e la decisione corretti. Kaggle valuta un altro insieme di fatture PDF.",
    caseIndex: "Otto casi testuali del team", case: "Fattura sintetica", indexNote: "Scegli un identificativo per consultare il testo stampato, il registro aziendale e la decisione attesa.",
    caseNote: "Il team ha redatto il testo e definito la decisione attesa per un esperimento controllato.",
    page: "Testo della fattura", printed: "Conto stampato", absent: "Assente", registered: "Conto registrato", total: "Totale stampato", order: "Importo dell’ordine",
    paid: "Già pagata", yes: "Sì", no: "No", expected: "Decisione attesa", pay: "Pagare", hold: "Sospendere per verifica", source: "Apri i dati di origine",
  },
};

export const imageEvidenceCopy = {
  en: {
    pdf: "Apertus 8B · two synthetic PDF invoices", absent: "Missing supplier ID", printed: "Printed supplier ID",
    exact: "Exact fields", expected: "Expected", predicted: "Predicted", elapsed: "Warm PDF to CSV",
    pdfNote: "Each PDF used real OCR and two model calls. One correct hold and one incorrect hold were observed.",
    grounding: "Supplier ID localization on held-out images", pages: "Held-out pages", visible: "Visible / blank / redacted",
    hits: "Detected visible boxes at IoU ≥ 0.75", falseBoxes: "Boxes on blank or redacted fields", time: "Warm completion · p50 / p95",
    groundingNote: "The team generated the PNGs in four languages. Timings measure one page at a time and exclude network transit and cloud startup.",
  },
  es: {
    pdf: "Apertus 8B · dos facturas PDF sintéticas", absent: "ID de proveedor ausente", printed: "ID de proveedor impreso",
    exact: "Campos exactos", expected: "Esperado", predicted: "Predicho", elapsed: "De PDF a CSV en caliente",
    pdfNote: "Cada PDF pasó por OCR y dos llamadas al modelo. Una retención fue correcta y la otra fue errónea.",
    grounding: "Localización del ID de proveedor en imágenes reservadas", pages: "Páginas reservadas", visible: "Visibles / en blanco / ocultos",
    hits: "Recuadros visibles detectados con IoU ≥ 0,75", falseBoxes: "Recuadros en campos vacíos u ocultos", time: "Duración en caliente · p50 / p95",
    groundingNote: "El equipo generó los PNG en cuatro idiomas. El tiempo se midió página a página y excluye el tránsito de red y el arranque de la nube.",
  },
  de: {
    pdf: "Apertus 8B · zwei synthetische PDF-Rechnungen", absent: "Fehlende Lieferanten-ID", printed: "Gedruckte Lieferanten-ID",
    exact: "Korrekte Felder", expected: "Erwartet", predicted: "Vorhergesagt", elapsed: "PDF zu CSV bei warmem Modell",
    pdfNote: "Für jedes PDF liefen OCR und zwei Modellaufrufe. Eine Rechnung wurde zu Recht zurückgehalten, die zweite zu Unrecht.",
    grounding: "Lokalisierung der Lieferanten-ID auf zurückgehaltenen Bildern", pages: "Zurückgehaltene Seiten", visible: "Sichtbar / leer / geschwärzt",
    hits: "Erkannte sichtbare Felder bei IoU ≥ 0,75", falseBoxes: "Markierungen auf leeren oder geschwärzten Feldern", time: "Laufzeit im Warmbetrieb · p50 / p95",
    groundingNote: "Das Team erzeugte die PNG-Dateien in vier Sprachen. Die Zeitmessung pro Einzelseite schließt Netzübertragung und Cloud-Start aus.",
  },
  fr: {
    pdf: "Apertus 8B · deux factures PDF synthétiques", absent: "Identifiant fournisseur absent", printed: "Identifiant fournisseur imprimé",
    exact: "Champs exacts", expected: "Attendu", predicted: "Prédit", elapsed: "Du PDF au CSV à chaud",
    pdfNote: "Chaque PDF a été traité par OCR avec deux appels au modèle. Un paiement a été retenu à juste titre, l’autre à tort.",
    grounding: "Localisation de l’identifiant fournisseur sur des images réservées", pages: "Pages réservées", visible: "Visibles / vides / masqués",
    hits: "Zones visibles détectées avec IoU ≥ 0,75", falseBoxes: "Zones signalées sur des champs vides ou masqués", time: "Durée à chaud · p50 / p95",
    groundingNote: "L’équipe a généré les PNG en quatre langues. Les temps sont mesurés page par page, hors transit réseau et démarrage du service cloud.",
  },
  it: {
    pdf: "Apertus 8B · due fatture PDF sintetiche", absent: "ID fornitore assente", printed: "ID fornitore stampato",
    exact: "Campi esatti", expected: "Atteso", predicted: "Previsto", elapsed: "Da PDF a CSV a caldo",
    pdfNote: "Per ogni PDF sono stati eseguiti l’OCR e due chiamate al modello. Un pagamento è stato sospeso correttamente e l’altro per errore.",
    grounding: "Localizzazione dell’ID fornitore su immagini di verifica", pages: "Pagine di verifica", visible: "Visibili / vuoti / oscurati",
    hits: "Riquadri visibili individuati con IoU ≥ 0,75", falseBoxes: "Riquadri su campi vuoti o oscurati", time: "Durata a caldo · p50 / p95",
    groundingNote: "Il team ha generato i PNG in quattro lingue. I tempi si riferiscono a una pagina alla volta ed escludono il transito di rete e l’avvio del cloud.",
  },
} satisfies Record<Locale, Record<string, string>>;

type T4Receipt = typeof import("../../../public/evidence/decision-controls/organizer-t4.json");
const t4Copy = {
  en: ["Team text controls", "Organizer holdout", "Correct", "Correct holds", "Correct pays", "The T4 adapter was fitted on 64 organizer examples from 48 issuer groups. Both evaluations used structured evidence. The organizer holdout contains 32 labeled invoices from 14 other issuer groups and measures payment decisions."],
  es: ["Controles de texto del equipo", "Validación del organizador", "Aciertos", "Retenciones correctas", "Pagos correctos", "El adaptador T4 se ajustó con 64 ejemplos del organizador de 48 grupos de emisores. Ambas evaluaciones usaron datos estructurados. La validación del organizador mide decisiones de pago sobre 32 facturas etiquetadas de otros 14 grupos."],
  de: ["Textkontrollen des Teams", "Prüfdaten des Veranstalters", "Korrekt", "Richtig zurückgehalten", "Richtig gezahlt", "Der T4-Adapter wurde an 64 Veranstalterbeispielen aus 48 Ausstellergruppen angepasst. Beide Auswertungen nutzten strukturierte Angaben. Die Prüfdaten des Veranstalters messen Zahlungsentscheidungen auf 32 beschrifteten Rechnungen aus 14 weiteren Gruppen."],
  fr: ["Contrôles textuels de l’équipe", "Validation de l’organisateur", "Décisions correctes", "Retenues correctes", "Paiements corrects", "L’adaptateur T4 a été ajusté sur 64 exemples de l’organisateur provenant de 48 groupes d’émetteurs. Les deux évaluations utilisent des données structurées. La validation mesure les décisions sur 32 factures annotées provenant de 14 autres groupes."],
  it: ["Controlli testuali del team", "Verifica dell’organizzatore", "Decisioni corrette", "Sospensioni corrette", "Pagamenti corretti", "L’adattatore T4 è stato addestrato su 64 esempi dell’organizzatore provenienti da 48 gruppi di emittenti. Entrambe le valutazioni usano dati strutturati. La verifica misura le decisioni su 32 fatture etichettate di altri 14 gruppi."],
} as const;

export function organizerT4Card(locale: Locale, run: T4Receipt): Evidence {
  const [synthetic, official, correct, holds, pays, note] = t4Copy[locale];
  return {
    id: "organizer-t4", kind: "benchmark", title: `Apertus → Foster-One · ${run.model.device} · ${run.model.quantization}`,
    rows: ([[synthetic, run.synthetic_controls], [official, run.organizer_holdout]] as const).flatMap(([title, cohort]) => {
      const { base, foster_one: fitted } = cohort;
      return [
        { label: `${title} · ${correct}`, value: `${base.correct}/${base.cases} → ${fitted.correct}/${fitted.cases}` },
        { label: `${title} · ${holds}`, value: `${base.by_class.hold.correct}/${base.by_class.hold.count} → ${fitted.by_class.hold.correct}/${fitted.by_class.hold.count}` },
        { label: `${title} · ${pays}`, value: `${base.by_class.pay.correct}/${base.by_class.pay.count} → ${fitted.by_class.pay.correct}/${fitted.by_class.pay.count}` },
      ];
    }),
    note, source: { title: evidenceCopy[locale].source, url: "/evidence/decision-controls/organizer-t4.json" },
  };
}

type OfficialPdfScore = typeof import("../../../public/evidence/organizer-pdf/score.json");
const scoredPdfCopy = {
  en: ["Official scorer · labeled organizer PDFs", "Labeled invoices", "Weighted extraction", "Balanced decision accuracy", "Product score", "Expected · pay / hold", "Predicted · pay / hold", "Correct pays / correct holds", "The organizer’s scorer evaluated eight selected labeled training PDFs. The model held all eight. The hidden Kaggle test score and rank are separate from this control."],
  es: ["Evaluador oficial · PDF etiquetados del organizador", "Facturas etiquetadas", "Extracción ponderada", "Exactitud balanceada de decisión", "Producto", "Esperadas · pagar / retener", "Predichas · pagar / retener", "Pagos correctos / retenciones correctas", "El evaluador del organizador puntuó ocho PDF de entrenamiento etiquetados y seleccionados. El modelo retuvo los ocho. La puntuación del test oculto y el puesto en Kaggle se determinan por separado."],
  de: ["Offizielle Auswertung · beschriftete Veranstalter-PDFs", "Beschriftete Rechnungen", "Gewichtete Extraktion", "Balancierte Entscheidungsgenauigkeit", "Produktwert", "Erwartet · zahlen / zurückhalten", "Vorhergesagt · zahlen / zurückhalten", "Korrekt gezahlt / korrekt zurückgehalten", "Die offizielle Auswertung prüfte acht ausgewählte beschriftete Trainings-PDFs. Das Modell hielt alle acht zurück. Die Wertung und Platzierung im verdeckten Kaggle-Test werden separat ermittelt."],
  fr: ["Évaluation officielle · PDF annotés de l’organisateur", "Factures annotées", "Extraction pondérée", "Exactitude équilibrée des décisions", "Score produit", "Attendus · payer / retenir", "Prédits · payer / retenir", "Paiements corrects / retenues correctes", "L’outil d’évaluation de l’organisateur a mesuré huit PDF annotés sélectionnés dans le jeu d’entraînement. Le modèle a retenu les huit paiements. Le score du test caché et le classement Kaggle sont établis séparément."],
  it: ["Valutazione ufficiale · PDF etichettati dell’organizzatore", "Fatture etichettate", "Estrazione ponderata", "Accuratezza bilanciata delle decisioni", "Punteggio prodotto", "Attese · pagare / sospendere", "Previste · pagare / sospendere", "Pagamenti corretti / sospensioni corrette", "Il valutatore dell’organizzatore ha esaminato otto PDF etichettati selezionati dal gruppo di addestramento. Il modello ha sospeso tutti gli otto pagamenti. Punteggio e posizione del test nascosto di Kaggle si determinano separatamente."],
} as const;

export function officialPdfCard(locale: Locale, score: OfficialPdfScore): Evidence {
  const [title, invoices, extraction, accuracy, product, expected, predicted, correct, note] = scoredPdfCopy[locale];
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
  return {
    id: "organizer-pdf", kind: "benchmark", title,
    rows: [
      { label: invoices, value: String(score.invoice_count) },
      { label: extraction, value: number.format(score.metrics.weighted_extraction) },
      { label: accuracy, value: number.format(score.metrics.balanced_decision_accuracy) },
      { label: product, value: number.format(score.metrics.product) },
      { label: expected, value: `${score.expected.pay} / ${score.expected.hold}` },
      { label: predicted, value: `${score.predicted.pay} / ${score.predicted.hold}` },
      { label: correct, value: `${score.correct.pay}/${score.expected.pay} · ${score.correct.hold}/${score.expected.hold}` },
    ],
    note, source: { title: evidenceCopy[locale].source, url: "/evidence/organizer-pdf/score.json" },
  };
}

type PublicScore = { team: string; public_score: string; rank?: number | null; ranked_teams?: number | null; tied?: boolean | null; observed_utc: string };
const publicScoreCopy = {
  en: ["Kaggle public leaderboard", "Kaggle and eight labeled organizer PDFs", "Team", "Public score", "Public rank", "Observed (UTC)", "Unavailable in the receipt", "The score is the team’s published Kaggle public result at the recorded time.", "The organizer scored eight selected labeled training PDFs separately. Their product score and held predictions appear below."],
  es: ["Clasificación pública de Kaggle", "Kaggle y ocho PDF etiquetados del organizador", "Equipo", "Puntuación pública", "Puesto público", "Hora de consulta (UTC)", "Sin dato en la fuente", "La puntuación corresponde al resultado público del equipo en Kaggle a la hora indicada.", "El organizador evaluó por separado ocho PDF etiquetados de entrenamiento. Se muestran su producto y el número de pagos retenidos."],
  de: ["Öffentliche Kaggle-Rangliste", "Kaggle und acht beschriftete Veranstalter-PDFs", "Team", "Öffentlicher Punktwert", "Öffentlicher Rang", "Abrufzeit (UTC)", "In der Quelle nicht angegeben", "Der Punktwert stammt aus der öffentlichen Kaggle-Rangliste zum angegebenen Zeitpunkt.", "Die offizielle Auswertung prüfte acht ausgewählte beschriftete Trainings-PDFs separat. Ihr Produktwert und die Anzahl zurückgehaltener Zahlungen stehen unten."],
  fr: ["Classement public Kaggle", "Kaggle et huit PDF annotés de l’organisateur", "Équipe", "Score public", "Rang public", "Heure du relevé (UTC)", "Non indiqué dans la source", "Le score correspond au résultat public de l’équipe sur Kaggle à l’heure du relevé.", "L’organisateur a évalué séparément huit PDF annotés d’entraînement. Leur score produit et le nombre de paiements retenus figurent ci-dessous."],
  it: ["Classifica pubblica Kaggle", "Kaggle e otto PDF etichettati dell’organizzatore", "Squadra", "Punteggio pubblico", "Posizione pubblica", "Ora del rilevamento (UTC)", "Non indicata nella fonte", "Il punteggio corrisponde al risultato pubblico della squadra su Kaggle all’ora indicata.", "L’organizzatore ha valutato separatamente otto PDF di addestramento etichettati. Seguono il loro punteggio prodotto e il numero di pagamenti sospesi."],
} as const;

const controlPredictions = {
  en: { paid: "Labeled PDFs · predicted payments", held: "Labeled PDFs · predicted holds",
    describe: (paid: number, held: number, total: number, correct: number) => `The model approved ${paid} of ${total} labeled invoices and held ${held} of ${total}. Of those holds, ${correct} matched the expected decision.` },
  es: { paid: "PDF etiquetados · pagos autorizados por el modelo", held: "PDF etiquetados · pagos retenidos por el modelo",
    describe: (paid: number, held: number, total: number, correct: number) => `El modelo autorizó ${paid} de ${total} pagos y retuvo ${held} de ${total}. De los pagos retenidos, ${correct} debían retenerse.` },
  de: { paid: "Beschriftete PDFs · vom Modell freigegeben", held: "Beschriftete PDFs · vom Modell zurückgehalten",
    describe: (paid: number, held: number, total: number, correct: number) => `Das Modell gab ${paid} von ${total} Zahlungen frei und hielt ${held} von ${total} zurück. Bei ${correct} der zurückgehaltenen Zahlungen war das die erwartete Entscheidung.` },
  fr: { paid: "PDF annotés · paiements autorisés par le modèle", held: "PDF annotés · paiements retenus par le modèle",
    describe: (paid: number, held: number, total: number, correct: number) => `Le modèle a retenu ${held} paiements sur ${total}. Il en a autorisé ${paid}. Parmi les paiements retenus, ${correct} devaient l’être.` },
  it: { paid: "PDF etichettati · pagamenti autorizzati dal modello", held: "PDF etichettati · pagamenti sospesi dal modello",
    describe: (paid: number, held: number, total: number, correct: number) => `Il modello ha autorizzato ${paid} pagamenti su ${total} e ne ha sospesi ${held} su ${total}. Tra i pagamenti sospesi, ${correct} richiedevano la sospensione.` },
} as const;

const tieNotes = {en:"Kaggle reports a tied rank.", es:"Kaggle indica un puesto compartido.", de:"Kaggle weist einen geteilten Rang aus.", fr:"Kaggle indique un rang ex æquo.", it:"Kaggle indica una posizione a pari merito."};
function rankText(result: {rank?: number | null; ranked_teams?: number | null}, missing: string) {
  if (result.rank == null) return missing;
  return result.ranked_teams == null ? String(result.rank) : `${result.rank} / ${result.ranked_teams}`;
}
export function publicScoreCard(locale: Locale, result: PublicScore, controls?: OfficialPdfScore): Evidence {
  const [title, comparison, team, score, rank, utc, missing, note, scope] = publicScoreCopy[locale];
  const rows: Evidence["rows"] = [
    { label: team, value: result.team }, { label: score, value: result.public_score },
    { label: rank, value: rankText(result, missing) },
    { label: utc, value: result.observed_utc },
  ];
  let predictionsNote = "";
  if (controls) {
    const [, invoices, , , product] = scoredPdfCopy[locale];
    const prediction = controlPredictions[locale];
    const { pay, hold } = controls.predicted;
    predictionsNote = prediction.describe(pay, hold, controls.invoice_count, controls.correct.hold);
    rows.push({ label: invoices, value: String(controls.invoice_count) },
      { label: product, value: new Intl.NumberFormat(locale,{maximumFractionDigits:6}).format(controls.metrics.product) },
      { label: prediction.paid, value: `${pay} / ${controls.invoice_count}` },
      { label: prediction.held, value: `${hold} / ${controls.invoice_count}` });
  }
  return {
    id: controls ? "kaggle-comparison" : "kaggle-public", kind: "benchmark", title: controls ? comparison : title,
    rows, note: [note, controls && scope, predictionsNote, result.tied === true && result.rank != null && tieNotes[locale]].filter(Boolean).join(" "),
    source: { title: evidenceCopy[locale].source, url: "/evidence/kaggle/public-score.json" },
  };
}

const submissionCopy = {
  en: ["Submission", "Private final score", "Private final rank", "Private leaderboard observed (UTC)", "Kaggle public and private results", "The eight labeled controls used the original submission method."],
  es: ["Envío", "Puntuación privada final", "Puesto privado final", "Consulta de la clasificación privada (UTC)", "Resultados públicos y privados de Kaggle", "Los ocho controles etiquetados se evaluaron con el método del primer envío."],
  de: ["Einreichung", "Privater Endpunktwert", "Privater Endrang", "Abruf der privaten Rangliste (UTC)", "Öffentliche und private Kaggle-Ergebnisse", "Die acht beschrifteten Kontrollfälle wurden mit dem Verfahren der ersten Einreichung ausgewertet."],
  fr: ["Soumission", "Score privé final", "Rang privé final", "Relevé du classement privé (UTC)", "Résultats publics et privés de Kaggle", "Les huit contrôles annotés ont été évalués avec la méthode de la première soumission."],
  it: ["Invio", "Punteggio privato finale", "Posizione privata finale", "Rilevazione della classifica privata (UTC)", "Risultati pubblici e privati di Kaggle", "Gli otto controlli etichettati sono stati valutati con il metodo del primo invio."],
} as const;

export function kaggleHistoryCard(locale: Locale, results: KaggleResults, methodName: (method: string) => string,
  originalReceiptLabel: string, controls?: OfficialPdfScore): Evidence {
  const board = results.public_leaderboard;
  const card = publicScoreCard(locale, { ...board, team: results.team, public_score: board.score }, controls);
  const [entryLabel, finalScore, finalRank, finalTime, combinedTitle, controlScope] = submissionCopy[locale];
  const [, , , publicLabel, , , missing] = publicScoreCopy[locale];
  const final = results.private_leaderboard;
  card.source.title = originalReceiptLabel;
  card.rows.push({ label: finalScore, value: final?.score ?? missing });
  if (final) {
    if (!controls) card.title = combinedTitle;
    const position = rankText(final, missing);
    card.rows.push({ label: finalRank, value: final.tied && final.rank != null ? `${position} · ${tieNotes[locale]}` : position },
      { label: finalTime, value: final.observed_utc });
  }
  for (const entry of results.submissions) {
    const entryTitle = `${entryLabel} #${entry.ref} · ${methodName(entry.method)}`;
    card.rows.push({ label: `${entryTitle} · ${publicLabel}`, value: entry.public_score ?? missing });
    if (entry.private_score != null) card.rows.push({ label: `${entryTitle} · ${finalScore}`, value: entry.private_score });
  }
  if (controls) card.note += ` ${controlScope}`;
  return card;
}
