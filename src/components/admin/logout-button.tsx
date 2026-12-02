"use client";

import { LogOut } from "lucide-react";
import { logout } from "@/lib/auth/actions";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={logout}>
      <button
        type="submit"
        className={
          compact
            ? "font-outfit inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-cream/75 hover:border-gold hover:text-gold"
            : "font-outfit inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-cream/75 transition-colors hover:border-gold hover:text-gold"
        }
      >
        <LogOut size={15} aria-hidden /> Cerrar sesión
      </button>
    </form>
  );
}
