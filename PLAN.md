# PLAN.md — Revolution is GOD

## Arquitectura
Next.js 16 App Router (src/) + Supabase PostgreSQL.
- Público: landing, eventos, detalle, reserva, confirmación, entrada digital.
- Privado: /admin (Supabase Auth + RLS, roles SUPERADMIN/GESTOR/ACCESO).
- Server Components por defecto; Server Actions para reservas y admin.

## Modelo de datos (Fase 2)
profiles, roles, user_event_permissions, events, event_categories,
event_images, communities, reservations, attendees,
attendee_community_consents, tickets, check_ins, payments, audit_logs,
waitlist, app_settings. UUID, FK, índices, timestamps UTC, RLS.
Importes en céntimos. Datos de comunidad religiosa separados con consentimiento explícito.

## Fases
1. **Inicialización y diseño** — identidad visual, landing fiel a la referencia. ✅
2. Base de datos local (Supabase CLI, migraciones, seed, RLS).
3. Eventos (listado, filtros, detalle, destacado, cuenta atrás desde DB).
4. Reservas (formulario Zod, aforo atómico, estados, confirmación).
5. Entradas digitales (QR con token seguro, diseño de entrada).
6. Administración (auth, roles, dashboard, CRUD eventos/reservas, exportaciones).
7. Control de acceso (escáner QR móvil, validación server-side atómica).
8. Seguridad y pruebas (RLS, concurrencia, Vitest, Playwright).
9. Producción (GitHub, Vercel, Supabase cloud).

## Dependencias
next@16, react@19, tailwindcss@4, motion, lucide-react, zod,
react-hook-form. Futuras: @supabase/supabase-js, @supabase/ssr, qrcode,
vitest, playwright, recharts, @zxing/browser (escáner).

## Criterios de aceptación
Landing fiel a la referencia; responsive móvil primero; aforo protegido
contra sobreventa; entradas QR validables una sola vez; roles
diferenciados; datos personales protegidos; migración local→cloud sin
cambiar lógica; documentación actualizada.
