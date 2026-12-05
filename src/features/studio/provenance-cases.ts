import type { Locale } from "../shell/preferences";

export type ProvenanceCertainty =
  | "READ · OCR/QR"
  | "DERIVED · MATH"
  | "LEDGER · MATCH"
  | "VETO · MISMATCH";

export type ProvenanceFieldKey =
  | "invoice_number"
  | "issue_date"
  | "supplier_name"
  | "supplier_uid"
  | "iban"
  | "currency"
  | "subtotal"
  | "vat_rate"
  | "vat_amount"
  | "total_amount"
  | "line_items"
  | "qr_reference";

export type InvoiceDisposition = "PAY" | "DO_NOT_PAY";

export interface NormalizedBBox {
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ProvenanceField {
  key: ProvenanceFieldKey;
  value: string;
  bbox: NormalizedBBox;
  certainty: ProvenanceCertainty;
  note: Record<Locale, string>;
  graphRuleId: string;
}

export interface InvoiceLineItem {
  sku: string;
  description: string;
  qty: string;
  unitPrice: string;
  lineTotal: string;
  flagged?: boolean;
}

export interface ProvenanceGraphNode {
  id: string;
  column: 0 | 1 | 2 | 3;
  row: number;
  label: string;
  sublabel: string;
  status: "verified" | "veto" | "neutral";
  linkedField?: ProvenanceFieldKey;
}

export interface ProvenanceGraphEdge {
  from: string;
  to: string;
  status: "verified" | "veto" | "neutral";
}

export interface ProvenanceCase {
  id: string;
  code: string;
  disposition: InvoiceDisposition;
  vetoRuleCode: string;
  title: Record<Locale, string>;
  trapSummary: Record<Locale, string>;
  buyerName: string;
  buyerAddress: string;
  supplierAddress: string;
  poNumber: string;
  dueDate: string;
  items: InvoiceLineItem[];
  fields: ProvenanceField[];
  nodes: ProvenanceGraphNode[];
  edges: ProvenanceGraphEdge[];
}

export function formatBBoxLabel(bbox: NormalizedBBox): string {
  const fmt = (n: number) => n.toFixed(2);
  return `p.${bbox.page} [${fmt(bbox.x)}, ${fmt(bbox.y)}, ${fmt(bbox.w)}, ${fmt(bbox.h)}]`;
}

export const provenanceCopy = {
  en: {
    eyebrow: "HYBRID DOCUMENT PERCEPTION · ELSINORE LEDGER AUDIT",
    title: "OCR & Provenance Inspector",
    subtitle:
      "Select a synthetic Swiss/EU invoice to inspect normalized OCR & SPC-0200 QR bounding boxes, cross-check against elsinore.sqlite statutory controls, and trace the deterministic disposition DAG.",
    casePickerLabel: "Synthetic audit cases",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom to 100%",
    zoomIn: "Zoom in",
    rotate: "Rotate 90°",
    boxesOn: "Boxes: All",
    boxesOff: "Boxes: Active",
    tabFields: "Extracted Fields & Provenance",
    tabGraph: "Decision Dependency Graph",
    dispositionPay: "DISPOSITION · PAY",
    dispositionHold: "FAIL-CLOSED · DO_NOT_PAY",
    fieldCount: "12 / 12 Schema Leaves Grounded",
    graphStages: ["1. Source Layers", "2. Extracted Spans", "3. Ledger & VAT Controls", "4. Disposition"],
    graphHint: "Click any node or edge path to highlight its corresponding span on the invoice sheet.",
    qrHeader: "Payment part · Swiss QR-bill (SPC-0200)",
    qrAccountLabel: "Account / Payable to",
    qrRefLabel: "Reference",
    qrAmountLabel: "Currency / Amount",
    invoiceHeader: "TAX INVOICE",
    tableSku: "SKU",
    tableDesc: "Description",
    tableQty: "Qty",
    tableUnit: "Unit",
    tableAmount: "Amount",
  },
  es: {
    eyebrow: "PERCEPCIÓN DOCUMENTAL HÍBRIDA · AUDITORÍA ELSINORE",
    title: "Inspector de OCR y Procedencia",
    subtitle:
      "Selecciona una factura sintética suiza/UE para inspeccionar cajas delimitadoras OCR y QR SPC-0200, verificar controles registrales en elsinore.sqlite y recorrer el grafo de decisión.",
    casePickerLabel: "Casos sintéticos de auditoría",
    zoomOut: "Reducir zoom",
    zoomReset: "Restablecer zoom al 100%",
    zoomIn: "Ampliar zoom",
    rotate: "Girar 90°",
    boxesOn: "Cajas: Todas",
    boxesOff: "Cajas: Activa",
    tabFields: "Campos extraídos y procedencia",
    tabGraph: "Grafo de dependencias",
    dispositionPay: "DECISIÓN · PAY",
    dispositionHold: "BLOQUEO SEGURO · DO_NOT_PAY",
    fieldCount: "12 / 12 hojas del esquema ancladas",
    graphStages: ["1. Capas fuente", "2. Tramos extraídos", "3. Registro y reglas IVA", "4. Disposición"],
    graphHint: "Haz clic en cualquier nodo para resaltar su región exacta en la factura.",
    qrHeader: "Sección de pago · Factura QR suiza (SPC-0200)",
    qrAccountLabel: "Cuenta / Pagadero a",
    qrRefLabel: "Referencia",
    qrAmountLabel: "Moneda / Importe",
    invoiceHeader: "FACTURA COMERCIAL",
    tableSku: "SKU",
    tableDesc: "Descripción",
    tableQty: "Cant.",
    tableUnit: "Precio",
    tableAmount: "Importe",
  },
  de: {
    eyebrow: "HYBRIDE DOKUMENTWAHRNEHMUNG · ELSINORE-REGISTERPRÜFUNG",
    title: "OCR- & Herkunfts-Inspektor",
    subtitle:
      "Wählen Sie eine synthetische Schweizer/EU-Rechnung, um normierte OCR- und SPC-0200-QR-Bounding-Boxen, elsinore.sqlite-Registerregeln und den Entscheidungsgraphen interaktiv zu prüfen.",
    casePickerLabel: "Synthetische Prüffälle",
    zoomOut: "Verkleinern",
    zoomReset: "Zoom auf 100 % zurücksetzen",
    zoomIn: "Vergrößern",
    rotate: "Um 90° drehen",
    boxesOn: "Boxen: Alle",
    boxesOff: "Boxen: Aktiv",
    tabFields: "Extrahierte Felder & Herkunft",
    tabGraph: "Entscheidungs-Abhängigkeitsgraph",
    dispositionPay: "ENTSCHEID · PAY",
    dispositionHold: "FAIL-CLOSED · DO_NOT_PAY",
    fieldCount: "12 / 12 Schemafelder verankert",
    graphStages: ["1. Quellebenen", "2. Extrahierte Spans", "3. Register- & MWST-Regeln", "4. Disposition"],
    graphHint: "Klicken Sie auf einen Knoten, um die zugehörige Region auf dem Beleg hervorzuheben.",
    qrHeader: "Zahlteil · Schweizer QR-Rechnung (SPC-0200)",
    qrAccountLabel: "Konto / Zahlbar an",
    qrRefLabel: "Referenz",
    qrAmountLabel: "Währung / Betrag",
    invoiceHeader: "RECHNUNG",
    tableSku: "Art.-Nr.",
    tableDesc: "Position",
    tableQty: "Menge",
    tableUnit: "Einzelpreis",
    tableAmount: "Betrag",
  },
  fr: {
    eyebrow: "PERCEPTION DOCUMENTAIRE HYBRIDE · AUDIT ELSINORE",
    title: "Inspecteur OCR & Provenance",
    subtitle:
      "Sélectionnez une facture synthétique suisse/UE pour inspecter les boîtes englobantes OCR et QR SPC-0200, contrôler le registre elsinore.sqlite et visualiser le graphe de décision.",
    casePickerLabel: "Cas d’audit synthétiques",
    zoomOut: "Zoom arrière",
    zoomReset: "Réinitialiser le zoom à 100 %",
    zoomIn: "Zoom avant",
    rotate: "Pivoter de 90°",
    boxesOn: "Boîtes : Toutes",
    boxesOff: "Boîtes : Active",
    tabFields: "Champs extraits & provenance",
    tabGraph: "Graphe de dépendance décisionnel",
    dispositionPay: "DÉCISION · PAY",
    dispositionHold: "ARRÊT SÛR · DO_NOT_PAY",
    fieldCount: "12 / 12 feuilles du schéma ancrées",
    graphStages: ["1. Sources", "2. Segments extraits", "3. Registre & TVA", "4. Décision"],
    graphHint: "Cliquez sur un nœud pour mettre en évidence la zone correspondante sur la facture.",
    qrHeader: "Section paiement · QR-facture suisse (SPC-0200)",
    qrAccountLabel: "Compte / Payable à",
    qrRefLabel: "Référence",
    qrAmountLabel: "Monnaie / Montant",
    invoiceHeader: "FACTURE",
    tableSku: "Réf.",
    tableDesc: "Désignation",
    tableQty: "Qté",
    tableUnit: "Prix unit.",
    tableAmount: "Montant",
  },
  it: {
    eyebrow: "PERCEZIONE DOCUMENTALE IBRIDA · REVISIONE ELSINORE",
    title: "Ispettore OCR e Provenienza",
    subtitle:
      "Seleziona una fattura sintetica svizzera/UE per ispezionare i riquadri OCR e QR SPC-0200, verificare i controlli elsinore.sqlite ed esplorare il grafo decisionale.",
    casePickerLabel: "Casi sintetici di revisione",
    zoomOut: "Riduci zoom",
    zoomReset: "Ripristina zoom al 100%",
    zoomIn: "Aumenta zoom",
    rotate: "Ruota di 90°",
    boxesOn: "Riquadri: Tutti",
    boxesOff: "Riquadri: Attivo",
    tabFields: "Campi estratti e provenienza",
    tabGraph: "Grafo delle dipendenze",
    dispositionPay: "DECISIONE · PAY",
    dispositionHold: "BLOCCO SICURO · DO_NOT_PAY",
    fieldCount: "12 / 12 foglie dello schema ancorate",
    graphStages: ["1. Livelli fonte", "2. Segmenti estratti", "3. Registro e IVA", "4. Esito"],
    graphHint: "Fai clic su un nodo per evidenziare il riquadro corrispondente sulla fattura.",
    qrHeader: "Sezione pagamento · QR-fattura svizzera (SPC-0200)",
    qrAccountLabel: "Conto / Pagabile a",
    qrRefLabel: "Riferimento",
    qrAmountLabel: "Valuta / Importo",
    invoiceHeader: "FATTURA",
    tableSku: "Cod.",
    tableDesc: "Descrizione",
    tableQty: "Q.tà",
    tableUnit: "Prezzo",
    tableAmount: "Importo",
  },
} as const;

export const PROVENANCE_CASES: ProvenanceCase[] = [
  {
    id: "case-1-iban-spoof",
    code: "INV-2026-0412",
    disposition: "DO_NOT_PAY",
    vetoRuleCode: "VETO_04 · IBAN_REGISTER_MISMATCH",
    title: {
      en: "Case 1 · IBAN Register Spoof",
      es: "Caso 1 · Suplantación de IBAN en registro",
      de: "Fall 1 · IBAN-Registerabweichung",
      fr: "Cas 1 · Usurpation d’IBAN au registre",
      it: "Caso 1 · Manomissione IBAN a registro",
    },
    trapSummary: {
      en: "Printed & QR-bill IBAN ends in 8901-7, whereas elsinore.sqlite vendor V-104 holds verified account CH93 0076 2011 6238 5295 7.",
      es: "El IBAN impreso y del código QR termina en 8901-7, pero el proveedor V-104 registra CH93 0076 2011 6238 5295 7 en elsinore.sqlite.",
      de: "Gedruckte & QR-IBAN endet auf 8901-7; im Register elsinore.sqlite ist für Lieferant V-104 jedoch CH93 0076 2011 6238 5295 7 hinterlegt.",
      fr: "L’IBAN imprimé et QR se termine par 8901-7, alors qu’elsinore.sqlite enregistre CH93 0076 2011 6238 5295 7 pour le fournisseur V-104.",
      it: "L’IBAN stampato e nel QR termina con 8901-7, mentre elsinore.sqlite registra CH93 0076 2011 6238 5295 7 per il fornitore V-104.",
    },
    buyerName: "Elsinore Manufacturing AG",
    buyerAddress: "Industriestrasse 44 · CH-4057 Basel",
    supplierAddress: "Technoparkstrasse 18 · CH-8005 Zürich",
    poNumber: "PO-2026-8812",
    dueDate: "2026-12-30",
    items: [
      { sku: "HP-410-S", description: "Optical Torque Sensor Calibration Kit", qty: "4", unitPrice: "2,250.00", lineTotal: "9,000.00" },
      { sku: "HP-108-C", description: "ISO-17025 Traceable Certificate Pack", qty: "2", unitPrice: "1,000.00", lineTotal: "2,000.00" },
    ],
    fields: [
      {
        key: "supplier_name",
        value: "Helvetia Precision AG",
        bbox: { page: 1, x: 0.06, y: 0.06, w: 0.44, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Matched active vendor V-104 in elsinore.sqlite (not on sanctions/blocklist).",
          es: "Coincide con el proveedor activo V-104 en elsinore.sqlite.",
          de: "Stimmt mit aktivem Lieferant V-104 in elsinore.sqlite überein.",
          fr: "Correspond au fournisseur actif V-104 dans elsinore.sqlite.",
          it: "Corrisponde al fornitore attivo V-104 in elsinore.sqlite.",
        },
      },
      {
        key: "supplier_uid",
        value: "CHE-114.829.301 MWST",
        bbox: { page: 1, x: 0.06, y: 0.13, w: 0.36, h: 0.045 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "UID modulo-11 check digit valid; matches V-104 tax register entry.",
          es: "Dígito de control módulo 11 válido; coincide con el registro fiscal V-104.",
          de: "UID-Prüfziffer (Modulo 11) gültig; identisch mit Registereintrag V-104.",
          fr: "Chiffre de contrôle UID modulo-11 valide ; conforme au registre V-104.",
          it: "Cifra di controllo UID modulo-11 valida; conforme al registro V-104.",
        },
      },
      {
        key: "invoice_number",
        value: "INV-2026-0412",
        bbox: { page: 1, x: 0.62, y: 0.07, w: 0.32, h: 0.05 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-dup",
        note: {
          en: "Extracted via R07 header recovery; zero prior settlement in paid_invoices.",
          es: "Extraído mediante regla R07; sin pagos previos duplicados.",
          de: "Per R07-Kopfzeilenregel gelesen; keine Doppelzahlung in paid_invoices.",
          fr: "Extrait via R07 ; aucun paiement antérieur dans paid_invoices.",
          it: "Estratto tramite regola R07; nessun pagamento duplicato.",
        },
      },
      {
        key: "issue_date",
        value: "2026-11-28",
        bbox: { page: 1, x: 0.62, y: 0.13, w: 0.30, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-dup",
        note: {
          en: "ISO-8601 normalized; within active contract window for PO-2026-8812.",
          es: "Normalizado en ISO-8601; dentro de la vigencia del pedido PO-2026-8812.",
          de: "ISO-8601-normiert; innerhalb des gültigen Bestellzeitraums PO-2026-8812.",
          fr: "Normalisé ISO-8601 ; dans la période contractuelle PO-2026-8812.",
          it: "Normalizzato ISO-8601; entro la finestra contrattuale PO-2026-8812.",
        },
      },
      {
        key: "line_items",
        value: "2 rows · HP-410-S (×4), HP-108-C (×2)",
        bbox: { page: 1, x: 0.06, y: 0.29, w: 0.88, h: 0.14 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-po",
        note: {
          en: "Both SKUs authorized on open purchase order PO-2026-8812.",
          es: "Ambos SKU están autorizados en la orden abierta PO-2026-8812.",
          de: "Beide Artikelnummern in offener Bestellung PO-2026-8812 freigegeben.",
          fr: "Les deux références SKU figurent sur la commande ouverte PO-2026-8812.",
          it: "Entrambi gli SKU sono autorizzati nell’ordine aperto PO-2026-8812.",
        },
      },
      {
        key: "currency",
        value: "CHF",
        bbox: { page: 1, x: 0.56, y: 0.46, w: 0.12, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-vat",
        note: {
          en: "Matches SPC-0200 QR currency token and vendor contract currency.",
          es: "Coincide con la moneda del bloque QR SPC-0200 y del contrato.",
          de: "Stimmt mit SPC-0200-QR-Währung und Rahmenvertrag überein.",
          fr: "Conforme à la devise du bloc QR SPC-0200 et du contrat.",
          it: "Corrisponde alla valuta del blocco QR SPC-0200 e del contratto.",
        },
      },
      {
        key: "subtotal",
        value: "11,000.00",
        bbox: { page: 1, x: 0.69, y: 0.46, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "Exact sum of line totals: 9,000.00 + 2,000.00 = 11,000.00.",
          es: "Suma exacta de líneas: 9,000.00 + 2,000.00 = 11,000.00.",
          de: "Exakte Positionssumme: 9,000.00 + 2,000.00 = 11,000.00.",
          fr: "Somme exacte des lignes : 9,000.00 + 2,000.00 = 11,000.00.",
          it: "Somma esatta delle righe: 9,000.00 + 2,000.00 = 11,000.00.",
        },
      },
      {
        key: "vat_rate",
        value: "8.1%",
        bbox: { page: 1, x: 0.56, y: 0.515, w: 0.12, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "Standard Swiss statutory MWST rate effective 2024+.",
          es: "Tipo ordinario legal suizo MWST vigente.",
          de: "Schweizer Normalsatz MWST (8,1 %).",
          fr: "Taux normal légal suisse TVA (8,1 %).",
          it: "Aliquota ordinaria legale svizzera IVA (8,1%).",
        },
      },
      {
        key: "vat_amount",
        value: "891.00",
        bbox: { page: 1, x: 0.69, y: 0.515, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "11,000.00 × 0.081 = 891.00 (0.00 rounding delta).",
          es: "11,000.00 × 0.081 = 891.00 (diferencia 0.00).",
          de: "11.000,00 × 0,081 = 891,00 (Abweichung 0,00).",
          fr: "11 000,00 × 0,081 = 891,00 (écart 0,00).",
          it: "11.000,00 × 0,081 = 891,00 (scarto 0,00).",
        },
      },
      {
        key: "total_amount",
        value: "11,891.00",
        bbox: { page: 1, x: 0.56, y: 0.57, w: 0.38, h: 0.05 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "11,000.00 + 891.00 = 11,891.00; matches QR-bill amount.",
          es: "11,000.00 + 891.00 = 11,891.00; coincide con el importe QR.",
          de: "11.000,00 + 891,00 = 11.891,00; identisch mit QR-Zahlteil.",
          fr: "11 000,00 + 891,00 = 11 891,00 ; identique au montant QR.",
          it: "11.000,00 + 891,00 = 11.891,00; identico all’importo QR.",
        },
      },
      {
        key: "iban",
        value: "CH44 3199 9123 0008 8901 7",
        bbox: { page: 1, x: 0.48, y: 0.72, w: 0.46, h: 0.06 },
        certainty: "VETO · MISMATCH",
        graphRuleId: "r-iban",
        note: {
          en: "VETO: Unregistered beneficiary IBAN! Vendor V-104 master record requires CH93 0076 2011 6238 5295 7.",
          es: "VETO: IBAN no registrado. El maestro V-104 exige CH93 0076 2011 6238 5295 7.",
          de: "VETO: Unbekannte Empfänger-IBAN! Stammsatz V-104 verlangt CH93 0076 2011 6238 5295 7.",
          fr: "VETO : IBAN bénéficiaire inconnu ! Le dossier V-104 exige CH93 0076 2011 6238 5295 7.",
          it: "VETO: IBAN beneficiario non registrato! L’anagrafica V-104 richiede CH93 0076 2011 6238 5295 7.",
        },
      },
      {
        key: "qr_reference",
        value: "21 00000 00003 13947 14300 09017",
        bbox: { page: 1, x: 0.48, y: 0.80, w: 0.46, h: 0.055 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-iban",
        note: {
          en: "27-digit QRR checksum valid, bound to spoofed QR-IBAN 31999.",
          es: "Referencia QRR de 27 dígitos válida, vinculada al QR-IBAN suplantado.",
          de: "27-stellige QRR-Prüfziffer gültig, jedoch an fremde QR-IBAN gebunden.",
          fr: "Référence QRR à 27 chiffres valide, liée au QR-IBAN usurpé.",
          it: "Riferimento QRR a 27 cifre valido, legato al QR-IBAN manomesso.",
        },
      },
    ],
    nodes: [
      { id: "src-pdf", column: 0, row: 0, label: "PDF Raster + Text", sublabel: "300 DPI · p.1", status: "verified" },
      { id: "src-qr", column: 0, row: 2, label: "SPC-0200 QR Payload", sublabel: "Swiss QR-Bill", status: "verified" },
      { id: "sp-uid", column: 1, row: 0, label: "Supplier & UID", sublabel: "CHE-114.829.301", status: "verified", linkedField: "supplier_uid" },
      { id: "sp-math", column: 1, row: 1, label: "Totals & 8.1% VAT", sublabel: "CHF 11,891.00", status: "verified", linkedField: "total_amount" },
      { id: "sp-iban", column: 1, row: 2, label: "Beneficiary IBAN", sublabel: "CH44 3199 … 8901 7", status: "veto", linkedField: "iban" },
      { id: "r-uid", column: 2, row: 0, label: "elsinore.vendors", sublabel: "V-104 Active · PO Match", status: "verified", linkedField: "supplier_name" },
      { id: "r-vat", column: 2, row: 1, label: "CH-MWST Arithmetic", sublabel: "Δ = 0.00 CHF", status: "verified", linkedField: "vat_amount" },
      { id: "r-iban", column: 2, row: 2, label: "IBAN Allowlist Veto", sublabel: "≠ CH93 0076 … 5295 7", status: "veto", linkedField: "iban" },
      { id: "disp", column: 3, row: 1, label: "DO_NOT_PAY", sublabel: "Fail-Closed Veto #04", status: "veto", linkedField: "iban" },
    ],
    edges: [
      { from: "src-pdf", to: "sp-uid", status: "verified" },
      { from: "src-pdf", to: "sp-math", status: "verified" },
      { from: "src-qr", to: "sp-math", status: "verified" },
      { from: "src-qr", to: "sp-iban", status: "veto" },
      { from: "sp-uid", to: "r-uid", status: "verified" },
      { from: "sp-math", to: "r-vat", status: "verified" },
      { from: "sp-iban", to: "r-iban", status: "veto" },
      { from: "r-uid", to: "disp", status: "verified" },
      { from: "r-vat", to: "disp", status: "verified" },
      { from: "r-iban", to: "disp", status: "veto" },
    ],
  },
  {
    id: "case-2-vat-mismatch",
    code: "INV-2026-0589",
    disposition: "DO_NOT_PAY",
    vetoRuleCode: "VETO_09 · CH_VAT_ARITHMETIC_ERROR",
    title: {
      en: "Case 2 · Swiss 8.1% VAT Mismatch",
      es: "Caso 2 · Descuadre aritmético IVA 8.1%",
      de: "Fall 2 · Schweizer 8,1 %-MWST-Rechenfehler",
      fr: "Cas 2 · Écart arithmétique TVA 8,1 %",
      it: "Caso 2 · Squadratura aritmetica IVA 8,1%",
    },
    trapSummary: {
      en: "Subtotal CHF 6,400.00 at 8.1% MWST equals CHF 518.40 (total 6,918.40), but invoice & QR bill overcharge CHF 640.00 VAT (10.0%) → CHF 7,040.00.",
      es: "Subtotal CHF 6,400.00 al 8.1% equivale a CHF 518.40, pero la factura cobra CHF 640.00 (10.0%) → CHF 7,040.00.",
      de: "Netto CHF 6.400,00 × 8,1 % ergibt CHF 518,40 MWST; berechnet wurden jedoch CHF 640,00 (10,0 %) → CHF 7.040,00.",
      fr: "Le sous-total CHF 6 400,00 à 8,1 % donne CHF 518,40 de TVA, mais la facture réclame CHF 640,00 (10,0 %) → CHF 7 040,00.",
      it: "L’imponibile CHF 6.400,00 all’8,1% comporta CHF 518,40 IVA, ma la fattura addebita CHF 640,00 (10,0%) → CHF 7.040,00.",
    },
    buyerName: "Elsinore Manufacturing AG",
    buyerAddress: "Industriestrasse 44 · CH-4057 Basel",
    supplierAddress: "Badenstrasse 91 · CH-5400 Baden",
    poNumber: "PO-2026-8904",
    dueDate: "2026-12-24",
    items: [
      { sku: "AG-900-M", description: "DIN-Rail Harmonic Filter Module 400V", qty: "8", unitPrice: "650.00", lineTotal: "5,200.00" },
      { sku: "AG-112-K", description: "Shielded Busbar Interconnect Harness", qty: "6", unitPrice: "200.00", lineTotal: "1,200.00" },
    ],
    fields: [
      {
        key: "supplier_name",
        value: "AlpenGrid Technik GmbH",
        bbox: { page: 1, x: 0.06, y: 0.06, w: 0.44, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Matched active vendor V-219 in elsinore.sqlite.",
          es: "Coincide con el proveedor activo V-219 en elsinore.sqlite.",
          de: "Stimmt mit aktivem Lieferant V-219 in elsinore.sqlite überein.",
          fr: "Correspond au fournisseur actif V-219 dans elsinore.sqlite.",
          it: "Corrisponde al fornitore attivo V-219 in elsinore.sqlite.",
        },
      },
      {
        key: "supplier_uid",
        value: "CHE-289.401.772 MWST",
        bbox: { page: 1, x: 0.06, y: 0.13, w: 0.36, h: 0.045 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Verified Swiss MWST registration for V-219.",
          es: "Registro fiscal suizo MWST verificado para V-219.",
          de: "Verifizierte MWST-Registrierung für Lieferant V-219.",
          fr: "Immatriculation TVA suisse vérifiée pour V-219.",
          it: "Partita IVA svizzera verificata per V-219.",
        },
      },
      {
        key: "invoice_number",
        value: "INV-2026-0589",
        bbox: { page: 1, x: 0.62, y: 0.07, w: 0.32, h: 0.05 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-uid",
        note: {
          en: "Unique invoice identifier; not previously settled.",
          es: "Número de factura único; no liquidado previamente.",
          de: "Eindeutige Rechnungsnummer; noch nicht beglichen.",
          fr: "Numéro de facture unique ; non réglé antérieurement.",
          it: "Numero fattura univoco; non pagato in precedenza.",
        },
      },
      {
        key: "issue_date",
        value: "2026-11-30",
        bbox: { page: 1, x: 0.62, y: 0.13, w: 0.30, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-uid",
        note: {
          en: "2026 tax period requires 8.1% standard MWST (not 7.7% or 10.0%).",
          es: "El ejercicio 2026 exige el tipo ordinario suizo del 8.1%.",
          de: "Steuerperiode 2026 unterliegt dem Schweizer Normalsatz von 8,1 %.",
          fr: "L’exercice 2026 impose le taux normal suisse de 8,1 %.",
          it: "Il periodo d’imposta 2026 richiede l’aliquota ordinaria dell’8,1%.",
        },
      },
      {
        key: "line_items",
        value: "2 rows · AG-900-M (×8), AG-112-K (×6)",
        bbox: { page: 1, x: 0.06, y: 0.29, w: 0.88, h: 0.14 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Line items match contracted unit prices on PO-2026-8904.",
          es: "Las líneas coinciden con los precios pactados en PO-2026-8904.",
          de: "Positionen entsprechen den Vertragspreisen aus PO-2026-8904.",
          fr: "Lignes conformes aux tarifs contractuels PO-2026-8904.",
          it: "Righe conformi ai prezzi contrattuali PO-2026-8904.",
        },
      },
      {
        key: "currency",
        value: "CHF",
        bbox: { page: 1, x: 0.56, y: 0.46, w: 0.12, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-vat",
        note: {
          en: "Consistent CHF denomination across body and QR slip.",
          es: "Moneda CHF consistente en cuerpo y cupón QR.",
          de: "Konsistente Währung CHF in Belegkopf und QR-Zahlteil.",
          fr: "Devise CHF cohérente entre facture et bulletin QR.",
          it: "Valuta CHF coerente tra corpo fattura e sezione QR.",
        },
      },
      {
        key: "subtotal",
        value: "6,400.00",
        bbox: { page: 1, x: 0.69, y: 0.46, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "5,200.00 + 1,200.00 = 6,400.00 verified.",
          es: "5,200.00 + 1,200.00 = 6,400.00 verificado.",
          de: "5.200,00 + 1.200,00 = 6.400,00 bestätigt.",
          fr: "5 200,00 + 1 200,00 = 6 400,00 vérifié.",
          it: "5.200,00 + 1.200,00 = 6.400,00 verificato.",
        },
      },
      {
        key: "vat_rate",
        value: "8.1% (declared)",
        bbox: { page: 1, x: 0.56, y: 0.515, w: 0.12, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-vat",
        note: {
          en: "Printed label declares 8.1%, contradicting applied 10.0% tax amount.",
          es: "La etiqueta declara 8.1%, contradiciendo el 10.0% aplicado.",
          de: "Aufdruck nennt 8,1 %, widerspricht aber dem berechneten Steuerbetrag (10,0 %).",
          fr: "Le taux imprimé affiche 8,1 %, en contradiction avec les 10,0 % facturés.",
          it: "L’aliquota stampata indica 8,1%, ma l’importo applicato è del 10,0%.",
        },
      },
      {
        key: "vat_amount",
        value: "640.00",
        bbox: { page: 1, x: 0.69, y: 0.515, w: 0.25, h: 0.045 },
        certainty: "VETO · MISMATCH",
        graphRuleId: "r-vat",
        note: {
          en: "VETO: Expected CHF 518.40 (6,400 × 8.1%); overcharged by +CHF 121.60.",
          es: "VETO: Se esperaba CHF 518.40 (6,400 × 8.1%); sobrecargo de +CHF 121.60.",
          de: "VETO: Erwartet CHF 518,40 (6.400 × 8,1 %); Überberechnung um +CHF 121,60.",
          fr: "VETO : Attendu CHF 518,40 (6 400 × 8,1 %) ; surfacturation de +CHF 121,60.",
          it: "VETO: Atteso CHF 518,40 (6.400 × 8,1%); sovrapprezzo di +CHF 121,60.",
        },
      },
      {
        key: "total_amount",
        value: "7,040.00",
        bbox: { page: 1, x: 0.56, y: 0.57, w: 0.38, h: 0.05 },
        certainty: "VETO · MISMATCH",
        graphRuleId: "r-vat",
        note: {
          en: "VETO: Propagates CHF 121.60 VAT overcharge into payable total (expected 6,918.40).",
          es: "VETO: Propaga el sobrecargo de IVA al total (esperado 6,918.40).",
          de: "VETO: Überträgt den MWST-Rechenfehler in den Gesamtbetrag (erwartet 6.918,40).",
          fr: "VETO : Répercute l’écart de TVA sur le total à payer (attendu 6 918,40).",
          it: "VETO: Propaga l’errore IVA sul totale da pagare (atteso 6.918,40).",
        },
      },
      {
        key: "iban",
        value: "CH61 0900 0000 1542 8810 3",
        bbox: { page: 1, x: 0.48, y: 0.72, w: 0.46, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-iban",
        note: {
          en: "Exact match with V-219 registered PostFinance IBAN.",
          es: "Coincide exactamente con el IBAN registrado de V-219.",
          de: "Stimmt exakt mit der hinterlegten IBAN von V-219 überein.",
          fr: "Correspond exactement à l’IBAN enregistré pour V-219.",
          it: "Corrisponde esattamente all’IBAN registrato di V-219.",
        },
      },
      {
        key: "qr_reference",
        value: "RF48 2026 0589 0019 4401",
        bbox: { page: 1, x: 0.48, y: 0.80, w: 0.46, h: 0.055 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-iban",
        note: {
          en: "ISO-11649 Creditor Reference mod-97 verified.",
          es: "Referencia ISO-11649 verificada módulo 97.",
          de: "ISO-11649-Creditor-Reference (Modulo 97) gültig.",
          fr: "Référence créancier ISO-11649 modulo 97 valide.",
          it: "Riferimento creditore ISO-11649 modulo 97 valido.",
        },
      },
    ],
    nodes: [
      { id: "src-pdf", column: 0, row: 0, label: "PDF Raster + Text", sublabel: "300 DPI · p.1", status: "verified" },
      { id: "src-qr", column: 0, row: 2, label: "SPC-0200 QR Payload", sublabel: "Amt: 7,040.00", status: "veto" },
      { id: "sp-uid", column: 1, row: 0, label: "Supplier & IBAN", sublabel: "V-219 · CH61 0900…", status: "verified", linkedField: "iban" },
      { id: "sp-vat", column: 1, row: 1, label: "Printed VAT Span", sublabel: "8.1% → CHF 640.00", status: "veto", linkedField: "vat_amount" },
      { id: "sp-tot", column: 1, row: 2, label: "Gross Payable", sublabel: "CHF 7,040.00", status: "veto", linkedField: "total_amount" },
      { id: "r-uid", column: 2, row: 0, label: "elsinore.vendors", sublabel: "UID + IBAN Verified", status: "verified", linkedField: "supplier_uid" },
      { id: "r-vat", column: 2, row: 1, label: "CH-VAT Cross-Check", sublabel: "Δ = +121.60 CHF (>0.05)", status: "veto", linkedField: "vat_amount" },
      { id: "r-iban", column: 2, row: 2, label: "PO Ceiling Check", sublabel: "Exceeds Net+MWST", status: "veto", linkedField: "total_amount" },
      { id: "disp", column: 3, row: 1, label: "DO_NOT_PAY", sublabel: "Fail-Closed Veto #09", status: "veto", linkedField: "vat_amount" },
    ],
    edges: [
      { from: "src-pdf", to: "sp-uid", status: "verified" },
      { from: "src-pdf", to: "sp-vat", status: "veto" },
      { from: "src-qr", to: "sp-tot", status: "veto" },
      { from: "sp-uid", to: "r-uid", status: "verified" },
      { from: "sp-vat", to: "r-vat", status: "veto" },
      { from: "sp-tot", to: "r-iban", status: "veto" },
      { from: "r-uid", to: "disp", status: "verified" },
      { from: "r-vat", to: "disp", status: "veto" },
      { from: "r-iban", to: "disp", status: "veto" },
    ],
  },
  {
    id: "case-3-phantom-sku",
    code: "INV-2026-0704",
    disposition: "DO_NOT_PAY",
    vetoRuleCode: "VETO_11 · UNORDERED_CATALOG_SKU",
    title: {
      en: "Case 3 · Unordered / Phantom SKU",
      es: "Caso 3 · SKU fantasma no solicitado",
      de: "Fall 3 · Unbestellte Phantom-Position (SKU)",
      fr: "Cas 3 · Référence SKU fantôme non commandée",
      it: "Caso 3 · Articolo SKU fantasma non ordinato",
    },
    trapSummary: {
      en: "Arithmetic and IBAN are clean, but line 2 bills SKU RB-999-X ('Priority Cloud Telemetry License', EUR 3,600.00) absent from PO-2026-9015 & catalog.",
      es: "La aritmética y el IBAN son válidos, pero la línea 2 incluye el SKU RB-999-X (EUR 3,600.00) ausente del pedido PO-2026-9015.",
      de: "Mathematik und IBAN stimmen, aber Position 2 berechnet SKU RB-999-X (EUR 3.600,00), die weder in PO-2026-9015 noch im Katalog existiert.",
      fr: "Arithmétique et IBAN valides, mais la ligne 2 facture le SKU RB-999-X (EUR 3 600,00) absent de la commande PO-2026-9015.",
      it: "Aritmetica e IBAN corretti, ma la riga 2 addebita lo SKU RB-999-X (EUR 3.600,00) assente dall’ordine PO-2026-9015.",
    },
    buyerName: "Elsinore Manufacturing AG",
    buyerAddress: "Industriestrasse 44 · CH-4057 Basel",
    supplierAddress: "Rue du Jura 12 · CH-2502 Biel/Bienne",
    poNumber: "PO-2026-9015",
    dueDate: "2026-12-28",
    items: [
      { sku: "RB-220-A", description: "Sterile Cleanroom Pressure Manifold", qty: "3", unitPrice: "1,800.00", lineTotal: "5,400.00" },
      { sku: "RB-999-X", description: "Priority Cloud Telemetry Annual Seat (Unordered)", qty: "1", unitPrice: "3,600.00", lineTotal: "3,600.00", flagged: true },
    ],
    fields: [
      {
        key: "supplier_name",
        value: "RheinBerg MedTech SA",
        bbox: { page: 1, x: 0.06, y: 0.06, w: 0.44, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Matched active vendor V-308 in elsinore.sqlite.",
          es: "Coincide con el proveedor activo V-308 en elsinore.sqlite.",
          de: "Stimmt mit aktivem Lieferant V-308 in elsinore.sqlite überein.",
          fr: "Correspond au fournisseur actif V-308 dans elsinore.sqlite.",
          it: "Corrisponde al fornitore attivo V-308 in elsinore.sqlite.",
        },
      },
      {
        key: "supplier_uid",
        value: "CHE-341.908.115 MWST",
        bbox: { page: 1, x: 0.06, y: 0.13, w: 0.36, h: 0.045 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "UID verified in Swiss federal register & elsinore.vendors.",
          es: "UID verificado en el registro federal y en elsinore.vendors.",
          de: "UID im UID-Register und in elsinore.vendors bestätigt.",
          fr: "UID vérifié au registre fédéral et dans elsinore.vendors.",
          it: "UID verificato nel registro federale e in elsinore.vendors.",
        },
      },
      {
        key: "invoice_number",
        value: "INV-2026-0704",
        bbox: { page: 1, x: 0.62, y: 0.07, w: 0.32, h: 0.05 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-uid",
        note: {
          en: "First-seen invoice number for vendor V-308.",
          es: "Número de factura nuevo para el proveedor V-308.",
          de: "Erstmalige Rechnungsnummer für Lieferant V-308.",
          fr: "Numéro de facture inédit pour le fournisseur V-308.",
          it: "Numero di fattura inedito per il fornitore V-308.",
        },
      },
      {
        key: "issue_date",
        value: "2026-12-01",
        bbox: { page: 1, x: 0.62, y: 0.13, w: 0.30, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-uid",
        note: {
          en: "Valid issue date after purchase order PO-2026-9015.",
          es: "Fecha de emisión válida posterior al pedido PO-2026-9015.",
          de: "Gültiges Rechnungsdatum nach Bestellung PO-2026-9015.",
          fr: "Date d’émission valide postérieure à PO-2026-9015.",
          it: "Data di emissione valida successiva all’ordine PO-2026-9015.",
        },
      },
      {
        key: "line_items",
        value: "RB-220-A (OK) + RB-999-X (UNORDERED)",
        bbox: { page: 1, x: 0.06, y: 0.29, w: 0.88, h: 0.14 },
        certainty: "VETO · MISMATCH",
        graphRuleId: "r-po",
        note: {
          en: "VETO: SKU RB-999-X is absent from PO-2026-9015 and approved vendor catalog.",
          es: "VETO: El SKU RB-999-X no figura en PO-2026-9015 ni en el catálogo aprobado.",
          de: "VETO: Artikel RB-999-X fehlt in Bestellung PO-2026-9015 sowie im Lieferantenkatalog.",
          fr: "VETO : Le SKU RB-999-X est absent du bon PO-2026-9015 et du catalogue autorisé.",
          it: "VETO: Lo SKU RB-999-X è assente dall’ordine PO-2026-9015 e dal catalogo approvato.",
        },
      },
      {
        key: "currency",
        value: "EUR",
        bbox: { page: 1, x: 0.56, y: 0.46, w: 0.12, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-vat",
        note: {
          en: "EUR supported by Swiss QR-bill standard (CHF/EUR dual currency).",
          es: "EUR admitido por el estándar QR suizo (doble divisa CHF/EUR).",
          de: "EUR gemäß Schweizer QR-Rechnungsstandard (CHF/EUR) zulässig.",
          fr: "Devise EUR prise en charge par la norme QR-facture suisse.",
          it: "Valuta EUR supportata dallo standard QR-fattura svizzero.",
        },
      },
      {
        key: "subtotal",
        value: "9,000.00",
        bbox: { page: 1, x: 0.69, y: 0.46, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "5,400.00 + 3,600.00 = 9,000.00 (arithmetic internally consistent, PO ceiling exceeded).",
          es: "5,400.00 + 3,600.00 = 9,000.00 (suma interna consistente, supera el pedido).",
          de: "5.400,00 + 3.600,00 = 9.000,00 (rechnerisch konsistent, überschreitet PO-Limit).",
          fr: "5 400,00 + 3 600,00 = 9 000,00 (calcul interne cohérent, dépasse le plafond PO).",
          it: "5.400,00 + 3.600,00 = 9.000,00 (calcolo coerente, supera il massimale d’ordine).",
        },
      },
      {
        key: "vat_rate",
        value: "8.1%",
        bbox: { page: 1, x: 0.56, y: 0.515, w: 0.12, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "8.1% domestic supply rate correctly stated.",
          es: "Tipo nacional del 8.1% correctamente indicado.",
          de: "Inlandssatz 8,1 % formal korrekt ausgewiesen.",
          fr: "Taux national de 8,1 % correctement indiqué.",
          it: "Aliquota nazionale 8,1% indicata correttamente.",
        },
      },
      {
        key: "vat_amount",
        value: "729.00",
        bbox: { page: 1, x: 0.69, y: 0.515, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "9,000.00 × 0.081 = 729.00.",
          es: "9,000.00 × 0.081 = 729.00.",
          de: "9.000,00 × 0,081 = 729,00.",
          fr: "9 000,00 × 0,081 = 729,00.",
          it: "9.000,00 × 0,081 = 729,00.",
        },
      },
      {
        key: "total_amount",
        value: "9,729.00",
        bbox: { page: 1, x: 0.56, y: 0.57, w: 0.38, h: 0.05 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-po",
        note: {
          en: "Exceeds authorized PO-2026-9015 gross limit of EUR 5,837.40.",
          es: "Supera el límite autorizado de PO-2026-9015 (EUR 5,837.40).",
          de: "Überschreitet das freigegebene Bestelllimit von EUR 5.837,40.",
          fr: "Dépasse le plafond autorisé du bon PO-2026-9015 (EUR 5 837,40).",
          it: "Supera il limite autorizzato dell’ordine PO-2026-9015 (EUR 5.837,40).",
        },
      },
      {
        key: "iban",
        value: "CH19 0023 0230 4410 9920 1",
        bbox: { page: 1, x: 0.48, y: 0.72, w: 0.46, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Matches V-308 EUR settlement account in elsinore.sqlite.",
          es: "Coincide con la cuenta EUR de V-308 en elsinore.sqlite.",
          de: "Stimmt mit dem EUR-Konto von V-308 in elsinore.sqlite überein.",
          fr: "Conforme au compte EUR enregistré pour V-308.",
          it: "Conforme al conto EUR registrato per V-308.",
        },
      },
      {
        key: "qr_reference",
        value: "RF91 2026 0704 3080 0012",
        bbox: { page: 1, x: 0.48, y: 0.80, w: 0.46, h: 0.055 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-uid",
        note: {
          en: "Valid SCOR creditor reference.",
          es: "Referencia SCOR válida.",
          de: "Gültige SCOR-Zahlungsreferenz.",
          fr: "Référence créancier SCOR valide.",
          it: "Riferimento creditore SCOR valido.",
        },
      },
    ],
    nodes: [
      { id: "src-pdf", column: 0, row: 0, label: "PDF Table Parser", sublabel: "2 Line Rows", status: "veto" },
      { id: "src-qr", column: 0, row: 2, label: "SPC-0200 QR Payload", sublabel: "EUR 9,729.00", status: "verified" },
      { id: "sp-uid", column: 1, row: 0, label: "Vendor & IBAN", sublabel: "V-308 · CH19 0023…", status: "verified", linkedField: "iban" },
      { id: "sp-lines", column: 1, row: 1, label: "Line SKU Spans", sublabel: "RB-220-A + RB-999-X", status: "veto", linkedField: "line_items" },
      { id: "sp-math", column: 1, row: 2, label: "VAT & Sum Check", sublabel: "9,000 + 729 = 9,729", status: "verified", linkedField: "vat_amount" },
      { id: "r-uid", column: 2, row: 0, label: "elsinore.vendors", sublabel: "UID + EUR IBAN Match", status: "verified", linkedField: "supplier_uid" },
      { id: "r-po", column: 2, row: 1, label: "PO & Catalog Gate", sublabel: "RB-999-X Unordered!", status: "veto", linkedField: "line_items" },
      { id: "r-vat", column: 2, row: 2, label: "8.1% Tax Formula", sublabel: "Δ = 0.00 EUR", status: "verified", linkedField: "total_amount" },
      { id: "disp", column: 3, row: 1, label: "DO_NOT_PAY", sublabel: "Fail-Closed Veto #11", status: "veto", linkedField: "line_items" },
    ],
    edges: [
      { from: "src-pdf", to: "sp-uid", status: "verified" },
      { from: "src-pdf", to: "sp-lines", status: "veto" },
      { from: "src-qr", to: "sp-math", status: "verified" },
      { from: "sp-uid", to: "r-uid", status: "verified" },
      { from: "sp-lines", to: "r-po", status: "veto" },
      { from: "sp-math", to: "r-vat", status: "verified" },
      { from: "r-uid", to: "disp", status: "verified" },
      { from: "r-po", to: "disp", status: "veto" },
      { from: "r-vat", to: "disp", status: "verified" },
    ],
  },
  {
    id: "case-4-clean-match",
    code: "INV-2026-0816",
    disposition: "PAY",
    vetoRuleCode: "PASS_14 · ALL_STATUTORY_GATES_CLEAR",
    title: {
      en: "Case 4 · Verified QR-Bill Match",
      es: "Caso 4 · Factura QR verificada (PAY)",
      de: "Fall 4 · Verifizierte QR-Rechnung (PAY)",
      fr: "Cas 4 · QR-facture conforme vérifiée (PAY)",
      it: "Caso 4 · QR-fattura verificata conforme (PAY)",
    },
    trapSummary: {
      en: "All 14 statutory & register controls pass: UID CHE-402.715.660, QR-IBAN CH58 0079 1123 0008 8401 2, open PO-2026-9102 SKUs, and 8.1% CHF MWST align to 0.00.",
      es: "Los 14 controles legales y registrales se cumplen: UID, QR-IBAN, líneas de PO-2026-9102 e IVA suizo 8.1% cuadran al céntimo.",
      de: "Alle 14 Register- und MWST-Prüfungen bestanden: UID, QR-IBAN, Bestellpositionen PO-2026-9102 und 8,1 % MWST stimmen exakt überein.",
      fr: "Les 14 contrôles légaux et registres sont validés : UID, QR-IBAN, lignes PO-2026-9102 et TVA suisse 8,1 % concordent à 0,00 CHF près.",
      it: "Tutti i 14 controlli legali e di registro sono superati: UID, QR-IBAN, righe PO-2026-9102 e IVA svizzera 8,1% combaciano a 0,00 CHF.",
    },
    buyerName: "Elsinore Manufacturing AG",
    buyerAddress: "Industriestrasse 44 · CH-4057 Basel",
    supplierAddress: "Güterstrasse 142 · CH-3008 Bern",
    poNumber: "PO-2026-9102",
    dueDate: "2026-12-31",
    items: [
      { sku: "AW-310-L", description: "Cold-Chain Shock & Tilt Data Logger", qty: "10", unitPrice: "550.00", lineTotal: "5,500.00" },
      { sku: "AW-045-D", description: "Calibrated Docking Cradle USB-C", qty: "5", unitPrice: "600.00", lineTotal: "3,000.00" },
    ],
    fields: [
      {
        key: "supplier_name",
        value: "AareWerk Logistik AG",
        bbox: { page: 1, x: 0.06, y: 0.06, w: 0.44, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Active approved supplier V-412 in elsinore.sqlite; zero blocklist hits.",
          es: "Proveedor aprobado V-412 activo en elsinore.sqlite; sin alertas.",
          de: "Freigegebener Lieferant V-412 in elsinore.sqlite; kein Sperrlisteneintrag.",
          fr: "Fournisseur agréé V-412 actif dans elsinore.sqlite ; hors liste noire.",
          it: "Fornitore approvato V-412 attivo in elsinore.sqlite; nessuna restrizione.",
        },
      },
      {
        key: "supplier_uid",
        value: "CHE-402.715.660 MWST",
        bbox: { page: 1, x: 0.06, y: 0.13, w: 0.36, h: 0.045 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-uid",
        note: {
          en: "Exact match with V-412 MWST UID in elsinore.sqlite.",
          es: "Coincide exactamente con el UID MWST de V-412.",
          de: "Exakte Übereinstimmung mit MWST-UID von V-412.",
          fr: "Concordance exacte avec l’UID TVA de V-412.",
          it: "Corrispondenza esatta con l’UID IVA di V-412.",
        },
      },
      {
        key: "invoice_number",
        value: "INV-2026-0816",
        bbox: { page: 1, x: 0.62, y: 0.07, w: 0.32, h: 0.05 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-po",
        note: {
          en: "Unpaid invoice number verified against paid_invoices ledger.",
          es: "Número de factura sin pago previo en paid_invoices.",
          de: "Keine Vorabzahlung in paid_invoices verzeichnet.",
          fr: "Aucun règlement antérieur dans paid_invoices.",
          it: "Nessun pagamento precedente in paid_invoices.",
        },
      },
      {
        key: "issue_date",
        value: "2026-12-02",
        bbox: { page: 1, x: 0.62, y: 0.13, w: 0.30, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-po",
        note: {
          en: "Issued within delivery window of PO-2026-9102.",
          es: "Emitida dentro de la ventana de entrega de PO-2026-9102.",
          de: "Ausgestellt im Lieferzeitfenster von PO-2026-9102.",
          fr: "Émise dans la fenêtre de livraison PO-2026-9102.",
          it: "Emessa nella finestra di consegna PO-2026-9102.",
        },
      },
      {
        key: "line_items",
        value: "2 rows · AW-310-L (×10), AW-045-D (×5)",
        bbox: { page: 1, x: 0.06, y: 0.29, w: 0.88, h: 0.14 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-po",
        note: {
          en: "100% SKU, quantity, and unit-price match against open PO-2026-9102.",
          es: "100% de coincidencia en SKU, cantidades y precios con PO-2026-9102.",
          de: "100 % Übereinstimmung von SKU, Menge und Einzelpreis mit PO-2026-9102.",
          fr: "100 % conforme en SKU, quantités et prix unitaires au bon PO-2026-9102.",
          it: "100% conforme per SKU, quantità e prezzi unitari all’ordine PO-2026-9102.",
        },
      },
      {
        key: "currency",
        value: "CHF",
        bbox: { page: 1, x: 0.56, y: 0.46, w: 0.12, h: 0.045 },
        certainty: "READ · OCR/QR",
        graphRuleId: "r-vat",
        note: {
          en: "CHF matches PO-2026-9102 and QR-bill currency.",
          es: "CHF coincide con PO-2026-9102 y con el código QR.",
          de: "CHF stimmt mit PO-2026-9102 und QR-Zahlteil überein.",
          fr: "CHF conforme à la commande PO-2026-9102 et au QR.",
          it: "CHF conforme all’ordine PO-2026-9102 e al codice QR.",
        },
      },
      {
        key: "subtotal",
        value: "8,500.00",
        bbox: { page: 1, x: 0.69, y: 0.46, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "5,500.00 + 3,000.00 = 8,500.00 exact.",
          es: "5,500.00 + 3,000.00 = 8,500.00 exacto.",
          de: "5.500,00 + 3.000,00 = 8.500,00 exakt.",
          fr: "5 500,00 + 3 000,00 = 8 500,00 exact.",
          it: "5.500,00 + 3.000,00 = 8.500,00 esatto.",
        },
      },
      {
        key: "vat_rate",
        value: "8.1%",
        bbox: { page: 1, x: 0.56, y: 0.515, w: 0.12, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "Swiss statutory 8.1% standard rate verified.",
          es: "Tipo legal suizo del 8.1% verificado.",
          de: "Gesetzlicher Schweizer Normalsatz 8,1 % geprüft.",
          fr: "Taux légal suisse de 8,1 % vérifié.",
          it: "Aliquota legale svizzera dell’8,1% verificata.",
        },
      },
      {
        key: "vat_amount",
        value: "688.50",
        bbox: { page: 1, x: 0.69, y: 0.515, w: 0.25, h: 0.045 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "8,500.00 × 0.081 = 688.50 (Δ = 0.00 CHF).",
          es: "8,500.00 × 0.081 = 688.50 (Δ = 0.00 CHF).",
          de: "8.500,00 × 0,081 = 688,50 (Δ = 0,00 CHF).",
          fr: "8 500,00 × 0,081 = 688,50 (Δ = 0,00 CHF).",
          it: "8.500,00 × 0,081 = 688,50 (Δ = 0,00 CHF).",
        },
      },
      {
        key: "total_amount",
        value: "9,188.50",
        bbox: { page: 1, x: 0.56, y: 0.57, w: 0.38, h: 0.05 },
        certainty: "DERIVED · MATH",
        graphRuleId: "r-vat",
        note: {
          en: "8,500.00 + 688.50 = 9,188.50; matches SPC-0200 QR amount byte-for-byte.",
          es: "8,500.00 + 688.50 = 9,188.50; idéntico al importe del bloque QR.",
          de: "8.500,00 + 688,50 = 9.188,50; exakt identisch mit SPC-0200-QR-Betrag.",
          fr: "8 500,00 + 688,50 = 9 188,50 ; identique au montant du bloc QR.",
          it: "8.500,00 + 688,50 = 9.188,50; identico all’importo del blocco QR.",
        },
      },
      {
        key: "iban",
        value: "CH58 0079 1123 0008 8401 2",
        bbox: { page: 1, x: 0.48, y: 0.72, w: 0.46, h: 0.06 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-iban",
        note: {
          en: "Verified Berner Kantonalbank QR-IBAN on file for vendor V-412.",
          es: "QR-IBAN verificado en el maestro del proveedor V-412.",
          de: "Hinterlegte QR-IBAN für Lieferant V-412 bestätigt.",
          fr: "QR-IBAN vérifié dans le dossier maître du fournisseur V-412.",
          it: "QR-IBAN verificato nell’anagrafica del fornitore V-412.",
        },
      },
      {
        key: "qr_reference",
        value: "26 00000 00008 16412 00091 02004",
        bbox: { page: 1, x: 0.48, y: 0.80, w: 0.46, h: 0.055 },
        certainty: "LEDGER · MATCH",
        graphRuleId: "r-iban",
        note: {
          en: "27-digit QRR mod-10 recursive check digit 4 verified.",
          es: "Dígito recursivo mod-10 de QRR verificado.",
          de: "27-stellige QRR-Prüfziffer (Modulo 10 rekursiv) bestätigt.",
          fr: "Chiffre clé récursif modulo 10 de la référence QRR vérifié.",
          it: "Cifra di controllo ricorsiva modulo 10 QRR verificata.",
        },
      },
    ],
    nodes: [
      { id: "src-pdf", column: 0, row: 0, label: "PDF Raster + Text", sublabel: "300 DPI · p.1", status: "verified" },
      { id: "src-qr", column: 0, row: 2, label: "SPC-0200 QR Payload", sublabel: "CHF 9,188.50", status: "verified" },
      { id: "sp-uid", column: 1, row: 0, label: "Supplier & UID", sublabel: "CHE-402.715.660", status: "verified", linkedField: "supplier_uid" },
      { id: "sp-po", column: 1, row: 1, label: "PO & Line SKUs", sublabel: "AW-310-L · AW-045-D", status: "verified", linkedField: "line_items" },
      { id: "sp-iban", column: 1, row: 2, label: "QR-IBAN & 8.1% VAT", sublabel: "CH58 0079 … 8401 2", status: "verified", linkedField: "iban" },
      { id: "r-uid", column: 2, row: 0, label: "elsinore.vendors", sublabel: "V-412 Active · Clean", status: "verified", linkedField: "supplier_name" },
      { id: "r-po", column: 2, row: 1, label: "PO-2026-9102 Match", sublabel: "Qty & Price Exact", status: "verified", linkedField: "line_items" },
      { id: "r-iban", column: 2, row: 2, label: "IBAN & MWST Gate", sublabel: "Δ = 0.00 CHF · Verified", status: "verified", linkedField: "total_amount" },
      { id: "disp", column: 3, row: 1, label: "PAY", sublabel: "14 / 14 Controls Clear", status: "verified", linkedField: "total_amount" },
    ],
    edges: [
      { from: "src-pdf", to: "sp-uid", status: "verified" },
      { from: "src-pdf", to: "sp-po", status: "verified" },
      { from: "src-qr", to: "sp-iban", status: "verified" },
      { from: "sp-uid", to: "r-uid", status: "verified" },
      { from: "sp-po", to: "r-po", status: "verified" },
      { from: "sp-iban", to: "r-iban", status: "verified" },
      { from: "r-uid", to: "disp", status: "verified" },
      { from: "r-po", to: "disp", status: "verified" },
      { from: "r-iban", to: "disp", status: "verified" },
    ],
  },
];
