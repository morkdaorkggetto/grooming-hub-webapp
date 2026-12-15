-- GH-120: docs/incarichi/GH-120-l-archivio-delle-richieste.md, sections 2-4.
-- PostgREST applies filters and exact count to this view before the requested range.
create or replace view public.staff_request_archive
with (security_invoker = true) as
with latest as (
  -- Pick the last event before filtering outcomes: a deletion supersedes approval.
  select distinct on (e.tenant_id, e.request_id)
    e.tenant_id, e.request_id, e.pet_id, e.pet_name, e.action, e.occurred_at,
    case when e.action = 'DELETE' then 'deleted' else e.after_state ->> 'status' end as outcome,
    case when e.action = 'DELETE' then e.before_state else e.after_state end as state,
    min(e.occurred_at) filter (where e.action = 'INSERT') over history as inserted_at,
    min(e.occurred_at) filter (where e.action = 'SNAPSHOT') over history as snapshot_at,
    max(e.occurred_at) filter (
      where e.action in ('INSERT', 'UPDATE')
        and e.after_state ->> 'status' in ('approved', 'rejected', 'withdrawn')
        and (e.before_state ->> 'status') is distinct from (e.after_state ->> 'status')
    ) over history as resolved_at,
    max(case when e.action = 'SNAPSHOT' then
      case e.after_state ->> 'status'
        when 'withdrawn' then (e.after_state ->> 'withdrawn_at')::timestamptz
        when 'approved' then (e.after_state ->> 'staff_responded_at')::timestamptz
        when 'rejected' then (e.after_state ->> 'staff_responded_at')::timestamptz
      end
    end) over history as snapshot_resolved_at
  from public.appointment_request_events e
  where public.has_tenant_any_staff_access(e.tenant_id)
  window history as (partition by e.tenant_id, e.request_id)
  order by e.tenant_id, e.request_id, e.id desc
)
select
  l.tenant_id, l.request_id, l.pet_id, l.outcome,
  coalesce(p.name, l.pet_name) as pet_name,
  nullif(btrim(concat_ws(' ', c.first_name, c.last_name)), '') as owner_name,
  c.phone as owner_phone,
  concat_ws(' ', coalesce(p.name, l.pet_name), c.first_name, c.last_name) as search_text,
  s.name as service_name,
  (l.state ->> 'desired_date')::date as desired_date,
  l.state ->> 'time_preference' as time_preference,
  -- The period filter uses arrival only. An old deleted snapshot can have no arrival.
  coalesce(r.created_at, l.inserted_at) as arrived_at,
  l.snapshot_at,
  case when l.action = 'DELETE' then l.occurred_at
       else coalesce(l.resolved_at, l.snapshot_resolved_at) end as closed_at,
  l.state ->> 'appointment_id' as appointment_id,
  booking.scheduled_at,
  p.id is not null as pet_available
from latest l
left join public.appointment_requests r
  on r.tenant_id = l.tenant_id and r.id = l.request_id and l.action <> 'DELETE'
left join public.pets p on p.tenant_id = r.tenant_id and p.id = r.pet_id
left join public.customers c on c.tenant_id = p.tenant_id and c.id = p.customer_id
left join public.services s on s.tenant_id = l.tenant_id and s.id = (l.state ->> 'service_id')::uuid
left join lateral (
  -- Prefer the original booking over any subsequent reschedule or cancellation.
  select coalesce(a.after_state ->> 'scheduled_at', a.before_state ->> 'scheduled_at')::timestamptz as scheduled_at
  from public.appointment_events a
  where a.tenant_id = l.tenant_id and a.appointment_id = l.state ->> 'appointment_id'
  order by (a.action = 'INSERT') desc, a.id desc
  limit 1
) booking on true
where l.outcome in ('approved', 'rejected', 'withdrawn', 'deleted');

revoke all on public.staff_request_archive from public, anon, authenticated, service_role;
grant select on public.staff_request_archive to authenticated;
