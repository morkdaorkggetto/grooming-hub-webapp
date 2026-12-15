-- GH-120, solo grooming-hub-demo qttpinkslhenxrsbhhhg.
do $$
declare
  t constant uuid := '8ad7489b-15f9-44f5-8d50-cc89506c3ac9';
  started constant timestamptz := '2026-12-15 09:54:16+01';
  ids uuid[] := array(select ('00000120-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid
                      from generate_series(1,7) i);
  mario uuid;
begin
  select u.id into strict mario from auth.users u join public.customers c on c.user_id=u.id
    where u.email='mario.rossi@test.example' and c.tenant_id=t;
  if exists (select from public.pets where id=any(ids)
    and (tenant_id<>t or owner_user_id is distinct from mario or name not like '[DEMO GH-120] %'))
    or exists (select from public.appointment_requests where pet_id=any(ids)
      and (customer_user_id<>mario or tenant_id<>t or created_at<started))
    or exists (select from public.appointments a where a.pet_id=any(ids)
      and not exists (select from public.appointment_requests r
        where r.appointment_id=a.id and r.pet_id=a.pet_id and r.tenant_id=t)) then
    raise exception 'GH-120: fixture non riconosciuta';
  end if;
  delete from public.appointment_requests where tenant_id=t and pet_id=any(ids);
  delete from public.appointments where tenant_id=t and pet_id=any(ids);
  delete from public.pets where tenant_id=t and id=any(ids);
  -- Anche i DELETE di smontaggio generano eventi.
  delete from public.appointment_request_events
    where tenant_id=t and occurred_at>=started and (pet_id=any(ids) or id between 39 and 50 and
      pet_name in ('[DEMO GH-120] Pet booking Mario','[DEMO GH-44] Primo',
        '[DEMO GH-44] Pet 2','[DEMO GH-44] Pet 3','[DEMO GH-44] Pet 4'));
  delete from public.appointment_events where tenant_id=t and occurred_at>=started
    and (pet_id=any(ids) or id between 118 and 132 and (pet_name='[DEMO GH-120] Pet booking Mario'
      or appointment_id='gh-52-rls-absence-appointment'));
  delete from public.customer_account_unlink_audit
    where tenant_id=t and created_at>=started and customer_label like '[DEMO GH-44]%'
      and customer_phone='+393339904400'
      and id in ('89bda837-922a-4240-9f0a-8a931ad96b88','3f24cebe-f073-4716-a1a0-bab9fa4ba791')
      and disconnected_user_id=(select id from auth.users where email='customer.gh44@test.example');
end;
$$;
