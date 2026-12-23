
export const instant = false;
import Link from "next/link";
import { getSession } from "@/lib/auth/actions";
import { listReservations } from "@/lib/reservations/store";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents, formatPrice } from "@/lib/data/mock-events";
import type { Reservation } from "@/lib/reservations/store";
import { PayButton } from "@/components/admin/pay-button";
import { CancelButton } from "@/components/admin/cancel-button";
import { ResendButton } from "@/components/admin/resend-button";

async function listDbReservations(
  evento?: string,
  soloCanceladas = false,
): Promise<{ reservations: Reservation[]; error?: string } | null> {
  const service = getSupabaseService();
  if (!service) return null;
  let query = service
    .from("reservations")
    .select("id, seats, state, created_at, attendees(name,email,phone), events(name,slug,price_cents)")
    .order("created_at", { ascending: false });
  if (evento) query = query.eq("events.slug", evento);
  if (soloCanceladas) query = query.eq("state", "cancelada");
  else query = query.neq("state", "cancelada");
  const { data, error } = await query;
  if (error || !data) {
    return { reservations: [], error: error?.message ?? "sin datos" };
  }
  const rows = data as unknown as Array<{
    id: string;
    seats: number;
    state: string;
    created_at: string;
    attendees: { name: string; email: string; phone: string | null };
    events: { name: string; slug: string; price_cents: number };
  }>;
  return {
    reservations: rows
    .filter((r) => r.attendees && r.events)
    .map((r) => ({
      id: r.id,
      token: "",
      eventSlug: r.events.slug,
      eventName: r.events.name,
      eventDate: "",
      eventTime: "",
      location: "",
      city: "",
      attendeeName: r.attendees.name,
      phone: r.attendees.phone ?? "",
      email: r.attendees.email,
      cantidad: r.seats,
      priceCents: r.events.price_cents,
      state: (r.state === "confirmada" ? "confirmada" : r.state === "pendiente_pago" ? "pendiente_pago" : "cancelada") as Reservation["state"],
      createdAt: r.created_at,
    })),
  };
}

export default async function AdminReservasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; evento?: string; vista?: string }>;
}) {
  await getSession();
  const { q, evento, vista } = await searchParams;
  const soloCanceladas = vista === "canceladas";

  const dbResult = await listDbReservations(evento, soloCanceladas);
  const dbConnected = dbResult !== null;
  const dbError = dbResult?.error;
  let reservations: Reservation[] = dbResult?.reservations ?? listReservations().reverse();
  if (soloCanceladas) reservations = reservations.filter((r) => r.state === "cancelada");
  else reservations = reservations.filter((r) => r.state !== "cancelada");
  if (evento) reservations = reservations.filter((r) => r.eventSlug === evento);
  if (q) {
    const needle = q.toLowerCase();
    reservations = reservations.filter(
      (r) =>
        r.attendeeName.toLowerCase().includes(needle) ||
        r.email.toLowerCase().includes(needle) ||
        r.id.toLowerCase().includes(needle),
    );
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Reservas</h1>
      <div className="mt-4 flex gap-2">
        <Link
          href={`/admin/reservas${evento ? `?evento=${evento}` : ""}`}
          className={`font-outfit rounded-full px-5 py-2 text-sm font-bold transition-colors ${!soloCanceladas ? "bg-gold text-night" : "border border-white/15 text-cream/70 hover:border-gold hover:text-gold"}`}
        >
          Activas
        </Link>
        <Link
          href={`/admin/reservas?vista=canceladas${evento ? `&evento=${evento}` : ""}`}
          className={`font-outfit rounded-full px-5 py-2 text-sm font-bold transition-colors ${soloCanceladas ? "bg-gold text-night" : "border border-white/15 text-cream/70 hover:border-gold hover:text-gold"}`}
        >
          Canceladas
        </Link>
      </div>
      <p className="mt-3 text-sm text-cream/60">
        {reservations.length} reserva{reservations.length === 1 ? "" : "s"} � BD: {dbConnected ? "conectada" : "no conectada"}
        {dbError ? ` � Error: ${dbError}` : ""}
      </p>

      {!dbConnected && (
        <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          {process.env.SUPABASE_SERVICE_ROLE_KEY
            ? `?? Supabase rechaz� la consulta. Motivo exacto: ${dbError ?? "desconocido"} � Copia de nuevo la Secret key (ojo ??) de Supabase ? API Keys en SUPABASE_SERVICE_ROLE_KEY de Vercel y haz Redeploy.`
            : "?? La variable SUPABASE_SERVICE_ROLE_KEY NO existe en este deployment de Vercel. A��dela en Settings ? Environment Variables y haz Redeploy."}
        </p>
      )}

      <form className="mt-6 flex flex-wrap gap-3" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre, correo o n� de reserva"
          aria-label="Buscar reservas"
          className="min-w-72 flex-1 rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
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
        <button
          type="submit"
          className="font-outfit rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-night"
        >
          Filtrar
        </button>
      </form>

      {reservations.length > 0 && (
        <a
          href={`/api/admin/reservas/csv?${[evento ? `evento=${evento}` : "", soloCanceladas ? "vista=canceladas" : ""].filter(Boolean).join("&")}`}
          className="font-outfit mt-4 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night"
        >
          Exportar a CSV
        </a>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-navy/40">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-cream/50">
              <th className="px-5 py-4 font-semibold">N�</th>
              <th className="px-5 py-4 font-semibold">Asistente</th>
              <th className="px-5 py-4 font-semibold">Teléfono</th>
              <th className="px-5 py-4 font-semibold">Evento</th>
              <th className="px-5 py-4 font-semibold">Entradas</th>
              <th className="px-5 py-4 font-semibold">Importe</th>
              <th className="px-5 py-4 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                <td className="px-5 py-4 font-mono text-xs text-cream/60">{r.id.slice(0, 8).toUpperCase()}</td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-cream">{r.attendeeName}</p>
                  <p className="text-xs text-cream/50">{r.email}</p>
                </td>
                <td className="px-5 py-4 text-cream/75">
                  {(r as { phone?: string }).phone ? (r as { phone?: string }).phone : <span className="text-cream/30">—</span>}
                </td>
                <td className="px-5 py-4 text-cream/75">{r.eventName}</td>
                <td className="px-5 py-4 text-cream/75">{r.cantidad}</td>
                <td className="px-5 py-4 text-cream/75">
                  {r.priceCents === 0 ? "Gratuito" : formatPrice(r.priceCents * r.cantidad)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`font-outfit rounded-full border px-3 py-1 text-[11px] font-semibold ${
                      r.state === "confirmada"
                        ? "border-green-400/50 text-green-300"
                        : r.state === "pendiente_pago"
                          ? "border-gold/50 text-gold"
                          : "border-red-400/50 text-red-300"
                    }`}
                  >
                    {r.state === "confirmada"
                      ? "Confirmada"
                      : r.state === "pendiente_pago"
                        ? "Pendiente de pago"
                        : "Cancelada"}
                  </span>
                  {r.state !== "cancelada" && <span className="mt-2 block"><ResendButton reservationId={r.id} /></span>}
                  {r.state === "pendiente_pago" && <span className="mt-2 block"><PayButton reservationId={r.id} /></span>}
                  {r.state !== "cancelada" && <span className="mt-2 block"><CancelButton reservationId={r.id} /></span>}
                </td>
              </tr>
            ))}
            {reservations.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-cream/50">
                  No hay reservas que coincidan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

