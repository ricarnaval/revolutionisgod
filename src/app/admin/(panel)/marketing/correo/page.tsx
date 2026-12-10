import { getSession } from "@/lib/auth/actions";
import { getSupabaseService } from "@/lib/supabase/server";
import { mockEvents } from "@/lib/data/mock-events";
import { MarketingCorreo } from "@/components/admin/marketing-correo";

export default async function AdminMarketingCorreoPage() {
  await getSession();
  const service = getSupabaseService();

  let eventos: { slug: string; name: string }[] = [];
  if (service) {
    const { data } = await service.from("events").select("slug,name").order("date");
    if (data) eventos = data.map((e) => ({ slug: String(e.slug), name: String(e.name) }));
  }
  if (eventos.length === 0) eventos = mockEvents.map((e) => ({ slug: e.slug, name: e.name }));

  return (
    <div className="max-w-3xl">
      <h1 className="font-outfit text-3xl font-bold text-cream">Correo promocional</h1>
      <p className="mt-1 text-sm text-cream/60">
        Campañas personalizadas desde info@revolutionisgod.es
      </p>
      <div className="mt-6">
        <MarketingCorreo eventos={eventos} />
      </div>
    </div>
  );
}
