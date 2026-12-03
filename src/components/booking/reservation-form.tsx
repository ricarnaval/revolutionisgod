"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2, ShieldCheck, Users } from "lucide-react";
import { createReservation } from "@/lib/reservations/actions";
import {
  reservationSchema,
  COMMUNITIES,
  type ReservationFormValues,
} from "@/lib/validation/reservation";

const NEEDS_CONSENT = ["Otra comunidad", "Hakuna", "Effetá", "Life Teen", "Emaús", "Alpha", "Camino Neocatecumenal", "Grupo parroquial"];

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";
const label = "font-outfit mb-1.5 block text-sm font-semibold text-cream/85";
const errorP = "mt-1.5 text-sm text-red-300";

export function ReservationForm({ slug, priceCents }: { slug: string; priceCents: number }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormValues, unknown, Parameters<typeof createReservation>[1]>({
    resolver: zodResolver(reservationSchema),
    defaultValues: { personas: [{}] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "personas" });
  const personas = watch("personas");
  const comunidad = watch("comunidad");
  const needsConsent = comunidad ? NEEDS_CONSENT.includes(comunidad) : false;
  const isOtra = comunidad === "Otra comunidad";
  const total = priceCents * (personas?.length ?? 1);

  const onSubmit = async (data: Parameters<typeof createReservation>[1]) => {
    setServerError(null);
    const result = await createReservation(slug, data);
    if (!result.ok) setServerError(result.error);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <p className="font-outfit inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-sm font-semibold text-gold">
        <Users size={17} aria-hidden />
        Datos de cada asistente. Teléfono y correo son obligatorios para cada persona.
      </p>

      {fields.map((field, index) => (
        <fieldset key={field.id} className="rounded-2xl border border-white/10 bg-plum/15 p-5">
          <legend className="font-marker px-2 text-lg text-gold">
            Asistente {index + 1}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`nombre-${index}`} className={label}>Nombre</label>
              <input id={`nombre-${index}`} {...register(`personas.${index}.nombre`)} className={input} autoComplete="given-name" />
              {errors.personas?.[index]?.nombre && (
                <p className={errorP} role="alert">{errors.personas[index]?.nombre?.message}</p>
              )}
            </div>
            <div>
              <label htmlFor={`apellidos-${index}`} className={label}>Apellidos</label>
              <input id={`apellidos-${index}`} {...register(`personas.${index}.apellidos`)} className={input} autoComplete="family-name" />
              {errors.personas?.[index]?.apellidos && (
                <p className={errorP} role="alert">{errors.personas[index]?.apellidos?.message}</p>
              )}
            </div>
            <div>
              <label htmlFor={`email-${index}`} className={label}>Correo electrónico</label>
              <input id={`email-${index}`} type="email" {...register(`personas.${index}.email`)} className={input} autoComplete="email" />
              {errors.personas?.[index]?.email && (
                <p className={errorP} role="alert">{errors.personas[index]?.email?.message}</p>
              )}
            </div>
            <div>
              <label htmlFor={`telefono-${index}`} className={label}>Teléfono</label>
              <input id={`telefono-${index}`} type="tel" {...register(`personas.${index}.telefono`)} className={input} autoComplete="tel" />
              {errors.personas?.[index]?.telefono && (
                <p className={errorP} role="alert">{errors.personas[index]?.telefono?.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`fechaNacimiento-${index}`} className={label}>
                Fecha de nacimiento (opcional)
              </label>
              <input
                id={`fechaNacimiento-${index}`}
                type="date"
                {...register(`personas.${index}.fechaNacimiento`)}
                className={input}
              />
              {errors.personas?.[index]?.fechaNacimiento && (
                <p className={errorP} role="alert">{errors.personas[index]?.fechaNacimiento?.message}</p>
              )}
            </div>
          </div>
          {fields.length > 1 && (
            <button
              type="button"
              onClick={() => remove(index)}
              className="font-outfit mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 hover:text-red-200"
            >
              <Trash2 size={13} aria-hidden /> Quitar este asistente
            </button>
          )}
        </fieldset>
      ))}

      {fields.length < 6 && (
        <button
          type="button"
          onClick={() => append({} as never)}
          className="font-outfit inline-flex items-center justify-center gap-2 rounded-full border border-gold/60 px-6 py-3 text-sm font-bold text-gold hover:bg-gold hover:text-night"
        >
          <Plus size={16} aria-hidden /> Añadir otro asistente
        </button>
      )}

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

      {total > 0 && (
        <p className="font-outfit text-center text-lg text-cream/85">
          Total a pagar en la puerta:{" "}
          <span className="font-bold text-gold">{(total / 100).toFixed(2).replace(".", ",")} €</span>
        </p>
      )}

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
        Sin registro. Solo usamos tus datos para gestionar las entradas.
      </p>
    </form>
  );
}
