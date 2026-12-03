import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Clock, Ticket, PartyPopper } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { Confetti } from "@/components/booking/confetti";
import { findReservationByToken } from "@/lib/reservations/store";

export const metadata: Metadata = {
  title: "Confirmación de reserva",
  robots: { index: false },
};

type SearchParams = Promise<{ token?: string }>;

export default function ConfirmacionPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Confirmation searchParams={searchParams} />
    </Suspense>
  );
}

async function Confirmation({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  const reservation = token ? await findReservationByToken(token) : null;
  const eventUrl = reservation ? `/eventos/${reservation.eventSlug}` : "/eventos";

  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          {reservation && reservation.state === "confirmada" && <Confetti />}
          {reservation ? (
            <>
              {reservation.state === "confirmada" ? (
                <>
                  <CheckCircle2 size={64} className="mx-auto text-green-400" aria-hidden />
                  <h1 className="font-marker mt-6 text-4xl text-cream sm:text-5xl">
                    ¡Ya eres parte de la <span className="text-gold">revolución</span>!
                  </h1>
                  <p className="mt-4 text-lg text-cream/80">
                    Nos vemos en la próxima fiesta. Tu reserva está confirmada.
                  </p>
                </>
              ) : (
                <>
                  <Clock size={64} className="mx-auto text-gold" aria-hidden />
                  <h1 className="font-marker mt-6 text-4xl text-cream sm:text-5xl">
                    ¡Reserva <span className="text-gold">guardada</span>!
                  </h1>
                  <p className="mt-4 text-lg text-cream/80">
                    Tu reserva está pendiente de pago presencial de{" "}
                    {((reservation.priceCents * reservation.cantidad) / 100).toFixed(2).replace(".", ",")} â‚¬.
                    La entrada se activará cuando se confirme el pago. Te contactaremos por correo.
                  </p>
                </>
              )}

              <div className="mt-10 rounded-2xl border border-white/10 bg-navy/40 p-6 text-left">
                <h2 className="font-outfit text-lg font-bold text-gold">{reservation.eventName}</h2>
                <dl className="mt-4 flex flex-col gap-2 text-sm text-cream/80">
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Fecha</dt>
                    <dd>
                      {new Date(`${reservation.eventDate}T12:00:00`).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      · {reservation.eventTime}
                      {reservation.eventEndTime ? `–${reservation.eventEndTime}` : ""} h
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Ubicación</dt>
                    <dd>{reservation.location}, {reservation.city}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Asistente</dt>
                    <dd>{reservation.attendeeName}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Nº de reserva</dt>
                    <dd className="font-mono">{reservation.id.slice(0, 8).toUpperCase()}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Entradas</dt>
                    <dd>{reservation.cantidad}</dd>
                  </div>
                </dl>
              </div>

              {reservation.state === "confirmada" && (
                <>
                  <Link
                    href={`/entrada/${reservation.token}`}
                    className="font-outfit mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-bold text-night transition-transform hover:scale-105 gold-glow"
                  >
                    <Ticket size={18} aria-hidden /> Ver mi entrada digital
                  </Link>
                  <a
                    href={`/api/entrada/${reservation.token}/pdf`}
                    download
                    className="font-outfit mt-3 block text-sm font-semibold text-gold underline"
                  >
                    Descargar entrada en PDF
                  </a>
                </>
              )}

              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`¡Me he apuntado a ${reservation.eventName}! 🎉 Lía a tus amigos y ven con nosotros: https://revolutionisgod.es${eventUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-outfit inline-flex items-center gap-2 rounded-full border-2 border-gold px-6 py-3 text-sm font-bold text-gold hover:bg-gold hover:text-night"
                >
                  <PartyPopper size={17} aria-hidden /> ¡Lía a tus amigos!
                </a>
                <Link
                  href={eventUrl}
                  className="font-outfit inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-cream/80 hover:border-gold hover:text-gold"
                >
                  Ver evento
                </Link>
                <Link
                  href="/"
                  className="font-outfit inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-cream/60 hover:text-gold"
                >
                  Volver al inicio
                </Link>
              </div>

              <p className="mt-8 text-xs text-cream/40">
                La entrada no se ha enviado por email todavía (servicio de correo pendiente de
                configuración). Guarda este enlace o tu entrada digital.
              </p>
            </>
          ) : (
            <>
              <h1 className="font-marker text-3xl text-cream">Reserva no encontrada</h1>
              <p className="mt-4 text-cream/70">
                No hemos encontrado esa reserva. Comprueba el enlace o vuelve a reservar.
              </p>
              <Link
                href="/eventos"
                className="font-outfit mt-8 inline-block rounded-full bg-gold px-8 py-3.5 font-bold text-night gold-glow"
              >
                Ver eventos
              </Link>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
