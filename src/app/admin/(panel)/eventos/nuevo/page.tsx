
export const instant = false;
import { createEvent } from "@/lib/admin/actions";
import { EventForm } from "@/components/admin/event-form";
import { CATEGORIES } from "@/lib/events";

export default function AdminNuevoEventoPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="font-outfit text-3xl font-bold text-cream">Nuevo evento</h1>
      <p className="mt-1 text-sm text-cream/60">Los borradores no se publican en la web</p>
      <div className="mt-8 rounded-2xl border border-white/10 bg-navy/40 p-6">
        <EventForm action={createEvent} categories={CATEGORIES} />
      </div>
    </div>
  );
}

