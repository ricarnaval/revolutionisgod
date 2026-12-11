-- Revolution is GOD — contactos de parroquias y comunidades para campañas
-- Ejecutar en Supabase SQL Editor.

insert into marketing_contacts (email, name, source) values
  ('rafael.pardo@ufv.es', 'Rafael Pardo (UFV)', 'importacion'),
  ('sto.domingo@outlook.es', 'Sto. Domingo', 'importacion'),
  ('nsvisitacion@archimadrid.es', 'Ns. Visitación (Archimadrid)', 'importacion'),
  ('secretaria@sanmanuelgonzalez.es', 'Secretaría San Manuel González', 'importacion'),
  ('sacristia.buensuceso@gmail.com', 'Sacristía Buen Suceso', 'importacion'),
  ('virgenperegrina@archimadrid.es', 'Virgen Peregrina (Archimadrid)', 'importacion'),
  ('jovenes.sangerman@gmail.com', 'Jóvenes San Germán', 'importacion'),
  ('secretario@parroquiadelpilar.es', 'Secretario Parroquia del Pilar', 'importacion')
on conflict (email) do nothing;
