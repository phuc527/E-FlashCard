-- E-FlashCard – chạy 1 lần trong Supabase Dashboard → SQL Editor.
-- TRƯỚC KHI CHẠY: thay 'DOI-MA-PIN' (cuối file) bằng mã PIN giáo viên của bạn (nên dài ≥ 8 kí tự).
-- Chạy lại file này an toàn (idempotent); muốn đổi PIN chỉ cần chạy lại khối cuối.

create extension if not exists pgcrypto with schema extensions;

-- ── 3.2.4 Bộ thẻ "Từ điển của em": thẻ do học sinh tạo ─────────────────
create table if not exists public.student_cards (
  id          uuid primary key default gen_random_uuid(),
  word        text not null check (char_length(word) between 1 and 40),
  meaning     text not null check (char_length(meaning) between 1 and 300),
  sentence    text not null check (char_length(sentence) between 1 and 300),
  related     text check (char_length(related) <= 200),
  image_path  text check (char_length(image_path) <= 200),
  author      text check (char_length(author) <= 40),
  class_name  text check (char_length(class_name) <= 20),
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.student_cards enable row level security;

drop policy if exists "doc the da duyet" on public.student_cards;
create policy "doc the da duyet" on public.student_cards
  for select to anon, authenticated using (approved);

drop policy if exists "gui the cho duyet" on public.student_cards;
create policy "gui the cho duyet" on public.student_cards
  for insert to anon, authenticated with check (approved = false);

-- ── 3.4 Thực nghiệm sư phạm: kết quả kiểm tra trước/sau ───────────────
create table if not exists public.test_results (
  id           uuid primary key default gen_random_uuid(),
  student      text not null check (char_length(student) between 1 and 60),
  class_name   text not null check (char_length(class_name) between 1 and 20),
  grp          text not null check (grp in ('thuc_nghiem', 'doi_chung')),
  phase        text not null check (phase in ('truoc', 'sau')),
  s_meaning    int  not null check (s_meaning between 0 and 4),
  s_system     int  not null check (s_system between 0 and 4),
  s_usage      int  not null check (s_usage between 0 and 4),
  essay        text check (char_length(essay) <= 500),
  essay_level  int  check (essay_level between 1 and 3),
  survey       jsonb,
  answers      jsonb,
  created_at   timestamptz not null default now()
);
alter table public.test_results enable row level security;

-- Học sinh chỉ được NỘP bài, không ai đọc được qua API (bảo vệ tên học sinh).
drop policy if exists "nop bai" on public.test_results;
create policy "nop bai" on public.test_results
  for insert to anon, authenticated with check (essay_level is null);

-- ── Ảnh của thẻ học sinh ──────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "tai anh the" on storage.objects;
create policy "tai anh the" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'card-images');

-- ── Mã PIN giáo viên (không có policy → không ai đọc được bảng này) ────
create table if not exists public.teacher_pin (
  id   int primary key default 1 check (id = 1),
  hash text not null
);
alter table public.teacher_pin enable row level security;

create or replace function public._pin_ok(pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if exists (select 1 from teacher_pin where hash = crypt(pin, hash)) then
    return true;
  end if;
  perform pg_sleep(1); -- làm chậm việc dò PIN
  raise exception 'Sai mã PIN' using errcode = '28P01';
end $$;
revoke all on function public._pin_ok(text) from public, anon, authenticated;

create or replace function public.teacher_cards(pin text)
returns setof public.student_cards
language plpgsql security definer set search_path = public as $$
begin
  perform _pin_ok(pin);
  return query select * from student_cards order by approved, created_at desc limit 500;
end $$;

-- approve = true: duyệt; approve = false: xoá thẻ.
-- ponytail: ảnh của thẻ bị xoá vẫn nằm trong bucket; xoá tay trong Storage nếu cần.
create or replace function public.teacher_moderate(pin text, card_id uuid, approve boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _pin_ok(pin);
  if approve then
    update student_cards set approved = true where id = card_id;
  else
    delete from student_cards where id = card_id;
  end if;
end $$;

create or replace function public.teacher_results(pin text)
returns setof public.test_results
language plpgsql security definer set search_path = public as $$
begin
  perform _pin_ok(pin);
  return query select * from test_results order by created_at;
end $$;

-- Giáo viên chấm câu tự luận theo Mức 1–3 (Bảng 3.6).
create or replace function public.teacher_grade(pin text, result_id uuid, level int)
returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _pin_ok(pin);
  update test_results set essay_level = level where id = result_id;
end $$;

create or replace function public.teacher_delete_result(pin text, result_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _pin_ok(pin);
  delete from test_results where id = result_id;
end $$;

grant execute on function public.teacher_cards(text), public.teacher_moderate(text, uuid, boolean),
  public.teacher_results(text), public.teacher_grade(text, uuid, int),
  public.teacher_delete_result(text, uuid) to anon, authenticated;

-- ── ĐẶT / ĐỔI MÃ PIN: thay DOI-MA-PIN rồi chạy ─────────────────────────
insert into public.teacher_pin (id, hash)
values (1, extensions.crypt('DOI-MA-PIN', extensions.gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;
