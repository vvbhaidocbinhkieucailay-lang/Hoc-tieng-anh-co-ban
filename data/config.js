/* =====================================================================
   CẤU HÌNH CHUNG – giáo viên sửa trực tiếp trên GitHub (biểu tượng ✏️)
   ===================================================================== */
window.SITE_CONFIG = {
  siteTitle: "English Basics",
  subtitle: "Học ngắn – nghe nhiều lần – kiểm tra ngay",
  teacherName: "Cô Thu Hiền",

  // Giọng đọc mặc định: "en-GB" (Anh-Anh) hoặc "en-US" (Anh-Mỹ)
  defaultAccent: "en-GB",

  // Ngưỡng hoàn thành một chủ đề
  passVocab: 8,      // quiz từ vựng: tối thiểu 8/10
  passListening: 4,  // luyện nghe: tối thiểu 4/5

  /* Nhận kết quả của học sinh về Google Sheets (không cần máy chủ):
     1. Tạo Google Form có 5 câu hỏi dạng "Trả lời ngắn":
        Họ tên, Lớp, Chủ đề, Phần, Điểm.
     2. Form → ⋮ → "Lấy đường liên kết điền sẵn" → điền thử → lấy link.
     3. Chép mã entry.xxxxx của từng ô vào bên dưới, bật enabled: true.
     Xem hướng dẫn chi tiết: docs/HUONG-DAN-GIAO-VIEN.md                */
  googleForm: {
    enabled: false,
    formUrl: "https://docs.google.com/forms/d/e/MA_FORM_CUA_CO/viewform",
    fields: {
      name: "entry.1111111111",
      className: "entry.2222222222",
      topic: "entry.3333333333",
      part: "entry.4444444444",
      score: "entry.5555555555"
    }
  },

  // Tài liệu tham khảo hiển thị ở trang chủ (giáo viên tự thêm/bớt)
  references: [
    {
      title: "Lộ trình 48 ngày lấy gốc tiếng Anh (bảng tổng hợp của cô)",
      url: "https://docs.google.com/spreadsheets/d/1xP0Ltw0ydYaLFeJal4w8ma36HdvoYpbfCt8Jmt5PcsI/edit?usp=drivesdk",
      note: "Ngữ pháp & luyện nghe theo ngày – dùng song song để học sâu hơn"
    }
  ]
};
