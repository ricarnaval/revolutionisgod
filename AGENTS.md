# Revolution is GOD — Guía para agentes

## Contexto
Plataforma web de comunidad cristiana juvenil: eventos y reservas de entradas.
Estética de festival juvenil profesional, NO religiosa tradicional.

## Stack
- Next.js 16 (App Router, src/, TypeScript), React 19
- Tailwind CSS 4 (tokens en `src/app/globals.css`, `@theme inline`)
- motion, lucide-react, zod, react-hook-form
- Supabase (PostgreSQL) — Fase 2 en adelante
- Vitest / Playwright — Fase 8

## Identidad visual
| Color | Hex |
|---|---|
| Negro nocturno | `#0D0819` |
| Marino | `#04182D` |
| Morado | `#261039` |
| Violeta | `#8824DC` |
| Dorado | `#FFCA36` |
| Blanco cálido | `#FFF8EE` |

Tokens: `night, navy, plum, violet, gold, cream` (Tailwind: `bg-night`, `text-gold`, ...).
Tipografías (next/font): Permanent Marker (titulares manuscritos), Outfit (títulos/nav/botones), Inter (texto).

## Convenciones
- Idioma de la UI: español.
- Componentes en `src/components/{landing,ui,...}`.
- Datos de demo Fase 1: `src/lib/data/mock-events.ts` (sustituir por Supabase en Fase 2).
- Sin comentarios en el código salvo petición.
- Respetar `prefers-reduced-motion`.
- `cacheComponents: true` en next.config — datos dinámicos requieren suspense/`use cache`.

## Seguridad (Fase 4+)
- Nunca exponer SUPABASE_SERVICE_ROLE al cliente.
- Validar con Zod en servidor. Aforo con transacciones atómicas.
- No commitear credenciales. No desplegar sin autorización del usuario.

## Comandos
- `npm run dev` — desarrollo
- `npm run build` — verificación de compilación
- `npm run lint`

## Estado del proyecto
Ver `PROGRESS.md`. Continuar desde la fase indicada allí.

## Restricciones
- No regenerar lo que funciona. Ediciones pequeñas con Edit.
- No leer node_modules/.next salvo docs necesarias.
- No publicar repositorios ni enviar datos al exterior sin autorización.
