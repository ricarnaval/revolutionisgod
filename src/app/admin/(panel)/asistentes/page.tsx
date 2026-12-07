import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export default async function AdminAsistentesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await getSession();
  const { q } = await searchParams;
  const service = getSupabaseService();
  const isSuper = (await getSession())?.role === "SUPERADMIN";

  let rows: {
    name: string;
    email: string;
    phone: string | null;
    birthDate: string | null;
    emailConsent: boolean | null;
    events: string;
    state: string;
  }[] = [];
  let dbConnected = false;

  if (service) {
    const { data, error } = await service
      .from("reservations")
      .select("state, attendees(name,email,phone,birth_date,email_consent), events(name)")
      .order("created_at", { ascending: false });
    if (!error && data) {
      dbConnected = true;
      rows = (data as unknown as Array<{
        state: string;
        attendees: { name: string; email: string; phone: string | null; birth_date: string | null; email_consent: boolean | null } | null;
        events: { name: string } | null;
      }>)
        .filter((r) => r.attendees && r.events)
        .map((r) => ({
          name: r.attendees!.name,
          email: r.attendees!.email,
          phone: r.attendees!.phone,
          birthDate: r.attendees!.birth_date,
          emailConsent: r.attendees!.email_consent,
          events: r.events!.name,
          state: r.state,
        }))
        .filter((r) =>
          !q ? true : `${r.name} ${r.email}`.toLowerCase().includes(q.toLowerCase()),
        );
    }
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Asistentes</h1>
      <p className="mt-1 text-sm text-cream/60">Personas registradas en los eventos</p>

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
              className="min-w-72 flex-1 rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
            />
            <button type="submit" className="font-outfit rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-night">
              Buscar
            </button>
          </form>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-navy/40">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-cream/50">
                  <th className="px-5 py-4 font-semibold">Asistente</th>
                  <th className="px-5 py-4 font-semibold">Contacto</th>
                  <th className="px-5 py-4 font-semibold">Evento</th>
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
            La fecha de nacimiento solo es visible para SUPERADMIN. Los datos de comunidad se
            consultan en su propia sección (acceso restringido).
          </p>
        </>
      )}
    </div>
  );
}
