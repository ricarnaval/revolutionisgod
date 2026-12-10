import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  HeartHandshake,
  ScanLine,
  BarChart3,
  UserCog,
  Megaphone,
  Settings,
} from "lucide-react";
import { getSession } from "@/lib/auth/actions";
import { LogoutButton } from "@/components/admin/logout-button";

export const instant = false;

const MENU = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/eventos", label: "Eventos", icon: CalendarDays },
  { href: "/admin/reservas", label: "Reservas", icon: Ticket },
  { href: "/admin/asistentes", label: "Asistentes", icon: Users },
  { href: "/admin/comunidades", label: "Comunidades", icon: HeartHandshake },
  { href: "/admin/escaner", label: "Escáner QR", icon: ScanLine },
  { href: "/admin/estadisticas", label: "Estadísticas", icon: BarChart3 },
  { href: "/admin/usuarios", label: "Usuarios", icon: UserCog },
  { href: "/admin/marketing", label: "Marketing", icon: Megaphone },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-dvh bg-night">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-navy/50 lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-5 py-5">
          <span className="rounded-full bg-cream p-1 ring-2 ring-gold/70">
            <Image src="/branding/logo-rg.png" alt="Logotipo RG" width={38} height={38} />
          </span>
          <span className="font-outfit text-sm font-bold uppercase tracking-widest text-cream">
            Revolution <span className="text-gold">is GOD</span>
          </span>
        </Link>
        <nav className="flex-1 px-3" aria-label="Menú de administración">
          <ul className="flex flex-col gap-1">
            {MENU.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-cream/75 transition-colors hover:bg-white/5 hover:text-gold"
                >
                  <Icon size={18} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="text-xs text-cream/50">{session.email}</p>
          <p className="font-outfit mb-3 text-xs font-bold uppercase tracking-wider text-gold">
            {session.role}
          </p>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-night/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="rounded-full bg-cream p-0.5 ring-1 ring-gold/70">
              <Image src="/branding/logo-rg.png" alt="Logotipo RG" width={30} height={30} />
            </span>
            <span className="font-outfit text-xs font-bold uppercase tracking-widest text-cream">Panel</span>
          </Link>
          <LogoutButton compact />
        </header>

        <div className="lg:hidden border-b border-white/10 bg-navy/40 px-3 py-2">
          <nav aria-label="Menú de administración móvil" className="overflow-x-auto">
            <ul className="flex gap-1 whitespace-nowrap">
              {MENU.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-cream/75 hover:border-gold hover:text-gold"
                  >
                    <Icon size={14} aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <main className="flex-1 px-4 py-8 sm:px-8">{children}</main>
      </div>
        </div>
  );
}

