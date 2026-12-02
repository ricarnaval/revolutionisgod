"use client";

import { useState } from "react";
import { Loader2, LogIn, Eye, EyeOff } from "lucide-react";
import { login } from "@/lib/auth/actions";

const input =
  "w-full rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);

  return (
    <form
      action={async (fd: FormData) => {
        setPending(true);
        setError(null);
        const result = await login(fd);
        if (result && !result.ok) {
          setError(result.error);
          setPending(false);
        }
      }}
      className="flex flex-col gap-4"
    >
      <div>
        <label htmlFor="email" className="font-outfit mb-1.5 block text-sm font-semibold text-cream/85">
          Correo electrónico
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className="font-outfit mb-1.5 block text-sm font-semibold text-cream/85">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            className={`${input} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/40 hover:text-gold"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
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
        {pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <LogIn size={18} aria-hidden />}
        Entrar
      </button>
      <p className="text-center text-xs text-cream/40">
        Acceso restringido. Solo personal autorizado.
      </p>
    </form>
  );
}
