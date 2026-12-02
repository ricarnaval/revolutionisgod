import { getSession } from "@/lib/auth/actions";
import { mockEvents } from "@/lib/data/mock-events";
import { Scanner } from "@/components/admin/scanner";

export default async function Page() {
  const session = await getSession();
  const events = mockEvents
    .filter((e) => e.status !== "borrador" && e.status !== "archivado")
    .map((e) => ({ slug: e.slug, name: e.name }));

  if (session?.role === "GESTOR") {
    return (
      <div>
        <h1 className="font-outfit text-3xl font-bold text-cream">Escáner QR</h1>
        <p className="mt-2 max-w-xl text-cream/60">Tu rol no permite validar entradas.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-outfit text-3xl font-bold text-cream">Escáner QR</h1>
      <p className="mt-1 mb-8 text-sm text-cream/60">Validación de entradas en el acceso</p>
      <Scanner events={events} />
    </div>
  );
}
