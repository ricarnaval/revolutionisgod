-- Revolution is GOD — contactos importados para campañas de marketing
-- Ejecutar en Supabase SQL Editor.

create table if not exists marketing_contacts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  phone text,
  consent boolean not null default true,
  source text not null default 'importacion',
  created_at timestamptz not null default now()
);

create index if not exists marketing_contacts_email_idx on marketing_contacts (email);
