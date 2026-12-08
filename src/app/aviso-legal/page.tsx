import type { Metadata } from "next";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = { title: "Aviso legal" };

const h2 = "font-outfit mt-8 text-xl font-bold text-gold";
const p = "mt-3 leading-relaxed text-cream/75";

export default function AvisoLegalPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-14 sm:px-6">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-marker text-4xl text-gold sm:text-5xl">Aviso legal</h1>
          <p className={p}>
            <strong>Última actualización: diciembre de 2026.</strong> Borrador pendiente de revisión
            legal y de incorporar los datos definitivos del titular.
          </p>

          <h2 className={h2}>1. Titular</h2>
          <p className={p}>
            Revolution is GOD (comunidad cristiana juvenil). Correo: info@revolutionisgood.es.
            <em> Pendiente de completar: denominación legal, NIF y domicilio.</em>
          </p>

          <h2 className={h2}>2. Objeto</h2>
          <p className={p}>
            Esta web permite conocer la comunidad, consultar eventos y gestionar la reserva de
            entradas. La compra de entradas se realiza sin registro previo y el pago es presencial, en
            efectivo, en taquilla.
          </p>

          <h2 className={h2}>3. Condiciones de uso</h2>
          <p className={p}>
            El usuario se compromete a hacer un uso adecuado de la web y a facilitar datos veraces en
            las reservas. Está prohibido utilizar la web para actividades ilícitas o lesivas.
          </p>

          <h2 className={h2}>4. Reservas y cancelaciones</h2>
          <p className={p}>
            La reserva confirma la plaza de forma provisional hasta el pago presencial en taquilla,
            que activa definitivamente la entrada. La organización puede cancelar una reserva
            (notificándolo por correo) y liberará la plaza. Las entradas son personales e
            intransferibles y se validan una única vez mediante código QR.
          </p>

          <h2 className={h2}>5. Propiedad intelectual</h2>
          <p className={p}>
            Los contenidos, logotipo, textos e imágenes de esta web son propiedad de Revolution is GOD
            y no pueden utilizarse sin autorización.
          </p>

          <h2 className={h2}>6. Responsabilidad</h2>
          <p className={p}>
            Revolution is GOD no se responsabiliza de los daños derivados de interrupciones del
            servicio, virus u otras causas ajenas a su control razonable.
          </p>

          <h2 className={h2}>7. Legislación</h2>
          <p className={p}>
            Esta página se rige por la legislación española. Para cualquier controversia serán
            competentes los juzgados de Madrid capital, salvo fuero imperativo distinto.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
