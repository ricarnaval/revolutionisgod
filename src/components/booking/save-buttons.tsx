"use client";

import { Printer, Download } from "lucide-react";

export function SaveButtons({ url }: { url: string }) {
  const copy = async () => {
    await navigator.clipboard.writeText(url);
  };

  return (
    <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="font-outfit inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-night gold-glow"
      >
        <Download size={16} aria-hidden /> Guardar entrada (PDF)
      </button>
      <button
        type="button"
        onClick={() => void copy()}
        className="font-outfit inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-cream/80 hover:border-gold hover:text-gold"
      >
        <Printer size={16} aria-hidden /> Copiar enlace
      </button>
    </div>
  );
}
