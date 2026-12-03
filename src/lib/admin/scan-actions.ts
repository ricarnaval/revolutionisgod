"use server";

import { getSession } from "@/lib/auth/actions";
import { mockEvents } from "@/lib/data/mock-events";
import { getEventBySlug } from "@/lib/events";
import { checkIn } from "@/lib/reservations/store";
import { getSupabaseService } from "@/lib/supabase/server";

export type ScanResult = {
  ok: boolean;
  status?: "valid" | "used" | "invalid";
  message?: string;
  attendeeName?: string;
  eventName?: string;
  time?: string;
  error?: string;
};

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
