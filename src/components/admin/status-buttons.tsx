"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { EventStatus } from "@/lib/data/mock-events";

type UpdateFn = (slug: string, status: EventStatus) => Promise<{ ok: boolean; error?: string }>;

export function StatusButtons({
  slug,
  status,
  onUpdate,
}: {
  slug: string;
  status: EventStatus;
  onUpdate: (slug: string, status: EventStatus) => Promise<{ ok: false; error: string } | { ok: true }>;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const change = (next: EventStatus) => {
    startTransition(async () => {
      const result = await onUpdate(slug, next);
      if (result.ok) {
        setMessage({ ok: true, text: `Estado actualizado a "${next}"` });
      } else {
        setMessage({ ok: false, text: result.error ?? "Error al actualizar" });
      }
    });
  };

  const btn = (label: string, value: EventStatus, active: boolean, accent = false) => (
    <button
      key={value}
      type="button"
      disabled={pending || active}
      onClick={() => change(value)}
      className={`font-outfit inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 ${
        active
          ? "bg-gold text-night"
          : accent
            ? "border border-red-400/40 text-red-300 hover:bg-red-400/10"
            : "border border-white/15 text-cream/75 hover:border-gold hover:text-gold"
      }`}
    >
      {pending && <Loader2 size={13} className="animate-spin" aria-hidden />}
      {label}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {btn("Borrador", "borrador", status === "borrador")}
      {btn("Publicar", "publicado", status === "publicado")}
      {btn("Abrir reservas", "reservas_abiertas", status === "reservas_abiertas", true)}
      {btn("Cerrar reservas", "reservas_cerradas", status === "reservas_cerradas")}
      {btn("Cancelar evento", "cancelado", status === "cancelado", true)}
      {message && (
        <span
          className={`inline-flex items-center gap-1.5 text-xs ${message.ok ? "text-green-300" : "text-red-300"}`}
          role="status"
        >
          {message.ok ? <CheckCircle2 size={14} aria-hidden /> : <XCircle size={14} aria-hidden />}
          {message.text}
        </span>
      )}
    </div>
  );
}
