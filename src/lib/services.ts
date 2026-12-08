import { getSupabaseService } from "@/lib/supabase/server";

const FROM = process.env.RESEND_FROM ?? "Revolution is GOD <info@revolutionisgod.es>";

type TicketEmail = { token: string; name: string };

export async function sendReservationEmail(
  email: string,
  eventName: string,
  eventDate: string,
  location: string,
  tickets: TicketEmail[],
  paid = false,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);

    const ticketsHtml = tickets
      .map(
        (t) =>
          `<p style="margin:8px 0"><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://revolutionisgod.vercel.app"}/entrada/${t.token}" style="color:#b8860b;font-weight:bold">Ver entrada de ${t.name}</a> · <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://revolutionisgod.vercel.app"}/api/entrada/${t.token}/pdf" style="color:#b8860b">Descargar PDF</a></p>`,
      )
      .join("");

    await resend.emails.send({
      from: FROM,
      to: email,
      subject: `Tu entrada · ${eventName}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#0d0819;color:#fff8ee;padding:24px;border-radius:12px">
          <p style="font-size:11px;letter-spacing:3px;color:#ffca36;font-weight:bold">REVOLUTION IS GOD</p>
          <h1 style="font-size:22px;margin:8px 0">¡Ya eres parte de la revolución!</h1>
          <p><strong>${eventName}</strong></p>
          <p>${new Date(eventDate + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · ${location}</p>
          ${paid ? `<div style="background:#ffca36;color:#0d0819;padding:14px 16px;border-radius:10px;margin:16px 0;font-weight:bold;text-align:center">⚠️ PENDIENTE DE PAGO: debes pagar en taquilla y SOLO en metálico.</div>` : ""}
          <p style="color:#ffca36;font-weight:bold">Tus entradas (${tickets.length}):</p>
          ${ticketsHtml}
          <p style="font-size:12px;color:#9a8fb0;margin-top:20px">Presenta el código QR en el acceso. Entrada personal e intransferible.</p>
        </div>`,
    });
    return true;
  } catch {
    return false;
  }
}

export async function registerPayment(reservationId: string, amountCents: number): Promise<boolean> {
  const service = getSupabaseService();
  if (!service) return false;

  const { error } = await service
    .from("payments")
    .insert({ reservation_id: reservationId, amount_cents: amountCents, state: "pagado", method: "presencial" });
  if (error) return false;

  const { error: updateError } = await service
    .from("reservations")
    .update({ state: "confirmada" })
    .eq("id", reservationId);
  return !updateError;
}

export async function addToWaitlist(eventId: string, email: string): Promise<boolean> {
  const { getSupabaseAnon } = await import("@/lib/supabase/server");
  const anon = getSupabaseAnon();
  if (!anon) return false;
  const { error } = await anon
    .from("waitlist")
    .upsert({ event_id: eventId, email: email.toLowerCase() }, { onConflict: "event_id,email" });
  return !error;
}

async function sendViaResend(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY no configurada: correo no enviado");
    return false;
  }
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) {
      console.error("[email] Resend rechazó el envío:", error.message, "· from:", FROM);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[email] Error enviando correo:", e instanceof Error ? e.message : e);
    return false;
  }
}

export async function sendPaymentConfirmedEmail(
  email: string,
  eventName: string,
  eventDate: string,
  amountCents: number,
): Promise<boolean> {
  if (!email) return false;
  return sendViaResend(
    email,
    `Pago confirmado · ${eventName}`,
    `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#0d0819;color:#fff8ee;padding:24px;border-radius:12px">
      <p style="font-size:11px;letter-spacing:3px;color:#ffca36;font-weight:bold">REVOLUTION IS GOD</p>
      <h1 style="font-size:22px;margin:8px 0">¡Pago confirmado!</h1>
      <p>Ya tienes la entrada activa para <strong>${eventName}</strong>.</p>
      <p>Fecha: ${new Date(eventDate + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</p>
      <div style="background:#ffca36;color:#0d0819;padding:14px 16px;border-radius:10px;margin:16px 0;font-weight:bold;text-align:center">
        Importe recibido: ${(amountCents / 100).toFixed(2).replace(".", ",")} € (efectivo en taquilla)
      </div>
      <p style="font-size:12px;color:#9a8fb0;margin-top:20px">Nos vemos en la fiesta. Revolution is GOD.</p>
    </div>`,
  );
}

export async function sendContactEmail(
  nombre: string,
  apellidos: string,
  email: string,
  telefono: string,
  mensaje: string,
): Promise<boolean> {
  return sendViaResend(
    "info@revolutionisgod.es",
    `Mensaje de contacto · ${nombre}`,
    `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#0d0819;color:#fff8ee;padding:24px;border-radius:12px">
      <p style="font-size:11px;letter-spacing:3px;color:#ffca36;font-weight:bold">REVOLUTION IS GOD · CONTACTO</p>
      <p><strong>${nombre} ${apellidos}</strong></p>
      <p>Correo: ${email} · Teléfono: ${telefono}</p>
      <p style="white-space:pre-wrap;margin-top:12px">${mensaje.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
    </div>`,
  );
}

export async function sendCancellationEmail(
  email: string,
  name: string,
  eventName: string,
  eventDate: string,
): Promise<boolean> {
  return sendViaResend(
    email,
    `Reserva cancelada · ${eventName}`,
    `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#0d0819;color:#fff8ee;padding:24px;border-radius:12px">
      <p style="font-size:11px;letter-spacing:3px;color:#ffca36;font-weight:bold">REVOLUTION IS GOD</p>
      <h1 style="font-size:22px;margin:8px 0">Tu reserva ha sido cancelada</h1>
      <p>Hola ${name},</p>
      <p>La reserva para <strong>${eventName}</strong> (${new Date(eventDate + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}) ha sido cancelada por el equipo de la comunidad.</p>
      <p style="color:#ffca36">Las plazas quedan liberadas. Si crees que es un error, escríbenos a info@revolutionisgood.es.</p>
      <p style="font-size:12px;color:#9a8fb0;margin-top:20px">Nos vemos en la próxima. Revolution is GOD.</p>
    </div>`,
  );
}
