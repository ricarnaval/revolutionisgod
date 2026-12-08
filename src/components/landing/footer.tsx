import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy/40 px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-cream p-1 ring-2 ring-gold/70">
              <Image
                src="/branding/logo-rg.png"
                alt="Logotipo Revolution is GOD"
                width={44}
                height={44}
              />
            </span>
            <span className="font-outfit font-bold uppercase tracking-widest text-cream">
              Revolution <span className="text-gold">is GOD</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-cream/60">
            Somos una comunidad de{" "}
            <span className="font-semibold text-gold">jóvenes cristianos</span> con ganas de
            revolucionar. Organizamos quedadas, fiestas, voluntariados y muchos otros planes para
            crear nuevas amistades y disfrutar juntos. Siempre con GOD en el centro.
          </p>
        </div>

        <nav aria-label="Enlaces de navegación">
          <h3 className="font-outfit mb-4 text-sm font-bold uppercase tracking-widest text-gold">
            Navegación
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-cream/70">
            <li><Link href="/" className="hover:text-gold">Inicio</Link></li>
            <li><Link href="/eventos" className="hover:text-gold">Eventos</Link></li>
            <li><Link href="/contacto" className="hover:text-gold">Contacto</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-outfit mb-4 text-sm font-bold uppercase tracking-widest text-gold">
            Contacto
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-cream/70">
            <li className="inline-flex items-center gap-2">
              <Mail size={15} aria-hidden /> info@revolutionisgood.es
            </li>
            <li className="inline-flex items-center gap-2">
              <InstagramIcon size={15} aria-hidden /> @revolution_is_god
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin size={15} aria-hidden /> Madrid, España
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-outfit mb-4 text-sm font-bold uppercase tracking-widest text-gold">
            Legal
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-cream/70">
            <li><Link href="/privacidad" className="hover:text-gold">Política de privacidad</Link></li>
            <li><Link href="/aviso-legal" className="hover:text-gold">Aviso legal</Link></li>
            <li><Link href="/cookies" className="hover:text-gold">Política de cookies</Link></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-6 text-center text-xs text-cream/40">
        © 2026 Revolution is GOD. Todos los derechos reservados.
      </div>
    </footer>
  );
}
