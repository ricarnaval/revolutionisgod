
export const instant = false;
import { getSession } from "@/lib/auth/actions";

export default async function Page() {
  await getSession();
  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Configuración</h1>
      <p className="mt-2 max-w-xl text-cream/60">Sección disponible en próximas iteraciones. Se activará al conectar la base de datos y el escáner.</p>
    </div>
  );
}

