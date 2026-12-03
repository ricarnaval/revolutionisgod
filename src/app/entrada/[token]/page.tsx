import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { MapPin, CalendarDays, BadgeCheck, Ban, Clock, Ticket } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { SaveButtons } from "@/components/booking/save-buttons";
import { findReservationByToken } from "@/lib/reservations/store";

type Params = Promise<{ token: string }>;

export const metadata: Metadata = {
  title: "Entrada digital",
  robots: { index: false },
};

export default function EntradaPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Entrada params={params} />
    </Suspense>
  );
}

async function Entrada({ params }: { params: Params }) {
  const { token } = await params;
  const reservation = await findReservationByToken(token);
  if (!reservation) notFound();

  const qrDataUrl = await QRCode.toDataURL(token, {
    margin: 1,
    width: 320,
    color: { dark: "#0D0819", light: "#FFF8EE" },
  });

  const estado =
    reservation.state === "confirmada"
      ? { label: "Confirmada", icon: <BadgeCheck size={16} aria-hidden />, className: "border-green-500 bg-green-500/10 text-green-700" }
      : reservation.state === "pendiente_pago"
        ? { label: "Pendiente de pago", icon: <Clock size={16} aria-hidden />, className: "border-gold bg-gold/10 text-plum" }
        : { label: "Cancelada", icon: <Ban size={16} aria-hidden />, className: "border-red-400 bg-red-400/10 text-red-700" };

  const dateLabel = new Date(`${reservation.eventDate}T12:00:00`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-md">
          <div
            className="overflow-hidden rounded-2xl bg-cream text-night shadow-2xl print:shadow-none"
            style={{
              maskImage:
                "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
              maskComposite: "intersect",
              WebkitMaskImage:
                "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
              WebkitMaskComposite: "source-in",
            }}
          >
            <div className="relative aspect-[3/4]">
              <Image
                src={reservation.eventImage ?? "/images/event-juegos.svg"}
                alt={`Cartel de ${reservation.eventName}`}
                fill
                sizes="(min-width: 768px) 448px, 100vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                  Revolution is GOD · Entrada
                </p>
                <h1 className="font-outfit mt-1 text-xl font-extrabold leading-tight text-cream">
                  {reservation.eventName}
                </h1>
              </div>
            </div>

            <div className="border-b-2 border-dashed border-night/15 px-6 py-5">
              <dl className="flex flex-col gap-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Asistente</dt>
                  <dd className="font-semibold text-plum">{reservation.attendeeName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Fecha</dt>
                  <dd className="text-plum">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-violet" aria-hidden />
                      {dateLabel}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Horario</dt>
                  <dd className="text-plum">
                    {reservation.eventTime}
                    {reservation.eventEndTime ? ` – ${reservation.eventEndTime}` : ""} h
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Lugar</dt>
                  <dd className="text-plum">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-violet" aria-hidden />
                      {reservation.location}, {reservation.city}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Entradas</dt>
                  <dd className="inline-flex items-center gap-1.5 text-plum">
                    <Ticket size={14} className="text-violet" aria-hidden />
                    {reservation.cantidad}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Nº reserva</dt>
                  <dd className="font-mono text-xs text-plum">{reservation.id.slice(0, 8).toUpperCase()}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col items-center px-6 pb-8 pt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="Código QR de la entrada"
                width={220}
                height={220}
                className="rounded-xl"
              />
              <p className="mt-4 text-center text-xs text-plum/60">
                Presenta este QR en el acceso. Cada entrada es personal e intransferible.
              </p>
              <span
                className={`font-outfit mt-4 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${estado.className}`}
              >
                {estado.icon} {estado.label}
              </span>
            </div>
          </div>

          <SaveButtons url={`https://revolutionisgod.es/entrada/${token}`} />

          <p className="mt-6 text-center text-xs text-cream/40 print:hidden">
            La entrada no se ha enviado por email (servicio pendiente de configuración).
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
