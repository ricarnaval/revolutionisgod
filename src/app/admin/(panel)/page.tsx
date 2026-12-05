import Link from "next/link";
import { CalendarDays, Ticket, Users, Percent, TrendingUp } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents } from "@/lib/data/mock-events";

export default async function AdminDashboard() {
  await getSession();

  const service = getSupabaseService();
  let stats = { reservas: 0, entradas: 0, ocupacion: 0, activos: 0 };
  let proximos: { name: string; date: string; city: string; reserved: number; capacity: number; slug: string }[] = [];
  let ultimas: { id: string; attendeeName: string; eventName: string; state: string }[] = [];
  let dbConnected = false;

  if (service) {
    const [res, evs, ult] = await Promise.all([
      service.from("reservations").select("id,state,seats,attendees(name),events(name)"),
      service.from("events").select("slug,name,date,city,reserved,capacity,status").neq("status", "borrador").neq("status", "archivado").order("date"),
      service.from("reservations").select("id,state,seats,attendees(name),events(name)").order("created_at", { ascending: false }).limit(5),
    ]);
    if (!res.error && res.data) {
      dbConnected = true;
      const rows = res.data as unknown as Array<{
        id: string;
        state: string;
        seats: number;
        attendees: { name: string } | null;
        events: { name: string } | null;
      }>;
      stats.reservas = rows.length;
      stats.entradas = rows.reduce((s, r) => s + Number(r.seats), 0);
      ultimas = rows.map((r) => ({
        id: r.id,
        attendeeName: r.attendees?.name ?? "",
        eventName: r.events?.name ?? "",
        state: r.state,
      }));
    }
    if (!evs.error && evs.data) {
      const future = evs.data.filter((e) => e.date >= new Date().toISOString().slice(0, 10));
      stats.activos = future.length;
      const totalCap = evs.data.reduce((s, e) => s + e.capacity, 0);
      const totalRes = evs.data.reduce((s, e) => s + e.reserved, 0);
      stats.ocupacion = totalCap ? Math.round((totalRes / totalCap) * 100) : 0;
      proximos = future.slice(0, 5).map((e) => ({ ...e }));
    }
    if (!ult.error && ult.data) {
      const rows = ult.data as unknown as Array<{
        id: string;
        state: string;
        attendees: { name: string } | null;
        events: { name: string } | null;
      }>;
      ultimas = rows.map((r) => ({
        id: r.id,
        attendeeName: r.attendees?.name ?? "",
        eventName: r.events?.name ?? "",
        state: r.state,
      }));
    }
  }

  if (!dbConnected) {
    const totalCapacity = mockEvents.reduce((s, e) => s + e.capacity, 0);
    const totalReserved = mockEvents.reduce((s, e) => s + e.reserved, 0);
    stats = {
      reservas: 0,
      entradas: totalReserved,
      ocupacion: totalCapacity ? Math.round((totalReserved / totalCapacity) * 100) : 0,
      activos: mockEvents.filter((e) => e.date >= "2026-12-01" && e.status !== "borrador").length,
    };
    proximos = mockEvents
      .filter((e) => e.date >= "2026-12-01" && e.status !== "borrador" && e.status !== "archivado")
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5)
      .map((e) => ({ name: e.name, date: e.date, city: e.city, reserved: e.reserved, capacity: e.capacity, slug: e.slug }));
  }

  const cards = [
    { label: "Reservas", value: stats.reservas, icon: Ticket },
    { label: "Entradas reservadas", value: stats.entradas, icon: Users },
    { label: "Eventos activos", value: stats.activos, icon: CalendarDays },
    { label: "Ocupación", value: `${stats.ocupacion}%`, icon: Percent },
  ];

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Dashboard</h1>
      <p className="mt-1 text-sm text-cream/60">Resumen general de la plataforma</p>

      {!dbConnected && (
        <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ Sin conexión a la base de datos: se muestran datos provisionales. Revisa
          <code className="mx-1">SUPABASE_SERVICE_ROLE_KEY</code> en Vercel.
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-navy/40 p-5">
            <Icon size={22} className="text-gold" aria-hidden />
            <p className="font-outfit mt-3 text-3xl font-extrabold text-cream">{value}</p>
            <p className="text-sm text-cream/60">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <h2 className="font-outfit text-lg font-bold text-cream">Próximos eventos</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {proximos.map((e) => (
              <li key={e.slug} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-4 py-3">
                <div className="min-w-0">
                  <Link href="/admin/eventos" className="truncate text-sm font-semibold text-cream hover:text-gold">
                    {e.name}
                  </Link>
                  <p className="text-xs text-cream/50">
                    {new Date(`${e.date}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" })} · {e.city}
                  </p>
                </div>
                <span className="font-outfit shrink-0 text-sm font-bold text-gold">
                  {e.reserved}/{e.capacity}
                </span>
              </li>
            ))}
            {proximos.length === 0 && <li className="text-sm text-cream/50">No hay eventos activos.</li>}
          </ul>
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <h2 className="font-outfit text-lg font-bold text-cream">Últimas reservas</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {ultimas.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-cream">{r.attendeeName}</p>
                  <p className="truncate text-xs text-cream/50">{r.eventName}</p>
                </div>
                <span className="font-outfit shrink-0 rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold text-cream/70">
                  {r.state}
                </span>
              </li>
            ))}
            {ultimas.length === 0 && (
              <li className="text-sm text-cream/50">Aún no hay reservas registradas.</li>
            )}
          </ul>
        </section>
      </div>

      <p className="mt-6 inline-flex items-center gap-2 text-xs text-cream/40">
        <TrendingUp size={14} aria-hidden />
        Estadísticas por comunidades e ingresos detallados llegarán con el módulo de comunidades.
      </p>
    </div>
  );
}
