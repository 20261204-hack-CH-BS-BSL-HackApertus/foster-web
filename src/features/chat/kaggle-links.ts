export const submissionsUrl = "/evidence/kaggle/submissions.json";
export const originalPublicScoreUrl = "/evidence/kaggle/public-score.json";
export const waveReceiptUrl = "/evidence/kaggle/wave-provenance.json";

export const kaggleLinks = {
  en: {
    history: "Submission history and leaderboard observations",
    original: "Original public leaderboard receipt",
    waves: "Foster’s dated Wave 1–3 method record",
    methods: "Foster’s submission method record",
    ranked: "Submission ranked by Kaggle · method reported by Foster",
    scope: (at: string, practice: number) => `Foster’s method record (${at}) lists ${practice} late practice entries outside both rankings and no on-time LoRA submission. Which invoices reached the 70B model and whether its decisions were correct remain independently unverified. Foster reports recovering 73 invoice-number headers. Field-level accuracy and the effect on the score were not independently measured.`,
    audit: (at: string, count: number) => `A separate audit (${at}) matched ${count} retained team CSVs to Foster’s recorded SHA-256 hashes. Kaggle supplied no file checksum.`,
  },
  es: {
    history: "Historial de envíos y consultas de la clasificación",
    original: "Registro original de la clasificación pública",
    waves: "Registro fechado de Foster sobre los métodos de las olas 1 a 3",
    methods: "Registro de métodos de envío de Foster",
    ranked: "Envío clasificado por Kaggle · método descrito por Foster",
    scope: (at: string, practice: number) => `El registro de métodos de Foster (${at}) recoge ${practice} envíos de práctica fuera de plazo, excluidos de ambas clasificaciones. No recoge ningún envío LoRA dentro del plazo. Sigue pendiente verificar de forma independiente qué facturas se enviaron al modelo 70B y si sus decisiones fueron correctas. Foster afirma haber recuperado 73 números de factura en las cabeceras. No se midieron de forma independiente ni la exactitud de esos campos ni su efecto en la puntuación.`,
    audit: (at: string, count: number) => `En una comprobación separada (${at}), las huellas SHA-256 de ${count} archivos CSV conservados por el equipo coincidieron con las registradas por Foster. Kaggle no proporcionó sumas de verificación de los archivos.`,
  },
  de: {
    history: "Einreichungen und Ranglistenstände",
    original: "Erster Nachweis der öffentlichen Rangliste",
    waves: "Fosters datierter Methodenbericht zu den Wellen 1 bis 3",
    methods: "Fosters Nachweis zu den Methoden der Einreichungen",
    ranked: "Von Kaggle gewertete Einreichung · Methode laut Foster",
    scope: (at: string, practice: number) => `Fosters Methodennachweis (${at}) nennt ${practice} Übungseinreichungen nach Fristablauf, die in keiner der beiden Ranglisten zählen. Er führt keine fristgerechte LoRA-Einreichung auf. Welche Rechnungen an das 70B-Modell gingen und ob dessen Entscheidungen richtig waren, wurde bislang nicht unabhängig geprüft. Foster gibt an, 73 Rechnungsnummern aus Kopfzeilen rekonstruiert zu haben. Die Genauigkeit dieser Felder und der Einfluss auf die Punktzahl wurden nicht unabhängig gemessen.`,
    audit: (at: string, count: number) => `Eine separate Prüfung (${at}) bestätigte, dass die SHA-256-Prüfsummen von ${count} aufbewahrten CSV-Dateien mit Fosters Aufzeichnungen übereinstimmen. Kaggle stellte keine Dateiprüfsumme bereit.`,
  },
  fr: {
    history: "Historique des soumissions et relevés du classement",
    original: "Premier relevé du classement public",
    waves: "Relevé daté de Foster sur les méthodes des vagues 1 à 3",
    methods: "Relevé des méthodes de soumission de Foster",
    ranked: "Soumission classée par Kaggle · méthode déclarée par Foster",
    scope: (at: string, practice: number) => `Le relevé des méthodes de Foster (${at}) recense ${practice} essais hors délai, exclus des deux classements, et ne mentionne aucune soumission LoRA dans les délais. Les factures transmises au modèle 70B et la justesse de ses décisions restent à confirmer de manière indépendante. Foster indique avoir récupéré 73 numéros de facture dans les en-têtes. L’exactitude de ces champs et leur effet sur le score n’ont pas fait l’objet d’une mesure indépendante.`,
    audit: (at: string, count: number) => `Un contrôle distinct (${at}) a confirmé que les empreintes SHA-256 de ${count} fichiers CSV conservés par l’équipe correspondaient à celles consignées par Foster. Kaggle n’a fourni aucune somme de contrôle des fichiers.`,
  },
  it: {
    history: "Cronologia degli invii e rilevazioni della classifica",
    original: "Prima rilevazione della classifica pubblica",
    waves: "Registro datato di Foster sui metodi delle ondate da 1 a 3",
    methods: "Registro dei metodi di invio di Foster",
    ranked: "Invio classificato da Kaggle · metodo dichiarato da Foster",
    scope: (at: string, practice: number) => `Il registro dei metodi di Foster (${at}) riporta ${practice} invii di prova dopo la scadenza, esclusi da entrambe le classifiche, e nessun invio LoRA entro il termine. Resta da verificare in modo indipendente quali fatture siano state inviate al modello 70B e se le sue decisioni fossero corrette. Foster riferisce di aver recuperato 73 numeri di fattura nelle intestazioni. L’accuratezza di questi campi e il loro effetto sul punteggio non sono stati misurati in modo indipendente.`,
    audit: (at: string, count: number) => `Una verifica separata (${at}) ha confermato che le impronte SHA-256 di ${count} file CSV conservati dalla squadra corrispondevano a quelle registrate da Foster. Kaggle non ha fornito somme di controllo dei file.`,
  },
};
