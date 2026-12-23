import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { ReservationForm } from "@/components/booking/reservation-form";
import { getEventBySlug } from "@/lib/events";
import { availability, formatPrice } from "@/lib/data/mock-events";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Evento no encontrado" };
  return { title: `Reservar — ${event.name}`, robots: { index: false } };
}

export default function ReservarPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Reservar params={params} />
    </Suspense>
  );
}

async function Reservar({ params }: { params: Params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const avail = availability(event);
  const reservable = event.status === "reservas_abiertas" && avail !== "agotado";

  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <Link
            href={`/planes/${event.slug}`}
            className="font-outfit inline-flex items-center gap-2 text-sm text-cream/60 hover:text-gold"
          >
            <ArrowLeft size={16} aria-hidden /> {event.name}
          </Link>
          <h1 className="font-marker mt-4 text-3xl text-cream sm:text-4xl">
            Reserva tu <span className="text-gold">entrada</span>
          </h1>
          <p className="mt-2 text-cream/70">
            {new Date(`${event.date}T12:00:00`).toLocaleDateString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}{" "}
            · {event.time} h · {event.location}, {event.city}
          </p>

          {reservable ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-navy/40 p-6 sm:p-8">
              <ReservationForm slug={event.slug} priceCents={event.priceCents} />
            </div>
          ) : (
            <p className="font-marker mt-8 rounded-2xl border border-white/10 bg-plum/20 p-8 text-center text-2xl text-cream/80">
              {avail === "agotado"
                ? "¡Entradas agotadas! Apúntate a la lista de espera."
            : event.status === "cancelado"
              ? "Este evento ha sido cancelado."
                : "Las reservas no están abiertas todavía."}
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
