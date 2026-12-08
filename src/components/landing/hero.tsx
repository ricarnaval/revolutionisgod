import Link from "next/link";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="/images/hero-jovenes.png"
        alt="Jóvenes sonrientes celebrando en un evento con una cruz luminosa al fondo"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-night/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/40 to-transparent" />
      <div
        aria-hidden
        className="animate-pulse-glow absolute right-[12%] top-10 h-40 w-40 rounded-full bg-gold/25 blur-3xl"
      />
      <div
        aria-hidden
        className="animate-pulse-glow absolute left-[55%] top-24 h-32 w-32 rounded-full bg-violet/40 blur-3xl"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <Reveal>
            <p className="font-outfit mb-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-night/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              <Sparkles size={14} aria-hidden /> Comunidad juvenil cristiana
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="font-marker text-4xl leading-tight text-cream sm:text-5xl lg:text-6xl">
              ¿Y si dejamos de vivir la <span className="text-gold">fe</span> solos?
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-lg text-cream/85 sm:text-xl">
              Somos una comunidad de{" "}
              <span className="font-semibold text-gold">jóvenes cristianos</span> con ganas de
              revolucionar. Organizamos quedadas, fiestas, voluntariados y muchos otros planes para
              crear nuevas amistades y disfrutar juntos.{" "}
              <span className="font-semibold text-gold">Siempre con GOD en el centro.</span>
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/eventos"
                className="font-outfit rounded-full bg-gold px-8 py-4 text-center text-base font-bold text-night transition-transform hover:scale-105 gold-glow"
              >
                Ver todos los planes
              </Link>
              <Link
                href="/contacto"
                className="font-outfit rounded-full border-2 border-cream/30 bg-night/40 px-8 py-4 text-center text-base font-semibold text-cream backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
              >
                Contacto
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
