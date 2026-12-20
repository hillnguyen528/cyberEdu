# cyberEdu — Hướng dẫn sử dụng

Tài liệu này dành cho **giảng viên** và **học viên**. Cách cài đặt có trong [README](../README.md); cấu hình an toàn khi mở ra Internet có trong [SECURITY.md](../SECURITY.md).

## Mục lục
1. [Vai trò](#1-vai-trò)
2. [Mở lớp đầu tiên](#2-mở-lớp-đầu-tiên)
3. [Quản lý học viên](#3-quản-lý-học-viên)
4. [Tài liệu, video và bài tập](#4-tài-liệu-video-và-bài-tập)
5. [Học và luyện tập (học viên)](#5-học-và-luyện-tập-học-viên)
6. [Tổ chức Đấu trường (Cyber Range)](#6-tổ-chức-đấu-trường-cyber-range)
7. [Câu hỏi thường gặp](#7-câu-hỏi-thường-gặp)

---

## 1. Vai trò

| Vai trò | Cách có tài khoản | Làm được gì |
|---|---|---|
| **Giảng viên** | Tài khoản `admin` tạo sẵn khi cài | Quản lý khóa, lớp, tài khoản, tài liệu, bài tập; xem tiến độ; điều khiển Đấu trường |
| **Học viên** | Tự đăng ký bằng mã lớp, hoặc được giảng viên tạo | Học, luyện tập, nộp bài, thảo luận; chỉ thấy khóa và lớp của mình |

Menu của giảng viên chia thành các nhóm: **Quản lý**, **Nội dung lớp**, **Luyện tập**, **Mở rộng** và **Cấu hình hệ thống**. Ô **Khóa học** phía trên menu quyết định bạn đang xem dữ liệu của khóa nào.

## 2. Mở lớp đầu tiên

1. **Đăng nhập** bằng `admin` và mật khẩu tạm (xem bằng `docker compose logs platform`), rồi đặt mật khẩu mới.
2. **Chọn khóa** ở ô *Khóa học* phía trên menu.
3. Vào **Lớp học**, bấm **Tạo lớp mới**, đặt tên lớp và mã đăng ký.
4. **Gửi mã cho học viên.** Học viên bấm *Đăng ký* ở trang chủ và nhập mã.
5. Khi lớp đủ người, bấm **Đóng đăng ký**. Muốn đổi mã, bấm **Sửa**; mã cũ hết hiệu lực ngay.

## 3. Quản lý học viên

| Việc cần làm | Cách làm |
|---|---|
| Tạo nhiều tài khoản một lúc | **Tài khoản › Tạo tài khoản**, mỗi dòng một học viên; dán thẳng 2 cột từ Excel được |
| Học viên quên mật khẩu | **Tài khoản**, bấm **Mật khẩu** ở dòng của học viên; học viên đặt mật khẩu mới ở lần đăng nhập kế tiếp |
| Tạm ngừng một tài khoản | Bấm **Khóa**. Bài làm vẫn được giữ |
| Xem ai cần hỗ trợ | **Tình hình lớp** |
| Xem chi tiết hoặc xuất danh sách | **Học viên**, bấm vào một người, hoặc **Xuất CSV** |

> **Lưu ý:** *Xóa* tài khoản sẽ xóa luôn toàn bộ bài làm của học viên. Muốn giữ kết quả thì chọn **Khóa**.

## 4. Tài liệu, video và bài tập

- **Tài liệu**: tải lên tệp PDF, tối đa 60 MB, cho cả khóa hoặc riêng một lớp. Học viên xem ngay trên trình duyệt và bình luận bên dưới; giảng viên biết bao nhiêu người đã xem.
- **PowerPoint**: cần bật dịch vụ chuyển đổi. Đặt `CONVERT_URL=http://convert:3000` trong `.env`, rồi chạy `docker compose --profile convert up -d --build`. Nếu không bật, hãy xuất slide ra PDF trước khi tải lên.
- **Video bài giảng**: bấm **Thêm video** và dán liên kết YouTube.
- **Bài tập**: bấm **Giao bài tập**, đặt yêu cầu, hạn nộp và thang điểm.

## 5. Học và luyện tập (học viên)

| Mục | Dùng để |
|---|---|
| **Lộ trình học** | Xem thứ tự module, điểm cần nhớ và tài liệu đọc thêm |
| **Flashcard** | Ôn khái niệm. Thẻ chưa thuộc sẽ quay lại |
| **Thi thử** | Làm đề ngẫu nhiên có tính giờ, xem giải thích từng câu |
| **Lab terminal** | Gõ lệnh trên máy Linux mô phỏng để làm nhiệm vụ. Chung cho cả hai khóa: làm ở khóa này thì khóa kia cũng ghi nhận |
| **Tình huống** *(Proactive Defense)* | Tập ra quyết định khi có sự cố |
| **CTF** | Tìm flag dạng `EDU{...}` và nộp để lấy điểm. 7 bài gắn với Lab terminal có ở cả hai khóa, giải một lần là đủ |
| **Live demo** *(Ethical Hacking)* | Xem CSV injection hoạt động thế nào và cách phòng |
| **Xếp hạng** | So kết quả với bạn cùng lớp |
| **Mở rộng** | Prompt Challenge, An toàn thiết bị di động và Đấu trường (Cyber Range), chung cho cả hai khóa |

Gợi ý: học theo lộ trình trước, ôn flashcard trong ngày, rồi làm thi thử để tìm module còn yếu.

## 6. Tổ chức Đấu trường (Cyber Range)

Đấu trường dùng chung cho cả hai khóa, nên có thể ghép học viên Ethical Hacking và Proactive Defense vào cùng một trận. Hai đội đối đầu: Red Team tấn công, Blue Team phát hiện và ngăn chặn. Mọi lệnh chỉ thay đổi số liệu mô phỏng.

**Chuẩn bị (giảng viên):**
1. Bấm **Đấu trường (Cyber Range)** trong nhóm **Mở rộng** của menu. Bạn vào thẳng *Phòng điều khiển*, không cần đăng nhập lại.
2. Nhờ học viên mở Đấu trường, hoặc bấm **Đồng bộ học viên từ cyberEdu** để lấy cả danh sách.
3. Chọn người tham gia, kịch bản, mức độ, tổng thời gian và thời gian mỗi vòng. Cần ít nhất 2 người chơi.
4. Bấm **Xem trước cách ghép**, rồi **Ghép đội & tạo trận**.

**Trong trận:** bấm **Bắt đầu**. Giảng viên có thể tạm dừng, cộng thêm 10 phút, sang vòng mới hoặc bấm **Kết thúc & tổng kết**.

**Học viên:** gõ `help` để xem các lệnh. Nếu chưa biết làm gì, làm theo dòng **BƯỚC TIẾP** màu vàng.

| Kịch bản | Red Team | Blue Team |
|---|---|---|
| **DoS** | Làm dịch vụ web quá tải | Nhận diện kiểu tấn công và lọc lưu lượng |
| **Dò mật khẩu SSH** | Dò cổng, dò mật khẩu | Đọc log, chặn nguồn tấn công |
| **Phishing** | Lừa nhân viên nhập thông tin đăng nhập | Lọc thư, bảo vệ tài khoản |
| **Ransomware** | Lây lan và mã hóa dữ liệu | Cô lập máy, chặn máy chủ điều khiển, khôi phục |

## 7. Câu hỏi thường gặp

**Không thấy mật khẩu tạm của `admin`?** Mật khẩu chỉ in ra ở lần khởi động đầu tiên. Nếu đặt `ADMIN_PASSWORD` trong `.env` trước khi cài thì hệ thống dùng mật khẩu đó.

**Máy khác trong mạng LAN không mở được?** Mặc định cyberEdu chỉ mở trên máy cài đặt. Đặt `BIND=0.0.0.0`, đổi `PLATFORM_URL` và `CHALLENGE_URL` sang địa chỉ của máy chủ trong `.env`, rồi chạy `docker compose up -d`.

**Thực hành có tấn công hệ thống thật không?** Không. Lab và Đấu trường đều là mô phỏng.

**Có cần Internet không?** Máy chủ cần Internet khi cài đặt. Khi dùng, phông chữ và video YouTube được tải từ Internet; các phần khác chạy từ máy chủ của bạn.

**Dữ liệu lưu ở đâu?** Trong hai volume Docker trên máy chủ của bạn. Cách sao lưu có trong [README](../README.md#cài-đặt-lên-máy-chủ).
