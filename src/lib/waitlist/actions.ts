"use server";

import { addToWaitlist } from "@/lib/services";
import { getEventBySlug } from "@/lib/events";

export type WaitlistResult = { ok: false; error: string } | { ok: true; message: string };

export async function joinWaitlist(eventSlug: string, email: string): Promise<WaitlistResult> {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
    return { ok: false, error: "Introduce un correo válido" };
  }
  const event = await getEventBySlug(eventSlug);
  if (!event) return { ok: false, error: "Evento no disponible" };
  if (!event.id || event.id.startsWith("mock-")) {
    return { ok: false, error: "La lista de espera requiere la base de datos conectada" };
  }
  const ok = await addToWaitlist(event.id, email.trim());
  if (!ok) return { ok: false, error: "No se pudo apuntar a la lista de espera. Inténtalo más tarde." };
  return { ok: true, message: "¡Apuntado! Te avisaremos si quedan plazas." };
}
