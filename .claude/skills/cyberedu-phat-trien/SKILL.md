---
name: cyberedu-phat-trien
description: Hướng dẫn sửa mã và phát triển tính năng cho cyberEdu (platform bằng Node.js không phụ thuộc gói ngoài, giao diện JavaScript thuần; cyber-range bằng Express, Socket.IO, PostgreSQL). Dùng khi người dùng muốn sửa lỗi, thêm API, thêm trang, thêm khóa học có luyện tập, viết kịch bản Đấu trường mới, sửa giao diện, viết kiểm thử, hiểu luồng SSO hay cấu trúc db.json, hoặc chuẩn bị Pull Request và bản phát hành. Dùng cả khi họ chỉ nói "sửa trang X", "thêm tính năng Y" trong repo cyberEdu.
---

# Phát triển cyberEdu

Đọc mục liên quan trong `docs/PHAT-TRIEN.md` trước khi sửa:

| Việc | Mục |
|---|---|
| Chạy để phát triển | 1 |
| Luồng xử lý API, phân quyền | 3, 6 |
| Cấu trúc `db.json`, `progress` | 4 |
| Trang giao diện, `ACT`, `need()` | 7 |
| SSO, nhịp trận đấu, thêm kịch bản | 8, 9 |
| Những con số viết sẵn | 5 |

## Tìm chỗ trong mã

`platform/server.js` và `platform/public/app.js` đều dài, nhiều dòng rất rộng. Tìm bằng từ khóa rồi đọc đúng đoạn, không đọc cả tệp:

```bash
grep -n "^on('" platform/server.js | cut -c1-120          # danh sách API
grep -nE "^(async )?function v[A-Z]" platform/public/app.js | cut -c1-100   # các trang
grep -n "chữ trên giao diện" platform/public/app.js | cut -c1-160
grep -nE "^route\(|socket\.on" cyber-range/src/server.js | cut -c1-120
```

## Cách làm

1. Tái hiện lỗi hoặc chốt hành vi mong muốn. Sửa lỗi thì viết kiểm thử thất bại trước, trong `platform/test/smoke.test.js`.
2. Sửa ít nhất có thể, theo phong cách xung quanh: JavaScript thuần, hàm ngắn, chú thích tiếng Việt khi lý do không hiển nhiên.
3. Chạy `node --check <tệp>`, rồi `cd platform && npm test`.
4. Sửa giao diện thì mở trình duyệt xem thật ở cả hai khóa và cả hai vai. Kiểm thử tự động không thấy được lỗi hiển thị.
5. Sửa `cyber-range/` thì chơi thử một trận ngắn: phần này chưa có kiểm thử tự động.
6. Cập nhật `CHANGELOG.md` và tài liệu liên quan. Báo đúng những gì đã kiểm tra và chưa kiểm tra.

## Bẫy đã gặp

- **Hai kiểu khóa.** Proactive Defense (`kind: 'defense'`) dùng `/api/exam/*`, `/api/ctf`; Ethical Hacking dùng `/api/qz/*`, `/api/ctf?course=...`. Sửa một phần dùng chung thì kiểm tra cả hai.
- **Dữ liệu giữ ở trình duyệt.** `D` giữ dữ liệu đã tải; đổi trang không tải lại. Sau khi ghi phải `delete D.khóa`.
- **Dữ liệu cũ thiếu trường mới.** Luôn có giá trị mặc định.
- **Học viên chỉ thấy người cùng lớp.** API trả về tên hay bài viết phải lọc bằng `peerOk` hoặc `inCls`.
- **Dữ liệu mới gắn với học viên** phải được xử lý trong `forgetUser()` hoặc `forgetDeleted()` khi xóa tài khoản.
- **CSP chặn script viết thẳng** trong HTML. Dùng `data-act`.
- **`.env` chỉ nạp khi tạo lại container:** `docker compose up -d`, không phải `restart`.
- **Sai ngôn ngữ của lỗi.** Thông báo cho người dùng viết tiếng Việt, nói cách sửa.

## Điều kiện bắt buộc

- Phân quyền ở máy chủ; `esc()` quanh mọi chữ do người dùng nhập; SQL dùng tham số.
- Không gửi đáp án, flag hay lệnh ẩn xuống trình duyệt trước khi nộp. `view()` không để lộ bí mật của đội kia.
- Kịch bản Đấu trường chỉ đổi số liệu: không `child_process`, không mở kết nối mạng, không ghi tệp.
- Không thêm gói npm vào `platform/`. Thêm vào `cyber-range/` phải có lý do rõ và chạy `npm audit`.
- Không commit `.env`, `db.json`, CSV hay thông tin học viên.
- Nếu tìm thấy lỗ hổng bảo mật trong bản đã phát hành, không mô tả ở issue hay Pull Request công khai; hướng dẫn báo riêng theo `SECURITY.md`.

Commit theo Conventional Commits. Chỉ commit, đẩy mã hay tạo bản phát hành khi người dùng yêu cầu.
