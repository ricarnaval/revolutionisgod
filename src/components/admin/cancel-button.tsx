"use client";

import { useState, useTransition } from "react";
import { Ban, Loader2, MailX, MailCheck } from "lucide-react";
import { cancelReservation } from "@/lib/admin/actions";

export function CancelButton({ reservationId }: { reservationId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  if (message) {
    return <span className="font-outfit text-xs text-red-300">{message}</span>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-outfit inline-flex items-center gap-1.5 rounded-full border border-red-400/50 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-400/10"
      >
        <Ban size={12} aria-hidden /> Cancelar
      </button>
    );
  }

  const run = (notify: boolean) => {
    startTransition(async () => {
      const r = await cancelReservation(reservationId, notify);
      if (r.ok) {
        setMessage("Cancelada ✓");
      } else {
        setMessage(r.error);
        setOpen(false);
      }
    });
  };

  return (
    <span className="inline-flex flex-col gap-1">
      <span className="font-outfit text-[10px] font-bold uppercase tracking-wider text-cream/60">
        ¿Avisar por correo?
      </span>
      <span className="inline-flex gap-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(true)}
          className="font-outfit inline-flex items-center gap-1 rounded-full bg-red-400/20 px-2.5 py-1.5 text-[11px] font-bold text-red-200 hover:bg-red-400/30 disabled:opacity-50"
        >
          {pending ? <Loader2 size={11} className="animate-spin" aria-hidden /> : <MailCheck size={11} aria-hidden />}
          Sí, avisar
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(false)}
          className="font-outfit inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1.5 text-[11px] font-semibold text-cream/70 hover:border-gold hover:text-gold disabled:opacity-50"
        >
          <MailX size={11} aria-hidden /> No avisar
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setOpen(false)}
          aria-label="Cerrar"
          className="rounded-full border border-white/15 px-2 text-cream/50 hover:text-gold"
        >
          ✕
        </button>
      </span>
    </span>
  );
}
