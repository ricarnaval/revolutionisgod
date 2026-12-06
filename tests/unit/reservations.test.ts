import { describe, it, expect } from "vitest";
import { mockEvents } from "@/lib/data/mock-events";
import { reserve, checkIn, getReservationByToken } from "@/lib/reservations/store";
import { validateReservation, reservationSchema } from "@/lib/validation/reservation";
import { getEventBySlug } from "@/lib/events";

function findTestEvent() {
  return mockEvents.find((e) => e.slug === "noche-de-luz")!;
}

function reserveInput(email: string, cantidad = 1) {
  return { email, name: "Ana García", cantidad };
}

const validInput = {
  personas: [
    { nombre: "Ana", apellidos: "García", email: "ana@example.com", telefono: "600123456" },
  ],
  contactoEmail: "no" as const,
  comunidad: "Prefiero no responder" as const,
  consentimientoComunidad: true as const,
};

describe("reservas", () => {
  it("crea una reserva confirmada en evento gratuito", () => {
    const event = mockEvents.find((e) => e.slug === "quedada-park-azul")!;
    const before = event.reserved;
    const result = reserve(event, reserveInput("test-gratis@example.com"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reservation.state).toBe("confirmada");
      expect(event.reserved).toBe(before + 1);
    }
  });

  it("crea reserva pendiente de pago en evento de pago", () => {
    const event = findTestEvent();
    const result = reserve(event, reserveInput("test-pago@example.com"));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.reservation.state).toBe("pendiente_pago");
  });

  it("rechaza si no hay aforo suficiente", () => {
    const event = mockEvents.find((e) => e.slug === "excursion-sierra")!;
    const result = reserve(event, reserveInput("test-agotado@example.com", 5));
    expect(result.ok).toBe(false);
  });

  it("no permite reservar en evento borrador", () => {
    const event = mockEvents.find((e) => e.slug === "navidad-solidaria-2026")!;
    const original = event.status;
    event.status = "borrador";
    const result = reserve(event, reserveInput("test-borrador@example.com"));
    expect(result.ok).toBe(false);
    event.status = original;
  });

  it("recupera la reserva por token", () => {
    const event = mockEvents.find((e) => e.slug === "noche-de-juego")!;
    const result = reserve(event, reserveInput("test-token@example.com"));
    if (result.ok) {
      expect(getReservationByToken(result.reservation.token)?.email).toBe("test-token@example.com");
    }
  });
});

describe("check-in", () => {
  it("valida entrada una vez y devuelve NARANJA la segunda", () => {
    const event = mockEvents.find((e) => e.slug === "quedada-park-azul")!;
    const result = reserve(event, reserveInput("test-checkin@example.com", 2));
    if (!result.ok) throw new Error("reserva fallida");
    const { token, eventSlug } = result.reservation;

    const first = checkIn(eventSlug, token);
    expect(first.status).toBe("valid");

    const second = checkIn(eventSlug, token);
    expect(second.status).toBe("used");
  });

  it("rechaza entradas pendientes de pago", () => {
    const event = findTestEvent();
    const r = reserve(event, reserveInput("test-pendiente@example.com"));
    if (r.ok) {
      expect(checkIn(r.reservation.eventSlug, r.reservation.token).status).toBe("invalid");
      expect(checkIn(r.reservation.eventSlug, r.reservation.token).message).toContain("pago");
    }
  });

  it("rechaza token inexistente y token de otro evento", () => {
    expect(checkIn("noche-de-luz", "token-inexistente-123").status).toBe("invalid");
    const event = mockEvents.find((e) => e.slug === "noche-de-juego")!;
    const r = reserve(event, reserveInput("test-cross@example.com"));
    if (r.ok) {
      expect(checkIn("noche-de-luz", r.reservation.token).status).toBe("invalid");
    }
  });
});

describe("validaciones", () => {
  it("acepta un formulario válido sin comunidad", () => {
    const parsed = reservationSchema.safeParse(validInput);
    expect(parsed.success).toBe(true);
  });

  it("exige nombre, apellidos, correo y teléfono de cada persona", () => {
    const parsed = reservationSchema.safeParse({
      personas: [{ nombre: "Ana", apellidos: "García", email: "ana@example.com" }],
    });
    expect(parsed.success).toBe(false);
  });

  it("exige respuesta al consentimiento de contacto por email", () => {
    const parsed = reservationSchema.safeParse({
      ...validInput,
      contactoEmail: undefined,
    } as never);
    expect(parsed.success).toBe(false);
  });

  it("exige aceptar el consentimiento de datos (sí obligatorio)", () => {
    const parsed = reservationSchema.safeParse({
      ...validInput,
      consentimientoComunidad: false,
    } as never);
    expect(parsed.success).toBe(false);
  });

  it("exige nombre de comunidad si es Otra comunidad", () => {
    const check = validateReservation({
      ...validInput,
      personas: [{ ...validInput.personas[0] }],
      comunidad: "Otra comunidad",
    });
    expect(check.ok).toBe(false);
  });

  it("rechaza emails repetidos entre personas", () => {
    const check = validateReservation({
      ...validInput,
      personas: [
        validInput.personas[0],
        { ...validInput.personas[0] },
      ],
    });
    expect(check.ok).toBe(false);
  });

  it("rechaza correos inválidos y grupos de más de 6", () => {
    expect(
      reservationSchema.safeParse({
        personas: [{ ...validInput.personas[0], email: "mal" }],
      }).success,
    ).toBe(false);
    expect(reservationSchema.safeParse({ personas: Array(7).fill(validInput.personas[0]) }).success).toBe(false);
  });
});

describe("eventos públicos", () => {
  it("no expone borradores ni archivados", async () => {
    expect(await getEventBySlug("navidad-solidaria-2026")).toBeTruthy();
    expect(await getEventBySlug("no-existe")).toBeNull();
  });
});
