-- INO: update the sync conflict label without touching user records.
-- Harden existing RPC validation without changing account records.
create or replace function public.save_workspace(expected_revision bigint, payload jsonb) returns bigint
 language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); current_revision bigint; a jsonb; b jsonb; ordinal integer;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if expected_revision is null or expected_revision<0 or octet_length(payload::text)>10485760 or jsonb_typeof(payload->'settings') is distinct from 'object' or jsonb_typeof(payload->'attendance') is distinct from 'array' or jsonb_typeof(payload->'journals') is distinct from 'array' or jsonb_typeof(payload->'transactions') is distinct from 'array' then raise exception 'Invalid workspace payload'; end if;
 if (payload->'settings'->>'theme') not in ('dark','light') or (payload->'settings'->>'timezone') is distinct from 'Asia/Manila' or (payload->'settings'->>'currency') is distinct from 'PHP' or (payload->'settings'->>'allowance')::numeric<0 then raise exception 'Invalid settings'; end if;

 -- Validate at the trust boundary before any records are changed.
 if payload is null or jsonb_typeof(payload) is distinct from 'object'
   or jsonb_typeof(payload->'drafts') is distinct from 'object'
   or jsonb_array_length(payload->'attendance')>10000
   or jsonb_array_length(payload->'journals')>10000
   or jsonb_array_length(payload->'transactions')>10000 then
   raise exception 'Invalid workspace payload';
 end if;
 if jsonb_typeof(payload->'settings'->'theme') is distinct from 'string'
   or coalesce(payload->'settings'->>'theme','') not in ('dark','light')
   or jsonb_typeof(payload->'settings'->'allowance') is distinct from 'number'
   or (payload->'settings'->>'allowance')::numeric not between 0 and 9007199254740991
   or trunc((payload->'settings'->>'allowance')::numeric)<>(payload->'settings'->>'allowance')::numeric
   or jsonb_typeof(payload->'settings'->'requiredHours') is distinct from 'number'
   or jsonb_typeof(payload->'settings'->'dailyHours') is distinct from 'number' then
   raise exception 'Invalid settings';
 end if;
 if exists(select 1 from unnest(array['name','school','company','position']) k
   where jsonb_typeof(payload->'settings'->k) is distinct from 'string'
     or length(payload->'settings'->>k)>500) then raise exception 'Invalid settings'; end if;
 if exists(select 1 from jsonb_array_elements(payload->'attendance') r
   where jsonb_typeof(r) is distinct from 'object'
     or jsonb_typeof(r->'start') is distinct from 'number'
     or jsonb_typeof(r->'breaks') is distinct from 'array'
     or jsonb_array_length(r->'breaks')>1000) then raise exception 'Invalid attendance'; end if;
 if exists(select 1 from jsonb_array_elements(payload->'journals') r
   where jsonb_typeof(r->'title') is distinct from 'string'
     or jsonb_typeof(r->'body') is distinct from 'string'
     or length(r->>'title')>1000 or length(r->>'body')>200000
     or jsonb_typeof(r->'updatedAt') is distinct from 'number') then raise exception 'Invalid journal'; end if;
 if exists(select 1 from jsonb_array_elements(payload->'transactions') r
   where jsonb_typeof(r->'amount') is distinct from 'number'
     or trunc((r->>'amount')::numeric)<>(r->>'amount')::numeric
     or jsonb_typeof(r->'category') is distinct from 'string'
     or jsonb_typeof(r->'note') is distinct from 'string'
     or length(r->>'category')>500 or length(r->>'note')>10000) then raise exception 'Invalid transaction'; end if;
 insert into public.user_settings(user_id) values(owner_id) on conflict do nothing;
 select revision into current_revision from public.user_settings where user_id=owner_id for update;
 if current_revision is distinct from expected_revision then raise exception 'INO_CONFLICT: another device changed these records'; end if;
 insert into public.profiles(user_id,full_name,school) values(owner_id,coalesce(payload->'settings'->>'name',''),coalesce(payload->'settings'->>'school','')) on conflict(user_id) do update set full_name=excluded.full_name,school=excluded.school;
 insert into public.internships(user_id,company,position,required_hours,daily_hours) values(owner_id,coalesce(payload->'settings'->>'company',''),coalesce(payload->'settings'->>'position',''),(payload->'settings'->>'requiredHours')::numeric,(payload->'settings'->>'dailyHours')::numeric) on conflict(user_id) do update set company=excluded.company,position=excluded.position,required_hours=excluded.required_hours,daily_hours=excluded.daily_hours;
 -- Whole-workspace synchronization is atomic. Revision mismatch aborts without deleting any records.
 delete from public.attendance_records where user_id=owner_id;
 delete from public.journal_entries where user_id=owner_id;
 delete from public.transactions where user_id=owner_id;
 for a in select value from jsonb_array_elements(payload->'attendance') loop
  insert into public.attendance_records(user_id,id,started_at,ended_at,note) values(owner_id,a->>'id',to_timestamp((a->>'start')::double precision/1000),to_timestamp((a->>'end')::double precision/1000),a->>'note');
  ordinal:=0;
  for b in select value from jsonb_array_elements(a->'breaks') loop
   insert into public.break_records(user_id,attendance_id,ordinal,started_at,ended_at) values(owner_id,a->>'id',ordinal,to_timestamp((b->>'start')::double precision/1000),to_timestamp((b->>'end')::double precision/1000)); ordinal:=ordinal+1;
  end loop;
 end loop;
 insert into public.journal_entries(user_id,id,entry_date,title,body,updated_at) select owner_id,j->>'id',(j->>'date')::date,j->>'title',coalesce(j->>'body',''),to_timestamp((j->>'updatedAt')::double precision/1000) from jsonb_array_elements(payload->'journals') j;
 insert into public.transactions(user_id,id,transaction_date,amount_centavos,kind,category,note) select owner_id,x->>'id',(x->>'date')::date,(x->>'amount')::bigint,x->>'kind',x->>'category',coalesce(x->>'note','') from jsonb_array_elements(payload->'transactions') x;
 update public.user_settings set settings=payload->'settings',drafts=coalesce(payload->'drafts','{}'),revision=current_revision+1,updated_at=now() where user_id=owner_id;
 return current_revision+1;
end $$;

revoke all on function public.validate_attendance_break() from public, anon, authenticated;
revoke all on function public.save_workspace(bigint,jsonb) from public, anon;
grant execute on function public.save_workspace(bigint,jsonb) to authenticated;
