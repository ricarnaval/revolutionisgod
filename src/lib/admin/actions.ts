"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/actions";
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

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para crear eventos" };
  }

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 3) return { ok: false, error: "El nombre es demasiado corto" };

  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugify(slugInput || name);
  if (mockEvents.some((e) => e.slug === slug)) {
    return { ok: false, error: "Ya existe un evento con ese slug" };
  }

  const capacity = Number(formData.get("capacity"));
  if (!Number.isInteger(capacity) || capacity < 1) {
    return { ok: false, error: "El aforo debe ser un número mayor que 0" };
  }

  const endTime = String(formData.get("endTime") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  if (date && endTime && endTime < "24:00") {
    const endDate = new Date(`${date}T12:00:00`);
    endDate.setDate(endDate.getDate() + 1);
    mockEvents.unshift({
      slug,
      name,
      category: (String(formData.get("category")) as EventCategory) ?? "Encuentros",
      description: String(formData.get("description") ?? ""),
      date,
      endDate: endDate.toISOString().slice(0, 10),
      time: String(formData.get("time") ?? "19:00"),
      endTime,
      location: String(formData.get("location") ?? ""),
      city: String(formData.get("city") ?? ""),
      priceCents: Math.round(Number(formData.get("priceEuros") ?? 0) * 100),
      capacity,
      reserved: 0,
      status: (String(formData.get("status")) as EventStatus) ?? "borrador",
      featured: false,
      image: "/images/event-juegos.svg",
    });
  } else {
    mockEvents.unshift({
      slug,
      name,
      category: (String(formData.get("category")) as EventCategory) ?? "Encuentros",
      description: String(formData.get("description") ?? ""),
      date,
      time: String(formData.get("time") ?? "19:00"),
      location: String(formData.get("location") ?? ""),
      city: String(formData.get("city") ?? ""),
      priceCents: Math.round(Number(formData.get("priceEuros") ?? 0) * 100),
      capacity,
      reserved: 0,
      status: (String(formData.get("status")) as EventStatus) ?? "borrador",
      featured: false,
      image: "/images/event-juegos.svg",
    });
  }

  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/");
  redirect("/admin/eventos");
}

export async function updateEventStatus(slug: string, status: EventStatus): Promise<ActionResult> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No tienes permisos para modificar eventos" };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Estado no permitido" };
  }
  const event = mockEvents.find((e) => e.slug === slug);
  if (!event) return { ok: false, error: "Evento no encontrado" };
  if (status !== "cancelado" && event.reserved > event.capacity) {
    return { ok: false, error: "Hay más reservas confirmadas que aforo. Resuelve el conflicto primero." };
  }
  event.status = status;
  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/");
  return { ok: true };
}
