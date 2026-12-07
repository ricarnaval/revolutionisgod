"use client";

import { useCallback, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import { Camera, CameraOff, Loader2, Keyboard, CreditCard } from "lucide-react";
import { scanTicket, confirmPaymentAtDoor, type ScanResult } from "@/lib/admin/scan-actions";

const RESULT_STYLES: Record<string, string> = {
  valid: "border-green-500 bg-green-500/15 text-green-200",
  used: "border-orange-500 bg-orange-500/15 text-orange-200",
  invalid: "border-red-500 bg-red-500/15 text-red-200",
  pendiente_pago: "border-gold bg-gold/15 text-gold",
};

const RESULT_LABELS: Record<string, string> = {
  valid: "VERDE · Acceso autorizado",
  used: "NARANJA · Entrada ya utilizada",
  invalid: "ROJO · Entrada no válida",
  pendiente_pago: "PENDIENTE DE PAGO · Cobrar en taquilla",
};

export function Scanner({ events }: { events: { slug: string; name: string }[] }) {
  const [eventSlug, setEventSlug] = useState(events[0]?.slug ?? "");
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scannedToken, setScannedToken] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [history, setHistory] = useState<ScanResult[]>([]);
  const readerRef = useRef<BrowserQRCodeReader | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);

  const handleCode = useCallback(
    async (code: string) => {
      if (busy) return;
      setBusy(true);
      const r = await scanTicket(eventSlug, code);
      setResult(r);
      setScannedToken(r.ok ? code : null);
      if (r.ok && r.status) {
        setHistory((h) => [r as ScanResult, ...h].slice(0, 20));
      }
      if (navigator.vibrate) navigator.vibrate(r.ok && r.status === "valid" ? 200 : [80, 60, 80]);
      setBusy(false);
    },
    [busy, eventSlug],
  );

  const confirmPayment = async () => {
    if (!scannedToken || busy) return;
    setBusy(true);
    const r = await confirmPaymentAtDoor(scannedToken);
    setResult(r);
    setScannedToken(null);
    if (r.ok && r.status) {
      setHistory((h) => [r as ScanResult, ...h].slice(0, 20));
    }
    if (navigator.vibrate) navigator.vibrate(200);
    setBusy(false);
  };

  const start = async () => {
    try {
      setScanning(true);
      setResult(null);
      const reader = new BrowserQRCodeReader();
      readerRef.current = reader;
      const controls = await reader.decodeFromVideoDevice(undefined, "scanner-video", (r) => {
        const text = r?.getText();
        if (text) {
          void handleCode(text);
          void controlsRef.current?.stop();
          setScanning(false);
        }
      });
      controlsRef.current = controls;
    } catch {
      setResult({
        ok: false,
        error: "No se pudo abrir la cámara. Comprueba permisos o usa la entrada manual.",
      });
      setScanning(false);
    }
  };

  const stop = () => {
    controlsRef.current?.stop();
    setScanning(false);
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
        <label htmlFor="evento" className="font-outfit mb-1.5 block text-sm font-semibold text-cream/85">
          Evento
        </label>
        <select
          id="evento"
          value={eventSlug}
          onChange={(e) => {
            stop();
            setEventSlug(e.target.value);
            setResult(null);
          }}
          className="w-full rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
        >
          {events.map((e) => (
            <option key={e.slug} value={e.slug}>{e.name}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-black">
        <video id="scanner-video" className="aspect-square w-full object-cover" muted playsInline />
      </div>

      <div className="mt-4 flex gap-3">
        {scanning ? (
          <button
            type="button"
            onClick={stop}
            className="font-outfit inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-red-400/50 py-3.5 font-bold text-red-300"
          >
            <CameraOff size={18} aria-hidden /> Detener
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void start()}
            disabled={!eventSlug || busy}
            className="font-outfit inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-bold text-night gold-glow disabled:opacity-50"
          >
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Camera size={18} aria-hidden />}
            Escanear
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleCode(manual);
          setManual("");
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="Código manual si la cámara falla"
          aria-label="Introducir código manualmente"
          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-night/60 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          disabled={!manual.trim() || busy}
          aria-label="Validar código manual"
          className="rounded-xl border border-white/15 px-4 text-cream/75 hover:border-gold hover:text-gold disabled:opacity-50"
        >
          <Keyboard size={18} aria-hidden />
        </button>
      </form>

      {result && (
        <div
          role="status"
          className={`font-outfit mt-5 rounded-2xl border-2 p-5 ${RESULT_STYLES[result.status ?? "invalid"] ?? "border-red-500 bg-red-500/15 text-red-200"}`}
        >
          <p className="text-sm font-bold uppercase tracking-wider">
            {RESULT_LABELS[result.status ?? "invalid"]}
          </p>
          {result.attendeeName && <p className="mt-2 text-xl font-extrabold text-cream">{result.attendeeName}</p>}
          {result.eventName && <p className="text-sm text-cream/70">{result.eventName}</p>}
          {result.message && <p className="mt-2 text-sm">{result.message}</p>}
          {result.time && <p className="mt-2 text-xs opacity-70">Hora de acceso: {result.time}</p>}

          {result.status === "pendiente_pago" && scannedToken && (
            <button
              type="button"
              onClick={() => void confirmPayment()}
              disabled={busy}
              className="font-outfit mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-bold text-night disabled:opacity-60"
            >
              {busy ? <Loader2 size={17} className="animate-spin" aria-hidden /> : <CreditCard size={17} aria-hidden />}
              Confirmar pago
            </button>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6">
          <h3 className="font-outfit text-sm font-bold uppercase tracking-wider text-cream/60">
            Últimos escaneos
          </h3>
          <ul className="mt-3 flex flex-col gap-2">
            {history.map((h, i) => (
              <li
                key={`${h.time}-${i}`}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${RESULT_STYLES[h.status ?? "invalid"]}`}
              >
                <span className="font-semibold text-cream">{h.attendeeName}</span>
                <span className="text-xs">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
