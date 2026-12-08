import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import {
  PartyPopper,
  Heart,
  Mountain,
  Coffee,
  Table2,
  Flame,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "Somos Revolution is GOD: una comunidad de jóvenes católicos que nace para que ningún joven tenga que vivir su fe solo.",
};

const PLANES = [
  { icon: PartyPopper, texto: "Fiestas y eventos" },
  { icon: Heart, texto: "Voluntariados y actividades solidarias" },
  { icon: Mountain, texto: "Excursiones y escapadas" },
  { icon: Coffee, texto: "Quedadas y planes improvisados" },
  { icon: Table2, texto: "Actividades deportivas" },
  { icon: Flame, texto: "Encuentros para compartir y crecer en la fe" },
];

const h2 = "font-outfit mt-14 text-2xl font-bold text-cream sm:text-3xl";
const p = "mt-4 leading-relaxed text-cream/80";

export default function SobreNosotrosPage() {
  return (
    <>
      <Header />
      <main className="relative flex-1 overflow-hidden px-4 py-16 sm:px-6">
        <div aria-hidden className="absolute -left-24 top-32 h-72 w-72 rounded-full bg-violet/20 blur-3xl" />
        <div aria-hidden className="animate-pulse-glow absolute -right-20 top-1/2 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />

        <article className="relative mx-auto max-w-3xl">
          <Reveal>
            <h1 className="font-marker text-4xl leading-snug text-cream sm:text-5xl">
              Sobre nosotros
            </h1>
            <p className="font-marker mt-6 text-3xl text-cream sm:text-4xl">
              ¿Y si dejamos de vivir la fe solos? 🤍
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <p className={`${p} text-lg`}>
              Somos <strong className="text-gold">Revolution is GOD</strong>, una comunidad de
              jóvenes católicos que nace con un propósito muy sencillo: que{" "}
              <strong className="text-cream">ningún joven tenga que vivir su fe solo</strong>.
            </p>
            <p className={p}>
              Queremos crear un espacio donde podamos ser nosotros mismos, conocer a personas que
              compartan nuestros valores, hacer nuevas amistades, disfrutar y crecer juntos en la
              fe, siempre con <strong className="text-gold">GOD</strong> en el centro.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <h2 className={h2}>Una comunidad abierta a todos</h2>
            <p className={p}>
              No importa de dónde vengas, a qué comunidad pertenezcas o en qué momento de tu camino
              con Dios te encuentres. Tampoco importa si vienes con amigos o si no conoces a nadie.
            </p>
            <p className={p}>
              Si te animas a venir solo, estaremos encantados de acogerte. Queremos que desde el
              primer día te sientas uno más.
            </p>
            <p className={p}>
              No buscamos sustituir a otras comunidades, sino crear un{" "}
              <strong className="text-gold">punto de encuentro</strong> entre jóvenes y unirnos
              todavía más.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <h2 className={h2}>Muchas formas de vivir la fe juntos</h2>
            <p className={p}>
              Queremos demostrar que vivir la fe también es disfrutar, compartir, reír, ayudar a los
              demás y crear recuerdos inolvidables. Por eso, nuestra idea es organizar diferentes
              planes durante todo el año:
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {PLANES.map(({ icon: Icon, texto }, i) => (
                <Reveal key={texto} delay={i * 0.07}>
                  <li className="flex items-center gap-3 rounded-xl border border-white/10 bg-plum/20 px-4 py-3 transition-colors hover:border-gold/60">
                    <Icon size={20} className="shrink-0 text-gold" aria-hidden />
                    <span className="text-sm font-medium text-cream/90">{texto}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
            <p className={p}>
              Y, por supuesto, todas las propuestas que vayan surgiendo entre nosotros. Queremos que{" "}
              <strong className="text-cream">tú también formes parte</strong> de lo que estamos
              construyendo.
            </p>
          </Reveal>

          <Reveal delay={0.25}>
            <h2 className={h2}>Mucho más que una comunidad</h2>
            <p className={p}>
              Queremos crear amistades de verdad, compartir momentos especiales, acompañarnos en el
              camino y demostrar que ser joven, disfrutar de la vida y vivir la fe{" "}
              <strong className="text-gold">van de la mano</strong>.
            </p>
            <p className={p}>
              Porque los mejores planes son los que compartimos, y con Dios en el centro, todo cobra
              un sentido diferente.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-14 rounded-3xl border border-gold/40 bg-gradient-to-b from-plum/60 to-night p-8 text-center">
              <Sparkles className="mx-auto text-gold" aria-hidden size={32} />
              <p className="font-marker mt-4 text-3xl text-cream sm:text-4xl">
                ¿Te unes a esta <span className="text-gold">revolución</span>?
              </p>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.3em] text-gold">
                Revolution is GOD
              </p>
              <p className="font-marker mt-2 text-xl text-cream/85">
                Jóvenes con ganas de revolucionar.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                <Link
                  href="/eventos"
                  className="font-outfit rounded-full bg-gold px-8 py-4 text-base font-bold text-night transition-transform hover:scale-105 gold-glow"
                >
                  Ver los planes
                </Link>
                <Link
                  href="/contacto"
                  className="font-outfit rounded-full border-2 border-gold px-8 py-4 text-base font-bold text-gold transition-colors hover:bg-gold hover:text-night"
                >
                  Contactar
                </Link>
              </div>
            </div>
          </Reveal>
        </article>
      </main>
      <Footer />
    </>
  );
}
