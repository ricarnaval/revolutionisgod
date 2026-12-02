import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { mockEvents } from "@/lib/data/mock-events";
import { updateEventStatus } from "@/lib/admin/actions";
import { EventForm } from "@/components/admin/event-form";
import { CATEGORIES } from "@/lib/events";
import { StatusButtons } from "@/components/admin/status-buttons";

type Params = Promise<{ id: string }>;

export default async function AdminEditarEventoPage({ params }: { params: Params }) {
  await getSession();
  const { id: slug } = await params;
  const event = mockEvents.find((e) => e.slug === slug);
  if (!event) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/eventos" className="font-outfit inline-flex items-center gap-2 text-sm text-cream/60 hover:text-gold">
        <ArrowLeft size={16} aria-hidden /> Eventos
      </Link>
      <h1 className="font-outfit mt-4 text-3xl font-bold text-cream">{event.name}</h1>
      <p className="mt-1 text-sm text-cream/60">Editar evento</p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-navy/40 p-5">
        <p className="font-outfit mb-3 text-sm font-semibold uppercase tracking-wider text-cream/60">
          Acciones rápidas
        </p>
        <StatusButtons slug={event.slug} status={event.status} onUpdate={updateEventStatus} />
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-navy/40 p-6">
        <EventForm
          action={async () => ({ ok: true as const })}
          categories={CATEGORIES}
          initial={{
            name: event.name,
            category: event.category,
            status: event.status,
            description: event.description,
            date: event.date,
            time: event.time,
            endTime: event.endTime ?? "",
            location: event.location,
            city: event.city,
            priceEuros: String(event.priceCents / 100),
            capacity: String(event.capacity),
            slug: event.slug,
          }}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
