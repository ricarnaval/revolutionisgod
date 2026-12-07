"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService, isSupabaseConfigured } from "@/lib/supabase/server";
import { mockEvents, type EventCategory, type EventStatus } from "@/lib/data/mock-events";

export type ActionResult = { ok: false; error: string } | { ok: true };

const VALID_STATUSES: EventStatus[] = [
  "borrador",
  "publicado",
  "reservas_abiertas",
  "reservas_cerradas",
  "cancelado",
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function eventValues(fd: FormData) {
  const date = String(fd.get("date") ?? "");
  const endTime = String(fd.get("endTime") ?? "").trim();
  const endDate = endTime && endTime < "24:00" && date
    ? (() => {
        const d = new Date(`${date}T12:00:00`);
        d.setDate(d.getDate() + 1);
        return d.toISOString().slice(0, 10);
      })()
    : null;
  return {
    slug: slugify(String(fd.get("slug") ?? "").trim() || String(fd.get("name") ?? "")),
    name: String(fd.get("name") ?? "").trim(),
    category: String(fd.get("category") ?? "Encuentros"),
    description: String(fd.get("description") ?? ""),
    date,
    end_date: endDate,
    time: String(fd.get("time") ?? "19:00"),
    end_time: endTime || null,
    location: String(fd.get("location") ?? ""),
    city: String(fd.get("city") ?? ""),
    price_cents: Math.round(Number(fd.get("priceEuros") ?? 0) * 100),
    capacity: Number(fd.get("capacity") ?? 0),
    status: String(fd.get("status") ?? "borrador"),
  };
}

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para crear eventos" };
  }

  const values = eventValues(formData);
  if (values.name.length < 3) return { ok: false, error: "El nombre es demasiado corto" };
  if (!Number.isInteger(values.capacity) || values.capacity < 1) {
    return { ok: false, error: "El aforo debe ser un número mayor que 0" };
  }

  const service = getSupabaseService();
  if (service) {
    const { error } = await service.from("events").insert({ ...values, image: "/images/event-juegos.svg" });
    if (error) {
      if (error.message.includes("duplicate key")) {
        return { ok: false, error: "Ya existe un evento con ese slug" };
      }
      return { ok: false, error: `Error al crear en la base de datos: ${error.message}` };
    }
    revalidatePath("/admin/eventos");
    revalidatePath("/eventos");
    revalidatePath("/");
    redirect("/admin/eventos");
  }

  if (mockEvents.some((e) => e.slug === values.slug)) {
    return { ok: false, error: "Ya existe un evento con ese slug" };
  }
  mockEvents.unshift({
    slug: values.slug,
    name: values.name,
    category: values.category as EventCategory,
    description: values.description,
    date: values.date,
    endDate: values.end_date ?? undefined,
    time: values.time,
    endTime: values.end_time ?? undefined,
    location: values.location,
    city: values.city,
    priceCents: values.price_cents,
    capacity: values.capacity,
    reserved: 0,
    status: values.status as EventStatus,
    featured: false,
    image: "/images/event-juegos.svg",
  });
  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/");
  redirect("/admin/eventos");
}

export async function updateEvent(eventId: string, formData: FormData): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para editar eventos" };
  }

  const values = eventValues(formData);
  if (values.name.length < 3) return { ok: false, error: "El nombre es demasiado corto" };
  if (!Number.isInteger(values.capacity) || values.capacity < 1) {
    return { ok: false, error: "El aforo debe ser un número mayor que 0" };
  }
  if (values.status !== "cancelado") {
    const service = getSupabaseService();
    if (service && isSupabaseConfigured()) {
      const { data } = await service.from("events").select("reserved").eq("id", eventId).maybeSingle();
      if (data && Number(data.reserved) > values.capacity) {
        return {
          ok: false,
          error: `Hay ${data.reserved} reservas confirmadas y el aforo indicado es menor. Resuelve el conflicto primero.`,
        };
      }
    }
  }

  const service = getSupabaseService();
  if (service && !eventId.startsWith("mock-")) {
    const { error } = await service.from("events").update(values).eq("id", eventId);
    if (error) return { ok: false, error: `Error al guardar: ${error.message}` };
    revalidatePath("/admin/eventos");
    revalidatePath("/eventos");
    revalidatePath("/");
    revalidatePath(`/eventos/${values.slug}`);
    redirect("/admin/eventos");
  }

  const mock = mockEvents.find((e) => e.slug === eventId);
  if (mock) {
    Object.assign(mock, {
      name: values.name,
      category: values.category as EventCategory,
      description: values.description,
      date: values.date,
      time: values.time,
      location: values.location,
      city: values.city,
      priceCents: values.price_cents,
      capacity: values.capacity,
      status: values.status as EventStatus,
    });
    revalidatePath("/admin/eventos");
    revalidatePath("/eventos");
    revalidatePath("/");
    redirect("/admin/eventos");
  }
  return { ok: false, error: "Evento no encontrado" };
}

export async function updateEventStatus(slug: string, status: EventStatus): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para modificar eventos" };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Estado no permitido" };
  }

  const service = getSupabaseService();
  if (service && !slug.startsWith("mock-")) {
    const { error } = await service.from("events").update({ status }).eq("slug", slug);
    if (error) return { ok: false, error: `Error al actualizar: ${error.message}` };
    revalidatePath("/admin/eventos");
    revalidatePath("/eventos");
    revalidatePath("/");
    return { ok: true };
  }

  const mock = mockEvents.find((e) => e.slug === slug);
  if (!mock) return { ok: false, error: "Evento no encontrado" };
  if (status !== "cancelado" && mock.reserved > mock.capacity) {
    return { ok: false, error: "Hay más reservas confirmadas que aforo. Resuelve el conflicto primero." };
  }
  mock.status = status;
  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/");
  return { ok: true };
}

export async function confirmPayment(reservationId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para registrar pagos" };
  }

  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("reservations")
    .update({ state: "confirmada" })
    .eq("id", reservationId)
    .eq("state", "pendiente_pago")
    .select("id,seats,events(price_cents)")
    .maybeSingle();
  if (error || !data) return { ok: false, error: "No se pudo confirmar el pago" };

  const priceCents = Number((data as { events?: { price_cents?: number } }).events?.price_cents ?? 0);
  await service.from("payments").insert({
    reservation_id: reservationId,
    amount_cents: priceCents * data.seats,
    state: "pagado",
    method: "presencial",
  });

  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
  return { ok: true };
}

export async function resendEntry(reservationId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para reenviar entradas" };
  }

  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("reservations")
    .select("state, attendees(name,email), events(name,date,location,city,price_cents), tickets(token)")
    .eq("id", reservationId)
    .maybeSingle();
  if (error || !data) return { ok: false, error: "Reserva no encontrada" };

  const row = data as unknown as {
    state: string;
    attendees: { name: string; email: string } | null;
    events: { name: string; date: string; location: string; city: string; price_cents: number } | null;
    tickets: { token: string }[] | null;
  };
  if (!row.attendees || !row.events) return { ok: false, error: "Reserva incompleta" };
  if (row.state === "cancelada") return { ok: false, error: "La reserva está cancelada: no se puede reenviar" };

  const tokens = (row.tickets ?? []).map((t) => t.token);
  if (tokens.length === 0) return { ok: false, error: "La reserva no tiene entradas" };

  const { sendReservationEmail } = await import("@/lib/services");
  const sent = await sendReservationEmail(
    row.attendees.email,
    row.events.name,
    row.events.date,
    `${row.events.location}, ${row.events.city}`,
    tokens.map((t) => ({ token: t, name: row.attendees!.name })),
    Number(row.events.price_cents) > 0,
  );
  if (!sent) {
    return { ok: false, error: "No se pudo enviar el correo (revisa RESEND_API_KEY y los logs)" };
  }

  revalidatePath("/admin/reservas");
  return { ok: true };
}

export async function cancelReservation(
  reservationId: string,
  notifyByEmail: boolean,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para cancelar reservas" };
  }

  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("reservations")
    .select("id, state, seats, attendees(name,email), events(name,date)")
    .eq("id", reservationId)
    .maybeSingle();
  if (error || !data) return { ok: false, error: "Reserva no encontrada" };

  const row = data as unknown as {
    id: string;
    state: string;
    seats: number;
    attendees: { name: string; email: string } | null;
    events: { name: string; date: string } | null;
  };
  if (row.state === "cancelada") {
    return { ok: false, error: "La reserva ya estaba cancelada" };
  }

  const { error: updateError } = await service
    .from("reservations")
    .update({ state: "cancelada" })
    .eq("id", reservationId);
  if (updateError) return { ok: false, error: "No se pudo cancelar la reserva" };

  // Libera el aforo ocupado por la reserva cancelada
  const { data: eventData } = await service
    .from("reservations")
    .select("event_id")
    .eq("id", reservationId)
    .maybeSingle();
  if (eventData) {
    const { data: ev } = await service
      .from("events")
      .select("id, reserved")
      .eq("id", (eventData as { event_id: string }).event_id)
      .maybeSingle();
    if (ev) {
      await service
        .from("events")
        .update({ reserved: Math.max(0, Number((ev as { reserved: number }).reserved) - row.seats) })
        .eq("id", (ev as { id: string }).id);
    }
  }

  if (notifyByEmail && row.attendees && row.events) {
    const { sendCancellationEmail } = await import("@/lib/services");
    await sendCancellationEmail(
      row.attendees.email,
      row.attendees.name,
      row.events.name,
      row.events.date,
    );
  }

  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
  revalidatePath("/eventos");
  return { ok: true };
}
