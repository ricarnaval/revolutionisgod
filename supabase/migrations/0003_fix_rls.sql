-- Revolution is GOD — fix recursión infinita en RLS
-- Ejecutar en Supabase SQL Editor (reemplaza políticas de 0001)

create or replace function is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role in ('SUPERADMIN','GESTOR')
  );
$$;

create or replace function is_superadmin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'SUPERADMIN'
  );
$$;

grant execute on function is_admin() to anon, authenticated;
grant execute on function is_superadmin() to anon, authenticated;

-- ============ PROFILES ============
drop policy if exists "perfiles admin" on profiles;
create policy "perfiles propio o admin" on profiles
  for select using (id = auth.uid() or is_admin());

-- ============ EVENTS ============
drop policy if exists "eventos publicos" on events;
drop policy if exists "eventos gestion" on events;
create policy "eventos publicos" on events
  for select using (status not in ('borrador','archivado'));
create policy "eventos gestion" on events
  for all using (is_admin());

-- ============ RESERVAS / TICKETS / ASISTENTES ============
drop policy if exists "reservas admin" on reservations;
create policy "reservas admin" on reservations
  for select using (is_admin());

drop policy if exists "tickets admin" on tickets;
create policy "tickets admin" on tickets
  for select using (is_admin());

drop policy if exists "asistentes admin" on attendees;
create policy "asistentes admin" on attendees
  for select using (is_admin());

-- ============ COMUNIDADES / CONSENTIMIENTOS (solo SUPERADMIN) ============
drop policy if exists "comunidades superadmin" on communities;
create policy "comunidades superadmin" on communities
  for select using (is_superadmin());

drop policy if exists "consentimientos superadmin" on attendee_community_consents;
create policy "consentimientos superadmin" on attendee_community_consents
  for select using (is_superadmin());
