"use client";

import { useState } from "react";
import {
  Loader2,
  Mail,
  Send,
  CheckCircle2,
  Users,
  Sparkles,
  Upload,
  FileSpreadsheet,
  Trash2,
} from "lucide-react";
import {
  createCampaign,
  sendCampaignEmail,
  type MarketingRecipient,
} from "@/lib/admin/marketing-actions";
import { listMarketingContacts, toggleContactConsent } from "@/lib/admin/contacts-actions";

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";

const PLANTILLA = `Hola {{nombre}} 🎉

Te escribimos desde *Revolution is GOD* con una gran noticia.

*Este 26 de diciembre celebramos nuestra Fiesta católica de Navidad solidaria* ✨

🎵 *Conciertos* y *fiesta con DJ*
🍔 Comida y bebida sin alcohol ilimitadas
🎁 *Sorteos* y sorpresas
✝️ *Conferencia* para vivir el verdadero sentido de la Navidad
❤️ *El 100% de lo recaudado* para la asociación *Reyes Magos de Verdad*

⚠️ IMPORTANTE: pago únicamente *en efectivo en taquilla* el mismo día del evento.

🌐 Reserva tu entrada aquí: *{{enlace}}*
📲 Síguenos en Instagram: *{{instagram}}*

¡Comparte esta fiesta con tus amigos, tu grupo o tu comunidad! Cuantos más seamos, a más niños podremos ayudar. 🎄

¡Nos vemos pronto!`;

type Origen = "asistentes" | "contactos";

export function MarketingCorreo({ eventos }: { eventos: { slug: string; name: string }[] }) {
  const [origen, setOrigen] = useState<Origen>("contactos");
  const [eventSlug, setEventSlug] = useState<string>("");
  const [recipients, setRecipients] = useState<MarketingRecipient[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loadingList, setLoadingList] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [subject, setSubject] = useState("¡Fiesta solidaria de Navidad! 🎄");
  const [attachment, setAttachment] = useState<{ filename: string; content: string } | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [body, setBody] = useState(PLANTILLA);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState({ done: 0, sent: 0, already: 0, failed: 0 });
  const [errors, setErrors] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const eventName = eventos.find((e) => e.slug === eventSlug)?.name ?? "Revolution is GOD";
  const eventUrl = eventSlug
    ? `https://www.revolutionisgod.es/planes/${eventSlug}`
    : "https://www.revolutionisgod.es/planes";

  const selectedList = (recipients ?? []).filter(
    (r) => selected.has(r.email) && (origen === "asistentes" ? true : (r as { consent?: boolean }).consent !== false),
  );

  const loadAsistentes = async () => {
    setLoadingList(true);
    const { getMarketingRecipients } = await import("@/lib/admin/marketing-actions");
    const list = await getMarketingRecipients(eventSlug || null);
    setRecipients(list);
    setSelected(new Set(list.map((r) => r.email)));
    setLoadingList(false);
  };

  const loadContactos = async () => {
    setLoadingList(true);
    const res = await listMarketingContacts();
    setRecipients(res.ok ? res.contacts : []);
    setSelected(
      new Set(
        (res.ok ? res.contacts : [])
          .filter((c) => c.consent)
          .map((c) => c.email),
      ),
    );
    setLoadingList(false);
  };

  const changeOrigen = (o: Origen) => {
    setOrigen(o);
    setRecipients(null);
    setSelected(new Set());
    setUploadMsg(null);
    setFinished(false);
    setProgress({ done: 0, sent: 0, already: 0, failed: 0 });
    void (o === "asistentes" ? loadAsistentes() : loadContactos());
  };

  const onUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setUploadMsg(null);
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/admin/marketing/import", { method: "POST", body: fd });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      total?: number;
      imported?: number;
      duplicates?: number;
      invalid?: number;
    };
    if (!res.ok || json.error) {
      setUploadMsg(`❌ ${json.error}`);
    } else {
      setUploadMsg(
        `✅ ${json.imported} contactos nuevos importados · ${json.duplicates} ya existían · ${json.invalid} inválidos ignorados (total leído: ${json.total})`,
      );
    }
    setUploading(false);
    await loadContactos();
  };

  const toggle = (email: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });

  const send = async () => {
    if (selectedList.length === 0) return;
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

    for (let i = 0; i < selectedList.length; i++) {
      const r = await sendCampaignEmail(campaign.id, selectedList[i].email, subject, body, eventName, eventUrl, attachment);
      if (r.result === "sent") sent++;
      else if (r.result === "already") already++;
      else {
        failed++;
        errs.push(`${selectedList[i].email}: ${r.error}`);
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
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => changeOrigen("contactos")}
            className={`font-outfit rounded-full px-5 py-2 text-sm font-bold ${origen === "contactos" ? "bg-gold text-night" : "border border-white/15 text-cream/70 hover:border-gold hover:text-gold"}`}
          >
            <FileSpreadsheet size={14} className="mr-1 inline" aria-hidden /> Contactos importados
          </button>
          <button
            type="button"
            onClick={() => changeOrigen("asistentes")}
            className={`font-outfit rounded-full px-5 py-2 text-sm font-bold ${origen === "asistentes" ? "bg-gold text-night" : "border border-white/15 text-cream/70 hover:border-gold hover:text-gold"}`}
          >
            <Users size={14} className="mr-1 inline" aria-hidden /> Asistentes con consentimiento
          </button>
        </div>

        {origen === "contactos" && (
          <div className="mt-5 rounded-xl border border-white/10 bg-plum/15 p-4">
            <p className={label}>Importar volcado (Excel o CSV con columnas: nombre, correo, teléfono)</p>
            <label className="font-outfit inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night">
              {uploading ? (
                <Loader2 size={15} className="animate-spin" aria-hidden />
              ) : (
                <Upload size={15} aria-hidden />
              )}
              Subir archivo
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => {
                  void onUpload(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            {uploadMsg && <p className="mt-3 text-sm text-cream/80">{uploadMsg}</p>}
            <p className="mt-2 text-xs text-cream/40">
              Puedes subir varios volcados: los correos repetidos se actualizan y no se duplican.
            </p>
          </div>
        )}

        {origen === "asistentes" && (
          <div className="mt-5">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-56 flex-1">
                <label htmlFor="evento-camp" className={label}>Evento (opcional)</label>
                <select id="evento-camp" value={eventSlug} onChange={(e) => setEventSlug(e.target.value)} className={input}>
                  <option value="">Todos los asistentes</option>
                  {eventos.map((e) => (
                    <option key={e.slug} value={e.slug}>{e.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => void loadAsistentes()}
                className="font-outfit inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night"
              >
                {loadingList ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Users size={15} aria-hidden />}
                Cargar
              </button>
            </div>
          </div>
        )}

        {recipients !== null && (
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-outfit text-sm text-gold">
                ✅ {selectedList.length} de {recipients.length} seleccionados
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(new Set(recipients.map((r) => r.email)))}
                  className="font-outfit rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-cream/70 hover:border-gold hover:text-gold"
                >
                  Seleccionar todos
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="font-outfit inline-flex items-center gap-1 rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-cream/70 hover:border-gold hover:text-gold"
                >
                  <Trash2 size={12} aria-hidden /> Deseleccionar
                </button>
              </div>
            </div>
            <ul className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-white/10 bg-night/50 p-2">
              {recipients.map((r) => {
                const checked = selected.has(r.email);
                const consent = origen === "contactos" ? (r as { consent?: boolean }).consent !== false : true;
                return (
                  <li key={r.email}>
                    <label
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${checked ? "bg-plum/30 text-cream" : "text-cream/60 hover:bg-white/5"} ${!consent ? "opacity-40" : ""}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(r.email)}
                          disabled={!consent}
                          className="h-4 w-4 accent-[#FFCA36]"
                        />
                        <span className="truncate">
                          <span className="font-semibold">{r.name}</span>{" "}
                          <span className="text-cream/50">{r.email}</span>
                          {!consent && <span className="ml-2 text-red-300">(sin consentimiento)</span>}
                        </span>
                      </span>
                      {origen === "contactos" && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.preventDefault();
                            void toggleContactConsent(r.email, !consent).then(() => loadContactos());
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void toggleContactConsent(r.email, !consent).then(() => loadContactos());
                            }
                          }}
                          className="shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cream/60 hover:border-gold hover:text-gold"
                        >
                          {consent ? "Consiente" : "Sin consent."}
                        </span>
                      )}
                    </label>
                  </li>
                );
              })}
              {recipients.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-cream/50">
                  No hay contactos todavía. Sube un volcado de Excel arriba.
                </li>
              )}
            </ul>
          </div>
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
            Cada correo se envía personalizado desde info@revolutionisgod.es, con respuesta a info@ y
            pie de baja para llegar a la bandeja de entrada, no a spam.
          </p>
        </div>
        <div className="mt-4 rounded-xl border border-white/10 bg-plum/15 p-4">
          <p className={label}>Adjuntar archivo (cartel, PDF, imagen…)</p>
          <label className="font-outfit inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold hover:bg-gold hover:text-night">
            {uploading ? null : <Upload size={15} aria-hidden />}
            {attachment ? "Cambiar archivo" : "Subir archivo"}
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                setAttachError(null);
                if (!file) return;
                if (file.size > 10 * 1024 * 1024) {
                  setAttachError("❌ El archivo pesa más de 10 MB. Comprímelo o elige uno más ligero.");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = String(reader.result);
                  setAttachment({
                    filename: file.name,
                    content: dataUrl.slice(dataUrl.indexOf(",") + 1),
                  });
                  setAttachError(`📎 Adjunto: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`);
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {attachError && <p className="mt-2 text-sm text-cream/80">{attachError}</p>}
          {attachment && !attachError?.startsWith("❌") && (
            <button
              type="button"
              onClick={() => setAttachment(null)}
              className="font-outfit mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 hover:text-red-200"
            >
              <Trash2 size={12} aria-hidden /> Quitar adjunto
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-navy/40 p-6">
        <h2 className="font-outfit text-lg font-bold text-cream">3 · Enviar campaña</h2>
        {selectedList.length === 0 ? (
          <p className="mt-2 text-sm text-cream/60">Selecciona destinatarios (paso 1) para enviar.</p>
        ) : (
          <>
            <button
              type="button"
              disabled={sending || subject.trim().length < 3}
              onClick={() => void send()}
              className="font-outfit mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 font-bold text-night gold-glow disabled:opacity-50"
            >
              {sending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={17} aria-hidden />}
              Enviar a {selectedList.length} persona{selectedList.length === 1 ? "" : "s"}
            </button>

            {(sending || progress.done > 0) && (
              <div className="mt-5">
                <div className="flex justify-between text-sm text-cream/70">
                  <span>{progress.done}/{selectedList.length}</span>
                  <span className="font-outfit">
                    ✅ {progress.sent} enviados · ↩️ {progress.already} repetidos · ❌ {progress.failed}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet to-gold transition-all"
                    style={{ width: `${Math.round((progress.done / selectedList.length) * 100)}%` }}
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

      <p className="inline-flex items-center gap-2 text-xs text-cream/40">
        <Mail size={13} aria-hidden />
        Consejos anti-spam: envía por tandas, evita mayúsculas y exclamaciones excesivas en el
        asunto, y pide a la gente que guarde info@revolutionisgod.es en sus contactos.
      </p>
    </div>
  );
}
