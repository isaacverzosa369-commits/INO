set search_path=public,extensions;
-- INO: account isolation, normalized records, and atomic optimistic synchronization.
create extension if not exists btree_gist with schema extensions;
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '', school text not null default ''
);
create table public.internships (
 user_id uuid primary key references auth.users(id) on delete cascade,
 company text not null default '', position text not null default '',
 required_hours numeric not null check(required_hours>0),
 daily_hours numeric not null check(daily_hours>0 and daily_hours<=24)
);
create table public.user_settings (
 user_id uuid primary key references auth.users(id) on delete cascade,
 settings jsonb not null default '{}', drafts jsonb not null default '{}',
 revision bigint not null default 0 check(revision>=0), updated_at timestamptz not null default now()
);
create table public.attendance_records (
 user_id uuid not null references auth.users(id) on delete cascade,
 id text not null check(length(id) between 1 and 160),
 started_at timestamptz not null, ended_at timestamptz, note text,
 primary key(user_id,id), check(ended_at is null or ended_at>started_at),
 exclude using gist (user_id with =, tstzrange(started_at,ended_at,'[)') with &&)
);
create unique index one_active_session_per_user on public.attendance_records(user_id) where ended_at is null;
create table public.break_records (
 user_id uuid not null, attendance_id text not null, ordinal integer not null,
 started_at timestamptz not null, ended_at timestamptz,
 primary key(user_id,attendance_id,ordinal),
 foreign key(user_id,attendance_id) references public.attendance_records(user_id,id) on delete cascade,
 check(ended_at is null or ended_at>=started_at),
 exclude using gist(user_id with =, attendance_id with =, tstzrange(started_at,ended_at,'[)') with &&)
);
create table public.journal_entries (
 user_id uuid not null references auth.users(id) on delete cascade,
 id text not null check(length(id) between 1 and 160), entry_date date not null,
 title text not null, body text not null default '', updated_at timestamptz not null,
 primary key(user_id,id)
);
create table public.transactions (
 user_id uuid not null references auth.users(id) on delete cascade,
 id text not null check(length(id) between 1 and 160), transaction_date date not null,
 amount_centavos bigint not null check(amount_centavos>0 and amount_centavos<=9007199254740991),
 kind text not null check(kind in ('expense','income')), category text not null, note text not null default '',
 primary key(user_id,id)
);
create index journals_by_date on public.journal_entries(user_id,entry_date desc);
create index transactions_by_date on public.transactions(user_id,transaction_date desc);

create function public.validate_attendance_break() returns trigger language plpgsql set search_path='' as $$
declare a public.attendance_records;
begin
 select * into strict a from public.attendance_records where user_id=new.user_id and id=new.attendance_id;
 if new.started_at<a.started_at or (a.ended_at is not null and (new.ended_at is null or new.ended_at>a.ended_at)) then
  raise exception 'Break must be within its attendance session';
 end if;
 return new;
end $$;
create trigger validate_attendance_break before insert or update on public.break_records for each row execute function public.validate_attendance_break();

-- Direct client writes are intentionally unavailable: mutations go through the revision-checked RPC.
do $$ declare t text; begin
 foreach t in array array['profiles','internships','user_settings','attendance_records','break_records','journal_entries','transactions'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy own_records on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
 end loop;
end $$;

create function public.read_workspace() returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare owner_id uuid:=auth.uid(); prefs public.user_settings; result jsonb;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 select * into prefs from public.user_settings where user_id=owner_id;
 if not found then return jsonb_build_object('revision',0,'data',null); end if;
 select jsonb_build_object(
  'settings',prefs.settings,'drafts',prefs.drafts,
  'attendance',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',a.id,'start',extract(epoch from a.started_at)*1000,'end',extract(epoch from a.ended_at)*1000,'note',a.note,'breaks',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('start',extract(epoch from b.started_at)*1000,'end',extract(epoch from b.ended_at)*1000)) order by b.ordinal) from public.break_records b where b.user_id=owner_id and b.attendance_id=a.id),'[]'::jsonb))) order by a.started_at desc) from public.attendance_records a where a.user_id=owner_id),'[]'::jsonb),
  'journals',coalesce((select jsonb_agg(jsonb_build_object('id',j.id,'date',j.entry_date,'title',j.title,'body',j.body,'updatedAt',extract(epoch from j.updated_at)*1000) order by j.entry_date desc) from public.journal_entries j where j.user_id=owner_id),'[]'::jsonb),
  'transactions',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'date',x.transaction_date,'amount',x.amount_centavos,'kind',x.kind,'category',x.category,'note',x.note) order by x.transaction_date desc) from public.transactions x where x.user_id=owner_id),'[]'::jsonb)
 ) into result;
 return jsonb_build_object('revision',prefs.revision,'data',result);
end $$;

create function public.save_workspace(expected_revision bigint, payload jsonb) returns bigint
 language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); current_revision bigint; a jsonb; b jsonb; ordinal integer;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if expected_revision<0 or octet_length(payload::text)>10485760 or jsonb_typeof(payload->'settings') is distinct from 'object' or jsonb_typeof(payload->'attendance') is distinct from 'array' or jsonb_typeof(payload->'journals') is distinct from 'array' or jsonb_typeof(payload->'transactions') is distinct from 'array' then raise exception 'Invalid workspace payload'; end if;
 if (payload->'settings'->>'theme') not in ('dark','light') or (payload->'settings'->>'timezone') is distinct from 'Asia/Manila' or (payload->'settings'->>'currency') is distinct from 'PHP' or (payload->'settings'->>'allowance')::bigint<0 then raise exception 'Invalid settings'; end if;
 insert into public.user_settings(user_id) values(owner_id) on conflict do nothing;
 select revision into current_revision from public.user_settings where user_id=owner_id for update;
 if current_revision<>expected_revision then raise exception 'INO_CONFLICT: another device changed these records'; end if;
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
revoke all on function public.read_workspace() from public,anon;
revoke all on function public.save_workspace(bigint,jsonb) from public,anon;
grant execute on function public.read_workspace() to authenticated;
grant execute on function public.save_workspace(bigint,jsonb) to authenticated;
