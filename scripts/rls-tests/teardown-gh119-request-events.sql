-- GH-119, docs/incarichi/GH-119-le-richieste-hanno-una-storia.md.
-- Luigi: solo grooming-hub-demo qttpinkslhenxrsbhhhg, dopo le due suite.
-- La suite smonta le proprie entita; qui si tolgono anche le tracce persistenti.
do $$
declare
  t constant uuid := '8ad7489b-15f9-44f5-8d50-cc89506c3ac9';
  since_run constant timestamptz := '2026-12-15 04:31:27+01';
  ids constant uuid[] := array[
    '00000119-0000-4000-8000-000000000001',
    '00000119-0000-4000-8000-000000000002',
    '00000119-0000-4000-8000-000000000003'
  ]::uuid[];
  mario uuid;
begin
  select u.id into strict mario from auth.users u join public.customers c on c.user_id=u.id
    where u.email='mario.rossi@test.example' and c.tenant_id=t;
  if exists (select 1 from public.pets where id=any(ids)
    and (tenant_id<>t or owner_user_id<>mario or name not in
      ('[DEMO GH-119] Prova', '[DEMO GH-119] Storia', '[DEMO GH-119] Cascata'))) then
    raise exception 'GH-119: pet non riconosciuto';
  end if;
  -- Identificativi riletti dopo le prove: non includere futuri giri della suite.
  if exists (select 1 from public.appointment_requests where pet_id=any(ids)
    and (customer_user_id<>mario or tenant_id<>t or created_at<since_run or id not in (
      'cc2870f7-7e17-42d3-ab55-c0d5e721d1a1', 'a55108d7-0313-4083-b67b-62bd7b4c13b9',
      '2f33d840-18ef-45a3-b39d-18ee5ae41c96')) )
    or exists (select 1 from public.appointments a where a.pet_id=any(ids)
      and not exists (select 1 from public.appointment_requests r
        where r.appointment_id=a.id and r.pet_id=a.pet_id and r.tenant_id=t)) then
    raise exception 'GH-119: richiesta o appuntamento non riconosciuto';
  end if;

  delete from public.appointment_requests where tenant_id=t and pet_id=any(ids);
  delete from public.appointments where tenant_id=t and pet_id=any(ids);
  delete from public.pets where tenant_id=t and id=any(ids);

  delete from public.appointment_request_events
    where tenant_id=t and occurred_at>=since_run and (
      pet_id=any(ids) or (id between 2 and 25 and pet_name in ('[DEMO GH-119] Pet booking Mario',
        '[DEMO GH-44] Primo','[DEMO GH-44] Pet 2','[DEMO GH-44] Pet 3','[DEMO GH-44] Pet 4')));
  delete from public.appointment_events
    where tenant_id=t and id>8 and occurred_at>=since_run and (
      pet_id=any(ids) or (id between 84 and 113 and
        (pet_name='[DEMO GH-119] Pet booking Mario' or appointment_id='gh-52-rls-absence-appointment')));
  delete from public.customer_account_unlink_audit
    where tenant_id=t and created_at>=since_run and customer_label like '[DEMO GH-44]%'
      and customer_phone='+393339904400'
      and id in ('720b5565-52eb-4cd7-8d8e-d7656480fa07','dafd315b-8caf-4153-9503-f9a2dd10e643',
                 '3c0e51fe-c12d-4151-9ac7-64a8a5505dce','f909b26c-97c3-4174-9988-35a88668f562')
      and disconnected_user_id=(select id from auth.users where email='customer.gh44@test.example');
end;
$$;
