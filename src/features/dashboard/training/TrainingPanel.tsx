"use client";

import { useState } from "react";
import records from "./training.json";
import styles from "../Dashboard.module.css";

const words = {
  en: { title: "Training results", recipe: "Training run", baseline: "Byte bigram · Full SFT", adapter: "Small Llama · QLoRA SFT", baselineNote: "The byte-level model learned from four synthetic training examples. A separate process reloaded the checkpoint and reproduced the loss on two held-out examples.", adapterNote: "The test trained an NF4 adapter on a small synthetic Llama checkpoint and reloaded it on a Tesla T4. Invoice fine-tuning with Foster-One still needs its own evaluation.", epoch: "Epoch", loss: "Validation loss", steps: "Optimizer steps", runtime: "Verification time", device: "Device", source: "Source fingerprint" },
  es: { title: "Resultados del entrenamiento", recipe: "Ejecución", baseline: "Bigramas de bytes · SFT completo", adapter: "Llama pequeño · SFT con QLoRA", baselineNote: "El modelo de bytes aprendió con cuatro ejemplos sintéticos. Otro proceso volvió a cargar el punto de control y reprodujo la pérdida en dos ejemplos reservados.", adapterNote: "La prueba entrenó un adaptador NF4 en un Llama sintético pequeño y lo volvió a cargar en una Tesla T4. Falta evaluar el ajuste de Foster-One con facturas.", epoch: "Época", loss: "Pérdida de validación", steps: "Pasos del optimizador", runtime: "Tiempo de verificación", device: "Dispositivo", source: "Huella de la fuente" },
  de: { title: "Trainingsergebnisse", recipe: "Trainingslauf", baseline: "Byte-Bigramm · Vollständiges SFT", adapter: "Kleines Llama · QLoRA-SFT", baselineNote: "Das Byte-Modell lernte aus vier synthetischen Beispielen. Ein separater Prozess lud den Checkpoint erneut und reproduzierte den Verlust auf zwei zurückgehaltenen Beispielen.", adapterNote: "Der Test trainierte einen NF4-Adapter für ein kleines synthetisches Llama-Modell und lud ihn auf einer Tesla T4 erneut. Die Feinabstimmung von Foster-One auf Rechnungen muss gesondert evaluiert werden.", epoch: "Epoche", loss: "Validierungsverlust", steps: "Optimierungsschritte", runtime: "Prüfdauer", device: "Gerät", source: "Quellprüfsumme" },
  fr: { title: "Résultats d’entraînement", recipe: "Entraînement", baseline: "Bigrammes d’octets · SFT complet", adapter: "Petit Llama · SFT avec QLoRA", baselineNote: "Le modèle d’octets a appris sur quatre exemples synthétiques. Un processus distinct a rechargé le point de contrôle et reproduit la perte sur deux exemples réservés.", adapterNote: "Le test a entraîné un adaptateur NF4 sur un petit Llama synthétique, puis l’a rechargé sur une Tesla T4. L’adaptation de Foster-One aux factures demande encore une évaluation.", epoch: "Époque", loss: "Perte de validation", steps: "Étapes d’optimisation", runtime: "Durée de vérification", device: "Matériel", source: "Empreinte de la source" },
  it: { title: "Risultati dell’addestramento", recipe: "Esecuzione", baseline: "Bigrammi di byte · SFT completo", adapter: "Piccolo Llama · SFT con QLoRA", baselineNote: "Il modello a byte ha appreso da quattro esempi sintetici. Un processo separato ha ricaricato il checkpoint e riprodotto la perdita su due esempi di validazione.", adapterNote: "Il test ha addestrato un adattatore NF4 su un piccolo Llama sintetico e lo ha ricaricato su una Tesla T4. L’adattamento di Foster-One alle fatture richiede ancora una valutazione.", epoch: "Epoca", loss: "Perdita di validazione", steps: "Passi di ottimizzazione", runtime: "Tempo di verifica", device: "Dispositivo", source: "Impronta della fonte" },
};

export default function TrainingPanel({ locale }: { locale: keyof typeof words }) {
  const labels = words[locale];
  const [run, setRun] = useState<"baseline" | "adapter">("baseline");
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  return (
    <section aria-labelledby="training-title">
      <div className={styles.sectionHead}><h2 id="training-title">{labels.title}</h2></div>
      <div className={styles.filters} role="group" aria-label={labels.recipe}>{(["baseline", "adapter"] as const).map((id) => (
        <button type="button" key={id} aria-pressed={id === run} onClick={() => setRun(id)}>{labels[id]}</button>
      ))}</div>
      <div className={styles.trainingBody} aria-live="polite">
        <p>{run === "baseline" ? labels.baselineNote : labels.adapterNote}</p>
        {run === "baseline" ? <ol className={styles.epochs} aria-label={labels.loss}>
          {records.baseline.validation_loss_by_epoch.map((value, epoch) => (
            <li key={epoch}><span>{labels.epoch} {epoch}</span><meter min={0} max={6} value={value} aria-label={`${labels.loss} ${fmt.format(value)}`} /><output>{fmt.format(value)}</output></li>
          ))}
        </ol> : <dl className={styles.trainingFacts}>
          {[[labels.device, records.adapter.device], [labels.steps, records.adapter.steps], [labels.loss, fmt.format(records.adapter.eval_loss)], [labels.runtime, `${fmt.format(records.adapter.verification_seconds)} s`]].map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>}
        <details><summary>{labels.source}</summary><p><code>{records.source}<br />SHA-256 {records.source_sha256}</code></p></details>
      </div>
    </section>
  );
}
