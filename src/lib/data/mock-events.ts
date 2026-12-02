export type EventCategory =
  | "Fiestas"
  | "Conciertos"
  | "Quedadas"
  | "Excursiones"
  | "Encuentros"
  | "Solidaridad";

export type EventStatus =
  | "borrador"
  | "publicado"
  | "reservas_abiertas"
  | "reservas_cerradas"
  | "cancelado"
  | "finalizado"
  | "archivado";

export type MockEvent = {
  slug: string;
  name: string;
  category: EventCategory;
  description: string;
  date: string;
  endDate?: string;
  time: string;
  endTime?: string;
  location: string;
  city: string;
  priceCents: number;
  capacity: number;
  reserved: number;
  status: EventStatus;
  featured: boolean;
  image: string;
  programa?: { hora: string; actividad: string }[];
  faqs?: { pregunta: string; respuesta: string }[];
};

export const mockEvents: MockEvent[] = [
  {
    slug: "navidad-solidaria-2026",
    name: "Fiesta católica de Navidad solidaria",
    category: "Solidaridad",
    description:
      "Una fiesta juvenil para celebrar juntos la Navidad, conocer gente, compartir la fe y ayudar a que otros niños puedan recibir sus regalos navideños. El 100% de lo recaudado será para niños que no tienen regalos en Reyes, en colaboración con Cruz Roja. Trae juguetes que ya no uses para donar.",
    date: "2026-12-26",
    endDate: "2026-12-27",
    time: "19:00",
    endTime: "00:00",
    location: "Seven",
    city: "Arroyomolinos, Madrid",
    priceCents: 2000,
    capacity: 300,
    reserved: 0,
    status: "reservas_abiertas",
    featured: true,
    image: "/images/fiestadia26.png",
    programa: [
      { hora: "19:00", actividad: "Bienvenida y apertura de puertas" },
      { hora: "19:30", actividad: "Conciertos y villancicos" },
      { hora: "20:30", actividad: "Momento de oración y conferencia" },
      { hora: "21:30", actividad: "Comida y bebida sin alcohol ilimitada" },
      { hora: "22:30", actividad: "DJ y juegos en grupo" },
      { hora: "23:30", actividad: "Sorteos solidarios y cierre" },
    ],
    faqs: [
      {
        pregunta: "¿Para qué se utiliza el importe de la entrada?",
        respuesta:
          "El 100% de lo recaudado se destina a niños que no tienen regalos en Reyes, en colaboración con Cruz Roja.",
      },
      {
        pregunta: "¿Tengo que llevar algo?",
        respuesta:
          "Si puedes, trae juguetes que ya no uses y estén en buen estado para donarlos. No es obligatorio.",
      },
      {
        pregunta: "¿Hay que llevar la entrada impresa?",
        respuesta:
          "No hace falta. Mostrando el código QR desde el móvil es suficiente, aunque también puedes imprimirla.",
      },
      {
        pregunta: "¿La comida y la bebida están incluidas?",
        respuesta:
          "Sí, comida y bebida sin alcohol ilimitadas durante toda la fiesta.",
      },
    ],
  },
  {
    slug: "noche-de-luz",
    name: "Noche de Luz",
    category: "Conciertos",
    description:
      "Noche de música en vivo con bandas juveniles, adoración y ambiente de festival. Evento ficticio para desarrollo.",
    date: "2027-02-13",
    time: "20:30",
    location: "Sala Rímel",
    city: "Madrid",
    priceCents: 1200,
    capacity: 180,
    reserved: 120,
    status: "reservas_abiertas",
    featured: false,
    image: "/images/event-concierto.svg",
  },
  {
    slug: "quedada-park-azul",
    name: "Quedada en el parque",
    category: "Quedadas",
    description:
      "Tarde de juegos, merienda y buena gente en el parque. Evento ficticio para desarrollo.",
    date: "2027-02-28",
    time: "17:00",
    location: "Parque del Retiro",
    city: "Madrid",
    priceCents: 0,
    capacity: 40,
    reserved: 15,
    status: "reservas_abiertas",
    featured: false,
    image: "/images/event-quedada.svg",
  },
  {
    slug: "excursion-sierra",
    name: "Excursión a la sierra",
    category: "Excursiones",
    description:
      "Día de montaña, naturaleza y momentos de oración con vista al amanecer. Evento ficticio para desarrollo.",
    date: "2027-03-14",
    time: "08:00",
    location: "Sierra de Guadarrama",
    city: "Madrid",
    priceCents: 1500,
    capacity: 60,
    reserved: 60,
    status: "reservas_abiertas",
    featured: false,
    image: "/images/event-excursion.svg",
  },
  {
    slug: "noche-de-juego",
    name: "Noche de juegos",
    category: "Encuentros",
    description:
      "Torneo de juegos de mesa y videojuegos con premios. Evento ficticio para desarrollo.",
    date: "2027-03-27",
    time: "19:00",
    location: "Centro juvenil Hakuna",
    city: "Móstoles, Madrid",
    priceCents: 500,
    capacity: 80,
    reserved: 22,
    status: "reservas_abiertas",
    featured: false,
    image: "/images/event-juegos.svg",
  },
];

const TODAY = new Date("2026-12-01T00:00:00");

export function getFeaturedEvent(): MockEvent | null {
  const candidates = mockEvents.filter(
    (e) => e.featured && e.status !== "cancelado" && e.status !== "archivado" && new Date(e.date) >= TODAY,
  );
  return candidates.length > 0 ? candidates[0] : null;
}

export function getUpcomingEvents(limit: number): MockEvent[] {
  return mockEvents
    .filter((e) => !e.featured && e.status !== "cancelado" && e.status !== "archivado" && new Date(e.date) >= TODAY)
    .slice(0, limit);
}

export function formatDate(date: string, time?: string): string {
  const d = new Date(`${date}T${time ?? "12:00"}`);
  return d.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatPrice(cents: number): string {
  return cents === 0 ? "Gratuito" : `${(cents / 100).toFixed(2).replace(".", ",")} €`;
}

export function availability(e: MockEvent): "disponible" | "pocas_plazas" | "agotado" {
  const ratio = e.reserved / e.capacity;
  if (ratio >= 1) return "agotado";
  if (ratio >= 0.85) return "pocas_plazas";
  return "disponible";
}
