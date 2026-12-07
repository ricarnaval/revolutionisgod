import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents } from "@/lib/data/mock-events";

function madridHour(iso: string): string {
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  });
}

function madridDayLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Madrid",
  });
}

function madridWeekday(iso: string): number {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Mon"
    ? 1
    : new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Tue"
      ? 2
      : new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Wed"
        ? 3
        : new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Thu"
          ? 4
          : new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Fri"
            ? 5
            : new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid", weekday: "short" }) === "Sat"
              ? 6
              : 0;
}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function AdminAsistentesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; evento?: string }>;
}) {
  const session = await getSession();
  const { q, evento } = await searchParams;
  const service = getSupabaseService();
  const isSuper = session?.role === "SUPERADMIN";

  type Row = {
    name: string;
    email: string;
    phone: string | null;
    birthDate: string | null;
    emailConsent: boolean | null;
    events: string;
    eventSlug: string;
    state: string;
    createdAt: string;
  };

  let rows: Row[] = [];
  let dbConnected = false;

  if (service) {
    let query = service
      .from("reservations")
      .select("created_at, state, attendees(name,email,phone,birth_date,email_consent), events(name,slug)")
      .order("created_at", { ascending: false });
    if (evento) query = query.eq("events.slug", evento);
    const { data, error } = await query;
    if (!error && data) {
      dbConnected = true;
      rows = (data as unknown as Array<{
        created_at: string;
        state: string;
        attendees: { name: string; email: string; phone: string | null; birth_date: string | null; email_consent: boolean | null } | null;
        events: { name: string; slug: string } | null;
      }>)
        .filter((r) => r.attendees && r.events)
        .map((r) => ({
          name: r.attendees!.name,
          email: r.attendees!.email,
          phone: r.attendees!.phone,
          birthDate: r.attendees!.birth_date,
          emailConsent: r.attendees!.email_consent,
          events: r.events!.name,
          eventSlug: r.events!.slug,
          state: r.state,
          createdAt: r.created_at,
        }))
        .filter((r) =>
          !q ? true : `${r.name} ${r.email}`.toLowerCase().includes((q ?? "").toLowerCase()),
        );
    }
  }

  // Análisis de franjas horarias y días (reservas activas)
  const activas = rows.filter((r) => r.state === "confirmada" || r.state === "pendiente_pago");
  const porHora = new Map<string, number>();
  const porDia = new Map<number, number>();
  for (const r of activas) {
    const h = madridHour(r.createdAt).slice(0, 2) + "h";
    porHora.set(h, (porHora.get(h) ?? 0) + 1);
    porDia.set(madridWeekday(r.createdAt), (porDia.get(madridWeekday(r.createdAt)) ?? 0) + 1);
  }
  const maxHora = Math.max(1, ...porHora.values());
  const maxDia = Math.max(1, ...porDia.values());
  const horas = [...porHora.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const dias = DIAS.map((d, i) => ({ dia: d, count: porDia.get(i) ?? 0 }));

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Asistentes</h1>
      <p className="mt-1 text-sm text-cream/60">Personas registradas en los eventos (hora en España)</p>

      {!dbConnected && (
        <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ Sin conexión a la base de datos. Revisa SUPABASE_SERVICE_ROLE_KEY en Vercel.
        </p>
      )}

      {dbConnected && (
        <>
          <form className="mt-6 flex flex-wrap gap-3" role="search">
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nombre o correo"
              aria-label="Buscar asistentes"
              className="min-w-60 flex-1 rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
            />
            <select
              name="evento"
              defaultValue={evento ?? ""}
              aria-label="Filtrar por evento"
              className="rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
            >
              <option value="">Todos los eventos</option>
              {mockEvents.map((e) => (
                <option key={e.slug} value={e.slug}>{e.name}</option>
              ))}
            </select>
            <button type="submit" className="font-outfit rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-night">
              Filtrar
            </button>
          </form>

          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
              <h2 className="font-outfit text-lg font-bold text-cream">Afluencia por franja horaria</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {horas.map(([hora, count]) => (
                  <li key={hora} className="flex items-center gap-3 text-sm">
                    <span className="w-12 shrink-0 text-cream/70">{hora}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet to-gold"
                        style={{ width: `${Math.round((count / maxHora) * 100)}%` }}
                      />
                    </div>
                    <span className="w-6 shrink-0 text-right font-outfit font-bold text-gold">{count}</span>
                  </li>
                ))}
                {horas.length === 0 && <li className="text-sm text-cream/50">Sin datos todavía.</li>}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
              <h2 className="font-outfit text-lg font-bold text-cream">Afluencia por día de la semana</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {dias.map(({ dia, count }) => (
                  <li key={dia} className="flex items-center gap-3 text-sm">
                    <span className="w-24 shrink-0 text-cream/70">{dia}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet to-gold"
                        style={{ width: `${Math.round((count / maxDia) * 100)}%` }}
                      />
                    </div>
                    <span className="w-6 shrink-0 text-right font-outfit font-bold text-gold">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-navy/40">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-cream/50">
                  <th className="px-5 py-4 font-semibold">Asistente</th>
                  <th className="px-5 py-4 font-semibold">Contacto</th>
                  <th className="px-5 py-4 font-semibold">Evento</th>
                  <th className="px-5 py-4 font-semibold">Día · Hora</th>
                  <th className="px-5 py-4 font-semibold">Estado</th>
                  {isSuper && <th className="px-5 py-4 font-semibold">Nacimiento</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={`${r.email}-${i}`} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-cream">{r.name}</p>
                      <p className="text-xs text-cream/50">
                        {r.emailConsent === false ? "No desea emails" : r.emailConsent === true ? "Acepta emails" : ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-cream/75">
                      <p>{r.email}</p>
                      {r.phone && <p className="text-xs text-cream/50">{r.phone}</p>}
                    </td>
                    <td className="px-5 py-4 text-cream/75">{r.events}</td>
                    <td className="px-5 py-4 text-cream/75">
                      <p>{madridDayLabel(r.createdAt)}</p>
                      <p className="text-xs text-gold">{madridHour(r.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-outfit text-xs text-cream/70">{r.state.replace("_", " ")}</span>
                    </td>
                    {isSuper && <td className="px-5 py-4 text-xs text-cream/60">{r.birthDate ?? "—"}</td>}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={isSuper ? 5 : 4} className="px-5 py-10 text-center text-cream/50">
                      No hay asistentes que coincidan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-cream/40">
            La fecha de nacimiento solo es visible para SUPERADMIN. Horas en zona Europe/Madrid.
          </p>
        </>
      )}
    </div>
  );
}
