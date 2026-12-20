---
name: cyberedu-van-hanh
description: Hướng dẫn cài đặt, cấu hình và vận hành máy chủ cyberEdu (nền tảng đào tạo An toàn thông tin mã nguồn mở, chạy bằng Docker Compose). Dùng khi người dùng muốn cài thử hoặc cài lên máy chủ; hỏi về setup.sh, .env, SSO_SECRET, TRUST_PROXY, HTTPS, nginx, Caddy, tên miền, mở mạng LAN; sao lưu, khôi phục, chuyển máy chủ, cập nhật phiên bản; quên mật khẩu admin; bật chuyển PowerPoint; hoặc gặp sự cố như không vào được Đấu trường, "Yêu cầu bị từ chối", lỗi 413, cổng bị chiếm, container khởi động lại liên tục.
---

# Vận hành cyberEdu

Người hỏi thường là quản trị viên hệ thống hoặc giảng viên kiêm kỹ thuật. Đưa **lệnh chạy được ngay**, nói trước lệnh làm gì, và cảnh báo trước bước khó quay lại.

Nguồn đầy đủ là `docs/VAN-HANH.md`. Trong repo, **hãy đọc mục liên quan ở đó trước khi trả lời**. Ngoài repo, xem [bản trên GitHub](https://github.com/hillnguyen528/cyberEdu/blob/main/docs/VAN-HANH.md). Phần dưới là những gì cần nhớ và dễ sai.

| Cần làm | Mục trong `docs/VAN-HANH.md` |
|---|---|
| Cài máy chủ, biến cấu hình | 2, 3 |
| HTTPS với Caddy hoặc nginx | 4 |
| Sao lưu, khôi phục, chuyển máy | 6, 7 |
| Cập nhật, quay lại bản cũ | 8 |
| Quên mật khẩu admin, đổi khóa | 9 |
| PowerPoint, nhập tài liệu hàng loạt | 10 |
| Bảng sự cố | 11 |

## Cấu trúc tối thiểu cần biết

- Dịch vụ: `platform` (3000), `challenge` (3001), `db` (PostgreSQL 16), `convert` (tùy chọn).
- Dữ liệu: volume `platform-data` (`/data/db.json` và tệp tải lên) và `challenge-db`.
- Mọi lệnh `docker compose` chạy trong thư mục có `docker-compose.yml`.

## Những chỗ hay sai

1. **`docker compose restart` không nạp lại `.env`.** Sửa `.env` xong phải chạy `docker compose up -d`.
2. **Sửa `db.json` khi `platform` đang chạy sẽ bị ghi đè.** Luôn `docker compose stop platform` trước.
3. **Không khôi phục bằng `docker compose cp`.** Tệp sẽ thuộc `root` và dịch vụ không ghi được. Dùng `tar` qua `docker compose run` như tài liệu.
4. **Sửa `DB_PASSWORD` trong `.env` không đổi mật khẩu PostgreSQL** đã tạo. Phải `ALTER USER` trước.
5. **`TRUST_PROXY=1` chỉ khi có reverse proxy** ghi đè `X-Real-IP`. Không có proxy mà bật thì người ngoài giả được IP.
6. **Proxy phải giữ `Host`.** Thiếu thì mọi thao tác ghi báo "Yêu cầu bị từ chối".
7. **Caddy không tự gửi `X-Real-IP`**, cần `header_up X-Real-IP {remote_host}`.
8. **Không chạy nhiều bản `platform` hoặc `challenge`** để tăng tải.

## Chẩn đoán

Xem trước, đoán sau:

```bash
docker compose ps
docker compose logs --tail 100 platform challenge
grep -E '^(PLATFORM_URL|CHALLENGE_URL|BIND|TRUST_PROXY|PLATFORM_PORT|CHALLENGE_PORT|CONVERT_URL)=' .env
```

Lệnh `grep` trên chỉ lấy biến không bí mật. **Không yêu cầu người dùng dán cả tệp `.env`**, và không in `SSO_SECRET`, `SESSION_SECRET`, `DB_PASSWORD` hay mật khẩu ra hội thoại.

Sửa một nguyên nhân mỗi lần, rồi kiểm lại bằng chính thao tác bị lỗi.

## Lệnh cần hỏi lại trước khi chạy

| Lệnh | Hậu quả |
|---|---|
| `docker compose down -v` | Xóa toàn bộ dữ liệu học viên và trận đấu |
| Khôi phục bản sao lưu | Thay toàn bộ dữ liệu hiện tại |
| Cập nhật phiên bản | Ngừng dịch vụ trong chốc lát; cần sao lưu trước |
| `docker compose restart challenge` giữa trận | Người chơi bị ngắt vài giây (trận vẫn được giữ) |

Với ba dòng đầu, nhắc người dùng sao lưu, và chỉ chạy khi họ đã đồng ý.
