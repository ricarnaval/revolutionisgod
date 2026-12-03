-- Revolution is GOD — fix: devolver el TOKEN DE LA ENTRADA (QR), no el de la reserva
-- Ejecutar en Supabase SQL Editor.

create or replace function get_reservation_by_token(p_token text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v record;
begin
  select
    t.token as ticket_token, r.id as reservation_id, r.seats, r.state::text as reservation_state,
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
    'token', v.ticket_token,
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
