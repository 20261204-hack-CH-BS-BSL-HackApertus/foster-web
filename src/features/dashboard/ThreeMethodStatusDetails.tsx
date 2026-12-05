import census from "../../../public/evidence/supplier-holdout/three-method-37-status.json";
import styles from "./Dashboard.module.css";

const labels = {
  en: {
    target: "Planned invoices", suppliers: "Planned suppliers", runs: "Admitted / planned batches",
    original: "Original 8B", focused: "Supplier ID and IBAN", lean: "Combined with invoice number and date",
    counts: "Verified predictions / planned invoices", unknown: "Count unverified",
    paired: "Invoices with verified predictions from all three methods / planned invoices",
    supplierCoverage: "We did not count how many enrolled suppliers appear in the invoices with all three predictions.",
    deadline: "Deadline for admitting new batches", observed: "Execution counts verified at",
    answers: "Reference answers", sealed: "Kept sealed", board: "See Foster’s final team standing on the Kaggle competition card.",
  },
  es: {
    target: "Facturas previstas", suppliers: "Proveedores previstos", runs: "Lotes admitidos / previstos",
    original: "8B original", focused: "Identificador del proveedor e IBAN", lean: "Combinado con número y fecha de factura",
    counts: "Predicciones verificadas / facturas previstas", unknown: "Cantidad sin verificar",
    paired: "Facturas con predicciones verificadas de los tres métodos / facturas previstas",
    supplierCoverage: "No se contó cuántos de los proveedores inscritos aparecen en las facturas con las tres predicciones.",
    deadline: "Plazo para admitir nuevos lotes", observed: "Fecha de verificación del recuento",
    answers: "Respuestas de referencia", sealed: "Permanecieron selladas", board: "Consulta la clasificación final del equipo Foster en la ficha del concurso de Kaggle.",
  },
  de: {
    target: "Geplante Rechnungen", suppliers: "Geplante Lieferanten", runs: "Zugelassene / geplante Stapel",
    original: "Ursprüngliches 8B", focused: "Lieferanten-ID und IBAN", lean: "Kombiniert mit Rechnungsnummer und Datum",
    counts: "Bestätigte Vorhersagen / geplante Rechnungen", unknown: "Anzahl unbestätigt",
    paired: "Rechnungen mit bestätigten Vorhersagen aller drei Verfahren / geplante Rechnungen",
    supplierCoverage: "Wie viele der erfassten Lieferanten in den Rechnungen mit allen drei Vorhersagen vorkommen, wurde nicht gezählt.",
    deadline: "Zulassungsfrist für neue Stapel", observed: "Zeitpunkt der Bestandsprüfung",
    answers: "Referenzantworten", sealed: "Blieben versiegelt", board: "Die Kaggle-Wettbewerbskarte zeigt den Schlussrang des Teams Foster.",
  },
  fr: {
    target: "Factures prévues", suppliers: "Fournisseurs prévus", runs: "Lots admis / prévus",
    original: "8B initial", focused: "Identifiant du fournisseur et IBAN", lean: "Combinaison avec le numéro et la date de facture",
    counts: "Prédictions vérifiées / factures prévues", unknown: "Nombre non vérifié",
    paired: "Factures avec des prédictions vérifiées pour les trois méthodes / factures prévues",
    supplierCoverage: "Le nombre de fournisseurs inscrits représentés dans les factures ayant reçu les trois prédictions n’a pas été mesuré.",
    deadline: "Date limite d’admission des nouveaux lots", observed: "Date de vérification du décompte",
    answers: "Réponses de référence", sealed: "Restées sous scellés", board: "La fiche du concours Kaggle indique le classement final de l’équipe Foster.",
  },
  it: {
    target: "Fatture previste", suppliers: "Fornitori previsti", runs: "Lotti ammessi / previsti",
    original: "8B originale", focused: "Identificativo del fornitore e IBAN", lean: "Combinato con numero e data della fattura",
    counts: "Previsioni verificate / fatture previste", unknown: "Conteggio non verificato",
    paired: "Fatture con previsioni verificate per tutti e tre i metodi / fatture previste",
    supplierCoverage: "Non è stato rilevato quanti dei fornitori iscritti compaiano nelle fatture con tutte e tre le previsioni.",
    deadline: "Termine per ammettere nuovi lotti", observed: "Data di verifica dei conteggi",
    answers: "Risposte di riferimento", sealed: "Sono rimaste sigillate", board: "La scheda della competizione Kaggle riporta la classifica finale del team Foster.",
  },
};

const arms = ["original", "focused", "lean"] as const;
type Arm = typeof arms[number];
const methods: Record<Arm, { verified_predictions?: number | null }> = census.methods;

export default function ThreeMethodStatusDetails({ locale }: { locale: keyof typeof labels }) {
  const t = labels[locale];
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "medium", hourCycle: "h23", timeZone: "UTC" });
  const utcTime = (value: string) => <time dateTime={value}>{date.format(new Date(value))} UTC</time>;
  return (
    <div className={styles.trace} data-study-status={census.status}>
      <dl>
        <div data-study-fact="planned_invoices"><dt>{t.target}</dt><dd>{census.planned_invoices}</dd></div>
        <div data-study-fact="planned_suppliers"><dt>{t.suppliers}</dt><dd>{census.planned_suppliers}</dd></div>
        <div data-study-fact="accepted_scopes"><dt>{t.runs}</dt><dd>{census.accepted_scopes} / {census.planned_scopes}</dd></div>
        {arms.map(arm => {
          const count = methods[arm].verified_predictions;
          return (
            <div key={arm} data-study-fact={arm}><dt>{t[arm]} · {t.counts}</dt>
              <dd>{typeof count === "number" ? `${count} / ${census.planned_invoices}` : `? · ${t.unknown}`}</dd></div>
          );
        })}
        <div data-study-fact="paired_verified_predictions"><dt>{t.paired}</dt><dd>{census.paired_verified_predictions} / {census.planned_invoices}</dd></div>
        <div data-study-fact="last_start_utc"><dt>{t.deadline}</dt><dd>{utcTime(census.last_start_utc)}</dd></div>
        <div data-study-fact="census_observed_utc"><dt>{t.observed}</dt><dd>{utcTime(census.census_observed_utc)}</dd></div>
        <div data-study-fact="gold_opened"><dt>{t.answers}</dt><dd>{t.sealed}</dd></div>
      </dl>
      <p data-study-note="supplier_coverage">{t.supplierCoverage}</p>
      <p><a href="#kaggle-leaderboard-title">{t.board}</a></p>
    </div>
  );
}
