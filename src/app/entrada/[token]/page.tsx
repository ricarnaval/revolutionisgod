import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { MapPin, CalendarDays, BadgeCheck, Ban } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { getReservationByToken } from "@/lib/reservations/store";

type Params = Promise<{ token: string }>;

export const metadata: Metadata = {
  title: "Entrada digital",
  robots: { index: false },
};

export default function EntradaPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Ticket params={params} />
    </Suspense>
  );
}

async function Ticket({ params }: { params: Params }) {
  const { token } = await params;
  const reservation = getReservationByToken(token);
  if (!reservation) notFound();

  const qrDataUrl = await QRCode.toDataURL(token, {
    margin: 1,
    width: 320,
    color: { dark: "#0D0819", light: "#FFF8EE" },
  });

  const estado =
    reservation.state === "confirmada"
      ? { label: "Confirmada", icon: <BadgeCheck size={16} aria-hidden />, className: "border-green-400/50 text-green-300" }
      : reservation.state === "pendiente_pago"
        ? { label: "Pendiente de pago", icon: <CalendarDays size={16} aria-hidden />, className: "border-gold/60 text-gold" }
        : { label: "Cancelada", icon: <Ban size={16} aria-hidden />, className: "border-red-400/50 text-red-300" };

  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-md">
          <div
            className="overflow-hidden rounded-2xl bg-cream text-night shadow-2xl"
            style={{
              maskImage:
                "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
              maskComposite: "intersect",
              WebkitMaskImage:
                "radial-gradient(11px at 0 50%, transparent 97%, black), radial-gradient(11px at 100% 50%, transparent 97%, black)",
              WebkitMaskComposite: "source-in",
            }}
          >
            <div className="bg-night px-6 pb-6 pt-8 text-center">
              <Image
                src="/branding/logo-rg.png"
                alt="Logotipo RG"
                width={72}
                height={72}
                className="mx-auto rounded-full bg-cream/95 p-1 ring-2 ring-gold/70"
              />
              <p className="font-outfit mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                Revolution is GOD · Entrada
              </p>
              <h1 className="font-outfit mt-2 text-xl font-extrabold leading-tight text-cream">
                {reservation.eventName}
              </h1>
            </div>

            <div className="border-y-2 border-dashed border-night/15 px-6 py-6">
              <dl className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Asistente</dt>
                  <dd className="font-semibold text-plum">{reservation.attendeeName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Fecha</dt>
                  <dd className="text-plum">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-violet" aria-hidden />
                      {new Date(`${reservation.eventDate}T12:00:00`).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {reservation.eventTime}
                      {reservation.eventEndTime ? `–${reservation.eventEndTime}` : ""}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Lugar</dt>
                  <dd className="text-plum">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-violet" aria-hidden />
                      {reservation.location}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-outfit font-semibold uppercase tracking-wider text-plum/60">Nº</dt>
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
              <p className="mt-4 text-xs text-plum/60">
                Presenta este QR en el acceso. Cada entrada es personal e intransferible.
              </p>
              <span
                className={`font-outfit mt-4 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${estado.className}`}
              >
                {estado.icon} {estado.label}
              </span>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-cream/40">
            Guarda esta página o comparte el enlace de forma voluntaria. La entrada no se ha enviado
            por email (servicio pendiente de configuración).
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
