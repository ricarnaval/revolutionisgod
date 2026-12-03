-- Revolution is GOD — reservas grupales: una entrada (QR) por persona
-- Ejecutar en Supabase SQL Editor después de 0003 y 0004.

alter table tickets add column if not exists attendee_id uuid references attendees(id);

create or replace function reserve_event_group(
  p_event_id uuid,
  p_personas jsonb,          -- [{"email":"..","name":"..","phone":"..","birth_date":null}]
  p_community_name text default null,
  p_consent boolean default false,
  p_idempotency_key text default null
) returns jsonb            -- {"tokens": [...]}
language plpgsql
security definer
as $$
declare
  v_seats integer;
  v_reservation_id uuid;
  v_primary_attendee uuid;
  v_attendee_id uuid;
  v_token text;
  v_tokens text[] := '{}';
  v_persona jsonb;
  v_price integer;
  v_state reservation_state;
  i integer := 0;
begin
  if p_idempotency_key is not null then
    select token into v_token from reservations where idempotency_key = p_idempotency_key;
    if v_token is not null then
      select jsonb_build_object('tokens', array(
        select t.token from tickets t join reservations r on r.id = t.reservation_id
        where r.idempotency_key = p_idempotency_key order by t.created_at
      )) into v_tokens;
      return jsonb_build_object('tokens', to_jsonb(v_tokens));
    end if;
  end if;

  v_seats := jsonb_array_length(p_personas);
  if v_seats < 1 or v_seats > 6 then
    raise exception 'CANTIDAD_INVALIDA';
  end if;

  select price_cents into v_price from events where id = p_event_id and status = 'reservas_abiertas';
  if v_price is null then
    raise exception 'RESERVAS_CERRADAS';
  end if;

  update events
  set reserved = reserved + v_seats, updated_at = now()
  where id = p_event_id
    and status = 'reservas_abiertas'
    and reserved + v_seats <= capacity
  returning id into v_reservation_id;

  if v_reservation_id is null then
    raise exception 'SIN_PLAZAS';
  end if;

  v_state := case when v_price = 0 then 'confirmada'::reservation_state else 'pendiente_pago'::reservation_state end;

  insert into reservations (event_id, attendee_id, seats, state, idempotency_key)
  values (v_reservation_id, null, v_seats, v_state, p_idempotency_key)
  returning id into v_reservation_id;

  for v_persona in select * from jsonb_array_elements(p_personas)
  loop
    i := i + 1;
    insert into attendees (email, name, phone, birth_date)
    values (lower(v_persona->>'email'), v_persona->>'name', v_persona->>'phone', (v_persona->>'birth_date')::date)
    on conflict (email) do update set name = excluded.name
    returning id into v_attendee_id;

    if i = 1 then
      v_primary_attendee := v_attendee_id;
      update reservations set attendee_id = v_attendee_id where id = v_reservation_id;
    end if;

    if p_consent and p_community_name is not null then
      insert into attendee_community_consents (attendee_id, community_id)
      values (v_attendee_id, (select id from communities where name = p_community_name))
      on conflict (attendee_id) do update set
        community_id = excluded.community_id, consented_at = now(), revoked_at = null;
    end if;

    insert into tickets (reservation_id, attendee_id)
    values (v_reservation_id, v_attendee_id)
    returning token into v_token;

    v_tokens := array_append(v_tokens, v_token);
  end loop;

  return jsonb_build_object('tokens', to_jsonb(v_tokens));
end;
$$;

-- Mejora del PDF: la ruta /api/entrada/[token]/pdf usa get_reservation_by_token,
-- así que añadimos el nombre del evento y la imagen.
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
  left join attendees a on a.id = t.attendee_id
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
    'attendeeName', coalesce(v.attendee_name, ''),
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
