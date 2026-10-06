# Hướng dẫn cho tác tử lập trình (Codex, Claude…)

Dự án: **English Basics** – website tĩnh học tiếng Anh cơ bản bằng tiếng Việt cho học sinh và giáo viên, chạy trên GitHub Pages.
Chủ dự án: giáo viên (không chuyên lập trình) – mọi thay đổi phải giữ cho việc dùng và sửa bài **không cần cài đặt gì**.

## Quy tắc bắt buộc

- Chỉ HTML + CSS + JavaScript thuần. **Không** thêm framework, bước build, npm package hay máy chủ.
- Trang phải chạy khi mở trực tiếp `index.html` (file://) **và** trên GitHub Pages → dữ liệu để ở dạng `.js` gán vào `window.*`, không dùng `fetch()` tệp JSON.
- Giao diện, nhãn, thông báo, chú thích code: **tiếng Việt**. Nội dung học: tiếng Anh + nghĩa tiếng Việt.
- Ưu tiên điện thoại: nút ≥ 44 px, không cuộn ngang ở 360 px, hỗ trợ chế độ tối.
- Mọi chuỗi đưa vào HTML phải đi qua `EB.esc()`; mọi truy cập `localStorage` qua `EB.store` (có try/catch).
- Không đổi khóa lưu trữ (`eb_progress_v1`, `eb_wrong_v1`, `eb_history_v1`, `eb_profile`, `eb_draft`, `eb_use_draft`, `eb_accent`, `eb_rate`) – đổi sẽ làm mất tiến độ học sinh. Cần đổi cấu trúc thì thêm khóa mới có hậu tố phiên bản.
- Giữ nguyên cấu trúc dữ liệu bài học (mô tả ở đầu `data/lessons.js`); trường mới phải là tùy chọn và có giá trị mặc định.
- Không sao chép bài giảng/đề thi/ảnh có bản quyền; ảnh minh họa mặc định là emoji.

## Bản đồ mã

| Tệp | Vai trò |
|---|---|
| `index.html`, `assets/app.js` | Trang học sinh, định tuyến hash `#/`, `#/t/<id>/<vocab|pron|listen|quiz>`, `#/review`, `#/progress` |
| `teacher.html`, `assets/teacher.js` | Trang soạn bài: sửa dữ liệu → lưu nháp → xem trước / áp dụng trên máy → tải `lessons.js` |
| `assets/common.js` | `window.EB`: store, speak, speakLines, stop, shuffle, esc, imgHtml |
| `data/lessons.js` | Nội dung (`window.LESSONS`) |
| `data/config.js` | Cấu hình (`window.SITE_CONFIG`) |
| `docs/` | Đặc tả khoa học, hướng dẫn giáo viên |

## Kiểm tra trước khi xong việc

```bash
for f in assets/*.js data/*.js; do node --check "$f"; done
python3 -m http.server 8000   # mở http://localhost:8000 và http://localhost:8000/teacher.html
```

Tự chạy qua: chọn chủ đề → thẻ từ → phát âm → luyện nghe (Chấm điểm) → quiz 10 câu → tiến độ; ở trang giáo viên: thêm từ, xem trước, tải `lessons.js`. Không có lỗi trong console. Cập nhật `README.md` nếu thêm tính năng.
