import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export default async function AdminEstadisticasPage() {
  await getSession();
  const service = getSupabaseService();

  let reservasPorEstado: Record<string, number> = {};
  let porEvento: { name: string; reserved: number; capacity: number }[] = [];
  let ingresosCents = 0;
  let pagosRegistrados = 0;
  let entradasTotales = 0;
  let dbConnected = false;

  if (service) {
    const [res, evs, pay] = await Promise.all([
      service.from("reservations").select("state,seats"),
      service.from("events").select("name,reserved,capacity").order("date"),
      service.from("payments").select("amount_cents,state").eq("state", "pagado"),
    ]);
    if (!res.error && res.data) {
      dbConnected = true;
      const rows = res.data as unknown as Array<{ state: string; seats: number }>;
      entradasTotales = rows.reduce((s, r) => s + Number(r.seats), 0);
      reservasPorEstado = rows.reduce(
        (acc, r) => ({ ...acc, [r.state]: (acc[r.state] ?? 0) + 1 }),
        {} as Record<string, number>,
      );
    }
    if (!evs.error && evs.data) {
      porEvento = evs.data.map((e) => ({
        name: String(e.name),
        reserved: Number(e.reserved),
        capacity: Number(e.capacity),
      }));
    }
    if (!pay.error && pay.data) {
      const rows = pay.data as unknown as Array<{ amount_cents: number }>;
      ingresosCents = rows.reduce((s, p) => s + Number(p.amount_cents), 0);
      pagosRegistrados = rows.length;
    }
  }

  if (!dbConnected) {
    return (
      <div>
        <h1 className="font-outfit text-3xl font-bold text-cream">Estadísticas</h1>
        <p className="mt-4 max-w-xl rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ Sin conexión a la base de datos no hay estadísticas reales que mostrar. Revisa
          SUPABASE_SERVICE_ROLE_KEY en Vercel.
        </p>
      </div>
    );
  }

  const maxEvento = Math.max(1, ...porEvento.map((e) => e.capacity));
  const estados = Object.entries(reservasPorEstado);

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Estadísticas</h1>
      <p className="mt-1 text-sm text-cream/60">Datos reales de la base de datos</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <p className="font-outfit text-3xl font-extrabold text-cream">{entradasTotales}</p>
          <p className="text-sm text-cream/60">Entradas reservadas</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <p className="font-outfit text-3xl font-extrabold text-gold">
            {(ingresosCents / 100).toFixed(2).replace(".", ",")} €
          </p>
          <p className="text-sm text-cream/60">Ingresos registrados ({pagosRegistrados} pagos)</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <p className="font-outfit text-3xl font-extrabold text-cream">{reservasPorEstado["pendiente_pago"] ?? 0}</p>
          <p className="text-sm text-cream/60">Pendientes de pago en taquilla</p>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">Reservas por estado</h2>
        {estados.length === 0 ? (
          <p className="mt-3 text-sm text-cream/50">Sin datos todavía.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-3">
            {estados.map(([estado, count]) => (
              <li key={estado} className="rounded-full border border-white/15 px-4 py-2 text-sm text-cream/80">
                <span className="font-bold text-gold">{count}</span> {estado.replace("_", " ")}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">Ocupación por evento</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {porEvento.map((e) => {
            const pct = Math.round((e.reserved / e.capacity) * 100);
            return (
              <li key={e.name}>
                <div className="flex justify-between gap-4 text-sm">
                  <span className="truncate text-cream/85">{e.name}</span>
                  <span className="shrink-0 font-outfit font-bold text-gold">
                    {e.reserved}/{e.capacity} · {pct}%
                  </span>
                </div>
                <div
                  className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
                  role="img"
                  aria-label={`${e.name}: ${pct}% ocupado`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet to-gold"
                    style={{ width: `${Math.round((e.reserved / maxEvento) * 100)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
