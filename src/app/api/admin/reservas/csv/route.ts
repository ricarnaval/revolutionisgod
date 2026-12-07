import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const service = getSupabaseService();
  if (!service) {
    return NextResponse.json({ error: "Base de datos no conectada" }, { status: 503 });
  }

  const params = new URL(request.url).searchParams;
  const evento = params.get("evento");
  const vista = params.get("vista");
  let query = service
    .from("reservations")
    .select("id, seats, state, created_at, attendees(name,email), events(name)")
    .order("created_at", { ascending: false });
  if (evento) query = query.eq("events.slug", evento);
  if (vista === "canceladas") query = query.eq("state", "cancelada");
  else query = query.neq("state", "cancelada");

  const { data, error } = await query;
  if (error || !data) {
    return NextResponse.json({ error: "Error al leer las reservas" }, { status: 500 });
  }

  const rows = data as unknown as Array<{
    id: string;
    seats: number;
    state: string;
    created_at: string;
    attendees: { name: string; email: string } | null;
    events: { name: string } | null;
  }>;

  const header = "reserva;asistente;email;evento;entradas;estado;fecha_reserva";
  const lines = rows
    .filter((r) => r.attendees && r.events)
    .map((r) =>
      [
        r.id.slice(0, 8).toUpperCase(),
        r.attendees?.name ?? "",
        r.attendees?.email ?? "",
        r.events?.name ?? "",
        String(r.seats),
        r.state,
        r.created_at.slice(0, 16).replace("T", " "),
      ]
        .map((v) => v.replace(/;/g, ","))
        .join(";"),
    );

  const csv = "\uFEFF" + [header, ...lines].join("\r\n");
  const fileName = evento ? `reservas-${evento}.csv` : "reservas.csv";

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
