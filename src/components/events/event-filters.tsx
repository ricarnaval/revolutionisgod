"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/events";

export function EventFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "Todos") next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`/eventos?${next.toString()}`, { scroll: false }));
  };

  const chip = (active: boolean) =>
    `font-outfit rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
      active
        ? "border-gold bg-gold text-night"
        : "border-white/15 text-cream/75 hover:border-gold/60 hover:text-gold"
    }`;

  return (
    <div className={`flex flex-col gap-5 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update("q", q);
        }}
        className="flex gap-2"
        role="search"
      >
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar eventos, lugares…"
            aria-label="Buscar eventos"
            className="w-full rounded-full border border-white/15 bg-night/60 py-3 pl-11 pr-10 text-cream placeholder:text-cream/40 focus:border-gold"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                update("q", "");
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/40 hover:text-gold"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="font-outfit rounded-full bg-gold px-6 py-3 font-semibold text-night"
        >
          Buscar
        </button>
      </form>

      <div className="flex flex-wrap gap-2" aria-label="Filtrar por categoría">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => update("categoria", c)}
            className={chip((params.get("categoria") ?? "Todos") === c)}
            aria-pressed={(params.get("categoria") ?? "Todos") === c}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filtros adicionales">
        {[
          ["estado", "Próximos", "proximos"],
          ["estado", "Finalizados", "finalizados"],
          ["precio", "Gratuitos", "gratuitos"],
          ["precio", "De pago", "pago"],
          ["disponibilidad", "Disponibles", "disponibles"],
        ].map(([key, label, value]) => {
          const active = params.get(key) === value;
          return (
            <button
              key={`${key}-${value}`}
              type="button"
              onClick={() => update(key, active ? "" : value)}
              className={chip(active)}
              aria-pressed={active}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
