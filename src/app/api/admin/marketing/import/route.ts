import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const service = getSupabaseService();
  if (!service) {
    return NextResponse.json({ error: "Base de datos no conectada" }, { status: 503 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const wb = XLSX.read(buffer, { type: "buffer" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

    const findKey = (row: Record<string, unknown>, candidates: string[]): string | null => {
      const keys = Object.keys(row);
      for (const cand of candidates) {
        const found = keys.find((k) => k.toLowerCase().trim() === cand);
        if (found && String(row[found]).trim()) return String(row[found]).trim();
      }
      return null;
    };

    const valid = new Map<string, { name: string; email: string; phone: string | null }>();
    let invalid = 0;

    for (const row of rows) {
      const email = findKey(row, ["email", "correo", "correo electrónico", "correo electronico", "e-mail", "mail"]);
      if (!email) { invalid++; continue; }
      const norm = email.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(norm)) { invalid++; continue; }
      if (valid.has(norm)) continue;
      const name =
        findKey(row, ["nombre", "name", "nombre completo", "asistente", "contacto"]) ?? norm;
      const phone =
        findKey(row, ["telefono", "teléfono", "phone", "móvil", "movil", "tlf"]) ?? null;
      valid.set(norm, { name, email: norm, phone });
    }

    if (valid.size === 0) {
      return NextResponse.json(
        { error: `No se ha encontrado ningún correo válido (${rows.length} filas leídas)` },
        { status: 400 },
      );
    }

    const list = [...valid.values()];
    let imported = 0;
    for (let i = 0; i < list.length; i += 100) {
      const chunk = list.slice(i, i + 100).map((r) => ({ ...r, source: "importacion" }));
      const { error } = await service
        .from("marketing_contacts")
        .upsert(chunk, { onConflict: "email", ignoreDuplicates: true });
      if (error) {
        return NextResponse.json({ error: `Error al importar: ${error.message}` }, { status: 500 });
      }
      imported += chunk.length;
    }

    // Distinguir nuevos de ya existentes
    const cutoff = new Date(Date.now() - 10000).toISOString();
    const { data: fresh } = await service
      .from("marketing_contacts")
      .select("email")
      .gte("created_at", cutoff);
    const freshEmails = new Set((fresh ?? []).map((f) => (f as { email: string }).email));
    const nuevos = list.filter((v) => freshEmails.has(v.email)).length;

    return NextResponse.json({
      ok: true,
      total: list.length,
      imported: nuevos,
      duplicates: list.length - nuevos,
      invalid,
    });
  } catch (e) {
    return NextResponse.json(
      { error: `No se pudo leer el archivo: ${e instanceof Error ? e.message : "formato no válido"}` },
      { status: 400 },
    );
  }
}
