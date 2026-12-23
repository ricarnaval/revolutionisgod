"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, CalendarDays, MapPin } from "lucide-react";
import type { MockEvent } from "@/lib/data/mock-events";

function useCountdown(target: string, time: string) {
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const t = new Date(`${target}T${time}:00+01:00`).getTime();
    const tick = () => {
      const diff = Math.max(0, t - Date.now());
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor(diff / 3600000) % 24,
        m: Math.floor(diff / 60000) % 60,
        s: Math.floor(diff / 1000) % 60,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target, time]);
  return left;
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-[64px] flex-col items-center">
      <span className="font-outfit text-2xl font-bold text-plum sm:text-3xl">
        {String(value).padStart(2, "0")}
      </span>
      <span className="font-outfit text-[10px] font-semibold uppercase tracking-widest text-plum/60 sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export function CountdownTicket({ event }: { event: MockEvent }) {
  const left = useCountdown(event.date, event.time);
  return (
    <section className="relative px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <p className="font-marker mb-6 flex items-center gap-3 text-2xl text-gold sm:text-3xl">
          {event.status === "cancelado" ? "Evento cancelado" : "Próximo gran evento"}
          <ArrowDownRight className="animate-float-slow" size={28} aria-hidden />
        </p>

        <div
          className="relative overflow-hidden rounded-2xl bg-cream text-night shadow-2xl"
          style={{
            backgroundImage:
              "radial-gradient(circle at 11px 50%, transparent 9px, transparent 9px), url(#)",
            maskImage:
              "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
            maskComposite: "intersect",
            WebkitMaskImage:
              "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
            WebkitMaskComposite: "source-in",
          }}
        >
          <div className="flex flex-col md:flex-row">
            <div className="flex-1 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Image
                  src="/branding/logo-rg.png"
                  alt="Logotipo RG"
                  width={40}
                  height={40}
                />
                <div>
                  <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.25em] text-plum/60">
                    Revolution is GOD presenta
                  </p>
                  <h3 className="font-outfit text-xl font-extrabold leading-tight sm:text-2xl">
                    {event.name}
                  </h3>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-plum/80">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={16} className="text-violet" aria-hidden />
                  {new Date(`${event.date}T12:00:00`).toLocaleDateString("es-ES", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}{" "}
                  · {event.time}
                  {event.endTime ? `–${event.endTime}` : ""}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={16} className="text-violet" aria-hidden />
                  {event.location}, {event.city}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-y-2 border-dashed border-plum/20 py-5">
                {event.status === "cancelado" ? (
                  <span className="font-outfit inline-flex items-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-cream">
                    ⚠️ Evento cancelado
                  </span>
                ) : left ? (
                  <>
                    <Unit value={left.d} label="Días" />
                    <span className="text-xl text-plum/30" aria-hidden>:</span>
                    <Unit value={left.h} label="Horas" />
                    <span className="text-xl text-plum/30" aria-hidden>:</span>
                    <Unit value={left.m} label="Min" />
                    <span className="text-xl text-plum/30" aria-hidden>:</span>
                    <Unit value={left.s} label="Seg" />
                  </>
                ) : (
                  <span className="text-plum/40">Cargando cuenta atrás…</span>
                )}
              </div>

              {event.status === "cancelado" ? (
                <Link
                  href={`/planes/${event.slug}`}
                  className="font-outfit mt-6 inline-block rounded-full border-2 border-red-400 px-8 py-3.5 text-base font-bold text-red-600 transition-colors hover:bg-red-500 hover:text-cream"
                >
                  Ver información del evento cancelado
                </Link>
              ) : (
                <Link
                  href={`/planes/${event.slug}`}
                  className="font-outfit mt-6 inline-block rounded-full bg-gold px-8 py-3.5 text-base font-bold text-night transition-transform hover:scale-105 gold-glow"
                >
                  Reservar mi entrada
                </Link>
              )}
            </div>

            <div className="relative min-h-[200px] md:min-h-0 md:w-[34%] md:border-l-2 md:border-dashed md:border-plum/20">
              <Image
                src={event.image}
                alt={event.name}
                fill
                sizes="(min-width: 768px) 34vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
