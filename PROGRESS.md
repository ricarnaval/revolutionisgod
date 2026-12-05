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

## FASE 4-5 — Reservas y entradas ✅ (sobre mock, migrar a DB en Fase 2/6)
- [x] /eventos/[slug]/reservar: formulario RHF + Zod (nombre, apellidos, email, teléfono opcional, fecha nacimiento opcional, cantidad 1-6, comunidad opcional con consentimiento explícito independiente y campo "Otra comunidad" condicional).
- [x] Server Action `createReservation`: validación, control de reservas abiertas, aforo, deduplicación por (evento, email), estados confirmada/pendiente_pago según precio, token aleatorio `base64url(24B)`.
- [x] /reserva/confirmacion: mensajes por estado real, nº de reserva, confeti (solo confirmada, respeta reduced-motion), botón "¡Lía a tus amigos!" por WhatsApp, aviso de email no enviado.
- [x] /entrada/[token]: entrada digital estilo festival (troquelada, noche/crema/dorado), QR (lib `qrcode` con token, sin datos personales), estado de entrada, no indexable.
- [x] Store en memoria (`src/lib/reservations/store.ts`) — TEMPORAL: se pierde al reiniciar; sustituir por transacciones Postgres (aforo atómico con `UPDATE ... WHERE seats_taken + n <= capacity RETURNING`).
- [x] Wrap en Suspense por cacheComponents; lint con 1 warning aceptable (zodResolver).

## FASE 6 — Administración (base) ✅
- [x] /admin/login con credenciales demo + sesión en cookie httpOnly firmada HMAC-SHA256 (12 h). SECRET vía `ADMIN_SESSION_SECRET` (fallback dev).
- [x] Roles: SUPERADMIN / GESTOR / ACCESO. Guard en layout + verificación en cada Server Action.
- [x] Dashboard: reservas, entradas, ocupación, próximos eventos, últimas reservas.
- [x] /admin/eventos: tabla, nuevo evento (Server Action con validación), editar, acciones rápidas de estado (publicar, abrir/cerrar reservas, cancelar) con revalidatePath.
- [x] /admin/reservas: tabla con búsqueda y filtro por evento.
- [x] Placeholders: asistentes, comunidades, escáner, estadísticas, usuarios, configuración.
- [x] Credenciales demo (SOLO desarrollo): admin@revolutionisgod.es / dev-admin-2026; gestor@…/dev-gestor-2026; acceso@…/dev-acceso-2026.
- [x] `export const instant = false` en /admin (rutas dinámicas por diseño; cookies fuera de Suspense).
- [x] metadataBase añadida en layout raíz.

## FASE 7 — Control de acceso (escáner QR) ✅
- [x] /admin/escaner: selector de evento, cámara vía @zxing/browser, entrada manual si falla la cámara, vibración al validar.
- [x] Semáforo: VERDE (válida, primera vez), NARANJA (ya utilizada, muestra hora del 1er acceso), ROJO (inexistente / otro evento / cancelada / pago pendiente).
- [x] Validación SIEMPRE en servidor (`scanTicket`): control de rol (GESTOR no puede validar), sanitización del token, errores de conectividad informados sin autorizar acceso.
- [x] Check-in atómico en memoria (Map token→hora); una sola vez salvo reentrada explícita futura. Migrar a transacción Postgres + índice único en check_ins.
- [x] Historial de últimos 20 escaneos.

## FASE 8 — Pruebas (unitarias) ✅
- [x] Vitest instalado (`npm test` = `vitest run`). 19 tests OK: reservas (aforo, duplicados, borradores, estados), check-in (1 uso, naranja, rechazo de pendiente de pago y cross-evento), validaciones Zod (consentimiento comunidad), sesión HMAC (token manipulado), autenticación admin.
- [x] Deps: vitest, vite (+ @zxing/library requerida por el escáner en build).
- [ ] Playwright E2E (reserva completa + escaneo + concurrencia) — diferido hasta instalar navegadores (instalación pesada).
- [ ] Tests de concurrencia reales requieren Postgres (transacciones) — al conectar Supabase.

## FASE 6-8 ampliada (en Vercel + Supabase) ✅
- [x] Supabase cloud conectado (gckmndufpktncegwvymb): eventos leídos de BD, reservas vía RPC `reserve_event_group` (grupales, 1 entrada+QR por persona, aforo atómico, idempotencia por envío), check-in vía `check_in_ticket`.
- [x] Migraciones aplicadas: 0001-0007 (0003 fix RLS recursión, 0004 fix tokens, 0005 grupales, 0006 attendee_id nullable, 0007 token de entrada).
- [x] Admin: dashboard con datos reales, eventos CRUD (crear/editar/estado sobre BD), reservas leídas de BD con buscador/filtro y **botón Registrar pago** (pendiente→confirmada + registro en payments), exportación CSV (`/api/admin/reservas/csv`).
- [x] Email de entradas con **Resend** (HTML oscuro/dorado, enlaces + PDF por asistente). Requiere `RESEND_API_KEY` en Vercel; sin ella, se omite silenciosamente.
- [x] Lista de espera: formulario en eventos agotados (`waitlist`).
- [x] Credenciales admin reales: info@revolutionisgood.es (SUPERADMIN) + demos gestor/acceso.
- [x] Entrada digital: cartel + datos de cada asistente + QR + PDF descargable (`/api/entrada/[token]/pdf`, pdf-lib).
- [x] GitHub: ricarnaval/revolutionisgod; deploy automático Vercel.

## Pendientes
- Supabase Auth real (la contraseña de admin está en el código; repo privado OK, migrar antes de dar acceso a más gente).
- Confirmar flujo completo en Vercel con reserva real + escaneo QR con móvil.
- Aviso legal/privacidad con datos del responsable; rotar sb_secret que pasó por el chat.
- Playwright E2E (reserva + escaneo + concurrencia); eliminar reservas de prueba antes de publicar.
- Sustituir imágenes provisionales de Instagram/tarjetas ficticias.

## Nota
- El logotipo y la captura de referencia no estaban disponibles en la sesión; diseño construido a partir de la descripción detallada y la paleta.

