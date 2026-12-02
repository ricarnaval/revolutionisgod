
export const instant = false;
import Link from "next/link";
import { CalendarDays, Ticket, Users, Percent, TrendingUp } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { mockEvents } from "@/lib/data/mock-events";
import { listReservations } from "@/lib/reservations/store";

export default async function AdminDashboard() {
  await getSession();
  const reservations = listReservations();
  const upcoming = mockEvents
    .filter((e) => new Date(e.date) >= new Date("2026-12-01") && e.status !== "borrador" && e.status !== "archivado")
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalCapacity = mockEvents.reduce((s, e) => s + e.capacity, 0);
  const totalReserved = mockEvents.reduce((s, e) => s + e.reserved, 0);
  const occupancy = totalCapacity ? Math.round((totalReserved / totalCapacity) * 100) : 0;

  const stats = [
    { label: "Reservas", value: reservations.length, icon: Ticket },
    { label: "Entradas reservadas", value: totalReserved, icon: Users },
    { label: "Eventos activos", value: upcoming.length, icon: CalendarDays },
    { label: "OcupaciÃ³n", value: `${occupancy}%`, icon: Percent },
  ];

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Dashboard</h1>
      <p className="mt-1 text-sm text-cream/60">Resumen general de la plataforma</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-navy/40 p-5">
            <Icon size={22} className="text-gold" aria-hidden />
            <p className="font-outfit mt-3 text-3xl font-extrabold text-cream">{value}</p>
            <p className="text-sm text-cream/60">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <h2 className="font-outfit text-lg font-bold text-cream">PrÃ³ximos eventos</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {upcoming.map((e) => (
              <li key={e.slug} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-4 py-3">
                <div className="min-w-0">
                  <Link href={`/admin/eventos`} className="truncate text-sm font-semibold text-cream hover:text-gold">
                    {e.name}
                  </Link>
                  <p className="text-xs text-cream/50">
                    {new Date(`${e.date}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" })} Â·{" "}
                    {e.city}
                  </p>
                </div>
                <span className="font-outfit shrink-0 text-sm font-bold text-gold">
                  {e.reserved}/{e.capacity}
                </span>
              </li>
            ))}
            {upcoming.length === 0 && <li className="text-sm text-cream/50">No hay eventos activos.</li>}
          </ul>
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <h2 className="font-outfit text-lg font-bold text-cream">Ãšltimas reservas</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {reservations.slice(-5).reverse().map((r) => (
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
            {reservations.length === 0 && (
              <li className="text-sm text-cream/50">AÃºn no hay reservas registradas.</li>
            )}
          </ul>
        </section>
      </div>

      <p className="mt-6 inline-flex items-center gap-2 text-xs text-cream/40">
        <TrendingUp size={14} aria-hidden />
        Las estadÃ­sticas se calcularÃ¡n con datos reales al conectar la base de datos.
      </p>
    </div>
  );
}

