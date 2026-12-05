import type { Locale } from "./preferences";

export type ShellWords = {
  workspace: string; chat: string; deck: string; theme: string; light: string; dark: string;
  language: string; skip: string; exit: string; install: string; demo: string; opening: string; failed: string;
};
export const shellWords: Record<Locale, ShellWords> = {
  en: {workspace:"Workspace", chat:"Companion", deck:"Pitch deck", theme:"Appearance", light:"Light",dark:"Dark", language:"Language",skip:"Skip to content",exit:"Sign out",install:"Install Foster",demo:"Open demo workspace",opening:"Opening workspace…",failed:"The demo session could not be opened. Try again."},
  es: {workspace:"Área de trabajo", chat:"Asistente", deck:"Presentación", theme:"Apariencia",light:"Claro",dark:"Oscuro",language:"Idioma",skip:"Ir al contenido",exit:"Cerrar sesión",install:"Instalar Foster",demo:"Abrir la demo",opening:"Abriendo la demo…",failed:"No se pudo abrir la sesión de demo. Inténtalo de nuevo."},
  de: {workspace:"Arbeitsbereich",chat:"Assistent",deck:"Präsentation",theme:"Darstellung",light:"Hell",dark:"Dunkel",language:"Sprache",skip:"Zum Inhalt springen",exit:"Abmelden",install:"Foster installieren",demo:"Demo öffnen",opening:"Demo wird geöffnet…",failed:"Die Demo-Sitzung konnte nicht geöffnet werden. Bitte erneut versuchen."},
  fr: {workspace:"Espace de travail",chat:"Assistant",deck:"Présentation",theme:"Apparence",light:"Clair",dark:"Sombre",language:"Langue",skip:"Aller au contenu",exit:"Se déconnecter",install:"Installer Foster",demo:"Ouvrir la démo",opening:"Ouverture de la démo…",failed:"La session de démonstration n’a pas pu s’ouvrir. Réessayez."},
  it: {workspace:"Area di lavoro",chat:"Assistente",deck:"Presentazione",theme:"Aspetto",light:"Chiaro",dark:"Scuro",language:"Lingua",skip:"Vai al contenuto",exit:"Esci",install:"Installa Foster",demo:"Apri la demo",opening:"Apertura della demo…",failed:"Impossibile aprire la sessione demo. Riprova."},
};
