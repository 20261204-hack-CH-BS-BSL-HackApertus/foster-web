"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import InstallApp from "./InstallApp";
import { isLocale, LANGUAGES, usePreferences } from "./preferences";
import { shellWords } from "./words";
import styles from "./NavigationStyles.module.css";

export default function Navigation() {
  const path = usePathname();
  const router = useRouter();
  const {locale,theme,setLocale,setTheme} = usePreferences();
  const [error,setError] = useState(false);
  const words = shellWords[locale];
  const inside = path === "/workspace" || path === "/chat";
  async function signOut() {
    try {
      const response = await fetch("/api/session", {method:"DELETE", credentials:"same-origin"});
      if (!response.ok) throw new Error();
      setError(false); router.replace("/"); router.refresh();
    } catch { setError(true); }
  }
  return <header className={styles.bar}>
    <a className={styles.skip} href="#main">{words.skip}</a>
    <nav className={styles.inner} aria-label="Foster">
      <Link href="/" className={styles.brand} aria-label="Foster"><span className={styles.emblem} aria-hidden="true"/>foster</Link>
      <div className={styles.links}>{inside && <>
        <Link aria-current={path === "/workspace" ? "page" : undefined} href="/workspace">{words.workspace}</Link>
        <Link aria-current={path === "/chat" ? "page" : undefined} href="/chat">{words.chat}</Link>
      </>}<Link aria-current={path.startsWith("/deck/") ? "page" : undefined} href="/deck/202612051000">{words.deck}</Link></div>
      <div className={styles.controls}><label className={styles.language} title={words.language}>
          <span className={styles.sr}>{words.language}</span><select value={locale} onChange={e => isLocale(e.target.value) && setLocale(e.target.value)}>
            {Object.entries(LANGUAGES).map(([code,name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select></label>
        <button className={styles.theme} type="button" title={words.theme + " · " + (theme === "dark" ? words.light : words.dark)} aria-label={words.theme + " · " + (theme === "dark" ? words.light : words.dark)} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          <span className={styles.sphere} aria-hidden="true" />
        </button><InstallApp label={words.install} className={styles.utility} />
        {inside && <button type="button" className={styles.utility} onClick={signOut}>{words.exit}</button>}
      </div></nav>{error && <p role="alert" className={styles.notice}>{({en:"Sign-out failed. Please try again.",es:"No se pudo cerrar la sesión. Inténtalo de nuevo.",de:"Abmelden fehlgeschlagen. Bitte erneut versuchen.",fr:"La déconnexion a échoué. Réessayez.",it:"Disconnessione non riuscita. Riprova."})[locale]}</p>}
    </header>;
}
