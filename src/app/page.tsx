import type { Metadata } from "next";
import { IntroHero } from "@/components/ambient/intro-hero";

export const metadata: Metadata = {
  title: "Welcome — Computer Science & Systems Archive",
  description:
    "Open knowledge gateway, systems architecture notes, and interactive software portfolio by Jeptah.",
};

export default function HomePage() {
  return (
    <main className="tokonoma-shell relative min-h-screen overflow-hidden bg-[#E7E2D6] text-[#1A1A18]">
      <IntroHero />
    </main>
  );
}
