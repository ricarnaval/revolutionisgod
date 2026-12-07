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

  const personas = parsed.data.personas.map((p) => ({
    email: p.email,
    name: `${p.nombre} ${p.apellidos}`.trim(),
    phone: p.telefono,
    birth_date: p.fechaNacimiento || null,
  }));

  const supabase = getSupabaseAnon();
  if (supabase && !event.id.startsWith("mock-")) {
    const idempotencyKey = createHash("sha256")
      .update(randomUUID())
      .digest("base64url");

    const { data: result, error } = await supabase.rpc("reserve_event_group", {
      p_event_id: event.id,
      p_personas: personas,
      p_community_name:
        parsed.data.comunidad &&
        parsed.data.consentimientoComunidad &&
        parsed.data.comunidad !== "No pertenezco a ninguna" &&
        parsed.data.comunidad !== "Prefiero no responder"
          ? parsed.data.comunidad
          : null,
      p_consent: parsed.data.consentimientoComunidad ?? false,
      p_idempotency_key: idempotencyKey,
      p_email_consent: parsed.data.contactoEmail === "si",
    });

    if (error) {
      const code = error.message;
      if (code.includes("SIN_PLAZAS")) {
        return { ok: false, error: "Lo sentimos, no quedan plazas suficientes para el grupo" };
      }
      if (code.includes("RESERVAS_CERRADAS")) {
        return { ok: false, error: "Las reservas no están abiertas para este evento" };
      }
      if (code.includes("CANTIDAD_INVALIDA")) {
        return { ok: false, error: "Número de entradas no válido" };
      }
      return { ok: false, error: "Error al crear la reserva. Inténtalo de nuevo." };
    }

    const tokens = (result as { tokens?: string[] })?.tokens;
    if (Array.isArray(tokens) && tokens.length > 0) {
      const { sendReservationEmail } = await import("@/lib/services");
      await sendReservationEmail(
        personas[0].email,
        event.name,
        event.date,
        `${event.location}, ${event.city}`,
        tokens.map((t, i) => ({ token: t, name: personas[i]?.name ?? personas[0].name })),
        event.priceCents > 0,
      );
      redirect(`/reserva/confirmacion?tokens=${tokens.map(encodeURIComponent).join(",")}`);
    }
    return { ok: false, error: "Error al crear la reserva. Inténtalo de nuevo." };
  }

  const result = reserve(event, {
    email: personas[0].email,
    name: personas[0].name,
    phone: personas[0].phone,
    cantidad: personas.length,
  });
  if (!result.ok) return { ok: false, error: result.error };

  redirect(`/reserva/confirmacion?tokens=${encodeURIComponent(result.reservation.token)}`);
}
