import type { Locale } from "@/features/shell/preferences";

export type FineTuningCategory = "PEFT" | "SFT" | "Align" | "Setup";
export type FosterStatus = "applied" | "reported" | "reference";

type Localized = Record<Locale, string>;
function localized(en: string, es: string, de: string, fr: string, it: string): Localized {
  return { en, es, de, fr, it };
}

export const fineTuningSources = {
  h200: {
    url: "/evidence/decision-controls/native.json",
    label: localized("H200 control results", "Resultados del control en H200", "Kontrollergebnisse auf der H200", "Résultats du contrôle sur H200", "Risultati del controllo su H200"),
  },
  t4: {
    url: "/evidence/decision-controls/organizer-t4.json",
    label: localized("T4 control results", "Resultados del control en T4", "Kontrollergebnisse auf der T4", "Résultats du contrôle sur T4", "Risultati del controllo su T4"),
  },
  waves: {
    url: "/evidence/kaggle/wave-provenance.json",
    label: localized("Practice scores and team methods", "Resultados de práctica y métodos del equipo", "Übungsergebnisse und Methodenangaben des Teams", "Scores des essais et méthodes déclarées", "Punteggi delle prove e metodi dichiarati"),
  },
  corpus: {
    url: "/evidence/organizer-preparation/manifest.json",
    label: localized("Prepared invoice examples", "Ejemplos de facturas preparados", "Aufbereitete Rechnungsbeispiele", "Exemples de factures préparés", "Esempi di fatture preparati"),
  },
} as const;

export type FineTuningTechnique = {
  id: string;
  name: string;
  localizedName?: Localized;
  category: FineTuningCategory;
  frozen: Localized;
  trainable: Localized;
  mechanism: Record<Locale, string>;
  fosterStatus: FosterStatus;
  fosterNote?: Record<Locale, string>;
  sources?: readonly (keyof typeof fineTuningSources)[];
};

export type FineTuningUiCopy = {
  headerButton: string;
  slide3Trigger: string;
  panelTitle: string;
  panelSubtitle: string;
  matrixTab: string;
  infographicTab: string;
  closeButton: string;
  frozenLegend: string;
  trainableLegend: string;
  statuses: Record<FosterStatus, string>;
  categories: Record<FineTuningCategory, string>;
  frozenPrefix: string;
  trainablePrefix: string;
  imageAlt: string;
  imageCaption: string;
};

export const fineTuningUiCopy: Record<Locale, FineTuningUiCopy> = {
  en: {
    headerButton: "15 Fine-Tuning Methods",
    slide3Trigger: "Compare all 15 LLM Fine-Tuning Techniques",
    panelTitle: "15 LLM fine-tuning techniques",
    panelSubtitle: "Compare what each technique trains. The labels distinguish Foster’s invoice experiments, methods the team reported for late Kaggle practice, and reference techniques.",
    matrixTab: "Interactive Foster Matrix (15)",
    infographicTab: "Reference Infographic",
    closeButton: "Close",
    frozenLegend: "Frozen backbone",
    trainableLegend: "Trainable scope",
    statuses: { applied: "Measured on invoice controls", reported: "Reported for late practice", reference: "Reference technique" },
    categories: { PEFT: "PEFT", SFT: "SFT", Align: "Alignment", Setup: "Training setup" },
    frozenPrefix: "Frozen:",
    trainablePrefix: "Trainable:",
    imageAlt: "15 LLM Fine-Tuning Techniques overview comparing frozen and trainable components across PEFT, SFT, Align, and Setup",
    imageCaption: "Visual taxonomy of 15 LLM fine-tuning and alignment methods (PEFT, SFT, Align, Setup).",
  },
  es: {
    headerButton: "15 métodos de ajuste",
    slide3Trigger: "Comparar las 15 técnicas de ajuste de LLM",
    panelTitle: "15 técnicas de ajuste de modelos de lenguaje",
    panelSubtitle: "Compara qué parámetros se entrenan con cada técnica. Las etiquetas distinguen los ensayos de Foster con facturas, los métodos declarados por el equipo en prácticas de Kaggle fuera de plazo y las técnicas de referencia.",
    matrixTab: "Matriz interactiva Foster (15)",
    infographicTab: "Infografía de referencia",
    closeButton: "Cerrar",
    frozenLegend: "Base congelada",
    trainableLegend: "Parte entrenable",
    statuses: { applied: "Medido en controles de facturas", reported: "Práctica fuera de plazo declarada", reference: "Técnica de referencia" },
    categories: { PEFT: "PEFT", SFT: "SFT", Align: "Alineación", Setup: "Modalidad de entrenamiento" },
    frozenPrefix: "Congelado:",
    trainablePrefix: "Entrenable:",
    imageAlt: "Resumen de 15 técnicas de ajuste fino de LLM comparando componentes congelados y entrenables en PEFT, SFT, Align y Setup",
    imageCaption: "Taxonomía visual de las 15 técnicas de ajuste fino y alineación de LLM.",
  },
  de: {
    headerButton: "15 Fine-Tuning-Methoden",
    slide3Trigger: "Alle 15 LLM-Fine-Tuning-Techniken vergleichen",
    panelTitle: "15 Verfahren zur Feinabstimmung von Sprachmodellen",
    panelSubtitle: "Vergleichen Sie, welche Parameter jedes Verfahren trainiert. Die Kennzeichnungen unterscheiden Fosters Rechnungsversuche, vom Team gemeldete Kaggle-Übungen nach Fristablauf und Referenzverfahren.",
    matrixTab: "Interaktive Foster-Matrix (15)",
    infographicTab: "Referenz-Infografik",
    closeButton: "Schliessen",
    frozenLegend: "Eingefrorene Basis",
    trainableLegend: "Trainierbar",
    statuses: { applied: "An Rechnungskontrollen gemessen", reported: "Gemeldete Übung nach Fristablauf", reference: "Referenzverfahren" },
    categories: { PEFT: "PEFT", SFT: "SFT", Align: "Ausrichtung", Setup: "Trainingsaufbau" },
    frozenPrefix: "Eingefroren:",
    trainablePrefix: "Trainierbar:",
    imageAlt: "Übersicht über 15 LLM-Fine-Tuning-Techniken mit eingefrorenen und trainierbaren Komponenten über PEFT, SFT, Align und Setup",
    imageCaption: "Visuelle Übersicht der 15 LLM-Fine-Tuning- und Alignment-Verfahren.",
  },
  fr: {
    headerButton: "15 méthodes de fine-tuning",
    slide3Trigger: "Comparer les 15 techniques de fine-tuning LLM",
    panelTitle: "15 techniques d’ajustement des modèles de langage",
    panelSubtitle: "Comparez les paramètres entraînés par chaque technique. Les libellés distinguent les essais de Foster sur les factures, les méthodes déclarées par l’équipe pour les essais Kaggle hors délai et les techniques de référence.",
    matrixTab: "Matrice interactive Foster (15)",
    infographicTab: "Infographie de référence",
    closeButton: "Fermer",
    frozenLegend: "Poids figés",
    trainableLegend: "Poids entraînables",
    statuses: { applied: "Mesuré sur des factures témoins", reported: "Essai hors délai déclaré", reference: "Technique de référence" },
    categories: { PEFT: "PEFT", SFT: "SFT", Align: "Alignement", Setup: "Organisation de l’entraînement" },
    frozenPrefix: "Figé :",
    trainablePrefix: "Entraînable :",
    imageAlt: "Vue d’ensemble des 15 techniques de fine-tuning LLM comparant les parties figées et entraînables (PEFT, SFT, Align, Setup)",
    imageCaption: "Taxonomie visuelle des 15 méthodes d’adaptation et d’alignement de LLM.",
  },
  it: {
    headerButton: "15 metodi di fine-tuning",
    slide3Trigger: "Confronta tutte le 15 tecniche di fine-tuning LLM",
    panelTitle: "15 tecniche di fine-tuning dei modelli linguistici",
    panelSubtitle: "Confronta i parametri addestrati da ogni tecnica. Le etichette distinguono gli esperimenti di Foster sulle fatture, i metodi dichiarati dal team per le prove Kaggle fuori termine e le tecniche di riferimento.",
    matrixTab: "Matrice interattiva Foster (15)",
    infographicTab: "Infografica di riferimento",
    closeButton: "Chiudi",
    frozenLegend: "Base congelata",
    trainableLegend: "Parte addestrabile",
    statuses: { applied: "Misurato su fatture di controllo", reported: "Prova fuori termine dichiarata", reference: "Tecnica di riferimento" },
    categories: { PEFT: "PEFT", SFT: "SFT", Align: "Allineamento", Setup: "Modalità di addestramento" },
    frozenPrefix: "Congelato:",
    trainablePrefix: "Addestrabile:",
    imageAlt: "Panoramica delle 15 tecniche di fine-tuning LLM tra componenti congelate e addestrabili (PEFT, SFT, Align, Setup)",
    imageCaption: "Tassonomia visiva dei 15 metodi di adattamento e allineamento LLM.",
  },
};

export const FINE_TUNING_TECHNIQUES: readonly FineTuningTechnique[] = [
  {
    id: "lora",
    name: "LoRA",
    category: "PEFT",
    frozen: localized("Base weights W", "Pesos W del modelo base", "Grundgewichte W", "Poids W du modèle de base", "Pesi W del modello di base"),
    trainable: localized("Low-rank matrices A and B", "Matrices de bajo rango A y B", "Niedrigrangmatrizen A und B", "Matrices de faible rang A et B", "Matrici di rango basso A e B"),
    fosterStatus: "reported",
    mechanism: {
      en: "Learns two low-rank matrices while the base weights stay fixed. Their product can be merged into the base weights for inference.",
      es: "Aprende dos matrices de bajo rango y mantiene fijos los pesos de base. Su producto puede incorporarse a los pesos para la inferencia.",
      de: "Lernt zwei Niedrigrangmatrizen bei festen Grundgewichten. Ihr Produkt lässt sich für die Inferenz in die Grundgewichte integrieren.",
      fr: "Apprend deux matrices de faible rang en gardant les poids de base fixes. Leur produit peut être fusionné avec ces poids pour l’inférence.",
      it: "Apprende due matrici di rango basso mantenendo fissi i pesi di base. Per l’inferenza, il loro prodotto può essere incorporato nei pesi.",
    },
    fosterNote: {
      en: "Foster reports H200 BF16 LoRA across post-deadline practice entries, from Wave 5A (0.84930 / 0.86168, #59393458) to 4-epoch reader_lora_v2 in Wave 9 (0.93204 / 0.92843, #59396973) and Wave 13 Master (0.99900 / 0.99676, #59400031, with team-reported 200/200 disposition accuracy).",
      es: "Foster declara haber usado LoRA BF16 en H200 en sus envíos de práctica tras el cierre, desde la ola 5A (0.84930 / 0.86168, #59393458) hasta reader_lora_v2 de 4 épocas en la ola 9 (0.93204 / 0.92843, #59396973) y Wave 13 Master (0.99900 / 0.99676, #59400031, con exactitud de decisión 200/200 declarada por el equipo).",
      de: "Foster meldet BF16-LoRA auf einer H200 für Übungseinreichungen nach Fristablauf, von Welle 5A (0.84930 / 0.86168, #59393458) über das 4-Epochen-reader_lora_v2 in Welle 9 (0.93204 / 0.92843, #59396973) bis Wave 13 Master (0.99900 / 0.99676, #59400031, mit vom Team gemeldeter 200/200-Entscheidungsgenauigkeit).",
      fr: "Foster déclare avoir utilisé LoRA en BF16 sur H200 pour ses essais hors délai, de la vague 5A (0.84930 / 0.86168, #59393458) au modèle 4 époques reader_lora_v2 en vague 9 (0.93204 / 0.92843, #59396973) et Wave 13 Master (0.99900 / 0.99676, #59400031, avec 200/200 décisions exactes déclarées par l’équipe).",
      it: "Foster dichiara di aver usato LoRA BF16 su H200 nelle prove fuori termine, dall’ondata 5A (0.84930 / 0.86168, #59393458) al reader_lora_v2 a 4 epoche nell’ondata 9 (0.93204 / 0.92843, #59396973) fino a Wave 13 Master (0.99900 / 0.99676, #59400031, con 200/200 decisioni corrette riferite dal team).",
    },
    sources: ["waves"],
  },
  {
    id: "qlora",
    name: "QLoRA",
    category: "PEFT",
    frozen: localized("4-bit base weights", "Pesos de base de 4 bits", "4-Bit-Grundgewichte", "Poids de base sur 4 bits", "Pesi di base a 4 bit"),
    trainable: localized("LoRA matrices A and B", "Matrices LoRA A y B", "LoRA-Matrizen A und B", "Matrices LoRA A et B", "Matrici LoRA A e B"),
    fosterStatus: "reference",
    mechanism: {
      en: "Applies LoRA on a frozen 4-bit (NF4) quantized base to fit smaller GPU memory.",
      es: "Aplica LoRA sobre una base cuantizada en 4 bits (NF4) para reducir memoria GPU.",
      de: "LoRA auf eingefrorener 4-Bit-NF4-Basis für geringeren GPU-Speicherbedarf.",
      fr: "LoRA sur une base quantifiée 4 bits (NF4) figée pour réduire l’empreinte VRAM.",
      it: "LoRA su base quantizzata a 4 bit (NF4) congelata per ridurre la memoria GPU.",
    },
  },
  {
    id: "prefix-tuning",
    name: "Prefix Tuning",
    localizedName: localized("Prefix tuning", "Ajuste de prefijos", "Präfixtuning", "Ajustement de préfixes", "Ottimizzazione dei prefissi"),
    category: "PEFT",
    frozen: localized("Transformer weights", "Pesos del transformador", "Transformer-Gewichte", "Poids du transformeur", "Pesi del trasformatore"),
    trainable: localized("Prefix keys and values", "Claves y valores del prefijo", "Präfix-Schlüssel und -Werte", "Clés et valeurs du préfixe", "Chiavi e valori del prefisso"),
    fosterStatus: "reference",
    mechanism: {
      en: "Prepends trainable key/value vectors at every transformer layer while weights stay frozen.",
      es: "Antepone vectores clave/valor entrenables en cada capa manteniendo el modelo congelado.",
      de: "Stellt jeder Schicht trainierbare Key/Value-Vektoren voran; das Modell bleibt eingefroren.",
      fr: "Ajoute des vecteurs clé/valeur entraînables à chaque couche d’un modèle figé.",
      it: "Antepone vettori chiave/valore addestrabili a ogni livello con modello congelato.",
    },
  },
  {
    id: "adapter-tuning",
    name: "Adapter Tuning",
    localizedName: localized("Adapter tuning", "Ajuste de adaptadores", "Adaptertraining", "Ajustement d’adaptateurs", "Addestramento degli adattatori"),
    category: "PEFT",
    frozen: localized("Base model", "Modelo base", "Basismodell", "Modèle de base", "Modello di base"),
    trainable: localized("Adapter or residual head", "Adaptador o cabezal residual", "Adapter oder Residualkopf", "Adaptateur ou tête résiduelle", "Adattatore o testa residua"),
    fosterStatus: "applied",
    mechanism: {
      en: "Inserts compact bottleneck or residual modules; only the lightweight adapter trains.",
      es: "Inserta módulos compactos o cabezales residuales; solo se entrena el adaptador.",
      de: "Fügt kompakte Bottleneck- oder Residualmodule ein; nur der Adapter trainiert.",
      fr: "Insère de petits modules résiduels ou goulots ; seul l’adaptateur est entraîné.",
      it: "Inserisce moduli compatti o teste residue; si addestra solo l’adattatore.",
    },
    fosterNote: {
      en: "Foster trained two residual heads with 4,097 parameters each. On the same 16 synthetic invoice controls, correct decisions changed from 10 to 11 on the BF16 H200 and from 9 to 8 on the NF4 T4, each compared with its own frozen base.",
      es: "Foster entrenó dos cabezales residuales de 4.097 parámetros cada uno. En las mismas 16 facturas sintéticas, los aciertos pasaron de 10 a 11 en la H200 con BF16 y de 9 a 8 en la T4 con NF4, respecto a la base congelada correspondiente.",
      de: "Foster trainierte zwei Residualköpfe mit je 4.097 Parametern. Bei denselben 16 synthetischen Rechnungen stieg die Zahl richtiger Entscheidungen auf der H200 mit BF16 von 10 auf 11 und sank auf der T4 mit NF4 von 9 auf 8, jeweils gegenüber dem eingefrorenen Basismodell.",
      fr: "Foster a entraîné deux têtes résiduelles de 4 097 paramètres chacune. Sur les mêmes 16 factures synthétiques, le nombre de bonnes décisions est passé de 10 à 11 sur H200 en BF16 et de 9 à 8 sur T4 en NF4, par rapport à chaque modèle de base figé.",
      it: "Foster ha addestrato due teste residue da 4.097 parametri ciascuna. Sulle stesse 16 fatture sintetiche, le decisioni corrette sono passate da 10 a 11 su H200 in BF16 e da 9 a 8 su T4 in NF4, rispetto al rispettivo modello di base congelato.",
    },
    sources: ["h200", "t4"],
  },
  {
    id: "instruction-tuning",
    name: "Instruction Tuning",
    localizedName: localized("Instruction tuning", "Ajuste con instrucciones", "Instruktionstraining", "Ajustement sur instructions", "Addestramento su istruzioni"),
    category: "SFT",
    frozen: localized("Depends on the recipe", "Depende de la configuración", "Je nach Verfahren", "Selon la configuration", "Secondo la configurazione"),
    trainable: localized("Model weights or adapter weights", "Pesos del modelo o del adaptador", "Modell- oder Adaptergewichte", "Poids du modèle ou de l’adaptateur", "Pesi del modello o dell’adattatore"),
    fosterStatus: "reference",
    mechanism: {
      en: "Supervised fine-tuning on structured instruction-response pairs so the model obeys contracts.",
      es: "Entrenamiento supervisado con pares instrucción-respuesta para seguir esquemas estrictos.",
      de: "Überwachtes Training auf Instruktions-Antwort-Paaren für strikte Ausgabeverträge.",
      fr: "Entraînement supervisé sur paires instruction-réponse pour respecter les schémas.",
      it: "Addestramento supervisionato su coppie istruzione-risposta per schemi rigorosi.",
    },
    fosterNote: {
      en: "Foster prepared 644 instruction examples from 322 training invoices and reserved 78 invoices from separate suppliers for validation. The manifest records dataset preparation.",
      es: "Foster preparó 644 ejemplos de instrucciones a partir de 322 facturas de entrenamiento y reservó 78 facturas de otros proveedores para validación. El manifiesto documenta la preparación del conjunto.",
      de: "Foster erstellte 644 Instruktionsbeispiele aus 322 Trainingsrechnungen und hielt 78 Rechnungen anderer Lieferanten für die Validierung zurück. Das Manifest dokumentiert die Datenaufbereitung.",
      fr: "Foster a préparé 644 exemples d’instructions à partir de 322 factures d’entraînement et a réservé 78 factures d’autres fournisseurs à la validation. Le manifeste décrit la préparation du jeu de données.",
      it: "Foster ha preparato 644 esempi di istruzioni da 322 fatture di addestramento e ha riservato 78 fatture di altri fornitori per la validazione. Il manifesto documenta la preparazione dei dati.",
    },
    sources: ["corpus"],
  },
  {
    id: "p-tuning",
    name: "P-Tuning",
    category: "PEFT",
    frozen: localized("Language model", "Modelo de lenguaje", "Sprachmodell", "Modèle de langage", "Modello linguistico"),
    trainable: localized("Continuous prompt encoder", "Codificador de instrucciones continuas", "Encoder für kontinuierliche Prompts", "Encodeur de prompts continus", "Codificatore di prompt continui"),
    fosterStatus: "reference",
    mechanism: {
      en: "A small neural encoder generates trainable continuous prompt embeddings for NLU tasks.",
      es: "Un pequeño codificador genera incrustaciones continuas entrenables para tareas NLU.",
      de: "Ein kleiner Encoder erzeugt trainierbare kontinuierliche Prompt-Embeddings für NLU.",
      fr: "Un petit encodeur génère des embeddings de prompt continus entraînables.",
      it: "Un piccolo encoder genera embedding continui di prompt per compiti NLU.",
    },
  },
  {
    id: "bitfit",
    name: "BitFit",
    category: "PEFT",
    frozen: localized("Weight matrices", "Matrices de pesos", "Gewichtsmatrizen", "Matrices de poids", "Matrici dei pesi"),
    trainable: localized("Bias terms", "Términos de sesgo", "Bias-Parameter", "Termes de biais", "Termini di bias"),
    fosterStatus: "reference",
    mechanism: {
      en: "Updates bias terms while the model’s weight matrices stay fixed.",
      es: "Actualiza los términos de sesgo y mantiene fijas las matrices de pesos del modelo.",
      de: "Aktualisiert die Bias-Parameter bei festen Gewichtsmatrizen des Modells.",
      fr: "Ajuste les termes de biais en gardant fixes les matrices de poids du modèle.",
      it: "Aggiorna i termini di bias mantenendo fisse le matrici dei pesi del modello.",
    },
  },
  {
    id: "soft-prompts",
    name: "Soft Prompts",
    localizedName: localized("Soft prompts", "Instrucciones continuas", "Kontinuierliche Prompts", "Prompts continus", "Prompt continui"),
    category: "PEFT",
    frozen: localized("Language model", "Modelo de lenguaje", "Sprachmodell", "Modèle de langage", "Modello linguistico"),
    trainable: localized("Input prompt vectors", "Vectores de entrada de la instrucción", "Promptvektoren am Eingang", "Vecteurs du prompt en entrée", "Vettori del prompt in ingresso"),
    fosterStatus: "reference",
    mechanism: {
      en: "Learns soft embedding vectors at the input layer only so one frozen model serves many tasks.",
      es: "Aprende vectores de entrada para que un único modelo congelado sirva múltiples tareas.",
      de: "Lernt Eingabe-Promptvektoren, sodass ein eingefrorenes Modell viele Aufgaben bedient.",
      fr: "Apprend des vecteurs à l’entrée uniquement ; un seul modèle figé sert plusieurs tâches.",
      it: "Apprende vettori di prompt solo in ingresso per servire più compiti con un modello.",
    },
  },
  {
    id: "rlhf",
    name: "RLHF",
    category: "Align",
    frozen: localized("Reward model during policy updates", "Modelo de recompensa al actualizar la política", "Belohnungsmodell beim Policy-Update", "Modèle de récompense lors de l’ajustement de la politique", "Modello di ricompensa durante gli aggiornamenti"),
    trainable: localized("Policy weights", "Pesos de la política", "Gewichte der Policy", "Poids de la politique", "Pesi della politica"),
    fosterStatus: "reference",
    mechanism: {
      en: "Humans rank candidate outputs, a reward model fits those rankings, and PPO updates the policy.",
      es: "Humanos ordenan salidas, un modelo de recompensa las aprende y PPO actualiza la política.",
      de: "Menschen bewerten Ausgaben, ein Reward-Modell lernt sie und PPO aktualisiert die Policy.",
      fr: "Des humains classent les sorties, un modèle de récompense apprend et PPO ajuste la politique.",
      it: "Gli umani classificano le uscite, un reward model apprende e PPO aggiorna la policy.",
    },
  },
  {
    id: "rlaif",
    name: "RLAIF",
    category: "Align",
    frozen: localized("AI feedback model", "Modelo evaluador de IA", "KI-Bewertungsmodell", "Modèle d’évaluation par IA", "Modello di valutazione IA"),
    trainable: localized("Policy weights", "Pesos de la política", "Gewichte der Policy", "Poids de la politique", "Pesi della politica"),
    fosterStatus: "reference",
    mechanism: {
      en: "Uses evaluations generated by an AI judge as feedback for training a policy.",
      es: "Utiliza las evaluaciones generadas por un modelo de IA para entrenar una política.",
      de: "Nutzt die Bewertungen eines KI-Modells als Rückmeldung beim Training einer Policy.",
      fr: "Utilise les évaluations d’un modèle d’IA pour guider l’entraînement d’une politique.",
      it: "Usa le valutazioni prodotte da un modello IA per addestrare una politica.",
    },
  },
  {
    id: "dpo",
    name: "DPO",
    category: "Align",
    frozen: localized("Reference model", "Modelo de referencia", "Referenzmodell", "Modèle de référence", "Modello di riferimento"),
    trainable: localized("Policy weights", "Pesos de la política", "Gewichte der Policy", "Poids de la politique", "Pesi della politica"),
    fosterStatus: "reference",
    mechanism: {
      en: "Optimizes policy directly on chosen vs. rejected decision pairs without a reward model or PPO.",
      es: "Optimiza directamente pares elegido vs. rechazado sin modelo de recompensa ni PPO.",
      de: "Lernt direkt aus Chosen-vs.-Rejected-Paaren ohne separates Reward-Modell oder PPO.",
      fr: "Apprend directement sur paires choisie vs rejetée, sans modèle de récompense ni PPO.",
      it: "Apprende direttamente da coppie scelta vs. rifiutata senza reward model né PPO.",
    },
  },
  {
    id: "grpo",
    name: "GRPO",
    category: "Align",
    frozen: localized("Reward function", "Función de recompensa", "Belohnungsfunktion", "Fonction de récompense", "Funzione di ricompensa"),
    trainable: localized("Policy weights", "Pesos de la política", "Gewichte der Policy", "Poids de la politique", "Pesi della politica"),
    fosterStatus: "reference",
    mechanism: {
      en: "Scores sampled candidate groups relative to their group mean without a value critic network.",
      es: "Puntúa grupos de respuestas respecto a su media sin red crítica de valor.",
      de: "Bewertet Antwortgruppen relativ zum Gruppenmittelwert ohne separates Critic-Netzwerk.",
      fr: "Évalue un groupe de réponses par rapport à sa moyenne sans réseau critique.",
      it: "Valuta gruppi di risposte rispetto alla media senza rete critica del valore.",
    },
  },
  {
    id: "rlvr",
    name: "RLVR",
    category: "Align",
    frozen: localized("Reward verifier", "Verificador de recompensas", "Prüfer für das Belohnungssignal", "Vérificateur des récompenses", "Verificatore delle ricompense"),
    trainable: localized("Policy weights", "Pesos de la política", "Gewichte der Policy", "Poids de la politique", "Pesi della politica"),
    fosterStatus: "reference",
    mechanism: {
      en: "Uses a verifier to score sampled outputs and uses those rewards to update the policy.",
      es: "Un verificador puntúa las salidas generadas y sus recompensas guían la actualización de la política.",
      de: "Ein Prüfer bewertet erzeugte Antworten. Die Belohnung steuert das Training der Policy.",
      fr: "Un vérificateur évalue les sorties générées. Ses récompenses guident la mise à jour de la politique.",
      it: "Un verificatore valuta le risposte generate. Le ricompense guidano l’aggiornamento della politica.",
    },
  },
  {
    id: "multi-task",
    name: "Multi-Task Tuning",
    localizedName: localized("Multi-task tuning", "Ajuste multitarea", "Multitask-Training", "Ajustement multitâche", "Addestramento multitask"),
    category: "Setup",
    frozen: localized("Depends on the recipe", "Depende de la configuración", "Je nach Verfahren", "Selon la configuration", "Secondo la configurazione"),
    trainable: localized("Weights shared across tasks", "Pesos compartidos entre tareas", "Gemeinsame Gewichte der Aufgaben", "Poids partagés entre les tâches", "Pesi condivisi tra i compiti"),
    fosterStatus: "reference",
    mechanism: {
      en: "Trains shared representations across extraction, grounding, and classification simultaneously.",
      es: "Entrena pesos compartidos en extracción, anclaje y clasificación simultáneamente.",
      de: "Trainiert gemeinsame Gewichte über Extraktion, Verankerung und Klassifikation hinweg.",
      fr: "Entraîne un socle partagé sur l’extraction, l’ancrage et la décision simultanément.",
      it: "Addestra pesi condivisi su estrazione, ancoraggio e decisione in simultanea.",
    },
  },
  {
    id: "federated",
    name: "Federated Tuning",
    localizedName: localized("Federated tuning", "Ajuste federado", "Föderiertes Training", "Ajustement fédéré", "Addestramento federato"),
    category: "Setup",
    frozen: localized("Depends on the local model", "Depende del modelo local", "Je nach lokalem Modell", "Selon le modèle local", "Secondo il modello locale"),
    trainable: localized("Model or adapter weights at each site", "Pesos del modelo o del adaptador en cada sede", "Modell- oder Adaptergewichte je Standort", "Poids du modèle ou de l’adaptateur sur chaque site", "Pesi del modello o dell’adattatore in ogni sede"),
    fosterStatus: "reference",
    mechanism: {
      en: "Organizations train locally behind their firewall and exchange only adapter updates; raw data stays on site.",
      es: "Cada entidad entrena localmente y comparte solo actualizaciones Δw; las facturas no salen.",
      de: "Training erfolgt lokal im Unternehmen; Rohrechnungen verlassen den Standort nie.",
      fr: "L’entraînement reste local sur site ; seules les mises à jour Δw circulent.",
      it: "L’addestramento avviene in sede; le fatture grezze non lasciano mai l’azienda.",
    },
  },
];
