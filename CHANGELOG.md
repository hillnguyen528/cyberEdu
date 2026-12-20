# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [Semantic Versioning](https://semver.org/lang/vi/).

## [1.1.0] — 2026-12-20

### Thêm mới
- **Hướng dẫn vận hành**: cài máy chủ, HTTPS bằng Caddy hoặc nginx, sao lưu, khôi phục, đổi khóa, xử lý sự cố.
- **Hướng dẫn phát triển**: cấu trúc mã, dữ liệu, cách thêm câu hỏi, CTF, lab, API, kịch bản Đấu trường.
- **Hướng dẫn sử dụng** chi tiết hơn cho giảng viên và học viên.
- **7 skill cho Claude** trong `.claude/skills/`, kèm công cụ kiểm tra nội dung `kiem_tra.js`.

### Sửa lỗi
- **Xóa tài khoản nay xóa hết dữ liệu cá nhân**: bài nộp và tệp đính kèm, bài Prompt Challenge, lượt thích, phiên làm bài. Trước đây các mục này còn sót lại.
- Thảo luận và bình luận của tài khoản đã xóa hiện tên "Ẩn danh" và vẫn chỉ lớp cũ xem được. Trước đây lớp khác trong cùng khóa cũng thấy.
- Đấu trường tự ẩn danh theo: bỏ họ tên, lớp và IP, giữ điểm của đội.

Chỉ áp dụng cho tài khoản xóa từ phiên bản này trở đi.

### Thay đổi
- Lệnh sao lưu trong README dùng `tar` thay cho `docker compose cp`, để khi khôi phục không bị sai quyền tệp.

## [1.0.0] — 2026-12-20

Bản phát hành mã nguồn mở đầu tiên.

### Có trong bản này
- **Nền tảng học tập**: khóa học, lớp, đăng ký bằng mã lớp, tài liệu, bài tập, thảo luận, thông báo, xếp hạng.
- **Khóa Ethical Hacking**: 21 module, 500 câu hỏi, 250 flashcard, CTF Recon, Scan, Host Exploitation và demo CSV injection.
- **Khóa Proactive Defense**: 20 module, 410 câu hỏi, 300 flashcard, 6 tình huống, 15 CTF.
- **Lab terminal** chung cho cả hai khóa: 24 nhiệm vụ và 7 thử thách CTF trên mạng mô phỏng.
- **Đấu trường (Cyber Range)**: Red Team đối đầu Blue Team theo thời gian thực với 4 kịch bản mô phỏng (DoS, dò mật khẩu SSH, phishing, ransomware), đăng nhập một lần từ nền tảng học tập.
- **Prompt Challenge** và phần an toàn thiết bị di động.
- **Cài bằng Docker Compose**: `setup.sh` tự sinh khóa ngẫu nhiên.
- **Tài liệu**: hướng dẫn sử dụng, chính sách bảo mật, hướng dẫn đóng góp.

[1.1.0]: https://github.com/hillnguyen528/cyberEdu/releases/tag/v1.1.0
[1.0.0]: https://github.com/hillnguyen528/cyberEdu/releases/tag/v1.0.0
