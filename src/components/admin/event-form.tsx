"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";

export function EventForm({
  action,
  categories,
  initial,
  submitLabel = "Guardar evento",
}: {
  action: (fd: FormData) => Promise<{ ok: false; error: string } | { ok: true }>;
  categories: string[];
  initial?: Record<string, string>;
  submitLabel?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      action={async (fd: FormData) => {
        setPending(true);
        setError(null);
        const result = await action(fd);
        if (result && !result.ok) {
          setError(result.error);
          setPending(false);
        }
      }}
      className="flex flex-col gap-5"
    >
      <div>
        <label htmlFor="name" className={label}>Nombre del evento</label>
        <input id="name" name="name" required defaultValue={initial?.name} className={input} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={label}>Categoría</label>
          <select id="category" name="category" defaultValue={initial?.category ?? categories[1]} className={input}>
            {categories.filter((c) => c !== "Todos").map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className={label}>Estado</label>
          <select id="status" name="status" defaultValue={initial?.status ?? "borrador"} className={input}>
            <option value="borrador">Borrador</option>
            <option value="publicado">Publicado</option>
            <option value="reservas_abiertas">Reservas abiertas</option>
            <option value="reservas_cerradas">Reservas cerradas</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={label}>Descripción</label>
        <textarea id="description" name="description" rows={4} defaultValue={initial?.description} className={input} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className={label}>Fecha</label>
          <input id="date" name="date" type="date" required defaultValue={initial?.date} className={input} />
        </div>
        <div>
          <label htmlFor="time" className={label}>Hora inicio</label>
          <input id="time" name="time" type="time" defaultValue={initial?.time ?? "19:00"} className={input} />
        </div>
        <div>
          <label htmlFor="endTime" className={label}>Hora fin</label>
          <input id="endTime" name="endTime" type="time" defaultValue={initial?.endTime} className={input} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="location" className={label}>Ubicación</label>
          <input id="location" name="location" required defaultValue={initial?.location} className={input} />
        </div>
        <div>
          <label htmlFor="city" className={label}>Ciudad</label>
          <input id="city" name="city" required defaultValue={initial?.city} className={input} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="priceEuros" className={label}>Precio (€)</label>
          <input
            id="priceEuros"
            name="priceEuros"
            type="number"
            min="0"
            step="0.01"
            defaultValue={initial?.priceEuros ?? "0"}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="capacity" className={label}>Aforo</label>
          <input id="capacity" name="capacity" type="number" min="1" required defaultValue={initial?.capacity} className={input} />
        </div>
        <div>
          <label htmlFor="slug" className={label}>Slug (URL)</label>
          <input id="slug" name="slug" pattern="[a-z0-9-]+" title="minúsculas y guiones" defaultValue={initial?.slug} className={input} />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="font-outfit inline-flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-bold text-night transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Save size={18} aria-hidden />}
        {submitLabel}
      </button>
    </form>
  );
}
