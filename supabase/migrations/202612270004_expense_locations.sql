-- Purchase locations are optional and use existing transaction ownership rules.
alter table public.transactions add column pin jsonb check (
 pin is null or (kind='expense' and jsonb_typeof(pin)='object'
 and pin ?& array['lat','lon','time']
 and jsonb_typeof(pin->'lat')='number' and (pin->>'lat')::numeric between -85 and 85
 and jsonb_typeof(pin->'lon')='number' and (pin->>'lon')::numeric between -180 and 180
 and jsonb_typeof(pin->'time')='string' and pin->>'time' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
);

create or replace function public.read_workspace_without_schedule() returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare owner_id uuid:=auth.uid(); prefs public.user_settings; result jsonb;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 select * into prefs from public.user_settings where user_id=owner_id;
 if not found then return jsonb_build_object('revision',0,'data',null); end if;
 select jsonb_build_object(
  'settings',prefs.settings,'drafts',prefs.drafts,
  'attendance',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',a.id,'start',extract(epoch from a.started_at)*1000,'end',extract(epoch from a.ended_at)*1000,'note',a.note,'breaks',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('start',extract(epoch from b.started_at)*1000,'end',extract(epoch from b.ended_at)*1000)) order by b.ordinal) from public.break_records b where b.user_id=owner_id and b.attendance_id=a.id),'[]'::jsonb))) order by a.started_at desc) from public.attendance_records a where a.user_id=owner_id),'[]'::jsonb),
  'journals',coalesce((select jsonb_agg(jsonb_build_object('id',j.id,'date',j.entry_date,'title',j.title,'body',j.body,'updatedAt',extract(epoch from j.updated_at)*1000) order by j.entry_date desc) from public.journal_entries j where j.user_id=owner_id),'[]'::jsonb),
  'transactions',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',x.id,'date',x.transaction_date,'amount',x.amount_centavos,'kind',x.kind,'category',x.category,'note',x.note,'pin',x.pin)) order by x.transaction_date desc,x.pin->>'time' desc,x.id) from public.transactions x where x.user_id=owner_id),'[]'::jsonb)
 ) into result;
 return jsonb_build_object('revision',prefs.revision,'data',result);
end $$;

-- Reuse the existing validation, revision check and row lock in this transaction.
create function public.save_workspace_with_pins(expected_revision bigint,payload jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare new_revision bigint;
begin
 new_revision := public.save_workspace(expected_revision,payload);
 update public.transactions t set pin=x->'pin'
 from jsonb_array_elements(payload->'transactions') x
 where t.user_id=auth.uid() and t.id=x->>'id' and x ? 'pin';
 return new_revision;
end $$;
revoke all on function public.save_workspace_with_pins(bigint,jsonb) from public,anon;
grant execute on function public.save_workspace_with_pins(bigint,jsonb) to authenticated;
