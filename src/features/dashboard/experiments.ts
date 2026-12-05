import nativeControls from "../../../public/evidence/decision-controls/native.json";
import organizerT4 from "../../../public/evidence/decision-controls/organizer-t4.json";
import organizerPdfScore from "../../../public/evidence/organizer-pdf/score.json";
import { closedStudy } from "./three-method-status";

type Locale = "en" | "es" | "de" | "fr" | "it";
type Translation = Record<Locale, string>;

export interface Experiment {
  id: string;
  kind: "document" | "text" | "pending";
  title: Translation;
  detail: Translation;
  result: string | Translation;
  source?: string;
}

const evidenceRoot = "/evidence/598c1a8";
const invoiceReceipt = `${evidenceRoot}/pdf-cases.json`;
const promptReceipt = `${evidenceRoot}/text-cases.json`;
const nativeReceipt = "/evidence/decision-controls/native.json";
const { apertus_bf16: baseScore, foster_one: adapterScore } = nativeControls.model_scores;
const t4Receipt = "/evidence/decision-controls/organizer-t4.json";
const { synthetic_controls: syntheticT4, organizer_holdout: heldOutT4 } = organizerT4;

export const experiments: Experiment[] = [
  ...closedStudy,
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
    id: "t4-synthetic-decisions",
    kind: "text",
    title: {
      en: "T4 NF4 · Team-written payment cases", es: "T4 NF4 · Casos de pago creados por el equipo",
      de: "T4 NF4 · Zahlungsfälle des Teams", fr: "T4 NF4 · Cas de paiement créés par l’équipe",
      it: "T4 NF4 · Casi di pagamento creati dal team",
    },
    detail: {
      en: "Apertus and the organizer-trained Foster-One adapter ran on a Tesla T4 with the same 16 team-written text cases. Both approved all eight payable cases. The base model correctly held one of eight payments requiring review. The adapter held none.",
      es: "Apertus y Foster-One con el adaptador entrenado con datos del organizador se ejecutaron en una Tesla T4 con los mismos 16 textos del equipo. Ambos aprobaron los ocho pagos procedentes. El modelo base retuvo uno de los ocho pagos que requerían revisión y el adaptador no retuvo ninguno.",
      de: "Apertus und der mit Veranstalterdaten trainierte Foster-One-Adapter bearbeiteten auf einer Tesla T4 dieselben 16 Textfälle des Teams. Beide gaben alle acht fälligen Zahlungen frei. Das Basismodell stellte eine von acht prüfpflichtigen Zahlungen zurück, der Adapter keine.",
      fr: "Apertus et Foster-One, adapté avec les données de l’organisateur, ont traité sur Tesla T4 les mêmes 16 cas textuels créés par l’équipe. Tous deux ont approuvé les huit paiements dus. Le modèle de base a suspendu un des huit paiements à vérifier, et l’adaptateur aucun.",
      it: "Apertus e Foster-One con l’adattatore addestrato sui dati dell’organizzatore hanno elaborato su Tesla T4 gli stessi 16 casi testuali del team. Entrambi hanno approvato tutti gli otto pagamenti dovuti. Il modello base ha sospeso uno degli otto pagamenti da verificare, l’adattatore nessuno.",
    },
    result: `${syntheticT4.base.correct}/${syntheticT4.base.cases} → ${syntheticT4.foster_one.correct}/${syntheticT4.foster_one.cases}`,
    source: t4Receipt,
  },
  {
    id: "t4-organizer-decisions",
    kind: "text",
    title: {
      en: "T4 NF4 · Held-out organizer invoices", es: "T4 NF4 · Facturas del organizador reservadas para evaluación",
      de: "T4 NF4 · Zurückgehaltene Rechnungen des Veranstalters", fr: "T4 NF4 · Factures de l’organisateur réservées à l’évaluation",
      it: "T4 NF4 · Fatture dell’organizzatore riservate alla valutazione",
    },
    detail: {
      en: "Training used annotations and register data for 64 organizer invoices. On 32 other invoices from 14 held-out issuer groups, correct holds rose from 2/16 to 7/16 and correct approvals fell from 16/16 to 10/16. This check supplied the fields directly and scored the payment decision.",
      es: "El entrenamiento usó anotaciones y datos del registro de 64 facturas del organizador. En otras 32 facturas de 14 grupos de emisores reservados, las retenciones correctas subieron de 2/16 a 7/16 y las aprobaciones correctas bajaron de 16/16 a 10/16. La prueba proporcionó los campos directamente y puntuó la decisión de pago.",
      de: "Das Training nutzte Annotationen und Registerdaten zu 64 Rechnungen des Veranstalters. Bei 32 weiteren Rechnungen aus 14 zurückgehaltenen Ausstellergruppen stieg die Zahl korrekter Rückstellungen von 2/16 auf 7/16. Korrekte Freigaben sanken von 16/16 auf 10/16. Die Prüfung gab die Felder vor und bewertete die Zahlungsentscheidung.",
      fr: "L’entraînement a utilisé les annotations et les données du registre de 64 factures de l’organisateur. Sur 32 autres factures de 14 groupes d’émetteurs réservés à l’évaluation, les suspensions correctes sont passées de 2/16 à 7/16 et les autorisations correctes de 16/16 à 10/16. Le test a fourni les champs directement et évalué la décision de paiement.",
      it: "Per l’addestramento sono stati usati annotazioni e dati del registro di 64 fatture dell’organizzatore. Su altre 32 fatture di 14 gruppi di emittenti riservati alla valutazione, i blocchi corretti sono saliti da 2/16 a 7/16 e le approvazioni corrette sono scese da 16/16 a 10/16. La prova ha fornito direttamente i campi e valutato la decisione di pagamento.",
    },
    result: `${heldOutT4.base.correct}/${heldOutT4.base.cases} → ${heldOutT4.foster_one.correct}/${heldOutT4.foster_one.cases}`,
    source: t4Receipt,
  },
  {
    id: "organizer-pdf-controls",
    kind: "document",
    title: {
      en: "Organizer PDF controls · Official scorer", es: "Controles PDF del organizador · Evaluador oficial",
      de: "Kontrollrechnungen des Veranstalters · Offizielles Bewertungsprogramm", fr: "PDF témoins de l’organisateur · Évaluateur officiel",
      it: "PDF di controllo dell’organizzatore · Valutatore ufficiale",
    },
    detail: {
      en: "On eight preselected PDFs from the organizer’s labeled training set, weighted field accuracy was 61.44% and balanced payment decision accuracy was 50.00%. Foster held all eight, correctly holding 4/4 and approving 0/4 payable invoices. The official scorer multiplied the two metrics to give 0.3072.",
      es: "En ocho PDF preseleccionados del conjunto de entrenamiento etiquetado del organizador, la exactitud ponderada de los campos fue del 61,44 % y la exactitud equilibrada de las decisiones de pago fue del 50,00 %. Foster retuvo los ocho pagos. Retuvo correctamente 4/4 y aprobó 0/4 de los pagos procedentes. El evaluador oficial multiplicó las dos métricas y obtuvo 0,3072.",
      de: "Bei acht vorab ausgewählten, annotierten Trainingsrechnungen des Veranstalters lag die gewichtete Feldgenauigkeit bei 61,44 % und die balancierte Genauigkeit der Zahlungsentscheide bei 50,00 %. Foster stellte alle acht Zahlungen zurück. Es hielt 4/4 Zahlungen zu Recht zurück und gab 0/4 fällige Zahlungen frei. Das offizielle Bewertungsprogramm multiplizierte beide Werte und ergab 0,3072.",
      fr: "Sur huit PDF présélectionnés parmi les factures d’entraînement annotées de l’organisateur, l’exactitude pondérée des champs a atteint 61,44 % et l’exactitude équilibrée des décisions de paiement 50,00 %. Foster a suspendu tous les paiements. Il a correctement bloqué 4/4 paiements et autorisé 0/4 paiements dus. L’évaluateur officiel a multiplié les deux mesures pour obtenir 0,3072.",
      it: "Su otto PDF preselezionati tra le fatture annotate di addestramento dell’organizzatore, l’accuratezza ponderata dei campi è stata del 61,44% e l’accuratezza bilanciata delle decisioni di pagamento del 50,00%. Foster ha sospeso tutti gli otto pagamenti. Ha bloccato correttamente 4/4 pagamenti e approvato 0/4 pagamenti dovuti. Il valutatore ufficiale ha moltiplicato le due misure, ottenendo 0,3072.",
    },
    result: organizerPdfScore.metrics.product.toFixed(4),
    source: "/evidence/organizer-pdf/score.json",
  },
  {
    id: "supplier-extraction-holdout",
    kind: "document",
    title: {
      en: "24 new suppliers · Printed UID and IBAN", es: "24 proveedores nuevos · UID e IBAN impresos",
      de: "24 neue Lieferanten · Gedruckte UID und IBAN", fr: "24 nouveaux fournisseurs · IDE et IBAN imprimés",
      it: "24 nuovi fornitori · IDI e IBAN stampati",
    },
    detail: {
      en: "Each method processed one labeled PDF per previously unused supplier. Both held all 24 payments, including all 3 payable invoices and all 21 that required a hold. The product score gained 0.02163, below the preregistered 0.025 target. With only three payable cases, the study could not run its planned bootstrap analysis, which required five per class. The team made no Kaggle submission for this experiment.",
      es: "Cada método procesó un PDF etiquetado de cada proveedor reservado para esta prueba. Ambos retuvieron los 24 pagos, tanto los 3 que debían pagarse como los 21 que debían retenerse. La puntuación combinada mejoró 0,02163 y quedó por debajo del objetivo prefijado de 0,025. El análisis por remuestreo exigía cinco casos por clase y solo había tres facturas pagaderas. El equipo no presentó este experimento a Kaggle.",
      de: "Beide Verfahren verarbeiteten je eine annotierte PDF-Rechnung von jedem bisher ungenutzten Lieferanten. Beide stellten alle 24 Zahlungen zurück, einschliesslich der 3 zahlbaren Rechnungen und der 21 berechtigten Rückstellungen. Der Gesamtwert stieg um 0,02163 und blieb unter dem vorab festgelegten Ziel von 0,025. Bei nur drei zahlbaren Fällen konnte die geplante Bootstrap-Auswertung mit mindestens fünf Fällen je Klasse nicht durchgeführt werden. Das Team reichte diesen Versuch bei Kaggle nicht ein.",
      fr: "Chaque méthode a traité un PDF annoté par fournisseur jusque-là réservé. Les deux méthodes ont bloqué les 24 paiements, dont 3 étaient dus et 21 devaient être suspendus. Le gain de 0,02163 du score combiné est inférieur au seuil de 0,025 fixé à l’avance. Avec trois factures à payer, le minimum de cinq cas par classe requis pour l’analyse par rééchantillonnage n’était pas atteint. L’équipe n’a soumis aucun résultat de cet essai à Kaggle.",
      it: "Ciascun metodo ha elaborato un PDF annotato per ciascun fornitore riservato a questa prova. Entrambi hanno bloccato tutti i 24 pagamenti, compresi i 3 dovuti e i 21 da sospendere. Il punteggio complessivo è aumentato di 0,02163, al di sotto della soglia prefissata di 0,025. Con sole tre fatture da pagare non è stato possibile eseguire l’analisi bootstrap, che richiedeva cinque casi per classe. Il team non ha inviato a Kaggle i risultati di questa prova.",
    },
    result: { en: "Inconclusive", es: "No concluyente", de: "Nicht schlüssig", fr: "Non concluant", it: "Inconcludente" },
    source: "/evidence/supplier-holdout/assessment.json",
  },
  {
    id: "native-70b-decisions",
    kind: "document",
    title: {
      en: "Payment decisions · Apertus 8B and 70B", es: "Decisiones de pago · Apertus 8B y 70B",
      de: "Zahlungsentscheide · Apertus 8B und 70B", fr: "Décisions de paiement · Apertus 8B et 70B",
      it: "Decisioni di pagamento · Apertus 8B e 70B",
    },
    detail: {
      en: "Both runs used the same eight labeled development PDFs and the same corrected fields. Switching the model checkpoint and prompt together recovered all four payable invoices but introduced three false approvals. The official scorer describes this replay only. It produced no new Kaggle score and triggered no payments.",
      es: "Ambas pruebas reutilizaron los mismos ocho PDF de desarrollo etiquetados y los mismos campos corregidos. Al cambiar a la vez los pesos del modelo y las instrucciones, se aprobaron las cuatro facturas que debían pagarse, pero también se aprobaron tres por error. El evaluador oficial solo describe esta repetición. No se obtuvo una nueva puntuación en Kaggle ni se efectuaron pagos.",
      de: "Beide Läufe verwendeten dieselben acht bereits ausgewerteten, annotierten Entwicklungsrechnungen und dieselben korrigierten Felder. Mit den neuen Modellgewichten und dem zugleich geänderten Prompt wurden alle vier fälligen Zahlungen korrekt und drei weitere fälschlich freigegeben. Die offizielle Bewertungssoftware beschreibt nur diese Wiederholung. Es gab weder eine neue Kaggle-Wertung noch tatsächliche Zahlungen.",
      fr: "Les deux essais ont repris les huit mêmes PDF de développement annotés et les mêmes champs corrigés. Changer à la fois les poids du modèle et la consigne a permis d’autoriser les quatre paiements dus, mais a aussi entraîné trois autorisations erronées. Le score officiel décrit uniquement cette répétition. Aucun nouveau score Kaggle ni aucun paiement réel n’en a résulté.",
      it: "Le due prove hanno riutilizzato gli stessi otto PDF di sviluppo annotati e gli stessi campi corretti. Cambiando insieme i pesi del modello e le istruzioni, sono stati approvati tutti e quattro i pagamenti dovuti, ma anche tre pagamenti per errore. Il valutatore ufficiale descrive solo questa ripetizione. Non è stato ottenuto un nuovo punteggio Kaggle né è stato eseguito alcun pagamento.",
    },
    result: {
      en: "0.33125 → 0.4140625", es: "0,33125 → 0,4140625", de: "0,33125 → 0,4140625",
      fr: "0,33125 → 0,4140625", it: "0,33125 → 0,4140625",
    },
    source: "/evidence/native-70b/assessment.json",
  },
  {
    id: "native-70b-historical24",
    kind: "document",
    title: {
      en: "70B payment decisions · 24 previously reviewed invoices",
      es: "Decisiones de pago de 70B · 24 facturas ya revisadas",
      de: "Zahlungsentscheide mit 70B · 24 bereits geprüfte Rechnungen",
      fr: "Décisions de paiement de 70B · 24 factures déjà examinées",
      it: "Decisioni di pagamento di 70B · 24 fatture già esaminate",
    },
    detail: {
      en: "In this retrospective replay, 70B falsely approved 19 of 21 invoices that required a hold. Holding every payment had produced zero false approvals. With the same extracted fields, 70B recovered all three payable invoices, but correct decisions fell from 21/24 to 5/24. The replay generated no new Kaggle score or live payment.",
      es: "En esta evaluación retrospectiva, 70B aprobó por error 19 de las 21 facturas que debían retenerse. Retener todos los pagos había evitado las aprobaciones erróneas. Con los mismos campos extraídos, 70B recuperó las tres facturas pagaderas, pero las decisiones correctas bajaron de 21/24 a 5/24. No se obtuvo una nueva puntuación de Kaggle ni se efectuaron pagos.",
      de: "Bei dieser rückblickenden Auswertung gab 70B 19 von 21 Zahlungen mit Sperrgrund fälschlich frei. Bei durchgehender Rückstellung hatte es keine Fehlfreigaben gegeben. Mit denselben extrahierten Feldern gab 70B alle drei fälligen Zahlungen korrekt frei, doch die Zahl richtiger Entscheide sank von 21/24 auf 5/24. Es gab keine neue Kaggle-Wertung und keine tatsächlichen Zahlungen.",
      fr: "Lors de cette évaluation rétrospective, 70B a autorisé à tort 19 des 21 paiements à suspendre. Le blocage systématique n’avait entraîné aucune autorisation erronée. Avec les mêmes champs extraits, 70B a autorisé les trois paiements dus, mais le nombre de décisions correctes est passé de 21/24 à 5/24. Cet essai n’a produit aucun nouveau score Kaggle ni paiement réel.",
      it: "In questa valutazione retrospettiva, 70B ha approvato per errore 19 dei 21 pagamenti da bloccare. Il blocco di tutti i pagamenti non aveva prodotto approvazioni errate. Con gli stessi campi estratti, 70B ha approvato tutti e tre i pagamenti dovuti, ma le decisioni corrette sono scese da 21/24 a 5/24. La prova non ha generato un nuovo punteggio Kaggle o pagamenti reali.",
    },
    result: {
      en: "19/21 false approvals", es: "19/21 aprobaciones erróneas", de: "19/21 Fehlfreigaben",
      fr: "19/21 autorisations erronées", it: "19/21 approvazioni errate",
    },
    source: "/evidence/native-70b/historical24.json",
  },
  {
    id: "foster-one-focused32",
    kind: "document",
    title: {
      en: "Foster-One · Historical payment decisions",
      es: "Foster-One · Decisiones de pago históricas",
      de: "Foster-One · Frühere Zahlungsentscheide",
      fr: "Foster-One · Décisions de paiement historiques",
      it: "Foster-One · Decisioni di pagamento storiche",
    },
    detail: {
      en: "On 24 previously examined invoices from 24 suppliers, only three were payable. Foster-One correctly approved two and held 20 of the 21 that required a hold. Raw Apertus 8B approved all three payables and ten payments in error. The second comparison uses eight previously examined controls with corrected fields. A human reviewer authorizes payments.",
      es: "Solo tres de las 24 facturas ya examinadas, una por proveedor, debían pagarse. Foster-One aprobó correctamente dos y retuvo 20 de las 21 que debían retenerse. Apertus 8B sin adaptador aprobó las tres pagaderas y diez pagos por error. La segunda comparación usa ocho controles ya examinados con campos corregidos. Una persona autoriza los pagos tras revisarlos.",
      de: "Von 24 bereits geprüften Rechnungen unterschiedlicher Lieferanten waren nur drei zahlbar. Foster-One gab zwei korrekt frei und stellte 20 der 21 zu sperrenden Rechnungen korrekt zurück. Apertus 8B ohne Adapter gab alle drei zahlbaren Rechnungen und zehn weitere irrtümlich frei. Der zweite Vergleich nutzt acht bereits geprüfte Kontrollrechnungen mit korrigierten Feldern. Eine Fachperson prüft und bewilligt Zahlungen.",
      fr: "Sur 24 factures déjà examinées de 24 fournisseurs, seules trois étaient à payer. Foster-One en a approuvé deux et a retenu 20 des 21 paiements à suspendre. Apertus 8B sans adaptateur a approuvé les trois paiements dus et dix autres à tort. La seconde comparaison porte sur huit factures témoins déjà examinées dont les champs ont été corrigés. Une personne autorise les paiements après vérification.",
      it: "Su 24 fatture già esaminate di 24 fornitori, solo tre erano da pagare. Foster-One ne ha approvate due e ha sospeso 20 dei 21 pagamenti da bloccare. Apertus 8B senza adattatore ha approvato tutti e tre i pagamenti dovuti e altri dieci per errore. Il secondo confronto usa otto fatture di controllo già esaminate con campi corretti. Una persona autorizza i pagamenti dopo averli verificati.",
    },
    result: {
      en: "1/21 false approvals", es: "1/21 aprobaciones indebidas", de: "1/21 Fehlfreigaben",
      fr: "1/21 approbations erronées", it: "1/21 approvazioni errate",
    },
    source: "/evidence/decision-controls/foster-one-focused32.json",
  },
];
