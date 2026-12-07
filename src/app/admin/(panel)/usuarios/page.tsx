import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { MOCK_ADMIN_USERS } from "@/lib/auth/users";

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: "Superadmin",
  GESTOR: "Gestor de eventos",
  ACCESO: "Control de acceso",
};

export default async function AdminUsuariosPage() {
  await getSession();
  const service = getSupabaseService();

  let dbUsers: { email: string; name: string; role: string; created_at: string }[] = [];
  let dbConnected = false;

  if (service) {
    const { data, error } = await service.from("profiles").select("email,name,role,created_at").order("created_at");
    if (!error && data) {
      dbConnected = true;
      dbUsers = data.map((u) => ({
        email: String(u.email),
        name: String(u.name),
        role: String(u.role),
        created_at: String(u.created_at),
      }));
    }
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Usuarios</h1>
      <p className="mt-1 text-sm text-cream/60">Equipo de administración y permisos</p>

      {!dbConnected && (
        <p className="mt-4 max-w-2xl rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          ⚠️ La tabla profiles aún no tiene usuarios de Supabase Auth (migración de autenticación
          pendiente). Mientras tanto se muestra el acceso de desarrollo.
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-navy/40">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-cream/50">
              <th className="px-5 py-4 font-semibold">Usuario</th>
              <th className="px-5 py-4 font-semibold">Correo</th>
              <th className="px-5 py-4 font-semibold">Rol</th>
            </tr>
          </thead>
          <tbody>
            {(dbConnected ? dbUsers : MOCK_ADMIN_USERS).map((u) => (
              <tr key={u.email} className="border-b border-white/5 last:border-0">
                <td className="px-5 py-4 font-semibold text-cream">{u.name}</td>
                <td className="px-5 py-4 text-cream/75">{u.email}</td>
                <td className="px-5 py-4">
                  <span className="font-outfit rounded-full border border-gold/50 px-3 py-1 text-[11px] font-bold text-gold">
                    {ROLE_LABELS[u.role] ?? u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-navy/40 p-6 text-sm text-cream/70">
        <h2 className="font-outfit text-base font-bold text-cream">Permisos por rol</h2>
        <ul className="mt-3 flex flex-col gap-2">
          <li><strong className="text-gold">Superadmin:</strong> acceso completo, usuarios, configuración, datos sensibles.</li>
          <li><strong className="text-gold">Gestor de eventos:</strong> gestionar eventos, reservas, asistentes y pagos de sus eventos.</li>
          <li><strong className="text-gold">Control de acceso:</strong> escáner QR y validación de entradas el día del evento.</li>
        </ul>
      </div>
    </div>
  );
}
