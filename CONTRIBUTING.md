# Đóng góp cho cyberEdu

Cảm ơn bạn quan tâm! Mọi đóng góp (báo lỗi, câu hỏi, flashcard, lab, kịch bản, mã) đều được chào đón.

## Quy trình
1. Fork repo và tạo nhánh từ `main` (`feat/...`, `fix/...`).
2. Giữ thay đổi nhỏ, tập trung vào một việc.
3. Nếu sửa nội dung, chạy `node .claude/skills/cyberedu-soan-noi-dung/scripts/kiem_tra.js`. Sau đó chạy kiểm thử: `cd platform && npm test`.
4. Commit theo [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`...).
5. Mở Pull Request, mô tả rõ thay đổi và cách kiểm tra.

Cấu trúc mã và cách thêm câu hỏi, CTF, lab, kịch bản: xem [Hướng dẫn phát triển](docs/PHAT-TRIEN.md).

## Nguyên tắc nội dung
- Câu hỏi, flashcard, lab phải do bạn tự soạn hoặc có giấy phép cho phép dùng lại. Không nhận câu hỏi từ đề thi thật hay "dumps".
- Chỉ thêm vào **cuối** danh sách câu hỏi và flashcard, không chèn hay xóa ở giữa, vì bài làm cũ lưu theo vị trí. Muốn bỏ một câu trong khóa Ethical Hacking thì thêm `hide: true`.
- Giao diện và giải thích viết bằng tiếng Việt lời thường, câu ngắn.
- Tên miền trong bài dùng `*.example`, `*.test` hoặc `*.lab`. Địa chỉ IP dùng IP nội bộ hoặc dải dành cho tài liệu và thử nghiệm: `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `198.18.0.0/15`.

## Nguyên tắc an toàn
- Không commit bí mật hay dữ liệu: `.env`, `db.json`, bản sao lưu và tệp CSV đã nằm trong `.gitignore`.
- Không đưa thông tin cá nhân, dữ liệu học viên hay địa chỉ máy chủ thật vào repo.
- Kịch bản Đấu trường chỉ thay đổi số liệu mô phỏng, không chạy lệnh hệ điều hành và không tạo kết nối mạng.

Khi gửi đóng góp, bạn đồng ý phát hành nó theo [giấy phép MIT](LICENSE) của dự án.
