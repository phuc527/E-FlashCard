-- ⚠️ XOÁ TOÀN BỘ DỮ LIỆU CŨ trong schema public (bảng, view, hàm, kiểu enum) – KHÔNG THỂ HOÀN TÁC.
-- Chạy file này trong Supabase SQL Editor, sau đó chạy supabase/schema.sql để tạo DB mới.
-- Không đụng tới auth, storage (ảnh đã tải lên vẫn còn), extensions.

do $$
declare r record;
begin
  for r in select table_name from information_schema.views where table_schema = 'public' loop
    execute format('drop view if exists public.%I cascade', r.table_name);
  end loop;
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('drop table if exists public.%I cascade', r.tablename);
  end loop;
  for r in
    select p.oid::regprocedure as fn
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    left join pg_depend d on d.objid = p.oid and d.deptype = 'e'
    where n.nspname = 'public' and d.objid is null
  loop
    execute format('drop function if exists %s cascade', r.fn);
  end loop;
  for r in
    select t.typname from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typtype = 'e'
  loop
    execute format('drop type if exists public.%I cascade', r.typname);
  end loop;
end $$;

drop policy if exists "tai anh the" on storage.objects;
