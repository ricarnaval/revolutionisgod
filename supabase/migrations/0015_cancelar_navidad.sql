-- Revolution is GOD — cancelar la fiesta de Navidad solidaria
-- Ejecutar en Supabase SQL Editor.

update events
set status = 'cancelado'
where slug = 'navidad-solidaria-2026';
