import type { Locale } from "@/features/shell/preferences";

export type FineTuningCategory = "PEFT" | "SFT" | "Align" | "Setup";
export type FosterStatus = "applied" | "control" | "reference";

export type FineTuningTechnique = {
  id: string;
  name: string;
  category: FineTuningCategory;
  frozen: string;
  trainable: string;
  mechanism: Record<Locale, string>;
  fosterStatus: FosterStatus;
  fosterNote?: Record<Locale, string>;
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
  fosterLegend: string;
  controlLegend: string;
  frozenPrefix: string;
  trainablePrefix: string;
  imageAlt: string;
  imageCaption: string;
};

export const fineTuningUiCopy: Record<Locale, FineTuningUiCopy> = {
  en: {
    headerButton: "15 Fine-Tuning Methods",
    slide3Trigger: "Compare all 15 LLM Fine-Tuning Techniques",
    panelTitle: "15 LLM Fine-Tuning Techniques · Foster Sovereign Mapping",
    panelSubtitle: "Frozen vs. trainable parameter trade-offs across PEFT, SFT, Alignment, and Sovereign Setup — highlighting the 8 methods benchmarked or deployed in Foster.",
    matrixTab: "Interactive Foster Matrix (15)",
    infographicTab: "Reference Infographic",
    closeButton: "Close",
    frozenLegend: "Frozen backbone",
    trainableLegend: "Trainable scope",
    fosterLegend: "Applied in Foster",
    controlLegend: "Negative control",
    frozenPrefix: "Frozen:",
    trainablePrefix: "Trainable:",
    imageAlt: "15 LLM Fine-Tuning Techniques overview comparing frozen and trainable components across PEFT, SFT, Align, and Setup",
    imageCaption: "Visual taxonomy of 15 LLM fine-tuning and alignment methods (PEFT, SFT, Align, Setup).",
  },
  es: {
    headerButton: "15 métodos de ajuste",
    slide3Trigger: "Comparar las 15 técnicas de ajuste de LLM",
    panelTitle: "15 técnicas de ajuste de LLM · Mapa soberano de Foster",
    panelSubtitle: "Equilibrio entre pesos congelados y entrenables en PEFT, SFT, alineación y despliegue — destacando los 8 métodos evaluados o aplicados en Foster.",
    matrixTab: "Matriz interactiva Foster (15)",
    infographicTab: "Infografía de referencia",
    closeButton: "Cerrar",
    frozenLegend: "Base congelada",
    trainableLegend: "Parte entrenable",
    fosterLegend: "Aplicado en Foster",
    controlLegend: "Control negativo",
    frozenPrefix: "Congelado:",
    trainablePrefix: "Entrenable:",
    imageAlt: "Resumen de 15 técnicas de ajuste fino de LLM comparando componentes congelados y entrenables en PEFT, SFT, Align y Setup",
    imageCaption: "Taxonomía visual de las 15 técnicas de ajuste fino y alineación de LLM.",
  },
  de: {
    headerButton: "15 Fine-Tuning-Methoden",
    slide3Trigger: "Alle 15 LLM-Fine-Tuning-Techniken vergleichen",
    panelTitle: "15 LLM-Fine-Tuning-Techniken · Souveräne Foster-Einordnung",
    panelSubtitle: "Eingefrorene vs. trainierbare Parameter über PEFT, SFT, Alignment und Setup — mit den 8 in Foster geprüften oder eingesetzten Verfahren.",
    matrixTab: "Interaktive Foster-Matrix (15)",
    infographicTab: "Referenz-Infografik",
    closeButton: "Schliessen",
    frozenLegend: "Eingefrorene Basis",
    trainableLegend: "Trainierbar",
    fosterLegend: "In Foster eingesetzt",
    controlLegend: "Negativkontrolle",
    frozenPrefix: "Eingefroren:",
    trainablePrefix: "Trainierbar:",
    imageAlt: "Übersicht über 15 LLM-Fine-Tuning-Techniken mit eingefrorenen und trainierbaren Komponenten über PEFT, SFT, Align und Setup",
    imageCaption: "Visuelle Übersicht der 15 LLM-Fine-Tuning- und Alignment-Verfahren.",
  },
  fr: {
    headerButton: "15 méthodes de fine-tuning",
    slide3Trigger: "Comparer les 15 techniques de fine-tuning LLM",
    panelTitle: "15 techniques de fine-tuning LLM · Cartographie Foster",
    panelSubtitle: "Paramètres figés vs. entraînables (PEFT, SFT, Alignement, Déploiement) — avec les 8 approches évaluées ou déployées dans Foster.",
    matrixTab: "Matrice interactive Foster (15)",
    infographicTab: "Infographie de référence",
    closeButton: "Fermer",
    frozenLegend: "Poids figés",
    trainableLegend: "Poids entraînables",
    fosterLegend: "Appliqué dans Foster",
    controlLegend: "Contrôle négatif",
    frozenPrefix: "Figé :",
    trainablePrefix: "Entraînable :",
    imageAlt: "Vue d’ensemble des 15 techniques de fine-tuning LLM comparant les parties figées et entraînables (PEFT, SFT, Align, Setup)",
    imageCaption: "Taxonomie visuelle des 15 méthodes d’adaptation et d’alignement de LLM.",
  },
  it: {
    headerButton: "15 metodi di fine-tuning",
    slide3Trigger: "Confronta tutte le 15 tecniche di fine-tuning LLM",
    panelTitle: "15 tecniche di fine-tuning LLM · Mappa sovrana Foster",
    panelSubtitle: "Pesi congelati vs. addestrabili tra PEFT, SFT, allineamento e setup — evidenziando gli 8 metodi testati o adottati in Foster.",
    matrixTab: "Matrice interattiva Foster (15)",
    infographicTab: "Infografica di riferimento",
    closeButton: "Chiudi",
    frozenLegend: "Base congelata",
    trainableLegend: "Parte addestrabile",
    fosterLegend: "Applicato in Foster",
    controlLegend: "Controllo negativo",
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
    frozen: "W (d × d)",
    trainable: "Low-rank BA (r ≪ d)",
    fosterStatus: "applied",
    mechanism: {
      en: "Freezes W and learns a low-rank update BA; merges back in with zero added latency.",
      es: "Congela W y aprende una actualización de bajo rango BA sin añadir latencia.",
      de: "Friert W ein und lernt ein Low-Rank-Update BA ohne zusätzliche Inferenzlatenz.",
      fr: "Fige W et apprend une mise à jour de faible rang BA fusionnée sans latence ajoutée.",
      it: "Congela W e apprende un aggiornamento a basso rango BA senza latenza aggiuntiva.",
    },
    fosterNote: {
      en: "Foster H200 BF16 6-module xielu LoRA · 0.87798 pub / 0.86168 priv",
      es: "Foster H200 BF16 LoRA xielu · 0.87798 púb / 0.86168 priv",
      de: "Foster H200 BF16 xielu-LoRA · 0.87798 öff / 0.86168 priv",
      fr: "Foster H200 BF16 LoRA xielu · 0.87798 pub / 0.86168 priv",
      it: "Foster H200 BF16 LoRA xielu · 0.87798 pub / 0.86168 priv",
    },
  },
  {
    id: "qlora",
    name: "QLoRA",
    category: "PEFT",
    frozen: "4-bit NF4 W",
    trainable: "LoRA BF16",
    fosterStatus: "control",
    mechanism: {
      en: "Applies LoRA on a frozen 4-bit (NF4) quantized base to fit smaller GPU memory.",
      es: "Aplica LoRA sobre una base cuantizada en 4 bits (NF4) para reducir memoria GPU.",
      de: "LoRA auf eingefrorener 4-Bit-NF4-Basis für geringeren GPU-Speicherbedarf.",
      fr: "LoRA sur une base quantifiée 4 bits (NF4) figée pour réduire l’empreinte VRAM.",
      it: "LoRA su base quantizzata a 4 bit (NF4) congelata per ridurre la memoria GPU.",
    },
    fosterNote: {
      en: "T4 NF4 organizer control · regressed 9/16 → 8/16 (quantization loss)",
      es: "Control T4 NF4 · bajó de 9/16 a 8/16 por cuantización",
      de: "T4-NF4-Kontrolle · sank von 9/16 auf 8/16 durch Quantisierung",
      fr: "Contrôle T4 NF4 · recul de 9/16 à 8/16 sous quantification",
      it: "Controllo T4 NF4 · sceso da 9/16 a 8/16 per quantizzazione",
    },
  },
  {
    id: "prefix-tuning",
    name: "Prefix Tuning",
    category: "PEFT",
    frozen: "Layers L1…Ln",
    trainable: "Prefix K/V vectors",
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
    category: "PEFT",
    frozen: "BF16 backbone",
    trainable: "Bottleneck / Residual head",
    fosterStatus: "applied",
    mechanism: {
      en: "Inserts compact bottleneck or residual modules; only the lightweight adapter trains.",
      es: "Inserta módulos compactos o cabezales residuales; solo se entrena el adaptador.",
      de: "Fügt kompakte Bottleneck- oder Residualmodule ein; nur der Adapter trainiert.",
      fr: "Insère de petits modules résiduels ou goulots ; seul l’adaptateur est entraîné.",
      it: "Inserisce moduli compatti o teste residue; si addestra solo l’adattatore.",
    },
    fosterNote: {
      en: "Foster-One 4,097-param BF16 residual head · 10/16 → 11/16",
      es: "Cabezal residual BF16 Foster-One (4097 parám.) · 10/16 → 11/16",
      de: "Foster-One BF16-Residualkopf (4097 Param.) · 10/16 → 11/16",
      fr: "Tête résiduelle BF16 Foster-One (4 097 param.) · 10/16 → 11/16",
      it: "Testa residua BF16 Foster-One (4097 param.) · 10/16 → 11/16",
    },
  },
  {
    id: "instruction-tuning",
    name: "Instruction Tuning",
    category: "SFT",
    frozen: "Optional base",
    trainable: "Instruction → JSON pairs",
    fosterStatus: "applied",
    mechanism: {
      en: "Supervised fine-tuning on structured instruction-response pairs so the model obeys contracts.",
      es: "Entrenamiento supervisado con pares instrucción-respuesta para seguir esquemas estrictos.",
      de: "Überwachtes Training auf Instruktions-Antwort-Paaren für strikte Ausgabeverträge.",
      fr: "Entraînement supervisé sur paires instruction-réponse pour respecter les schémas.",
      it: "Addestramento supervisionato su coppie istruzione-risposta per schemi rigorosi.",
    },
    fosterNote: {
      en: "Foster SFT workbench · 644 supplier-disjoint invoice examples",
      es: "Banco SFT de Foster · 644 ejemplos disjuntos por proveedor",
      de: "Foster-SFT-Workbench · 644 lieferantengetrennte Beispiele",
      fr: "Atelier SFT Foster · 644 exemples disjoints par fournisseur",
      it: "Workbench SFT Foster · 644 esempi disgiunti per fornitore",
    },
  },
  {
    id: "p-tuning",
    name: "P-Tuning",
    category: "PEFT",
    frozen: "Frozen LLM",
    trainable: "Prompt encoder (P1…Pk)",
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
    frozen: "All matrices W",
    trainable: "Bias terms b (<0.1%)",
    fosterStatus: "reference",
    mechanism: {
      en: "Trains only the additive bias terms (<0.1% of parameters) while all weight matrices stay frozen.",
      es: "Entrena únicamente los términos de sesgo (<0,1 % de parámetros) con pesos congelados.",
      de: "Trainiert nur die Bias-Terme (<0,1 % der Parameter); alle Gewichte bleiben eingefroren.",
      fr: "N’entraîne que les biais (<0,1 % des paramètres) ; toutes les matrices restent figées.",
      it: "Addestra solo i termini di bias (<0,1% dei parametri) mantenendo W congelato.",
    },
  },
  {
    id: "soft-prompts",
    name: "Soft Prompts",
    category: "PEFT",
    frozen: "Frozen LLM",
    trainable: "Input token vectors",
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
    frozen: "Reward model",
    trainable: "PPO policy",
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
    frozen: "Rule-guided AI judge",
    trainable: "Policy LLM",
    fosterStatus: "reference",
    mechanism: {
      en: "A constitution- or rule-guided AI judge replaces human preference annotations at lower cost.",
      es: "Un juez IA guiado por reglas sustituye el etiquetado humano de preferencias a menor coste.",
      de: "Ein regelgeleiteter KI-Richter ersetzt menschliche Präferenzlabels kosteneffizient.",
      fr: "Un juge IA guidé par des règles remplace l’annotation humaine à moindre coût.",
      it: "Un giudice IA guidato da regole sostituisce le preferenze umane a costo ridotto.",
    },
  },
  {
    id: "dpo",
    name: "DPO",
    category: "Align",
    frozen: "Reference LLM",
    trainable: "Policy (Chosen > Rejected)",
    fosterStatus: "applied",
    mechanism: {
      en: "Optimizes policy directly on chosen vs. rejected decision pairs without a reward model or PPO.",
      es: "Optimiza directamente pares elegido vs. rechazado sin modelo de recompensa ni PPO.",
      de: "Lernt direkt aus Chosen-vs.-Rejected-Paaren ohne separates Reward-Modell oder PPO.",
      fr: "Apprend directement sur paires choisie vs rejetée, sans modèle de récompense ni PPO.",
      it: "Apprende direttamente da coppie scelta vs. rifiutata senza reward model né PPO.",
    },
    fosterNote: {
      en: "Supported in Foster native PAY vs. DO_NOT_PAY preference trainer",
      es: "Soportado en el entrenador nativo de preferencias PAY vs. DO_NOT_PAY",
      de: "Unterstützt im nativen Foster-Präferenztrainer (PAY vs. DO_NOT_PAY)",
      fr: "Intégré à l’entraîneur de préférences natif Foster (PAY vs DO_NOT_PAY)",
      it: "Supportato nel trainer nativo di preferenze Foster (PAY vs. DO_NOT_PAY)",
    },
  },
  {
    id: "grpo",
    name: "GRPO",
    category: "Align",
    frozen: "No critic network",
    trainable: "Group advantage (r − μ)/σ",
    fosterStatus: "applied",
    mechanism: {
      en: "Scores sampled candidate groups relative to their group mean without a value critic network.",
      es: "Puntúa grupos de respuestas respecto a su media sin red crítica de valor.",
      de: "Bewertet Antwortgruppen relativ zum Gruppenmittelwert ohne separates Critic-Netzwerk.",
      fr: "Évalue un groupe de réponses par rapport à sa moyenne sans réseau critique.",
      it: "Valuta gruppi di risposte rispetto alla media senza rete critica del valore.",
    },
    fosterNote: {
      en: "Supported in Foster group-relative audit reasoning trainer",
      es: "Soportado en el entrenador de razonamiento grupal de Foster",
      de: "Unterstützt im gruppenrelativen Audit-Trainer von Foster",
      fr: "Intégré au module d’entraînement GRPO d’audit Foster",
      it: "Supportato nel modulo di addestramento GRPO di audit Foster",
    },
  },
  {
    id: "rlvr",
    name: "RLVR",
    category: "Align",
    frozen: "Deterministic checker",
    trainable: "Verified reward (1 / 0)",
    fosterStatus: "applied",
    mechanism: {
      en: "Derives exact binary rewards (1 or 0) from deterministic verifiers, SQL checks, and math rules.",
      es: "Obtiene recompensas exactas (1 o 0) de verificadores deterministas, SQL y reglas matemáticas.",
      de: "Liefert exakte binäre Signale (1/0) aus deterministischen SQL- und Rechenprüfern.",
      fr: "Produit des récompenses exactes (1 ou 0) via des vérificateurs SQL et arithmétiques.",
      it: "Ricava ricompense esatte (1 o 0) da verificatori deterministici SQL e matematici.",
    },
    fosterNote: {
      en: "Core Foster gate · 14 elsinore.sqlite + CH-VAT + R01–R28 verifiers (0.85627)",
      es: "Compuerta central Foster · 14 verificadores elsinore.sqlite + IVA-CH (0.85627)",
      de: "Zentrales Foster-Tor · 14 elsinore.sqlite- + CH-MWST-Prüfer (0.85627)",
      fr: "Socle Foster · 14 vérificateurs elsinore.sqlite + TVA-CH + R01–R28 (0.85627)",
      it: "Nucleo Foster · 14 verificatori elsinore.sqlite + IVA-CH + R01–R28 (0.85627)",
    },
  },
  {
    id: "multi-task",
    name: "Multi-Task Tuning",
    category: "Setup",
    frozen: "Task heads (optional)",
    trainable: "Shared weights across tasks",
    fosterStatus: "applied",
    mechanism: {
      en: "Trains shared representations across extraction, grounding, and classification simultaneously.",
      es: "Entrena pesos compartidos en extracción, anclaje y clasificación simultáneamente.",
      de: "Trainiert gemeinsame Gewichte über Extraktion, Verankerung und Klassifikation hinweg.",
      fr: "Entraîne un socle partagé sur l’extraction, l’ancrage et la décision simultanément.",
      it: "Addestra pesi condivisi su estrazione, ancoraggio e decisione in simultanea.",
    },
    fosterNote: {
      en: "Dual reader + auditor Apertus v1.5 (8B + 70B) across DE / FR / IT / EN",
      es: "Doble rol lector + auditor Apertus v1.5 (8B + 70B) en DE / FR / IT / EN",
      de: "Reader + Auditor auf Apertus v1.5 (8B + 70B) über DE / FR / IT / EN",
      fr: "Double rôle lecteur + auditeur Apertus v1.5 (8B + 70B) en DE / FR / IT / EN",
      it: "Doppio ruolo lettore + revisore Apertus v1.5 (8B + 70B) in DE / FR / IT / EN",
    },
  },
  {
    id: "federated",
    name: "Federated Tuning",
    category: "Setup",
    frozen: "Raw local invoices (locked)",
    trainable: "Weight updates Δw only",
    fosterStatus: "applied",
    mechanism: {
      en: "Organizations train locally behind their firewall and exchange only adapter updates; raw data stays on site.",
      es: "Cada entidad entrena localmente y comparte solo actualizaciones Δw; las facturas no salen.",
      de: "Training erfolgt lokal im Unternehmen; Rohrechnungen verlassen den Standort nie.",
      fr: "L’entraînement reste local sur site ; seules les mises à jour Δw circulent.",
      it: "L’addestramento avviene in sede; le fatture grezze non lasciano mai l’azienda.",
    },
    fosterNote: {
      en: "Sovereign on-premises Elsinore pilot · raw AP invoices never leave",
      es: "Piloto soberano en instalaciones · las facturas nunca salen",
      de: "Souveräner On-Premises-Pilot · Rechnungen bleiben vor Ort",
      fr: "Pilote souverain sur site · aucune facture brute n’est exportée",
      it: "Pilota sovrano on-premises · le fatture restano sempre in azienda",
    },
  },
];
