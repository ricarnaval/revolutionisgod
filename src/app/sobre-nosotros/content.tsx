"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

type CardInfo = {
  titulo: string;
  corto: string;
  detalle: string;
  emoji: string;
};

const CARDS: CardInfo[] = [
  {
    titulo: "Comunidad abierta a todos",
    corto: "No importa de dónde vengas ni a qué comunidad pertenezcas.",
    detalle:
      "No importa de dónde vengas, a qué comunidad pertenezcas o en qué momento de tu camino con Dios te encuentres. Tampoco importa si vienes con amigos o si no conoces a nadie. Si te animas a venir solo, estaremos encantados de acogerte: queremos que desde el primer día te sientas uno más.",
    emoji: "🤍",
  },
  {
    titulo: "Punto de encuentro",
    corto: "No sustituimos a ninguna comunidad: unimos a los jóvenes.",
    detalle:
      "No buscamos sustituir a otras comunidades ni a los grupos de siempre. Somos un punto de encuentro: jóvenes de Hakuna, de parroquias, de cofradías o de ninguna que se juntan para vivir algo grande. Cuanto más somos, más podemos dar.",
    emoji: "🤝",
  },
  {
    titulo: "Mucho más que una comunidad",
    corto: "Amistades de verdad, con Dios en el centro de todo.",
    detalle:
      "Queremos crear amistades de verdad, compartir momentos especiales y acompañarnos en el camino. Demostrar que ser joven, disfrutar de la vida y vivir la fe van de la mano. Porque los mejores planes son los que compartimos, y con Dios en el centro, todo cobra un sentido diferente.",
    emoji: "🔥",
  },
];

export function SobreNosotrosContent() {
  const reduced = useReducedMotion();
  const [cruzAbierta, setCruzAbierta] = useState(false);
  const [abiertas, setAbiertas] = useState<number[]>([]);

  const toggle = (i: number) =>
    setAbiertas((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal>
        <h1 className="font-marker text-4xl leading-snug text-cream sm:text-5xl">Sobre nosotros</h1>
        <p className="font-marker mt-6 text-3xl text-cream sm:text-4xl">
          ¿Y si dejamos de vivir la fe solos? 🤍
        </p>
      </Reveal>

      {/* La cruz interactiva */}
      <Reveal delay={0.1}>
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-white/10 bg-gradient-to-b from-plum/40 to-night p-8 text-center">
          <p className="font-outfit text-xs font-bold uppercase tracking-[0.3em] text-gold">
            Toca la cruz para descubrir por qué estamos aquí
          </p>
          <button
            type="button"
            onClick={() => setCruzAbierta(true)}
            aria-label="Abrir: por qué la cruz de Cristo"
            className="group relative mt-6 cursor-pointer outline-offset-4"
          >
            <span
              aria-hidden
              className={`absolute inset-0 rounded-full bg-gold/25 blur-2xl transition-opacity ${reduced ? "" : "animate-pulse-glow"}`}
            />
            <svg
              viewBox="0 0 100 140"
              width="120"
              height="168"
              className={`relative drop-shadow-[0_0_18px_rgba(255,202,54,0.6)] transition-transform duration-300 group-hover:scale-110 ${reduced ? "" : "animate-float-slow"}`}
              role="img"
            >
              <defs>
                <linearGradient id="cruzGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffca36" />
                  <stop offset="100%" stopColor="#d99a1e" />
                </linearGradient>
              </defs>
              <rect x="42" y="10" width="16" height="120" rx="8" fill="url(#cruzGold)" />
              <rect x="18" y="34" width="64" height="16" rx="8" fill="url(#cruzGold)" />
              <rect x="42" y="10" width="8" height="120" rx="4" fill="#fff8ee" opacity="0.25" />
            </svg>
          </button>
          <p className="font-marker mt-4 text-xl text-cream/85">La cruz de Cristo</p>
        </div>
      </Reveal>

      {cruzAbierta && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cruz-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/90 p-4 backdrop-blur-sm"
          onClick={() => setCruzAbierta(false)}
        >
          <motion.div
            initial={reduced ? false : { scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="max-w-md rounded-3xl border-2 border-gold bg-plum p-7 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <svg viewBox="0 0 100 140" width="64" height="90" className="mx-auto" aria-hidden>
              <rect x="42" y="10" width="16" height="120" rx="8" fill="#ffca36" />
              <rect x="18" y="34" width="64" height="16" rx="8" fill="#ffca36" />
            </svg>
            <h2 id="cruz-title" className="font-marker mt-4 text-3xl text-gold">
              Todo por Él
            </h2>
            <p className="mt-4 text-cream/90">
              La cruz es el signo del amor más grande que ha existido: Jesús dio su vida por cada uno
              de nosotros. No es solo un símbolo que llevamos en el logo: es el centro de todo lo que
              hacemos. Cada fiesta, cada plan y cada encuentro nacen de ahí.
            </p>
            <p className="font-marker mt-4 text-xl text-gold">
              &laquo;Que ningún joven viva su fe solo.&raquo;
            </p>
            <button
              type="button"
              onClick={() => setCruzAbierta(false)}
              className="font-outfit mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3 font-bold text-night hover:scale-105 transition-transform"
            >
              <X size={16} aria-hidden /> ¡Vamos allá!
            </button>
          </motion.div>
        </div>
      )}

      <Reveal delay={0.15}>
        <p className="mt-10 text-lg leading-relaxed text-cream/80">
          Somos <strong className="text-gold">Revolution is GOD</strong>, una comunidad de jóvenes
          católicos que nace con un propósito muy sencillo: que{" "}
          <strong className="text-cream">ningún joven tenga que vivir su fe solo</strong>.
        </p>
        <p className="mt-4 leading-relaxed text-cream/80">
          Queremos crear un espacio donde podamos ser nosotros mismos, conocer a personas que
          compartan nuestros valores, hacer nuevas amistades, disfrutar y crecer juntos en la fe,
          siempre con <strong className="text-gold">GOD</strong> en el centro.
        </p>
      </Reveal>

      <Reveal delay={0.2}>
        <h2 className="font-outfit mt-14 text-2xl font-bold text-cream sm:text-3xl">
          Toca cada tarjeta para descubrir más
        </h2>
      </Reveal>

      <div className="mt-6 flex flex-col gap-4">
        {CARDS.map((card, i) => {
          const abierta = abiertas.includes(i);
          return (
            <Reveal key={card.titulo} delay={i * 0.08}>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={abierta}
                className={`w-full cursor-pointer rounded-2xl border p-5 text-left transition-all duration-300 ${
                  abierta
                    ? "border-gold/70 bg-plum/40 shadow-[0_0_30px_-8px_rgba(255,202,54,0.4)]"
                    : "border-white/10 bg-plum/20 hover:border-gold/50"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-outfit text-lg font-bold text-cream">
                    <span className="mr-2" aria-hidden>{card.emoji}</span>
                    {card.titulo}
                  </span>
                  <span
                    aria-hidden
                    className={`font-outfit shrink-0 text-gold transition-transform duration-300 ${abierta ? "rotate-45" : ""} text-2xl`}
                  >
                    +
                  </span>
                </div>
                <p className={`mt-2 text-sm text-cream/70 transition-all ${abierta ? "hidden" : ""}`}>
                  {card.corto}
                </p>
                <div className={abierta ? "block" : "hidden"}>
                  <p className="mt-3 leading-relaxed text-cream/85">{card.detalle}</p>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.25}>
        <h2 className="font-outfit mt-14 text-2xl font-bold text-cream sm:text-3xl">
          Muchas formas de vivir la fe juntos
        </h2>
        <p className="mt-4 leading-relaxed text-cream/80">
          Queremos demostrar que vivir la fe también es disfrutar, compartir, reír, ayudar a los
          demás y crear recuerdos inolvidables. Por eso organizamos planes todo el año:
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {["🎉 Fiestas y eventos", "❤️ Voluntariados", "🏔️ Excursiones", "☕ Quedadas", "🏓 Deporte", "🙏 Encuentros"].map((t, i) => (
            <Reveal key={t} delay={i * 0.06}>
              <li className="rounded-xl border border-white/10 bg-plum/20 px-4 py-3 text-center text-sm font-medium text-cream/90 transition-colors hover:border-gold/60 hover:scale-105 duration-300">
                {t}
              </li>
            </Reveal>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.3}>
        <div className="mt-14 rounded-3xl border border-gold/40 bg-gradient-to-b from-plum/60 to-night p-8 text-center">
          <p className="font-marker text-3xl text-cream sm:text-4xl">
            ¿Te unes a esta <span className="text-gold">revolución</span>?
          </p>
          <p className="font-marker mt-3 text-xl text-cream/85">
            Jóvenes con ganas de revolucionar.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/planes"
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
    </div>
  );
}
