"use client";

import { Printer, Download } from "lucide-react";

export function SaveButtons({ pdfUrl }: { pdfUrl: string }) {
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
      <a
        href={pdfUrl}
        download
        className="font-outfit inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-night gold-glow"
      >
        <Download size={16} aria-hidden /> Descargar entrada en PDF
      </a>
      <button
        type="button"
        onClick={() => window.print()}
        className="font-outfit inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-cream/80 hover:border-gold hover:text-gold"
      >
        <Printer size={16} aria-hidden /> Imprimir
      </button>
    </div>
  );
}
