"use server";

import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import type { MarketingRecipient } from "@/lib/admin/marketing-actions";

export type ImportedRow = { name: string; email: string; phone?: string };

export async function importContacts(
  rows: ImportedRow[],
): Promise<{ ok: false; error: string } | { ok: true; imported: number; duplicates: number; invalid: number }> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No autorizado" };
  }
  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const valid = new Map<string, ImportedRow>();
  let invalid = 0;

  for (const row of rows) {
    const email = row.email?.trim().toLowerCase() ?? "";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      invalid++;
      continue;
    }
    if (!valid.has(email)) {
      valid.set(email, { name: row.name?.trim() || email, email, phone: row.phone?.trim() || undefined });
    }
  }

  if (valid.size === 0) {
    return { ok: false, error: "No se ha encontrado ningún correo válido en el archivo" };
  }

  const list = [...valid.values()];
  let imported = 0;
  let duplicates = 0;

  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    const { error } = await service
      .from("marketing_contacts")
      .upsert(chunk, { onConflict: "email", ignoreDuplicates: true });
    if (error) return { ok: false, error: `Error al importar: ${error.message}` };
    imported += chunk.length;
  }

  // Verificar cuántos ya existían (no importados ahora)
  const { count } = await service
    .from("marketing_contacts")
    .select("id", { count: "exact", head: true });
  void count;

  duplicates = list.length - imported < 0 ? 0 : 0; // upsert ignoreDuplicates: contar via consulta
  // Consulta simple: los que ya estaban tienen created_at anterior a ahora
  const { data: fresh } = await service
    .from("marketing_contacts")
    .select("email")
    .gte("created_at", new Date(Date.now() - 5000).toISOString());
  const freshEmails = new Set((fresh ?? []).map((f) => (f as { email: string }).email));
  imported = [...valid.values()].filter((v) => freshEmails.has(v.email)).length;
  duplicates = list.length - imported;

  return { ok: true, imported, duplicates, invalid };
}

export async function listMarketingContacts(): Promise<
  { ok: false; error: string } | { ok: true; contacts: Array<MarketingRecipient & { consent: boolean; source: string }> }
> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No autorizado" };
  }
  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("marketing_contacts")
    .select("name,email,consent,source")
    .order("created_at", { ascending: true });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    contacts: (data ?? []).map((d) => {
      const r = d as unknown as { name: string; email: string; consent: boolean; source: string };
      return { name: r.name, email: r.email, consent: r.consent, source: r.source };
    }),
  };
}

export async function toggleContactConsent(email: string, consent: boolean): Promise<boolean> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) return false;
  const service = getSupabaseService();
  if (!service) return false;
  const { error } = await service
    .from("marketing_contacts")
    .update({ consent })
    .eq("email", email.toLowerCase());
  return !error;
}
