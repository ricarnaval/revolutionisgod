import type { MockEvent } from "@/lib/data/mock-events";
import { mockEvents } from "@/lib/data/mock-events";
import { getSupabaseAnon, isSupabaseConfigured } from "@/lib/supabase/server";

export type EventRow = MockEvent & { id: string };

const FALLBACK_TODAY = "2026-12-01";

function mapRow(row: Record<string, unknown>): EventRow {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: String(row.category) as MockEvent["category"],
    description: String(row.description ?? ""),
    date: String(row.date).slice(0, 10),
    endDate: row.end_date ? String(row.end_date).slice(0, 10) : undefined,
    time: String(row.time).slice(0, 5),
    endTime: row.end_time ? String(row.end_time).slice(0, 5) : undefined,
    location: String(row.location),
    city: String(row.city),
    priceCents: Number(row.price_cents ?? 0),
    capacity: Number(row.capacity),
    reserved: Number(row.reserved ?? 0),
    status: String(row.status) as MockEvent["status"],
    featured: Boolean(row.featured),
    image: String(row.image ?? "/images/event-juegos.svg"),
  };
}

export function isUpcoming(event: { date: string }): boolean {
  return event.date >= (isSupabaseConfigured() ? new Date().toISOString().slice(0, 10) : FALLBACK_TODAY);
}

const PUBLIC_STATUSES = new Set(["publicado", "reservas_abiertas", "reservas_cerradas", "finalizado", "cancelado"]);

export type EventFilters = {
  q?: string;
  categoria?: string;
  estado?: "proximos" | "finalizados";
  precio?: "gratuitos" | "pago";
  disponibilidad?: "disponibles";
};

export const CATEGORIES: (MockEvent["category"] | "Todos")[] = [
  "Todos",
  "Fiestas",
  "Conciertos",
  "Quedadas",
  "Excursiones",
  "Encuentros",
  "Solidaridad",
];

function filterEvents(events: EventRow[], filters: EventFilters): EventRow[] {
  return events
    .filter((e) => PUBLIC_STATUSES.has(e.status) && e.status !== "borrador" && e.status !== "archivado")
    .filter((e) => (filters.estado === "finalizados" ? !isUpcoming(e) : isUpcoming(e)))
    .filter((e) => !filters.categoria || filters.categoria === "Todos" || e.category === filters.categoria)
    .filter((e) =>
      filters.precio === "gratuitos" ? e.priceCents === 0 : filters.precio === "pago" ? e.priceCents > 0 : true,
    )
    .filter((e) => (filters.disponibilidad === "disponibles" ? e.reserved < e.capacity : true))
    .filter((e) =>
      !filters.q
        ? true
        : `${e.name} ${e.description} ${e.city} ${e.location}`.toLowerCase().includes(filters.q.toLowerCase()),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getPublicEvents(filters: EventFilters = {}): Promise<EventRow[]> {
  const supabase = getSupabaseAnon();
  if (supabase) {
    const { data, error } = await supabase.from("events").select("*").order("date");
    if (!error && data) {
      return filterEvents(data.map(mapRow), filters);
    }
  }
  return filterEvents(
    mockEvents.map((e, i) => ({ ...e, id: `mock-${i}` })),
    filters,
  );
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const supabase = getSupabaseAnon();
  if (supabase) {
    const { data, error } = await supabase.from("events").select("*").eq("slug", slug).maybeSingle();
    if (!error && data) {
      const event = mapRow(data);
      if (PUBLIC_STATUSES.has(event.status) && event.status !== "borrador" && event.status !== "archivado") {
        return event;
      }
      return null;
    }
    if (!error && !data) return null;
  }
  const mock = mockEvents.find((e) => e.slug === slug);
  if (!mock || !PUBLIC_STATUSES.has(mock.status) || mock.status === "borrador" || mock.status === "archivado") {
    return null;
  }
  return { ...mock, id: `mock-${mockEvents.indexOf(mock)}` };
}

export async function getFeaturedEvent(): Promise<EventRow | null> {
  const events = await getPublicEvents();
  return events.find((e) => e.featured && isUpcoming(e)) ?? null;
}

export async function getUpcomingEvents(limit: number): Promise<EventRow[]> {
  const events = await getPublicEvents();
  return events.filter((e) => !e.featured).slice(0, limit);
}
