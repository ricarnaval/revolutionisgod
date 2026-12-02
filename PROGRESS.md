# PROGRESS.md — Revolution is GOD

## FASE 1 — Inicialización y diseño ✅
- [x] Proyecto Next.js 16 + TS + Tailwind 4 inicializado (create-next-app).
- [x] Dependencias: motion, lucide-react, zod, react-hook-form.
- [x] Tokens de identidad visual en globals.css (`night, navy, plum, violet, gold, cream`).
- [x] Tipografías: Permanent Marker / Outfit / Inter (next/font).
- [x] Logotipo RG original integrado: `public/branding/logo-rg.png` (fondo blanco eliminado con System.Drawing) + favicon `src/app/icon.png`.
- [x] Hero con foto real `public/images/hero-jovenes.png` (referencias/juventud.png).
- [x] Landing: Header sticky + hamburguesa, Hero, Ticket countdown, Próximos eventos, Quiénes somos, Instagram, Footer.
- [x] Páginas placeholder: /eventos, /quienes-somos, /contacto, /privacidad, /aviso-legal, /cookies.
- [x] Responsive móvil + `prefers-reduced-motion`.
- [x] `npm run build` y `npm run lint` OK. Commit `11dbab4`.

## Decisiones técnicas
- `cacheComponents: true` activo: sin `new Date()` en render de servidor (footer usa año fijo; filtros de mock usan `TODAY` fijo hasta conectar DB).
- lucide-react ya no incluye iconos de marca: `InstagramIcon` propio en `src/components/ui/icons.tsx`.
- Datos mock en `src/lib/data/mock-events.ts`. Evento destacado real: Navidad solidaria 26/12/2026, 19:00–00:00, Seven Arroyomolinos, entrada solidaria 20 €, aforo 300 provisional, reservas abiertas; cartel `public/images/fiestadia26.png`. Resto de eventos ficticios de desarrollo.
- Imágenes y logotipo: placeholders SVG marcados "PROVISIONAL" en `public/images/` y `public/branding/`.

## Errores pendientes
- (ninguno)

## FASE 3 — Eventos ✅
- [x] /eventos: buscador + filtros (categoría, próximos/finalizados, gratuitos/de pago, disponibles) vía URL params + Suspense (PPR).
- [x] /eventos/[slug]: detalle con cartel, datos, maps, disponibilidad, programa, FAQ, condiciones, accesibilidad, compartir (WhatsApp/copiar/nativo), botón fijo móvil de reserva, sidebar sticky.
- [x] Tarjetas con botón Reservar entrada cuando hay plazas.
- [x] generateStaticParams por evento; metadata + OG por evento.
- Datos: mock (`src/lib/events.ts` + `src/lib/data/mock-events.ts`). Conexión a DB pendiente (usuario difiere Supabase local).

## Próximos pasos
- FASE 4: reservas (formulario Zod + Server Action, aforo atómico, estados, confirmación) — puede hacerse sobre mock con los mismos interfaces y migrar a DB después.
- Sustituir placeholders de instagram y tarjetas ficticias cuando haya fotos reales.
- FASE 2 (Supabase local) diferida a petición del usuario hasta que decida (necesita Docker).
- Verificación visual con Playwright (capturas escritorio/móvil) pendiente de instalar navegadores.

## Nota
- El logotipo y la captura de referencia no estaban disponibles en la sesión; diseño construido a partir de la descripción detallada y la paleta.

