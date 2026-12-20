<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.svg">
    <img src="brand/logo.svg" alt="cyberEdu: Học tấn công để phòng thủ tốt hơn" width="440">
  </picture>
</p>

<p align="center"><b>Nền tảng đào tạo An Toàn Thông Tin mã nguồn mở, tiếng Việt</b><br>
Khóa học · Lab mô phỏng · CTF · Đấu trường Red Team và Blue Team: tự cài, dùng ngay trên trình duyệt.</p>

<p align="center">
<img src="https://img.shields.io/badge/phi%C3%AAn%20b%E1%BA%A3n-1.0.0-0f6cbd" alt="Phiên bản 1.0.0">
<a href="LICENSE"><img src="https://img.shields.io/badge/gi%E1%BA%A5y%20ph%C3%A9p-MIT-blue" alt="Giấy phép MIT"></a>
<img src="https://img.shields.io/badge/Node.js-20%2B-339933" alt="Node.js 20 trở lên">
<img src="https://img.shields.io/badge/ng%C3%B4n%20ng%E1%BB%AF-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red" alt="Tiếng Việt">
</p>

<p align="center"><a href="README.en.md">English</a></p>

---

## Giới thiệu

**cyberEdu** là nền tảng đào tạo an toàn thông tin bằng tiếng Việt, dành cho trường học, trung tâm đào tạo, doanh nghiệp và nhóm tự học. Một giảng viên có thể tự cài cyberEdu lên máy chủ của mình, mở lớp và cho học viên thực hành ngay trên trình duyệt, không cần máy ảo.

Với cyberEdu, đơn vị có thể:

- **Dạy theo lộ trình có sẵn.** Hai khóa Ethical Hacking và Proactive Defense gồm 41 module, 910 câu hỏi và 550 flashcard.
- **Thực hành an toàn.** Học viên gõ lệnh trong terminal mô phỏng, đọc log, xử lý tình huống và tìm flag. Không có lệnh nào chạy trên hệ thống thật.
- **Tổ chức thi đấu.** Đấu trường (Cyber Range) chia lớp thành các đội Red Team và Blue Team, đấu trực tiếp theo thời gian thực.
- **Theo sát từng học viên.** Giảng viên xem tiến độ, điểm thi thử, bài tập và biết ai cần hỗ trợ.

## Hai khóa học có sẵn

| | Ethical Hacking | Proactive Defense |
|---|---|---|
| **Chủ đề** | Tấn công có đạo đức | Phòng thủ chủ động |
| **Lộ trình** | 21 module | 20 module |
| **Câu hỏi luyện thi** | 500 | 410 |
| **Flashcard** | 250 | 300 |
| **Thực hành** | 24 nhiệm vụ lab, 36 CTF, demo CSV injection | 24 nhiệm vụ lab, 6 tình huống, 15 CTF |
| **Mở rộng** | Đấu trường (Cyber Range), Prompt Challenge, An toàn thiết bị di động | Đấu trường (Cyber Range), Prompt Challenge, An toàn thiết bị di động |

## Tính năng chính

| Nhóm | Tính năng |
|---|---|
| **Học tập** | Lộ trình theo module; video bài giảng; tài liệu PDF và PowerPoint; flashcard tự lặp lại thẻ chưa thuộc |
| **Luyện tập** | Thi thử có giới hạn thời gian và giải thích từng câu; lab terminal; tình huống ứng phó sự cố; CTF |
| **Lớp học** | Đăng ký bằng mã lớp; bài tập có hạn nộp; thảo luận; thông báo; xếp hạng theo lớp |
| **Đấu trường (Cyber Range)** | 4 kịch bản: DoS, dò mật khẩu SSH, phishing, ransomware; 3 mức độ; tự ghép đội; bảng điểm trực tiếp |
| **Quản trị** | Quản lý khóa, lớp, tài khoản; tình hình lớp; xuất CSV; chỉnh nội dung trang chủ |
| **Mở rộng** | Prompt Challenge (an toàn khi dùng AI); kiến thức an toàn thiết bị di động |

## Kiến trúc

<p align="center"><img src="docs/kien-truc.svg" alt="Kiến trúc cyberEdu: người dùng, nền tảng học tập, Đấu trường và nơi lưu dữ liệu" width="100%"></p>

Học viên đăng nhập một lần ở nền tảng học tập rồi mở Đấu trường mà không cần tài khoản thứ hai. Toàn bộ dữ liệu nằm trên máy chủ của đơn vị.

## Chạy thử trên máy cá nhân

**Cần:** Docker Desktop (macOS, Windows qua WSL 2) hoặc Docker Engine có Compose v2 (Linux); `git`.

```bash
git clone https://github.com/hillnguyen528/cyberEdu.git
cd cyberEdu
./setup.sh                         # tạo .env với khóa ngẫu nhiên
docker compose up -d --build
docker compose logs platform       # xem mật khẩu tạm của tài khoản admin
```

Mở **http://localhost:3000**, đăng nhập `admin` bằng mật khẩu tạm rồi đặt mật khẩu mới. Đấu trường chạy ở **http://localhost:3001**.

```bash
docker compose stop                # tạm dừng;  docker compose up -d  để chạy lại
docker compose down                # gỡ (thêm -v để xóa cả dữ liệu)
```

Chỉ cần phần học tập thì không cần Docker hay cài gói nào: `cd platform && node server.js` (Node.js 20 trở lên).

Xem tiếp [Hướng dẫn sử dụng](docs/HUONG-DAN-SU-DUNG.md) để mở lớp đầu tiên.

## Cài đặt lên máy chủ

**Yêu cầu:** Linux có Docker Engine và Docker Compose v2; hai tên miền và một reverse proxy có HTTPS (nginx, Caddy hoặc Traefik).

1. Chạy `./setup.sh`, rồi sửa trong `.env`:

   | Biến | Đặt thành |
   |---|---|
   | `PLATFORM_URL` | Địa chỉ HTTPS của nền tảng học tập |
   | `CHALLENGE_URL` | Địa chỉ HTTPS của Đấu trường |
   | `TRUST_PROXY` | `1`, chỉ khi chạy sau reverse proxy có gửi `X-Real-IP` và `X-Forwarded-Proto` |

2. Cho reverse proxy trỏ vào cổng 3000 và 3001. Đấu trường cần bật WebSocket.
3. Chạy `docker compose up -d --build`.

`setup.sh` chạy lại nhiều lần vẫn an toàn và không ghi đè `.env` đã có. Đọc thêm [SECURITY.md](SECURITY.md) trước khi mở ra Internet.

**Sao lưu dữ liệu:**

```bash
mkdir -p backups
docker compose exec -T platform tar -C /data -cf - . > backups/platform.tar
docker compose exec -T db pg_dump -U challenge --clean --if-exists challenge > backups/challenge.sql
```

Cấu hình nginx và Caddy, cách khôi phục, cập nhật và xử lý sự cố có trong [Hướng dẫn vận hành](docs/VAN-HANH.md).

## Thay nội dung

| Muốn sửa | Tệp |
|---|---|
| Câu hỏi | `platform/content/<khóa>/questions.js` |
| CTF Ethical Hacking | `platform/content/ethical-hacking/ctf.js` |
| Lab terminal; CTF, tình huống Proactive Defense | `platform/server.js`, `platform/public/app.js` |
| Lộ trình, flashcard | `platform/public/roadmap-*.js`, `platform/public/flashcards-*.js` |
| Kịch bản Đấu trường | `cyber-range/src/scenarios/` |

> **Lưu ý:** đáp án và flag nằm trong mã nguồn công khai, nên nội dung có sẵn hợp để tự luyện. Nếu dùng để chấm điểm chính thức, hãy thay bằng câu hỏi và flag riêng.

## Tài liệu

| Tài liệu | Dành cho |
|---|---|
| [Hướng dẫn sử dụng](docs/HUONG-DAN-SU-DUNG.md) | Giảng viên và học viên: mở lớp, học, thực hành, tổ chức Đấu trường |
| [Hướng dẫn vận hành](docs/VAN-HANH.md) | Quản trị hệ thống: cài máy chủ, HTTPS, sao lưu, khôi phục, xử lý sự cố |
| [Hướng dẫn phát triển](docs/PHAT-TRIEN.md) | Lập trình viên, người soạn nội dung: cấu trúc mã, thêm câu hỏi, lab, kịch bản |
| [Skills cho Claude](.claude/skills/README.md) | Người dùng Claude: hỏi đáp và làm việc với cyberEdu bằng tiếng Việt |
| [Chính sách bảo mật](SECURITY.md) | Người triển khai: cấu hình an toàn, báo lỗ hổng |
| [Đóng góp](CONTRIBUTING.md) | Người muốn thêm câu hỏi, lab hoặc sửa mã |
| [Lịch sử thay đổi](CHANGELOG.md) | Mọi người: có gì trong từng phiên bản |

## Cấu trúc mã nguồn

```
platform/          Nền tảng học tập (Node.js, không cần cài gói)
  content/         Câu hỏi, CTF, Prompt Challenge
  public/          Giao diện, lộ trình, flashcard
  test/            Kiểm thử
cyber-range/       Đấu trường Red Team và Blue Team (Express, Socket.IO, PostgreSQL)
  src/scenarios/   4 kịch bản mô phỏng
brand/ docs/       Logo, sơ đồ kiến trúc, hướng dẫn
.claude/skills/    Bộ skill cho Claude
```

## Kiểm thử

```bash
cd platform && npm test
```

## Hỗ trợ và đóng góp

- **Câu hỏi, lỗi, đề xuất tính năng:** tạo [issue](https://github.com/hillnguyen528/cyberEdu/issues/new/choose).
- **Lỗ hổng bảo mật:** không tạo issue công khai, hãy [báo cáo riêng](https://github.com/hillnguyen528/cyberEdu/security/advisories/new) (xem [SECURITY.md](SECURITY.md)).
- **Đóng góp câu hỏi, lab, mã:** xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Mã nguồn và nội dung cyberEdu phát hành theo [giấy phép MIT](LICENSE): được tự do sử dụng, sửa đổi và phân phối, kể cả cho mục đích thương mại. Các thành phần bên thứ ba giữ giấy phép gốc; xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

cyberEdu là dự án độc lập, không liên kết với tổ chức cấp chứng chỉ nào. Chỉ thực hành trên hệ thống bạn sở hữu hoặc được phép kiểm thử.

---

<sub>Tác giả: <a href="https://hillnguyen.work">Hill Nguyen</a> · Mọi thắc mắc hoặc khó khăn, vui lòng <a href="https://github.com/hillnguyen528/cyberEdu/issues/new/choose">tạo issue</a>; lỗ hổng bảo mật xin <a href="https://github.com/hillnguyen528/cyberEdu/security/advisories/new">báo cáo riêng</a>.</sub>
