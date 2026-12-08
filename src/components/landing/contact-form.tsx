"use client";

import { useActionState } from "react";
import { Loader2, Send } from "lucide-react";
import { sendContact, type ContactResult } from "@/lib/contact/actions";

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, null);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className={label}>Nombre</label>
          <input id="nombre" name="nombre" required className={input} autoComplete="given-name" />
        </div>
        <div>
          <label htmlFor="apellidos" className={label}>Apellidos</label>
          <input id="apellidos" name="apellidos" required className={input} autoComplete="family-name" />
        </div>
        <div>
          <label htmlFor="email" className={label}>Correo electrónico</label>
          <input id="email" name="email" type="email" required className={input} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="telefono" className={label}>Teléfono</label>
          <input id="telefono" name="telefono" type="tel" required className={input} autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="mensaje" className={label}>Mensaje</label>
        <textarea
          id="mensaje"
          name="mensaje"
          rows={6}
          required
          placeholder="Cuéntanos qué necesitas, quieres proponer o quieres preguntar…"
          className={`${input} resize-y`}
        />
      </div>

      {state && !state.ok && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}
      {state && state.ok && (
        <p role="status" className="rounded-xl border border-green-400/40 bg-green-400/10 px-4 py-3 text-sm text-green-200">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="font-outfit inline-flex items-center justify-center gap-2 rounded-full bg-gold py-4 text-base font-bold text-night transition-transform hover:scale-[1.02] gold-glow disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden /> Enviando…
          </>
        ) : (
          <>
            <Send size={17} aria-hidden /> Enviar mensaje
          </>
        )}
      </button>
      <p className="text-center text-xs text-cream/50">
        Al enviar aceptas que tratemos tus datos para responder tu consulta (ver Política de privacidad).
      </p>
    </form>
  );
}
