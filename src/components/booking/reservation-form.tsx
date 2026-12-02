"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { createReservation } from "@/lib/reservations/actions";
import {
  reservationSchema,
  COMMUNITIES,
  type ReservationInput,
  type ReservationFormValues,
} from "@/lib/validation/reservation";

const NEEDS_CONSENT = ["Otra comunidad", "Hakuna", "Effetá", "Life Teen", "Emaús", "Alpha", "Camino Neocatecumenal", "Grupo parroquial"];

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";
const errorP = "mt-1.5 text-sm text-red-300";

export function ReservationForm({ slug, priceLabel }: { slug: string; priceLabel: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormValues, unknown, ReservationInput>({
    resolver: zodResolver(reservationSchema),
    defaultValues: { cantidad: 1, comunidad: "Prefiero no responder" },
  });

  const comunidad = watch("comunidad");
  const needsConsent = comunidad ? NEEDS_CONSENT.includes(comunidad) : false;
  const isOtra = comunidad === "Otra comunidad";

  const onSubmit = async (data: ReservationInput) => {
    setServerError(null);
    const result = await createReservation(slug, data);
    if (!result.ok) setServerError(result.error);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className={label}>Nombre</label>
          <input id="nombre" {...register("nombre")} className={input} autoComplete="given-name" />
          {errors.nombre && <p className={errorP} role="alert">{errors.nombre.message}</p>}
        </div>
        <div>
          <label htmlFor="apellidos" className={label}>Apellidos</label>
          <input id="apellidos" {...register("apellidos")} className={input} autoComplete="family-name" />
          {errors.apellidos && <p className={errorP} role="alert">{errors.apellidos.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="email" className={label}>Correo electrónico</label>
        <input id="email" type="email" {...register("email")} className={input} autoComplete="email" />
        {errors.email && <p className={errorP} role="alert">{errors.email.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="telefono" className={label}>Teléfono (opcional)</label>
          <input id="telefono" type="tel" {...register("telefono")} className={input} autoComplete="tel" />
          {errors.telefono && <p className={errorP} role="alert">{errors.telefono.message}</p>}
        </div>
        <div>
          <label htmlFor="fechaNacimiento" className={label}>Fecha de nacimiento (opcional)</label>
          <input id="fechaNacimiento" type="date" {...register("fechaNacimiento")} className={input} />
          {errors.fechaNacimiento && <p className={errorP} role="alert">{errors.fechaNacimiento.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="cantidad" className={label}>Número de entradas</label>
        <select id="cantidad" {...register("cantidad")} className={input}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>{n} {n === 1 ? "entrada" : "entradas"} · {priceLabel}</option>
          ))}
        </select>
        {errors.cantidad && <p className={errorP} role="alert">{errors.cantidad.message}</p>}
      </div>

      <div className="rounded-2xl border border-white/10 bg-plum/15 p-5">
        <label htmlFor="comunidad" className={label}>
          Tu comunidad cristiana <span className="text-cream/50">(completamente opcional)</span>
        </label>
        <select id="comunidad" {...register("comunidad")} className={input}>
          {COMMUNITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {isOtra && (
          <div className="mt-4">
            <label htmlFor="otraComunidad" className={label}>¿A qué comunidad perteneces?</label>
            <input id="otraComunidad" {...register("otraComunidad")} className={input} />
          </div>
        )}
        {needsConsent && (
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-cream/75">
            <input
              type="checkbox"
              {...register("consentimientoComunidad")}
              className="mt-1 h-5 w-5 accent-[#FFCA36]"
            />
            <span>
              Consiento de forma explícita y voluntaria que Revolution is GOD guarde esta información
              para organizarse por comunidades. Puedo retirar este consentimiento en cualquier momento.
              No es necesario para reservar.
            </span>
          </label>
        )}
      </div>

      {serverError && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="font-outfit inline-flex items-center justify-center gap-2 rounded-full bg-gold py-4 text-base font-bold text-night transition-transform hover:scale-[1.02] gold-glow disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={20} className="animate-spin" aria-hidden /> Reservando…
          </>
        ) : (
          "Confirmar mi reserva"
        )}
      </button>

      <p className="inline-flex items-center justify-center gap-2 text-center text-xs text-cream/50">
        <ShieldCheck size={15} className="text-gold" aria-hidden />
        Sin registro. Solo usamos tus datos para gestionar tu entrada.
      </p>
    </form>
  );
}
