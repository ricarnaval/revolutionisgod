import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents, type MockEvent } from "@/lib/data/mock-events";
import { updateEvent, updateEventStatus } from "@/lib/admin/actions";
import { EventForm } from "@/components/admin/event-form";
import { CATEGORIES } from "@/lib/events";
import { StatusButtons } from "@/components/admin/status-buttons";

type Params = Promise<{ id: string }>;

async function getAnyEvent(slug: string): Promise<(MockEvent & { id: string }) | null> {
  const service = getSupabaseService();
  if (service) {
    const { data, error } = await service.from("events").select("*").eq("slug", slug).maybeSingle();
    if (!error && data) {
      return {
        id: String(data.id),
        slug: String(data.slug),
        name: String(data.name),
        category: String(data.category) as MockEvent["category"],
        description: String(data.description ?? ""),
        date: String(data.date).slice(0, 10),
        endDate: data.end_date ? String(data.end_date).slice(0, 10) : undefined,
        time: String(data.time).slice(0, 5),
        endTime: data.end_time ? String(data.end_time).slice(0, 5) : undefined,
        location: String(data.location),
        city: String(data.city),
        priceCents: Number(data.price_cents ?? 0),
        capacity: Number(data.capacity),
        reserved: Number(data.reserved ?? 0),
        status: String(data.status) as MockEvent["status"],
        featured: Boolean(data.featured),
        image: String(data.image ?? "/images/event-juegos.svg"),
      };
    }
  }
  const mock = mockEvents.find((e) => e.slug === slug);
  if (!mock) return null;
  return { ...mock, id: `mock-${mock.slug}` };
}

export default async function AdminEditarEventoPage({ params }: { params: Params }) {
  await getSession();
  const { id: slug } = await params;
  const event = await getAnyEvent(slug);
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
          action={(fd: FormData) => updateEvent(event.id, fd)}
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
