import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { EventFilters } from "@/components/events/event-filters";
import { EventCard } from "@/components/landing/upcoming-events";
import { getPublicEvents, type EventFilters as Filters } from "@/lib/events";

export const metadata: Metadata = {
  title: "Eventos",
  description:
    "Descubre las fiestas, conciertos, quedadas y actividades solidarias de Revolution is GOD. Reserva tu entrada.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default function EventosPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h1 className="font-marker mb-3 text-4xl text-cream sm:text-5xl">
              Próximos <span className="text-gold">eventos</span>
            </h1>
            <p className="mb-10 max-w-2xl text-cream/70">
              Fiestas, conciertos, quedadas y planes diferentes. Encuentra el tuyo y reserva tu
              entrada.
            </p>
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white/5" />}>
              <EventList searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

async function EventList({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters: Filters = {
    q: first(sp.q),
    categoria: first(sp.categoria),
    estado: first(sp.estado) as Filters["estado"],
    precio: first(sp.precio) as Filters["precio"],
    disponibilidad: first(sp.disponibilidad) as Filters["disponibilidad"],
  };
  const events = await getPublicEvents(filters);

  return (
    <>
      <EventFilters />
      {events.length > 0 ? (
        <div className="mt-10 flex flex-col gap-5">
          {events.map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
      ) : (
        <p className="font-marker mt-10 rounded-2xl border border-white/10 bg-plum/20 p-8 text-center text-2xl text-cream/80">
          No hay eventos con esos criterios. ¡Pronto anunciaremos más! ✨
        </p>
      )}
    </>
  );
}
