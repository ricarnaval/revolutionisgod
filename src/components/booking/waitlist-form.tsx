"use client";

import { useState } from "react";
import { Loader2, BellRing } from "lucide-react";
import { joinWaitlist } from "@/lib/waitlist/actions";

export function WaitlistForm({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        setMessage(null);
        const r = await joinWaitlist(slug, email);
        if (r.ok) {
          setMessage(r.message);
          setEmail("");
        } else {
          setError(r.error);
        }
        setPending(false);
      }}
      className="rounded-2xl border border-white/10 bg-navy/40 p-6"
    >
      <p className="font-outfit inline-flex items-center gap-2 text-sm font-bold text-gold">
        <BellRing size={16} aria-hidden /> Lista de espera
      </p>
      <p className="mt-2 text-sm text-cream/70">
        Déjanos tu correo y te avisamos si se liberan plazas para este evento.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.es"
          aria-label="Correo para la lista de espera"
          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="font-outfit inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-night disabled:opacity-60"
        >
          {pending ? <Loader2 size={15} className="animate-spin" aria-hidden /> : null}
          Apuntarme
        </button>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-green-300">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </form>
  );
}
