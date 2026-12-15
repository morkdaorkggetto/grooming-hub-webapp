-- GH-119, source: docs/incarichi/GH-119-le-richieste-hanno-una-storia.md.
-- Request events survive deletion of the request, pet, customer, or tenant.

create table if not exists public.appointment_request_events (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default clock_timestamp(),
  actor_user_id uuid,
  actor_kind text not null check (actor_kind in ('customer', 'staff', 'system')),
  action text not null check (action in ('SNAPSHOT', 'INSERT', 'UPDATE', 'DELETE')),
  request_id uuid not null,
  tenant_id uuid not null,
  pet_id uuid,
  pet_name text not null,
  before_state jsonb,
  after_state jsonb
);

create index if not exists appointment_request_events_tenant_time_idx
  on public.appointment_request_events (tenant_id, occurred_at desc);
create index if not exists appointment_request_events_request_idx
  on public.appointment_request_events (request_id, id);

alter table public.appointment_request_events enable row level security;
revoke all on public.appointment_request_events from public, anon, authenticated, service_role;
grant select on public.appointment_request_events to authenticated;
drop policy if exists appointment_request_events_staff_select on public.appointment_request_events;
create policy appointment_request_events_staff_select on public.appointment_request_events
  for select to authenticated
  using (public.has_tenant_any_staff_access(tenant_id));

-- Existing requests get one baseline event; rerunning the act adds no duplicate.
insert into public.appointment_request_events
  (actor_kind, action, request_id, tenant_id, pet_id, pet_name, after_state)
select 'system', 'SNAPSHOT', r.id, r.tenant_id, r.pet_id,
       coalesce(p.name, '[pet non disponibile]'),
       jsonb_build_object(
         'status', r.status,
         'desired_date', r.desired_date,
         'time_preference', r.time_preference,
         'service_id', r.service_id,
         'coat_condition_codes', r.coat_condition_codes,
         'proposed_alternatives', r.proposed_alternatives,
         'alternatives_round', r.alternatives_round,
         'customer_response', r.customer_response,
         'chosen_date', r.chosen_date,
         'chosen_time', r.chosen_time,
         'chosen_time_preference', r.chosen_time_preference,
         'appointment_id', r.appointment_id,
         'staff_responded_at', r.staff_responded_at,
         'customer_responded_at', r.customer_responded_at,
         'withdrawn_at', r.withdrawn_at,
         'has_coat_notes', nullif(pg_catalog.btrim(r.coat_condition_notes), '') is not null)
from public.appointment_requests r
left join public.pets p on p.id = r.pet_id
where not exists (
  select 1 from public.appointment_request_events e where e.request_id = r.id
);

create or replace function public.gh119_capture_appointment_request_event()
returns trigger language plpgsql security definer set search_path = '' as $function$
declare
  v_row public.appointment_requests%rowtype;
  v_before jsonb;
  v_after jsonb;
  v_pet_name text;
  v_actor_user_id uuid;
  v_actor_kind text;
begin
  if tg_op = 'DELETE' then
    v_row := old;
  else
    v_row := new;
  end if;

  if tg_op <> 'INSERT' then
    v_before := jsonb_build_object(
      'status', old.status,
      'desired_date', old.desired_date,
      'time_preference', old.time_preference,
      'service_id', old.service_id,
      'coat_condition_codes', old.coat_condition_codes,
      'proposed_alternatives', old.proposed_alternatives,
      'alternatives_round', old.alternatives_round,
      'customer_response', old.customer_response,
      'chosen_date', old.chosen_date,
      'chosen_time', old.chosen_time,
      'chosen_time_preference', old.chosen_time_preference,
      'appointment_id', old.appointment_id,
      'staff_responded_at', old.staff_responded_at,
      'customer_responded_at', old.customer_responded_at,
      'withdrawn_at', old.withdrawn_at,
      'has_coat_notes', nullif(pg_catalog.btrim(old.coat_condition_notes), '') is not null);
  end if;
  if tg_op <> 'DELETE' then
    v_after := jsonb_build_object(
      'status', new.status,
      'desired_date', new.desired_date,
      'time_preference', new.time_preference,
      'service_id', new.service_id,
      'coat_condition_codes', new.coat_condition_codes,
      'proposed_alternatives', new.proposed_alternatives,
      'alternatives_round', new.alternatives_round,
      'customer_response', new.customer_response,
      'chosen_date', new.chosen_date,
      'chosen_time', new.chosen_time,
      'chosen_time_preference', new.chosen_time_preference,
      'appointment_id', new.appointment_id,
      'staff_responded_at', new.staff_responded_at,
      'customer_responded_at', new.customer_responded_at,
      'withdrawn_at', new.withdrawn_at,
      'has_coat_notes', nullif(pg_catalog.btrim(new.coat_condition_notes), '') is not null);
  end if;

  if tg_op = 'UPDATE' and v_before is not distinct from v_after then
    return new;
  end if;

  v_actor_user_id := auth.uid();
  if v_actor_user_id is not null and v_actor_user_id = v_row.customer_user_id then
    v_actor_kind := 'customer';
  elsif v_actor_user_id is not null and public.has_tenant_any_staff_access(v_row.tenant_id) then
    v_actor_kind := 'staff';
  else
    v_actor_kind := 'system';
  end if;

  select p.name into v_pet_name from public.pets p where p.id = v_row.pet_id;
  if v_pet_name is null then
    select e.pet_name into v_pet_name
    from public.appointment_request_events e
    where e.request_id = v_row.id
    order by e.id desc limit 1;
  end if;

  insert into public.appointment_request_events
    (actor_user_id, actor_kind, action, request_id, tenant_id, pet_id,
     pet_name, before_state, after_state)
  values
    (v_actor_user_id, v_actor_kind, tg_op, v_row.id, v_row.tenant_id,
     v_row.pet_id, coalesce(v_pet_name, '[pet non disponibile]'), v_before, v_after);

  if tg_op = 'DELETE' then return old; end if;
  return new;
exception when others then
  -- The audit is best effort; a request write must still succeed.
  raise warning 'GH119 request audit skipped for %: %', coalesce(v_row.id::text, '?'), sqlerrm;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$function$;

revoke all on function public.gh119_capture_appointment_request_event()
  from public, anon, authenticated, service_role;
drop trigger if exists gh119_appointment_request_event on public.appointment_requests;
create trigger gh119_appointment_request_event
  after insert or update or delete on public.appointment_requests
  for each row execute function public.gh119_capture_appointment_request_event();
