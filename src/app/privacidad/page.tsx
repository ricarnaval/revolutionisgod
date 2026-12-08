import type { Metadata } from "next";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = { title: "Política de privacidad" };

const h2 = "font-outfit mt-8 text-xl font-bold text-gold";
const p = "mt-3 leading-relaxed text-cream/75";
const li = "mt-2 text-cream/75";

export default function PrivacidadPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-14 sm:px-6">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-marker text-4xl text-gold sm:text-5xl">Política de privacidad</h1>
          <p className={p}>
            <strong>Última actualización: diciembre de 2026.</strong> Este es un borrador pendiente de
            revisión legal y de incorporar los datos definitivos del responsable del tratamiento.
          </p>

          <h2 className={h2}>1. Responsable del tratamiento</h2>
          <p className={p}>
            Revolution is GOD (comunidad cristiana juvenil). Datos de contacto: info@revolutionisgood.es.
            <em> Pendiente de completar: denominación legal, NIF y domicilio.</em>
          </p>

          <h2 className={h2}>2. Datos que tratamos y finalidad</h2>
          <ul className="mt-3 flex flex-col gap-1 list-disc pl-5">
            <li className={li}>
              <strong>Gestión de reservas:</strong> nombre, apellidos, correo electrónico, teléfono y
              fecha de nacimiento (cuando sea necesario por las condiciones de acceso del evento). Se
              utilizan exclusivamente para gestionar la reserva, la entrada y la comunicación del evento.
            </li>
            <li className={li}>
              <strong>Pagos presenciales:</strong> registro del estado del pago (pendiente, confirmado)
              y del importe abonado en taquilla.
            </li>
            <li className={li}>
              <strong>Comunidad cristiana (opcional):</strong> la pertenencia a una comunidad puede
              revelar creencias religiosas. Se trata de datos especialmente protegidos: solo se guardan
              con consentimiento explícito e independiente, en tablas separadas con acceso restringido,
              nunca se condiciona la reserva a facilitarla y no se usan para publicidad ni perfilado.
              Puedes retirar el consentimiento en cualquier momento.
            </li>
            <li className={li}>
              <strong>Consentimiento de contacto:</strong> indicas de forma obligatoria si deseas o no
              recibir mensajes por correo electrónico de la comunidad.
            </li>
            <li className={li}>
              <strong>Lista de espera:</strong> correo electrónico, para avisarte si se liberan plazas.
            </li>
          </ul>

          <h2 className={h2}>3. Base jurídica</h2>
          <p className={p}>
            La ejecución de la reserva (art. 6.1.b RGPD), el consentimiento explícito para los datos de
            comunidad y las comunicaciones por correo (art. 6.1.a y 9.2.a RGPD) y el interés legítimo
            para la seguridad del evento (art. 6.1.f RGPD).
          </p>

          <h2 className={h2}>4. Conservación</h2>
          <p className={p}>
            Los datos de reservas y asistentes se conservan mientras sean necesarios para la gestión de
            los eventos y, posteriormente, durante los plazos legales aplicables. Los consentimientos
            retirados se eliminan o anonimizan.
          </p>

          <h2 className={h2}>5. Destinatarios</h2>
          <p className={p}>
            No cedemos datos a terceros salvo obligación legal. Los proveedores técnicos (alojamiento
            web Vercel, base de datos Supabase, envío de correos Resend) actúan como encargados del
            tratamiento con contratos conformes al art. 28 RGPD.
          </p>

          <h2 className={h2}>6. Derechos</h2>
          <p className={p}>
            Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y
            portabilidad escribiendo a info@revolutionisgood.es. También puedes retirar cualquier
            consentimiento en el mismo correo. Si consideras que no se han atendido tus derechos,
            puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).
          </p>

          <h2 className={h2}>7. Menores de edad</h2>
          <p className={p}>
            Los eventos pueden tener restricciones de edad. La fecha de nacimiento solo se consulta en
            esos casos y su acceso está limitado al perfil de superadministrador. Para menores, se
            requerirá la autorización de quien ostente la patria potestad cuando resulte aplicable.
          </p>

          <h2 className={h2}>8. Seguridad</h2>
          <p className={p}>
            Aplicamos medidas técnicas y organizativas apropiadas: cifrado en tránsito, control de
            acceso por roles, registro de acciones administrativas y tokens de entrada aleatorios no
            reversibles. Nunca solicitamos datos bancarios por correo.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
