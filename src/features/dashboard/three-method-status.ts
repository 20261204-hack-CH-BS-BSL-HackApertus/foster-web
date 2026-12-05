import census from "../../../public/evidence/supplier-holdout/three-method-37-status.json";
import type { Experiment } from "./experiments";

const study: Experiment = {
  id: "three-method-37-status",
  kind: "document",
  title: {
    en: "Post-competition paired study", es: "Estudio emparejado posterior al concurso",
    de: "Gepaarte Studie nach dem Wettbewerb", fr: "Étude appariée après le concours", it: "Studio appaiato dopo la competizione",
  },
  result: {
    en: "Closed without a score", es: "Cerrado sin puntuación", de: "Ohne Wertung abgeschlossen",
    fr: "Clôturée sans score", it: "Chiuso senza punteggio",
  },
  detail: {
    en: "The plan was to compare three methods on the same reserved invoices. The deadline passed before the final batch was admitted, so the study closed before predictions could be scored. The counts below show how much work was completed.",
    es: "El estudio preveía comparar tres métodos con las mismas facturas reservadas. Venció el plazo sin que se admitiera el último lote y el estudio se cerró antes de poder puntuar las predicciones. Las cifras indican qué parte del trabajo se llevó a cabo.",
    de: "Drei Verfahren sollten anhand derselben eigens zurückgehaltenen Rechnungen verglichen werden. Bei Ablauf der Frist war der letzte Stapel noch nicht zugelassen. Damit endete die Studie vor der Auswertung. Die Zahlen zeigen, wie viel verarbeitet wurde.",
    fr: "L’étude prévoyait de comparer trois méthodes sur les mêmes factures réservées. À l’échéance, le dernier lot n’avait pas été admis. L’étude a donc été close avant l’évaluation des prédictions. Les chiffres indiquent le volume de travail effectué.",
    it: "Lo studio prevedeva un confronto tra tre metodi sulle stesse fatture riservate. Alla scadenza l’ultimo lotto non era ancora stato ammesso e lo studio si è chiuso prima della valutazione delle previsioni. I conteggi indicano quanto lavoro è stato completato.",
  },
  source: "/evidence/supplier-holdout/three-method-37-status.json",
};

export const closedStudy = census.status === "incomplete_unscored" && census.gold_opened === false ? [study] : [];
