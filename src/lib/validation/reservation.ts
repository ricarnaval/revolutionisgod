import { z } from "zod";

export const COMMUNITIES = [
  "Hakuna",
  "Effetá",
  "Life Teen",
  "Emaús",
  "Alpha",
  "Camino Neocatecumenal",
  "Bartimeo",
  "Regnum Christi",
  "Comunión y Liberación",
  "Renovación Carismática Católica",
  "Cursillos de Cristiandad",
  "Grupo parroquial",
  "Otra comunidad",
  "No pertenezco a ninguna",
  "Prefiero no responder",
] as const;

const personSchema = z.object({
  nombre: z.string().trim().min(2, "Introduce el nombre").max(80),
  apellidos: z.string().trim().min(2, "Introduce los apellidos").max(120),
  email: z.string().trim().email("Introduce un correo válido").max(160),
  telefono: z
    .string()
    .trim()
    .regex(/^[+0-9 ()-]{9,20}$/, "Introduce un teléfono válido"),
  fechaNacimiento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Introduce una fecha válida")
    .refine((v) => {
      const d = new Date(v);
      return !Number.isNaN(d.getTime()) && d < new Date();
    }, "Introduce una fecha válida")
    .optional()
    .or(z.literal("")),
});

export const reservationSchema = z.object({
  personas: z.array(personSchema).min(1, "Al menos una persona").max(1, "Solo se puede comprar 1 entrada por persona"),
  contactoEmail: z.enum(["si", "no"], {
    message: "Indica si quieres recibir mensajes por correo electrónico",
  }),
  comunidad: z
    .enum(COMMUNITIES)
    .optional()
    .or(z.literal("")),
  otraComunidad: z.string().trim().max(120).optional(),
  consentimientoComunidad: z.literal(true, {
    message: "Debes aceptar el consentimiento de datos para continuar",
  }),
});

export type ReservationInput = z.output<typeof reservationSchema>;
export type ReservationFormValues = z.input<typeof reservationSchema>;
export type PersonInput = z.output<typeof personSchema>;

export function validateReservation(data: ReservationInput) {
  const emails = data.personas.map((p) => p.email.toLowerCase());
  if (new Set(emails).size !== emails.length) {
    return { ok: false as const, error: "Hay correos repetidos entre las personas" };
  }
  if (data.comunidad && data.comunidad !== "No pertenezco a ninguna" && data.comunidad !== "Prefiero no responder") {
    if (data.comunidad === "Otra comunidad" && !data.otraComunidad) {
      return { ok: false as const, error: "Indica a qué comunidad perteneces" };
    }
  }
  return { ok: true as const };
}
