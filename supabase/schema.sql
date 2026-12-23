-- E-FlashCard – chạy 1 lần trong Supabase Dashboard → SQL Editor.
-- Chạy lại file này an toàn (idempotent). DB cũ (bản có Kiểm tra/Giáo viên): chạy migrate-2.sql.

-- ── 3.2.4 Bộ thẻ "Từ điển của em": thẻ do học sinh tạo, hiện ngay cho cả lớp ──
create table if not exists public.student_cards (
  id          uuid primary key default gen_random_uuid(),
  word        text not null check (char_length(word) between 1 and 40),
  meaning     text not null check (char_length(meaning) between 1 and 300),
  sentence    text not null check (char_length(sentence) between 1 and 300),
  related     text check (char_length(related) <= 200),
  image_path  text check (image_path ~ '^[0-9a-f-]{36}\.(webp|jpg|png)$'),
  author      text check (char_length(author) <= 40),
  class_name  text check (char_length(class_name) <= 20),
  created_at  timestamptz not null default now()
);
alter table public.student_cards enable row level security;

drop policy if exists "doc the" on public.student_cards;
create policy "doc the" on public.student_cards
  for select to anon, authenticated using (true);

drop policy if exists "gui the" on public.student_cards;
create policy "gui the" on public.student_cards
  for insert to anon, authenticated with check (true);

-- ── Ảnh của thẻ học sinh ──────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Chỉ nhận tên file dạng <uuid>.webp|jpg|png (tên do web tự sinh).
drop policy if exists "tai anh the" on storage.objects;
create policy "tai anh the" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'card-images' and name ~ '^[0-9a-f-]{36}\.(webp|jpg|png)$');
