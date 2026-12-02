"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/eventos", label: "Eventos" },
  { href: "/quienes-somos", label: "Quiénes somos" },
  { href: "/#planes", label: "Planes" },
  { href: "/contacto", label: "Contacto" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "bg-night/90 backdrop-blur-md" : "bg-night/60 backdrop-blur-sm"
      } border-b border-white/5`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Revolution is GOD â€” inicio">
          <span className="rounded-full bg-cream p-1 ring-2 ring-gold/70">
            <Image
              src="/branding/logo-rg.png"
              alt="Logotipo Revolution is GOD"
              width={40}
              height={40}
              priority
            />
          </span>
          <span className="font-outfit text-sm font-semibold uppercase tracking-widest text-cream sm:text-base">
            Revolution <span className="text-gold">is GOD</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegación principal">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-outfit text-sm font-medium text-cream/80 transition-colors hover:text-gold"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href="https://www.instagram.com"
            aria-label="Instagram de Revolution is GOD"
            className="text-cream/70 transition-colors hover:text-gold"
          >
            <InstagramIcon size={20} />
          </a>
          <Link
            href="/eventos"
            className="font-outfit rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night transition-transform hover:scale-105 gold-glow"
          >
            Reserva tu entrada
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-2 text-cream md:hidden"
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-white/5 bg-night px-4 pb-6 pt-2 md:hidden"
          aria-label="Navegación móvil"
        >
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 font-outfit text-lg font-medium text-cream/90 hover:bg-white/5 hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-3 px-3">
            <a
              href="https://www.instagram.com"
              aria-label="Instagram de Revolution is GOD"
              className="text-cream/70"
            >
              <InstagramIcon size={22} />
            </a>
            <Link
              href="/eventos"
              onClick={() => setOpen(false)}
              className="font-outfit rounded-full bg-gold px-6 py-3 text-base font-semibold text-night gold-glow"
            >
              Reserva tu entrada
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
