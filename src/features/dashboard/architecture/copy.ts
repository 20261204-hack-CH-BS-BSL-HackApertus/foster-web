import type { Locale } from "@/features/shell/preferences";

export const destinations = [
  { id: "device", href: "#explorer" },
  { id: "checks", href: "#pipeline" },
  { id: "companion", href: "/chat" },
  { id: "review", href: "#review" },
] as const;

type Step = { title: string; body: string; action: string };
type Copy = {
  section: string;
  title: string;
  steps: Record<(typeof destinations)[number]["id"], Step>;
};

export const architectureCopy: Record<Locale, Copy> = {
  en: {
    section: "Architecture",
    title: "Where invoice data goes",
    steps: {
      device: {
        title: "Review files on this device",
        body: "The CSV you select and any PDF or image you match to an invoice stay in your browser. You can check the source and export your decisions from the invoice explorer.",
        action: "Open the invoice explorer",
      },
      checks: {
        title: "Trace the published PDF checks",
        body: "For two invoices the team created, the published report shows which fields matched the expected values after OCR, which supplier checks passed, and whether the model proposed paying or holding each invoice.",
        action: "Inspect a PDF trace",
      },
      companion: {
        title: "Ask Apertus about the evidence",
        body: "When you send a question, Foster sends your recent messages and selected public evidence to Apertus through Keera. The chat links to the source. If you enable live speaker analysis, a separate private Nemotron service marks when anonymous speakers talk or overlap.",
        action: "Open the companion",
      },
      review: {
        title: "Verify a payment proposal",
        body: "Apertus can propose a decision for a demo invoice. You can add a note, accept the proposal or request a revision. The private Rust service records your decision against that proposal version in your signed session’s history for the invoice.",
        action: "Open live review",
      },
    },
  },
  es: {
    section: "Arquitectura",
    title: "Adónde van los datos de las facturas",
    steps: {
      device: {
        title: "Revisar archivos en este dispositivo",
        body: "El CSV que seleccionas y los PDF o imágenes que asocias a una factura se quedan en tu navegador. En el explorador puedes consultar el original y exportar tus decisiones.",
        action: "Abrir el explorador de facturas",
      },
      checks: {
        title: "Consultar las comprobaciones de los PDF",
        body: "El informe público de dos facturas creadas por el equipo muestra qué campos coincidieron con los valores esperados tras el OCR, qué comprobaciones del proveedor se superaron y si el modelo propuso pagar o retener el pago.",
        action: "Ver las comprobaciones de un PDF",
      },
      companion: {
        title: "Preguntar a Apertus por las pruebas",
        body: "Cuando envías una pregunta, Foster transmite a Apertus tus mensajes recientes y las pruebas públicas seleccionadas a través de Keera. El chat enlaza la fuente. Si activas el análisis de voz en directo, un servicio privado con Nemotron marca cuándo habla cada persona y cuándo se solapan sus voces, con identificadores anónimos.",
        action: "Abrir el asistente",
      },
      review: {
        title: "Verificar una propuesta de pago",
        body: "Apertus puede proponer una decisión sobre una factura de ejemplo. Puedes añadir una nota, aceptar la propuesta o pedir una revisión. El servicio privado en Rust vincula tu decisión con esa versión de la propuesta en el historial de la factura de tu sesión firmada.",
        action: "Abrir la revisión en directo",
      },
    },
  },
  de: {
    section: "Architektur",
    title: "Wohin gehen die Rechnungsdaten?",
    steps: {
      device: {
        title: "Dateien auf diesem Gerät prüfen",
        body: "Die ausgewählte CSV-Datei und die zugehörigen PDFs oder Bilder bleiben in Ihrem Browser. Dort können Sie die Originalbelege prüfen und Ihre Entscheidungen exportieren.",
        action: "Rechnungen durchsuchen",
      },
      checks: {
        title: "Die veröffentlichten PDF-Prüfungen nachvollziehen",
        body: "Für zwei vom Team erstellte Rechnungen zeigt der öffentliche Bericht, welche Felder nach der Texterkennung mit den Sollwerten übereinstimmten, welche Lieferantenprüfungen erfolgreich waren und ob das Modell die Zahlung freigeben oder zurückstellen wollte.",
        action: "Prüfverlauf einer PDF-Rechnung ansehen",
      },
      companion: {
        title: "Apertus zu den Belegen befragen",
        body: "Wenn Sie eine Frage senden, übermittelt Foster Ihre letzten Nachrichten und die ausgewählten öffentlichen Belege über Keera an Apertus. Der Chat verlinkt die Quelle. Auf Wunsch markiert ein separater privater Nemotron-Dienst mit anonymen Kennungen, wann Personen sprechen und wann sich ihre Stimmen überschneiden.",
        action: "Assistenten öffnen",
      },
      review: {
        title: "Einen Zahlungsvorschlag prüfen",
        body: "Apertus kann für eine Beispielrechnung eine Entscheidung vorschlagen. Sie können einen Hinweis ergänzen, den Vorschlag annehmen oder eine Überarbeitung verlangen. Der private Rust-Dienst speichert Ihre Entscheidung zur geprüften Version im Rechnungsverlauf Ihrer signierten Sitzung.",
        action: "Live-Prüfung öffnen",
      },
    },
  },
  fr: {
    section: "Architecture",
    title: "Où vont les données des factures ?",
    steps: {
      device: {
        title: "Vérifier les fichiers sur cet appareil",
        body: "Le fichier CSV et les PDF ou images que vous associez à une facture restent dans votre navigateur. Vous pouvez y consulter la pièce d’origine et exporter vos décisions.",
        action: "Ouvrir l’explorateur de factures",
      },
      checks: {
        title: "Consulter les contrôles des PDF publiés",
        body: "Pour deux factures créées par l’équipe, le rapport public indique quels champs correspondent aux valeurs attendues après la reconnaissance de texte, quels contrôles du fournisseur ont abouti et si le modèle a proposé de payer ou de suspendre le paiement.",
        action: "Voir les contrôles d’un PDF",
      },
      companion: {
        title: "Interroger Apertus sur les pièces justificatives",
        body: "Quand vous posez une question, Foster transmet vos échanges récents et les éléments publics sélectionnés à Apertus via Keera. Le chat fournit le lien vers la source. Si vous activez l’analyse vocale en direct, un service privé distinct utilise Nemotron pour horodater les prises de parole et leurs chevauchements avec des identifiants anonymes.",
        action: "Ouvrir l’assistant",
      },
      review: {
        title: "Vérifier une proposition de paiement",
        body: "Apertus peut proposer une décision pour une facture de démonstration. Vous pouvez ajouter une note, accepter la proposition ou demander sa révision. Le service privé en Rust enregistre votre décision pour cette version de la proposition dans l’historique de la facture propre à votre session signée.",
        action: "Ouvrir la vérification en direct",
      },
    },
  },
  it: {
    section: "Architettura",
    title: "Dove vanno i dati delle fatture",
    steps: {
      device: {
        title: "Verifica i file su questo dispositivo",
        body: "Il CSV che selezioni e i PDF o le immagini che associ a una fattura restano nel browser. Puoi consultare il documento originale ed esportare le tue decisioni da Esplora fatture.",
        action: "Apri Esplora fatture",
      },
      checks: {
        title: "Consulta i controlli sui PDF pubblicati",
        body: "Per due fatture create dal team, il rapporto pubblico indica quali campi corrispondono ai valori attesi dopo l’OCR, quali controlli sul fornitore sono stati superati e se il modello ha proposto di pagare o sospendere il pagamento.",
        action: "Esamina i controlli su un PDF",
      },
      companion: {
        title: "Chiedi ad Apertus come leggere i risultati",
        body: "Quando invii una domanda, Foster trasmette ad Apertus tramite Keera i messaggi recenti e i dati pubblici selezionati. La chat contiene il collegamento alla fonte. Se attivi l’analisi vocale in diretta, un servizio privato separato usa Nemotron per indicare con etichette anonime quando ciascuna voce parla e quando le voci si sovrappongono.",
        action: "Apri l’assistente",
      },
      review: {
        title: "Verifica una proposta di pagamento",
        body: "Apertus può proporre una decisione per una fattura di esempio. Puoi aggiungere una nota, accettare la proposta o chiederne la revisione. Il servizio privato in Rust associa la tua decisione a quella versione della proposta nello storico della fattura per la tua sessione firmata.",
        action: "Apri la verifica in diretta",
      },
    },
  },
};
