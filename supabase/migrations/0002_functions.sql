-- Revolution is GOD — funciones de lectura y permisos de RPC
-- Ejecutar en Supabase SQL Editor después de 0001_init.sql

-- Lectura segura de reserva + entrada por token (el token es el secreto)
create or replace function get_reservation_by_token(p_token text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v record;
begin
  select
    r.token, r.id as reservation_id, r.seats, r.state::text as reservation_state,
    r.created_at,
    a.name as attendee_name,
    e.slug as event_slug, e.name as event_name, e.date, e.time, e.end_time,
    e.location, e.city, e.price_cents, e.image
  into v
  from tickets t
  join reservations r on r.id = t.reservation_id
  join attendees a on a.id = r.attendee_id
  join events e on e.id = r.event_id
  where t.token = p_token;

  if v is null then
    return null;
  end if;

  return jsonb_build_object(
    'token', v.token,
    'id', v.reservation_id,
    'seats', v.seats,
    'state', v.reservation_state,
    'createdAt', v.created_at,
    'attendeeName', v.attendee_name,
    'eventSlug', v.event_slug,
    'eventName', v.event_name,
    'eventDate', v.date::text,
    'eventTime', v.time::text,
    'eventEndTime', v.end_time::text,
    'location', v.location,
    'city', v.city,
    'priceCents', v.price_cents,
    'eventImage', v.image
  );
end;
$$;

-- El público solo puede llamar a reserve_event y get_reservation_by_token.
-- El check-in se ejecuta con service role (o manualmente desde SQL).
revoke execute on function check_in_ticket(text, uuid) from anon, authenticated;
revoke execute on function check_in_ticket(text, uuid) from public;

-- Idempotencia anti-doble-click en reserve_event
create or replace function reserve_event(
  p_event_id uuid,
  p_email text,
  p_name text,
  p_phone text default null,
  p_birth_date date default null,
  p_seats integer default 1,
  p_community_name text default null,
  p_consent boolean default false,
  p_idempotency_key text default null
) returns text
language plpgsql
security definer
as $$
declare
  v_existing text;
  v_attendee_id uuid;
  v_reservation_id uuid;
  v_token text;
  v_price integer;
begin
  if p_idempotency_key is not null then
    select token into v_existing from reservations where idempotency_key = p_idempotency_key;
    if v_existing is not null then
      return v_existing;
    end if;
  end if;

  select price_cents into v_price from events where id = p_event_id and status = 'reservas_abiertas';
  if v_price is null then
    raise exception 'RESERVAS_CERRADAS';
  end if;

  insert into attendees (email, name, phone, birth_date)
  values (lower(p_email), p_name, p_phone, p_birth_date)
  on conflict (email) do update set name = excluded.name
  returning id into v_attendee_id;

  if p_consent and p_community_name is not null then
    insert into attendee_community_consents (attendee_id, community_id, community_name_free)
    values (v_attendee_id,
            (select id from communities where name = p_community_name),
            null)
    on conflict (attendee_id) do update set
      community_id = excluded.community_id,
      consented_at = now(),
      revoked_at = null;
  end if;

  update events
  set reserved = reserved + p_seats, updated_at = now()
  where id = p_event_id
    and status = 'reservas_abiertas'
    and reserved + p_seats <= capacity
  returning id into v_reservation_id;

  if v_reservation_id is null then
    raise exception 'SIN_PLAZAS';
  end if;

  insert into reservations (event_id, attendee_id, seats, state, idempotency_key)
  values (v_reservation_id, v_attendee_id, p_seats,
          case when v_price = 0 then 'confirmada'::reservation_state
               else 'pendiente_pago'::reservation_state end,
          p_idempotency_key)
  returning id, token into v_reservation_id, v_token;

  insert into tickets (reservation_id, token) values (v_reservation_id, v_token);

  return v_token;
end;
$$;
