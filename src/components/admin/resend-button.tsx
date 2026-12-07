"use client";

import { useState, useTransition } from "react";
import { Loader2, Send } from "lucide-react";
import { resendEntry } from "@/lib/admin/actions";

export function ResendButton({ reservationId }: { reservationId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await resendEntry(reservationId);
            setMessage(r.ok ? "Enviado ✓" : r.error);
            if (r.ok) setTimeout(() => setMessage(null), 4000);
          })
        }
        className="font-outfit inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-cream/75 hover:border-gold hover:text-gold disabled:opacity-50"
      >
        {pending ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <Send size={12} aria-hidden />}
        Reenviar entrada
      </button>
      {message && (
        <span className={`text-[11px] ${message.includes("✓") ? "text-green-300" : "text-red-300"}`} role="status">
          {message}
        </span>
      )}
    </span>
  );
}
