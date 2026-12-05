"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePreferences } from "../shell/preferences";
import { shellWords } from "../shell/words";
import { copy } from "./copy";
import ReviewPreview from "./ReviewPreview";
import styles from "./LandingStyles.module.css";

export default function Landing() {
  const {locale} = usePreferences();
  const router = useRouter();
  const [state,setState] = useState<"idle"|"busy"|"error">("idle");
  const text = copy[locale], shell = shellWords[locale];
  async function openDemo() {
    setState("busy");
    try {
      const response = await fetch("/api/session",{method:"POST",credentials:"same-origin"});
      if (!response.ok) throw new Error();
      router.push("/workspace"); router.refresh();
    } catch { setState("error"); }
  }
  return <main id="main" className={styles.main}>
    <div className={styles.hero}><section className={styles.intro}>
      <p className={styles.context}><span aria-hidden="true" />HackApertus Basel <b> / </b>Artificialy</p>
      <h1>{text.title}<br/><em>{text.titleEnd}</em></h1>
      <p className={styles.summary}>{text.intro}</p>
      <div className={styles.actions}><button type="button" onClick={openDemo} disabled={state === "busy"} className={styles.primary}>{state === "busy" ? shell.opening : shell.demo}<span aria-hidden="true">↗</span></button>
        <Link href="/deck/202612051000" className={styles.secondary}>{text.deck}<span aria-hidden="true">→</span></Link></div>
      {state === "error" && <p className={styles.error} role="alert">{shell.failed}</p>}
    </section><ReviewPreview locale={locale} /></div>
    <section aria-label={text.subtitle} className={styles.dataset}><div><h2>{text.subtitle}</h2><p>Elsinore Research AG</p></div>
      <dl>{[[text.source,"400"],[text.test,"200"],[text.languages,"4"]].map(([label,n]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>
    </section>
  </main>;
}
