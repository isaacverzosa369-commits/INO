-- Server-owned schedules run without a browser, device, or signed-in session.
create table public.ph_holidays (
 holiday_date date primary key, name text not null,
 kind text not null check(kind in ('regular','special','working')),
 source_url text not null
);
create table public.ph_holiday_years (year integer primary key);
insert into public.ph_holiday_years values (2026),(2027);
alter table public.ph_holidays enable row level security;
alter table public.ph_holiday_years enable row level security;
grant select on public.ph_holidays,public.ph_holiday_years to anon,authenticated;
create policy holiday_calendar on public.ph_holidays for select using (true);
create policy holiday_years on public.ph_holiday_years for select using (true);

create table public.attendance_schedules (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false,
 weekdays integer[] not null check(cardinality(weekdays) between 1 and 7 and weekdays <@ array[0,1,2,3,4,5,6]),
 time_in time not null, time_out time not null check(time_out>time_in),
 effective_from timestamptz not null default now(), last_day date,
 version integer not null default 1
);
-- Kept separate from records so corrected/deleted entries are never recreated.
create table public.attendance_schedule_days (
 user_id uuid not null references auth.users(id) on delete cascade,
 work_date date not null, record_id text, planned_end timestamptz,
 primary key(user_id,work_date)
);
create table public.attendance_holiday_choices (
 user_id uuid not null references auth.users(id) on delete cascade,
 holiday_date date not null references public.ph_holidays(holiday_date),
 pause boolean not null,
 primary key(user_id,holiday_date)
);
do $$ declare t text; begin
 foreach t in array array['attendance_schedules','attendance_schedule_days','attendance_holiday_choices'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon,authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy own_schedule on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
 end loop;
end $$;

create function public.apply_attendance_schedule(owner_id uuid, as_of timestamptz default now())
returns void language plpgsql security definer set search_path='' as $$
declare sched public.attendance_schedules; occurrence record; work_day date;
 start_at timestamptz; end_at timestamptz; first_day date; today date;
 changed boolean:=false; rows_changed integer; is_holiday boolean; pause_day boolean;
begin
 -- Use the same lock as save_workspace, before locking a schedule.
 perform 1 from public.user_settings where user_id=owner_id for update;
 if not found then return; end if;
 select * into sched from public.attendance_schedules where user_id=owner_id for update;
 if not found then return; end if;
 -- An already-started shift retains its original time-out even when paused/edited.
 for occurrence in
  select a.id,d.planned_end from public.attendance_records a
  join public.attendance_schedule_days d on d.user_id=a.user_id and d.record_id=a.id
  where a.user_id=owner_id and a.ended_at is null and d.planned_end<=as_of
    and a.started_at<d.planned_end
    and not exists(select 1 from public.break_records b where b.user_id=owner_id
      and b.attendance_id=a.id and coalesce(b.ended_at,b.started_at)>d.planned_end)
 loop
  update public.break_records set ended_at=occurrence.planned_end
    where user_id=owner_id and attendance_id=occurrence.id and ended_at is null;
  update public.attendance_records set ended_at=occurrence.planned_end
    where user_id=owner_id and id=occurrence.id;
  changed:=true;
 end loop;
 if sched.enabled then
  today:=(as_of at time zone 'Asia/Manila')::date;
  first_day:=greatest((sched.effective_from at time zone 'Asia/Manila')::date,
    coalesce(sched.last_day+1,(sched.effective_from at time zone 'Asia/Manila')::date));
  -- Bounded catch-up; the cursor preserves remaining days for the next run.
  for work_day in select first_day+i from generate_series(0,least(today-first_day,365)) i loop
   start_at:=(work_day+sched.time_in) at time zone 'Asia/Manila';
   end_at:=(work_day+sched.time_out) at time zone 'Asia/Manila';
   if start_at>=sched.effective_from and start_at<=as_of
     and extract(dow from work_day)::integer=any(sched.weekdays)
     and exists(select 1 from public.ph_holiday_years where year=extract(year from work_day))
     and not exists(select 1 from public.attendance_schedule_days where user_id=owner_id and work_date=work_day) then
    select exists(select 1 from public.ph_holidays where holiday_date=work_day and kind<>'working') into is_holiday;
    select coalesce((select pause from public.attendance_holiday_choices where user_id=owner_id and holiday_date=work_day),true) into pause_day;
    -- Leave unanswered holidays pending. No hours accrue unless the user opts in.
    if not is_holiday or not pause_day then
     if not exists(select 1 from public.attendance_records a where a.user_id=owner_id
       and (tstzrange(a.started_at,a.ended_at,'[)') && tstzrange(start_at,end_at,'[)')
         or (a.started_at at time zone 'Asia/Manila')::date=work_day)) then
      insert into public.attendance_records(user_id,id,started_at,ended_at,note)
       values(owner_id,'auto-'||work_day,start_at,case when end_at<=as_of then end_at end,'Automatic attendance · scheduled hours');
      insert into public.attendance_schedule_days values(owner_id,work_day,'auto-'||work_day,end_at);
      changed:=true;
     else
      insert into public.attendance_schedule_days(user_id,work_date) values(owner_id,work_day);
     end if;
    end if;
   end if;
   if work_day<today or end_at<=as_of then
    update public.attendance_schedules set last_day=work_day where user_id=owner_id;
   end if;
  end loop;
 end if;
 if changed then
  update public.user_settings set revision=revision+1,updated_at=now() where user_id=owner_id;
 end if;
end $$;
revoke all on function public.apply_attendance_schedule(uuid,timestamptz) from public,anon,authenticated;

create function public.run_attendance_schedules() returns void
language plpgsql security definer set search_path='' as $$
declare owner_id uuid;
begin
 for owner_id in select user_id from public.attendance_schedules order by user_id loop
  begin
   perform public.apply_attendance_schedule(owner_id);
  exception when others then
   raise warning 'Automatic attendance failed for account %, SQLSTATE %',owner_id,sqlstate;
  end;
 end loop;
end $$;
revoke all on function public.run_attendance_schedules() from public,anon,authenticated;

create function public.attendance_schedule_status() returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); sched jsonb; ready boolean:=false;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if to_regclass('cron.job') is not null then
  execute 'select exists(select 1 from cron.job where jobname=''ino-automatic-attendance'' and active)' into ready;
 end if;
 select jsonb_build_object('enabled',enabled,'weekdays',weekdays,
   'timeIn',to_char(time_in,'HH24:MI'),'timeOut',to_char(time_out,'HH24:MI'),'version',version)
 into sched from public.attendance_schedules where user_id=owner_id;
 return jsonb_build_object('schedule',sched,'backgroundReady',ready,
  'holidays',coalesce((select jsonb_agg(to_jsonb(h) order by holiday_date) from public.ph_holidays h),'[]'::jsonb),
  'years',(select jsonb_agg(year order by year) from public.ph_holiday_years),
  'choices',coalesce((select jsonb_object_agg(holiday_date::text,pause) from public.attendance_holiday_choices where user_id=owner_id),'{}'::jsonb));
end $$;
revoke all on function public.attendance_schedule_status() from public,anon;
grant execute on function public.attendance_schedule_status() to authenticated;

create function public.save_attendance_schedule(expected_version integer,enabled_value boolean,days integer[],in_time text,out_time text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); current_version integer;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if enabled_value is null or days is null or cardinality(days) not between 1 and 7
   or not(days <@ array[0,1,2,3,4,5,6]) or array_position(days,null) is not null
   or in_time is null or out_time is null
   or in_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   or out_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   or out_time::time<=in_time::time then raise exception 'Choose weekdays and a time-out later than time-in on the same day'; end if;
 perform 1 from public.user_settings where user_id=owner_id for update;
 if not found then raise exception 'Sync your workspace before saving a schedule'; end if;
 select coalesce((select version from public.attendance_schedules where user_id=owner_id),0) into current_version;
 if expected_version is distinct from current_version then raise exception 'The schedule changed on another device. Reload it first'; end if;
 perform public.apply_attendance_schedule(owner_id);
 insert into public.attendance_schedules(user_id,enabled,weekdays,time_in,time_out)
  values(owner_id,enabled_value,days,in_time::time,out_time::time)
 on conflict(user_id) do update set enabled=excluded.enabled,weekdays=excluded.weekdays,
  time_in=excluded.time_in,time_out=excluded.time_out,effective_from=now(),last_day=null,version=public.attendance_schedules.version+1;
 return public.attendance_schedule_status();
end $$;
revoke all on function public.save_attendance_schedule(integer,boolean,integer[],text,text) from public,anon;
grant execute on function public.save_attendance_schedule(integer,boolean,integer[],text,text) to authenticated;

create function public.choose_attendance_holiday(day_value date,pause_value boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); start_at timestamptz; end_at timestamptz; sched public.attendance_schedules; rows_changed integer;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if pause_value is null or not exists(select 1 from public.ph_holidays where holiday_date=day_value and kind<>'working') then raise exception 'Choose a Philippine non-working holiday'; end if;
 perform 1 from public.user_settings where user_id=owner_id for update;
 select * into sched from public.attendance_schedules where user_id=owner_id for update;
 if not found then raise exception 'Save a schedule first'; end if;
 start_at:=(day_value+sched.time_in) at time zone 'Asia/Manila';
 end_at:=(day_value+sched.time_out) at time zone 'Asia/Manila';
 if now()>=end_at then raise exception 'This scheduled shift has ended. Correct the attendance record manually'; end if;
 insert into public.attendance_holiday_choices values(owner_id,day_value,pause_value)
 on conflict(user_id,holiday_date) do update set pause=excluded.pause;
 if pause_value then
  update public.break_records b set ended_at=now()
   where b.user_id=owner_id and b.ended_at is null
     and exists(select 1 from public.attendance_schedule_days d where d.user_id=owner_id
       and d.work_date=day_value and d.record_id=b.attendance_id);
  update public.attendance_records a set ended_at=now()
   where a.user_id=owner_id and a.ended_at is null and a.started_at<now()
     and exists(select 1 from public.attendance_schedule_days d where d.user_id=owner_id
       and d.work_date=day_value and d.record_id=a.id);
  get diagnostics rows_changed=row_count;
  if rows_changed>0 then update public.user_settings set revision=revision+1,updated_at=now() where user_id=owner_id; end if;
 else
  -- An unanswered holiday has no occurrence yet: allow today's scheduled catch-up.
  update public.attendance_schedules set last_day=least(last_day,day_value-1) where user_id=owner_id;
  perform public.apply_attendance_schedule(owner_id);
 end if;
 return public.attendance_schedule_status();
end $$;
revoke all on function public.choose_attendance_holiday(date,boolean) from public,anon;
grant execute on function public.choose_attendance_holiday(date,boolean) to authenticated;

-- Catch up on sign-in as well as cron; retains the existing revision protocol.
alter function public.read_workspace() rename to read_workspace_without_schedule;
revoke all on function public.read_workspace_without_schedule() from public,anon,authenticated;
create function public.read_workspace() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 perform public.apply_attendance_schedule(auth.uid());
 return public.read_workspace_without_schedule();
end $$;
revoke all on function public.read_workspace() from public,anon;
grant execute on function public.read_workspace() to authenticated;
