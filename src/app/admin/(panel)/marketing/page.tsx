import Link from "next/link";
import { Mail, MessageCircle, BarChart3, Users, Megaphone } from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents } from "@/lib/data/mock-events";
import { InstagramIcon } from "@/components/ui/icons";

export default async function AdminMarketingPage() {
  await getSession();
  const service = getSupabaseService();

  let eventos: { slug: string; name: string }[] = [];
  let consentCount = 0;
  if (service) {
    const [evs, cons] = await Promise.all([
      service.from("events").select("slug,name").order("date"),
      service.from("attendees").select("id", { count: "exact", head: true }).eq("email_consent", true),
    ]);
    if (!evs.error && evs.data) eventos = evs.data.map((e) => ({ slug: String(e.slug), name: String(e.name) }));
    consentCount = cons.count ?? 0;
  }
  if (eventos.length === 0) {
    eventos = mockEvents.map((e) => ({ slug: e.slug, name: e.name }));
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Marketing</h1>
      <p className="mt-1 text-sm text-cream/60">Herramientas para promocionar los eventos de la comunidad</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <Users size={22} className="text-gold" aria-hidden />
          <p className="font-outfit mt-3 text-3xl font-extrabold text-cream">{consentCount}</p>
          <p className="text-sm text-cream/60">Asistentes que aceptan correos</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <Megaphone size={22} className="text-gold" aria-hidden />
          <p className="font-outfit mt-3 text-3xl font-extrabold text-cream">{eventos.length}</p>
          <p className="text-sm text-cream/60">Eventos promocionables</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
          <BarChart3 size={22} className="text-gold" aria-hidden />
          <p className="font-outfit mt-3 text-3xl font-extrabold text-cream">{consentCount}</p>
          <p className="text-sm text-cream/60">Alcance máximo de campaña</p>
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Link
          href="/admin/marketing/correo"
          className="group rounded-2xl border border-white/10 bg-navy/40 p-6 transition-colors hover:border-gold/60"
        >
          <Mail size={26} className="text-gold" aria-hidden />
          <h2 className="font-outfit mt-3 text-xl font-bold text-cream group-hover:text-gold">
            Correo promocional
          </h2>
          <p className="mt-2 text-sm text-cream/65">
            Escribe un correo una vez y se envía personalizado a cada asistente (nombre real,
            enlace de reserva). Con pie de baja y respuesta a info@ para llegar a la bandeja de
            entrada.
          </p>
          <p className="font-outfit mt-4 inline-flex items-center gap-2 text-sm font-bold text-gold">
            Abrir campañas de correo →
          </p>
        </Link>

        <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <MessageCircle size={26} className="text-gold" aria-hidden />
          <h2 className="font-outfit mt-3 text-xl font-bold text-cream">Kit de WhatsApp</h2>
          <p className="mt-2 text-sm text-cream/65">
            Copia y pega este mensaje en grupos o chats para promocionar el evento:
          </p>
          <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-night/80 p-4 text-xs text-cream/80">
{`¡JÓVENES! 🎉
Fiesta católica de Navidad solidaria
📅 26 de diciembre · 19:00 a 00:00
📍 Seven, Arroyomolinos (Madrid)
🎟️ Entrada solidaria: 20 €
🍔 Comida y bebida sin alcohol ilimitada
🎵 Conciertos, DJ, sorteos, juegos...
❤️ El 100% de lo recaudado va a Reyes Magos de Verdad
Solo pago en efectivo en taquilla.
Reserva aquí: https://www.revolutionisgod.es/planes
¡Lía a tus amigos! 🔥`}
          </pre>
          <a
            href="https://wa.me/?text=%C2%A1J%C3%93VENES!%20%F0%9F%8E%89%20Fiesta%20cat%C3%B3lica%20de%20Navidad%20solidaria%20%F0%9F%93%85%2026%20de%20diciembre%20%C2%B7%2019%3A00%20a%2000%3A00%20%F0%9F%93%8D%20Seven%2C%20Arroyomolinos%20(Madrid)%20%F0%9F%8E%9F%EF%B8%8F%20Entrada%20solidaria%3A%2020%20%E2%82%AC%20%E2%9D%A4%EF%B8%8F%20El%20100%25%20de%20lo%20recaudado%20va%20a%20Reyes%20Magos%20de%20Verdad.%20Reserva%20aqu%C3%AD%3A%20https%3A%2F%2Fwww.revolutionisgod.es%2Fplanes"
            target="_blank"
            rel="noopener noreferrer"
            className="font-outfit mt-4 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night"
          >
            Abrir WhatsApp con el mensaje listo
          </a>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <InstagramIcon size={26} className="text-gold" />
          <h2 className="font-outfit mt-3 text-xl font-bold text-cream">Kit de Instagram</h2>
          <p className="mt-2 text-sm text-cream/65">Texto para stories o publicaciones con el cartel:</p>
          <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-night/80 p-4 text-xs text-cream/80">
{`¿Y si celebramos la Navidad de otra forma? 🤍
Jóvenes, música, comunidad y solidaridad.
26 de diciembre · Seven Arroyomolinos
Reserva tu entrada en la web 🎟️
#revolutionisgod #jovenes #navidad
#catolicos #madriddelmolino #fiesta`}
          </pre>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
          <h2 className="font-outfit text-xl font-bold text-cream">Próximas herramientas</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-cream/65">
            <li>💬 Mensajes de campaña con imagen adjunta (cartel del evento)</li>
            <li>📈 Seguimiento de aperturas y clics</li>
            <li>🎟️ Cupones y códigos de descuento</li>
            <li>🤝 Referidos: premia a quien traiga más amigos</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
