"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGUAGES = { en: "English", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano" } as const;
export type Locale = keyof typeof LANGUAGES;
type Theme = "dark" | "light";
type Preferences = {
  locale: Locale;
  theme: Theme;
  setLocale(value: Locale): void;
  setTheme(value: Theme): void;
};

const Context = createContext<Preferences | null>(null);

export function isLocale(value: string | null): value is Locale {
  return !!value && Object.hasOwn(LANGUAGES, value);
}

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function persist(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Preferences still apply in memory. */ }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("en");
  const [theme, updateTheme] = useState<Theme>("dark");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const chosen = read("foster-locale") ?? navigator.language.split("-")[0];
    const mode = read("foster-theme");
    if (isLocale(chosen)) updateLocale(chosen);
    updateTheme(mode === "light" || (mode !== "dark" && matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "dark");
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    persist("foster-locale", locale);
    persist("foster-theme", theme);
  }, [locale, theme, ready]);
  return <Context.Provider value={{ locale, theme, setLocale: updateLocale, setTheme: updateTheme }}>{children}</Context.Provider>;
}

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error("PreferencesProvider is required");
  return value;
}
