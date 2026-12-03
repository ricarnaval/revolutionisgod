"use server";

import { redirect } from "next/navigation";
import { createHash, randomUUID } from "crypto";
import { reservationSchema, validateReservation, type ReservationInput } from "@/lib/validation/reservation";
import { getEventBySlug } from "@/lib/events";
import { getSupabaseAnon } from "@/lib/supabase/server";
import { reserve } from "@/lib/reservations/store";

export type ReserveResult = { ok: false; error: string } | { ok: true };

export async function createReservation(eventSlug: string, data: ReservationInput): Promise<ReserveResult> {
  const parsed = reservationSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos no válidos" };
  }
  const check = validateReservation(parsed.data);
  if (!check.ok) return { ok: false, error: check.error };

  const event = await getEventBySlug(eventSlug);
  if (!event) return { ok: false, error: "Evento no disponible" };

  const supabase = getSupabaseAnon();
  if (supabase && !event.id.startsWith("mock-")) {
    const idempotencyKey = createHash("sha256")
      .update(`${event.id}:${parsed.data.email.toLowerCase()}`)
      .digest("base64url");

    const { data: token, error } = await supabase.rpc("reserve_event", {
      p_event_id: event.id,
      p_email: parsed.data.email,
      p_name: `${parsed.data.nombre} ${parsed.data.apellidos}`.trim(),
      p_phone: parsed.data.telefono || null,
      p_birth_date: parsed.data.fechaNacimiento || null,
      p_seats: parsed.data.cantidad,
      p_community_name:
        parsed.data.comunidad &&
        parsed.data.consentimientoComunidad &&
        parsed.data.comunidad !== "No pertenezco a ninguna" &&
        parsed.data.comunidad !== "Prefiero no responder"
          ? parsed.data.comunidad
          : null,
      p_consent: parsed.data.consentimientoComunidad ?? false,
      p_idempotency_key: idempotencyKey,
    });

    if (error) {
      const code = error.message;
      if (code.includes("SIN_PLAZAS")) {
        return { ok: false, error: "Lo sentimos, no quedan plazas disponibles" };
      }
      if (code.includes("RESERVAS_CERRADAS")) {
        return { ok: false, error: "Las reservas no están abiertas para este evento" };
      }
      return { ok: false, error: "Error al crear la reserva. Inténtalo de nuevo." };
    }

    if (typeof token === "string") {
      redirect(`/reserva/confirmacion?token=${encodeURIComponent(token)}`);
    }
    return { ok: false, error: "Error al crear la reserva. Inténtalo de nuevo." };
  }

  const result = reserve(event, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  redirect(`/reserva/confirmacion?token=${encodeURIComponent(result.reservation.token)}`);
}
