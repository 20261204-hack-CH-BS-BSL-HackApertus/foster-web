import nativeControls from "../../../public/evidence/decision-controls/native.json";

type Locale = "en" | "es" | "de" | "fr" | "it";
type Translation = Record<Locale, string>;

export interface Experiment {
  id: string;
  kind: "document" | "text" | "pending";
  title: Translation;
  detail: Translation;
  result: string;
  source?: string;
}

const evidenceRoot = "/evidence/598c1a8";
const invoiceReceipt = `${evidenceRoot}/pdf-cases.json`;
const promptReceipt = `${evidenceRoot}/text-cases.json`;
const nativeReceipt = "/evidence/decision-controls/native.json";
const { apertus_bf16: baseScore, foster_one: adapterScore } = nativeControls.model_scores;

export const experiments: Experiment[] = [
  {
    id: "absent-supplier-id",
    kind: "document",
    title: {
      en: "PDF · Missing supplier ID", es: "PDF · Sin identificador del proveedor",
      de: "PDF · Fehlende Lieferanten-ID", fr: "PDF · Identifiant fournisseur absent",
      it: "PDF · Identificativo fornitore assente",
    },
    detail: {
      en: "On this team-authored invoice, the OCR check removed an invented ID. All fields matched and Apertus correctly held payment.",
      es: "En esta factura del equipo, el control OCR descartó un identificador inventado. Todos los campos coincidieron y Apertus retuvo el pago correctamente.",
      de: "Bei dieser vom Team erstellten Rechnung verwarf die OCR-Prüfung eine erfundene ID. Alle Felder stimmten und Apertus hielt die Zahlung zu Recht zurück.",
      fr: "Sur cette facture créée par l’équipe, le contrôle OCR a écarté un identifiant inventé. Tous les champs correspondaient et Apertus a retenu le paiement à juste titre.",
      it: "Su questa fattura creata dal team, il controllo OCR ha scartato un identificativo inventato. Tutti i campi corrispondevano e Apertus ha correttamente sospeso il pagamento.",
    },
    result: "15/15 · 17.445 s",
    source: invoiceReceipt,
  },
  {
    id: "printed-supplier-id",
    kind: "document",
    title: {
      en: "PDF · Payable invoice", es: "PDF · Factura pagadera", de: "PDF · Zahlbare Rechnung",
      fr: "PDF · Facture à payer", it: "PDF · Fattura da pagare",
    },
    detail: {
      en: "On a second team-authored invoice, Apertus missed the printed supplier ID, added a country and incorrectly held payment.",
      es: "En una segunda factura del equipo, Apertus omitió el identificador impreso del proveedor, añadió un país y retuvo el pago por error.",
      de: "Auf der zweiten Teamrechnung überging Apertus die gedruckte Lieferanten-ID, ergänzte ein Land und hielt die Zahlung fälschlich zurück.",
      fr: "Sur une deuxième facture créée par l’équipe, Apertus a omis l’identifiant imprimé du fournisseur, ajouté un pays et retenu le paiement à tort.",
      it: "Su una seconda fattura del team, Apertus ha omesso l’identificativo stampato del fornitore, aggiunto un paese e sospeso erroneamente il pagamento.",
    },
    result: "13/15 · 21.575 s",
    source: invoiceReceipt,
  },
  {
    id: "joint-prompt",
    kind: "text",
    title: {
      en: "Apertus 8B · Single prompt", es: "Apertus 8B · Instrucción única", de: "Apertus 8B · Gemeinsamer Prompt",
      fr: "Apertus 8B · Requête unique", it: "Apertus 8B · Richiesta unica",
    },
    detail: {
      en: "With invoice and register together, one of eight text cases had all four fields and decision correct. Balanced decision accuracy was 12.5%.",
      es: "Con la factura y el registro juntos, uno de ocho casos de texto acertó los cuatro campos y la decisión. La exactitud balanceada de decisión fue del 12,5 %.",
      de: "Mit Rechnung und Register zusammen waren bei einem von acht Textfällen alle vier Felder und die Entscheidung richtig. Die balancierte Genauigkeit betrug 12,5 %.",
      fr: "Avec la facture et le registre réunis, un cas textuel sur huit avait les quatre champs et la décision corrects. L’exactitude équilibrée des décisions était de 12,5 %.",
      it: "Con fattura e registro insieme, in uno degli otto casi testuali i quattro campi e la decisione erano corretti. L’accuratezza bilanciata delle decisioni era del 12,5%.",
    },
    result: "1/8 · 12.5%",
    source: promptReceipt,
  },
  {
    id: "separated-prompt",
    kind: "text",
    title: {
      en: "Apertus 8B · Extraction then rules", es: "Apertus 8B · Extracción y reglas", de: "Apertus 8B · Extraktion mit anschließender Regelprüfung",
      fr: "Apertus 8B · Extraction puis règles", it: "Apertus 8B · Estrazione e regole",
    },
    detail: {
      en: "On the same eight text cases, Apertus read the invoice alone. Fixed register rules yielded the correct decision and all four fields in each case.",
      es: "En los mismos ocho casos de texto, Apertus leyó solo la factura. Con reglas fijas sobre el registro se acertaron la decisión y los cuatro campos en cada caso.",
      de: "In denselben acht Textfällen las Apertus nur die Rechnung. Mit festen Registerregeln stimmten in jedem Fall alle vier Felder und die Entscheidung.",
      fr: "Sur les huit mêmes cas textuels, Apertus a lu uniquement la facture. Avec les règles fixes du registre, la décision et les quatre champs étaient corrects à chaque fois.",
      it: "Sugli stessi otto casi testuali, Apertus ha letto solo la fattura. Con le regole fisse sul registro, la decisione e i quattro campi erano corretti in ogni caso.",
    },
    result: "8/8 · 100%",
    source: promptReceipt,
  },
  {
    id: "supplier-boxes",
    kind: "document",
    title: {
      en: "Supplier ID localization", es: "Localización del identificador del proveedor", de: "Lokalisierung der Lieferanten-ID",
      fr: "Localisation de l’identifiant fournisseur", it: "Posizione dell’identificativo fornitore",
    },
    detail: {
      en: "Across 32 held-out synthetic pages, the image reader located all 16 visible supplier boxes at IoU ≥ 0.75. Warm completion p95 was 533 ms.",
      es: "En 32 páginas sintéticas reservadas, el lector localizó los 16 recuadros visibles del proveedor con IoU ≥ 0,75. El p95 en caliente fue de 533 ms.",
      de: "Auf 32 zurückgehaltenen synthetischen Seiten fand der Bildleser alle 16 sichtbaren Lieferantenfelder bei IoU ≥ 0,75. Warm lag die p95-Laufzeit bei 533 ms.",
      fr: "Sur 32 pages synthétiques réservées au test, le lecteur a localisé les 16 zones fournisseur visibles avec une IoU ≥ 0,75. Le p95 à chaud était de 533 ms.",
      it: "Su 32 pagine sintetiche riservate al test, il lettore ha localizzato tutti i 16 riquadri fornitore visibili con IoU ≥ 0,75. Il p95 a caldo era di 533 ms.",
    },
    result: "16/16 · 533 ms",
    source: `${evidenceRoot}/grounding.json`,
  },
  {
    id: "apertus-bf16",
    kind: "text",
    title: { en: "Apertus 1.5 8B · BF16", es: "Apertus 1.5 8B · BF16", de: "Apertus 1.5 8B · BF16", fr: "Apertus 1.5 8B · BF16", it: "Apertus 1.5 8B · BF16" },
    detail: {
      en: "On the 16 synthetic text controls shared by all four models, unmodified Apertus on an H200 approved all eight payable cases and correctly held two of eight. Each case supplied invoice fields and register facts.",
      es: "En los 16 controles de texto sintéticos utilizados con los cuatro modelos, Apertus sin ajustar aprobó los ocho pagos procedentes y retuvo dos de los ocho que debía suspender. Se ejecutó en una H200 con los campos de factura y los datos del registro.",
      de: "Auf einer H200 gab das unveränderte Apertus in den 16 synthetischen Textfällen alle acht zahlbaren Rechnungen frei und stellte zwei von acht Zahlungen mit Sperrgrund zurück. Alle vier Modelle erhielten dieselben Rechnungsfelder und Registerangaben.",
      fr: "Sur les 16 cas textuels synthétiques communs aux quatre modèles, Apertus sans adaptation, exécuté sur H200, a autorisé les huit paiements dus et en a suspendu deux sur les huit à bloquer. Chaque cas fournissait les champs de facture et les données du registre.",
      it: "Nei 16 casi testuali sintetici condivisi dai quattro modelli, Apertus senza adattamento su H200 ha autorizzato tutti gli otto pagamenti dovuti e ne ha sospesi due degli otto da bloccare. Ogni caso forniva i campi della fattura e i dati del registro.",
    },
    result: `${baseScore.correct}/${baseScore.n}`,
    source: nativeReceipt,
  },
  {
    id: "foster-one",
    kind: "text",
    title: { en: "Foster-One", es: "Foster-One", de: "Foster-One", fr: "Foster-One", it: "Foster-One" },
    detail: {
      en: "A rank-one adapter trained on 32 cases from eight fictional issuers. On the same 16 controls from four other issuers, it approved all eight payable cases and correctly held three of eight. It corrected two base-model decisions and introduced one error.",
      es: "El adaptador de rango uno se entrenó con 32 casos de ocho emisores ficticios. En los mismos 16 controles de otros cuatro emisores, aprobó los ocho pagos procedentes y retuvo tres de los ocho que debía suspender. Corrigió dos decisiones del modelo base e introdujo un error.",
      de: "Der Rang-eins-Adapter lernte aus 32 Fällen von acht fiktiven Ausstellern. In denselben 16 Kontrollfällen von vier anderen Ausstellern gab er alle acht zahlbaren Rechnungen frei und stellte drei von acht Zahlungen mit Sperrgrund zurück. Er korrigierte zwei Basisentscheide und führte einen neuen Fehler ein.",
      fr: "L’adaptateur de rang un a appris sur 32 cas de huit émetteurs fictifs. Sur les mêmes 16 cas de quatre autres émetteurs, il a autorisé les huit paiements dus et en a suspendu trois sur les huit à bloquer. Il a corrigé deux décisions du modèle de base et introduit une erreur.",
      it: "L’adattatore di rango uno è stato addestrato su 32 casi di otto emittenti fittizi. Negli stessi 16 casi di altri quattro emittenti, ha autorizzato tutti gli otto pagamenti dovuti e ne ha sospesi tre degli otto da bloccare. Ha corretto due decisioni del modello di base e introdotto un errore.",
    },
    result: `${adapterScore.correct}/${adapterScore.n}`,
    source: nativeReceipt,
  },
  {
    id: "gemini-carbon",
    kind: "text",
    title: { en: "Gemini 4 Carbon", es: "Gemini 4 Carbon", de: "Gemini 4 Carbon", fr: "Gemini 4 Carbon", it: "Gemini 4 Carbon" },
    detail: {
      en: "On 16 team-authored text controls, the model correctly approved eight payments and held eight. HTTPS response time was 3.220 s at the median and 4.719 s at p95. Inputs contained the printed and register values.",
      es: "En 16 controles de texto del equipo, el modelo aprobó ocho pagos y retuvo ocho correctamente. La mediana del tiempo de respuesta HTTPS fue de 3,220 s y el p95 de 4,719 s. Los textos incluían los valores impresos y los del registro.",
      de: "Bei 16 Textfällen des Teams gab das Modell acht Zahlungen frei und stellte acht korrekt zurück. Die HTTPS-Antwortzeit lag im Median bei 3,220 s und beim 95. Perzentil bei 4,719 s. Gedruckte Werte und Registerdaten standen im Eingabetext.",
      fr: "Sur 16 cas textuels créés par l’équipe, le modèle a correctement autorisé huit paiements et en a suspendu huit. Le temps de réponse HTTPS médian était de 3,220 s, avec un p95 de 4,719 s. Les textes contenaient les valeurs imprimées et celles du registre.",
      it: "Su 16 controlli testuali del team, il modello ha correttamente approvato otto pagamenti e ne ha sospesi otto. Il tempo di risposta HTTPS mediano era di 3,220 s e il p95 di 4,719 s. I testi includevano i valori stampati e quelli del registro.",
    },
    result: "16/16 · p50 3.220 s",
    source: "/evidence/decision-controls/hosted.json",
  },
  {
    id: "gemini-decision-1",
    kind: "text",
    title: { en: "Gemini Decision 1", es: "Gemini Decision 1", de: "Gemini Decision 1", fr: "Gemini Decision 1", it: "Gemini Decision 1" },
    detail: {
      en: "On the same 16 synthetic texts, Decision 1 agreed with Carbon on every payment decision. HTTPS latency was 0.251 s at the median and 0.385 s at p95. Its probability predictions had a Brier score of 0.00207.",
      es: "En los mismos 16 textos sintéticos, Decision 1 coincidió con Carbon en cada decisión. La latencia HTTPS fue de 0,251 s en la mediana y de 0,385 s en el p95. La puntuación de Brier de las probabilidades fue de 0,00207.",
      de: "Bei denselben 16 synthetischen Texten stimmten alle Zahlungsentscheide von Decision 1 und Carbon überein. Die HTTPS-Latenz lag im Median bei 0,251 s und beim 95. Perzentil bei 0,385 s. Der Brier-Score der Wahrscheinlichkeiten betrug 0,00207.",
      fr: "Sur les mêmes 16 textes synthétiques, Decision 1 a pris les mêmes décisions que Carbon. La latence HTTPS médiane était de 0,251 s, avec un p95 de 0,385 s. Le score de Brier des probabilités valait 0,00207.",
      it: "Sugli stessi 16 testi sintetici, Decision 1 ha concordato con Carbon su ogni pagamento. La latenza HTTPS mediana era di 0,251 s e il p95 di 0,385 s. Il punteggio di Brier delle probabilità era 0,00207.",
    },
    result: "16/16 · p50 0.251 s",
    source: "/evidence/decision-controls/hosted.json",
  },
  {
    id: "organizer-pdf-controls",
    kind: "pending",
    title: {
      en: "Organizer PDF validation", es: "Validación con PDF del organizador",
      de: "Validierung mit Veranstalter-PDFs", fr: "Validation sur les PDF de l’organisateur",
      it: "Validazione sui PDF dell’organizzatore",
    },
    detail: {
      en: "Eight labeled organizer invoices were selected for the end-to-end PDF check. Overall field and payment scores await a verified result for every selected invoice.",
      es: "Se seleccionaron ocho facturas etiquetadas del organizador para comprobar todo el proceso desde el PDF. Las puntuaciones globales de campos y pagos requieren un resultado verificado para cada factura.",
      de: "Für die Prüfung des gesamten PDF-Ablaufs wurden acht beschriftete Rechnungen des Veranstalters ausgewählt. Gesamtwerte für Felder und Zahlungen stehen aus, bis für jede Rechnung ein geprüftes Ergebnis vorliegt.",
      fr: "Huit factures annotées de l’organisateur ont été retenues pour évaluer la chaîne de traitement des PDF. Les scores globaux des champs et des paiements attendent un résultat vérifié pour chaque facture.",
      it: "Per verificare l’intero flusso dai PDF sono state selezionate otto fatture etichettate dell’organizzatore. I punteggi complessivi per campi e pagamenti richiedono un risultato verificato per ogni fattura.",
    },
    result: "—",
  },
];
