# E-FlashCard – Mở rộng vốn từ lớp 5

Website e-flashcard minh hoạ **Chương 3** của luận văn _“Thiết kế và sử dụng e-flashcard trong dạy học mở rộng vốn từ cho học sinh lớp 5 theo định hướng phát triển năng lực ngôn ngữ”_ (Tiếng Việt 5 – Kết nối tri thức với cuộc sống). React + Vite + Supabase, không cần đăng nhập.

| Trang                        | Mục Chương 3                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `/bo-the/tu-va-hinh`         | 3.2.1 Bộ thẻ “Từ và hình” (Bài 9 – Từ đồng nghĩa)                                                                            |
| `/bo-the/chon-tu-dat-nhat`   | 3.2.2 Bộ thẻ “Chọn từ phù hợp nhất” (Bài 11)                                                                                 |
| `/bo-the/mot-tu-nhieu-nghia` | 3.2.3 Bộ thẻ “Một từ, nhiều nghĩa” (Bài 13, 15)                                                                              |
| `/bo-the/tim-tu-dong-nghia`  | Bộ thẻ bổ sung “Tìm từ đồng nghĩa” (luyện thêm cho Bài 9, 11), nội dung ở `src/data/synonymDeck.js`                          |
| `/bo-the/luyen-tu-da-nghia`  | Bộ thẻ bổ sung “Luyện từ đa nghĩa” (luyện thêm cho Bài 13, 15), nội dung ở `src/data/polysemyDeck.js`                        |
| `/tu-dien-cua-em`            | 3.2.4 Bộ thẻ “Từ điển của em” – học sinh tự tạo thẻ, thẻ hiện ngay trong Tủ thẻ của lớp                                      |
| Mỗi thẻ                      | 3.3 Chọn đáp án → lật thẻ (nghĩa, ví dụ) → vận dụng → ôn lại; nút **Trình chiếu** cho lớp ít thiết bị; thứ tự thẻ ngẫu nhiên |
| `/on-tap`                    | 3.3 Ôn tập ngắt quãng (hộp Leitner, lưu trên máy)                                                                            |

## Chạy trên máy

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # tự kiểm tra lịch ôn tập
npm run build
```

## Supabase

1. Mở Supabase → **SQL Editor**.
2. DB mới: chạy `supabase/schema.sql`.
3. DB đã cài bản cũ (có Kiểm tra/Giáo viên): chạy `supabase/migrate-2.sql` (xoá bảng kết quả kiểm tra, mã PIN; thẻ học sinh hiện ngay). Hoặc chạy `supabase/reset.sql` (xoá **toàn bộ** bảng/hàm trong `public`) rồi `schema.sql`.

URL và publishable key đã đặt mặc định trong `src/lib/supabase.js` (key này công khai, quyền được giới hạn bằng RLS). Muốn dùng project khác: đặt biến `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Deploy Vercel

vercel.com/new → Import repo `E-FlashCard` → Framework **Vite** → Deploy. Không cần biến môi trường. `vercel.json` đã cấu hình để các đường dẫn SPA không bị 404.

## CI/CD

- **CI**: GitHub Actions (`.github/workflows/ci.yml`) chạy `npm run check` và `npm run build` với mỗi pull request và mỗi lần push lên `main`.
- **CD**: Vercel tự deploy: push lên `main` ra bản chính thức, nhánh khác ra bản xem thử. `check` hoặc `build` lỗi thì Vercel không deploy, web giữ bản cũ.

## Ảnh chibi

- `public/chibi/*.webp`: 8 ảnh cắt từ bộ ảnh mẫu (lá, chân, mặt, mắt).
- Các hình còn lại vẽ bằng SVG trong `src/components/Art.jsx` cùng phong cách. Muốn thay bằng ảnh thật: đặt `ten-anh.webp` vào `public/chibi/` và thêm tên vào `PHOTOS` trong `Art.jsx`.

## Nội dung thẻ

Sửa trong `src/data/decks.js` (hai bộ bổ sung: `src/data/synonymDeck.js`, `src/data/polysemyDeck.js`). Nghĩa của từ đã được diễn đạt cho vừa sức học sinh lớp 5 – **cần đối chiếu Từ điển tiếng Việt** trước khi dạy (nguyên tắc 3.1.1).
