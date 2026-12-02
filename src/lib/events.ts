import { mockEvents, type MockEvent, type EventCategory } from "@/lib/data/mock-events";

export type EventFilters = {
  q?: string;
  categoria?: string;
  estado?: "proximos" | "finalizados";
  precio?: "gratuitos" | "pago";
  disponibilidad?: "disponibles";
};

export const CATEGORIES: (EventCategory | "Todos")[] = [
  "Todos",
  "Fiestas",
  "Conciertos",
  "Quedadas",
  "Excursiones",
  "Encuentros",
  "Solidaridad",
];

const PUBLIC_STATUSES = new Set(["publicado", "reservas_abiertas", "reservas_cerradas", "finalizado", "cancelado"]);

export function getPublicEvents(filters: EventFilters = {}): MockEvent[] {
  const now = new Date("2026-12-01T00:00:00");
  return mockEvents
    .filter((e) => PUBLIC_STATUSES.has(e.status) && (e.status !== "borrador" && e.status !== "archivado"))
    .filter((e) => (filters.estado === "finalizados" ? new Date(e.date) < now : new Date(e.date) >= now))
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

export function getEventBySlug(slug: string): MockEvent | null {
  const event = mockEvents.find((e) => e.slug === slug);
  if (!event || !PUBLIC_STATUSES.has(event.status) || event.status === "borrador" || event.status === "archivado") {
    return null;
  }
  return event;
}
