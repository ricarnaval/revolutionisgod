import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { availability, formatPrice, type MockEvent } from "@/lib/data/mock-events";

const AVAIL_STYLES: Record<string, string> = {
  disponible: "border-green-400/40 text-green-300",
  pocas_plazas: "border-gold/60 text-gold",
  agotado: "border-red-400/40 text-red-300",
};

const AVAIL_LABELS: Record<string, string> = {
  disponible: "Disponible",
  pocas_plazas: "Pocas plazas",
  agotado: "Agotado",
};

export function EventCard({ event, hideCategory = false }: { event: MockEvent; hideCategory?: boolean }) {
  const avail = availability(event);
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-navy/40 transition-all duration-300 hover:border-violet/60 hover:shadow-[0_0_40px_-10px_rgba(136,36,220,0.5)]">
      <Link href={`/eventos/${event.slug}`} className="flex flex-col sm:flex-row">
        <div className="relative h-48 w-full sm:h-auto sm:w-56 md:w-64 shrink-0">
          <Image
            src={event.image}
            alt={event.name}
            fill
            sizes="(min-width: 640px) 256px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {!hideCategory && (
            <span className="font-outfit absolute left-3 top-3 rounded-full bg-night/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold backdrop-blur-sm">
              {event.category}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-outfit text-lg font-bold leading-snug text-cream group-hover:text-gold transition-colors">
              {event.name}
            </h3>
            <span className="font-outfit shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold">
              <span className={AVAIL_STYLES[avail]}>{AVAIL_LABELS[avail]}</span>
            </span>
          </div>
          <p className="mt-2 line-clamp-2 text-sm text-cream/60">{event.description}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-cream/75">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={15} className="text-violet" aria-hidden />
              {new Date(`${event.date}T12:00:00`).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "short",
              })}{" "}
              · {event.time}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} className="text-violet" aria-hidden />
              {event.city}
            </span>
            <span className="font-outfit inline-flex font-bold text-gold">
              {formatPrice(event.priceCents)}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="font-outfit inline-flex items-center gap-2 text-sm font-semibold text-gold">
              Ver evento
              <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
            </span>
            {avail !== "agotado" && event.status === "reservas_abiertas" && (
              <span className="font-outfit rounded-full border border-gold/60 px-4 py-1.5 text-sm font-semibold text-gold transition-colors group-hover:bg-gold group-hover:text-night">
                Reservar entrada
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function UpcomingEvents({ events }: { events: MockEvent[] }) {
  return (
    <section id="planes" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <Reveal>
            <h2 className="font-marker text-3xl text-cream sm:text-4xl">
              Próximos <span className="text-gold">eventos</span>
            </h2>
          </Reveal>
          <Link
            href="/eventos"
            className="font-outfit inline-flex items-center gap-2 text-sm font-semibold text-gold hover:underline"
          >
            Ver todos los eventos <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        {events.length > 0 ? (
          <div className="flex flex-col gap-5">
            {events.map((event, i) => (
              <Reveal key={event.slug} delay={i * 0.08}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="font-marker rounded-2xl border border-white/10 bg-plum/20 p-8 text-center text-xl text-cream/80">
            ¡Pronto anunciaremos nuevas actividades! ✨
          </p>
        )}
      </div>
    </section>
  );
}
