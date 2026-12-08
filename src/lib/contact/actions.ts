"use server";

import { sendContactEmail } from "@/lib/services";

export type ContactResult = { ok: false; error: string } | { ok: true; message: string };

export async function sendContact(
  _prev: ContactResult | null,
  formData: FormData,
): Promise<ContactResult> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const apellidos = String(formData.get("apellidos") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const mensaje = String(formData.get("mensaje") ?? "").trim();

  if (nombre.length < 2) return { ok: false, error: "Introduce tu nombre" };
  if (apellidos.length < 2) return { ok: false, error: "Introduce tus apellidos" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "Introduce un correo válido" };
  }
  if (!/^[+0-9 ()-]{9,20}$/.test(telefono)) {
    return { ok: false, error: "Introduce un teléfono válido" };
  }
  if (mensaje.length < 10) {
    return { ok: false, error: "Escribe un mensaje de al menos 10 caracteres" };
  }

  const sent = await sendContactEmail(nombre, apellidos, email, telefono, mensaje);
  if (!sent) {
    return {
      ok: false,
      error: "No se pudo enviar el mensaje en este momento. Escríbenos directamente a info@revolutionisgood.es",
    };
  }
  return { ok: true, message: "¡Mensaje enviado! Te responderemos muy pronto." };
}
