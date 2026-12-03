import { randomBytes, randomUUID } from "crypto";
import type { MockEvent } from "@/lib/data/mock-events";
import { mockEvents } from "@/lib/data/mock-events";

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
  eventImage?: string;
  state: ReservationState;
  createdAt: string;
};

const reservations = new Map<string, Reservation>();
const tokensBySlugEmail = new Map<string, string>();
const checkIns = new Map<string, string>();

export function getReservationByToken(token: string): Reservation | null {
  return reservations.get(token) ?? null;
}

export async function findReservationByToken(token: string): Promise<Reservation | null> {
  const { getSupabaseAnon } = await import("@/lib/supabase/server");
  const supabase = getSupabaseAnon();
  if (supabase) {
    const { data } = await supabase.rpc("get_reservation_by_token", { p_token: token });
    if (data && typeof data === "object" && "token" in (data as Record<string, unknown>)) {
      const r = data as Record<string, unknown>;
      return {
        id: String(r.id),
        token: String(r.token),
        eventSlug: String(r.eventSlug),
        eventName: String(r.eventName),
        eventDate: String(r.eventDate),
        eventTime: String(r.eventTime).slice(0, 5),
        eventEndTime: r.eventEndTime ? String(r.eventEndTime).slice(0, 5) : undefined,
        location: String(r.location),
        city: String(r.city),
        attendeeName: String(r.attendeeName),
        email: "",
        cantidad: Number(r.seats),
        priceCents: Number(r.priceCents),
        eventImage: r.eventImage ? String(r.eventImage) : undefined,
        state: (String(r.state) === "confirmada" ? "confirmada" : "pendiente_pago") as ReservationState,
        createdAt: String(r.createdAt),
      };
    }
    if (data === null) return null;
  }
  return reservations.get(token) ?? null;
}

export function listReservations(): Reservation[] {
  return [...reservations.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export type StoreReservationInput = {
  email: string;
  name: string;
  phone?: string | null;
  cantidad: number;
};

export function reserve(
  event: MockEvent,
  data: StoreReservationInput,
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
    attendeeName: data.name,
    email: data.email,
    cantidad: data.cantidad,
    priceCents: event.priceCents,
    eventImage: event.image,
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

export type CheckInResult = {
  status: "valid" | "used" | "invalid";
  message: string;
  attendeeName?: string;
  eventName?: string;
  time?: string;
};

export function checkIn(eventSlug: string, token: string): CheckInResult {
  const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const reservation = reservations.get(token);

  if (!reservation) {
    return { status: "invalid", message: "Entrada no encontrada", time };
  }
  if (reservation.eventSlug !== eventSlug) {
    return {
      status: "invalid",
      message: "Entrada de otro evento",
      attendeeName: reservation.attendeeName,
      time,
    };
  }
  if (reservation.state === "cancelada") {
    return {
      status: "invalid",
      message: "Entrada cancelada",
      attendeeName: reservation.attendeeName,
      eventName: reservation.eventName,
      time,
    };
  }
  if (reservation.state === "pendiente_pago") {
    return {
      status: "invalid",
      message: "Entrada sin confirmar: pago pendiente",
      attendeeName: reservation.attendeeName,
      time,
    };
  }
  const already = checkIns.get(token);
  if (already) {
    return {
      status: "used",
      message: "Esta entrada ya se utilizó",
      attendeeName: reservation.attendeeName,
      eventName: reservation.eventName,
      time: already,
    };
  }
  checkIns.set(token, time);
  return {
    status: "valid",
    message: "Entrada válida. Acceso autorizado",
    attendeeName: reservation.attendeeName,
    eventName: reservation.eventName,
    time,
  };
}
