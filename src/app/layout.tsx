import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { PreferencesProvider } from "@/features/shell/preferences";
import Navigation from "@/features/shell/Navigation";
import WorkerRegistration from "@/features/shell/WorkerRegistration";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Foster · Invoice intelligence", template: "%s · Foster" },
  description: "Review invoice evidence, read the extraction results, and compare payment decisions with Foster.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/foster-192.png", apple: "/icons/foster-192.png" },
  appleWebApp: { capable: true, title: "Foster", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#101818" }, { media: "(prefers-color-scheme: light)", color: "#f0f6f4" }],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return <html lang="en"><body><PreferencesProvider><Navigation />{children}<WorkerRegistration /></PreferencesProvider></body></html>;
}
