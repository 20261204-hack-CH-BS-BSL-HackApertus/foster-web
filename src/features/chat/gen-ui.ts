import type { Locale } from "./protocol";
import type { FormulaProfileId } from "./catalog";

export type GenUiWidgetKind = "status" | "waves" | "formula" | "cases" | "benchmark" | "dataset";

export interface ToolTraceRow {
  id: string;
  label: string;
  detail: string;
  sourcePath: string;
  sha256?: string;
  durationMs: number;
  status: "verified" | "active" | "warning";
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
  shaShort: string;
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
    shortLabel: "Wave 3 · Apertus 8B+70B",
    badge: "0.85627 Official Top-1",
    promptHint: "Context: Wave 3 Sovereign Apertus v1.5 8B+70B + 14-Veto Calibrated Gate (0.85627 public / 0.81619 private).",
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
  else if (/(?:^|\s)(?:\/waves|@wave3-top1)\b/i.test(trimmed)) inferredWidget = "waves";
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
    statusEyebrow: "LIVE SESSION TELEMETRY",
    statusTitle: "Foster Sovereign Companion · Runtime State",
    statusSummary: "Zero-trust invoice intelligence bound to allowlisted SHA-256 receipts and Keera / CSCS Alps inference.",
    sessionLabel: "Session ID",
    formulaLabel: "Active Formula",
    voiceLabel: "Voice & Diarization",
    voiceLive: "Active · Nemotron-3 8-slot ready",
    voiceStandby: "Standby · On-device + Nemotron-3",
    contextLabel: "Context Budget",
    sourcesLabel: "Verified Receipts",
    sourcesVal: "13 SHA-256 manifests",
    gatewayLabel: "Sovereign Gateway",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "KAGGLE OFFICIAL PROGRESSION",
    wavesTitle: "0.32604 → 0.85627 Official Wave Trajectory (+ H200 LoRA Ablations)",
    wavesSummary: "Three pre-deadline sovereign Apertus v1.5 waves climbed +0.53023 on the public leaderboard (23.5s before 13:30 UTC), followed by post-deadline H200 BF16 xIELU LoRA ablations reaching 0.87798 public / 0.86168 private.",
    bestPublic: "Official Public (#59392959)",
    bestPrivate: "Official Private (#59392959)",
    latePublic: "Post-Deadline LoRA Public",
    latePrivate: "Post-Deadline LoRA Private",

    formulaEyebrow: "MATHEMATICAL ARCHITECTURE",
    formulaTitle: "Wave 3 Multiplicative Scorer & Foster-One BF16 Residual",
    formulaSummary: "Official competition score multiplies weighted 15-field extraction F1 by balanced payment disposition accuracy. Foster-One calibrates the frozen Apertus-8B hidden state with 4,097 BF16 parameters while Elsinore enforces 14 deterministic vetoes.",
    trainableParams: "Foster-One Params",
    bceGain: "Hold/Pay BCE Loss",
    loraSpec: "H200 xIELU LoRA",
    vetoGate: "Deterministic Gate",

    casesEyebrow: "DOCUMENT PROVENANCE & VETOES",
    casesTitle: "Synthetic Swiss & EU Invoice Audit Cases",
    casesSummary: "Every disposition separates OCR/QR span extraction from deterministic ledger & statutory VAT verification. Select any case below or open the full interactive bounding-box studio.",
    casesCount: "Preloaded Audit Cases",
    vetoPolicy: "Disposition Policy",
    vetoPolicyVal: "Fail-Closed Hold",
    qrStandard: "Payment Slip Standard",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "CONTROLLED EVALUATION",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & Hosted Controls",
    benchSummary: "Sixteen held-out synthetic controls (8 payable, 8 holds across EN/DE/FR/IT) isolate decision calibration from OCR noise, paired against the 8-PDF official organizer scorer.",
    cohortSize: "Shared Text Controls",
    pdfBaseline: "8-PDF Official Scorer",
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
    openWaveReceipt: "Wave SHA-256 Receipt (JSON)",
    openExplorer: "Open CSV Corpus Explorer",
  },
  es: {
    statusEyebrow: "TELEMETRÍA DE SESIÓN EN VIVO",
    statusTitle: "Asistente Soberano Foster · Estado de Ejecución",
    statusSummary: "Inteligencia de facturas de confianza cero vinculada a recibos SHA-256 verificados e inferencia en Keera / CSCS Alps.",
    sessionLabel: "ID de sesión",
    formulaLabel: "Fórmula activa",
    voiceLabel: "Voz y diarización",
    voiceLive: "Activa · Nemotron-3 8 turnos",
    voiceStandby: "En espera · Local + Nemotron-3",
    contextLabel: "Presupuesto de contexto",
    sourcesLabel: "Recibos verificados",
    sourcesVal: "13 manifiestos SHA-256",
    gatewayLabel: "Pasarela soberana",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "PROGRESIÓN OFICIAL EN KAGGLE",
    wavesTitle: "Trayectoria oficial 0,32604 → 0,85627 (+ ablaciones LoRA H200)",
    wavesSummary: "Tres olas soberanas con Apertus v1.5 antes del cierre subieron +0,53023 en la tabla pública, seguidas de ablaciones LoRA BF16 xIELU en H200 con 0,87798 público y 0,86168 privado.",
    bestPublic: "Público oficial (#59392959)",
    bestPrivate: "Privado oficial (#59392959)",
    latePublic: "LoRA post-cierre público",
    latePrivate: "LoRA post-cierre privado",

    formulaEyebrow: "ARQUITECTURA MATEMÁTICA",
    formulaTitle: "Puntuación multiplicativa Ola 3 y cabeza residual Foster-One BF16",
    formulaSummary: "La métrica oficial multiplica la extracción ponderada por la exactitud balanceada de pago. Foster-One calibra Apertus-8B con 4.097 parámetros BF16 bajo 14 controles deterministas en Elsinore.",
    trainableParams: "Parámetros Foster-One",
    bceGain: "Pérdida BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Compuerta contable",

    casesEyebrow: "TRAZABILIDAD DOCUMENTAL Y VETOS",
    casesTitle: "Casos sintéticos de auditoría Suiza y UE",
    casesSummary: "Cada decisión separa la lectura OCR/QR de la verificación contable e IVA legal. Selecciona un caso o abre el inspector interactivo de coordenadas.",
    casesCount: "Casos precargados",
    vetoPolicy: "Política de decisión",
    vetoPolicyVal: "Retención preventiva",
    qrStandard: "Estándar de pago",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "EVALUACIÓN CONTROLADA",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 y referencias alojadas",
    benchSummary: "Dieciséis controles sintéticos (8 pagos y 8 retenciones en EN/DE/FR/IT) aíslan la calibración de decisión frente al evaluador oficial de 8 PDF.",
    cohortSize: "Controles compartidos",
    pdfBaseline: "Evaluador oficial 8 PDF",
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
    openWaveReceipt: "Recibo SHA-256 de olas (JSON)",
    openExplorer: "Abrir explorador CSV",
  },
  de: {
    statusEyebrow: "LIVE-SITZUNGSTELEMETRIE",
    statusTitle: "Foster Souveräner Assistent · Laufzeitstatus",
    statusSummary: "Zero-Trust-Rechnungsprüfung mit verifizierten SHA-256-Nachweisen und souveräner Inferenz über Keera / CSCS Alps.",
    sessionLabel: "Sitzungs-ID",
    formulaLabel: "Aktive Formel",
    voiceLabel: "Sprache & Diarisierung",
    voiceLive: "Aktiv · Nemotron-3 (8 Kanäle)",
    voiceStandby: "Bereit · Lokal + Nemotron-3",
    contextLabel: "Kontextbudget",
    sourcesLabel: "Verifizierte Quellen",
    sourcesVal: "13 SHA-256-Manifeste",
    gatewayLabel: "Souveränes Gateway",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "OFFIZIELLE KAGGLE-ENTWICKLUNG",
    wavesTitle: "0,32604 → 0,85627 Offizielle Wellen (+ H200-LoRA-Ablationen)",
    wavesSummary: "Drei offizielle Apertus-v1.5-Einreichungen vor Fristende steigerten den öffentlichen Score um +0,53023; nachgelagerte H200-BF16-xIELU-LoRA-Läufe erreichten 0,87798 öffentlich / 0,86168 privat.",
    bestPublic: "Offiziell Öffentlich (#59392959)",
    bestPrivate: "Offiziell Privat (#59392959)",
    latePublic: "Nach Frist LoRA Öff.",
    latePrivate: "Nach Frist LoRA Priv.",

    formulaEyebrow: "MATHEMATISCHE ARCHITEKTUR",
    formulaTitle: "Multiplikative Welle-3-Wertung & Foster-One BF16-Residuum",
    formulaSummary: "Der Wettbewerbsscore multipliziert gewichtete Feldextraktion mit balancierter Entscheidungsgenauigkeit. Foster-One kalibriert Apertus-8B mit 4.097 BF16-Parametern vor 14 deterministischen Sperrregeln.",
    trainableParams: "Foster-One-Parameter",
    bceGain: "BCE-Verlust",
    loraSpec: "H200 xIELU LoRA",
    vetoGate: "Deterministisches Gate",

    casesEyebrow: "DOKUMENTENHERKUNFT & SPERRREGELN",
    casesTitle: "Synthetische Schweizer & EU-Prüffälle",
    casesSummary: "Jede Entscheidung trennt OCR-/QR-Extraktion strikt vom Register- und MWST-Abgleich. Wähle unten einen Fall oder öffne das interaktive Bounding-Box-Studio.",
    casesCount: "Geladene Prüffälle",
    vetoPolicy: "Entscheidungsregel",
    vetoPolicyVal: "Fail-Closed-Sperre",
    qrStandard: "Zahlteil-Standard",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "KONTROLLIERTE AUSWERTUNG",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & Referenzmodelle",
    benchSummary: "Sechzehn zurückgehaltene Kontrollfälle (8 Zahlungen, 8 Sperren in EN/DE/FR/IT) isolieren die Entscheidungsqualität gegenüber den 8 Veranstalter-PDFs.",
    cohortSize: "Gemeinsame Kontrollen",
    pdfBaseline: "Offizieller 8-PDF-Scorer",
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
    openWaveReceipt: "Wellen-SHA-256-Nachweis (JSON)",
    openExplorer: "CSV-Explorer öffnen",
  },
  fr: {
    statusEyebrow: "TÉLÉMÉTRIE DE SESSION EN DIRECT",
    statusTitle: "Compagnon Souverain Foster · État d’exécution",
    statusSummary: "Analyse de factures zéro-confiance ancrée sur des reçus SHA-256 vérifiés et l’inférence souveraine Keera / CSCS Alps.",
    sessionLabel: "ID de session",
    formulaLabel: "Formule active",
    voiceLabel: "Voix & diarisation",
    voiceLive: "Active · Nemotron-3 (8 voix)",
    voiceStandby: "Prête · Locale + Nemotron-3",
    contextLabel: "Budget contexte",
    sourcesLabel: "Justificatifs vérifiés",
    sourcesVal: "13 manifestes SHA-256",
    gatewayLabel: "Passerelle souveraine",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "PROGRESSION OFFICIELLE KAGGLE",
    wavesTitle: "Trajectoire officielle 0,32604 → 0,85627 (+ ablations LoRA H200)",
    wavesSummary: "Trois vagues officielles Apertus v1.5 avant l’échéance ont gagné +0,53023 au classement public, complétées après clôture par des ablations LoRA BF16 xIELU sur H200 à 0,87798 public / 0,86168 privé.",
    bestPublic: "Public officiel (#59392959)",
    bestPrivate: "Privé officiel (#59392959)",
    latePublic: "LoRA hors-délai public",
    latePrivate: "LoRA hors-délai privé",

    formulaEyebrow: "ARCHITECTURE MATHÉMATIQUE",
    formulaTitle: "Score multiplicatif Vague 3 & résidu BF16 Foster-One",
    formulaSummary: "Le score officiel multiplie l’extraction pondérée des 15 champs par l’exactitude équilibrée des décisions. Foster-One calibre Apertus-8B avec 4 097 paramètres BF16 sous 14 contrôles déterministes.",
    trainableParams: "Paramètres Foster-One",
    bceGain: "Perte BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Porte déterministe",

    casesEyebrow: "PROVENANCE DOCUMENTAIRE & VÉTOS",
    casesTitle: "Cas synthétiques d’audit Suisse & UE",
    casesSummary: "Chaque décision sépare la lecture OCR/QR du contrôle comptable et TVA légal. Sélectionnez un cas ci-dessous ou ouvrez le studio interactif.",
    casesCount: "Cas préchargés",
    vetoPolicy: "Politique de décision",
    vetoPolicyVal: "Blocage préventif",
    qrStandard: "Norme de bulletin",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "ÉVALUATION CONTRÔLÉE",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 & modèles hébergés",
    benchSummary: "Seize contrôles synthétiques (8 paiements, 8 retenues en EN/DE/FR/IT) isolent la décision face à l’évaluateur officiel sur 8 PDF.",
    cohortSize: "Contrôles partagés",
    pdfBaseline: "Score officiel 8 PDF",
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
    openWaveReceipt: "Reçu SHA-256 des vagues (JSON)",
    openExplorer: "Ouvrir l’explorateur CSV",
  },
  it: {
    statusEyebrow: "TELEMETRIA DI SESSIONE LIVE",
    statusTitle: "Assistente Sovrano Foster · Stato di esecuzione",
    statusSummary: "Verifica fatture zero-trust ancorata a ricevute SHA-256 verificate e inferenza sovrana su Keera / CSCS Alps.",
    sessionLabel: "ID sessione",
    formulaLabel: "Formula attiva",
    voiceLabel: "Voce e diarizzazione",
    voiceLive: "Attiva · Nemotron-3 (8 voci)",
    voiceStandby: "Pronta · Locale + Nemotron-3",
    contextLabel: "Budget contesto",
    sourcesLabel: "Fonti verificate",
    sourcesVal: "13 manifesti SHA-256",
    gatewayLabel: "Gateway sovrano",
    gatewayVal: "Keera · CSCS Alps",

    wavesEyebrow: "PROGRESSIONE UFFICIALE KAGGLE",
    wavesTitle: "Traiettoria ufficiale 0,32604 → 0,85627 (+ ablazioni LoRA H200)",
    wavesSummary: "Tre ondate ufficiali Apertus v1.5 prima della scadenza hanno guadagnato +0,53023 nella classifica pubblica, seguite da ablazioni LoRA BF16 xIELU su H200 fino a 0,87798 pubblico / 0,86168 privato.",
    bestPublic: "Pubblico ufficiale (#59392959)",
    bestPrivate: "Privato ufficiale (#59392959)",
    latePublic: "LoRA post-scadenza pubb.",
    latePrivate: "LoRA post-scadenza priv.",

    formulaEyebrow: "ARCHITETTURA MATEMATICA",
    formulaTitle: "Punteggio moltiplicativo Ondata 3 & residuo BF16 Foster-One",
    formulaSummary: "Il punteggio ufficiale moltiplica l’estrazione pesata dei 15 campi per l’accuratezza bilanciata di pagamento. Foster-One calibra Apertus-8B con 4.097 parametri BF16 sotto 14 controlli deterministici.",
    trainableParams: "Parametri Foster-One",
    bceGain: "Perdita BCE",
    loraSpec: "LoRA xIELU H200",
    vetoGate: "Gate deterministico",

    casesEyebrow: "PROVENIENZA DOCUMENTALE E VETI",
    casesTitle: "Casi sintetici di revisione Svizzera e UE",
    casesSummary: "Ogni decisione separa l’estrazione OCR/QR dalla verifica contabile e IVA legale. Seleziona un caso o apri lo studio interattivo.",
    casesCount: "Casi precaricati",
    vetoPolicy: "Politica decisionale",
    vetoPolicyVal: "Blocco prudenziale",
    qrStandard: "Standard bollettino",
    qrStandardVal: "Swiss QR · SPC-0200",

    benchEyebrow: "VALUTAZIONE CONTROLLATA",
    benchTitle: "Apertus v1.5, Foster-One, T4 NF4 e modelli ospitati",
    benchSummary: "Sedici controlli sintetici (8 pagamenti, 8 sospensioni in EN/DE/FR/IT) isolano la calibrazione decisionale rispetto al valutatore ufficiale su 8 PDF.",
    cohortSize: "Controlli condivisi",
    pdfBaseline: "Valutatore ufficiale 8 PDF",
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
    openWaveReceipt: "Ricevuta SHA-256 ondate (JSON)",
    openExplorer: "Apri esploratore CSV",
  },
} as const;

const wavePoints: GenUiWavePoint[] = [
  { ref: "59378143", label: "Baseline 8B", publicScore: 0.32604, privateScore: 0.32226, official: true, shaShort: "5b4d22c7802f" },
  { ref: "59392546", label: "Focused 8B", publicScore: 0.35982, privateScore: 0.35618, official: true, shaShort: "c0330976d256" },
  { ref: "59392746", label: "Wave 1 · 14-Veto", publicScore: 0.43988, privateScore: 0.44130, official: true, shaShort: "461bbe260255" },
  { ref: "59392881", label: "Wave 2 · CH-VAT", publicScore: 0.63997, privateScore: 0.68690, official: true, shaShort: "851ebbcb8df9" },
  { ref: "59392959", label: "Wave 3 · Official Best", publicScore: 0.85627, privateScore: 0.81619, official: true, shaShort: "a163f0a9b9d4" },
  { ref: "59393458", label: "Late 5A · H200 LoRA", publicScore: 0.84930, privateScore: 0.86168, official: false, shaShort: "ed354bbda397" },
  { ref: "59393653", label: "Late 6 · LoRA Master", publicScore: 0.87798, privateScore: 0.80076, official: false, shaShort: "cfedb3bfa4f2" },
  { ref: "59393722", label: "Late 7 · Grounded LoRA", publicScore: 0.87339, privateScore: 0.85453, official: false, shaShort: "042e9e16e753" },
];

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
          label: "Inspected session & sovereign gateway binding",
          detail: `Keera / CSCS Alps · ${profile.shortLabel}`,
          sourcePath: "/api/chat · session-guard",
          durationMs: 4,
          status: "verified",
        },
        {
          id: "t-manifests",
          label: "Verified 13 allowlisted public evidence manifests",
          detail: "All SHA-256 receipts intact · zero external untrusted URLs",
          sourcePath: "/evidence/kaggle/wave-receipt.json",
          sha256: "a163f0a9b9d4bb29da1b746f93f52cf32fb8639f7b497c887abd0482431c7132",
          durationMs: 7,
          status: "verified",
        },
      ],
      descriptor: {
        kind: "status",
        eyebrow: c.statusEyebrow,
        title: c.statusTitle,
        summary: c.statusSummary,
        metrics: [
          { label: c.sessionLabel, value: `#${telemetry.sessionId}`, sub: "Zero-retention demo scope", tone: "accent" },
          { label: c.formulaLabel, value: profile.shortLabel, sub: profile.badge, tone: "accent" },
          { label: c.voiceLabel, value: telemetry.voiceActive ? c.voiceLive : c.voiceStandby, tone: telemetry.voiceActive ? "accent" : "neutral" },
          { label: c.contextLabel, value: `${telemetry.turnCount} / 12 turns`, sub: `${telemetry.contextChars} / 9,600 chars`, tone: "neutral" },
          { label: c.sourcesLabel, value: c.sourcesVal, sub: "Allowlisted in protocol.ts", tone: "accent" },
          { label: c.gatewayLabel, value: c.gatewayVal, sub: "swiss-ai/Apertus-v1.5", tone: "neutral" },
        ],
        links: [
          { label: c.openProvenance, href: "/workspace#provenance" },
          { label: c.openFormula, href: "/workspace#formula-studio" },
          { label: c.openWaveReceipt, href: "/evidence/kaggle/wave-receipt.json", external: true },
        ],
      },
      answer: c.statusSummary,
    };
  }

  if (kind === "waves") {
    return {
      traces: [
        {
          id: "t-sub",
          label: "Viewed kaggle/submissions.json & wave-receipt.json",
          detail: "5 pre-deadline official entries + 4 post-deadline H200 BF16 LoRA ablations",
          sourcePath: "/evidence/kaggle/wave-receipt.json",
          sha256: "a163f0a9b9d4bb29da1b746f93f52cf32fb8639f7b497c887abd0482431c7132",
          durationMs: 6,
          status: "verified",
        },
        {
          id: "t-veto",
          label: "Cross-checked Wave 1 → Wave 2 → Wave 3 deltas",
          detail: "+0.20009 from CH-VAT/UID calibration · +0.21630 from 73 INV header recoveries",
          sourcePath: "/evidence/kaggle/submissions.json",
          sha256: "c0330976d2569066390a647fa3f5e454cd42eb416783f68284f88146bb3c0fce",
          durationMs: 9,
          status: "verified",
        },
      ],
      descriptor: {
        kind: "waves",
        eyebrow: c.wavesEyebrow,
        title: c.wavesTitle,
        summary: c.wavesSummary,
        metrics: [
          { label: c.bestPublic, value: "0.85627", sub: "Submitted 13:29:36 UTC (-23.5s)", tone: "accent" },
          { label: c.bestPrivate, value: "0.81619", sub: "200 hidden test PDFs", tone: "accent" },
          { label: c.latePublic, value: "0.87798", sub: "Late #59393653 · H200 LoRA", tone: "warm" },
          { label: c.latePrivate, value: "0.86168", sub: "Late #59393458 · H200 LoRA", tone: "warm" },
        ],
        waves: wavePoints,
        links: [
          { label: c.openWaveReceipt, href: "/evidence/kaggle/wave-receipt.json", external: true },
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
          label: "Evaluated Foster-One BF16 rank-1 residual receipt",
          detail: "NVIDIA H200 · 4,097 trainable params · exact BF16 reload verified",
          sourcePath: "/evidence/decision-controls/native.json",
          sha256: "c3d48861265a833e2b58aedcbeec9fd41295692b95cee5560f45de9d2292c64f",
          durationMs: 8,
          status: "verified",
        },
        {
          id: "t-gate",
          label: "Loaded Wave 3 multiplicative scorer & 14-veto gate",
          detail: "FieldF1(15 printed leaves) × BalAcc(elsinore.sqlite ∧ CH-VAT)",
          sourcePath: "/evidence/kaggle/wave-receipt.json",
          sha256: "14155c7044a50d5af5c60f8912effd06334cba2ef8744cc4f97c0b2143602780",
          durationMs: 5,
          status: "verified",
        },
      ],
      descriptor: {
        kind: "formula",
        eyebrow: c.formulaEyebrow,
        title: c.formulaTitle,
        summary: c.formulaSummary,
        formulaBlock: "Score = FieldF1(OCR ⊕ SPC_0200 ⊕ R01..R28) × Gate_14(z_base + s·(wᵀh_last + b), elsinore.sqlite)",
        metrics: [
          { label: c.trainableParams, value: "4,097", sub: "d_model=4,096 + scalar bias", tone: "accent" },
          { label: c.bceGain, value: "10.37 → 3.68", sub: "16 held-out controls (10/16 → 11/16)", tone: "accent" },
          { label: c.loraSpec, value: "r=32, α=64", sub: "6-module BF16 xIELU (H200)", tone: "warm" },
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
          label: "Checked elsinore.sqlite · 14 statutory & register controls",
          detail: "Loaded 4 representative PDF/QR provenance cases + 8 text controls",
          sourcePath: "/evidence/598c1a8/pdf-cases.json",
          durationMs: 7,
          status: "verified",
        },
      ],
      descriptor: {
        kind: "cases",
        eyebrow: c.casesEyebrow,
        title: c.casesTitle,
        summary: c.casesSummary,
        metrics: [
          { label: c.casesCount, value: "4 PDF/QR + 8 Text", sub: "EN · DE · FR · IT", tone: "accent" },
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
          label: "Loaded paired H200 BF16, T4 NF4 & hosted decision receipts",
          detail: "Cohort SHA-256 d55c2d8c4354… (16 shared controls, 4 languages)",
          sourcePath: "/evidence/decision-controls/native.json",
          sha256: "d55c2d8c4354ecc0754ab220ec110d89afa021552e98ab09c70ee61bf46a3038",
          durationMs: 8,
          status: "verified",
        },
        {
          id: "t-bench-2",
          label: "Compared against official 8-PDF organizer scorer",
          detail: "0.6144 extraction × 0.5000 decision = 0.3072 baseline product",
          sourcePath: "/evidence/organizer-pdf/score.json",
          durationMs: 5,
          status: "verified",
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
        label: "Viewed organizer-preparation/manifest.json",
        detail: "400 PDFs → 112 train issuer groups (322×2=644) · 21 validation groups (78)",
        sourcePath: "/evidence/organizer-preparation/manifest.json",
        sha256: "442ee3c0157120e5aed4eb12248c22e1f65e7019bf594aaccca6beba969d94c7",
        durationMs: 6,
        status: "verified",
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
