"use client";

import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallAppProps {
  label: string;
  className?: string;
}

export default function InstallApp({ label, className }: InstallAppProps) {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    function offered(event: Event) {
      if (!("prompt" in event) || typeof event.prompt !== "function") return;
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    }
    function installed() {
      setPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", offered);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", offered);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (!prompt) return null;

  async function install() {
    if (!prompt) return;
    setPrompt(null);
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      // The browser may withdraw the one-use prompt before the user clicks.
      console.warn("The browser withdrew the Foster install prompt.");
    }
  }
  return <button type="button" className={className} onClick={install}>{label}</button>;
}
