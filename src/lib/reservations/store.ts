import { randomBytes, randomUUID } from "crypto";
import type { MockEvent } from "@/lib/data/mock-events";
import { mockEvents } from "@/lib/data/mock-events";
import type { ReservationInput } from "@/lib/validation/reservation";

export type ReservationState =
  | "confirmada"
  | "pendiente_pago"
  | "cancelada";

export type Reservation = {
  id: string;
  token: string;
  eventSlug: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  eventEndTime?: string;
  location: string;
  city: string;
  attendeeName: string;
  email: string;
  cantidad: number;
  priceCents: number;
  state: ReservationState;
  createdAt: string;
};

const reservations = new Map<string, Reservation>();
const tokensBySlugEmail = new Map<string, string>();

export function getReservationByToken(token: string): Reservation | null {
  return reservations.get(token) ?? null;
}

export function listReservations(): Reservation[] {
  return [...reservations.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function reserve(
  event: MockEvent,
  data: ReservationInput,
): { ok: true; reservation: Reservation } | { ok: false; error: string } {
  if (event.status !== "reservas_abiertas") {
    return { ok: false, error: "Las reservas no están abiertas para este evento" };
  }

  const key = `${event.slug}:${data.email.toLowerCase()}`;
  const existing = tokensBySlugEmail.get(key);
  if (existing && reservations.get(existing)) {
    return { ok: false, error: "Ya existe una reserva con este correo para este evento" };
  }

  const available = event.capacity - event.reserved;
  if (available < data.cantidad) {
    return {
      ok: false,
      error:
        available <= 0
          ? "Lo sentimos, el evento está agotado"
          : `Solo quedan ${available} plazas disponibles`,
    };
  }

  const token = randomBytes(24).toString("base64url");
  const reservation: Reservation = {
    id: randomUUID(),
    token,
    eventSlug: event.slug,
    eventName: event.name,
    eventDate: event.date,
    eventTime: event.time,
    eventEndTime: event.endTime,
    location: event.location,
    city: event.city,
    attendeeName: `${data.nombre} ${data.apellidos}`.trim(),
    email: data.email,
    cantidad: data.cantidad,
    priceCents: event.priceCents,
    state: event.priceCents === 0 ? "confirmada" : "pendiente_pago",
    createdAt: new Date().toISOString(),
  };

  event.reserved += data.cantidad;
  reservations.set(token, reservation);
  tokensBySlugEmail.set(key, token);

  return { ok: true, reservation };
}

export function cancel(token: string): boolean {
  const r = reservations.get(token);
  if (!r || r.state === "cancelada") return false;
  const event = mockEvents.find((e) => e.slug === r.eventSlug);
  if (event) event.reserved = Math.max(0, event.reserved - r.cantidad);
  r.state = "cancelada";
  return true;
}
