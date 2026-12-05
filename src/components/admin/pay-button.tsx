"use client";

import { useState, useTransition } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { confirmPayment } from "@/lib/admin/actions";

export function PayButton({ reservationId }: { reservationId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const r = await confirmPayment(reservationId);
          setMessage(r.ok ? "Pagado ✓" : r.error);
        })
      }
      className="font-outfit inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3 py-1.5 text-xs font-bold text-gold hover:bg-gold hover:text-night disabled:opacity-50"
    >
      {pending ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <CreditCard size={12} aria-hidden />}
      {message ?? "Registrar pago"}
    </button>
  );
}
