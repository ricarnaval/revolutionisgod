-- Revolution is GOD — esquema inicial (PostgreSQL / Supabase)
-- Ejecutar en Supabase SQL Editor.
-- Timestamps en UTC. Importes en céntimos.

create extension if not exists "pgcrypto";

-- ============ ENUMS ============
do $$ begin
  create type event_status as enum ('borrador','publicado','reservas_abiertas','reservas_cerradas','cancelado','finalizado','archivado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type reservation_state as enum ('pendiente','confirmada','pendiente_pago','cancelada','lista_espera','expirada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_state as enum ('activa','utilizada','cancelada','revocada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_state as enum ('no_requerido','pendiente','pagado','reembolsado','cancelado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type admin_role as enum ('SUPERADMIN','GESTOR','ACCESO');
exception when duplicate_object then null; end $$;

-- ============ PERFILES Y ROLES ============
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role admin_role not null default 'GESTOR',
  created_at timestamptz not null default now()
);

create table if not exists user_event_permissions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  event_id uuid not null,
  created_at timestamptz not null default now(),
  unique (profile_id, event_id)
);

-- ============ EVENTOS ============
create table if not exists event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default 'Encuentros',
  description text not null default '',
  date date not null,
  end_date date,
  time time not null default '19:00',
  end_time time,
  location text not null,
  city text not null,
  price_cents integer not null default 0 check (price_cents >= 0),
  capacity integer not null check (capacity > 0),
  reserved integer not null default 0 check (reserved >= 0 and reserved <= capacity),
  status event_status not null default 'borrador',
  featured boolean not null default false,
  image text not null default '/images/event-juegos.svg',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_date_idx on events (date);
create index if not exists events_status_idx on events (status);

create table if not exists event_images (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now()
);

-- ============ COMUNIDADES (datos sensibles separados) ============
create table if not exists communities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true
);

insert into communities (name) values
  ('Hakuna'), ('Effetá'), ('Life Teen'), ('Emaús'), ('Alpha'),
  ('Camino Neocatecumenal'), ('Grupo parroquial'), ('Otra comunidad'),
  ('No pertenezco a ninguna'), ('Prefiero no responder')
on conflict (name) do nothing;

-- ============ RESERVAS Y ASISTENTES ============
create table if not exists attendees (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  phone text,
  birth_date date,
  created_at timestamptz not null default now()
);

create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id),
  attendee_id uuid not null references attendees(id),
  token text not null unique default encode(gen_random_bytes(24), 'base64url'),
  seats integer not null default 1 check (seats > 0),
  state reservation_state not null default 'pendiente',
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create index if not exists reservations_event_idx on reservations (event_id);
create index if not exists reservations_state_idx on reservations (state);

-- Consentimiento de comunidad: separado de la reserva, revocable
create table if not exists attendee_community_consents (
  id uuid primary key default gen_random_uuid(),
  attendee_id uuid not null references attendees(id) on delete cascade,
  community_id uuid not null references communities(id),
  community_name_free text,
  consented_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (attendee_id)
);

-- ============ ENTRADAS Y ACCESOS ============
create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references reservations(id) on delete cascade,
  token text not null unique,
  state ticket_state not null default 'activa',
  created_at timestamptz not null default now()
);

create table if not exists check_ins (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id),
  event_id uuid not null references events(id),
  checked_at timestamptz not null default now(),
  checked_by uuid references profiles(id)
);

-- Solo un check-in por entrada y evento (evita dobles validaciones)
create unique index if not exists check_ins_ticket_unique on check_ins (ticket_id, event_id);

-- ============ PAGOS / LISTA DE ESPERA / AUDITORÍA / AJUSTES ============
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references reservations(id),
  amount_cents integer not null check (amount_cents >= 0),
  state payment_state not null default 'pendiente',
  method text,
  created_at timestamptz not null default now()
);

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor uuid references profiles(id),
  action text not null,
  entity text,
  entity_id text,
  created_at timestamptz not null default now()
);

create table if not exists app_settings (
  key text primary key,
  value jsonb not null
);

-- ============ FUNCIÓN ATÓMICA DE RESERVA (anti-sobreventa) ============
create or replace function reserve_event(
  p_event_id uuid,
  p_email text,
  p_name text,
  p_phone text default null,
  p_birth_date date default null,
  p_seats integer default 1,
  p_community_name text default null,
  p_consent boolean default false
) returns text  -- devuelve el token de la reserva
language plpgsql
security definer
as $$
declare
  v_attendee_id uuid;
  v_reservation_id uuid;
  v_token text;
begin
  -- Comprobación de estado: solo reservas_abiertas
  if not exists (select 1 from events where id = p_event_id and status = 'reservas_abiertas') then
    raise exception 'RESERVAS_CERRADAS';
  end if;

  insert into attendees (email, name, phone, birth_date)
  values (lower(p_email), p_name, p_phone, p_birth_date)
  on conflict (email) do update set name = excluded.name
  returning id into v_attendee_id;

  -- Consentimiento de comunidad solo si hay consentimiento explícito
  if p_consent and p_community_name is not null then
    insert into attendee_community_consents (attendee_id, community_id, community_name_free)
    values (v_attendee_id,
            (select id from communities where name = p_community_name),
            case when p_community_name = 'Otra comunidad' then p_community_name else null end)
    on conflict (attendee_id) do nothing;
  end if;

  -- Aforo atómico: la condición en WHERE evita la sobreventa con concurrencia
  update events
  set reserved = reserved + p_seats, updated_at = now()
  where id = p_event_id
    and status = 'reservas_abiertas'
    and reserved + p_seats <= capacity
  returning id into v_reservation_id;

  if v_reservation_id is null then
    raise exception 'SIN_PLAZAS';
  end if;

  insert into reservations (event_id, attendee_id, seats, state)
  values (p_event_id, v_attendee_id, p_seats,
          case when (select price_cents from events where id = p_event_id) = 0
               then 'confirmada'::reservation_state
               else 'pendiente_pago'::reservation_state end)
  returning id, token into v_reservation_id, v_token;

  insert into tickets (reservation_id, token)
  values (v_reservation_id, v_token);

  return v_token;
end;
$$;

-- ============ FUNCIÓN ATÓMICA DE CHECK-IN ============
create or replace function check_in_ticket(
  p_token text,
  p_event_id uuid
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_ticket record;
  v_result jsonb;
begin
  select t.id, t.state, r.event_id, a.name as attendee_name, r.state as reservation_state
    into v_ticket
    from tickets t
    join reservations r on r.id = t.reservation_id
    join attendees a on a.id = r.attendee_id
   where t.token = p_token;

  if v_ticket is null then
    return jsonb_build_object('status','invalid','message','Entrada no encontrada');
  end if;

  if v_ticket.event_id <> p_event_id then
    return jsonb_build_object('status','invalid','message','Entrada de otro evento','attendeeName',v_ticket.attendee_name);
  end if;

  if v_ticket.reservation_state = 'pendiente_pago' then
    return jsonb_build_object('status','invalid','message','Entrada sin confirmar: pago pendiente','attendeeName',v_ticket.attendee_name);
  end if;

  if v_ticket.state <> 'activa' then
    return jsonb_build_object('status','invalid','message','Entrada ' || v_ticket.state::text,'attendeeName',v_ticket.attendee_name);
  end if;

  begin
    insert into check_ins (ticket_id, event_id) values (v_ticket.id, p_event_id);
    update tickets set state = 'utilizada' where id = v_ticket.id;
    return jsonb_build_object('status','valid','message','Entrada válida. Acceso autorizado','attendeeName',v_ticket.attendee_name);
  exception when unique_violation then
    return jsonb_build_object('status','used','message','Esta entrada ya se utilizó','attendeeName',v_ticket.attendee_name);
  end;
end;
$$;

-- ============ RLS ============
alter table events enable row level security;
alter table reservations enable row level security;
alter table attendees enable row level security;
alter table attendee_community_consents enable row level security;
alter table tickets enable row level security;
alter table check_ins enable row level security;
alter table communities enable row level security;
alter table profiles enable row level security;

-- Eventos: lectura pública solo de no-borradores
drop policy if exists "eventos publicos" on events;
create policy "eventos publicos" on events
  for select using (status <> 'borrador' and status <> 'archivado');

drop policy if exists "eventos gestion" on events;
create policy "eventos gestion" on events
  for all using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('SUPERADMIN','GESTOR'))
  );

-- Perfiles: cada admin ve los perfiles
drop policy if exists "perfiles admin" on profiles;
create policy "perfiles admin" on profiles
  for select using (exists (select 1 from profiles p where p.id = auth.uid()));

-- Reservas/entradas/check-ins: SOLO service role y admins (nunca público)
drop policy if exists "reservas admin" on reservations;
create policy "reservas admin" on reservations
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('SUPERADMIN','GESTOR'))
  );

drop policy if exists "tickets admin" on tickets;
create policy "tickets admin" on tickets
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('SUPERADMIN','GESTOR'))
  );

-- Comunidades (datos sensibles): solo SUPERADMIN
drop policy if exists "comunidades superadmin" on communities;
create policy "comunidades superadmin" on communities
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'SUPERADMIN')
  );

drop policy if exists "consentimientos superadmin" on attendee_community_consents;
create policy "consentimientos superadmin" on attendee_community_consents
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'SUPERADMIN')
  );

-- Asistentes: solo admin
drop policy if exists "asistentes admin" on attendees;
create policy "asistentes admin" on attendees
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('SUPERADMIN','GESTOR'))
  );

-- ============ EVENTO INICIAL (Navidad solidaria) ============
insert into events (slug, name, category, description, date, end_date, time, end_time, location, city, price_cents, capacity, status, featured, image)
values (
  'navidad-solidaria-2026',
  'Fiesta católica de Navidad solidaria',
  'Solidaridad',
  'Una fiesta juvenil para celebrar juntos la Navidad, conocer gente, compartir la fe y ayudar a que otros niños puedan recibir sus regalos navideños. El 100% de lo recaudado será para niños que no tienen regalos en Reyes, en colaboración con Cruz Roja.',
  '2026-12-26', '2026-12-27', '19:00', '00:00',
  'Seven', 'Arroyomolinos, Madrid', 2000, 300,
  'reservas_abiertas', true, '/images/fiestadia26.png'
)
on conflict (slug) do nothing;
