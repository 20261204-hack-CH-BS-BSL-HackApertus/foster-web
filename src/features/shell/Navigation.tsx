"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import InstallApp from "./InstallApp";
import { isLocale, LANGUAGES, usePreferences, type Locale } from "./preferences";
import { shellWords } from "./words";
import styles from "./Navigation.module.css";

type SectionAnchorId =
  | "dataset"
  | "provenance"
  | "explorer"
  | "live-review"
  | "formula-studio"
  | "experiments"
  | "infrastructure";

interface RailCopy {
  railLabel: string;
  eyebrow: string;
  collapse: string;
  expand: string;
  sectionsMenu: string;
  workspaceGroup: string;
  routesGroup: string;
  signOutError: string;
  sections: Record<SectionAnchorId, string>;
  routes: {
    chat: string;
    deck: string;
  };
}

const railCopy: Record<Locale, RailCopy> = {
  en: {
    railLabel: "Workspace & companion navigation",
    eyebrow: "Sovereign Rail",
    collapse: "Collapse sidebar to icon rail",
    expand: "Expand sidebar labels",
    sectionsMenu: "Jump to section",
    workspaceGroup: "Workspace",
    routesGroup: "Surfaces",
    signOutError: "Sign-out failed. Please try again.",
    sections: {
      dataset: "Dataset & Split",
      provenance: "OCR & Provenance",
      explorer: "CSV Corpus Explorer",
      "live-review": "Live Queue",
      "formula-studio": "Formula & Latent Studio",
      experiments: "Kaggle Waves",
      infrastructure: "9-Layer AI Stack",
    },
    routes: {
      chat: "AI Companion",
      deck: "Pitch Deck & Vimeo",
    },
  },
  es: {
    railLabel: "Navegación del espacio y asistente",
    eyebrow: "Riel Soberano",
    collapse: "Contraer barra lateral a iconos",
    expand: "Mostrar nombres en la barra lateral",
    sectionsMenu: "Ir a sección",
    workspaceGroup: "Área de trabajo",
    routesGroup: "Superficies",
    signOutError: "No se pudo cerrar la sesión. Inténtalo de nuevo.",
    sections: {
      dataset: "Datos y partición",
      provenance: "OCR y procedencia",
      explorer: "Explorador CSV",
      "live-review": "Cola en vivo",
      "formula-studio": "Estudio de fórmulas",
      experiments: "Olas de Kaggle",
      infrastructure: "Pila IA de 9 capas",
    },
    routes: {
      chat: "Asistente IA",
      deck: "Presentación y Vimeo",
    },
  },
  de: {
    railLabel: "Navigation für Arbeitsbereich und Assistent",
    eyebrow: "Souveräne Leiste",
    collapse: "Seitenleiste auf Symbole einklappen",
    expand: "Beschriftungen der Seitenleiste einblenden",
    sectionsMenu: "Abschnitt wählen",
    workspaceGroup: "Arbeitsbereich",
    routesGroup: "Oberflächen",
    signOutError: "Abmelden fehlgeschlagen. Bitte erneut versuchen.",
    sections: {
      dataset: "Datensatz & Split",
      provenance: "OCR & Herkunft",
      explorer: "CSV-Korpusexplorer",
      "live-review": "Live-Warteschlange",
      "formula-studio": "Formel- & Latent-Studio",
      experiments: "Kaggle-Wellen",
      infrastructure: "9-Schichten-KI-Stack",
    },
    routes: {
      chat: "KI-Assistent",
      deck: "Pitch-Deck & Vimeo",
    },
  },
  fr: {
    railLabel: "Navigation espace de travail et assistant",
    eyebrow: "Rail Souverain",
    collapse: "Réduire la barre latérale aux icônes",
    expand: "Déplier les libellés de la barre latérale",
    sectionsMenu: "Aller à la section",
    workspaceGroup: "Espace de travail",
    routesGroup: "Surfaces",
    signOutError: "La déconnexion a échoué. Réessayez.",
    sections: {
      dataset: "Jeu de données & split",
      provenance: "OCR & provenance",
      explorer: "Explorateur CSV",
      "live-review": "File en direct",
      "formula-studio": "Studio formules & latent",
      experiments: "Vagues Kaggle",
      infrastructure: "Pile IA 9 couches",
    },
    routes: {
      chat: "Assistant IA",
      deck: "Présentation & Vimeo",
    },
  },
  it: {
    railLabel: "Navigazione area di lavoro e assistente",
    eyebrow: "Barra Sovrana",
    collapse: "Comprimi barra laterale a icone",
    expand: "Espandi etichette della barra laterale",
    sectionsMenu: "Vai alla sezione",
    workspaceGroup: "Area di lavoro",
    routesGroup: "Superfici",
    signOutError: "Disconnessione non riuscita. Riprova.",
    sections: {
      dataset: "Dataset e partizione",
      provenance: "OCR e provenienza",
      explorer: "Esploratore CSV",
      "live-review": "Coda dal vivo",
      "formula-studio": "Studio formule e latente",
      experiments: "Onde Kaggle",
      infrastructure: "Stack IA a 9 livelli",
    },
    routes: {
      chat: "Assistente IA",
      deck: "Presentazione e Vimeo",
    },
  },
};

const SECTION_ORDER: Array<{ id: SectionAnchorId; tag: string }> = [
  { id: "dataset", tag: "400" },
  { id: "provenance", tag: "OCR" },
  { id: "explorer", tag: "CSV" },
  { id: "live-review", tag: "SSE" },
  { id: "formula-studio", tag: "f(z)" },
  { id: "experiments", tag: "E×B" },
  { id: "infrastructure", tag: "L1–9" },
];

function renderRailIcon(key: SectionAnchorId | "chat" | "deck"): ReactNode {
  switch (key) {
    case "dataset":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <ellipse cx="10" cy="4.8" rx="6.2" ry="2.4" />
          <path d="M3.8 4.8v5.1c0 1.3 2.8 2.4 6.2 2.4s6.2-1.1 6.2-2.4V4.8" />
          <path d="M3.8 9.9v5.2c0 1.3 2.8 2.4 6.2 2.4s6.2-1.1 6.2-2.4V9.9" />
        </svg>
      );
    case "provenance":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M3.5 6.2V3.8h2.4M14.1 3.8h2.4v2.4M16.5 13.8v2.4h-2.4M5.9 16.2H3.5v-2.4" strokeLinecap="round" />
          <rect x="6.3" y="6.3" width="7.4" height="7.4" rx="1.4" />
          <path d="M8.3 10h3.4" strokeLinecap="round" />
        </svg>
      );
    case "explorer":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <rect x="3.2" y="3.6" width="13.6" height="12.8" rx="2" />
          <path d="M3.2 7.8h13.6M8.2 7.8v8.6" />
        </svg>
      );
    case "live-review":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M2.8 10.2h3.1l2-4.4 3.4 8.4 2.2-4h3.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "formula-studio":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M13.8 4H6.4l4.3 6-4.3 6h7.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "experiments":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M4 15.6V11M8 15.6V8.4M12 15.6V6.2M16 15.6V3.8" strokeLinecap="round" />
        </svg>
      );
    case "infrastructure":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M10 3.2 16.6 6.8 10 10.4 3.4 6.8 10 3.2Z" strokeLinejoin="round" />
          <path d="m3.4 10.2 6.6 3.5 6.6-3.5M3.4 13.5 10 17l6.6-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "chat":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M4 4.4h12a1.6 1.6 0 0 1 1.6 1.6v6.8a1.6 1.6 0 0 1-1.6 1.6H8.3L4.4 17v-2.6H4a1.6 1.6 0 0 1-1.6-1.6V6A1.6 1.6 0 0 1 4 4.4Z" strokeLinejoin="round" />
          <path d="M7 9.4h6" strokeLinecap="round" />
        </svg>
      );
    case "deck":
      return (
        <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <rect x="3" y="4" width="14" height="10.5" rx="1.8" />
          <path d="m8.6 7.3 3.8 2-3.8 2V7.3ZM6.5 17h7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default function Navigation() {
  const path = usePathname();
  const router = useRouter();
  const { locale, theme, setLocale, setTheme } = usePreferences();
  const [error, setError] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionAnchorId>("dataset");

  const words = shellWords[locale];
  const copy = railCopy[locale];
  const inside = path === "/workspace" || path === "/chat";

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (path !== "/workspace" || typeof window === "undefined") return;

    const syncFromHash = () => {
      const raw = window.location.hash.replace(/^#/, "");
      const mapped = raw === "review" ? "live-review" : raw;
      if (SECTION_ORDER.some((entry) => entry.id === mapped)) {
        setActiveSection(mapped as SectionAnchorId);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    const elements = SECTION_ORDER
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || typeof IntersectionObserver === "undefined") {
      return () => window.removeEventListener("hashchange", syncFromHash);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionAnchorId);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0.05, 0.25, 0.5] },
    );

    for (const el of elements) observer.observe(el);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [path]);

  async function signOut() {
    try {
      const response = await fetch("/api/session", { method: "DELETE", credentials: "same-origin" });
      if (!response.ok) throw new Error();
      setError(false);
      router.replace("/");
      router.refresh();
    } catch {
      setError(true);
    }
  }

  function sectionHref(id: SectionAnchorId): string {
    return path === "/workspace" ? `#${id}` : `/workspace#${id}`;
  }

  return (
    <>
      <header className={styles.bar}>
        <a className={styles.skip} href="#main">
          {words.skip}
        </a>
        <nav className={styles.inner} aria-label="Foster">
          <Link href="/" className={styles.brand} aria-label="Foster">
            <span className={styles.emblem} aria-hidden="true" />
            foster
          </Link>
          <div className={styles.links}>
            {inside && (
              <>
                <Link aria-current={path === "/workspace" ? "page" : undefined} href="/workspace">
                  {words.workspace}
                </Link>
                <Link aria-current={path === "/chat" ? "page" : undefined} href="/chat">
                  {words.chat}
                </Link>
              </>
            )}
            <Link aria-current={path.startsWith("/deck/") ? "page" : undefined} href="/deck/202612051000">
              {words.deck}
            </Link>
          </div>
          <div className={styles.controls}>
            <label className={styles.language} title={words.language}>
              <span className={styles.sr}>{words.language}</span>
              <select value={locale} onChange={(e) => isLocale(e.target.value) && setLocale(e.target.value)}>
                {Object.entries(LANGUAGES).map(([code, name]) => (
                  <option key={code} value={code} lang={code}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className={styles.theme}
              type="button"
              title={`${words.theme} · ${theme === "dark" ? words.light : words.dark}`}
              aria-label={`${words.theme} · ${theme === "dark" ? words.light : words.dark}`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <span className={styles.sphere} aria-hidden="true" />
            </button>
            <InstallApp label={words.install} className={styles.utility} />
            {inside && (
              <button type="button" className={styles.utility} onClick={signOut}>
                {words.exit}
              </button>
            )}
          </div>
        </nav>

        {inside && (
          <div className={styles.mobileNavShell}>
            <nav className={styles.mobileStrip} aria-label={copy.railLabel}>
              <button
                type="button"
                className={styles.drawerToggle}
                aria-expanded={drawerOpen}
                aria-controls="foster-mobile-rail-drawer"
                onClick={() => setDrawerOpen((prev) => !prev)}
              >
                <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M3.5 6h13M3.5 10h13M3.5 14h9" strokeLinecap="round" />
                </svg>
                <span>{copy.sectionsMenu}</span>
              </button>
              {SECTION_ORDER.map(({ id }) => {
                const isActive = path === "/workspace" && activeSection === id;
                return (
                  <Link
                    key={id}
                    href={sectionHref(id)}
                    className={`${styles.stripPill} ${isActive ? styles.stripPillActive : ""}`}
                    onClick={() => setActiveSection(id)}
                  >
                    {renderRailIcon(id)}
                    <span>{copy.sections[id]}</span>
                  </Link>
                );
              })}
              <Link
                href="/chat"
                aria-current={path === "/chat" ? "page" : undefined}
                className={`${styles.stripPill} ${path === "/chat" ? styles.stripPillActive : ""}`}
              >
                {renderRailIcon("chat")}
                <span>{copy.routes.chat}</span>
              </Link>
              <Link
                href="/deck/202612051000"
                className={styles.stripPill}
              >
                {renderRailIcon("deck")}
                <span>{copy.routes.deck}</span>
              </Link>
            </nav>

            <div id="foster-mobile-rail-drawer" className={styles.mobileDrawer} hidden={!drawerOpen}>
              <div>
                <p className={styles.drawerGroupTitle}>{copy.workspaceGroup}</p>
                <div className={styles.drawerGrid}>
                  {SECTION_ORDER.map(({ id }) => {
                    const isActive = path === "/workspace" && activeSection === id;
                    return (
                      <Link
                        key={id}
                        href={sectionHref(id)}
                        className={`${styles.drawerLink} ${isActive ? styles.drawerLinkActive : ""}`}
                        onClick={() => {
                          setActiveSection(id);
                          setDrawerOpen(false);
                        }}
                      >
                        {renderRailIcon(id)}
                        <span>{copy.sections[id]}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className={styles.drawerGroupTitle}>{copy.routesGroup}</p>
                <div className={styles.drawerGrid}>
                  <Link
                    href="/chat"
                    aria-current={path === "/chat" ? "page" : undefined}
                    className={`${styles.drawerLink} ${path === "/chat" ? styles.drawerLinkActive : ""}`}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {renderRailIcon("chat")}
                    <span>{copy.routes.chat}</span>
                  </Link>
                  <Link
                    href="/deck/202612051000"
                    className={styles.drawerLink}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {renderRailIcon("deck")}
                    <span>{copy.routes.deck}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className={styles.notice}>
            {copy.signOutError}
          </p>
        )}
      </header>

      {inside && (
        <aside
          className={`${styles.rail} ${collapsed ? styles.railCollapsed : styles.railExpanded}`}
          aria-label={copy.railLabel}
        >
          <div className={styles.railHead}>
            <span className={styles.railEyebrow}>{copy.eyebrow}</span>
            <button
              type="button"
              className={styles.collapseBtn}
              aria-expanded={!collapsed}
              aria-label={collapsed ? copy.expand : copy.collapse}
              title={collapsed ? copy.expand : copy.collapse}
              onClick={() => setCollapsed((prev) => !prev)}
            >
              <svg className={styles.railIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                {collapsed ? (
                  <path d="m7.5 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path d="m12.5 5-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
            </button>
          </div>

          <nav className={styles.railSection} aria-label={copy.workspaceGroup}>
            <p className={styles.railGroupLabel}>{copy.workspaceGroup}</p>
            {SECTION_ORDER.map(({ id, tag }) => {
              const isActive = path === "/workspace" && activeSection === id;
              return (
                <Link
                  key={id}
                  href={sectionHref(id)}
                  title={copy.sections[id]}
                  aria-label={copy.sections[id]}
                  className={`${styles.railItem} ${isActive ? styles.railItemActive : ""}`}
                  onClick={() => setActiveSection(id)}
                >
                  {renderRailIcon(id)}
                  <span className={styles.railItemLabel}>{copy.sections[id]}</span>
                  <span className={styles.railItemTag}>{tag}</span>
                </Link>
              );
            })}
          </nav>

          <nav className={styles.railSection} aria-label={copy.routesGroup}>
            <p className={styles.railGroupLabel}>{copy.routesGroup}</p>
            <Link
              href="/chat"
              title={copy.routes.chat}
              aria-label={copy.routes.chat}
              aria-current={path === "/chat" ? "page" : undefined}
              className={`${styles.railItem} ${path === "/chat" ? styles.railItemActive : ""}`}
            >
              {renderRailIcon("chat")}
              <span className={styles.railItemLabel}>{copy.routes.chat}</span>
              <span className={styles.railItemTag}>AI</span>
            </Link>
            <Link
              href="/deck/202612051000"
              title={copy.routes.deck}
              aria-label={copy.routes.deck}
              className={styles.railItem}
            >
              {renderRailIcon("deck")}
              <span className={styles.railItemLabel}>{copy.routes.deck}</span>
              <span className={styles.railItemTag}>HD</span>
            </Link>
          </nav>
        </aside>
      )}
    </>
  );
}
