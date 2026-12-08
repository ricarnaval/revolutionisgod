import type { Metadata } from "next";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = { title: "Política de cookies" };

const h2 = "font-outfit mt-8 text-xl font-bold text-gold";
const p = "mt-3 leading-relaxed text-cream/75";

export default function CookiesPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-14 sm:px-6">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-marker text-4xl text-gold sm:text-5xl">Política de cookies</h1>
          <p className={p}>
            <strong>Última actualización: diciembre de 2026.</strong> Borrador pendiente de revisión
            legal.
          </p>

          <h2 className={h2}>1. Qué son</h2>
          <p className={p}>
            Las cookies son pequeños archivos que se guardan en tu dispositivo al navegar. Esta web
            hace un uso mínimo de ellas.
          </p>

          <h2 className={h2}>2. Cookies que utilizamos</h2>
          <ul className="mt-3 flex flex-col gap-1 list-disc pl-5">
            <li className="mt-2 text-cream/75">
              <strong>Técnicas (necesarias):</strong> la sesión del panel de administración utiliza una
              cookie estrictamente necesaria (<code>rig_admin_session</code>) para mantener la sesión
              del personal autorizado. No rastrea ni contiene datos de asistentes.
            </li>
            <li className="mt-2 text-cream/75">
              <strong>De terceros (servicios técnicos):</strong> Vercel y Supabase pueden establecer
              cookies estrictamente necesarias para el funcionamiento y la seguridad de la plataforma.
              No se utilizan con fines publicitarios.
            </li>
          </ul>
          <p className={p}>
            <strong>No utilizamos cookies de publicidad, analítica de terceros ni seguimiento</strong>
            en las páginas de reserva.
          </p>

          <h2 className={h2}>3. Gestión</h2>
          <p className={p}>
            Puedes eliminar o bloquear las cookies desde la configuración de tu navegador. El bloqueo
            de cookies técnicas puede impedir el acceso al panel de administración.
          </p>

          <h2 className={h2}>4. Más información</h2>
          <p className={p}>
            Consulta la Política de privacidad o escríbenos a info@revolutionisgood.es.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
