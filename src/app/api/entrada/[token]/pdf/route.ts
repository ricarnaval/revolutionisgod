import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { findReservationByToken } from "@/lib/reservations/store";

type Params = Promise<{ token: string }>;

export async function GET(request: Request, { params }: { params: Params }) {
  const { token } = await params;
  const reservation = await findReservationByToken(token);

  const origin = new URL(request.url).origin;

  try {
    if (!reservation) {
      return NextResponse.redirect(`${origin}/reserva/confirmacion`, 303);
    }
  } catch {
    return NextResponse.json({ error: "Error al generar la entrada" }, { status: 500 });
  }

  const posterUrl = reservation.eventImage?.startsWith("http")
    ? reservation.eventImage
    : `${origin}${reservation.eventImage ?? "/images/event-juegos.svg"}`;

  let qrDataUrl: string;
  let pdf;
  try {
    [qrDataUrl, pdf] = await Promise.all([
      QRCode.toDataURL(token, { margin: 1, width: 600, color: { dark: "#0D0819", light: "#FFF8EE" } }),
      PDFDocument.create(),
    ]);
  } catch {
    return NextResponse.json({ error: "Error al generar la entrada" }, { status: 500 });
  }

  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  const page = pdf.addPage([595, 842]);
  const navy = rgb(0.05, 0.03, 0.1);
  const gold = rgb(1, 0.79, 0.21);
  const plum = rgb(0.15, 0.06, 0.22);
  const cream = rgb(1, 0.97, 0.93);

  page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: navy });

  page.drawText("REVOLUTION IS GOD - ENTRADA", {
    x: 60, y: 800, size: 11, font: fontBold, color: gold,
  });
  page.drawRectangle({ x: 60, y: 790, width: 475, height: 1.5, color: gold });

  page.drawText(reservation.eventName.slice(0, 38), { x: 60, y: 755, size: 22, font: fontBold, color: cream });

  const dateLabel = new Date(`${reservation.eventDate}T12:00:00`).toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const info: [string, string][] = [
    ["Asistente", reservation.attendeeName],
    ["Fecha", dateLabel],
    ["Horario", `${reservation.eventTime}${reservation.eventEndTime ? ` - ${reservation.eventEndTime}` : ""} h`],
    ["Lugar", `${reservation.location}, ${reservation.city}`],
    ["Entradas", String(reservation.cantidad)],
    ["Estado", reservation.state === "confirmada" ? "Confirmada" : reservation.state === "pendiente_pago" ? "Pendiente de pago" : "Cancelada"],
    ["N. reserva", reservation.id.slice(0, 8).toUpperCase()],
  ];

  let y = 715;
  for (const [label, value] of info) {
    page.drawText(label.toUpperCase(), { x: 60, y, size: 8.5, font: fontBold, color: gold });
    page.drawText(value.slice(0, 52), { x: 180, y, size: 10.5, font, color: cream });
    y -= 26;
  }

  let posterImage;
  try {
    const res = await fetch(posterUrl);
    if (res.ok) {
      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("png")) {
        posterImage = await pdf.embedPng(await res.arrayBuffer());
      } else if (contentType.includes("jpeg") || contentType.includes("jpg")) {
        posterImage = await pdf.embedJpg(await res.arrayBuffer());
      }
    }
  } catch {
    posterImage = undefined;
  }

  if (posterImage) {
    page.drawImage(posterImage, { x: 335, y: 60, width: 200, height: 260 });
  }

  const qrImage = await pdf.embedPng(qrDataUrl);
  page.drawImage(qrImage, { x: 110, y: 330, width: 220, height: 220 });

  page.drawText("Presenta este QR en el acceso", {
    x: 175, y: 305, size: 9.5, font, color: cream,
  });
  page.drawText("Cada entrada es personal e intransferible", {
    x: 168, y: 291, size: 8, font, color: cream,
  });

  page.drawRectangle({ x: 60, y: 240, width: 475, height: 1, color: plum });

  page.drawText("revolutionisgod.es", { x: 60, y: 220, size: 8.5, font: fontBold, color: gold });
  page.drawText(
    reservation.state === "pendiente_pago"
      ? "Tu entrada se activara cuando se confirme el pago presencial."
      : "La entrada no se ha enviado por email (servicio pendiente de configuracion).",
    { x: 60, y: 204, size: 8, font, color: cream },
  );

  page.drawText(`Token: ${token}`, { x: 60, y: 70, size: 6.5, font, color: plum });

  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="entrada-${reservation.id.slice(0, 8)}.pdf"`,
    },
  });
}
