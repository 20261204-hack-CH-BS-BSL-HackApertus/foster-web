import type { Locale } from "./protocol";

export type SlashCommandId = "status" | "waves" | "formula" | "cases" | "benchmark" | "dataset" | "clear";

export type MentionId =
  | "wave3-top1"
  | "wave13-master"
  | "foster-one"
  | "apertus-70b"
  | "elsinore-sqlite"
  | "dataset-400"
  | "nemotron-diarization"
  | "en-match"
  | "en-account"
  | "de-match"
  | "de-paid"
  | "fr-match"
  | "fr-total"
  | "it-match"
  | "it-absent";

export type FormulaProfileId = "wave3-dual" | "foster-one" | "apertus-8b";

export interface PopoverEntry {
  id: string;
  token: string;
  kind: "/" | "@";
  section: string;
  title: string;
  description: string;
  pill: string;
  executeImmediately?: boolean;
}

export interface FormulaProfile {
  id: FormulaProfileId;
  shortLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  promptHint: string;
}

export interface SamplePrompt {
  id: string;
  label: string;
  prompt: string;
  tag: string;
}

export interface TriggerToken {
  kind: "/" | "@";
  token: string;
  query: string;
  start: number;
  end: number;
}

const sectionTitles: Record<Locale, {
  telemetry: string;
  evidence: string;
  session: string;
  models: string;
  ledger: string;
  cases: string;
}> = {
  en: {
    telemetry: "TELEMETRY & FORMULA",
    evidence: "EVIDENCE & BENCHMARKS",
    session: "SESSION CONTROL",
    models: "SOVEREIGN MODELS & WAVES",
    ledger: "LEDGER & CORPUS",
    cases: "SYNTHETIC INVOICE CASES",
  },
  es: {
    telemetry: "TELEMETRÍA Y FÓRMULA",
    evidence: "EVIDENCIAS Y EVALUACIONES",
    session: "CONTROL DE SESIÓN",
    models: "MODELOS SOBERANOS Y OLAS",
    ledger: "REGISTRO Y CORPUS",
    cases: "CASOS DE FACTURA SINTÉTICOS",
  },
  de: {
    telemetry: "TELEMETRIE & FORMEL",
    evidence: "NACHWEISE & BENCHMARKS",
    session: "SITZUNGSSTEUERUNG",
    models: "SOUVERÄNE MODELLE & WELLEN",
    ledger: "REGISTER & DATENSATZ",
    cases: "SYNTHETISCHE RECHNUNGSFÄLLE",
  },
  fr: {
    telemetry: "TÉLÉMÉTRIE & FORMULE",
    evidence: "JUSTIFICATIFS & BENCHMARKS",
    session: "GESTION DE SESSION",
    models: "MODÈLES SOUVERAINS & VAGUES",
    ledger: "REGISTRE & CORPUS",
    cases: "CAS DE FACTURES SYNTHÉTIQUES",
  },
  it: {
    telemetry: "TELEMETRIA E FORMULA",
    evidence: "RISCONTRI E BENCHMARK",
    session: "CONTROLLO SESSIONE",
    models: "MODELLI SOVRANI E ONDATE",
    ledger: "REGISTRO E CORPUS",
    cases: "CASI DI FATTURE SINTETICHE",
  },
};

const slashCopy: Record<Locale, Record<SlashCommandId, { title: string; description: string; pill: string }>> = {
  en: {
    status: { title: "/status", description: "Live session telemetry, active formula, Nemotron voice & verified sources", pill: "GenUI · Live" },
    waves: { title: "/waves", description: "Official Wave 3 (0.85627 / 0.81619) & 12 post-deadline practice entries (Wave 13: 0.99900 / 0.99676)", pill: "0.85627 · 0.99900*" },
    formula: { title: "/formula", description: "Foster-One BF16 head, Wave 3 14-check gate & post-deadline 4-epoch H200 LoRA v2", pill: "Math · BF16" },
    cases: { title: "/cases", description: "Interactive OCR provenance & fail-closed statutory veto invoice cases", pill: "Provenance" },
    benchmark: { title: "/benchmark", description: "16 synthetic controls, 8 organizer PDFs & H200 BF16 vs T4 NF4 studies", pill: "16 Controls" },
    dataset: { title: "/dataset", description: "400 PDFs → 322×2=644 train + 78 untouched supplier-disjoint validation", pill: "0 Overlap" },
    clear: { title: "/clear", description: "Reset conversation history and start a fresh audit thread", pill: "Reset" },
  },
  es: {
    status: { title: "/status", description: "Telemetría en vivo, fórmula activa, voz Nemotron y recibos verificados", pill: "GenUI · Vivo" },
    waves: { title: "/waves", description: "Ola 3 oficial (0,85627 / 0,81619) y 12 envíos de práctica tras el cierre (Wave 13: 0,99900 / 0,99676)", pill: "0.85627 · 0.99900*" },
    formula: { title: "/formula", description: "Cabeza BF16 de Foster-One, 14 controles de Ola 3 y LoRA v2 H200 de práctica", pill: "Fórmula" },
    cases: { title: "/cases", description: "Trazabilidad OCR interactiva y casos con veto contable determinista", pill: "Evidencia" },
    benchmark: { title: "/benchmark", description: "16 controles sintéticos, 8 PDF del organizador y H200 BF16 frente a T4 NF4", pill: "16 Casos" },
    dataset: { title: "/dataset", description: "400 PDF → 322×2=644 entrenamiento + 78 validación sin solape de emisor", pill: "0 Solape" },
    clear: { title: "/clear", description: "Limpiar la conversación actual e iniciar un hilo nuevo", pill: "Reiniciar" },
  },
  de: {
    status: { title: "/status", description: "Live-Sitzungstelemetrie, aktive Formel, Nemotron-Sprache & Nachweise", pill: "GenUI · Live" },
    waves: { title: "/waves", description: "Offizielle Welle 3 (0,85627 / 0,81619) & 12 Übungen nach Fristablauf (Wave 13: 0,99900 / 0,99676)", pill: "0.85627 · 0.99900*" },
    formula: { title: "/formula", description: "BF16-Modellkopf von Foster-One, 14 Prüfungen (Welle 3) & H200-LoRA-v2-Übung", pill: "Formel" },
    cases: { title: "/cases", description: "Interaktive OCR-Herkunft & Rechnungsfälle mit Sperrregeln", pill: "Provenienz" },
    benchmark: { title: "/benchmark", description: "16 synthetische Kontrollen, 8 Veranstalter-PDFs & H200 BF16 vs. T4 NF4", pill: "16 Kontrollen" },
    dataset: { title: "/dataset", description: "400 PDFs → 322×2=644 Training + 78 lieferantendisjunkte Validierung", pill: "0 Überlapp" },
    clear: { title: "/clear", description: "Gesprächsverlauf zurücksetzen und neuen Prüfthread starten", pill: "Reset" },
  },
  fr: {
    status: { title: "/status", description: "Télémétrie en direct, formule active, voix Nemotron et sources SHA-256", pill: "GenUI · Live" },
    waves: { title: "/waves", description: "Vague 3 officielle (0,85627 / 0,81619) et 12 essais hors délai (Wave 13 : 0,99900 / 0,99676)", pill: "0.85627 · 0.99900*" },
    formula: { title: "/formula", description: "Tête BF16 de Foster-One, 14 contrôles Vague 3 et LoRA v2 H200 hors délai", pill: "Formule" },
    cases: { title: "/cases", description: "Provenance OCR interactive et factures bloquées par contrôle légal", pill: "Provenance" },
    benchmark: { title: "/benchmark", description: "16 contrôles synthétiques, 8 PDF organisateur et H200 BF16 face à T4 NF4", pill: "16 Contrôles" },
    dataset: { title: "/dataset", description: "400 PDF → 322×2=644 entraînement + 78 validation sans émetteur commun", pill: "0 Chevauch." },
    clear: { title: "/clear", description: "Effacer la conversation et démarrer un nouveau fil d’audit", pill: "Réinit." },
  },
  it: {
    status: { title: "/status", description: "Telemetria live, formula attiva, voce Nemotron e ricevute SHA-256", pill: "GenUI · Live" },
    waves: { title: "/waves", description: "Ondata 3 ufficiale (0,85627 / 0,81619) e 12 prove fuori termine (Wave 13: 0,99900 / 0,99676)", pill: "0.85627 · 0.99900*" },
    formula: { title: "/formula", description: "Testa BF16 Foster-One, 14 controlli Ondata 3 e LoRA v2 H200 fuori termine", pill: "Formula" },
    cases: { title: "/cases", description: "Provenienza OCR interattiva e casi bloccati da regole contabili", pill: "Provenienza" },
    benchmark: { title: "/benchmark", description: "16 controlli sintetici, 8 PDF organizzatore e H200 BF16 contro T4 NF4", pill: "16 Controlli" },
    dataset: { title: "/dataset", description: "400 PDF → 322×2=644 addestramento + 78 validazione senza fornitori comuni", pill: "0 Sovrapp." },
    clear: { title: "/clear", description: "Azzera la conversazione e avvia una nuova sessione di verifica", pill: "Reset" },
  },
};

const mentionCopy: Record<Locale, Record<MentionId, { description: string; pill: string; group: "models" | "ledger" | "cases" }>> = {
  en: {
    "wave3-top1": { description: "Official pre-deadline submission #59392959 (0.85627 public · 0.81619 private · Rank 8/8)", pill: "#59392959", group: "models" },
    "wave13-master": { description: "Post-deadline practice #59400031 (0.99900 public · 0.99676 private · 4-epoch H200 LoRA v2)", pill: "#59400031*", group: "models" },
    "foster-one": { description: "4,097-parameter BF16 rank-1 residual head trained on NVIDIA H200", pill: "4,097 params", group: "models" },
    "apertus-70b": { description: "Foster describes Apertus 70B on CSCS Alps. Its use on individual invoices remains unverified.", pill: "CSCS 70B", group: "models" },
    "nemotron-diarization": { description: "Live multi-speaker turn attribution & private streaming audio", pill: "8-Slot Audio", group: "models" },
    "elsinore-sqlite": { description: "14 deterministic vendor, IBAN, PO, blocklist & CH statutory VAT rules", pill: "14 Controls", group: "ledger" },
    "dataset-400": { description: "Supplier-disjoint 112/21 issuer-group split (322×2=644 + 78 holdout)", pill: "400 PDFs", group: "ledger" },
    "en-account": { description: "Synthetic case EN-N4 · IBAN account mismatch against register → Hold", pill: "Hold · IBAN", group: "cases" },
    "de-paid": { description: "Synthetic case DE-H9 · Duplicate prior payment in ledger → Hold", pill: "Hold · Paid", group: "cases" },
    "fr-total": { description: "Synthetic case FR-K2 · Printed total disagrees with order → Hold", pill: "Hold · Total", group: "cases" },
    "it-absent": { description: "Synthetic case IT-J5 · Missing printed bank account → Hold", pill: "Hold · Missing", group: "cases" },
    "en-match": { description: "Synthetic case EN-W7 · Verified vendor, account & order → Pay", pill: "Pay · Clean", group: "cases" },
    "de-match": { description: "Synthetic case DE-P3 · Verified German supplier & total → Pay", pill: "Pay · Clean", group: "cases" },
    "fr-match": { description: "Synthetic case FR-C8 · Verified French invoice & ledger → Pay", pill: "Pay · Clean", group: "cases" },
    "it-match": { description: "Synthetic case IT-G6 · Verified Italian invoice & ledger → Pay", pill: "Pay · Clean", group: "cases" },
  },
  es: {
    "wave3-top1": { description: "Envío oficial previo al cierre #59392959 (0,85627 público · 0,81619 privado · 8/8)", pill: "#59392959", group: "models" },
    "wave13-master": { description: "Práctica tras el cierre #59400031 (0,99900 público · 0,99676 privado · H200 LoRA v2)", pill: "#59400031*", group: "models" },
    "foster-one": { description: "Cabeza residual BF16 de 4.097 parámetros entrenada en NVIDIA H200", pill: "4.097 parám.", group: "models" },
    "apertus-70b": { description: "Foster describe Apertus 70B en CSCS Alps. Queda por verificar en qué facturas se usó.", pill: "CSCS 70B", group: "models" },
    "nemotron-diarization": { description: "Atribución de turnos de voz en directo y audio privado", pill: "Audio 8 turnos", group: "models" },
    "elsinore-sqlite": { description: "14 controles deterministas de proveedor, IBAN, pedido, bloqueo e IVA suizo", pill: "14 Reglas", group: "ledger" },
    "dataset-400": { description: "Partición sin solape de proveedores 112/21 (322×2=644 + 78 validación)", pill: "400 PDF", group: "ledger" },
    "en-account": { description: "Caso EN-N4 · Cuenta IBAN impresa distinta del registro → Retener", pill: "Retener · IBAN", group: "cases" },
    "de-paid": { description: "Caso DE-H9 · Pago previo duplicado en el libro mayor → Retener", pill: "Retener · Pago", group: "cases" },
    "fr-total": { description: "Caso FR-K2 · El importe total no coincide con el pedido → Retener", pill: "Retener · Total", group: "cases" },
    "it-absent": { description: "Caso IT-J5 · Cuenta bancaria ausente en la factura → Retener", pill: "Retener · Falta", group: "cases" },
    "en-match": { description: "Caso EN-W7 · Proveedor, cuenta y pedido verificados → Pagar", pill: "Pagar · OK", group: "cases" },
    "de-match": { description: "Caso DE-P3 · Factura alemana verificada en registro → Pagar", pill: "Pagar · OK", group: "cases" },
    "fr-match": { description: "Caso FR-C8 · Factura francesa verificada en registro → Pagar", pill: "Pagar · OK", group: "cases" },
    "it-match": { description: "Caso IT-G6 · Factura italiana verificada en registro → Pagar", pill: "Pagar · OK", group: "cases" },
  },
  de: {
    "wave3-top1": { description: "Offizielle Einreichung vor Fristende #59392959 (0,85627 öff. · 0,81619 priv. · 8/8)", pill: "#59392959", group: "models" },
    "wave13-master": { description: "Übung nach Fristablauf #59400031 (0,99900 öff. · 0,99676 priv. · H200 LoRA v2)", pill: "#59400031*", group: "models" },
    "foster-one": { description: "BF16-Rang-1-Residualkopf mit 4.097 Parametern auf NVIDIA H200", pill: "4.097 Param.", group: "models" },
    "apertus-70b": { description: "Foster beschreibt Apertus 70B auf CSCS Alps. Bei welchen Rechnungen es zum Einsatz kam, ist unbestätigt.", pill: "CSCS 70B", group: "models" },
    "nemotron-diarization": { description: "Live-Sprechererkennung mit 8 Kanälen & privatem Audiostream", pill: "8-Slot-Audio", group: "models" },
    "elsinore-sqlite": { description: "14 deterministische Register-, IBAN-, Sperrlisten- & CH-MWST-Regeln", pill: "14 Regeln", group: "ledger" },
    "dataset-400": { description: "Lieferantendisjunkter Split 112/21 Gruppen (322×2=644 + 78 Validierung)", pill: "400 PDFs", group: "ledger" },
    "en-account": { description: "Fall EN-N4 · Gedruckte IBAN weicht vom Register ab → Zurückhalten", pill: "Hold · IBAN", group: "cases" },
    "de-paid": { description: "Fall DE-H9 · Bereits bezahlte Rechnung im Buchungssystem → Zurückhalten", pill: "Hold · Bezahlt", group: "cases" },
    "fr-total": { description: "Fall FR-K2 · Rechnungsbetrag weicht von Bestellung ab → Zurückhalten", pill: "Hold · Summe", group: "cases" },
    "it-absent": { description: "Fall IT-J5 · Fehlendes Bankkonto auf der Rechnung → Zurückhalten", pill: "Hold · Fehlt", group: "cases" },
    "en-match": { description: "Fall EN-W7 · Lieferant, Konto und Bestellung bestätigt → Zahlen", pill: "Pay · OK", group: "cases" },
    "de-match": { description: "Fall DE-P3 · Deutsche Rechnung vollständig bestätigt → Zahlen", pill: "Pay · OK", group: "cases" },
    "fr-match": { description: "Fall FR-C8 · Französische Rechnung vollständig bestätigt → Zahlen", pill: "Pay · OK", group: "cases" },
    "it-match": { description: "Fall IT-G6 · Italienische Rechnung vollständig bestätigt → Zahlen", pill: "Pay · OK", group: "cases" },
  },
  fr: {
    "wave3-top1": { description: "Soumission officielle avant clôture #59392959 (0,85627 pub. · 0,81619 priv. · 8/8)", pill: "#59392959", group: "models" },
    "wave13-master": { description: "Essai hors délai #59400031 (0,99900 pub. · 0,99676 priv. · H200 LoRA v2)", pill: "#59400031*", group: "models" },
    "foster-one": { description: "Tête résiduelle BF16 de 4 097 paramètres entraînée sur NVIDIA H200", pill: "4 097 param.", group: "models" },
    "apertus-70b": { description: "Foster décrit Apertus 70B sur CSCS Alps. Les factures traitées par ce modèle restent à vérifier.", pill: "CSCS 70B", group: "models" },
    "nemotron-diarization": { description: "Attribution des tours de parole en direct sur 8 canaux", pill: "Audio 8 voix", group: "models" },
    "elsinore-sqlite": { description: "14 contrôles déterministes fournisseur, IBAN, commande, blocage et TVA CH", pill: "14 Contrôles", group: "ledger" },
    "dataset-400": { description: "Partition disjointe par émetteur 112/21 (322×2=644 + 78 validation)", pill: "400 PDF", group: "ledger" },
    "en-account": { description: "Cas EN-N4 · IBAN imprimé différent du registre → Retenir", pill: "Retenir · IBAN", group: "cases" },
    "de-paid": { description: "Cas DE-H9 · Paiement antérieur déjà enregistré → Retenir", pill: "Retenir · Payé", group: "cases" },
    "fr-total": { description: "Cas FR-K2 · Total imprimé différent du bon de commande → Retenir", pill: "Retenir · Total", group: "cases" },
    "it-absent": { description: "Cas IT-J5 · Compte bancaire absent sur la facture → Retenir", pill: "Retenir · Absent", group: "cases" },
    "en-match": { description: "Cas EN-W7 · Fournisseur, compte et commande vérifiés → Payer", pill: "Payer · OK", group: "cases" },
    "de-match": { description: "Cas DE-P3 · Facture allemande conforme au registre → Payer", pill: "Payer · OK", group: "cases" },
    "fr-match": { description: "Cas FR-C8 · Facture française conforme au registre → Payer", pill: "Payer · OK", group: "cases" },
    "it-match": { description: "Cas IT-G6 · Facture italienne conforme au registre → Payer", pill: "Payer · OK", group: "cases" },
  },
  it: {
    "wave3-top1": { description: "Invio ufficiale entro la scadenza #59392959 (0,85627 pubb. · 0,81619 priv. · 8/8)", pill: "#59392959", group: "models" },
    "wave13-master": { description: "Prova fuori termine #59400031 (0,99900 pubb. · 0,99676 priv. · H200 LoRA v2)", pill: "#59400031*", group: "models" },
    "foster-one": { description: "Testa residua BF16 da 4.097 parametri addestrata su NVIDIA H200", pill: "4.097 param.", group: "models" },
    "apertus-70b": { description: "Foster descrive Apertus 70B su CSCS Alps. Resta da verificare su quali fatture sia stato usato.", pill: "CSCS 70B", group: "models" },
    "nemotron-diarization": { description: "Attribuzione live dei turni di parola su 8 canali", pill: "Audio 8 voci", group: "models" },
    "elsinore-sqlite": { description: "14 controlli deterministici fornitore, IBAN, ordine, blocco e IVA CH", pill: "14 Controlli", group: "ledger" },
    "dataset-400": { description: "Partizione disgiunta per emittente 112/21 (322×2=644 + 78 validazione)", pill: "400 PDF", group: "ledger" },
    "en-account": { description: "Caso EN-N4 · IBAN stampato diverso dal registro → Sospendere", pill: "Hold · IBAN", group: "cases" },
    "de-paid": { description: "Caso DE-H9 · Pagamento precedente già registrato → Sospendere", pill: "Hold · Pagata", group: "cases" },
    "fr-total": { description: "Caso FR-K2 · Totale stampato diverso dall’ordine → Sospendere", pill: "Hold · Totale", group: "cases" },
    "it-absent": { description: "Caso IT-J5 · Conto bancario assente sulla fattura → Sospendere", pill: "Hold · Assente", group: "cases" },
    "en-match": { description: "Caso EN-W7 · Fornitore, conto e ordine verificati → Pagare", pill: "Pay · OK", group: "cases" },
    "de-match": { description: "Caso DE-P3 · Fattura tedesca conforme al registro → Pagare", pill: "Pay · OK", group: "cases" },
    "fr-match": { description: "Caso FR-C8 · Fattura francese conforme al registro → Pagare", pill: "Pay · OK", group: "cases" },
    "it-match": { description: "Caso IT-G6 · Fattura italiana conforme al registro → Pagare", pill: "Pay · OK", group: "cases" },
  },
};

export const formulaProfiles: Record<Locale, FormulaProfile[]> = {
  en: [
    {
      id: "wave3-dual",
      shortLabel: "Wave 3 · Foster",
      title: "Wave 3 · Foster’s method record",
      subtitle: "Foster describes invoice-number recovery and 14 payment checks. Per-invoice use of Apertus 70B remains unverified.",
      badge: "0.85627 Public",
      promptHint: "Kaggle ranked submission #59392959 (0.85627 public, 0.81619 private). Foster calls it Wave 3 and describes the method.",
    },
    {
      id: "foster-one",
      shortLabel: "Foster-One · BF16 Residual",
      title: "Foster-One · 4,097-Param BF16 Residual Head",
      subtitle: "Frozen swiss-ai/Apertus-v1.5-8B on H200 + calibrated rank-1 decision margin",
      badge: "4,097 Params",
      promptHint: "Foster’s H200 BF16 residual-head study scored 11/16 on its controls. The team record lists no on-time LoRA submission.",
    },
    {
      id: "apertus-8b",
      shortLabel: "Apertus v1.5 8B Base",
      title: "Apertus v1.5 8B · Sovereign Zero-Shot Baseline",
      subtitle: "Unmodified swiss-ai/Apertus-v1.5-8B via Keera / CSCS Alps gateway",
      badge: "Baseline 8B",
      promptHint: "Context: Base swiss-ai/Apertus-v1.5-8B zero-shot reference.",
    },
  ],
  es: [
    {
      id: "wave3-dual",
      shortLabel: "Ola 3 · Foster",
      title: "Ola 3 · Método descrito por Foster",
      subtitle: "Foster describe la recuperación de números de factura y 14 controles de pago. Queda por verificar qué facturas se enviaron a Apertus 70B.",
      badge: "0.85627 Público",
      promptHint: "Kaggle clasificó el envío #59392959 (0,85627 en la clasificación pública y 0,81619 en la privada). Foster lo llama Ola 3 y describe el método.",
    },
    {
      id: "foster-one",
      shortLabel: "Foster-One · Residual BF16",
      title: "Foster-One · Cabeza residual BF16 de 4.097 parámetros",
      subtitle: "Apertus-v1.5-8B congelado en H200 + margen calibrado de rango 1",
      badge: "4.097 Parám.",
      promptHint: "La cabeza residual BF16 que Foster evaluó en H200 acertó en 11 de 16 controles. El registro del equipo no incluye ningún envío LoRA dentro del plazo.",
    },
    {
      id: "apertus-8b",
      shortLabel: "Apertus v1.5 8B Base",
      title: "Apertus v1.5 8B · Base soberana sin ajuste",
      subtitle: "Modelo base swiss-ai/Apertus-v1.5-8B en Keera / CSCS Alps",
      badge: "Base 8B",
      promptHint: "Contexto: Referencia base swiss-ai/Apertus-v1.5-8B.",
    },
  ],
  de: [
    {
      id: "wave3-dual",
      shortLabel: "Welle 3 · Foster",
      title: "Welle 3 · Von Foster beschriebene Methode",
      subtitle: "Foster beschreibt die Rekonstruktion von Rechnungsnummern und 14 Zahlungsprüfungen. Für welche Rechnungen Apertus 70B eingesetzt wurde, ist unbestätigt.",
      badge: "0.85627 Öff.",
      promptHint: "Kaggle wertete Einreichung #59392959 (0,85627 öffentlich, 0,81619 privat). Foster nennt sie Welle 3 und beschreibt die Methode.",
    },
    {
      id: "foster-one",
      shortLabel: "Foster-One · BF16-Residuum",
      title: "Foster-One · BF16-Residualkopf (4.097 Parameter)",
      subtitle: "Eingefrorenes Apertus-v1.5-8B auf H200 + kalibrierte Rang-1-Entscheidungsmarge",
      badge: "4.097 Param.",
      promptHint: "Der auf H200 untersuchte BF16-Residualkopf lag bei 11 von 16 Kontrollfällen richtig. Foster führt keine fristgerechte LoRA-Einreichung auf.",
    },
    {
      id: "apertus-8b",
      shortLabel: "Apertus v1.5 8B Basis",
      title: "Apertus v1.5 8B · Souveräne Zero-Shot-Basis",
      subtitle: "Unverändertes swiss-ai/Apertus-v1.5-8B über Keera / CSCS Alps",
      badge: "Basis 8B",
      promptHint: "Kontext: Basismodell swiss-ai/Apertus-v1.5-8B ohne Adapter.",
    },
  ],
  fr: [
    {
      id: "wave3-dual",
      shortLabel: "Vague 3 · Foster",
      title: "Vague 3 · Méthode décrite par Foster",
      subtitle: "Foster décrit la récupération des numéros de facture et 14 contrôles de paiement. Les factures transmises à Apertus 70B restent à vérifier.",
      badge: "0.85627 Public",
      promptHint: "Kaggle a classé la soumission #59392959 (0,85627 au classement public, 0,81619 au privé). Foster la nomme Vague 3 et en décrit la méthode.",
    },
    {
      id: "foster-one",
      shortLabel: "Foster-One · Résiduel BF16",
      title: "Foster-One · Tête résiduelle BF16 (4 097 paramètres)",
      subtitle: "Apertus-v1.5-8B figé sur H200 + marge décisionnelle calibrée de rang 1",
      badge: "4 097 Param.",
      promptHint: "La tête résiduelle BF16 évaluée par Foster sur H200 a réussi 11 contrôles sur 16. Le relevé de l’équipe ne mentionne aucune soumission LoRA dans les délais.",
    },
    {
      id: "apertus-8b",
      shortLabel: "Apertus v1.5 8B Base",
      title: "Apertus v1.5 8B · Référence souveraine sans adaptation",
      subtitle: "Modèle swiss-ai/Apertus-v1.5-8B servi sur Keera / CSCS Alps",
      badge: "Base 8B",
      promptHint: "Contexte : Modèle de base swiss-ai/Apertus-v1.5-8B.",
    },
  ],
  it: [
    {
      id: "wave3-dual",
      shortLabel: "Ondata 3 · Foster",
      title: "Ondata 3 · Metodo descritto da Foster",
      subtitle: "Foster descrive il recupero dei numeri di fattura e 14 controlli di pagamento. Resta da verificare quali fatture siano state inviate ad Apertus 70B.",
      badge: "0.85627 Pubb.",
      promptHint: "Kaggle ha classificato l’invio #59392959 (0,85627 in classifica pubblica, 0,81619 in quella privata). Foster lo chiama Ondata 3 e ne descrive il metodo.",
    },
    {
      id: "foster-one",
      shortLabel: "Foster-One · Residuo BF16",
      title: "Foster-One · Testa residua BF16 da 4.097 parametri",
      subtitle: "Apertus-v1.5-8B congelato su H200 + margine decisionale calibrato di rango 1",
      badge: "4.097 Param.",
      promptHint: "La testa residua BF16 valutata da Foster su H200 ha superato 11 controlli su 16. Il registro della squadra non riporta invii LoRA entro la scadenza.",
    },
    {
      id: "apertus-8b",
      shortLabel: "Apertus v1.5 8B Base",
      title: "Apertus v1.5 8B · Riferimento sovrano senza adattamento",
      subtitle: "Modello swiss-ai/Apertus-v1.5-8B tramite Keera / CSCS Alps",
      badge: "Base 8B",
      promptHint: "Contesto: Modello base swiss-ai/Apertus-v1.5-8B.",
    },
  ],
};

export const sampleAuditPrompts: Record<Locale, SamplePrompt[]> = {
  en: [
    {
      id: "wave-jump",
      label: "Explain the 0.32604 → 0.85627 Kaggle progression",
      prompt: "List the Kaggle submissions and explain what changed across Wave 1, Wave 2 and Wave 3.",
      tag: "Kaggle Waves",
    },
    {
      id: "iban-trap",
      label: "Audit synthetic IBAN spoof case @en-account",
      prompt: "Inspect @en-account and explain why the printed bank account triggers a payment hold.",
      tag: "IBAN Veto",
    },
    {
      id: "t4-vs-h200",
      label: "Compare Tesla T4 NF4 vs NVIDIA H200 BF16 Foster-One",
      prompt: "Compare T4 and H200 adapters on the controlled payment decision cases.",
      tag: "BF16 vs NF4",
    },
    {
      id: "split-guard",
      label: "Verify zero supplier overlap in the 400-PDF split",
      prompt: "How were the 400 training PDFs split into 322 training and 78 validation invoices with zero issuer overlap?",
      tag: "Split Hygiene",
    },
  ],
  es: [
    {
      id: "wave-jump",
      label: "Explicar el salto 0,32604 → 0,85627 en Kaggle",
      prompt: "¿Qué puntuaciones publicó Kaggle y qué cambios describe Foster entre las olas 1, 2 y 3?",
      tag: "Olas Kaggle",
    },
    {
      id: "iban-trap",
      label: "Auditar caso de cuenta discordante @en-account",
      prompt: "Analiza @en-account y explica por qué la cuenta impresa obliga a retener el pago.",
      tag: "Veto IBAN",
    },
    {
      id: "t4-vs-h200",
      label: "Comparar Tesla T4 NF4 frente a H200 BF16 Foster-One",
      prompt: "¿Qué resultados obtuvo la Tesla T4 en comparación con Foster-One en H200?",
      tag: "BF16 vs NF4",
    },
    {
      id: "split-guard",
      label: "Verificar solape cero en las 400 facturas",
      prompt: "¿Cómo se dividieron las 400 facturas en 322 de entrenamiento y 78 de validación sin compartir proveedores?",
      tag: "Partición",
    },
  ],
  de: [
    {
      id: "wave-jump",
      label: "Kaggle-Anstieg von 0,32604 auf 0,85627 erklären",
      prompt: "Welche Einreichungen gab es bei Kaggle und wie unterscheiden sich Welle 1 bis Welle 3?",
      tag: "Kaggle-Wellen",
    },
    {
      id: "iban-trap",
      label: "IBAN-Abweichung in @en-account prüfen",
      prompt: "Prüfe @en-account und erkläre, warum das gedruckte Konto zur Zahlungssperre führt.",
      tag: "IBAN-Sperre",
    },
    {
      id: "t4-vs-h200",
      label: "Tesla T4 NF4 mit NVIDIA H200 BF16 vergleichen",
      prompt: "Wie gut waren die Entscheidungen auf der Tesla T4 im Vergleich zu H200?",
      tag: "BF16 vs NF4",
    },
    {
      id: "split-guard",
      label: "Lieferantendisjunkten 322/78-Split prüfen",
      prompt: "Wie viele Beispiele enthält die Validierung und wie wurde Lieferantenüberlappung verhindert?",
      tag: "Datensplit",
    },
  ],
  fr: [
    {
      id: "wave-jump",
      label: "Expliquer la progression Kaggle 0,32604 → 0,85627",
      prompt: "Quelles sont nos soumissions Kaggle et qu’est-ce qui distingue les vagues 1 à 3 ?",
      tag: "Vagues Kaggle",
    },
    {
      id: "iban-trap",
      label: "Auditer l’écart de compte bancaire @en-account",
      prompt: "Examinez @en-account et expliquez pourquoi le compte imprimé bloque le paiement.",
      tag: "Veto IBAN",
    },
    {
      id: "t4-vs-h200",
      label: "Comparer Tesla T4 NF4 et NVIDIA H200 BF16",
      prompt: "Quels résultats sur la Tesla T4 en validation face au H200 BF16 ?",
      tag: "BF16 vs NF4",
    },
    {
      id: "split-guard",
      label: "Vérifier l’absence de chevauchement fournisseur (322/78)",
      prompt: "Comment les 400 factures ont-elles été réparties en 322 entraînement et 78 validation ?",
      tag: "Partition",
    },
  ],
  it: [
    {
      id: "wave-jump",
      label: "Spiegare la progressione Kaggle 0,32604 → 0,85627",
      prompt: "Quali sono gli invii a Kaggle e cosa è cambiato fino all’Ondata 3?",
      tag: "Ondate Kaggle",
    },
    {
      id: "iban-trap",
      label: "Verificare il conto discordante in @en-account",
      prompt: "Esamina @en-account e spiega perché il conto stampato sospende il pagamento.",
      tag: "Veto IBAN",
    },
    {
      id: "t4-vs-h200",
      label: "Confrontare Tesla T4 NF4 e NVIDIA H200 BF16",
      prompt: "Quante decisioni erano corrette con NF4 rispetto a Foster-One su H200?",
      tag: "BF16 vs NF4",
    },
    {
      id: "split-guard",
      label: "Verificare zero fornitori condivisi nello split 322/78",
      prompt: "Come sono state divise le 400 fatture in 322 di addestramento e 78 di validazione?",
      tag: "Partizione",
    },
  ],
};

const slashOrder: readonly { id: SlashCommandId; sectionKey: "telemetry" | "evidence" | "session"; immediate: boolean }[] = [
  { id: "status", sectionKey: "telemetry", immediate: true },
  { id: "waves", sectionKey: "telemetry", immediate: true },
  { id: "formula", sectionKey: "telemetry", immediate: true },
  { id: "cases", sectionKey: "evidence", immediate: true },
  { id: "benchmark", sectionKey: "evidence", immediate: true },
  { id: "dataset", sectionKey: "evidence", immediate: true },
  { id: "clear", sectionKey: "session", immediate: true },
];

const mentionOrder: readonly MentionId[] = [
  "wave3-top1",
  "wave13-master",
  "foster-one",
  "apertus-70b",
  "nemotron-diarization",
  "elsinore-sqlite",
  "dataset-400",
  "en-account",
  "de-paid",
  "fr-total",
  "it-absent",
  "en-match",
  "de-match",
  "fr-match",
  "it-match",
];

export function getSlashEntries(locale: Locale, query = ""): PopoverEntry[] {
  const sections = sectionTitles[locale];
  const items = slashCopy[locale];
  const normalized = query.trim().toLowerCase().replace(/^\//, "");
  return slashOrder
    .filter(({ id }) => !normalized || id.includes(normalized) || items[id].description.toLowerCase().includes(normalized))
    .map(({ id, sectionKey, immediate }) => ({
      id,
      token: `/${id}`,
      kind: "/",
      section: sections[sectionKey],
      title: items[id].title,
      description: items[id].description,
      pill: items[id].pill,
      executeImmediately: immediate,
    }));
}

export function getMentionEntries(locale: Locale, query = ""): PopoverEntry[] {
  const sections = sectionTitles[locale];
  const items = mentionCopy[locale];
  const normalized = query.trim().toLowerCase().replace(/^@/, "");
  return mentionOrder
    .filter((id) => !normalized || id.includes(normalized) || items[id].description.toLowerCase().includes(normalized))
    .map((id) => ({
      id,
      token: `@${id}`,
      kind: "@",
      section: sections[items[id].group],
      title: `@${id}`,
      description: items[id].description,
      pill: items[id].pill,
    }));
}

export function groupPopoverEntries(entries: PopoverEntry[]): { section: string; items: (PopoverEntry & { flatIndex: number })[] }[] {
  const groups: { section: string; items: (PopoverEntry & { flatIndex: number })[] }[] = [];
  entries.forEach((entry, flatIndex) => {
    const existing = groups.find((g) => g.section === entry.section);
    if (existing) existing.items.push({ ...entry, flatIndex });
    else groups.push({ section: entry.section, items: [{ ...entry, flatIndex }] });
  });
  return groups;
}

export function detectTriggerToken(draft: string, cursor: number): TriggerToken | null {
  const safeCursor = Math.max(0, Math.min(cursor, draft.length));
  const prefix = draft.slice(0, safeCursor);
  const match = prefix.match(/(?:^|\s)([@/][a-z0-9-]*)$/i);
  if (!match) return null;
  const raw = match[1];
  const kind = raw[0] === "/" ? "/" : "@";
  const start = safeCursor - raw.length;
  return {
    kind,
    token: raw,
    query: raw.slice(1),
    start,
    end: safeCursor,
  };
}
