# Học Lý GDPT 2018

Trang web tĩnh ôn luyện Vật lí THPT (Lớp 10, 11, 12) theo chương trình GDPT 2018. Chạy hoàn toàn bằng HTML/CSS/JS thuần trên trình duyệt, hiển thị công thức bằng CDN KaTeX công khai và lưu tiến độ cục bộ bằng `localStorage`.

## Tính năng chính

- **Luyện đề**: Lọc liên hoàn Khối lớp → Chương, Cấp độ (Phổ thông / HSG Thành phố), Dạng bài (Trắc nghiệm / Tự luận), Tỉnh/Thành và lọc nhanh **Ôn lại**.
- **Chấm điểm & Ôn lại**: Chấm trắc nghiệm trực tiếp (tô xanh/đỏ, tính điểm) và tự động lưu câu sai vào **Ôn lại** (kèm nút **Bỏ đánh dấu**).
- **Chấm tự luận HSG**: Nhập bài làm và bấm **Copy prompt chấm** để ghép sẵn đề bài + bài làm + đáp án gốc thành prompt giám khảo.
- **Lý thuyết**: Lộ trình chuẩn Lớp 10 → 11 → 12 kèm công thức trọng tâm và mục **Bẫy thường gặp**.
- **Nạp đề**: Dán JSON hoặc tải file `.json` từ máy tính/điện thoại để xem thử ngay trên trình duyệt (kèm **Copy JSON mẫu**).

## Cấu trúc thư mục

- `index.html` — Giao diện chính và CDN KaTeX
- `style.css` — Giao diện sáng, tối giản cho điện thoại và máy tính
- `app.js` — Logic lọc, chấm điểm, `localStorage`, nạp JSON
- `data/chapters.json` — Lộ trình 15 chương chuẩn GDPT 2018
- `data/questions.json` — Ngân hàng câu hỏi mẫu
- `data/theory.json` — Thẻ tóm tắt lý thuyết và bẫy theo chương
- `raw_exams/` — Nơi lưu nháp đề công khai (không lưu thông tin cá nhân)

## Hướng dẫn bật GitHub Pages miễn phí (từng bước)

1. Đẩy toàn bộ mã nguồn dự án lên repository công khai (Public) trên GitHub ở nhánh `main`.
2. Trên trang repository GitHub, mở tab **Settings** (Cài đặt).
3. Ở thanh bên trái, chọn mục **Pages**.
4. Tại phần **Build and deployment → Source**, chọn **Deploy from a branch**.
5. Ở mục **Branch**, chọn nhánh `main`, thư mục `/ (root)`, rồi bấm **Save**.
6. Chờ khoảng 1–2 phút và tải lại trang **Pages**; GitHub sẽ hiển thị đường dẫn trang web công khai của bạn để mở trên cả điện thoại và máy tính.

## Lưu ý bảo mật

- Không đưa thông tin cá nhân, email, đường dẫn máy tính cục bộ hoặc tài liệu hạn chế bản quyền vào repository.
