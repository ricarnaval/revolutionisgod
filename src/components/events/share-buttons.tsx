"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

export function ShareButtons({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const [nativeShare, setNativeShare] = useState(false);

  const shareRef = (node: HTMLElement | null) => {
    if (!node || url) return;
    setUrl(window.location.href);
    setNativeShare(typeof navigator.share === "function");
  };

  const message = `¡Te apuntas a ${name}? 🎉`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: message, url });
      } catch {
        /* cancelado por el usuario */
      }
    }
  };

  const btn =
    "font-outfit inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-cream/85 transition-colors hover:border-gold hover:text-gold";

  return (
    <div ref={shareRef} className="flex flex-wrap items-center gap-3">
      <h2 className="font-outfit mr-2 text-2xl font-bold text-cream">Compartir</h2>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        <MessageCircle size={17} aria-hidden /> WhatsApp
      </a>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        {copied ? <Check size={17} className="text-green-400" aria-hidden /> : <Copy size={17} aria-hidden />}
        {copied ? "¡Enlace copiado!" : "Copiar enlace"}
      </button>
      {nativeShare && (
        <button type="button" onClick={share} className={btn}>
          <Share2 size={17} aria-hidden /> Compartir
        </button>
      )}
    </div>
  );
}
