"use server";

import { getSession } from "@/lib/auth/actions";
import { mockEvents } from "@/lib/data/mock-events";
import { getEventBySlug } from "@/lib/events";
import { checkIn } from "@/lib/reservations/store";
import { getSupabaseService } from "@/lib/supabase/server";

export type ScanResult = {
  ok: boolean;
  status?: "valid" | "used" | "invalid" | "pendiente_pago";
  message?: string;
  attendeeName?: string;
  eventName?: string;
  time?: string;
  error?: string;
};

export async function confirmPaymentAtDoor(token: string): Promise<ScanResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sesión no válida. Vuelve a iniciar sesión." };

  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("tickets")
    .select("token, reservations(id, state, seats, attendees(email), events(id, name, date, price_cents))")
    .eq("token", token)
    .maybeSingle();
  if (error || !data) return { ok: false, error: "Entrada no encontrada" };

  const row = data as unknown as {
    token: string;
    reservations: {
      id: string;
      state: string;
      seats: number;
      attendees: { email: string } | null;
      events: { id: string; name: string; date: string; price_cents: number } | null;
    } | null;
  };
  const res = row.reservations;
  if (!res || !res.events) return { ok: false, error: "Reserva incompleta" };
  if (res.state !== "pendiente_pago") {
    return { ok: false, error: "Esta reserva no está pendiente de pago" };
  }

  const amount = Number(res.events.price_cents) * Number(res.seats);

  const { error: payError } = await service.from("payments").insert({
    reservation_id: res.id,
    amount_cents: amount,
    state: "pagado",
    method: "presencial",
  });
  if (payError) return { ok: false, error: "No se pudo registrar el pago" };

  const { error: stateError } = await service
    .from("reservations")
    .update({ state: "confirmada" })
    .eq("id", res.id);
  if (stateError) return { ok: false, error: "Pago registrado pero no se pudo confirmar la reserva" };

  // Email de confirmación de pago
  const { sendPaymentConfirmedEmail } = await import("@/lib/services");
  await sendPaymentConfirmedEmail(
    res.attendees?.email ?? "",
    res.events.name,
    res.events.date,
    amount,
  );

  // Acceso automático tras el cobro
  const check = await service.rpc("check_in_ticket", { p_token: token, p_event_id: res.events.id });
  const checkData = check.data as ScanResult | null;
  const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

  if (checkData?.status === "valid") {
    return {
      ok: true,
      status: "valid",
      message: "Pago confirmado. Acceso autorizado",
      attendeeName: checkData.attendeeName,
      time,
    };
  }
  return {
    ok: true,
    status: "valid",
    message: "Pago confirmado. La entrada ya estaba validada.",
    time,
  };
}

export async function scanTicket(eventSlug: string, rawCode: string): Promise<ScanResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sesión no válida. Vuelve a iniciar sesión." };
  if (session.role === "GESTOR") {
    return { ok: false, error: "Tu rol no permite validar entradas" };
  }

  const token = rawCode.trim();
  if (token.length < 10 || token.length > 200 || !/^[A-Za-z0-9_+-]+$/.test(token)) {
    return { ok: false, error: "Código no válido" };
  }

  const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

  const service = getSupabaseService();
  if (service) {
    const event = await getEventBySlug(eventSlug);
    if (!event || event.id.startsWith("mock-")) {
      return { ok: false, error: "Evento no válido" };
    }
    const { data, error } = await service.rpc("check_in_ticket", {
      p_token: token,
      p_event_id: event.id,
    });
    if (error) {
      return { ok: false, error: "Error al validar la entrada. Comprueba la conexión." };
    }
    return { ok: true, ...data, time };
  }

  const event = mockEvents.find((e) => e.slug === eventSlug);
  if (!event) return { ok: false, error: "Evento no válido" };

  try {
    const result = checkIn(eventSlug, token);
    return { ok: true, ...result };
  } catch {
    return { ok: false, error: "Error al validar la entrada. Comprueba la conexión." };
  }
}
