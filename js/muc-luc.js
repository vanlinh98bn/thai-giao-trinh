// MỤC LỤC (chỉ tên bài, nội dung nằm sau mã mở sách). san: đã soạn xong.
// Bỏ hẳn phần 2 của Sơ cấp 1 và Sơ cấp 2 (dạy chữ, dạy đọc): app dành cho người đã đọc được chữ Thái.
// Trong app không có bài nào bắt gõ chữ: chỉ chạm chọn, ghép cặp, xếp câu, nói.
const CUON = [
  { so: 1, ma: "sc1", ten: "Sơ cấp 1", bai: [["คุณชื่ออะไร", "Bạn tên là gì?", 1], ["คุณเรียนที่ไหน", "Bạn học ở đâu?", 1], ["คุณพูดได้กี่ภาษา", "Bạn nói được mấy thứ tiếng?", 1], ["ตอนนี้กี่โมง", "Bây giờ là mấy giờ?", 1], ["วันนี้วันอะไร", "Hôm nay là thứ mấy?", 1], ["คุณกินข้าวหรือยัง", "Bạn ăn cơm chưa?", 1], ["คุณมีพี่น้องกี่คน", "Bạn có mấy anh chị em?", 1]] },
  { so: 2, ma: "sc2", ten: "Sơ cấp 2", bai: [["คุณทำอาชีพอะไร", "Bạn làm nghề gì?", 1], ["นี่คืออะไร", "Cái này gọi là gì?", 1], ["เสื้อตัวนี้ราคาเท่าไร", "Cái áo này bao nhiêu tiền?", 1], ["คุณชอบผลไม้อะไร", "Bạn thích hoa quả gì?", 1], ["คุณชอบอาหารอะไร", "Bạn thích món ăn nào?", 1], ["คุณไปเรียนหนังสืออย่างไร", "Bạn đi học bằng phương tiện gì?", 1], ["โทรศัพท์ของคุณเบอร์อะไร", "Số điện thoại của bạn là bao nhiêu?", 1]] },
  { so: 3, ma: "sc3", ten: "Sơ cấp 3", bai: [["สัตว์", "Động vật", 1], ["อวัยวะ", "Bộ phận cơ thể", 1], ["กีฬา", "Thể thao", 1], ["สุขภาพ", "Sức khỏe", 1], ["การศึกษา", "Giáo dục", 1], ["ประเทศ", "Đất nước", 1], ["ลักษณนาม", "Loại từ", 1], ["คำประสม", "Từ ghép", 1], ["คำซ้อน", "Từ ghép tổng hợp", 1]] },
  { so: 4, ma: "tc1", ten: "Trung cấp 1", bai: [["ภาษา", "Ngôn ngữ", 1], ["สื่อออนไลน์", "Mạng xã hội", 1], ["วิทยุโทรทัศน์", "Phát thanh – Truyền hình", 1], ["ภาพยนตร์", "Phim ảnh", 1], ["เดินทางท่องเที่ยว", "Du lịch", 1], ["เศรษฐกิจ การค้า", "Kinh tế – Thương mại", 1], ["วันสำคัญของไทย", "Ngày lễ của Thái", 1], ["อักษรย่อ", "Chữ viết tắt", 1], ["คำยืม คำทับศัพท์", "Từ vay mượn", 1], ["สำนวน สุภาษิต", "Thành ngữ – Tục ngữ", 1]] }
];
const BAI = CUON.flatMap((c) => c.bai.map(([thai, viet, san], i) => ({ ma: c.ma + "-" + String(i + 1).padStart(2, "0"), so: i + 1, cuon: c, thai, viet, san: !!san })));
const BUOC = ["Từ vựng", "Hội thoại", "Ngữ pháp", "Luyện tập", "Nói về mình", "Kiểm tra"];
