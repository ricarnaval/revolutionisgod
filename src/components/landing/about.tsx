import Image from "next/image";
import Link from "next/link";
import {
  PartyPopper,
  Music,
  Users,
  Mountain,
  HeartHandshake,
  Gift,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const ICONS = [
  { icon: PartyPopper, label: "Fiestas" },
  { icon: Music, label: "Conciertos" },
  { icon: Users, label: "Quedadas" },
  { icon: Mountain, label: "Excursiones" },
  { icon: HeartHandshake, label: "Encuentros" },
  { icon: Gift, label: "Solidaridad" },
];

const GALLERY = [
  "/images/instagram-1.svg",
  "/images/instagram-2.svg",
  "/images/instagram-3.svg",
  "/images/instagram-4.svg",
  "/images/instagram-5.svg",
  "/images/instagram-6.svg",
];

export function AboutSection() {
  return (
    <section id="quienes-somos" className="relative overflow-hidden px-4 py-20 sm:px-6">
      <div aria-hidden className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-violet/20 blur-3xl" />
      <div aria-hidden className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto max-w-4xl text-center">
        <Reveal>
          <h2 className="font-marker text-3xl leading-snug text-cream sm:text-5xl">
            Jóvenes con ganas de <span className="text-gold">revolucionar</span>.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-cream/80">
            Revolution is GOD es una comunidad de jóvenes que quiere vivir la fe de otra forma:
            compartiendo, haciendo planes diferentes, conociendo gente y poniendo a Jesús en el
            centro de todo.
          </p>
        </Reveal>

        <Reveal delay={0.25}>
          <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
            {ICONS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-plum/20 p-5 transition-colors hover:border-gold/50"
              >
                <Icon size={30} className="text-gold" aria-hidden />
                <span className="font-outfit text-sm font-semibold text-cream/90">{label}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.3}>
          <Link
            href="/quienes-somos"
            className="font-outfit mt-10 inline-block rounded-full border-2 border-gold px-8 py-3 text-base font-bold text-gold transition-colors hover:bg-gold hover:text-night"
          >
            Conoce la comunidad
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function InstagramSection() {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-marker text-3xl text-cream sm:text-4xl">
              Síguenos en <span className="text-gold">Instagram</span>
            </h2>
            <a
              href="https://www.instagram.com/revolution_is_god"
              className="font-outfit inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-cream/80 transition-colors hover:border-gold hover:text-gold"
            >
              @revolutionisgod
            </a>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {GALLERY.map((src, i) => (
            <Reveal key={src} delay={i * 0.06}>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10">
                <Image
                  src={src}
                  alt="Momento de la comunidad — imagen provisional"
                  fill
                  sizes="(min-width: 640px) 33vw, 50vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
