-- Revolution is GOD — check-in distingue pendiente de pago para poder cobrar en taquilla
-- Ejecutar en Supabase SQL Editor.

create or replace function check_in_ticket(
  p_token text,
  p_event_id uuid
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_ticket record;
begin
  select t.id, t.state, r.id as reservation_id, r.event_id, a.name as attendee_name,
         r.state as reservation_state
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
    return jsonb_build_object(
      'status','pendiente_pago',
      'message','Entrada pendiente de pago: confirmar cobro en taquilla (solo metálico)',
      'attendeeName',v_ticket.attendee_name,
      'reservationId',v_ticket.reservation_id
    );
  end if;

  if v_ticket.reservation_state = 'cancelada' then
    return jsonb_build_object('status','invalid','message','Entrada cancelada','attendeeName',v_ticket.attendee_name);
  end if;

  if v_ticket.state <> 'activa' then
    return jsonb_build_object('status','used','message','Esta entrada ya se utilizó','attendeeName',v_ticket.attendee_name);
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
