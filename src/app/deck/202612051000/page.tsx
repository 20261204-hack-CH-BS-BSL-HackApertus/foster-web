import type { Metadata } from "next";
import { PitchDeck } from "@/features/deck/pitch-deck";

export const metadata: Metadata = {
  title: "Foster · HackApertus Basel",
};

export default function PitchPage() {
  return <PitchDeck />;
}
