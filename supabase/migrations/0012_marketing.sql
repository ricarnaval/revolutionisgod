-- Revolution is GOD — marketing: campañas de correo y registro de envíos
-- Ejecutar en Supabase SQL Editor.

create table if not exists marketing_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body text not null,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists marketing_sends (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references marketing_campaigns(id) on delete cascade,
  email text not null,
  sent_at timestamptz not null default now(),
  unique (campaign_id, email)
);

create index if not exists marketing_sends_campaign_idx on marketing_sends (campaign_id);
