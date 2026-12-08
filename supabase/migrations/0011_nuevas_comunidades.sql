-- Revolution is GOD — nuevas comunidades en el desplegable de reserva
-- Ejecutar en Supabase SQL Editor.

insert into communities (name) values
  ('Bartimeo'),
  ('Regnum Christi'),
  ('Comunión y Liberación'),
  ('Renovación Carismática Católica'),
  ('Cursillos de Cristiandad')
on conflict (name) do nothing;
