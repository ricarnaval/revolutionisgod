-- Revolution is GOD — fix NOT NULL en attendee_id para reservas grupales
-- Ejecutar en Supabase SQL Editor.

alter table reservations alter column attendee_id drop not null;
