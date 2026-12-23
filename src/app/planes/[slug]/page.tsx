import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Accessibility,
  BadgeCheck,
  Ticket,
} from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { ShareButtons } from "@/components/events/share-buttons";
import { WaitlistForm } from "@/components/booking/waitlist-form";
import { getEventBySlug } from "@/lib/events";
import { getPublicEvents } from "@/lib/events";
import { availability, formatPrice } from "@/lib/data/mock-events";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const events = await getPublicEvents();
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Evento no encontrado" };
  return {
    title: event.name,
    description: event.description,
    openGraph: {
      title: event.name,
      description: event.description,
      images: [{ url: event.image }],
    },
  };
}

export default function EventDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: Params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const avail = availability(event);
  const reservable = event.status === "reservas_abiertas" && avail !== "agotado";
  const dateLabel = new Date(`${event.date}T12:00:00`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.location} ${event.city}`)}`;
  const availLabel =
    event.status === "cancelado"
      ? "Evento cancelado"
      : { disponible: "Disponible", pocas_plazas: "Pocas plazas", agotado: "Agotado" }[avail];

  return (
    <>
      <Header />
      <main className="flex-1 pb-24 md:pb-0">
        <section className="relative h-[45vh] min-h-72 w-full">
          <Image src={event.image} alt={event.name} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-transparent" />
          <div className="absolute bottom-6 left-0 right-0 mx-auto max-w-5xl px-4 sm:px-6">
            {event.status === "cancelado" ? (
              <span className="font-outfit inline-flex items-center gap-2 rounded-full bg-red-500 px-4 py-1 text-xs font-bold uppercase tracking-wider text-cream">
                ⚠️ Evento cancelado
              </span>
            ) : (
              <span className="font-outfit rounded-full bg-gold px-4 py-1 text-xs font-bold uppercase tracking-wider text-night">
                {event.category}
              </span>
            )}
            <h1 className="font-marker mt-3 text-3xl text-cream sm:text-5xl">{event.name}</h1>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <div className="grid gap-4 rounded-2xl border border-white/10 bg-navy/40 p-6 sm:grid-cols-2">
              <p className="inline-flex items-center gap-3 text-cream/85">
                <CalendarDays size={20} className="shrink-0 text-gold" aria-hidden />
                {dateLabel}
              </p>
              <p className="inline-flex items-center gap-3 text-cream/85">
                <Clock size={20} className="shrink-0 text-gold" aria-hidden />
                {event.time}
                {event.endTime ? ` – ${event.endTime}` : ""} h
              </p>
              <p className="inline-flex items-center gap-3 text-cream/85">
                <MapPin size={20} className="shrink-0 text-gold" aria-hidden />
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold hover:underline">
                  {event.location}, {event.city}
                </a>
              </p>
              <p className="inline-flex items-center gap-3 text-cream/85">
                <Users size={20} className="shrink-0 text-gold" aria-hidden />
                {avail === "agotado" ? "Aforo completo" : `${event.capacity - event.reserved} plazas disponibles`}
              </p>
            </div>

            <h2 className="font-outfit mt-10 text-2xl font-bold text-cream">Sobre este evento</h2>
            <div className="mt-4 whitespace-pre-line leading-relaxed text-cream/80">{event.description}</div>

            {event.programa && (
              <>
                <h2 className="font-outfit mt-10 text-2xl font-bold text-cream">Programa</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {event.programa.map((item) => (
                    <li key={item.hora} className="flex gap-4 rounded-xl border border-white/10 bg-plum/15 p-4">
                      <span className="font-outfit shrink-0 font-bold text-gold">{item.hora}</span>
                      <span className="text-cream/85">{item.actividad}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {event.faqs && (
              <>
                <h2 className="font-outfit mt-10 text-2xl font-bold text-cream">Preguntas frecuentes</h2>
                <div className="mt-4 flex flex-col gap-3">
                  {event.faqs.map((faq) => (
                    <details key={faq.pregunta} className="rounded-xl border border-white/10 bg-plum/15 p-4">
                      <summary className="font-outfit cursor-pointer font-semibold text-cream">
                        {faq.pregunta}
                      </summary>
                      <p className="mt-3 text-cream/75">{faq.respuesta}</p>
                    </details>
                  ))}
                </div>
              </>
            )}

            <h2 className="font-outfit mt-10 text-2xl font-bold text-cream">Condiciones de acceso</h2>
            <ul className="mt-4 flex flex-col gap-2 text-cream/80">
              <li className="inline-flex items-center gap-2">
                <BadgeCheck size={17} className="text-gold" aria-hidden /> Entrada solidaria de{" "}
                {formatPrice(event.priceCents)}. El 100% de lo recaudado irá a la causa del evento.
              </li>
              <li className="inline-flex items-center gap-2">
                <BadgeCheck size={17} className="text-gold" aria-hidden /> Aforo limitado. Confirmación previa
                obligatoria.
              </li>
              <li className="inline-flex items-center gap-2">
                <BadgeCheck size={17} className="text-gold" aria-hidden /> Se admiten donaciones de juguetes en
                buen estado.
              </li>
            </ul>

            <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-navy/40 px-4 py-3 text-sm text-cream/75">
              <Accessibility size={18} className="text-gold" aria-hidden />
              Accesibilidad: ponte en contacto con nosotros y adaptaremos el acceso a tus necesidades.
            </p>

            <div className="mt-10">
              <ShareButtons name={event.name} />
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-white/10 bg-plum/30 p-6">
              <p className="font-outfit text-sm font-semibold uppercase tracking-wider text-cream/60">Precio</p>
              <p className="font-outfit mt-1 text-3xl font-extrabold text-gold">{formatPrice(event.priceCents)}</p>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-cream/70">
                <Ticket size={16} aria-hidden /> {availLabel}
              </p>
              {reservable ? (
                <Link
                  href={`/planes/${event.slug}/reservar`}
                  className="font-outfit mt-6 block rounded-full bg-gold py-4 text-center text-base font-bold text-night transition-transform hover:scale-[1.03] gold-glow"
                >
                  Reservar entrada
                </Link>
              ) : (
                <p className="font-outfit mt-6 block rounded-full border border-white/20 py-4 text-center font-bold text-cream/50">
                  {event.status === "cancelado"
                    ? "Evento cancelado"
                    : avail === "agotado"
                      ? "Entradas agotadas"
                      : "Reservas cerradas"}
                </p>
              )}
              {avail === "agotado" && event.status === "reservas_abiertas" && (
                <div className="mt-4">
                  <WaitlistForm slug={event.slug} />
                </div>
              )}
              <p className="mt-4 text-center text-xs text-cream/50">
                Sin registro. Solo necesitamos tus datos de contacto.
              </p>
            </div>
          </aside>
        </div>

        {reservable && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night/95 p-4 backdrop-blur md:hidden">
            <Link
              href={`/planes/${event.slug}/reservar`}
              className="font-outfit flex items-center justify-center gap-2 rounded-full bg-gold py-4 text-base font-bold text-night gold-glow"
            >
              <Ticket size={18} aria-hidden /> Reservar entrada · {formatPrice(event.priceCents)}
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
