import type { Metadata } from "next";
import { Mail, MapPin, Clock } from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { ContactForm } from "@/components/landing/contact-form";
import { InstagramIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Contacta con la comunidad Revolution is GOD: propuestas, dudas y colaboraciones.",
};

export default function ContactoPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-marker text-4xl text-gold sm:text-5xl">Contacto</h1>
          <p className="mt-3 max-w-2xl text-cream/75">
            ¿Quieres proponer un plan, colaborar en la próxima fiesta o simplemente preguntar algo?
            Escríbenos y te respondemos.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="rounded-2xl border border-white/10 bg-navy/40 p-6 sm:p-8">
              <ContactForm />
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-plum/15 p-6">
              <h2 className="font-outfit text-lg font-bold text-gold">Revolution is GOD</h2>
              <ul className="mt-4 flex flex-col gap-4 text-sm text-cream/80">
                <li className="inline-flex items-start gap-3">
                  <Mail size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  <a href="mailto:info@revolutionisgood.es" className="hover:text-gold">
                    info@revolutionisgood.es
                  </a>
                </li>
                <li className="inline-flex items-start gap-3">
                  <InstagramIcon size={17} className="mt-0.5 shrink-0 text-gold" />
                  <a
                    href="https://www.instagram.com/revolution_is_god"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold"
                  >
                    @revolution_is_god
                  </a>
                </li>
                <li className="inline-flex items-start gap-3">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  Madrid, España
                </li>
                <li className="inline-flex items-start gap-3">
                  <Clock size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  Respondemos en 24–48 h
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
