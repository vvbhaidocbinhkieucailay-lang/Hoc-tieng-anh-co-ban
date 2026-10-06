# Hướng dẫn cho giáo viên

## A. Đưa website lên GitHub Pages (làm 1 lần, ~10 phút)

1. Đăng nhập [github.com](https://github.com) → nút **New** (tạo repository).
   - Repository name: `hoc-tieng-anh-co-ban` · chọn **Public** → **Create repository**.
2. Trong repo mới, bấm **uploading an existing file** → kéo **toàn bộ nội dung** thư mục dự án (các tệp `index.html`, `teacher.html`, `.nojekyll` và các thư mục `assets`, `data`, `docs`, `audio`, `images`) vào → **Commit changes**.
   - Kéo các tệp/thư mục *bên trong* thư mục dự án, không kéo cả thư mục ngoài cùng.
3. **Settings → Pages** → *Source*: **Deploy from a branch** → Branch: **main**, thư mục **/(root)** → **Save**.
4. Đợi 1–2 phút, địa chỉ trang hiện ở đầu mục Pages, dạng:
   `https://<tên-tài-khoản>.github.io/hoc-tieng-anh-co-ban/`
   → gửi link (hoặc mã QR) cho học sinh.

Trang soạn bài: `https://<tên-tài-khoản>.github.io/hoc-tieng-anh-co-ban/teacher.html` (học sinh mở được nhưng không thay được bài, vì chỉ cô có quyền ghi vào repo).

## B. Thêm / sửa bài học

1. Mở `teacher.html` → chọn chủ đề hoặc **＋ Thêm chủ đề**.
2. Thêm từ: từng từ (**＋ Thêm từ**) hoặc nhiều từ (**📋 Dán nhiều từ** – dán thẳng các cột từ Google Sheets/Excel theo thứ tự: *từ, nghĩa, phiên âm, emoji/ảnh, câu ví dụ, nghĩa câu*).
3. Bài nghe: gõ lời thoại từng lượt (A, B…), bấm **▶ Nghe thử**. Nếu có MP3 thì điền đường dẫn `audio/ten-tep.mp3`.
4. Câu hỏi: gõ câu hỏi + phương án, chọn nút tròn ở đáp án đúng.
5. Xem cột bên trái: phải hiện **✔ Dữ liệu hợp lệ**.
6. **👀 Xem trước** → thử như học sinh.
7. **⬇️ Tải lessons.js** → trên GitHub mở thư mục `data` → **Add file → Upload files** → kéo `lessons.js` vào → **Commit changes**.

> Bản nháp tự lưu trên trình duyệt của máy cô. Đổi máy thì dùng **📂 Mở tệp** để mở lại `lessons.js` đã tải.

### Tải MP3 / ảnh

- GitHub → thư mục `audio` (hoặc `images`) → **Add file → Upload files**.
- Tên tệp không dấu, không khoảng trắng: `greetings.mp3`, `con-meo.png`.
- MP3 nên < 1 MB (mono, 64 kbps là đủ); ảnh < 200 KB.

## C. Nhận điểm của học sinh về Google Sheets (tùy chọn, miễn phí)

1. Tạo **Google Form** với 5 câu hỏi dạng *Trả lời ngắn*, đúng thứ tự: **Họ tên, Lớp, Chủ đề, Phần, Điểm**.
2. Tab **Câu trả lời** → **Liên kết với Trang tính** (tạo Google Sheets nhận điểm).
3. Nút **⋮** → **Lấy đường liên kết điền sẵn** → điền thử `A`, `B`, `C`, `D`, `E` → **Lấy đường liên kết** → **Sao chép**.
   Đường link có dạng:
   `https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.123=A&entry.456=B&entry.789=C&entry.111=D&entry.222=E`
4. Trên GitHub mở `data/config.js` → biểu tượng ✏️ → sửa phần `googleForm`:

```js
googleForm: {
  enabled: true,
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQL.../viewform",
  fields: {
    name: "entry.123",       // ô được điền A
    className: "entry.456",  // ô được điền B
    topic: "entry.789",      // C
    part: "entry.111",       // D
    score: "entry.222"       // E
  }
},
```

5. **Commit changes**. Sau khi làm bài, học sinh thấy nút **📨 Gửi điểm cho cô** → Form mở sẵn thông tin → học sinh bấm **Gửi**.

## D. Câu hỏi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Không có tiếng | Bật âm lượng; dùng Chrome/Edge/Safari bản mới; trên iPhone tắt chế độ im lặng. |
| Báo “Máy chưa có giọng Anh-Anh” | Máy thiếu gói giọng; trang tự dùng giọng tiếng Anh khác. Windows: *Settings → Time & language → Speech → Add voices → English (United Kingdom)*. |
| Sửa bài mà học sinh chưa thấy | Chờ 1–2 phút; học sinh tải lại trang (Ctrl+F5). |
| Học sinh đổi máy mất tiến độ | Bình thường – tiến độ lưu theo máy. Điểm đã gửi qua Google Form vẫn còn trong Sheets. |
| Muốn đổi tên trang, ngưỡng đạt, giọng mặc định | Sửa `data/config.js`. |
