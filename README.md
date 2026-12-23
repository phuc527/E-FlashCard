# E-FlashCard – Mở rộng vốn từ lớp 5

Website e-flashcard minh hoạ **Chương 3** của luận văn _“Thiết kế và sử dụng e-flashcard trong dạy học mở rộng vốn từ cho học sinh lớp 5 theo định hướng phát triển năng lực ngôn ngữ”_ (Tiếng Việt 5 – Kết nối tri thức với cuộc sống). React + Vite + Supabase, không cần đăng nhập.

| Trang                        | Mục Chương 3                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/bo-the/tu-va-hinh`         | 3.2.1 Bộ thẻ “Từ và hình” (Bài 9 – Từ đồng nghĩa)                                                                      |
| `/bo-the/chon-tu-dat-nhat`   | 3.2.2 Bộ thẻ “Chọn từ đắt nhất” (Bài 11)                                                                               |
| `/bo-the/mot-tu-nhieu-nghia` | 3.2.3 Bộ thẻ “Một từ, nhiều nghĩa” (Bài 13, 15)                                                                        |
| `/tu-dien-cua-em`            | 3.2.4 Bộ thẻ “Từ điển của em” – học sinh tự tạo thẻ, giáo viên duyệt                                                   |
| Mỗi thẻ                      | 3.3 Năm bước: dự đoán → lật thẻ → giải thích → vận dụng → ôn lại; nút **Trình chiếu** cho lớp ít thiết bị              |
| `/on-tap`                    | 3.3 Ôn tập ngắt quãng (hộp Leitner, lưu trên máy)                                                                      |
| `/kiem-tra`                  | 3.4 Bài kiểm tra trước/sau thực nghiệm (3 tiêu chí Bảng 3.6) + phiếu hỏi                                               |
| `/giao-vien`                 | 3.1 Nguyên tắc & quy trình, mã QR (bước 6), Bảng 3.6, duyệt thẻ, thống kê (TB, ĐLC, t-test Welch, Cohen’s d, CSV), 3.5 |

## Chạy trên máy

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # tự kiểm tra thống kê + lịch ôn tập
npm run build
```

## Supabase

1. Mở Supabase → **SQL Editor**.
2. (Tuỳ chọn) chạy `supabase/reset.sql` để **xoá toàn bộ bảng/hàm cũ** trong schema `public`.
3. Mở `supabase/schema.sql`, thay `DOI-MA-PIN` ở cuối file bằng mã PIN giáo viên, rồi chạy. Đổi PIN sau này: chỉ chạy lại khối cuối file.

URL và publishable key đã đặt mặc định trong `src/lib/supabase.js` (key này công khai, quyền được giới hạn bằng RLS). Muốn dùng project khác: đặt biến `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Deploy Vercel

vercel.com/new → Import repo `E-FlashCard` → Framework **Vite** → Deploy. Không cần biến môi trường. `vercel.json` đã cấu hình để các đường dẫn SPA không bị 404.

## Ảnh chibi

- `public/chibi/*.webp`: 8 ảnh cắt từ bộ ảnh mẫu (lá, chân, mặt, mắt).
- Các hình còn lại vẽ bằng SVG trong `src/components/Art.jsx` cùng phong cách. Muốn thay bằng ảnh thật: đặt `ten-anh.webp` vào `public/chibi/` và thêm tên vào `PHOTOS` trong `Art.jsx`.

## Nội dung thẻ

Sửa trong `src/data/decks.js` (bộ thẻ) và `src/data/test.js` (bài kiểm tra). Nghĩa của từ đã được diễn đạt cho vừa sức học sinh lớp 5 – **cần đối chiếu Từ điển tiếng Việt** trước khi dạy (nguyên tắc 3.1.1).
