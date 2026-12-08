import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { EventCard } from "@/components/landing/upcoming-events";
import { getPublicEvents, type EventFilters as Filters } from "@/lib/events";

export const metadata: Metadata = {
  title: "Planes",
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
              Todos los <span className="text-gold">planes</span>
            </h1>
            <p className="mb-8 max-w-2xl text-cream/70">
              Fiestas, conciertos, quedadas y planes diferentes. Encuentra el tuyo y reserva tu
              entrada.
            </p>
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white/5" />}>
              <PlanList searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

async function PlanList({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const vista = first(sp.vista) ?? "disponibles";
  const filters: Filters = {
    estado: vista === "caducados" ? "finalizados" : "proximos",
  };
  const events = await getPublicEvents(filters);

  const tab = (label: string, value: string, active: boolean) => (
    <Link
      key={value}
      href={value === "disponibles" ? "/eventos" : `/eventos?vista=caducados`}
      className={`font-outfit rounded-full px-6 py-2.5 text-sm font-bold transition-colors ${
        active ? "bg-gold text-night" : "border border-white/15 text-cream/70 hover:border-gold hover:text-gold"
      }`}
      aria-current={active ? "page" : undefined}
    >
      {label}
    </Link>
  );

  return (
    <>
      <div className="flex gap-3">
        {tab("Disponibles", "disponibles", vista !== "caducados")}
        {tab("Caducados", "caducados", vista === "caducados")}
      </div>
      {events.length > 0 ? (
        <div className="mt-8 flex flex-col gap-5">
          {events.map((event) => (
            <EventCard key={event.slug} event={event} hideCategory />
          ))}
        </div>
      ) : vista === "caducados" ? (
        <p className="font-marker mt-10 rounded-2xl border border-white/10 bg-plum/20 p-8 text-center text-2xl text-cream/80">
          Aquí aparecerá el historial de planes ya celebrados.
        </p>
      ) : (
        <p className="font-marker mt-10 rounded-2xl border border-white/10 bg-plum/20 p-8 text-center text-2xl text-cream/80">
          ¡Pronto anunciaremos más! ✨
        </p>
      )}
    </>
  );
}
