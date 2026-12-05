import type { Locale } from "@/features/shell/preferences";

export const studioNavCopy: Record<
  Locale,
  {
    provenance: string;
    liveReview: string;
    formulaStudio: string;
    infrastructure: string;
  }
> = {
  en: {
    provenance: "OCR & Provenance",
    liveReview: "Live Queue",
    formulaStudio: "Formula Studio",
    infrastructure: "9-Layer AI Stack",
  },
  es: {
    provenance: "OCR y procedencia",
    liveReview: "Cola en vivo",
    formulaStudio: "Estudio de fórmulas",
    infrastructure: "Pila IA 9 capas",
  },
  de: {
    provenance: "OCR & Herkunft",
    liveReview: "Live-Warteschlange",
    formulaStudio: "Formel-Studio",
    infrastructure: "9-Schichten-KI-Stack",
  },
  fr: {
    provenance: "OCR & provenance",
    liveReview: "File en direct",
    formulaStudio: "Studio formules",
    infrastructure: "Pile IA 9 couches",
  },
  it: {
    provenance: "OCR e provenienza",
    liveReview: "Coda dal vivo",
    formulaStudio: "Studio formule",
    infrastructure: "Stack IA 9 livelli",
  },
};
