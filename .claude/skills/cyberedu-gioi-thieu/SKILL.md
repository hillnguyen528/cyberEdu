---
name: cyberedu-gioi-thieu
description: Giới thiệu cyberEdu, nền tảng đào tạo An toàn thông tin mã nguồn mở tiếng Việt của hillnguyen.work, gồm nền tảng học tập và Đấu trường (Cyber Range). Dùng khi người dùng hỏi cyberEdu là gì, có những khóa và tính năng nào, hợp với ai, dữ liệu nằm ở đâu, tệp nào lo việc gì, có miễn phí không, hoặc chưa biết bắt đầu từ đâu. Cũng dùng khi đang ở trong repo cyberEdu mà câu hỏi chung chung như "app này làm được gì", "giải thích kiến trúc".
---

# cyberEdu: tổng quan

cyberEdu là nền tảng đào tạo An toàn thông tin **mã nguồn mở (MIT), tiếng Việt**, do Hill Nguyen ([hillnguyen.work](https://hillnguyen.work)) phát triển. Trường học, trung tâm, doanh nghiệp hoặc nhóm tự học tự cài trên máy chủ của mình và giữ toàn bộ dữ liệu.

## Cách trả lời

- Tiếng Việt, câu ngắn. Gọi tên mục đúng như trên giao diện: **Lớp học**, **Tình hình lớp**, **Thi thử**.
- Người hỏi có thể là giảng viên hoặc học viên, không hẳn biết lập trình. Nói "làm gì, ở đâu" trước, kỹ thuật sau.
- Trong repo, kiểm lại `README.md` và `CHANGELOG.md` trước khi nêu con số: nội dung thay đổi theo phiên bản.
- Nói đúng giới hạn (mục cuối). Không hứa tính năng chưa có.

## Bức tranh một phút

| Phần | Là gì |
|---|---|
| **Nền tảng học tập** (`platform/`, cổng 3000) | Lớp, tài liệu, video, bài tập, thảo luận; lộ trình, thi thử, flashcard, Lab terminal, tình huống, CTF |
| **Đấu trường (Cyber Range)** (`cyber-range/`, cổng 3001) | Red Team đấu Blue Team theo thời gian thực: DoS, dò mật khẩu SSH, phishing, ransomware |

| Khóa có sẵn | Nội dung |
|---|---|
| **Ethical Hacking** (tấn công có đạo đức) | 21 module, 500 câu hỏi, 250 flashcard, lab, 36 CTF, Live demo |
| **Proactive Defense** (phòng thủ chủ động) | 20 module, 410 câu hỏi, 300 flashcard, lab, 6 tình huống, 15 CTF |

Dùng chung cho cả hai khóa: Lab terminal (24 nhiệm vụ), 7 bài CTF gắn với lab, Prompt Challenge, An toàn thiết bị di động, Đấu trường.

Học viên đăng nhập một lần ở nền tảng học tập rồi vào thẳng Đấu trường.

## Chuyển sang skill phù hợp

| Người dùng muốn | Skill |
|---|---|
| Cài, cấu hình, sao lưu, sửa lỗi máy chủ | `cyberedu-van-hanh` |
| Mở lớp, quản lý học viên, xem tiến độ | `cyberedu-giang-vien` |
| Học, làm lab, CTF, ôn thi | `cyberedu-hoc-vien` |
| Tổ chức hoặc chơi trận đấu | `cyberedu-dau-truong` |
| Thêm câu hỏi, flashcard, CTF, lab | `cyberedu-soan-noi-dung` |
| Sửa mã, thêm tính năng | `cyberedu-phat-trien` |

Dùng thử nhanh nhất:

```bash
git clone https://github.com/hillnguyen528/cyberEdu.git && cd cyberEdu
./setup.sh && docker compose up -d --build --wait
docker compose logs platform        # mật khẩu tạm của admin
```
Rồi mở `http://localhost:3000`.

## Giới hạn cần nói rõ khi liên quan

- Mọi thực hành là **mô phỏng**. Không có máy ảo hay công cụ tấn công thật.
- Đáp án và flag nằm công khai trong mã nguồn: hợp để luyện tập, không hợp để chấm điểm chính thức nếu chưa thay nội dung.
- Không liên kết với tổ chức cấp chứng chỉ nào; câu hỏi tự soạn, không phải đề thi thật.
- Khóa do giảng viên tự tạo có lớp, tài liệu, bài tập, nhưng chưa có thi thử, lab hay CTF.
- Chỉ áp dụng kỹ thuật lên hệ thống mình sở hữu hoặc được phép kiểm thử.
