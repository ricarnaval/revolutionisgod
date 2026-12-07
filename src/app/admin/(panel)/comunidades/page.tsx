import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export default async function AdminComunidadesPage() {
  await getSession();
  const service = getSupabaseService();

  let comunidades: { name: string; count: number }[] = [];
  let sinComunidad = 0;
  let dbConnected = false;

  if (service) {
    const [com, cons, att] = await Promise.all([
      service.from("communities").select("id,name").eq("active", true).order("name"),
      service.from("attendee_community_consents").select("community_id", { count: "exact", head: false }),
      service.from("attendees").select("email", { count: "exact", head: false }),
    ]);
    if (!com.error && com.data) {
      dbConnected = true;
      const counts = new Map<string, number>();
      if (!cons.error && cons.data) {
        const names = new Map(com.data.map((c) => [String(c.id), String(c.name)]));
        for (const c of cons.data as unknown as Array<{ community_id: string }>) {
          const name = names.get(c.community_id);
          if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
        }
      }
      comunidades = com.data.map((c) => ({ name: String(c.name), count: counts.get(String(c.name)) ?? 0 }));
      const total = (att.error ? 0 : att.data?.length) ?? 0;
      const conConsent = Array.from(counts.values()).reduce((s, n) => s + n, 0);
      sinComunidad = Math.max(0, total - conConsent);
    }
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Comunidades</h1>
      <p className="mt-1 text-sm text-cream/60">
        Datos de comunidad separados del resto de información (acceso restringido)
      </p>

      {!dbConnected && (
        <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ Sin conexión a la base de datos. Revisa SUPABASE_SERVICE_ROLE_KEY en Vercel.
        </p>
      )}

      {dbConnected && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
              <p className="font-outfit text-3xl font-extrabold text-gold">{comunidades.reduce((s, c) => s + c.count, 0)}</p>
              <p className="text-sm text-cream/60">Consentimientos registrados</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
              <p className="font-outfit text-3xl font-extrabold text-cream">{sinComunidad}</p>
              <p className="text-sm text-cream/60">Asistentes sin comunidad declarada</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
              <p className="font-outfit text-3xl font-extrabold text-cream">{comunidades.length}</p>
              <p className="text-sm text-cream/60">Comunidades configuradas</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {comunidades.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-plum/15 px-5 py-4"
              >
                <span className="text-cream/85">{c.name}</span>
                <span className="font-outfit shrink-0 text-sm font-bold text-gold">{c.count}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-cream/40">
            Los datos de comunidad se guardan en tablas separadas con consentimiento explícito,
            acceso restringido a SUPERADMIN y sin uso publicitario (RGPD).
          </p>
        </>
      )}
    </div>
  );
}
