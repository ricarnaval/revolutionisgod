"use server";

import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";

export type MarketingRecipient = { email: string; name: string };

export async function getMarketingRecipients(
  eventSlug: string | null,
): Promise<MarketingRecipient[]> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return [];
  }

  const service = getSupabaseService();
  if (!service) return [];

  let query = service
    .from("attendees")
    .select("name,email")
    .eq("email_consent", true)
    .order("created_at", { ascending: false });
  if (eventSlug) {
    const { data: res } = await service
      .from("reservations")
      .select("attendee_id")
      .eq("events.slug", eventSlug);
    const ids = (res ?? []).map((r) => (r as { attendee_id: string }).attendee_id).filter(Boolean);
    if (ids.length === 0) return [];
    query = service
      .from("attendees")
      .select("name,email")
      .eq("email_consent", true)
      .in("id", ids)
      .order("created_at", { ascending: false });
  }
  const { data, error } = await query;
  if (error || !data) return [];

  const rows = data as unknown as Array<{ name: string; email: string }>;
  const seen = new Set<string>();
  return rows
    .filter((r) => r.email)
    .filter((r) => {
      const key = r.email.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((r) => ({ email: r.email, name: r.name }));
}

function renderTemplate(
  subject: string,
  template: string,
  r: MarketingRecipient,
  eventName: string,
  eventUrl: string,
): { subject: string; html: string; text: string } {
  const nombre = r.name?.split(" ")[0] || "amigo/a";
  const replace = (s: string) =>
    s
      .replace(/\{\{nombre\}\}/g, nombre)
      .replace(/\{\{evento\}\}/g, eventName)
      .replace(/\{\{enlace\}\}/g, eventUrl)
      .replace(/\{\{instagram\}\}/g, "@revolution_is_god");

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.revolutionisgod.es";
  const body = replace(template);
  const html = body
    // Los <br/> escritos por el usuario pasan a saltos de línea ANTES de escapar
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    // Negritas estilo WhatsApp: *texto*
    .replace(/\*(?!\s)([^*\n]+?)\*(?!\*)/g, "<strong>$1</strong>")
    .split("\n\n")
    .map(
      (p) =>
        `<p style="margin:0 0 14px">${p
          .split("\n")
          .join("<br/>")}</p>`,
    )
    .join("");

  const htmlFull = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1a1a2e;font-size:15px;line-height:1.7">
    ${html}
    <p style="font-size:11px;color:#8a8a9a;margin-top:24px">
      Recibes este mensaje porque participaste en Revolution is GOD y aceptaste recibir
      comunicaciones. Si no quieres recibir más, responde a este correo con la palabra BAJA y
      daremos de baja tu dirección inmediatamente.<br/>
      Revolution is GOD · ${site}
    </p>
  </div>`;

  return {
    subject: replace(subject) || "Novedades de Revolution is GOD",
    html: htmlFull,
    text: body.replace(/\*(?!\s)([^*\n]+?)\*(?!\*)/g, "$1").replace(/<br\/?>/gi, "\n"),
  };
}

export async function createCampaign(
  subject: string,
  body: string,
): Promise<{ ok: false; error: string } | { ok: true; id: string }> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, error: "No autorizado" };
  }
  const service = getSupabaseService();
  if (!service) return { ok: false, error: "Base de datos no conectada" };

  const { data, error } = await service
    .from("marketing_campaigns")
    .insert({ subject, body, created_by: session.email })
    .select("id")
    .maybeSingle();
  if (error || !data) return { ok: false, error: `No se pudo crear la campaña: ${error?.message}` };
  return { ok: true, id: (data as unknown as { id: string }).id };
}

export async function sendCampaignEmail(
  campaignId: string,
  email: string,
  subject: string,
  template: string,
  eventName: string,
  eventUrl: string,
  attachment?: { filename: string; content: string } | null,
): Promise<{ ok: boolean; result: "sent" | "already" | "failed"; error?: string }> {
  const session = await getSession();
  if (!session || (session.role !== "SUPERADMIN" && session.role !== "GESTOR")) {
    return { ok: false, result: "failed", error: "No autorizado" };
  }
  const service = getSupabaseService();
  if (!service) return { ok: false, result: "failed", error: "Base de datos no conectada" };

  const { data: existing } = await service
    .from("marketing_sends")
    .select("id")
    .eq("campaign_id", campaignId)
    .eq("email", email.toLowerCase())
    .maybeSingle();
  if (existing) return { ok: true, result: "already" };

  const { data: recipient } = await service
    .from("attendees")
    .select("name")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  const r: MarketingRecipient = {
    email,
    name: (recipient as { name: string } | null)?.name ?? "",
  };

  const { Resend } = await import("resend");
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, result: "failed", error: "RESEND_API_KEY no configurada" };
  const resend = new Resend(apiKey);

  const rendered = renderTemplate(subject, template, r, eventName, eventUrl);
  let sendError;
  try {
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM ?? "Revolution is GOD <info@revolutionisgod.es>",
      to: email,
      replyTo: "info@revolutionisgod.es",
      subject: rendered.subject,
      html: rendered.html,
      headers: {
        "List-Unsubscribe": "<mailto:info@revolutionisgod.es?subject=BAJA>",
        "X-Priority": "3",
      } as Record<string, string>,
      ...(attachment
        ? {
            attachments: [
              { filename: attachment.filename, content: attachment.content },
            ],
          }
        : {}),
    });
    sendError = result.error;
  } catch (e) {
    console.error("[marketing] excepción enviando a", email.slice(0, 3) + "***:", e);
    return { ok: false, result: "failed", error: "Error de red con Resend" };
  }
  if (sendError) {
    return { ok: false, result: "failed", error: sendError.message ?? "Error de Resend" };
  }

  await service
    .from("marketing_sends")
    .upsert({ campaign_id: campaignId, email: email.toLowerCase() }, { onConflict: "campaign_id,email" });
  return { ok: true, result: "sent" };
}

export async function campaignSentCount(campaignId: string): Promise<number> {
  const service = getSupabaseService();
  if (!service) return 0;
  const { count } = await service
    .from("marketing_sends")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaignId);
  return count ?? 0;
}
