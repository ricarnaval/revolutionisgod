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

## Próximos pasos
- FASE 2: Supabase local (migraciones, tablas, RLS, seed, auth).
- Sustituir placeholders visuales cuando se reciban el logotipo RG y fotos reales.
- Verificación visual con Playwright (capturas escritorio/móvil) pendiente de instalar navegadores.

## Nota
- El logotipo y la captura de referencia no estaban disponibles en la sesión; diseño construido a partir de la descripción detallada y la paleta.

