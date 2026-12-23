-- Nâng cấp DB đã cài bản cũ (có Kiểm tra/Giáo viên) lên bản mới: bỏ phần giáo viên,
-- thẻ học sinh hiện ngay. Chạy 1 lần trong SQL Editor; chạy lại an toàn.
-- CẢNH BÁO: xoá vĩnh viễn bảng test_results (kết quả kiểm tra) và mã PIN.

drop function if exists public.teacher_cards(text);
drop function if exists public.teacher_moderate(text, uuid, boolean);
drop function if exists public.teacher_results(text);
drop function if exists public.teacher_grade(text, uuid, int);
drop function if exists public.teacher_delete_result(text, uuid);
drop function if exists public._pin_ok(text);
drop table if exists public.teacher_pin;
drop table if exists public.test_results;

drop policy if exists "doc the da duyet" on public.student_cards;
drop policy if exists "gui the cho duyet" on public.student_cards;
alter table public.student_cards drop column if exists approved;
alter table public.student_cards drop constraint if exists student_cards_image_path_check;
alter table public.student_cards add constraint student_cards_image_path_check
  check (image_path ~ '^[0-9a-f-]{36}\.(webp|jpg|png)$') not valid;

drop policy if exists "doc the" on public.student_cards;
create policy "doc the" on public.student_cards
  for select to anon, authenticated using (true);

drop policy if exists "gui the" on public.student_cards;
create policy "gui the" on public.student_cards
  for insert to anon, authenticated with check (true);

drop policy if exists "tai anh the" on storage.objects;
create policy "tai anh the" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'card-images' and name ~ '^[0-9a-f-]{36}\.(webp|jpg|png)$');
