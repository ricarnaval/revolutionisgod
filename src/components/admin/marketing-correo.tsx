"use client";

import { useState } from "react";
import {
  Loader2,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Users,
  Sparkles,
} from "lucide-react";
import {
  getMarketingRecipients,
  createCampaign,
  sendCampaignEmail,
  type MarketingRecipient,
} from "@/lib/admin/marketing-actions";

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";

const PLANTILLA = `Hola {{nombre}} 🎉
Te escribimos desde Revolution is GOD...

{{body}}

Reserva tu entrada aquí: {{enlace}}
Síguenos en Instagram: {{instagram}}

¡Nos vemos pronto!`;

export function MarketingCorreo({ eventos }: { eventos: { slug: string; name: string }[] }) {
  const [eventSlug, setEventSlug] = useState<string>("");
  const [recipients, setRecipients] = useState<MarketingRecipient[] | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [subject, setSubject] = useState("¡Fiesta solidaria de Navidad! 🎄");
  const [body, setBody] = useState(PLANTILLA);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState({ done: 0, sent: 0, already: 0, failed: 0 });
  const [errors, setErrors] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const eventName = eventos.find((e) => e.slug === eventSlug)?.name ?? "Revolution is GOD";
  const eventUrl = eventSlug
    ? `https://www.revolutionisgod.es/planes/${eventSlug}`
    : "https://www.revolutionisgod.es/planes";

  const loadRecipients = async () => {
    setLoadingList(true);
    const list = await getMarketingRecipients(eventSlug || null);
    setRecipients(list);
    setLoadingList(false);
  };

  const send = async () => {
    if (!recipients || recipients.length === 0) return;
    setSending(true);
    setFinished(false);
    setErrors([]);
    setProgress({ done: 0, sent: 0, already: 0, failed: 0 });

    const campaign = await createCampaign(subject, body);
    if (!campaign.ok) {
      setErrors([campaign.error]);
      setSending(false);
      return;
    }

    let sent = 0;
    let already = 0;
    let failed = 0;
    const errs: string[] = [];

    for (let i = 0; i < recipients.length; i++) {
      const r = await sendCampaignEmail(campaign.id, recipients[i].email, body, eventName, eventUrl);
      if (r.result === "sent") sent++;
      else if (r.result === "already") already++;
      else {
        failed++;
        errs.push(`${recipients[i].email}: ${r.error}`);
      }
      setProgress({ done: i + 1, sent, already, failed });
    }

    setErrors(errs.slice(0, 10));
    setFinished(true);
    setSending(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">1 · Destinatarios</h2>
        <p className="mt-1 text-sm text-cream/60">
          Solo se envía a asistentes que aceptaron recibir correos (consentimiento). Nunca a quien lo rechazó.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-64 flex-1">
            <label htmlFor="evento-camp" className={label}>Evento (opcional)</label>
            <select
              id="evento-camp"
              value={eventSlug}
              onChange={(e) => setEventSlug(e.target.value)}
              className={input}
            >
              <option value="">Todos los asistentes con consentimiento</option>
              {eventos.map((e) => (
                <option key={e.slug} value={e.slug}>{e.name}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => void loadRecipients()}
            className="font-outfit inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night"
          >
            {loadingList ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Users size={15} aria-hidden />}
            Cargar destinatarios
          </button>
        </div>
        {recipients && (
          <p className="font-outfit mt-3 text-sm text-gold">
            {recipients.length} destinatario{recipients.length === 1 ? "" : "s"} listo
            {recipients.length === 1 ? "" : "s"} para recibir la campaña
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">2 · Escribe el correo</h2>
        <div className="mt-4">
          <label htmlFor="subject" className={label}>Asunto</label>
          <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={input} />
        </div>
        <div className="mt-4">
          <label htmlFor="body" className={label}>Cuerpo del mensaje</label>
          <textarea
            id="body"
            rows={12}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className={`${input} font-mono text-xs`}
          />
        </div>
        <div className="mt-3 rounded-xl border border-white/10 bg-plum/15 p-4 text-xs text-cream/60">
          <p className="font-outfit font-bold text-cream/85">
            <Sparkles size={13} className="mr-1 inline text-gold" aria-hidden /> Variables disponibles:
          </p>
          <p className="mt-1">
            <code className="text-gold">{"{{nombre}}"}</code> nombre de la persona ·{" "}
            <code className="text-gold">{"{{evento}}"}</code> nombre del evento ·{" "}
            <code className="text-gold">{"{{enlace}}"}</code> enlace de reserva ·{" "}
            <code className="text-gold">{"{{instagram}}"}</code> cuenta de Instagram
          </p>
          <p className="mt-2">
            Cada correo se personaliza con el nombre real de cada asistente. Se envía desde
            info@revolutionisgod.es con respuesta dirigida a info@ y pie de baja para llegar a la
            bandeja de entrada, no a spam.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">3 · Enviar campaña</h2>
        {recipients === null ? (
          <p className="mt-2 text-sm text-cream/60">Primero carga los destinatarios (paso 1).</p>
        ) : (
          <>
            <button
              type="button"
              disabled={sending || recipients.length === 0 || subject.trim().length < 3}
              onClick={() => void send()}
              className="font-outfit mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 font-bold text-night gold-glow disabled:opacity-50"
            >
              {sending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={17} aria-hidden />}
              Enviar a {recipients.length} persona{recipients.length === 1 ? "" : "s"}
            </button>

            {(sending || progress.done > 0) && (
              <div className="mt-5">
                <div className="flex justify-between text-sm text-cream/70">
                  <span>{progress.done}/{recipients.length}</span>
                  <span className="font-outfit">
                    ✅ {progress.sent} enviados · ↩️ {progress.already} repetidos · ❌ {progress.failed}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet to-gold transition-all"
                    style={{ width: `${Math.round((progress.done / recipients.length) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {finished && (
              <p className="font-outfit mt-5 inline-flex items-center gap-2 rounded-xl border border-green-400/50 bg-green-400/10 px-4 py-3 text-sm font-bold text-green-300">
                <CheckCircle2 size={16} aria-hidden /> Campaña terminada: {progress.sent} enviados,
                {" "}{progress.already} ya recibidos antes, {progress.failed} fallidos.
              </p>
            )}
            {errors.length > 0 && (
              <div className="mt-3 rounded-xl border border-red-400/30 bg-red-400/5 p-4">
                <p className="font-outfit text-xs font-bold uppercase tracking-wider text-red-300">
                  Fallos ({errors.length}):
                </p>
                <ul className="mt-1 flex flex-col gap-0.5 text-xs text-red-200/80">
                  {errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function MarketingPlaceholder() {
  return (
    <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
      <p className="inline-flex items-center gap-2 text-cream/60">
        <Mail size={16} aria-hidden /> Más herramientas en construcción
      </p>
    </div>
  );
}
