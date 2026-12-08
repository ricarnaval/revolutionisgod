import type { Metadata } from "next";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { SobreNosotrosContent } from "./content";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "Somos Revolution is GOD: una comunidad de jóvenes católicos que nace para que ningún joven tenga que vivir su fe solo.",
};

export default function SobreNosotrosPage() {
  return (
    <>
      <Header />
      <main className="relative flex-1 overflow-hidden px-4 py-16 sm:px-6">
        <div aria-hidden className="absolute -left-24 top-32 h-72 w-72 rounded-full bg-violet/20 blur-3xl" />
        <div aria-hidden className="animate-pulse-glow absolute -right-20 top-1/2 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
        <SobreNosotrosContent />
      </main>
      <Footer />
    </>
  );
}
