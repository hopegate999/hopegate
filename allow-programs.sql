-- 讓課程的「所屬計畫」可以選「婦女賦能成長計畫」（growth）。
-- 只有在後台儲存課程時出現「資料庫還不接受這個所屬計畫」才需要執行。
-- 執行方式：Supabase 專案 → SQL Editor → 貼上全部內容 → Run。
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'public.hg_courses'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%program%'
  loop
    execute format('alter table public.hg_courses drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.hg_courses
  add constraint hg_courses_program_check
  check (program in ('women', 'growth', 'family', 'kids', 'other'));
