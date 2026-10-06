# 🎧 English Basics – Học tiếng Anh cơ bản theo chủ đề

Website học tiếng Anh cơ bản bằng tiếng Việt cho **học sinh** và **giáo viên**: học từ vựng, nghe phát âm, luyện nghe và làm quiz.
Chỉ gồm HTML + CSS + JavaScript thuần: không cần máy chủ, không cần cài đặt, không đăng nhập, không mất phí.

```
Chọn chủ đề → 📖 Thẻ từ vựng → 🗣️ Phát âm → 🎧 Luyện nghe → 📝 Quiz 10 câu → Điểm + lời động viên
```

## Chạy thử

**Cách 1 – mở trực tiếp (dễ nhất)**
1. Giải nén thư mục `hoc-tieng-anh-co-ban`.
2. Bấm đúp `index.html` → mở bằng **Chrome** hoặc **Edge**.
3. Trang giáo viên: bấm đúp `teacher.html` (hoặc link *Trang giáo viên* ở cuối trang).

**Cách 2 – chạy máy chủ nhỏ trên máy** (giống khi đưa lên mạng)
```bash
cd hoc-tieng-anh-co-ban
python -m http.server 8000      # hoặc: npx serve .
```
Mở `http://localhost:8000` trên máy tính. Điện thoại cùng mạng Wi-Fi mở `http://<địa-chỉ-IP-máy-tính>:8000`.

**Cách 3 – đưa lên mạng miễn phí bằng GitHub Pages**: xem [docs/HUONG-DAN-GIAO-VIEN.md](docs/HUONG-DAN-GIAO-VIEN.md), mục A.

> Phát âm dùng chức năng đọc văn bản có sẵn của trình duyệt (Web Speech API). Nên dùng Chrome, Edge hoặc Safari bản mới. Nếu máy chưa có giọng Anh-Anh hoặc Anh-Mỹ, trang sẽ báo và dùng giọng tiếng Anh khác.

## Tính năng

### Học sinh – `index.html`
| Mục | Nội dung |
|---|---|
| Trang chủ | 4 chủ đề: **Chào hỏi, Gia đình, Trường học, Con vật**; thanh tiến độ từng chủ đề |
| Thẻ từ vựng | 10 thẻ/chủ đề: ảnh, từ tiếng Anh, phiên âm, nghĩa tiếng Việt, câu ví dụ, nút 🔊 nghe |
| Phát âm | Nghe mẫu (thường + chậm) rồi đến lượt học sinh đọc theo; đổi giọng 🇬🇧/🇺🇸 |
| Luyện nghe | Phát bài nghe ngắn, nghe lại không giới hạn, trắc nghiệm, nút **Chấm điểm**, xem lời bài nghe |
| Quiz | 10 câu tự sinh, 4 dạng: nhìn hình, Anh→Việt, nghe chọn từ, Việt→Anh; điểm + lời động viên |
| Ôn tập | *Ôn lại từ hay sai*, trang *Tiến độ*, lịch sử làm bài |

Tiến độ lưu tạm trong trình duyệt (`localStorage`) của từng máy.

### Giáo viên – `teacher.html`
- Thêm/sửa/xóa/sắp xếp **chủ đề** (tên, emoji, màu, trình độ).
- Thêm/sửa **từ vựng**; dán nhiều từ một lúc từ Excel/Google Sheets.
- Soạn **bài nghe**: gõ lời thoại để máy đọc, hoặc **chọn tệp MP3** (tệp ≤ 600 KB được nhúng thẳng vào bài; tệp lớn hơn thì tải vào thư mục `audio/`).
- Soạn **câu hỏi trắc nghiệm**, chọn đáp án đúng.
- Tự kiểm tra lỗi dữ liệu; **👀 Xem trước** như học sinh.
- **📌 Áp dụng trên máy này**: trang học sinh trên cùng máy dùng ngay bài vừa soạn (hợp khi dạy bằng máy chiếu).
- **⬇️ Tải lessons.js** để cập nhật bài cho mọi học sinh qua GitHub.

## Dữ liệu mẫu

`data/lessons.js` có sẵn đầy đủ chủ đề **Chào hỏi (Greetings)**: 10 từ (hello, hi, good morning, good afternoon, good evening, goodbye, thank you, sorry, please, nice to meet you), một hội thoại 7 lượt và 5 câu hỏi nghe. Ba chủ đề còn lại cũng có dữ liệu mẫu để dùng ngay; giáo viên sửa hoặc thay tùy ý.

## Cấu trúc mã

| Tệp | Vai trò |
|---|---|
| `index.html` | Khung trang học sinh |
| `teacher.html` | Khung trang giáo viên |
| `data/lessons.js` | Nội dung bài học (`window.LESSONS`) – cấu trúc ghi ở đầu tệp |
| `data/config.js` | Cấu hình: tên trang, giọng mặc định, ngưỡng đạt, Google Form nhận điểm, tài liệu tham khảo |
| `assets/common.js` | Dùng chung: lưu trữ an toàn, phát âm, xáo trộn, chống chèn mã HTML |
| `assets/app.js` | Trang học sinh: định tuyến `#/…`, 4 bước học, quiz, ôn từ sai, tiến độ |
| `assets/teacher.js` | Trang giáo viên: trình soạn, kiểm tra lỗi, audio, xem trước, xuất tệp |
| `assets/style.css`, `assets/teacher.css` | Giao diện (ưu tiên điện thoại, có chế độ tối) |
| `audio/`, `images/` | MP3 và ảnh riêng (tùy chọn) |
| `docs/` | Đặc tả khoa học, hướng dẫn giáo viên |

Thêm một chủ đề bằng tay: chép một khối `{ id: …, words: […], listening: {…} }` trong `data/lessons.js`, đổi `id` không trùng.

## Bản quyền nội dung

Từ vựng, câu ví dụ, bài nghe và câu hỏi được biên soạn riêng cho dự án; ảnh minh họa dùng emoji. Tài liệu bên ngoài chỉ dẫn link.
