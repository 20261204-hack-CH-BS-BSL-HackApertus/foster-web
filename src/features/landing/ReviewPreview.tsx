"use client";

import { useState } from "react";
import type { Locale } from "../shell/preferences";
import { copy } from "./copy";
import styles from "./LandingStyles.module.css";

const examples = [
  { id:"MAPLE-42", vendor:"Maple Lantern Studio", amount:48, fields:15, seconds:17.4454, matched:true },
  { id:"CT-681", vendor:"Cobalt Thimble Works", amount:72, fields:13, seconds:21.5747, matched:false },
] as const;

export default function ReviewPreview({locale}:{locale:Locale}) {
  const [index,setIndex] = useState(0);
  const item = examples[index], words = copy[locale];
  return <section className={styles.preview} aria-label={words.review}>
    <div className={styles.previewHead}><span className={styles.docIcon} aria-hidden="true">▤</span><div><h2>{words.review}</h2><p>{words.classifier}</p></div></div>
    <div className={styles.exampleTabs} role="group" aria-label={words.records}>{examples.map((record,i) => <button key={record.id} aria-pressed={i===index} onClick={() => setIndex(i)}>{record.id}</button>)}</div>
    <div className={styles.record} aria-live="polite" aria-atomic="true">
      <div className={styles.vendor}><span>{words.sample}</span><strong>{item.vendor}</strong></div>
      <div className={styles.amount}><span>{words.total}</span><strong>{new Intl.NumberFormat(locale,{minimumFractionDigits:2}).format(item.amount)} <small>CHF</small></strong></div>
      <dl className={styles.readings}><div><dt>{words.annotated}</dt><dd>{item.fields}<small> / 15</small></dd></div><div><dt>{words.elapsed}</dt><dd>{new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(item.seconds)}<small> s</small></dd></div></dl>
      <div className={styles.disposition}><span>{words.decision}</span><strong>{words.hold}</strong></div>
      <div className={styles.expected}><span>{words.outcome}</span><b data-matched={item.matched}>{item.matched ? words.match : words.mismatch}</b></div>
    </div>
  </section>;
}
