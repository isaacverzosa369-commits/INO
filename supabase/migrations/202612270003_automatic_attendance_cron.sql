-- Supabase hosts pg_cron. Local test databases may not provide it.
do $$ begin
 if exists(select 1 from pg_available_extensions where name='pg_cron') then
  create extension if not exists pg_cron with schema pg_catalog;
  perform cron.schedule('ino-automatic-attendance','* * * * *','select public.run_attendance_schedules()');
 else
  raise notice 'pg_cron unavailable: schedule catch-up works on sync; background execution requires pg_cron';
 end if;
end $$;
