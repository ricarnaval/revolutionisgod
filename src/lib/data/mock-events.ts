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
      "¿Y si celebramos la Navidad de una forma diferente? ❤️\nDesde Revolution is GOD queremos reunir a jóvenes con ganas de conocer gente nueva, compartir la fe, disfrutar, bailar y celebrar juntos la Navidad, siempre con Jesús en el centro.\nHemos preparado una noche muy especial en la que no faltarán la música, los conciertos, las risas, los juegos, las sorpresas y, sobre todo, las ganas de pasarlo bien.\nNo importa de qué comunidad vengas, si vienes con amigos o si vienes solo. Queremos que todos os sintáis parte de esta gran familia.\nAdemás, esta fiesta tiene un propósito muy especial: conseguir que más niños puedan vivir la ilusión de recibir sus regalos el día de Reyes.\n\n🎉 ¿Qué hemos preparado para ti?\nDurante las cinco horas de fiesta podrás disfrutar de:\n🎁 Regalos y sorpresas: tenemos preparadas varias sorpresas para los asistentes.\n🎟️ Sorteos: con diferentes premios durante el evento.\n🍔 Comida y bebida sin alcohol ilimitadas: incluidas en el precio de la entrada.\n✝️ Conferencia: un momento para compartir, reflexionar y vivir el verdadero sentido de la Navidad.\n🎶 Conciertos en directo: música cristiana y navideña para cantar y celebrar juntos.\n🙌 Juegos y dinámicas en grupo: una oportunidad para conocer gente nueva y hacer nuevas amistades.\n🎧 Fiesta con DJ: terminaremos la noche bailando y disfrutando de la música todos juntos.\n\n❤️ Una fiesta con un propósito solidario\nEl 100 % de lo recaudado será destinado íntegramente a la asociación Reyes Magos de Verdad.\nGracias a vuestra participación se podrá comprar y entregar regalos a niños que, por diferentes circunstancias, no tienen la oportunidad de recibirlos el día de Reyes.\nQueremos que nuestra celebración se convierta también en un motivo de alegría e ilusión para ellos.\nAdemás, si tienes juguetes en buen estado que ya no utilizas, puedes traerlos el día del evento para donarlos y darles una segunda vida.\n¡Cada pequeño gesto cuenta!\n\n📍 ¿Dónde se celebra?\nLa fiesta tendrá lugar en Seven Arroyomolinos (Madrid).\nHabrá parking gratuito para todos aquellos que vengáis en coche.\n\n🎟️ Reservas y condiciones de acceso\nLa entrada solidaria tiene un precio de 20 € por persona.\nEl 100 % de lo recaudado será destinado a Reyes Magos de Verdad.\nLa entrada incluye todas las actividades, conciertos, fiesta con DJ, comida y bebida sin alcohol ilimitadas.\nEl aforo es limitado y es obligatorio reservar previamente a través de nuestra página web.\nLa reserva se realiza sin necesidad de efectuar ningún pago online.\nSe aceptarán donaciones de juguetes en buen estado.\nDurante todo el evento no se servirán bebidas alcohólicas.\n⚠️ IMPORTANTE: el pago de la entrada se realizará exclusivamente en efectivo, en taquilla, el mismo día del evento. No se admitirán pagos con tarjeta.\n\n🤍 ¿Te vienes?\nUna noche para celebrar la Navidad, vivir nuestra fe, conocer gente, disfrutar y ayudar a quienes más lo necesitan.\nComparte esta fiesta con tus amigos, tu grupo o tu comunidad. Cuantos más seamos, a más niños podremos ayudar a recuperar la ilusión del día de Reyes.\n📲 Síguenos en Instagram: @revolution_is_god\n\nRevolution is GOD — Jóvenes con ganas de revolucionar.",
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
