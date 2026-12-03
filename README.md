# Revolution is GOD

Plataforma web de la comunidad cristiana juvenil Revolution is GOD: publicación de eventos
y gestión de reservas de entradas con QR.

## Stack

- Next.js 16 (App Router, TypeScript, React 19, Tailwind CSS 4)
- motion, lucide-react, zod, react-hook-form, qrcode, @zxing/browser
- Vitest (pruebas unitarias)
- Supabase (PostgreSQL) — integración pendiente (fase 2)

## Estado actual

La aplicación funciona con datos demo en memoria (`src/lib/data/mock-events.ts`,
`src/lib/reservations/store.ts`). Las reservas y check-ins **se pierden al reiniciar el
servidor**: la integración con Supabase (auth, RLS, transacciones atómicas) está pendiente.

## Arranque local

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena los valores:

- `NEXT_PUBLIC_SITE_URL` — URL pública (http://localhost:3000 en local)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — al integrar Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — solo servidor, NUNCA exponer al cliente
- `ADMIN_SESSION_SECRET` — secreto para firmar las sesiones de administración

## Credenciales de administración (SOLO desarrollo)

- `info@revolutionisgood.es` / (contraseña en el código de desarrollo) (SUPERADMIN)
- `gestor@revolutionisgod.es` / `dev-gestor-2026` (GESTOR)
- `acceso@revolutionisgod.es` / `dev-acceso-2026` (CONTROL DE ACCESO)

⚠️ Estas credenciales viven en el código solo mientras la autenticación
por Supabase Auth no esté integrada. Al migrar a Supabase Auth, crear los
usuarios reales en el panel y eliminar esta lista.

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` | Compilación de producción |
| `npm run lint` | ESLint |
| `npm test` | Pruebas unitarias (Vitest) |

## Despliegue en Vercel

1. Sube el repositorio a GitHub (rama `main`).
2. En Vercel: **Add New → Project** e importa el repositorio.
3. Framework: Next.js (autodetectado). No requiere build custom.
4. Configura las variables de entorno de `.env.example` en *Settings → Environment Variables*
   (`ADMIN_SESSION_SECRET` con un valor aleatorio fuerte en producción).
5. Despliega. Cada push a `main` hará deploy automático.

> Mientras el almacenamiento esté en memoria, cada deploy reinicia reservas. No publicar
> eventos reales hasta conectar Supabase.

## Seguridad

- No commitear nunca `.env.local` ni claves (ya cubierto por `.gitignore`).
- `SUPABASE_SERVICE_ROLE_KEY` nunca debe llegar al cliente.
- La reserva y el check-in se validan siempre en el servidor.
- El evento inicial (Navidad solidaria) tiene datos oficiales; el resto son ficticios.
