import Link from "next/link";
import { Plus, Pencil, Copy, CalendarDays, MapPin, Users } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents, type MockEvent } from "@/lib/data/mock-events";
import { availability, formatPrice } from "@/lib/data/mock-events";

const STATUS_LABELS: Record<string, string> = {
  borrador: "Borrador",
  publicado: "Publicado",
  reservas_abiertas: "Reservas abiertas",
  reservas_cerradas: "Reservas cerradas",
  cancelado: "Cancelado",
  finalizado: "Finalizado",
  archivado: "Archivado",
};

async function listAdminEvents(): Promise<{ events: (MockEvent & { id: string })[]; db: boolean }> {
  const service = getSupabaseService();
  if (service) {
    const { data, error } = await service.from("events").select("*").order("date");
    if (!error && data) {
      return {
        db: true,
        events: data.map((d) => ({
          id: String(d.id),
          slug: String(d.slug),
          name: String(d.name),
          category: String(d.category) as MockEvent["category"],
          description: String(d.description ?? ""),
          date: String(d.date).slice(0, 10),
          endDate: d.end_date ? String(d.end_date).slice(0, 10) : undefined,
          time: String(d.time).slice(0, 5),
          endTime: d.end_time ? String(d.end_time).slice(0, 5) : undefined,
          location: String(d.location),
          city: String(d.city),
          priceCents: Number(d.price_cents ?? 0),
          capacity: Number(d.capacity),
          reserved: Number(d.reserved ?? 0),
          status: String(d.status) as MockEvent["status"],
          featured: Boolean(d.featured),
          image: String(d.image ?? "/images/event-juegos.svg"),
        })),
      };
    }
  }
  return { db: false, events: mockEvents.map((e, i) => ({ ...e, id: `mock-${i}` })) };
}

export default async function AdminEventosPage() {
  await getSession();
  const { events, db } = await listAdminEvents();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-outfit text-3xl font-bold text-cream">Eventos</h1>
          <p className="mt-1 text-sm text-cream/60">Gestiona los eventos de la comunidad</p>
        </div>
        <Link
          href="/admin/eventos/nuevo"
          className="font-outfit inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-night gold-glow"
        >
          <Plus size={16} aria-hidden /> Nuevo evento
        </Link>
      </div>

      {!db && (
        <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ Sin conexión a la base de datos: se muestran datos provisionales.
        </p>
      )}

      <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-navy/40">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-cream/50">
              <th className="px-5 py-4 font-semibold">Evento</th>
              <th className="px-5 py-4 font-semibold">Fecha</th>
              <th className="px-5 py-4 font-semibold">Ocupación</th>
              <th className="px-5 py-4 font-semibold">Precio</th>
              <th className="px-5 py-4 font-semibold">Estado</th>
              <th className="px-5 py-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.slug} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                <td className="px-5 py-4">
                  <p className="font-semibold text-cream">{e.name}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-cream/50">
                    <MapPin size={12} aria-hidden /> {e.city} · {e.category}
                  </p>
                </td>
                <td className="px-5 py-4 text-cream/75">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} aria-hidden />
                    {new Date(`${e.date}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1.5 text-cream/75">
                    <Users size={14} aria-hidden /> {e.reserved}/{e.capacity}
                  </span>
                  <p className="text-xs text-cream/40">{availability(e)}</p>
                </td>
                <td className="px-5 py-4 text-cream/75">{formatPrice(e.priceCents)}</td>
                <td className="px-5 py-4">
                  <span
                    className={`font-outfit rounded-full border px-3 py-1 text-[11px] font-semibold ${
                      e.status === "reservas_abiertas"
                        ? "border-green-400/50 text-green-300"
                        : e.status === "borrador"
                          ? "border-white/20 text-cream/60"
                          : "border-gold/50 text-gold"
                    }`}
                  >
                    {STATUS_LABELS[e.status]}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex gap-2">
                    <Link
                      href={`/admin/eventos/${e.slug}`}
                      aria-label={`Editar ${e.name}`}
                      className="rounded-lg border border-white/15 p-2 text-cream/70 hover:border-gold hover:text-gold"
                    >
                      <Pencil size={15} aria-hidden />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Duplicar ${e.name}`}
                      className="rounded-lg border border-white/15 p-2 text-cream/70 hover:border-gold hover:text-gold"
                    >
                      <Copy size={15} aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
