"use server";

import { redirect } from "next/navigation";
import { reservationSchema, validateReservation, type ReservationInput } from "@/lib/validation/reservation";
import { getEventBySlug } from "@/lib/events";
import { reserve } from "@/lib/reservations/store";

export type ReserveResult = { ok: false; error: string } | { ok: true };

export async function createReservation(eventSlug: string, data: ReservationInput): Promise<ReserveResult> {
  const parsed = reservationSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos no válidos" };
  }
  const check = validateReservation(parsed.data);
  if (!check.ok) return { ok: false, error: check.error };

  const event = getEventBySlug(eventSlug);
  if (!event) return { ok: false, error: "Evento no disponible" };

  const result = reserve(event, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  redirect(`/reserva/confirmacion?token=${result.reservation.token}`);
}
