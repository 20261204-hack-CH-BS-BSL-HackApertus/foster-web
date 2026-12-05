"use client";

import ChatPanel from "@/features/chat/ChatPanel";
import { usePreferences } from "./preferences";

export default function ChatView() {
  const { locale } = usePreferences();
  return <main id="main"><ChatPanel locale={locale} /></main>;
}
