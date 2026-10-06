# Đặc tả & cơ sở khoa học – Website “English Basics”

> Phiên bản 1.0 · 06/10/2026 · Người thiết kế nội dung: Lê Thị Thu Hiền
> Phạm vi: website tĩnh trên GitHub Pages, **một giáo viên** quản lý, học sinh trình độ cơ bản (Pre-A1 → A1, CEFR).

---

## 1. Mục tiêu

Học sinh mất gốc hoặc trình độ cơ bản có thể **tự học trong 10–15 phút mỗi chủ đề**, theo một chu trình cố định:

```
Chọn chủ đề → 1. Từ vựng → 2. Phát âm → 3. Luyện nghe → 4. Kiểm tra → Kết quả & ôn từ sai
```

Sau mỗi chủ đề, học sinh có thể:

| Mục tiêu | Tiêu chí đạt (mặc định, chỉnh trong `data/config.js`) |
|---|---|
| Nhận biết nghĩa và hình ảnh của 10 từ | Quiz từ vựng ≥ 8/10 |
| Nghe – nhận diện âm thanh của từ | Câu hỏi dạng “nghe chọn từ” trong quiz |
| Bắt chước phát âm mẫu Anh-Anh / Anh-Mỹ | Hoàn thành “Nghe – đọc theo” ≥ 5 từ |
| Nghe hiểu ý chính và chi tiết đoạn 20–40 giây | Luyện nghe ≥ 4/5 |

## 2. Phân tích đề xuất ban đầu và các điểm đã chỉnh sửa

Đề xuất ban đầu có định hướng đúng (bài ngắn, nghe nhiều lần, kiểm tra ngay, tách kỹ năng). Khi đối chiếu với **ràng buộc kỹ thuật** (web tĩnh, không máy chủ, không phát sinh phí) và **cơ sở lý luận dạy học**, có các điểm cần điều chỉnh:

| # | Đề xuất ban đầu | Vấn đề | Đã chỉnh thành |
|---|---|---|---|
| 1 | Giáo viên **đăng nhập** | Trên web tĩnh, mật khẩu nằm trong mã JS → ai cũng đọc được; đây là bảo mật giả. | Bỏ đăng nhập. Trang `teacher.html` chỉ **tạo tệp trên máy cô**; quyền thay bài thực sự là **quyền ghi vào repo GitHub** (an toàn thật). |
| 2 | Giáo viên **xem điểm theo từng học sinh** trên web | Web tĩnh không có cơ sở dữ liệu chung. | Điểm lưu trên máy học sinh (trang *Tiến độ*). Muốn gom điểm: bật **Google Form điền sẵn** → điểm về **Google Sheets** của cô (miễn phí). Dự phòng: nút *Sao chép kết quả* để nộp qua Zalo/LMS. |
| 3 | Giáo viên **tải MP3, thêm ảnh** qua web | Web tĩnh không nhận tải tệp. | Tải tệp vào thư mục `audio/`, `images/` trên GitHub (kéo – thả), ghi đường dẫn trong trang soạn bài. |
| 4 | **Hình minh họa** cho mọi từ | Ảnh lấy từ mạng dễ vi phạm bản quyền, nặng trang. | Mặc định dùng **emoji** (nhẹ, miễn phí, hiển thị mọi máy); ảnh riêng là tùy chọn. |
| 5 | Phát âm bằng giọng có sẵn của trình duyệt | Đúng hướng (0 đồng), nhưng **máy không phải lúc nào cũng có giọng en-GB/en-US**. | Tự chọn giọng tốt nhất; nếu thiếu giọng thì **báo cho học sinh** và dùng giọng tiếng Anh khác. Có chế độ **đọc chậm**. |
| 6 | Quiz 10 câu từ vựng | Nếu chỉ một dạng “Anh → Việt” thì chỉ kiểm tra nhận biết. | 4 dạng luân phiên: *hình → từ*, *Anh → Việt*, *nghe → từ*, *Việt → Anh* (từ nhận biết đến gợi nhớ). Thứ tự câu và phương án **xáo trộn** mỗi lần làm. |
| 7 | “Điểm và lời khen” | Lời khen chung chung ít tác dụng học tập. | **Phản hồi ngay sau từng câu** (đúng/sai + đáp án + phát âm lại), lời nhận xét theo mức điểm kèm **việc cần làm tiếp**, danh sách **từ cần ôn**. |
| 8 | Không có ôn tập | Thiếu lặp lại giãn cách → quên nhanh. | Chế độ **Ôn từ hay sai** gom từ sai ở mọi chủ đề; từ được gỡ khỏi danh sách khi trả lời đúng. |
| 9 | Luyện nghe: nghe rồi trả lời | Thiếu bước hậu nghe. | Sau khi nộp: hiện **lời bài nghe**, **nghe lại có tô sáng từng câu** để dò. |
| 10 | Thu âm luyện nói | Hợp lý ở giai đoạn sau. | Giữ ở **giai đoạn 2**; giai đoạn 1 dùng kỹ thuật **nghe – đọc theo (shadowing)** có đếm ngược. |

Nhận định trong đề xuất rằng Cambridge English và British Council tổ chức tài nguyên tự học theo từng mảng kỹ năng (từ vựng, ngữ pháp, nghe, nói…) với hoạt động ngắn là phù hợp với cách các trang LearnEnglish/Cambridge trình bày công khai; tuy nhiên đây là **mô hình tham khảo về tổ chức**, không phải căn cứ khoa học. Căn cứ khoa học được nêu ở mục 3.

## 3. Cơ sở khoa học của từng quyết định thiết kế

| Nguyên lý | Nguồn | Thể hiện trên website |
|---|---|---|
| **Tải nhận thức** – người mới học có bộ nhớ làm việc hạn chế | Sweller (1988); Mayer (2020) – nguyên tắc *phân đoạn*, *huấn luyện trước* | Mỗi chủ đề 10 từ; mỗi bước một màn hình; học từ (*huấn luyện trước*) **trước** khi nghe đoạn hội thoại chứa các từ đó. |
| **Mã hóa kép** – lời + hình được ghi nhớ tốt hơn chỉ lời | Paivio (1986); Mayer (2020) – nguyên tắc *đa phương tiện* | Thẻ từ: hình + chữ + âm thanh + câu ví dụ. |
| **Số lần gặp từ** – cần nhiều lần tiếp xúc để nắm từ | Nation (2013); Webb (2007) | Một từ được gặp ≥ 5 lần trong chu trình: thẻ từ, câu ví dụ, phát âm, bài nghe, quiz (và ôn từ sai). |
| **Hiệu ứng kiểm tra** – tự gợi nhớ củng cố trí nhớ hơn đọc lại | Roediger & Karpicke (2006) | Quiz ngay sau khi học; dạng *Việt → Anh* buộc gợi nhớ. |
| **Lặp lại giãn cách** | Cepeda và cs. (2006) | Chế độ *Ôn từ hay sai* làm vào các buổi sau. |
| **Phản hồi** – hiệu quả khi cụ thể, kịp thời, chỉ ra bước tiếp theo | Hattie & Timperley (2007) | Phản hồi tức thì từng câu; nhận xét theo mức điểm kèm hướng ôn. |
| **Quy trình dạy nghe** trước – trong – sau | Field (2008); Vandergrift & Goh (2012) | *Trước*: học từ khóa. *Trong*: nghe nhiều lần, lần 1 ý chính, lần 2 chi tiết, có đọc chậm. *Sau*: lời bài + nghe dò. |
| **Phát âm hướng tới dễ hiểu** (không ép giọng bản ngữ) | Derwing & Munro (2015) | Cho nghe **cả hai giọng** Anh-Anh/Anh-Mỹ; IPA làm điểm tựa; shadowing. |
| **Chuẩn đầu ra** | CEFR Companion Volume (Council of Europe, 2020); Chương trình GDPT 2018 môn Tiếng Anh | Chủ đề quen thuộc (bản thân, gia đình, trường học, con vật), câu đơn, hội thoại chậm – đúng mô tả Pre-A1/A1. |

## 4. Nội dung phiên bản 1

| Chủ đề | Từ vựng (10) | Bài nghe | Câu hỏi nghe |
|---|---|---|---|
| 👋 Greetings – Chào hỏi | hello, hi, good morning/afternoon/evening, goodbye, thank you, sorry, please, nice to meet you | Hội thoại học sinh – thầy giáo (7 lượt) | 5 |
| 👨‍👩‍👧 Family – Gia đình | father, mother, brother, sister, grandfather, grandmother, baby, parents, uncle, aunt | Mai giới thiệu gia đình | 5 |
| 🏫 School – Trường học | teacher, student, book, notebook, pen, pencil, ruler, school bag, classroom, computer | Hội thoại về cặp sách | 5 |
| 🐾 Animals – Con vật | dog, cat, bird, fish, rabbit, duck, cow, monkey, tiger, elephant | Giới thiệu trang trại | 5 |

Mọi câu ví dụ, bài nghe và câu hỏi đều do dự án tự biên soạn. Bài nghe dài 45–65 từ (≈ 20–40 giây ở tốc độ đọc 0,9), mỗi bài dùng lại 5–8 từ của chủ đề.

**Quy tắc biên soạn khi thêm chủ đề mới** (trang soạn bài tự kiểm tra):

- 8–12 từ/chủ đề; tối thiểu 4 từ để tạo được câu trắc nghiệm 4 phương án.
- Không trùng từ tiếng Anh, tránh trùng nghĩa tiếng Việt (để không có 2 đáp án đúng).
- Bài nghe ≤ 110 từ, dùng lại **ít nhất 5 từ** của chủ đề.
- Câu hỏi nghe: 2–3 câu ý chính + 2–3 câu chi tiết; đáp án đúng **đặt ở vị trí khác nhau**.

## 5. Liên kết với lộ trình “48 ngày lấy gốc tiếng Anh”

Bảng Google Sheets cô đang dùng là **lộ trình ngữ pháp – nghe** của một khóa học bên ngoài (to be → động từ thường → các thì → ngữ âm, trọng âm → từ để hỏi → nghe số, tên → động từ khuyết thiếu → liên từ → câu điều kiện → nghe điền từ, chính tả, giờ, ngày tháng, địa điểm). Website này **bổ trợ** chứ không thay thế lộ trình đó:

| Lộ trình 48 ngày | Website English Basics |
|---|---|
| Trọng tâm: ngữ pháp, cấu trúc câu | Trọng tâm: từ vựng theo chủ đề, phát âm, nghe hiểu |
| Bài giảng + bài thi của khóa học | Bài ngắn tự biên soạn, kiểm tra ngay, ôn từ sai |

Gợi ý ghép đôi khi dạy: *Ngày 1–4 (to be, Who/What/Where/When)* ↔ **Greetings, Family**; *Ngày 5–8 (động từ thường, hiện tại đơn)* ↔ **School, Animals**; *Ngày 21, 31–33 (nghe số, giờ, ngày tháng, địa điểm)* ↔ chủ đề mới ở giai đoạn 2 (**Numbers, Time, Days & Months, Places**).

Website **chỉ đặt đường link** tới bảng (mục *Tài liệu tham khảo*), không sao chép bài giảng hay đề thi của khóa học để tránh vấn đề bản quyền.

## 6. Kiến trúc kỹ thuật

```
index.html          Trang học sinh (định tuyến #/…; chạy trên GitHub Pages hoặc mở trực tiếp)
teacher.html        Trang soạn bài của giáo viên (không cần máy chủ)
data/config.js      Cấu hình: tên trang, giọng mặc định, ngưỡng đạt, Google Form, tài liệu tham khảo
data/lessons.js     Toàn bộ nội dung bài học (giáo viên thay tệp này để cập nhật)
assets/             CSS + JS (không dùng thư viện ngoài)
audio/  images/     MP3 bài nghe, ảnh minh họa riêng (tùy chọn)
docs/               Tài liệu
```

- **Không thư viện, không bước build** → cô chỉ cần kéo – thả tệp trên GitHub.
- Dữ liệu ở dạng `.js` (không phải `.json`) để trang chạy được cả khi mở trực tiếp tệp `index.html` trên máy (không cần máy chủ).
- Phát âm: Web Speech API (`speechSynthesis`) – miễn phí, chạy trên Chrome, Edge, Safari, Chrome Android.
- Lưu tiến độ: `localStorage` trên máy học sinh, có xử lý khi trình duyệt chặn bộ nhớ.
- Giao diện: ưu tiên điện thoại (nút ≥ 44 px), hỗ trợ chế độ tối, điều hướng bàn phím, nhãn cho trình đọc màn hình.

### Quyền riêng tư

Học sinh là người chưa thành niên → chỉ thu **họ tên + lớp**, lưu trên máy học sinh. Dữ liệu chỉ rời máy khi học sinh **tự bấm** “Gửi điểm cho cô” (mở Google Form, học sinh bấm Gửi).

## 7. Lộ trình phát triển

| Giai đoạn | Nội dung |
|---|---|
| **1 (bản này)** | 4 chủ đề, 4 bước học, quiz tự sinh, ôn từ sai, trang soạn bài, gửi điểm qua Google Form |
| 2 | Thêm chủ đề Numbers, Colours, Time, Days & Months, Places (khớp lộ trình 48 ngày); dạng bài **nghe – điền từ**, **nghe chép chính tả** |
| 3 | Thu âm giọng học sinh để tự so sánh (MediaRecorder); nhận dạng giọng nói (nếu trình duyệt hỗ trợ) |
| 4 | Lặp lại giãn cách theo lịch (1–3–7 ngày), huy hiệu chuỗi ngày học |

## 8. Kế hoạch thử nghiệm sư phạm (gợi ý)

1. **Đối tượng:** 1 lớp, 2–3 tuần, mỗi tuần 2 chủ đề.
2. **Đo lường:**
   - Kiểm tra trước/sau (20 câu từ vựng + 5 câu nghe, đề tương đương).
   - Dữ liệu điểm từ Google Form (số lượt làm, điểm cao nhất mỗi phần).
   - Phiếu khảo sát mức độ dễ dùng (thang SUS – System Usability Scale, 10 câu) và mức độ hứng thú.
3. **Tiêu chí thành công:** ≥ 70% học sinh đạt quiz ≥ 8/10 ở mỗi chủ đề; điểm sau cao hơn trước có ý nghĩa thống kê (kiểm định t ghép cặp); SUS ≥ 68.

## Tài liệu tham khảo

- Bộ Giáo dục và Đào tạo. (2018). *Chương trình giáo dục phổ thông môn Tiếng Anh* (ban hành kèm Thông tư 32/2018/TT-BGDĐT).
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380.
- Council of Europe. (2020). *Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume*. Strasbourg: Council of Europe Publishing.
- Derwing, T. M., & Munro, M. J. (2015). *Pronunciation fundamentals: Evidence-based perspectives for L2 teaching and research*. John Benjamins.
- Field, J. (2008). *Listening in the language classroom*. Cambridge University Press.
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*(1), 81–112.
- Mayer, R. E. (2020). *Multimedia learning* (3rd ed.). Cambridge University Press.
- Nation, I. S. P. (2013). *Learning vocabulary in another language* (2nd ed.). Cambridge University Press.
- Paivio, A. (1986). *Mental representations: A dual coding approach*. Oxford University Press.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249–255.
- Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. *Cognitive Science, 12*(2), 257–285.
- Vandergrift, L., & Goh, C. C. M. (2012). *Teaching and learning second language listening: Metacognition in action*. Routledge.
- Webb, S. (2007). The effects of repetition on vocabulary knowledge. *Applied Linguistics, 28*(1), 46–65.
