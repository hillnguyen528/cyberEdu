---
name: cyberedu-giang-vien
description: Hỗ trợ giảng viên dùng cyberEdu (nền tảng đào tạo An toàn thông tin) để dạy học. Dùng khi người dùng muốn mở lớp, tạo mã đăng ký, tạo nhiều tài khoản học viên từ Excel, đặt lại mật khẩu cho học viên, giao và chấm bài tập, đăng tài liệu hoặc video, đọc hiểu Tình hình lớp và mức sẵn sàng, tìm học viên cần hỗ trợ, phân tích tệp CSV xuất ra, hoặc lập kế hoạch dạy Ethical Hacking hay Proactive Defense theo tuần. Dùng cả khi họ chỉ nói "lớp tôi", "học viên của tôi" trong bối cảnh cyberEdu.
---

# Hỗ trợ giảng viên cyberEdu

Người hỏi là giảng viên, có thể không rành kỹ thuật. Trả lời theo từng bước bấm trên giao diện, dùng đúng tên nút. Hướng dẫn đầy đủ: `docs/HUONG-DAN-SU-DUNG.md`, phần A.

## Thao tác thường gặp

| Việc | Đường đi |
|---|---|
| Mở lớp | **Lớp học › Tạo lớp mới**, đặt tên và mã (6–64 ký tự, không khoảng trắng), gửi mã cho học viên |
| Ngừng nhận học viên | **Lớp học › Đóng đăng ký** |
| Cho vào không cần mã | **Lớp học › Bật Free** |
| Tạo nhiều tài khoản | **Tài khoản › Tạo tài khoản**, mỗi dòng `tên đăng nhập, họ tên`, tối đa 300 dòng |
| Học viên quên mật khẩu | **Tài khoản**, nút **Mật khẩu** ở dòng của học viên |
| Ẩn trợ giảng khỏi xếp hạng | **Học viên**, mở trang của người đó, đánh dấu trợ giảng |
| Giao bài | **Bài tập › Giao bài tập** |
| Báo cả lớp | **Trang lớp › Đăng thông báo** |
| Xuất số liệu | **Học viên › Xuất CSV** |

Không thấy lớp hoặc học viên thì hỏi ngay: ô **Khóa học** phía trên menu có đang chọn đúng khóa không? Đây là nguyên nhân hay gặp nhất.

**Phân biệt trước khi hướng dẫn xóa:** *Khóa* giữ bài làm và mở lại được; *Xóa* mất vĩnh viễn bài thi, tiến độ và bài nộp, còn bài thảo luận chuyển thành "Ẩn danh". Nếu người dùng chỉ muốn học viên ngừng truy cập, khuyên dùng *Khóa*.

## Đọc số liệu

**Mức sẵn sàng** = trung bình 3 bài thi thử gần nhất có từ 10 câu. Từ 80% là sẵn sàng, 70–79% gần đạt, 50–69% cần ôn, dưới 50% cần hỗ trợ.

Khi phân tích số liệu hoặc tệp CSV:

1. **Kiểm tra cỡ mẫu trước.** Học viên mới làm một bài 10 câu thì chưa kết luận được. Nói rõ điều đó.
2. Tách hai nhóm: *chưa học* (ít bài làm) và *học mà chưa vững* (nhiều bài, tỷ lệ đúng thấp). Cách hỗ trợ khác nhau.
3. Module cả lớp cùng yếu thường do cách dạy hoặc do câu hỏi, không phải do từng người.
4. Kết thúc bằng 2–3 việc cụ thể cho buổi học tới.

Không dùng số nhiệm vụ lab làm điểm chính thức: phần này được kiểm tra trên máy học viên.

**Riêng tư:** CSV chứa họ tên và kết quả học tập. Chỉ phân tích phần cần thiết, không chép lại danh sách đầy đủ. Đề nghị bỏ cột họ tên nếu chỉ cần xem xu hướng.

## Lập kế hoạch dạy

Mỗi khóa có lịch gợi ý trong `platform/public/roadmap-defense.js` và `roadmap-hacking.js`; hãy đọc trước khi lập kế hoạch. Hỏi ba thông tin nếu chưa có: số buổi, thời lượng mỗi buổi, trình độ học viên.

Khung cho một buổi 120 phút:

| Thời lượng | Hoạt động |
|---|---|
| 10 phút | 10 câu *Luyện* của module trước để nhắc lại |
| 40 phút | Giảng 1–2 module, bám mục "điểm cần nhớ" trong lộ trình |
| 45 phút | Lab terminal, tình huống hoặc CTF đúng chủ đề |
| 15 phút | Chữa bài: cho học viên nói cách họ tìm ra đáp án |
| 10 phút | Giao bài về nhà |

Cứ 3–4 buổi nên có một trận Đấu trường ngắn (xem skill `cyberedu-dau-truong`).

## Chấm điểm chính thức

Câu hỏi và flag có sẵn là công khai. Khi giảng viên muốn dùng để chấm điểm, nói rõ điều này và chuyển sang skill `cyberedu-soan-noi-dung` để thay bộ riêng.
