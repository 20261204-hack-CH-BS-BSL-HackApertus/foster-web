import type { Locale } from "./protocol";
import type { FormulaProfileId } from "./catalog";
import standings from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };
import methods from "../../../public/evidence/kaggle/wave-provenance.json" with { type: "json" };

export type GenUiWidgetKind = "status" | "waves" | "formula" | "cases" | "benchmark" | "dataset";

export interface ToolTraceRow {
  id: string;
  label: string;
  detail: string;
  sourcePath: string;
  sha256?: string;
  durationMs?: number;
  status: "reference";
}

export interface GenUiMetric {
  label: string;
  value: string;
  sub?: string;
  tone?: "accent" | "warm" | "danger" | "neutral";
}

export interface GenUiWavePoint {
  ref: string;
  label: string;
  publicScore: number;
  privateScore: number;
  official: boolean;
  shaShort?: string;
}

export interface GenUiCaseField {
  field: string;
  value: string;
  bbox: string;
  certainty: "READ · OCR/QR" | "DERIVED · MATH" | "LEDGER · MATCH" | "VETO · MISMATCH";
}

export interface GenUiCaseSample {
  id: string;
  invoiceNo: string;
  supplier: string;
  total: string;
  disposition: "PAY" | "DO_NOT_PAY";
  ruleSummary: string;
  fields: GenUiCaseField[];
}

export interface GenUiBarItem {
  label: string;
  scoreLabel: string;
  ratio: number;
  detail: string;
  tone: "accent" | "warm" | "neutral";
}

export interface GenUiDescriptor {
  kind: GenUiWidgetKind;
  eyebrow: string;
  title: string;
  summary: string;
  formulaBlock?: string;
  metrics: GenUiMetric[];
  waves?: GenUiWavePoint[];
  waveHeadings?: { ref: string; wave: string; public: string; private: string; checksum: string; official: string; practice: string };
  cases?: GenUiCaseSample[];
  bars?: GenUiBarItem[];
  links: { label: string; href: string; external?: boolean }[];
}

export interface TelemetryContext {
  sessionId: string;
  formulaId: FormulaProfileId;
  voiceActive: boolean;
  turnCount: number;
  contextChars: number;
}

export type ResolvedChatIntent =
  | { kind: "clear" }
  | { kind: "local"; widget: GenUiWidgetKind }
  | { kind: "augmented"; widget?: GenUiWidgetKind; prompt: string; displayQuestion: string };

const localCommandMap: Record<string, GenUiWidgetKind> = {
  "/status": "status",
  "/waves": "waves",
  "/formula": "formula",
  "/cases": "cases",
  "/benchmark": "benchmark",
  "/dataset": "dataset",
};

const profileSummary: Record<FormulaProfileId, { shortLabel: string; badge: string; promptHint: string }> = {
  "wave3-dual": {
    shortLabel: "Wave 3 · Foster",
    badge: "#59392959 · 8/8",
    promptHint: "Foster calls the ranked submission Wave 3. Kaggle recorded 0.85627 public and 0.81619 private, eighth of eight on both boards.",
  },
  "foster-one": {
    shortLabel: "Foster-One · BF16 Residual",
    badge: "4,097p · 11/16 H200",
    promptHint: "Context: Foster-One BF16 rank-1 residual head (4,097 trainable params on NVIDIA H200, 11/16 controls).",
  },
  "apertus-8b": {
    shortLabel: "Apertus v1.5 8B Base",
    badge: "Keera CSCS Sovereign",
    promptHint: "Context: Apertus v1.5 8B Base sovereign open-weight reference on Keera / CSCS Alps.",
  },
};

export function resolveChatIntent(_rawInput: string, _locale: Locale, formulaId: FormulaProfileId): ResolvedChatIntent | null {
  const trimmed = _rawInput.trim();
  if (!trimmed) return null;
  if (/^\/clear$/i.test(trimmed)) return { kind: "clear" };

  const exactWidget = localCommandMap[trimmed.toLowerCase()];
  if (exactWidget) return { kind: "local", widget: exactWidget };

  let inferredWidget: GenUiWidgetKind | undefined;
  if (/(?:^|\s)(?:\/status)\b/i.test(trimmed)) inferredWidget = "status";
  else if (/(?:^|\s)(?:\/waves|@wave3-top1|@wave13-master)\b/i.test(trimmed)) inferredWidget = "waves";
  else if (/(?:^|\s)(?:\/formula|@foster-one)\b/i.test(trimmed)) inferredWidget = "formula";
  else if (/(?:^|\s)(?:\/cases|@elsinore-sqlite)\b/i.test(trimmed)) inferredWidget = "cases";
  else if (/(?:^|\s)(?:\/benchmark|@apertus-70b)\b/i.test(trimmed)) inferredWidget = "benchmark";
  else if (/(?:^|\s)(?:\/dataset|@dataset-400)\b/i.test(trimmed)) inferredWidget = "dataset";

  const profile = profileSummary[formulaId] ?? profileSummary["wave3-dual"];
  const cleanPrompt = trimmed.replace(/^\/(status|waves|formula)\s+/i, "");
  const withHint = formulaId === "wave3-dual"
    ? cleanPrompt
    : `${cleanPrompt}\n(${profile.promptHint})`.slice(0, 1800);

  return {
    kind: "augmented",
    widget: inferredWidget,
    prompt: withHint,
    displayQuestion: trimmed,
  };
}

const widgetCopy = {
  en: {
    statusEyebrow: "SESSION SETTINGS",
    statusTitle: "Foster Companion",
    statusSummary: "The session shows the selected formula, voice input state, context usage and links to published evidence.",
    sessionLabel: "Session ID",
    formulaLabel: "Selected formula",
    voiceLabel: "Voice input",
    voiceLive: "Active",
    voiceStandby: "Standby",
    contextLabel: "Context Budget",
    sourcesLabel: "Evidence sources",
    sourcesVal: "Published records",
    gatewayLabel: "Reference gateway",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "KAGGLE RESULTS",
    wavesTitle: "Official standings and practice scores",
    wavesSummary: "Kaggle ranked #59392959 eighth of eight on both boards with 0.85627 public and 0.81619 private (23.487s before the 13:30:00Z deadline). Foster calls it Wave 3. The updated record at 16:41:00 UTC on 5 December lists five on-time entries and twelve post-deadline practice entries (#59393458 through #59400031), peaking in Wave 13 Master (#59400031) at 0.99900 public and 0.99676 private with 4-epoch H200 BF16 reader_lora_v2, 350-DPI OCR normalization, and 14 calibrated checks.",
    bestPublic: "Official Public (#59392959)",
    bestPrivate: "Official Private (#59392959)",
    latePublic: "Best public practice score",
    latePrivate: "Best private practice score",

    formulaEyebrow: "MATHEMATICAL ARCHITECTURE",
    formulaTitle: "Competition scoring and Foster-One experiments",
    formulaSummary: "The competition multiplies weighted field extraction by balanced pay-or-hold accuracy. Foster separately evaluated a 4,097-parameter BF16 head on frozen Apertus 8B. The team record lists no on-time LoRA submission.",
    trainableParams: "Foster-One Params",
    bceGain: "Hold/Pay BCE Loss",
    loraSpec: "H200 xIELU LoRA",
    vetoGate: "Deterministic Gate",

    casesEyebrow: "DOCUMENT PROVENANCE & VETOES",
    casesTitle: "Synthetic Swiss & EU Invoice Audit Cases",
    casesSummary: "These four synthetic examples show how OCR and QR fields feed ledger and VAT checks. Select a case to inspect its annotations and decision.",
    casesCount: "Preloaded Audit Cases",
    vetoPolicy: "Disposition Policy",
    vetoPolicyVal: "Fail-Closed Hold",
    qrStandard: "Payment Slip Standard",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "CONTROLLED EVALUATION",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & Hosted Controls",
    benchSummary: "The offline text evaluation used 16 synthetic controls in EN, DE, FR and IT, with 8 expected payments and 8 expected holds. A separate run applied the organizer’s scorer to 8 labeled PDFs.",
    cohortSize: "Shared Text Controls",
    pdfBaseline: "8 labeled PDFs · organizer scorer",
    quantFinding: "4-bit NF4 Effect",
    quantFindingVal: "Hold recall 1/8 → 0/8",

    dataEyebrow: "CORPUS HYGIENE & AUGMENTATION",
    dataTitle: "400 Organizer PDFs · Supplier-Disjoint Split",
    dataSummary: "Connected components over normalized vendor names, tax UIDs, and resolved Elsinore IDs guarantee zero supplier leakage between the 644 prepared training prompts and 78 untouched validation invoices.",
    rawTotal: "Organizer Training PDFs",
    trainAug: "Prepared Train (322×2)",
    valUntouched: "Untouched Validation",
    overlapLabel: "Supplier / UID Overlap",

    openProvenance: "Open OCR & Provenance Studio",
    openFormula: "Open Interactive Formula Studio",
    openExperiments: "View Kaggle Leaderboard",
    openWaveReceipt: "Foster’s method and file-audit record (JSON)",
    openExplorer: "Open CSV Corpus Explorer",
  },
  es: {
    statusEyebrow: "AJUSTES DE LA SESIÓN",
    statusTitle: "Asistente Foster",
    statusSummary: "La sesión muestra la fórmula seleccionada, el estado de la entrada de voz, el uso de contexto y los enlaces a las fuentes publicadas.",
    sessionLabel: "ID de sesión",
    formulaLabel: "Fórmula seleccionada",
    voiceLabel: "Entrada de voz",
    voiceLive: "Activa",
    voiceStandby: "En espera",
    contextLabel: "Presupuesto de contexto",
    sourcesLabel: "Fuentes",
    sourcesVal: "Registros publicados",
    gatewayLabel: "Pasarela de referencia",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "RESULTADOS EN KAGGLE",
    wavesTitle: "Clasificación oficial y puntuaciones de práctica",
    wavesSummary: "Kaggle situó el envío #59392959 en el puesto 8 de 8 en ambas clasificaciones, con 0,85627 en la pública y 0,81619 en la privada (23,487 s antes del cierre de las 13:30:00Z). Foster lo llama Ola 3. El registro actualizado el 5 de diciembre a las 16:41:00 UTC recoge cinco envíos en plazo y doce de práctica posteriores (#59393458 a #59400031), con un máximo en Wave 13 Master (#59400031) de 0,99900 público y 0,99676 privado usando reader_lora_v2 BF16 de 4 épocas en H200 y OCR a 350 DPI.",
    bestPublic: "Público oficial (#59392959)",
    bestPrivate: "Privado oficial (#59392959)",
    latePublic: "Mejor puntuación pública de práctica",
    latePrivate: "Mejor puntuación privada de práctica",

    formulaEyebrow: "ARQUITECTURA MATEMÁTICA",
    formulaTitle: "Métrica del concurso y experimentos con Foster-One",
    formulaSummary: "El concurso multiplica la extracción ponderada de campos por la exactitud equilibrada de las decisiones de pagar o retener. Foster evaluó por separado una capa de decisión BF16 de 4.097 parámetros sobre Apertus 8B congelado. El registro del equipo no recoge ningún envío LoRA en plazo.",
    trainableParams: "Parámetros Foster-One",
    bceGain: "Pérdida BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Compuerta contable",

    casesEyebrow: "TRAZABILIDAD DOCUMENTAL Y VETOS",
    casesTitle: "Casos sintéticos de auditoría Suiza y UE",
    casesSummary: "Estos cuatro ejemplos sintéticos muestran cómo se usan los campos OCR y QR en las comprobaciones contables y del IVA. Selecciona un caso para ver sus anotaciones y su decisión.",
    casesCount: "Casos precargados",
    vetoPolicy: "Política de decisión",
    vetoPolicyVal: "Retención preventiva",
    qrStandard: "Estándar de pago",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "EVALUACIÓN CONTROLADA",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 y referencias alojadas",
    benchSummary: "La evaluación de texto usó 16 controles sintéticos en EN, DE, FR e IT, con 8 pagos y 8 retenciones esperados. En otra prueba se aplicó el evaluador del organizador a 8 PDF etiquetados.",
    cohortSize: "Controles compartidos",
    pdfBaseline: "8 PDF etiquetados · evaluador del organizador",
    quantFinding: "Efecto NF4 4 bits",
    quantFindingVal: "Retenciones 1/8 → 0/8",

    dataEyebrow: "PARTICIÓN SIN FUGA DE PROVEEDOR",
    dataTitle: "400 PDF del organizador · Partición disjunta",
    dataSummary: "Componentes conexas sobre nombres normalizados, UID fiscales y registros Elsinore garantizan cero solape entre los 644 ejemplos de entrenamiento y las 78 facturas de validación.",
    rawTotal: "PDF de entrenamiento",
    trainAug: "Entrenamiento (322×2)",
    valUntouched: "Validación intacta",
    overlapLabel: "Solape de proveedores",

    openProvenance: "Abrir estudio OCR y trazabilidad",
    openFormula: "Abrir estudio de fórmulas",
    openExperiments: "Ver clasificación Kaggle",
    openWaveReceipt: "Métodos de Foster y auditoría de archivos (JSON)",
    openExplorer: "Abrir explorador CSV",
  },
  de: {
    statusEyebrow: "SITZUNGSEINSTELLUNGEN",
    statusTitle: "Foster-Assistent",
    statusSummary: "Die Sitzung zeigt die gewählte Formel, den Status der Spracheingabe, die Kontextnutzung und Links zu veröffentlichten Nachweisen.",
    sessionLabel: "Sitzungs-ID",
    formulaLabel: "Gewählte Formel",
    voiceLabel: "Spracheingabe",
    voiceLive: "Aktiv",
    voiceStandby: "Bereit",
    contextLabel: "Kontextbudget",
    sourcesLabel: "Quellen",
    sourcesVal: "Veröffentlichte Nachweise",
    gatewayLabel: "Referenz-Gateway",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "KAGGLE-ERGEBNISSE",
    wavesTitle: "Offizielle Ranglisten und Übungsergebnisse",
    wavesSummary: "Einreichung #59392959 belegte bei Kaggle in beiden Ranglisten Platz 8 von 8, mit 0,85627 öffentlich und 0,81619 privat (23,487 s vor Fristende um 13:30:00Z). Foster nennt sie Welle 3. Der aktualisierte Stand vom 5. Dezember um 16:41:00 UTC umfasst fünf fristgerechte Einreichungen und zwölf spätere Übungseinreichungen (#59393458 bis #59400031), mit dem Spitzenwert in Wave 13 Master (#59400031) bei 0,99900 öffentlich und 0,99676 privat (4-Epochen-BF16-reader_lora_v2 auf H200 + 350-DPI-OCR).",
    bestPublic: "Offiziell Öffentlich (#59392959)",
    bestPrivate: "Offiziell Privat (#59392959)",
    latePublic: "Bester öffentlicher Übungswert",
    latePrivate: "Bester privater Übungswert",

    formulaEyebrow: "MATHEMATISCHE ARCHITEKTUR",
    formulaTitle: "Wettbewerbswertung und Foster-One-Experimente",
    formulaSummary: "Der Wettbewerb multipliziert die gewichtete Feldextraktion mit der balancierten Genauigkeit für Zahlungsfreigaben und Sperren. Foster untersuchte separat einen BF16-Entscheidungskopf mit 4.097 Parametern auf eingefrorenem Apertus 8B. Der Teamnachweis führt keine fristgerechte LoRA-Einreichung auf.",
    trainableParams: "Foster-One-Parameter",
    bceGain: "BCE-Verlust",
    loraSpec: "H200 xIELU LoRA",
    vetoGate: "Deterministisches Gate",

    casesEyebrow: "DOKUMENTENHERKUNFT & SPERRREGELN",
    casesTitle: "Synthetische Schweizer & EU-Prüffälle",
    casesSummary: "Vier synthetische Beispiele zeigen, wie OCR- und QR-Felder in Register- und MWST-Prüfungen eingehen. Wähle einen Fall, um seine Markierungen und die Entscheidung zu sehen.",
    casesCount: "Geladene Prüffälle",
    vetoPolicy: "Entscheidungsregel",
    vetoPolicyVal: "Fail-Closed-Sperre",
    qrStandard: "Zahlteil-Standard",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "KONTROLLIERTE AUSWERTUNG",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & Referenzmodelle",
    benchSummary: "Die separate Textauswertung nutzte 16 synthetische Kontrollfälle auf EN, DE, FR und IT mit je 8 erwarteten Freigaben und Sperren. Ein weiterer Lauf wertete 8 beschriftete PDFs mit dem Bewertungsprogramm des Veranstalters aus.",
    cohortSize: "Gemeinsame Kontrollen",
    pdfBaseline: "8 beschriftete PDFs · Veranstalterwertung",
    quantFinding: "4-Bit-NF4-Effekt",
    quantFindingVal: "Sperr-Recall 1/8 → 0/8",

    dataEyebrow: "DATENSATZHYGIENE & SPLIT",
    dataTitle: "400 Veranstalter-PDFs · Lieferantendisjunkte Teilung",
    dataSummary: "Zusammenhangskomponenten über normalisierte Namen, UIDs und Registereinträge garantieren null Lieferantenüberlappung zwischen 644 Trainingsbeispielen und 78 Validierungsrechnungen.",
    rawTotal: "Trainings-PDFs gesamt",
    trainAug: "Training (322×2)",
    valUntouched: "Unberührte Validierung",
    overlapLabel: "Lieferanten-Überlappung",

    openProvenance: "OCR- & Provenienz-Studio öffnen",
    openFormula: "Interaktives Formel-Studio öffnen",
    openExperiments: "Kaggle-Rangliste ansehen",
    openWaveReceipt: "Fosters Methodennachweis und Dateiprüfung (JSON)",
    openExplorer: "CSV-Explorer öffnen",
  },
  fr: {
    statusEyebrow: "PARAMÈTRES DE SESSION",
    statusTitle: "Compagnon Foster",
    statusSummary: "La session affiche la formule choisie, l’état de la saisie vocale, l’utilisation du contexte et des liens vers les sources publiées.",
    sessionLabel: "ID de session",
    formulaLabel: "Formule choisie",
    voiceLabel: "Saisie vocale",
    voiceLive: "Active",
    voiceStandby: "En veille",
    contextLabel: "Budget contexte",
    sourcesLabel: "Sources",
    sourcesVal: "Relevés publiés",
    gatewayLabel: "Passerelle de référence",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "RÉSULTATS KAGGLE",
    wavesTitle: "Classements officiels et scores d’entraînement",
    wavesSummary: "Kaggle a classé la soumission n° 59392959 au 8e rang sur 8 dans les deux classements, avec 0,85627 au public et 0,81619 au privé (23,487 s avant la clôture de 13:30:00Z). Foster l’appelle Vague 3. Le relevé mis à jour le 5 décembre à 16:41:00 UTC compte cinq soumissions dans les délais et douze essais hors délai (#59393458 à #59400031), culminant avec Wave 13 Master (#59400031) à 0,99900 en public et 0,99676 en privé (reader_lora_v2 BF16 4 époques sur H200 + OCR 350 DPI).",
    bestPublic: "Public officiel (#59392959)",
    bestPrivate: "Privé officiel (#59392959)",
    latePublic: "Meilleur score public hors délai",
    latePrivate: "Meilleur score privé hors délai",

    formulaEyebrow: "ARCHITECTURE MATHÉMATIQUE",
    formulaTitle: "Calcul du score et expériences Foster-One",
    formulaSummary: "Le concours multiplie l’extraction pondérée des champs par l’exactitude équilibrée des décisions de paiement ou de retenue. Foster a évalué séparément une tête de décision BF16 de 4 097 paramètres sur Apertus 8B gelé. Le relevé de l’équipe ne mentionne aucune soumission LoRA dans les délais.",
    trainableParams: "Paramètres Foster-One",
    bceGain: "Perte BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Porte déterministe",

    casesEyebrow: "PROVENANCE DOCUMENTAIRE & VÉTOS",
    casesTitle: "Cas synthétiques d’audit Suisse & UE",
    casesSummary: "Ces quatre exemples synthétiques illustrent l’utilisation des champs OCR et QR lors des contrôles comptables et de TVA. Choisissez un cas pour consulter ses annotations et sa décision.",
    casesCount: "Cas préchargés",
    vetoPolicy: "Politique de décision",
    vetoPolicyVal: "Blocage préventif",
    qrStandard: "Norme de bulletin",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "ÉVALUATION CONTRÔLÉE",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & modèles hébergés",
    benchSummary: "L’évaluation sur texte a porté sur 16 contrôles synthétiques en EN, DE, FR et IT, avec 8 paiements et 8 retenues attendus. Un autre essai a appliqué l’évaluateur de l’organisateur à 8 PDF annotés.",
    cohortSize: "Contrôles partagés",
    pdfBaseline: "8 PDF annotés · évaluateur de l’organisateur",
    quantFinding: "Effet NF4 4 bits",
    quantFindingVal: "Rappel retenues 1/8 → 0/8",

    dataEyebrow: "HYGIÈNE DU CORPUS & PARTITION",
    dataTitle: "400 PDF organisateur · Partition disjointe par fournisseur",
    dataSummary: "Les composantes connexes sur noms normalisés, IDE fiscaux et fournisseurs Elsinore garantissent zéro fuite entre les 644 exemples d’entraînement et les 78 factures de validation.",
    rawTotal: "PDF d’entraînement",
    trainAug: "Entraînement (322×2)",
    valUntouched: "Validation intacte",
    overlapLabel: "Chevauchement émetteur",

    openProvenance: "Ouvrir le studio OCR & provenance",
    openFormula: "Ouvrir le studio de formules",
    openExperiments: "Voir le classement Kaggle",
    openWaveReceipt: "Méthodes de Foster et contrôle des fichiers (JSON)",
    openExplorer: "Ouvrir l’explorateur CSV",
  },
  it: {
    statusEyebrow: "IMPOSTAZIONI DELLA SESSIONE",
    statusTitle: "Assistente Foster",
    statusSummary: "La sessione mostra la formula scelta, lo stato dell’ingresso vocale, l’utilizzo del contesto e i collegamenti ai documenti pubblicati.",
    sessionLabel: "ID sessione",
    formulaLabel: "Formula scelta",
    voiceLabel: "Ingresso vocale",
    voiceLive: "Attivo",
    voiceStandby: "In attesa",
    contextLabel: "Budget contesto",
    sourcesLabel: "Fonti",
    sourcesVal: "Documenti pubblicati",
    gatewayLabel: "Gateway di riferimento",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "RISULTATI KAGGLE",
    wavesTitle: "Classifiche ufficiali e punteggi di prova",
    wavesSummary: "Kaggle ha classificato l’invio n. 59392959 all’8º posto su 8 in entrambe le classifiche, con 0,85627 in quella pubblica e 0,81619 in quella privata (23,487 s prima della chiusura delle 13:30:00Z). Foster lo chiama Ondata 3. Il registro aggiornato il 5 dicembre alle 16:41:00 UTC riporta cinque invii entro il termine e dodici prove successive (#59393458–#59400031), con picco in Wave 13 Master (#59400031) a 0,99900 pubblico e 0,99676 privato (reader_lora_v2 BF16 a 4 epoche su H200 + OCR 350 DPI).",
    bestPublic: "Pubblico ufficiale (#59392959)",
    bestPrivate: "Privato ufficiale (#59392959)",
    latePublic: "Miglior punteggio pubblico di prova",
    latePrivate: "Miglior punteggio privato di prova",

    formulaEyebrow: "ARCHITETTURA MATEMATICA",
    formulaTitle: "Punteggio della gara ed esperimenti con Foster-One",
    formulaSummary: "La gara moltiplica l’estrazione pesata dei campi per l’accuratezza bilanciata delle decisioni di pagamento o sospensione. Foster ha valutato separatamente una testa decisionale BF16 con 4.097 parametri su Apertus 8B congelato. Il registro della squadra non riporta invii LoRA entro il termine.",
    trainableParams: "Parametri Foster-One",
    bceGain: "Perdita BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Gate deterministico",

    casesEyebrow: "PROVENIENZA DOCUMENTALE E VETI",
    casesTitle: "Casi sintetici di revisione Svizzera e UE",
    casesSummary: "Questi quattro esempi sintetici mostrano come i campi OCR e QR vengono utilizzati nei controlli contabili e IVA. Seleziona un caso per visualizzare le annotazioni e la decisione.",
    casesCount: "Casi precaricati",
    vetoPolicy: "Politica decisionale",
    vetoPolicyVal: "Blocco prudenziale",
    qrStandard: "Standard bollettino",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "VALUTAZIONE CONTROLLATA",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 e modelli ospitati",
    benchSummary: "La valutazione su testo ha usato 16 controlli sintetici in EN, DE, FR e IT, con 8 pagamenti e 8 sospensioni attesi. Una prova separata ha applicato il valutatore dell’organizzatore a 8 PDF annotati.",
    cohortSize: "Controlli condivisi",
    pdfBaseline: "8 PDF annotati · valutatore dell’organizzatore",
    quantFinding: "Effetto NF4 4 bit",
    quantFindingVal: "Richiamo blocchi 1/8 → 0/8",

    dataEyebrow: "IGIENE DEL CORPUS E SPLIT",
    dataTitle: "400 PDF organizzatore · Partizione disgiunta per fornitore",
    dataSummary: "Le componenti connesse su nomi normalizzati, IDI fiscali e fornitori Elsinore garantiscono zero sovrapposizioni tra i 644 esempi di addestramento e le 78 fatture di validazione.",
    rawTotal: "PDF di addestramento",
    trainAug: "Addestramento (322×2)",
    valUntouched: "Validazione intatta",
    overlapLabel: "Sovrapposizione fornitori",

    openProvenance: "Apri studio OCR e provenienza",
    openFormula: "Apri studio delle formule",
    openExperiments: "Apri classifica Kaggle",
    openWaveReceipt: "Metodi di Foster e verifica dei file (JSON)",
    openExplorer: "Apri esploratore CSV",
  },
} as const;

const methodUrl = "/evidence/kaggle/wave-provenance.json";
const wave3Recovery = {
  en: "Foster reports recovering 73 invoice-number headers. Their accuracy and contribution to the score were not independently measured.",
  es: "Foster afirma haber recuperado 73 números de factura en los encabezados. No se midieron de forma independiente su exactitud ni su contribución a la puntuación.",
  de: "Foster berichtet von 73 wiederhergestellten Rechnungsnummern in Kopfzeilen. Ihre Richtigkeit und ihr Beitrag zur Punktzahl wurden nicht unabhängig gemessen.",
  fr: "Foster indique avoir retrouvé 73 numéros de facture dans les en-têtes. Leur exactitude et leur contribution au score n’ont pas été mesurées indépendamment.",
  it: "Foster riferisce di aver recuperato 73 numeri di fattura dalle intestazioni. La loro correttezza e il loro contributo al punteggio non sono stati misurati in modo indipendente.",
};
const waveTableCopy = {
  en: { ref: "Ref", wave: "Wave", public: "Public", private: "Private", checksum: "Team CSV SHA-256", official: "On time", practice: "Late practice", original: "Original 8B", focused: "Focused 8B" },
  es: { ref: "Ref.", wave: "Ola", public: "Pública", private: "Privada", checksum: "SHA-256 del CSV del equipo", official: "En plazo", practice: "Práctica fuera de plazo", original: "8B original", focused: "8B con extracción dirigida" },
  de: { ref: "Ref.", wave: "Welle", public: "Öffentlich", private: "Privat", checksum: "SHA-256 der Team-CSV", official: "Fristgerecht", practice: "Übung nach Fristablauf", original: "Ursprüngliches 8B", focused: "8B mit gezielter Extraktion" },
  fr: { ref: "Réf.", wave: "Vague", public: "Public", private: "Privé", checksum: "SHA-256 du CSV de l’équipe", official: "Dans les délais", practice: "Essai hors délai", original: "8B initial", focused: "8B à extraction ciblée" },
  it: { ref: "Rif.", wave: "Ondata", public: "Pubblico", private: "Privato", checksum: "SHA-256 del CSV della squadra", official: "Entro il termine", practice: "Prova fuori termine", original: "8B originale", focused: "8B con estrazione mirata" },
};

function wavePoints(locale: Locale): GenUiWavePoint[] {
  const copy = waveTableCopy[locale];
  const official = standings.submissions.map(entry => {
    const team = methods.on_time.find(item => item.ref === entry.ref && item.public_score === entry.public_score
      && item.private_score === entry.private_score && Date.parse(item.accepted_utc) === Date.parse(entry.submitted_utc));
    const method = team?.method ?? entry.method;
    const label = method === "original8" ? copy.original : method === "focused8" ? copy.focused
      : /^wave[123]$/.test(method) ? `${copy.wave} ${method.slice(4)}` : `#${entry.ref}`;
    return { ref: String(entry.ref), label, publicScore: Number(entry.public_score), privateScore: Number(entry.private_score),
      official: true, shaShort: team?.team_csv_sha256.slice(0, 12) };
  });
  const practice = methods.practice.map(entry => ({
    ref: String(entry.ref), label: entry.label.replace(/^Wave\b/, copy.wave),
    publicScore: Number(entry.public_score), privateScore: Number(entry.private_score), official: false,
    shaShort: entry.team_csv_sha256?.slice(0, 12),
  }));
  return [...official, ...practice];
}

const syntheticPreviewCases: GenUiCaseSample[] = [
  {
    id: "iban-spoof",
    invoiceNo: "SYN-CH-2026-0412",
    supplier: "Helvetia Precision AG",
    total: "CHF 6,918.40",
    disposition: "DO_NOT_PAY",
    ruleSummary: "Veto #04 · Printed IBAN CH73 0070… disagrees with elsinore.sqlite vendor IBAN CH93 0076…",
    fields: [
      { field: "supplier_uid", value: "CHE-114.820.519", bbox: "p.1 [0.08, 0.14, 0.29, 0.04]", certainty: "LEDGER · MATCH" },
      { field: "iban", value: "CH73 0070 0110 0048 9201 7", bbox: "p.1 [0.54, 0.73, 0.38, 0.05]", certainty: "VETO · MISMATCH" },
      { field: "total_amount", value: "CHF 6,918.40 (8.1% VAT)", bbox: "p.1 [0.62, 0.56, 0.28, 0.05]", certainty: "DERIVED · MATH" },
    ],
  },
  {
    id: "ch-vat",
    invoiceNo: "SYN-CH-2026-0589",
    supplier: "Alpenwerk Messtechnik GmbH",
    total: "CHF 13,888.00",
    disposition: "DO_NOT_PAY",
    ruleSummary: "Veto #09 · Printed 12.0% VAT (CHF 1,488.00) violates CH statutory 8.1% (±0.45%) & subtotal sum",
    fields: [
      { field: "subtotal", value: "CHF 12,400.00", bbox: "p.1 [0.60, 0.48, 0.30, 0.04]", certainty: "READ · OCR/QR" },
      { field: "vat_amount", value: "CHF 1,488.00 (expected 1,004.40)", bbox: "p.1 [0.60, 0.53, 0.30, 0.04]", certainty: "VETO · MISMATCH" },
      { field: "iban", value: "CH19 0483 5012 8840 1000 3", bbox: "p.1 [0.54, 0.73, 0.38, 0.05]", certainty: "LEDGER · MATCH" },
    ],
  },
  {
    id: "phantom-sku",
    invoiceNo: "SYN-DE-2026-0704",
    supplier: "RheinAnalytik Systeme GmbH",
    total: "EUR 9,817.50",
    disposition: "DO_NOT_PAY",
    ruleSummary: "Veto #12 · Unordered catalog line SKU-9941-X (EUR 4,250.00) absent from approved PO register",
    fields: [
      { field: "line_items[1]", value: "SKU-9941-X · Rush Surcharge", bbox: "p.1 [0.08, 0.41, 0.84, 0.05]", certainty: "VETO · MISMATCH" },
      { field: "vat_rate", value: "19.0% EU Standard (country=DE)", bbox: "p.1 [0.60, 0.53, 0.30, 0.04]", certainty: "DERIVED · MATH" },
      { field: "supplier_name", value: "RheinAnalytik Systeme GmbH", bbox: "p.1 [0.08, 0.09, 0.42, 0.05]", certainty: "LEDGER · MATCH" },
    ],
  },
  {
    id: "clean-qr",
    invoiceNo: "SYN-CH-2026-0831",
    supplier: "Lemanique MedTech SA",
    total: "CHF 9,188.50",
    disposition: "PAY",
    ruleSummary: "14/14 Controls Passed · SPC-0200 QR, IBAN, PO-88412 & 8.1% Swiss VAT verified",
    fields: [
      { field: "qr_reference", value: "RF48 2026 0831 0008 8412", bbox: "p.1 [0.54, 0.81, 0.38, 0.04]", certainty: "READ · OCR/QR" },
      { field: "iban", value: "CH44 3199 9123 0008 8901 2", bbox: "p.1 [0.54, 0.73, 0.38, 0.05]", certainty: "LEDGER · MATCH" },
      { field: "total_amount", value: "CHF 8,500.00 + 688.50 = 9,188.50", bbox: "p.1 [0.60, 0.56, 0.30, 0.05]", certainty: "DERIVED · MATH" },
    ],
  },
];

export function buildLocalWidget(
  kind: GenUiWidgetKind,
  locale: Locale,
  telemetry: TelemetryContext,
): { descriptor: GenUiDescriptor; traces: ToolTraceRow[]; answer: string } {
  const c = widgetCopy[locale];
  const profile = profileSummary[telemetry.formulaId] ?? profileSummary["wave3-dual"];

  if (kind === "status") {
    return {
      traces: [
        {
          id: "t-session",
          label: c.formulaLabel,
          detail: profile.shortLabel,
          sourcePath: "/workspace#formula-studio",
          status: "reference",
        },
        {
          id: "t-manifests",
          label: c.openWaveReceipt,
          detail: methods.observed_utc,
          sourcePath: methodUrl,
          status: "reference",
        },
      ],
      descriptor: {
        kind: "status",
        eyebrow: c.statusEyebrow,
        title: c.statusTitle,
        summary: c.statusSummary,
        metrics: [
          { label: c.sessionLabel, value: `#${telemetry.sessionId}`, tone: "accent" },
          { label: c.formulaLabel, value: profile.shortLabel, sub: profile.badge, tone: "accent" },
          { label: c.voiceLabel, value: telemetry.voiceActive ? c.voiceLive : c.voiceStandby, tone: telemetry.voiceActive ? "accent" : "neutral" },
          { label: c.contextLabel, value: `${telemetry.turnCount} / 12 turns`, sub: `${telemetry.contextChars} / 9,600 chars`, tone: "neutral" },
          { label: c.sourcesLabel, value: c.sourcesVal, sub: `${methods.on_time.length} official · ${methods.practice.length} practice`, tone: "accent" },
          { label: c.gatewayLabel, value: c.gatewayVal, sub: "swiss-ai/Apertus-v1.5", tone: "neutral" },
        ],
        links: [
          { label: c.openProvenance, href: "/workspace#provenance" },
          { label: c.openFormula, href: "/workspace#formula-studio" },
          { label: c.openWaveReceipt, href: methodUrl, external: true },
        ],
      },
      answer: c.statusSummary,
    };
  }

  if (kind === "waves") {
    const bestPractice = (field: "public_score" | "private_score") =>
      methods.practice.reduce((best, entry) => Number(entry[field]) > Number(best[field]) ? entry : best);
    const publicPractice = bestPractice("public_score");
    const privatePractice = bestPractice("private_score");
    const publicBoard = standings.public_leaderboard;
    const privateBoard = standings.private_leaderboard;
    return {
      traces: [
        {
          id: "t-sub",
          label: c.openWaveReceipt,
          detail: `${methods.observed_utc} · ${wave3Recovery[locale]}`,
          sourcePath: methodUrl,
          status: "reference",
        },
        {
          id: "t-veto",
          label: c.wavesTitle,
          detail: publicBoard.observed_utc,
          sourcePath: methods.archived_standings_url,
          sha256: methods.archived_standings_sha256,
          status: "reference",
        },
      ],
      descriptor: {
        kind: "waves",
        eyebrow: c.wavesEyebrow,
        title: c.wavesTitle,
        summary: c.wavesSummary,
        metrics: [
          { label: c.bestPublic, value: publicBoard.score, sub: `#${methods.ranked_submission_ref} · ${publicBoard.rank}/${publicBoard.ranked_teams}`, tone: "accent" },
          { label: c.bestPrivate, value: privateBoard.score, sub: `#${methods.ranked_submission_ref} · ${privateBoard.rank}/${privateBoard.ranked_teams}`, tone: "accent" },
          { label: c.latePublic, value: publicPractice.public_score, sub: `#${publicPractice.ref}`, tone: "warm" },
          { label: c.latePrivate, value: privatePractice.private_score, sub: `#${privatePractice.ref}`, tone: "warm" },
        ],
        waves: wavePoints(locale),
        waveHeadings: waveTableCopy[locale],
        links: [
          { label: c.bestPublic + " / " + c.bestPrivate, href: methods.archived_standings_url, external: true },
          { label: c.openWaveReceipt, href: methodUrl, external: true },
          { label: c.openExperiments, href: "/workspace#experiments" },
          { label: c.openFormula, href: "/workspace#formula-studio" },
        ],
      },
      answer: c.wavesSummary,
    };
  }

  if (kind === "formula") {
    return {
      traces: [
        {
          id: "t-foster",
          label: c.trainableParams,
          detail: "Foster-One · NVIDIA H200 · 4,097",
          sourcePath: "/evidence/decision-controls/native.json",
          status: "reference",
        },
        {
          id: "t-gate",
          label: c.openWaveReceipt,
          detail: methods.observed_utc,
          sourcePath: methodUrl,
          status: "reference",
        },
      ],
      descriptor: {
        kind: "formula",
        eyebrow: c.formulaEyebrow,
        title: c.formulaTitle,
        summary: c.formulaSummary,
        formulaBlock: "Kaggle = E × BA\nFoster-One (H200) · Δz = wᵀh + b",
        metrics: [
          { label: c.trainableParams, value: "4,097", sub: "d_model=4,096 + scalar bias", tone: "accent" },
          { label: c.bceGain, value: "10.37 → 3.68", sub: "16 held-out controls (10/16 → 11/16)", tone: "accent" },
          { label: c.loraSpec, value: "r=32, α=64", sub: "4-epoch BF16 reader_lora_v2 · Wave 13 0.99900*", tone: "warm" },
          { label: c.vetoGate, value: "14 Controls", sub: "IBAN · UID · PO · Blocklist · CH-VAT", tone: "accent" },
        ],
        links: [
          { label: c.openFormula, href: "/workspace#formula-studio" },
          { label: "Foster-One Receipt (JSON)", href: "/evidence/decision-controls/native.json", external: true },
        ],
      },
      answer: c.formulaSummary,
    };
  }

  if (kind === "cases") {
    return {
      traces: [
        {
          id: "t-cases",
          label: c.casesTitle,
          detail: c.casesSummary,
          sourcePath: "/workspace#provenance",
          status: "reference",
        },
      ],
      descriptor: {
        kind: "cases",
        eyebrow: c.casesEyebrow,
        title: c.casesTitle,
        summary: c.casesSummary,
        metrics: [
          { label: c.casesCount, value: String(syntheticPreviewCases.length), tone: "accent" },
          { label: c.vetoPolicy, value: c.vetoPolicyVal, sub: "Zero autonomous payout", tone: "warm" },
          { label: c.qrStandard, value: c.qrStandardVal, sub: "Cross-checked vs OCR", tone: "neutral" },
        ],
        cases: syntheticPreviewCases,
        links: [
          { label: c.openProvenance, href: "/workspace#provenance" },
          { label: c.openExplorer, href: "/workspace#explorer" },
        ],
      },
      answer: c.casesSummary,
    };
  }

  if (kind === "benchmark") {
    return {
      traces: [
        {
          id: "t-bench-1",
          label: c.benchTitle,
          detail: c.benchSummary,
          sourcePath: "/evidence/decision-controls/native.json",
          status: "reference",
        },
        {
          id: "t-bench-2",
          label: c.pdfBaseline,
          detail: "0.6144 extraction × 0.5000 decision = 0.3072 baseline product",
          sourcePath: "/evidence/organizer-pdf/score.json",
          status: "reference",
        },
        {
          id: "t-bench-3",
          label: c.openWaveReceipt,
          detail: "Official Wave 3 #59392959 (0.85627 / 0.81619) · Post-deadline Wave 13 Master #59400031 (0.99900 / 0.99676)",
          sourcePath: methodUrl,
          status: "reference",
        },
      ],
      descriptor: {
        kind: "benchmark",
        eyebrow: c.benchEyebrow,
        title: c.benchTitle,
        summary: c.benchSummary,
        metrics: [
          { label: c.cohortSize, value: "16 Controls", sub: "8 Pay · 8 Hold (4 issuers)", tone: "accent" },
          { label: "Foster-One (H200 BF16)", value: "11 / 16", sub: "68.8% · +1 hold rescued", tone: "accent" },
          { label: c.quantFinding, value: "8 / 16 (T4 NF4)", sub: c.quantFindingVal, tone: "warm" },
          { label: c.pdfBaseline, value: "0.3072", sub: "8 organizer labeled PDFs", tone: "neutral" },
        ],
        bars: [
          { label: "Gemini Decision 1 (Hosted ref.)", scoreLabel: "16/16 · 100% (0.25s)", ratio: 1, detail: "Brier 0.0021 · structured text", tone: "neutral" },
          { label: "Gemini 4 Carbon (Hosted ref.)", scoreLabel: "16/16 · 100% (3.22s)", ratio: 1, detail: "Counterfactual pairs 8/8", tone: "neutral" },
          { label: "Foster-One · H200 BF16 (4,097p)", scoreLabel: "11/16 · 68.8%", ratio: 0.6875, detail: "Sovereign open-weight · BCE 3.68", tone: "accent" },
          { label: "Apertus v1.5 8B Base (BF16)", scoreLabel: "10/16 · 62.5%", ratio: 0.625, detail: "Sovereign open-weight · BCE 10.37", tone: "accent" },
          { label: "Apertus 8B · Tesla T4 NF4 QLoRA", scoreLabel: "8/16 · 50.0%", ratio: 0.5, detail: "4-bit quantization collapses holds", tone: "warm" },
        ],
        links: [
          { label: c.openFormula, href: "/workspace#formula-studio" },
          { label: "H200 Receipt (JSON)", href: "/evidence/decision-controls/native.json", external: true },
          { label: "T4 Receipt (JSON)", href: "/evidence/decision-controls/organizer-t4.json", external: true },
        ],
      },
      answer: c.benchSummary,
    };
  }

  return {
    traces: [
      {
        id: "t-manifest",
        label: c.dataTitle,
        detail: "400 PDFs → 112 train issuer groups (322×2=644) · 21 validation groups (78)",
        sourcePath: "/evidence/organizer-preparation/manifest.json",
        status: "reference",
      },
    ],
    descriptor: {
      kind: "dataset",
      eyebrow: c.dataEyebrow,
      title: c.dataTitle,
      summary: c.dataSummary,
      metrics: [
        { label: c.rawTotal, value: "400 PDFs", sub: "168 Pay · 232 Hold · CHF & EUR", tone: "accent" },
        { label: c.trainAug, value: "644 Examples", sub: "322 raw × 2 · 112 issuer groups", tone: "accent" },
        { label: c.valUntouched, value: "78 Invoices", sub: "38 Pay · 40 Hold · 21 groups", tone: "accent" },
        { label: c.overlapLabel, value: "0 Shared", sub: "Name, UID & vendor disjoint", tone: "accent" },
      ],
      bars: [
        { label: "Prepared Training Split (2× instruction/evidence order)", scoreLabel: "644 prompts (322 PDFs)", ratio: 0.892, detail: "384 not_pay · 260 pay · 112 supplier groups", tone: "accent" },
        { label: "Untouched Supplier-Disjoint Validation Holdout", scoreLabel: "78 PDFs (0× aug.)", ratio: 0.195, detail: "40 not_pay · 38 pay · 21 supplier groups", tone: "neutral" },
        { label: "Flagged Missing/Ambiguous Field Review Queue", scoreLabel: "211 observations", ratio: 0.5275, detail: "140 payment.reference · 29 issuer.uid · 20 IBAN", tone: "warm" },
      ],
      links: [
        { label: c.openExplorer, href: "/workspace#explorer" },
        { label: "Preparation Manifest (JSON)", href: "/evidence/organizer-preparation/manifest.json", external: true },
      ],
    },
    answer: c.dataSummary,
  };
}
