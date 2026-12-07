import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Clock, Ticket, PartyPopper, Download } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { Confetti } from "@/components/booking/confetti";
import { findReservationByToken, type Reservation } from "@/lib/reservations/store";

export const metadata: Metadata = {
  title: "Confirmación de reserva",
  robots: { index: false },
};

type SearchParams = Promise<{ token?: string; tokens?: string }>;

export default function ConfirmacionPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Confirmation searchParams={searchParams} />
    </Suspense>
  );
}

async function Confirmation({ searchParams }: { searchParams: SearchParams }) {
  const { token, tokens } = await searchParams;
  const tokenList = (tokens ?? token ?? "").split(",").filter(Boolean).slice(0, 6);
  const reservations = (
    await Promise.all(tokenList.map((t) => findReservationByToken(t)))
  ).filter((r): r is Reservation => r !== null);

  const first = reservations[0];
  const eventUrl = first ? `/eventos/${first.eventSlug}` : "/eventos";
  const allPending = reservations.length > 0 && reservations.every((r) => r.state === "pendiente_pago");

  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          {first && first.state === "confirmada" && <Confetti />}
          {first ? (
            <>
              {!allPending ? (
                <>
                  <CheckCircle2 size={64} className="mx-auto text-green-400" aria-hidden />
                  <h1 className="font-marker mt-6 text-4xl text-cream sm:text-5xl">
                    ¡Ya eres parte de la <span className="text-gold">revolución</span>!
                  </h1>
                  <p className="mt-4 text-lg text-cream/80">
                    Nos vemos en la próxima fiesta. {reservations.length > 1 ? "Tus entradas están listas." : "Tu entrada está lista."}
                  </p>
                </>
              ) : (
                <>
                  <Clock size={64} className="mx-auto text-gold" aria-hidden />
                  <h1 className="font-marker mt-6 text-4xl text-cream sm:text-5xl">
                    ¡Reserva <span className="text-gold">guardada</span>!
                  </h1>
                  <p className="mt-4 text-lg text-cream/80">
                    Reserva pendiente de pago presencial de{" "}
                    {((first.priceCents * reservations.length) / 100).toFixed(2).replace(".", ",")} €.
                    {reservations.length > 1 ? " Las entradas" : " La entrada"} se activarán cuando se confirme el
                    pago en la puerta. Te contactaremos por correo.
                  </p>
                </>
              )}

              <div className="mt-10 rounded-2xl border border-white/10 bg-navy/40 p-6 text-left">
                <h2 className="font-outfit text-lg font-bold text-gold">{first.eventName}</h2>
                <dl className="mt-4 flex flex-col gap-2 text-sm text-cream/80">
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Fecha</dt>
                    <dd>
                      {new Date(`${first.eventDate}T12:00:00`).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      · {first.eventTime}
                      {first.eventEndTime ? `–${first.eventEndTime}` : ""} h
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Ubicación</dt>
                    <dd>{first.location}, {first.city}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-cream/50">Entradas</dt>
                    <dd>{reservations.length}</dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <p className="font-outfit mb-3 text-xs font-bold uppercase tracking-widest text-cream/50">
                    Entradas ({reservations.length})
                  </p>
                  <ul className="flex flex-col gap-2">
                    {reservations.map((r) => (
                      <li
                        key={r.token}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-cream">{r.attendeeName}</p>
                          <p className="font-mono text-[10px] text-cream/40">{r.id.slice(0, 8).toUpperCase()}</p>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            href={`/entrada/${r.token}`}
                            className="font-outfit inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold hover:text-night"
                          >
                            <Ticket size={13} aria-hidden /> Ver
                          </Link>
                          <a
                            href={`/api/entrada/${r.token}/pdf`}
                            download
                            className="font-outfit inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-cream/80 hover:border-gold hover:text-gold"
                          >
                            <Download size={13} aria-hidden /> PDF
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`¡Me he apuntado a ${first.eventName}! 🎉 Lía a tus amigos y ven con nosotros: https://www.revolutionisgod.es${eventUrl}`)}`}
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
                Las entradas no se han enviado por email todavía (servicio de correo pendiente de
                configuración). Descárgalas en PDF y guarda este enlace.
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
