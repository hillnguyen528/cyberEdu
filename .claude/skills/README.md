# Claude Skills cho cyberEdu

Bộ skill giúp Claude hiểu và hỗ trợ dùng **cyberEdu**, nền tảng đào tạo An toàn thông tin mã nguồn mở do **[Hill Nguyen](https://hillnguyen.work)** phát triển.

| Skill | Giúp gì | Dành cho |
|---|---|---|
| `cyberedu-gioi-thieu` | cyberEdu là gì, gồm những gì, nên bắt đầu từ đâu | Người mới |
| `cyberedu-van-hanh` | Cài đặt, `.env`, HTTPS, sao lưu, khôi phục, cập nhật, sửa lỗi | Quản trị hệ thống |
| `cyberedu-giang-vien` | Mở lớp, quản lý học viên, bài tập, đọc số liệu tiến độ | Giảng viên |
| `cyberedu-hoc-vien` | Kèm học theo module, gợi ý lab và CTF mà không lộ đáp án | Học viên |
| `cyberedu-dau-truong` | Tổ chức trận đấu, tra lệnh, chữa bài sau trận | Giảng viên, Ban tổ chức |
| `cyberedu-soan-noi-dung` | Soạn câu hỏi, flashcard, CTF, lab; công cụ `kiem_tra.js` | Người soạn nội dung |
| `cyberedu-phat-trien` | Sửa mã, thêm API, trang, kịch bản; kiểm thử | Lập trình viên |

## Cài đặt

**Claude Code:** không cần làm gì. Mở Claude Code trong thư mục dự án là các skill được nạp. Hỏi bình thường, ví dụ "khôi phục bản sao lưu hôm qua thế nào?" hay "soạn 5 câu hỏi về SIEM cho module 15".

**Claude.ai, Claude Desktop:** nén từng thư mục skill thành tệp zip, rồi tải lên ở phần Skills trong cài đặt. Khi đó Claude không đọc được mã nguồn và không chạy được công cụ kiểm tra trên repo.

```bash
cd .claude/skills && zip -r ~/cyberedu-giang-vien.zip cyberedu-giang-vien
```

## Giữ skill khớp với mã nguồn

- Sửa lệnh trong kịch bản Đấu trường: `node .claude/skills/cyberedu-dau-truong/scripts/sinh_lenh.js > .claude/skills/cyberedu-dau-truong/references/lenh.md`
- Sửa nội dung học: `node .claude/skills/cyberedu-soan-noi-dung/scripts/kiem_tra.js`
- Chi tiết dài nằm trong `docs/`. Skill chỉ giữ phần cần để làm việc, tránh viết hai nơi.
- Skill không chứa mật khẩu, địa chỉ máy chủ hay thông tin học viên. Khi sửa, giữ nguyên nguyên tắc đó.
