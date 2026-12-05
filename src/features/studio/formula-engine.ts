import waveEvidence from "../../../public/evidence/kaggle/wave-provenance.json" with { type: "json" };
import standings from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };
import nativeControls from "../../../public/evidence/decision-controls/native.json" with { type: "json" };
import t4Controls from "../../../public/evidence/decision-controls/organizer-t4.json" with { type: "json" };
import type { Locale } from "../shell/preferences";

export type BackboneId = "apertus-8b" | "apertus-70b" | "dual-sovereign";

export type AdaptationId =
  | "zero-shot"
  | "r01-r28"
  | "foster-one"
  | "h200-xielu-lora"
  | "t4-nf4-qlora";

export type VetoLayerId = "unchecked" | "wave1-uncalibrated" | "wave3-calibrated";

export type ComposerResult =
  | { kind: "ranked" | "recorded" | "practice"; row: TrajectoryRow; rank?: string; source: string }
  | { kind: "controls"; correct: number; total: number; loss: number | null; balancedAccuracy: number; parameters: number; source: string }
  | { kind: "unmeasured" };

export interface ObservedPreset {
  id: "wave3-official" | "wave13-practice" | "foster-one-h200" | "baseline-8b";
  backbone: BackboneId;
  adaptation: AdaptationId;
  veto: VetoLayerId;
  era: "official" | "practice" | "controls";
  label: Record<Locale, string>;
}

export const OBSERVED_PRESETS: readonly ObservedPreset[] = [
  {
    id: "wave3-official",
    backbone: "dual-sovereign",
    adaptation: "r01-r28",
    veto: "wave3-calibrated",
    era: "official",
    label: {
      en: "Official Ranked · Wave 3 (#59392959 · 0.85627 / 0.81619)",
      es: "Oficial clasificado · Ola 3 (#59392959 · 0.85627 / 0.81619)",
      de: "Offiziell gewertet · Welle 3 (#59392959 · 0.85627 / 0.81619)",
      fr: "Officiel classé · Vague 3 (#59392959 · 0.85627 / 0.81619)",
      it: "Ufficiale classificato · Ondata 3 (#59392959 · 0.85627 / 0.81619)",
    },
  },
  {
    id: "wave13-practice",
    backbone: "apertus-8b",
    adaptation: "h200-xielu-lora",
    veto: "wave3-calibrated",
    era: "practice",
    label: {
      en: "Post-Deadline Practice · Wave 13 Master (#59400031 · 0.99900 / 0.99676)",
      es: "Práctica tras el cierre · Wave 13 Master (#59400031 · 0.99900 / 0.99676)",
      de: "Übung nach Fristablauf · Wave 13 Master (#59400031 · 0.99900 / 0.99676)",
      fr: "Essai hors délai · Wave 13 Master (#59400031 · 0.99900 / 0.99676)",
      it: "Prova fuori termine · Wave 13 Master (#59400031 · 0.99900 / 0.99676)",
    },
  },
  {
    id: "foster-one-h200",
    backbone: "apertus-8b",
    adaptation: "foster-one",
    veto: "unchecked",
    era: "controls",
    label: {
      en: "Controlled Study · Foster-One H200 BF16 (11/16)",
      es: "Estudio controlado · Foster-One H200 BF16 (11/16)",
      de: "Kontrollstudie · Foster-One H200 BF16 (11/16)",
      fr: "Étude contrôlée · Foster-One H200 BF16 (11/16)",
      it: "Studio controllato · Foster-One H200 BF16 (11/16)",
    },
  },
  {
    id: "baseline-8b",
    backbone: "apertus-8b",
    adaptation: "zero-shot",
    veto: "unchecked",
    era: "official",
    label: {
      en: "Official Baseline · Apertus 8B (#59378143 · 0.32604 / 0.32226)",
      es: "Base oficial · Apertus 8B (#59378143 · 0.32604 / 0.32226)",
      de: "Offizielle Basis · Apertus 8B (#59378143 · 0.32604 / 0.32226)",
      fr: "Base officielle · Apertus 8B (#59378143 · 0.32604 / 0.32226)",
      it: "Base ufficiale · Apertus 8B (#59378143 · 0.32604 / 0.32226)",
    },
  },
];

export interface ParadigmCard {
  id: "SFT" | "DPO" | "KTO" | "ORPO" | "GRPO";
  name: string;
  verdict: Record<Locale, string>;
  rationale: Record<Locale, string>;
}

export interface TrajectoryRow {
  id: string;
  submissionId: string;
  stage: string;
  era: "official" | "late-ablation";
  method: Record<Locale, string>;
  publicScore: number;
  privateScore: number | null;
  deltaPublic: string;
}

export interface BenchmarkRow {
  id: string;
  model: string;
  precision: string;
  correct: number;
  total: number;
  bceOrNote: string;
  tier: "sovereign" | "negative" | "hosted";
}

export interface InfraLayer {
  code: string;
  layer: number;
  title: Record<Locale, string>;
  stack: string;
  summary: Record<Locale, string>;
  artifact: string;
}

export const PARADIGM_CARDS: ParadigmCard[] = [
  {
    id: "SFT",
    name: "SFT · Supervised fine-tuning",
    verdict: {
      en: "Measured decision head",
      es: "Cabezal de decisión evaluado",
      de: "Gemessener Entscheidungskopf",
      fr: "Tête de décision évaluée",
      it: "Testa decisionale valutata",
    },
    rationale: {
      en: "The BF16 run trained a 4,097-parameter decision head on 32 synthetic examples. On 16 held-out controls it answered 11 correctly, compared with 10 for the frozen base.",
      es: "La prueba BF16 entrenó un cabezal de 4.097 parámetros con 32 ejemplos sintéticos. Acertó en 11 de los 16 controles reservados, frente a 10 del modelo base congelado.",
      de: "Der BF16-Lauf trainierte einen Entscheidungskopf mit 4.097 Parametern an 32 synthetischen Beispielen. Er löste 11 von 16 zurückgehaltenen Kontrollfällen richtig, das eingefrorene Basismodell 10.",
      fr: "L’essai BF16 a entraîné une tête de décision de 4 097 paramètres sur 32 exemples synthétiques. Elle a réussi 11 des 16 contrôles réservés, contre 10 pour le modèle de base gelé.",
      it: "La prova BF16 ha addestrato una testa decisionale di 4.097 parametri su 32 esempi sintetici. Ha risposto correttamente a 11 dei 16 controlli riservati, contro 10 del modello di base congelato.",
    },
  },
  {
    id: "DPO",
    name: "DPO · Direct Preference Optimization",
    verdict: {
      en: "No recorded evaluation",
      es: "Sin evaluación registrada",
      de: "Keine dokumentierte Auswertung",
      fr: "Aucune évaluation consignée",
      it: "Nessuna valutazione registrata",
    },
    rationale: {
      en: "DPO learns from pairs of preferred and rejected responses. The invoice study recorded no paired comparison of DPO against supervised training.",
      es: "DPO aprende de pares de respuestas preferidas y rechazadas. El estudio de facturas no registró una comparación emparejada con el entrenamiento supervisado.",
      de: "DPO lernt aus bevorzugten und abgelehnten Antwortpaaren. Die Rechnungsstudie verzeichnet keinen gepaarten Vergleich mit überwachtem Training.",
      fr: "DPO apprend à partir de paires de réponses préférées et rejetées. L’étude des factures ne comporte aucune comparaison appariée avec l’entraînement supervisé.",
      it: "DPO apprende da coppie di risposte preferite e scartate. Lo studio sulle fatture non documenta un confronto appaiato con l’addestramento supervisionato.",
    },
  },
  {
    id: "KTO",
    name: "KTO · Kahneman-Tversky Optimization",
    verdict: {
      en: "No recorded evaluation",
      es: "Sin evaluación registrada",
      de: "Keine dokumentierte Auswertung",
      fr: "Aucune évaluation consignée",
      it: "Nessuna valutazione registrata",
    },
    rationale: {
      en: "KTO uses individual examples labeled desirable or undesirable. Its effect on erroneous holds was not measured in these controls.",
      es: "KTO utiliza ejemplos individuales marcados como deseables o indeseables. Estos controles no midieron su efecto sobre las retenciones erróneas.",
      de: "KTO nutzt einzelne als erwünscht oder unerwünscht markierte Beispiele. Diese Kontrollen untersuchten keine Auswirkungen auf fälschlich gesperrte Zahlungen.",
      fr: "KTO utilise des exemples individuels jugés souhaitables ou indésirables. Ces contrôles n’ont pas mesuré son effet sur les blocages erronés.",
      it: "KTO usa singoli esempi etichettati come desiderabili o indesiderabili. Questi controlli non ne hanno misurato l’effetto sui blocchi errati.",
    },
  },
  {
    id: "ORPO",
    name: "ORPO · Odds Ratio Preference Optimization",
    verdict: {
      en: "No recorded evaluation",
      es: "Sin evaluación registrada",
      de: "Keine dokumentierte Auswertung",
      fr: "Aucune évaluation consignée",
      it: "Nessuna valutazione registrata",
    },
    rationale: {
      en: "ORPO combines supervised training with a preference objective. The study provides no measured result for copying invoice fields with ORPO.",
      es: "ORPO combina el entrenamiento supervisado con un objetivo de preferencias. El estudio no aporta mediciones de la copia de campos de factura con ORPO.",
      de: "ORPO kombiniert überwachtes Training mit einem Präferenzziel. Die Studie liefert keine Messung zur Übernahme von Rechnungsfeldern mit ORPO.",
      fr: "ORPO combine entraînement supervisé et objectif de préférence. L’étude ne donne aucune mesure de copie des champs de facture avec ORPO.",
      it: "ORPO combina l’addestramento supervisionato con un obiettivo di preferenza. Lo studio non misura la trascrizione dei campi delle fatture con ORPO.",
    },
  },
  {
    id: "GRPO",
    name: "GRPO · Group Relative Policy Optimization",
    verdict: {
      en: "No recorded evaluation",
      es: "Sin evaluación registrada",
      de: "Keine dokumentierte Auswertung",
      fr: "Aucune évaluation consignée",
      it: "Nessuna valutazione registrata",
    },
    rationale: {
      en: "GRPO compares rewards across groups of generated answers. The project records no GRPO trial against its deterministic checks.",
      es: "GRPO compara las recompensas de grupos de respuestas generadas. El proyecto no documenta una prueba de GRPO frente a los controles deterministas.",
      de: "GRPO vergleicht Belohnungen innerhalb von Gruppen erzeugter Antworten. Das Projekt dokumentiert keinen GRPO-Versuch im Vergleich zu den regelbasierten Prüfungen.",
      fr: "GRPO compare les récompenses au sein de groupes de réponses générées. Le projet ne documente aucun essai de GRPO face aux contrôles déterministes.",
      it: "GRPO confronta le ricompense all’interno di gruppi di risposte generate. Il progetto non documenta prove di GRPO rispetto ai controlli deterministici.",
    },
  },
];

type TrajectoryLabel = Pick<TrajectoryRow, "id" | "stage" | "method">;

const onTimeStages: Record<string, TrajectoryLabel> = {
  original8: {
    id: "baseline-a", stage: "Baseline A",
    method: { en: "Original Apertus 8B", es: "Apertus 8B original", de: "Ursprüngliches Apertus 8B", fr: "Apertus 8B initial", it: "Apertus 8B originale" },
  },
  focused8: {
    id: "baseline-b", stage: "Baseline B",
    method: { en: "Apertus 8B printed-field extraction", es: "Extracción de campos impresos con Apertus 8B", de: "Gedruckte Felder mit Apertus 8B", fr: "Extraction des champs imprimés avec Apertus 8B", it: "Estrazione dei campi stampati con Apertus 8B" },
  },
  wave1: {
    id: "wave-1", stage: "Wave 1",
    method: { en: "Foster reports hybrid OCR and registry checks", es: "Foster describe OCR híbrido y controles de registros", de: "Foster nennt hybride Texterkennung und Registerprüfungen", fr: "Foster décrit un OCR hybride et des contrôles de registres", it: "Foster riferisce OCR ibrido e verifiche dei registri" },
  },
  wave2: {
    id: "wave-2", stage: "Wave 2",
    method: { en: "Foster reports revised UID and Swiss VAT checks", es: "Foster describe ajustes en los controles del UID y del IVA suizo", de: "Foster nennt überarbeitete UID- und Schweizer MWST-Prüfungen", fr: "Foster décrit des contrôles révisés de l’IDE et de la TVA suisse", it: "Foster riferisce modifiche alle verifiche dell’IDI e dell’IVA svizzera" },
  },
  wave3: {
    id: "wave-3", stage: "Wave 3",
    method: { en: "Foster reports invoice-number recovery and 14 payment checks", es: "Foster describe la recuperación de números de factura y 14 controles de pago", de: "Foster nennt die Rekonstruktion von Rechnungsnummern und 14 Zahlungsprüfungen", fr: "Foster décrit la récupération des numéros de facture et 14 contrôles de paiement", it: "Foster riferisce il recupero dei numeri di fattura e 14 controlli di pagamento" },
  },
};

const reportedPracticeAdapter = {
  en: "H200 BF16 LoRA adapter reported by Foster", es: "Adaptador LoRA BF16 en H200 según Foster",
  de: "H200-BF16-LoRA-Adapter laut Foster", fr: "Adaptateur LoRA BF16 sur H200 déclaré par Foster", it: "Adattatore LoRA BF16 su H200 dichiarato da Foster",
};
const reportedLoraV2Adapter = {
  en: "4-epoch H200 BF16 reader_lora_v2 + calibrated checks reported by Foster", es: "reader_lora_v2 BF16 de 4 épocas en H200 + controles calibrados según Foster",
  de: "4-Epochen-H200-BF16-reader_lora_v2 + kalibrierte Prüfungen laut Foster", fr: "reader_lora_v2 BF16 4 époques sur H200 + contrôles calibrés selon Foster", it: "reader_lora_v2 BF16 a 4 epoche su H200 + controlli calibrati secondo Foster",
};
const wave13MasterMethod = {
  en: "Wave 13 Master · 350-DPI SubBanner/SpacedIBAN/Umlaut + 4-epoch H200 BF16 LoRA v2 + 14 checks (team-reported 200/200 cls)",
  es: "Wave 13 Master · OCR 350 DPI SubBanner/SpacedIBAN/Umlaut + LoRA v2 BF16 H200 + 14 controles (200/200 según el equipo)",
  de: "Wave 13 Master · 350-DPI-OCR SubBanner/SpacedIBAN/Umlaut + H200-BF16-LoRA-v2 + 14 Prüfungen (200/200 laut Team)",
  fr: "Wave 13 Master · OCR 350 DPI SubBanner/SpacedIBAN/Umlaut + LoRA v2 BF16 H200 + 14 contrôles (200/200 selon l’équipe)",
  it: "Wave 13 Master · OCR 350 DPI SubBanner/SpacedIBAN/Umlaut + LoRA v2 BF16 H200 + 14 controlli (200/200 secondo il team)",
};
const reportedAdapterWaves = new Set(["Wave 5A", "Wave 5B", "Wave 6", "Wave 7", "Wave 8A", "Wave 8B"]);
const reportedLoraV2Waves = new Set(["Wave 9", "Wave 10A", "Wave 10B", "Wave 11", "Wave 12"]);

const unspecifiedMethod = {
  en: "Method details unavailable", es: "Método sin detallar", de: "Methode nicht näher angegeben",
  fr: "Méthode non précisée", it: "Metodo non specificato",
};

function recordedScores(entry: { ref: number; public_score: string; private_score: string }, previousPublic?: string) {
  const publicScore = Number(entry.public_score);
  const delta = previousPublic === undefined ? null : publicScore - Number(previousPublic);
  return {
    submissionId: String(entry.ref),
    publicScore,
    privateScore: Number(entry.private_score),
    deltaPublic: delta === null ? "—" : (delta > 0 ? "+" : "") + delta.toFixed(5),
  };
}

export const KAGGLE_TRAJECTORY: TrajectoryRow[] = [
  ...waveEvidence.on_time.map((entry, index, rows): TrajectoryRow => ({
    ...(onTimeStages[entry.method] ?? { id: `submission-${entry.ref}`, stage: `#${entry.ref}`, method: unspecifiedMethod }),
    ...recordedScores(entry, rows[index - 1]?.public_score),
    era: "official",
  })),
  ...waveEvidence.practice.map((entry, index, rows): TrajectoryRow => ({
    id: `practice-${entry.ref}`,
    stage: entry.label,
    era: "late-ablation",
    method: entry.label === "Wave 13 Master"
      ? wave13MasterMethod
      : reportedLoraV2Waves.has(entry.label)
        ? reportedLoraV2Adapter
        : reportedAdapterWaves.has(entry.label)
          ? reportedPracticeAdapter
          : unspecifiedMethod,
    ...recordedScores(entry, rows[index - 1]?.public_score),
  })),
];

export const DECISION_BENCHMARK: BenchmarkRow[] = [
  {
    id: "apertus-8b",
    model: "Apertus v1.5 8B Base",
    precision: "BF16 Native (H200)",
    correct: 10,
    total: 16,
    bceOrNote: "62.5% · BCE 10.37",
    tier: "sovereign",
  },
  {
    id: "foster-one",
    model: "Foster-One Residual Head (4,097p)",
    precision: "BF16 Rank-1 (H200)",
    correct: 11,
    total: 16,
    bceOrNote: "68.75% · BCE 3.68",
    tier: "sovereign",
  },
  {
    id: "t4-nf4",
    model: "Apertus 8B NF4 · Foster-One (4,097p)",
    precision: "NF4 · T4",
    correct: 8,
    total: 16,
    bceOrNote: "Foster-One 8/16 · Apertus NF4 9/16",
    tier: "negative",
  },
  {
    id: "gemini-carbon",
    model: "Gemini 4 Carbon (Hosted Reference)",
    precision: "HTTPS API",
    correct: 16,
    total: 16,
    bceOrNote: "100.0% · 3.22s median · 8/8 pairs",
    tier: "hosted",
  },
  {
    id: "gemini-dec1",
    model: "Gemini Decision 1 (Hosted Reference)",
    precision: "HTTPS API",
    correct: 16,
    total: 16,
    bceOrNote: "100.0% · 0.25s median · Brier 0.0021",
    tier: "hosted",
  },
];

export const INFRASTRUCTURE_LAYERS: InfraLayer[] = [
  {
    code: "L1",
    layer: 1,
    stack: "NVIDIA H200 · BF16 / NVIDIA T4 · NF4",
    artifact: "/evidence/decision-controls/native.json",
    title: {
      en: "Decision benchmark hardware",
      es: "Hardware del estudio de decisiones",
      de: "Hardware des Entscheidungsbenchmarks",
      fr: "Matériel des essais de décision",
      it: "Hardware delle prove decisionali",
    },
    summary: {
      en: "The H200 run used BF16. A separate T4 run used a frozen NF4 model. Each run compared its decision head against its own base model.",
      es: "La prueba con H200 usó BF16. Otra prueba con T4 usó un modelo NF4 congelado. Cada prueba comparó su cabezal de decisión con su propio modelo base.",
      de: "Der H200-Lauf verwendete BF16, ein separater T4-Lauf ein eingefrorenes NF4-Modell. Jeder Lauf verglich seinen Entscheidungskopf mit dem eigenen Basismodell.",
      fr: "L’essai sur H200 utilisait BF16. Un autre essai sur T4 utilisait un modèle NF4 gelé. Chaque essai comparait la tête de décision à son propre modèle de base.",
      it: "La prova su H200 ha usato BF16. Una prova separata su T4 ha usato un modello NF4 congelato. Ogni prova ha confrontato la testa decisionale con il proprio modello di base.",
    },
  },
  {
    code: "L2",
    layer: 2,
    stack: "Apertus v1.5 8B / 70B",
    artifact: "/evidence/kaggle/wave-provenance.json",
    title: {
      en: "Sovereign Foundation Models",
      es: "Modelos fundacionales soberanos",
      de: "Souveräne Basismodelle",
      fr: "Modèles fondationnels souverains",
      it: "Modelli fondazionali sovrani",
    },
    summary: {
      en: "Foster describes an 8B model with conditional 70B review. The competition records identify the submissions and their scores. They do not identify the model used for each invoice.",
      es: "Foster describe un modelo 8B con revisión condicional de 70B. El concurso registra los envíos y sus puntuaciones. No identifica el modelo empleado en cada factura.",
      de: "Foster beschreibt ein 8B-Modell mit bedarfsweiser 70B-Prüfung. Die Wettbewerbsdaten nennen Einreichungen und Punkte, aber kein Modell für einzelne Rechnungen.",
      fr: "Foster décrit un modèle 8B avec un recours conditionnel à un modèle 70B. Le concours consigne les soumissions et leurs scores. Il n’identifie pas le modèle utilisé pour chaque facture.",
      it: "Foster descrive un modello 8B con revisione condizionale tramite 70B. Il concorso registra invii e punteggi. Non identifica il modello usato per ciascuna fattura.",
    },
  },
  {
    code: "L3",
    layer: 3,
    stack: "PDF / PNG · SHA-256",
    artifact: "/workspace#provenance",
    title: {
      en: "Hybrid Document Perception",
      es: "Percepción documental híbrida",
      de: "Hybride Dokumentwahrnehmung",
      fr: "Perception documentaire hybride",
      it: "Percezione documentale ibrida",
    },
    summary: {
      en: "The provenance walkthrough uses four fictional invoices with predefined field locations. The separate invoice explorer lets reviewers import a file and its source-region map.",
      es: "El recorrido de procedencia utiliza cuatro facturas ficticias con campos ya ubicados. El explorador de facturas permite importar un archivo y el mapa de sus regiones.",
      de: "Die Herkunftsansicht zeigt vier fiktive Rechnungen mit vorgegebenen Feldpositionen. Im separaten Rechnungsexplorer können Prüfer eine Datei und ihre Feldkoordinaten importieren.",
      fr: "Le parcours de provenance utilise quatre factures fictives dont les champs sont déjà localisés. L’explorateur de factures permet d’importer un fichier et la carte de ses zones sources.",
      it: "Il percorso di provenienza usa quattro fatture fittizie con posizioni dei campi predefinite. L’esploratore di fatture consente di importare un file e la mappa delle sue aree.",
    },
  },
  {
    code: "L4",
    layer: 4,
    stack: "Wave 3 · INV- · 14",
    artifact: "/evidence/kaggle/wave-provenance.json",
    title: {
      en: "Deterministic field and ledger checks",
      es: "Controles deterministas de campos y registros",
      de: "Regelbasierte Feld- und Registerprüfungen",
      fr: "Contrôles déterministes des champs et du registre",
      it: "Controlli deterministici dei campi e del registro",
    },
    summary: {
      en: "For Wave 3, Foster reports filling 73 missing invoice numbers from headers and applying 14 calibrated checks. The records give neither the number filled correctly nor the score gain attributable to those changes.",
      es: "Para la ola 3, Foster declara haber rellenado 73 números de factura ausentes a partir de los encabezados y aplicado 14 controles calibrados. El registro no desglosa los aciertos de esas correcciones ni su aportación a la puntuación.",
      de: "Für Welle 3 meldet Foster 73 aus Kopfzeilen ergänzte Rechnungsnummern und 14 kalibrierte Prüfungen. Wie viele Ergänzungen stimmten und welchen Punktebeitrag sie leisteten, ist nicht erfasst.",
      fr: "Pour la vague 3, Foster indique avoir renseigné 73 numéros de facture manquants à partir des en-têtes et appliqué 14 contrôles calibrés. Le relevé ne précise ni le nombre de corrections exactes ni leur apport au score.",
      it: "Per l’ondata 3, Foster dichiara di aver compilato 73 numeri di fattura mancanti dalle intestazioni e applicato 14 controlli calibrati. Il registro non indica quante correzioni fossero esatte né il loro contributo al punteggio.",
    },
  },
  {
    code: "L5",
    layer: 5,
    stack: "400 → 322 + 78 · 112 / 21",
    artifact: "/evidence/organizer-preparation/manifest.json",
    title: {
      en: "Supplier-Disjoint Data Synthesis",
      es: "Partición disjunta por proveedor",
      de: "Lieferantendisjunkte Datenaufbereitung",
      fr: "Partition disjointe par fournisseur",
      it: "Partizione disgiunta per fornitore",
    },
    summary: {
      en: "The preparation manifest records 322 training invoices and 78 validation invoices. It reports zero overlap in normalized printed supplier names, printed UIDs and issuer groups.",
      es: "El manifiesto registra 322 facturas de entrenamiento y 78 de validación. Los nombres impresos normalizados, los UID impresos y los grupos de emisores no se repiten entre ambas particiones.",
      de: "Das Manifest nennt 322 Trainings- und 78 Validierungsrechnungen. Es verzeichnet keine Überschneidung bei normalisierten gedruckten Lieferantennamen, gedruckten UIDs und Ausstellergruppen.",
      fr: "Le manifeste recense 322 factures d’entraînement et 78 de validation. Il indique zéro chevauchement des noms imprimés normalisés, des identifiants imprimés et des groupes d’émetteurs.",
      it: "Il manifesto registra 322 fatture di addestramento e 78 di validazione. Nomi stampati normalizzati, identificativi stampati e gruppi di emittenti non si sovrappongono tra i due insiemi.",
    },
  },
  {
    code: "L6",
    layer: 6,
    stack: "CSV + JSON · SHA-256",
    artifact: "/workspace#explorer",
    title: {
      en: "Invoice review and audit history",
      es: "Revisión de facturas e historial",
      de: "Rechnungsprüfung und Prüfverlauf",
      fr: "Révision des factures et historique",
      it: "Revisione delle fatture e cronologia",
    },
    summary: {
      en: "Reviewers can import their own CSV and supporting files, record a decision and export their review history. Restoring a version 2 history checks the fingerprint of the original CSV.",
      es: "El revisor puede importar su propio CSV y documentos, registrar una decisión y exportar el historial. Al restaurar la versión 2 se comprueba la huella del CSV original.",
      de: "Prüfer können eine eigene CSV und Belege importieren, eine Entscheidung festhalten und den Verlauf exportieren. Beim Wiederherstellen der Version 2 wird der Fingerabdruck der ursprünglichen CSV geprüft.",
      fr: "Les réviseurs peuvent importer leur CSV et leurs pièces, enregistrer une décision et exporter l’historique. La restauration d’un historique de version 2 vérifie l’empreinte du CSV d’origine.",
      it: "I revisori possono importare un proprio CSV con i documenti, registrare una decisione ed esportare la cronologia. Il ripristino di una cronologia di versione 2 verifica l’impronta del CSV originale.",
    },
  },
  {
    code: "L7",
    layer: 7,
    stack: "Apertus · Foster Companion",
    artifact: "/chat",
    title: {
      en: "Assistant and human review",
      es: "Asistente y revisión humana",
      de: "Assistent und menschliche Prüfung",
      fr: "Assistant et contrôle humain",
      it: "Assistente e revisione umana",
    },
    summary: {
      en: "The assistant can explain linked project evidence. A human reviewer makes the payment decision.",
      es: "El asistente explica las evidencias enlazadas del proyecto. Una persona decide sobre el pago.",
      de: "Der Assistent kann verknüpfte Projektnachweise erläutern. Ein Mensch trifft die Zahlungsentscheidung.",
      fr: "L’assistant peut expliquer les éléments du projet fournis en lien. La décision de paiement revient à une personne.",
      it: "L’assistente può spiegare i documenti del progetto collegati. La decisione di pagamento spetta a una persona.",
    },
  },
  {
    code: "L8",
    layer: 8,
    stack: "Next.js · React · EN / ES / DE / FR / IT",
    artifact: "/workspace",
    title: {
      en: "Multilingual web workspace",
      es: "Espacio web multilingüe",
      de: "Mehrsprachiger Web-Arbeitsbereich",
      fr: "Espace de travail web multilingue",
      it: "Area di lavoro web multilingue",
    },
    summary: {
      en: "The deployed workspace and pitch offer English, Spanish, German, French and Italian views.",
      es: "El espacio de trabajo y la presentación ofrecen vistas en inglés, español, alemán, francés e italiano.",
      de: "Arbeitsbereich und Präsentation bieten Ansichten auf Englisch, Spanisch, Deutsch, Französisch und Italienisch.",
      fr: "L’espace de travail et la présentation sont disponibles en anglais, espagnol, allemand, français et italien.",
      it: "L’area di lavoro e la presentazione sono disponibili in inglese, spagnolo, tedesco, francese e italiano.",
    },
  },
  {
    code: "L9",
    layer: 9,
    stack: "Azure Container Apps · Sweden Central · Terraform",
    artifact: "/deck/202612051000",
    title: {
      en: "IaC Deployment & Pre-Commit Gate",
      es: "Despliegue Terraform IaC y control de secretos",
      de: "Terraform-IaC-Betrieb & Secret-Gate",
      fr: "Déploiement Terraform IaC & garde secrets",
      it: "Deploy Terraform IaC e filtro segreti",
    },
    summary: {
      en: "The web app serves the pitch and workspace from Azure Sweden Central. Its release record identifies the deployed container image by SHA-256.",
      es: "La aplicación sirve la presentación y el espacio de trabajo desde la región Sweden Central de Azure. El registro de despliegue identifica la imagen del contenedor mediante SHA-256.",
      de: "Die Webanwendung stellt Präsentation und Arbeitsbereich in Azure Sweden Central bereit. Der Bereitstellungsbeleg identifiziert das Containerabbild per SHA-256.",
      fr: "L’application sert la présentation et l’espace de travail depuis la région Azure Sweden Central. Le registre de déploiement identifie l’image du conteneur par SHA-256.",
      it: "L’applicazione serve la presentazione e l’area di lavoro dalla regione Azure Sweden Central. Il registro di distribuzione identifica l’immagine del container tramite SHA-256.",
    },
  },
];

// Each entry names one archived run. Configurations without a matching record have no measured score.
const competitionPresets = new Map<string, string>([
  ["dual-sovereign/r01-r28/wave3-calibrated", "59392959"],
  ["dual-sovereign/r01-r28/wave1-uncalibrated", "59392746"],
  ["apertus-8b/zero-shot/unchecked", "59378143"],
]);

const practicePresets = new Map<string, string>([
  ["apertus-8b/h200-xielu-lora/wave3-calibrated", "59400031"],
]);

export function evaluateFormulaState(backbone: BackboneId, adaptation: AdaptationId, veto: VetoLayerId): ComposerResult {
  if (backbone === "apertus-8b" && veto === "unchecked") {
    if (adaptation === "foster-one") {
      const result = nativeControls.model_scores.foster_one;
      return {
        kind: "controls", correct: result.correct, total: result.n, loss: result.binary_cross_entropy,
        balancedAccuracy: result.balanced_accuracy, parameters: nativeControls.training.adapter_parameters, source: "/evidence/decision-controls/native.json",
      };
    }
    if (adaptation === "t4-nf4-qlora") {
      const result = t4Controls.synthetic_controls.foster_one;
      return {
        kind: "controls", correct: result.correct, total: result.cases, loss: null,
        balancedAccuracy: result.balanced_accuracy, parameters: t4Controls.training.trainable_parameters, source: "/evidence/decision-controls/organizer-t4.json",
      };
    }
  }
  const key = [backbone, adaptation, veto].join("/");
  const source = "/evidence/kaggle/wave-provenance.json";
  const practiceRef = practicePresets.get(key);
  if (practiceRef) {
    const practiceRow = KAGGLE_TRAJECTORY.find(entry => entry.submissionId === practiceRef && entry.era === "late-ablation");
    if (practiceRow) return { kind: "practice", row: practiceRow, source };
  }
  const ref = competitionPresets.get(key);
  const row = KAGGLE_TRAJECTORY.find(entry => entry.submissionId === ref && entry.era === "official");
  if (!row) return { kind: "unmeasured" };
  const board = standings.private_leaderboard;
  if (row.submissionId === String(waveEvidence.ranked_submission_ref)
      && row.publicScore === Number(standings.public_leaderboard.score) && row.privateScore === Number(board.score)) {
    return { kind: "ranked", row, rank: `${board.rank}/${board.ranked_teams}`, source };
  }
  return { kind: "recorded", row, source };
}

export const formulaStudioCopy = {
  en: {
    eyebrow: "MULTIPLICATIVE SCORING · LATENT RESIDUAL & ABLATION LAB",
    title: "Formula & Scientific Analytics Studio",
    subtitle: "The competition score multiplies weighted extraction credit by balanced decision accuracy. Use the controls to look up recorded configurations. Changing a selection does not train or run a model.",
    backboneLabel: "1. Sovereign Backbone",
    adaptationLabel: "2. Adaptation / Training Regime",
    vetoLabel: "3. Verification & Veto Gate",
    publicMetric: "Kaggle Public",
    privateMetric: "Kaggle Private",
    benchMetric: "Control Benchmark",
    paramsMetric: "Parameter Overhead",
    paradigmsTitle: "Training approaches considered by Foster",
    trajTitle: "Foster’s Kaggle submissions",
    trajTableCaption: "Five submissions arrived before the deadline and twelve practice submissions followed. Kaggle provides the scores. Foster describes the methods. Changes are relative to the previous submission in the same period.",
    benchTitle: "Decision checks on 16 synthetic cases and the 400-document supplier split",
    benchTableCaption: "Correct decisions on the same synthetic cases for each listed system",
    colStage: "Stage",
    colSubId: "Submission",
    colMethod: "Method",
    colPublic: "Public",
    colPrivate: "Private",
    colDelta: "Public Δ within period",
    colModel: "System",
    colPrecision: "Precision / Regime",
    colAcc: "Accuracy",
    colDetail: "Control results",
    splitTitle: "Supplier-Disjoint Corpus Partition (400 Organizer PDFs)",
    infraEyebrow: "END-TO-END SOVEREIGN STACK · L1 TO L9",
    infraTitle: "9-Layer Sovereign AI Infrastructure",
    infraSubtitle: "Select a layer to inspect the architecture and its supporting record. Azure hosts the web app in Sweden Central.",
    teamBest: "Foster’s best on-time entry",
    onTime: "On time",
    practice: "Post-deadline practice",
    controls: "Synthetic controls",
    custom: "Custom configuration",
    source: "Source",
    rank: "Final team rank",
    caseCount: "Correct decisions on synthetic controls",
    loss: "Binary cross-entropy",
    unknown: "Unreported",
    diagram: "Selected configuration and score components",
    controlParams: "Trainable parameters",
    extraction: "Weighted extraction credit",
    decision: "Balanced decision accuracy",
    staticControls: "Recorded configurations",
    recordedPreset: "Kaggle scored this submission. Foster describes the method. The available Kaggle record reports the combined score only.",
    practicePresetBadge: "Post-deadline practice · Wave 13 Master",
    practicePresetNote: "Accepted after the 13:30:00Z deadline (unranked practice). Kaggle recorded 0.99900 public and 0.99676 private; Foster reports 4-epoch H200 BF16 reader_lora_v2, 350-DPI OCR normalization, 14 calibrated checks, and 200/200 disposition accuracy.",
    customPreset: "This combination has no recorded evaluation.",
    controlPreset: "This separate evaluation used 16 synthetic decision cases.",
    nf4Preset: "The T4 evaluation compared the NF4 model and its decision head on the same synthetic cases.",
    timeStatus: "Submission period",
    methodLabels: {
      "zero-shot": "Base model · zero-shot",
      "r01-r28": "Printed-field repairs",
      "foster-one": "Foster-One residual decision head",
      "h200-xielu-lora": "H200 LoRA · team-reported method",
      "t4-nf4-qlora": "T4 NF4 · rank-one decision control",
      "unchecked": "Model output only",
      "wave1-uncalibrated": "Wave 1 checks",
      "wave3-calibrated": "Wave 3 calibrated checks",
    },
  },
  es: {
    eyebrow: "PUNTUACIÓN MULTIPLICATIVA · LABORATORIO LATENTE Y ABLACIONES",
    title: "Estudio de Fórmulas y Analítica Científica",
    subtitle: "La puntuación del concurso multiplica el crédito ponderado de extracción por la exactitud equilibrada de las decisiones. Los controles permiten consultar configuraciones registradas. Cambiar la selección no entrena ni ejecuta un modelo.",
    backboneLabel: "1. Modelo Base Soberano",
    adaptationLabel: "2. Paradigma de Adaptación",
    vetoLabel: "3. Capa de Verificación y Veto",
    publicMetric: "Kaggle Público",
    privateMetric: "Kaggle Privado",
    benchMetric: "Benchmark Control",
    paramsMetric: "Parámetros Entrenables",
    paradigmsTitle: "Métodos de entrenamiento que consideró Foster",
    trajTitle: "Envíos de Foster a Kaggle",
    trajTableCaption: "Cinco envíos llegaron antes del cierre y después se presentaron doce de práctica. Kaggle proporciona las puntuaciones. Foster describe los métodos. Las diferencias se calculan respecto al envío anterior del mismo periodo.",
    benchTitle: "Pruebas de decisión en 16 casos sintéticos y división de los 400 documentos por proveedor",
    benchTableCaption: "Decisiones correctas de cada sistema sobre los mismos casos sintéticos",
    colStage: "Etapa",
    colSubId: "Envío",
    colMethod: "Método",
    colPublic: "Público",
    colPrivate: "Privado",
    colDelta: "Δ pública del periodo",
    colModel: "Sistema",
    colPrecision: "Precisión / Régimen",
    colAcc: "Aciertos",
    colDetail: "Resultados de control",
    splitTitle: "Partición Disjunta por Proveedor (400 PDF del organizador)",
    infraEyebrow: "ARQUITECTURA SOBERANA INTEGRAL · L1 A L9",
    infraTitle: "Infraestructura IA Soberana de 9 Capas",
    infraSubtitle: "Selecciona una capa para ver la arquitectura y la documentación correspondiente. Azure aloja la aplicación web en la región Sweden Central.",
    teamBest: "Mejor envío de Foster dentro de plazo",
    onTime: "Dentro de plazo",
    practice: "Práctica posterior al cierre",
    controls: "Controles sintéticos",
    custom: "Configuración personalizada",
    source: "Fuente",
    rank: "Puesto final del equipo",
    caseCount: "Decisiones correctas en controles sintéticos",
    loss: "Entropía cruzada binaria",
    unknown: "Sin datos publicados",
    diagram: "Configuración seleccionada y componentes de la puntuación",
    controlParams: "Parámetros entrenables",
    extraction: "Crédito ponderado de extracción",
    decision: "Exactitud equilibrada de las decisiones",
    staticControls: "Configuraciones registradas",
    recordedPreset: "Kaggle puntuó este envío. Foster describe el método. El registro de Kaggle disponible solo publica la puntuación combinada.",
    practicePresetBadge: "Práctica tras el cierre · Wave 13 Master",
    practicePresetNote: "Aceptado después del cierre de las 13:30:00Z (práctica fuera de clasificación). Kaggle registró 0.99900 público y 0.99676 privado; Foster declara reader_lora_v2 BF16 de 4 épocas en H200, OCR a 350 DPI, 14 controles calibrados y exactitud 200/200 en decisiones.",
    customPreset: "No se ha registrado una evaluación de esta combinación.",
    controlPreset: "Esta evaluación independiente utilizó 16 casos sintéticos de decisión.",
    nf4Preset: "La evaluación en T4 comparó el modelo NF4 y su cabezal de decisión con los mismos casos sintéticos.",
    timeStatus: "Periodo del envío",
    methodLabels: {
      "zero-shot": "Modelo base · sin ejemplos",
      "r01-r28": "Correcciones de campos impresos",
      "foster-one": "Cabezal de decisión residual de Foster-One",
      "h200-xielu-lora": "LoRA en H200 · según el equipo",
      "t4-nf4-qlora": "T4 NF4 · control de decisión de rango uno",
      "unchecked": "Solo salida del modelo",
      "wave1-uncalibrated": "Controles de la ola 1",
      "wave3-calibrated": "Controles calibrados de la ola 3",
    },
  },
  de: {
    eyebrow: "MULTIPLIKATIVER SCORER · LATENT-RESIDUAL- & ABLATIONSLABOR",
    title: "Formel- & Wissenschaftliches Analyse-Studio",
    subtitle: "Der Wettbewerbswert ist das Produkt aus gewichteter Punktzahl für die Extraktion und balancierter Genauigkeit der Entscheidungen. Über die Auswahl lassen sich dokumentierte Konfigurationen einsehen. Eine Änderung startet weder Training noch Inferenz.",
    backboneLabel: "1. Souveränes Basismodell",
    adaptationLabel: "2. Adaptions- & Trainingsparadigma",
    vetoLabel: "3. Verifikations- & Veto-Schicht",
    publicMetric: "Kaggle Public",
    privateMetric: "Kaggle Private",
    benchMetric: "Kontroll-Benchmark",
    paramsMetric: "Trainierbare Parameter",
    paradigmsTitle: "Von Foster erwogene Trainingsverfahren",
    trajTitle: "Fosters Kaggle-Einreichungen",
    trajTableCaption: "Fünf Einreichungen gingen fristgerecht ein, zwölf weitere folgten zu Übungszwecken. Kaggle liefert die Punktzahlen. Foster beschreibt die Verfahren. Die Differenz bezieht sich auf die vorherige Einreichung desselben Zeitraums.",
    benchTitle: "Entscheidungsprüfung an 16 synthetischen Fällen und Aufteilung der 400 Dokumente nach Lieferanten",
    benchTableCaption: "Richtige Entscheidungen je System in denselben synthetischen Fällen",
    colStage: "Stufe",
    colSubId: "ID",
    colMethod: "Methode",
    colPublic: "Public",
    colPrivate: "Private",
    colDelta: "Öffentliche Differenz im Zeitraum",
    colModel: "System",
    colPrecision: "Präzision / Regime",
    colAcc: "Treffer",
    colDetail: "Kontrollergebnisse",
    splitTitle: "Lieferantendisjunkte Korpusaufteilung (400 Veranstalter-PDFs)",
    infraEyebrow: "SOUVERÄNER GESAMT-STACK · L1 BIS L9",
    infraTitle: "9-Schichten-Infrastruktur für Souveräne KI",
    infraSubtitle: "Wählen Sie eine Ebene aus, um die Architektur und die zugehörigen Belege einzusehen. Azure hostet die Webanwendung in der Region Sweden Central.",
    teamBest: "Fosters beste fristgerechte Einreichung",
    onTime: "Fristgerecht",
    practice: "Übung nach Fristablauf",
    controls: "Synthetische Kontrollfälle",
    custom: "Eigene Konfiguration",
    source: "Quelle",
    rank: "Schlussrang des Teams",
    caseCount: "Richtige Entscheidungen in synthetischen Kontrollfällen",
    loss: "Binäre Kreuzentropie",
    unknown: "Keine Angabe",
    diagram: "Gewählte Konfiguration und Bestandteile der Wertung",
    controlParams: "Trainierbare Parameter",
    extraction: "Gewichtete Punktzahl für die Extraktion",
    decision: "Balancierte Entscheidungsgenauigkeit",
    staticControls: "Dokumentierte Konfigurationen",
    recordedPreset: "Kaggle bewertete diese Einreichung. Foster beschreibt das Verfahren. Der vorliegende Kaggle-Eintrag enthält nur die Gesamtpunktzahl.",
    practicePresetBadge: "Übung nach Fristablauf · Wave 13 Master",
    practicePresetNote: "Nach Fristablauf um 13:30:00Z angenommen (ungewertete Übung). Kaggle verzeichnete 0.99900 öffentlich und 0.99676 privat; Foster meldet 4-Epochen-BF16-reader_lora_v2 auf H200, 350-DPI-OCR, 14 kalibrierte Prüfungen und 200/200 Entscheidungsgenauigkeit.",
    customPreset: "Für diese Kombination liegt keine Auswertung vor.",
    controlPreset: "Diese separate Auswertung umfasste 16 synthetische Entscheidungsfälle.",
    nf4Preset: "Die T4-Auswertung verglich das NF4-Modell und seinen Entscheidungskopf anhand derselben synthetischen Fälle.",
    timeStatus: "Einreichungszeitraum",
    methodLabels: {
      "zero-shot": "Basismodell · Zero-Shot",
      "r01-r28": "Korrektur gedruckter Felder",
      "foster-one": "Foster-One · residualer Entscheidungskopf",
      "h200-xielu-lora": "LoRA auf H200 · Teamangabe",
      "t4-nf4-qlora": "T4 NF4 · Rang-eins-Entscheidungskontrolle",
      "unchecked": "Nur Modellausgabe",
      "wave1-uncalibrated": "Prüfungen der Welle 1",
      "wave3-calibrated": "Kalibrierte Prüfungen der Welle 3",
    },
  },
  fr: {
    eyebrow: "SCORE MULTIPLICATIF · LABORATOIRE RÉSIDUEL LATENT & ABLATIONS",
    title: "Studio Formules & Analytique Scientifique",
    subtitle: "Le score du concours multiplie les points pondérés d’extraction par l’exactitude équilibrée des décisions. Les contrôles permettent de consulter des configurations documentées. Changer la sélection ne lance ni entraînement ni inférence.",
    backboneLabel: "1. Modèle Souverain",
    adaptationLabel: "2. Paradigme d’Adaptation",
    vetoLabel: "3. Couche de Vérification & Véto",
    publicMetric: "Kaggle Public",
    privateMetric: "Kaggle Privé",
    benchMetric: "Benchmark Contrôle",
    paramsMetric: "Paramètres Entraînables",
    paradigmsTitle: "Méthodes d’entraînement envisagées par Foster",
    trajTitle: "Soumissions de Foster sur Kaggle",
    trajTableCaption: "Cinq soumissions sont arrivées avant la clôture, puis douze autres ont été déposées à titre d’essai. Kaggle fournit les scores. Foster décrit les méthodes. L’écart est calculé par rapport à la soumission précédente de la même période.",
    benchTitle: "Décisions sur 16 cas synthétiques et répartition des 400 documents par fournisseur",
    benchTableCaption: "Décisions correctes de chaque système sur les mêmes cas synthétiques",
    colStage: "Étape",
    colSubId: "Soumission",
    colMethod: "Méthode",
    colPublic: "Public",
    colPrivate: "Privé",
    colDelta: "Écart public dans la période",
    colModel: "Système",
    colPrecision: "Précision / Régime",
    colAcc: "Score",
    colDetail: "Résultats des contrôles",
    splitTitle: "Partition Disjointe par Fournisseur (400 PDF organisateur)",
    infraEyebrow: "PILE SOUVERAINE DE BOUT EN BOUT · L1 À L9",
    infraTitle: "Infrastructure IA Souveraine en 9 Couches",
    infraSubtitle: "Sélectionnez une couche pour consulter l’architecture et sa documentation. Azure héberge l’application web dans la région Sweden Central.",
    teamBest: "Meilleure soumission de Foster dans les délais",
    onTime: "Dans les délais",
    practice: "Essai après la clôture",
    controls: "Contrôles synthétiques",
    custom: "Configuration personnalisée",
    source: "Source",
    rank: "Classement final de l’équipe",
    caseCount: "Décisions correctes sur les contrôles synthétiques",
    loss: "Entropie croisée binaire",
    unknown: "Non communiqué",
    diagram: "Configuration sélectionnée et composantes du score",
    controlParams: "Paramètres entraînables",
    extraction: "Points pondérés d’extraction",
    decision: "Exactitude équilibrée des décisions",
    staticControls: "Configurations documentées",
    recordedPreset: "Kaggle a évalué cette soumission. Foster décrit la méthode. Le relevé Kaggle disponible donne uniquement le score combiné.",
    practicePresetBadge: "Essai après la clôture · Wave 13 Master",
    practicePresetNote: "Reçue après la clôture de 13:30:00Z (essai hors classement). Kaggle a enregistré 0.99900 en public et 0.99676 en privé ; Foster déclare reader_lora_v2 BF16 4 époques sur H200, OCR 350 DPI, 14 contrôles calibrés et 200/200 décisions exactes.",
    customPreset: "Aucune évaluation n’est consignée pour cette combinaison.",
    controlPreset: "Cette évaluation distincte portait sur 16 cas synthétiques de décision.",
    nf4Preset: "L’évaluation sur T4 a comparé le modèle NF4 et sa tête de décision sur les mêmes cas synthétiques.",
    timeStatus: "Période de soumission",
    methodLabels: {
      "zero-shot": "Modèle de base · sans exemple",
      "r01-r28": "Correction des champs imprimés",
      "foster-one": "Tête de décision résiduelle Foster-One",
      "h200-xielu-lora": "LoRA sur H200 · selon l’équipe",
      "t4-nf4-qlora": "T4 NF4 · contrôle de décision de rang un",
      "unchecked": "Sortie du modèle seule",
      "wave1-uncalibrated": "Contrôles de la vague 1",
      "wave3-calibrated": "Contrôles calibrés de la vague 3",
    },
  },
  it: {
    eyebrow: "PUNTEGGIO MOLTIPLICATIVO · LABORATORIO RESIDUO LATENTE E ABLAZIONI",
    title: "Studio Formule e Analisi Scientifica",
    subtitle: "Il punteggio della competizione moltiplica i punti ponderati di estrazione per l’accuratezza bilanciata delle decisioni. I controlli permettono di consultare le configurazioni documentate. Cambiare la selezione non avvia l’addestramento né l’inferenza.",
    backboneLabel: "1. Modello Sovrano",
    adaptationLabel: "2. Paradigma di Adattamento",
    vetoLabel: "3. Livello di Verifica e Veto",
    publicMetric: "Kaggle Pubblico",
    privateMetric: "Kaggle Privato",
    benchMetric: "Benchmark Controllo",
    paramsMetric: "Parametri Addestrabili",
    paradigmsTitle: "Metodi di addestramento considerati da Foster",
    trajTitle: "Invii di Foster su Kaggle",
    trajTableCaption: "Cinque invii sono arrivati entro la scadenza, seguiti da dodici invii di prova. Kaggle fornisce i punteggi. Foster descrive i metodi. La variazione è calcolata rispetto all’invio precedente dello stesso periodo.",
    benchTitle: "Decisioni su 16 casi sintetici e suddivisione dei 400 documenti per fornitore",
    benchTableCaption: "Decisioni corrette di ogni sistema sugli stessi casi sintetici",
    colStage: "Fase",
    colSubId: "Invio",
    colMethod: "Metodo",
    colPublic: "Pubblico",
    colPrivate: "Privato",
    colDelta: "Variazione pubblica nel periodo",
    colModel: "Sistema",
    colPrecision: "Precisione / Regime",
    colAcc: "Esatti",
    colDetail: "Risultati dei controlli",
    splitTitle: "Partizione Disgiunta per Fornitore (400 PDF organizzatore)",
    infraEyebrow: "STACK SOVRANO END-TO-END · L1–L9",
    infraTitle: "Infrastruttura IA Sovrana a 9 Livelli",
    infraSubtitle: "Seleziona un livello per consultare l’architettura e la relativa documentazione. Azure ospita l’applicazione web nella regione Sweden Central.",
    teamBest: "Miglior invio di Foster entro la scadenza",
    onTime: "Entro la scadenza",
    practice: "Prova dopo la scadenza",
    controls: "Controlli sintetici",
    custom: "Configurazione personalizzata",
    source: "Fonte",
    rank: "Posizione finale del team",
    caseCount: "Decisioni corrette nei controlli sintetici",
    loss: "Entropia incrociata binaria",
    unknown: "Dato non pubblicato",
    diagram: "Configurazione selezionata e componenti del punteggio",
    controlParams: "Parametri addestrabili",
    extraction: "Punti ponderati di estrazione",
    decision: "Accuratezza bilanciata delle decisioni",
    staticControls: "Configurazioni documentate",
    recordedPreset: "Kaggle ha valutato questo invio. Foster descrive il metodo. Il registro Kaggle disponibile riporta solo il punteggio combinato.",
    practicePresetBadge: "Prova dopo la scadenza · Wave 13 Master",
    practicePresetNote: "Ricevuto dopo la scadenza delle 13:30:00Z (prova fuori classifica). Kaggle ha registrato 0.99900 pubblico e 0.99676 privato; Foster riferisce reader_lora_v2 BF16 a 4 epoche su H200, OCR a 350 DPI, 14 controlli calibrati e accuratezza decisionale 200/200.",
    customPreset: "Per questa combinazione non è disponibile una valutazione documentata.",
    controlPreset: "Questa valutazione separata ha utilizzato 16 casi decisionali sintetici.",
    nf4Preset: "La valutazione su T4 ha confrontato il modello NF4 e la sua testa decisionale sugli stessi casi sintetici.",
    timeStatus: "Periodo dell’invio",
    methodLabels: {
      "zero-shot": "Modello base · senza esempi",
      "r01-r28": "Correzioni dei campi stampati",
      "foster-one": "Testa decisionale residua Foster-One",
      "h200-xielu-lora": "LoRA su H200 · secondo il team",
      "t4-nf4-qlora": "T4 NF4 · controllo decisionale di rango uno",
      "unchecked": "Solo risposta del modello",
      "wave1-uncalibrated": "Controlli dell’ondata 1",
      "wave3-calibrated": "Controlli calibrati dell’ondata 3",
    },
  },
} as const;
