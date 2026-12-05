"use client";

import { useEffect } from "react";

export default function WorkerRegistration() {
  useEffect(() => {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      console.warn("Foster offline support could not start.");
    });
  }, []);

  return null;
}
