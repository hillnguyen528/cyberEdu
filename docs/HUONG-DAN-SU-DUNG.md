# cyberEdu — Hướng dẫn sử dụng

Tài liệu này dành cho **giảng viên** và **học viên**. Cách cài đặt có trong [README](../README.md); vận hành máy chủ có trong [Hướng dẫn vận hành](VAN-HANH.md).

## Mục lục

**Phần A — Giảng viên**
1. [Vai trò và menu](#1-vai-trò-và-menu)
2. [Mở lớp đầu tiên](#2-mở-lớp-đầu-tiên)
3. [Quản lý học viên](#3-quản-lý-học-viên)
4. [Tài liệu, video, bài tập và thông báo](#4-tài-liệu-video-bài-tập-và-thông-báo)
5. [Theo dõi tiến độ](#5-theo-dõi-tiến-độ)
6. [Tổ chức Đấu trường (Cyber Range)](#6-tổ-chức-đấu-trường-cyber-range)

**Phần B — Học viên**

7. [Bắt đầu học](#7-bắt-đầu-học)
8. [Học và luyện tập](#8-học-và-luyện-tập)
9. [Chơi Đấu trường](#9-chơi-đấu-trường)

**[Câu hỏi thường gặp](#câu-hỏi-thường-gặp)**

---

# Phần A — Giảng viên

## 1. Vai trò và menu

| Vai trò | Cách có tài khoản | Làm được gì |
|---|---|---|
| **Giảng viên** | Tài khoản `admin` tạo sẵn khi cài | Quản lý khóa, lớp, tài khoản, tài liệu, bài tập; xem tiến độ; điều khiển Đấu trường |
| **Học viên** | Tự đăng ký bằng mã lớp, hoặc được giảng viên tạo | Học, luyện tập, nộp bài, thảo luận; chỉ thấy khóa và lớp của mình |
| **Trợ giảng** | Giảng viên đánh dấu một học viên | Học như bình thường nhưng không hiện trên bảng xếp hạng |

Menu của giảng viên:

| Nhóm | Gồm |
|---|---|
| **Quản lý** | Tình hình lớp, Học viên, Lớp học, Khóa học |
| **Nội dung lớp** | Trang lớp, Bài tập, Tài liệu, Thảo luận, Xếp hạng |
| **Luyện tập** | Các phần học viên thấy, để bạn xem trước |
| **Mở rộng** | Prompt Challenge, An toàn thiết bị di động, Đấu trường (Cyber Range) |
| **Cấu hình hệ thống** | Cấu hình homepage, Tài khoản |

Ô **Khóa học** phía trên menu quyết định bạn đang xem dữ liệu của khóa nào. Không thấy lớp hay học viên cần tìm thì kiểm tra ô này trước.

## 2. Mở lớp đầu tiên

1. **Đăng nhập** bằng `admin` và mật khẩu tạm (xem bằng `docker compose logs platform`), rồi đặt mật khẩu mới.
2. **Chọn khóa** ở ô *Khóa học* phía trên menu.
3. Vào **Lớp học**, bấm **Tạo lớp mới**, đặt tên lớp và mã đăng ký. Mã dài 6–64 ký tự, không có khoảng trắng.
4. **Gửi mã cho học viên.** Học viên bấm *Đăng ký* ở trang chủ và nhập mã.
5. Khi lớp đủ người, bấm **Đóng đăng ký**. Muốn đổi mã, bấm **Sửa**; mã cũ hết hiệu lực ngay.

**Cho vào lớp không cần mã:** bấm **Bật Free** ở dòng của lớp. Ai có tài khoản cũng tự vào được, miễn là lớp còn mở đăng ký.

**Tạo khóa mới:** vào **Khóa học**, bấm **Tạo khóa học**. Khóa tự tạo có lớp, tài liệu, video, bài tập và thảo luận, nhưng chưa có lộ trình, thi thử, lab hay CTF.

## 3. Quản lý học viên

| Việc cần làm | Cách làm |
|---|---|
| Tạo nhiều tài khoản một lúc | **Tài khoản › Tạo tài khoản**, chọn lớp, mỗi dòng một học viên: `tên đăng nhập, họ tên`. Dán thẳng 2 cột từ Excel được, tối đa 300 dòng mỗi lần |
| Thêm người đã có tài khoản vào lớp khác | Nhập tên đăng nhập của họ vào cùng ô trên. Hệ thống ghi danh thêm, không tạo tài khoản mới |
| Học viên quên mật khẩu | **Tài khoản**, bấm **Mật khẩu** ở dòng của học viên; học viên đặt mật khẩu mới ở lần đăng nhập kế tiếp |
| Tạm ngừng một tài khoản | Bấm **Khóa**. Bài làm vẫn được giữ |
| Xuất danh sách | **Học viên › Xuất CSV**, mở được bằng Excel |

Mật khẩu tạm chỉ hiện một lần ngay sau khi tạo. Hãy chép lại và gửi riêng cho từng người.

Tên đăng nhập dài 3–32 ký tự, gồm chữ thường không dấu, số, dấu chấm, gạch dưới và gạch ngang.

**Khóa hay Xóa?**

| | Khóa | Xóa |
|---|---|---|
| Đăng nhập | Không được, có thể mở lại | Không được nữa |
| Bài thi, tiến độ, bài nộp và tệp đính kèm | Giữ nguyên | **Xóa vĩnh viễn** |
| Bài thảo luận, bình luận | Giữ nguyên tên | Giữ nội dung, tên hiện là **Ẩn danh** |
| Đấu trường | Giữ nguyên | Điểm của đội được giữ, tên thành **Ẩn danh** trong vòng khoảng một phút |

> **Lưu ý:** *Xóa* không khôi phục được. Hệ thống không tự sửa thông tin cá nhân mà học viên đã viết trong nội dung bài thảo luận hoặc trong ảnh đính kèm; cần thì giảng viên xóa bài đó ở **Thảo luận**. Các bản sao lưu cũ vẫn còn dữ liệu của người đã xóa.

## 4. Tài liệu, video, bài tập và thông báo

**Tài liệu.** Tải lên tệp PDF, tối đa 60 MB, cho cả khóa hoặc riêng một lớp. Học viên xem ngay trên trình duyệt và bình luận bên dưới. Giảng viên xem được ai đã đọc tới đâu.

**PowerPoint.** Tải lên được nếu người vận hành đã bật [dịch vụ chuyển đổi](VAN-HANH.md#10-tài-liệu-và-powerpoint). Chưa bật thì hãy xuất slide ra PDF trước.

**Video bài giảng.** Bấm **Thêm video** và dán liên kết YouTube. Học viên xem và đặt câu hỏi ngay dưới video.

**Bài tập.**
1. Vào **Bài tập**, bấm **Giao bài tập**; chọn lớp, đặt yêu cầu, hạn nộp và thang điểm.
2. Học viên nộp bằng văn bản, đường liên kết hoặc tệp (tối đa 20 MB). Nộp sau hạn vẫn được, nhưng ghi nhận là trễ.
3. Mở bài tập để xem ai chưa nộp, nhập điểm và nhận xét, rồi bấm **Lưu**. Học viên nhận thông báo.

**Thông báo cho lớp.** Vào **Trang lớp**, viết ở ô **Đăng thông báo**, rồi bấm **Đăng và báo học viên**.

**Thảo luận.** Học viên chỉ thấy bài của người cùng lớp và của giảng viên. Giảng viên có thể ghim hoặc xóa chủ đề.

## 5. Theo dõi tiến độ

**Tình hình lớp** trả lời ba câu hỏi: ai cần chú ý, cả lớp yếu ở module nào, và câu nào nhiều người sai.

**Mức sẵn sàng** là điểm trung bình 3 bài thi thử gần nhất có từ 10 câu trở lên:

| Mức sẵn sàng | Ý nghĩa | Nên làm |
|---|---|---|
| Từ 80% | Sẵn sàng | Thi đề dài, giữ nhịp |
| 70–79% | Gần đạt | Ôn các module còn dưới 70% |
| 50–69% | Cần ôn thêm | Học lại theo lộ trình, làm flashcard |
| Dưới 50% | Cần hỗ trợ | Giảng viên nên liên hệ |

Bấm vào một học viên để xem từng bài đã làm, câu sai và nhiệm vụ đã xong.

> Nhiệm vụ lab chỉ để luyện tập. Đừng dùng số nhiệm vụ lab hoàn thành làm điểm chính thức, vì phần này được kiểm tra trên máy của học viên.

## 6. Tổ chức Đấu trường (Cyber Range)

Hai đội đối đầu: Red Team tấn công, Blue Team phát hiện và ngăn chặn. Đấu trường dùng chung cho cả hai khóa, nên có thể ghép học viên Ethical Hacking và Proactive Defense vào cùng một trận. Mọi lệnh chỉ thay đổi số liệu mô phỏng.

### Trước buổi thi
1. Bấm **Đấu trường (Cyber Range)** trong nhóm **Mở rộng**. Bạn vào thẳng *Phòng điều khiển*, không cần đăng nhập lại.
2. Nhờ học viên mở Đấu trường, hoặc vào **Thành viên & đội**, bấm **Đồng bộ học viên từ cyberEdu** để lấy cả danh sách.

### Tạo trận
Ở tab **Điều khiển & giám sát**:

| Bước | Chọn gì |
|---|---|
| **1. Người tham gia** | Người đang online, hoặc tất cả học viên. Bấm **Xem trước cách ghép** |
| **2. Nội dung thi** | Một hoặc nhiều kịch bản; mức độ cố định hoặc ngẫu nhiên mỗi vòng |
| **3. Thời gian** | Tổng 10–480 phút; mỗi vòng từ 5 phút; tạm dừng hay kết thúc khi hết giờ |
| **4. Tạo trận** | Bấm **Ghép đội & tạo trận** |

Cần ít nhất 2 người chơi. Hệ thống ưu tiên đội 2 người; dư thì có trận 1-1 hoặc một đội 3 người. Mỗi vòng đổi đối thủ và cân bằng số lần tấn công, phòng thủ.

### Gợi ý cho buổi đầu tiên (60 phút)

| Thời gian | Việc |
|---|---|
| 10 phút | Giới thiệu luật, cho mọi người vào thử |
| 40 phút | 2 vòng, mỗi vòng 20 phút, kịch bản **Dò mật khẩu SSH**, mức Dễ |
| 10 phút | Tổng kết: đội nào phát hiện sớm nhất, dựa vào dấu hiệu nào |

### Trong trận
Bấm **Bắt đầu**. Bạn có thể tạm dừng, cộng thêm 10 phút, sang vòng mới hoặc bấm **Kết thúc & tổng kết**. Muốn cộng hoặc trừ điểm thì dùng ô **Điều chỉnh điểm** và ghi rõ lý do.

Người vào sau khi đã ghép đội sẽ chờ tới trận sau.

### Sau trận
Tab **Kết quả** có màn hình tổng kết và tệp **CSV** gồm xếp hạng, đóng góp từng người và nhật ký lệnh. Đây là tư liệu tốt để chữa bài.

---

# Phần B — Học viên

## 7. Bắt đầu học

1. Mở địa chỉ giảng viên gửi, bấm **Đăng ký**, nhập mã lớp và tạo tài khoản.
2. Nếu được cấp sẵn tài khoản, đăng nhập bằng mật khẩu tạm rồi đặt mật khẩu mới (ít nhất 8 ký tự).
3. Vào lớp từ **Tất cả khóa học**. Có mã của lớp khác thì nhập thêm ở cùng trang này.

Học nhiều lớp thì đổi lớp ở ô **Lớp của bạn** phía trên menu.

## 8. Học và luyện tập

**Cách học gợi ý cho mỗi module:**

1. Đọc module trong **Lộ trình học** để biết điểm cần nhớ.
2. Ôn **Flashcard** của module đó.
3. Làm **Thi thử** chế độ *Luyện* 10 câu, đọc kỹ giải thích câu sai.
4. Thực hành bằng **Lab terminal**, **CTF** hoặc **Tình huống** có liên quan.
5. Cuối tuần, làm **Thi thử** chế độ *Thi* cho cả khóa để tìm module còn yếu.

| Mục | Dùng để |
|---|---|
| **Lộ trình học** | Xem thứ tự module, điểm cần nhớ và tài liệu đọc thêm |
| **Flashcard** | Ôn khái niệm. Thẻ chưa thuộc sẽ quay lại |
| **Thi thử** | Chế độ *Thi* có tính giờ và chấm khi nộp; chế độ *Luyện* xem đáp án ngay |
| **Lab terminal** | Gõ lệnh trên máy Linux mô phỏng. Chung cho cả hai khóa: làm ở khóa này thì khóa kia cũng ghi nhận |
| **Tình huống** *(Proactive Defense)* | Viết luật firewall, đọc log, phân tích gói tin, xử lý email lừa đảo và ransomware |
| **CTF** | Tìm flag dạng `EDU{...}` và nộp để lấy điểm. 7 bài gắn với Lab terminal có ở cả hai khóa, giải một lần là đủ |
| **Live demo** *(Ethical Hacking)* | Xem CSV injection hoạt động thế nào và cách phòng |
| **Xếp hạng** | So kết quả với bạn cùng lớp |
| **Prompt Challenge** | Viết prompt ngắn nhất để AI xuất đúng câu mẫu mà không dùng từ bị cấm |

### Mẹo làm lab
- Gõ `help` để xem các lệnh được mô phỏng. Phím mũi tên lên gọi lại lệnh cũ.
- Kết hợp lệnh bằng dấu `|`, ví dụ `grep "Failed password" /var/log/auth.log | wc -l`.
- Lỡ làm hỏng cấu hình thì bấm **Đặt lại máy lab**. Điểm đã có vẫn giữ.

### Mẹo làm CTF
- Flag không phân biệt chữ hoa, chữ thường. Nộp sai không bị trừ điểm.
- Chuỗi có dấu `=` ở cuối thường là Base64. Chuỗi chỉ gồm `0-9` và `a-f` thường là hex.
- Bí thì mở **Xem gợi ý**. Không bị trừ điểm.

## 9. Chơi Đấu trường

1. Bấm **Đấu trường (Cyber Range)** trong menu, rồi chờ Ban tổ chức ghép đội.
2. Gõ `help` để xem lệnh của vai mình. Phím `Tab` tự điền lệnh.
3. Chưa biết làm gì thì làm theo dòng **BƯỚC TIẾP** màu vàng.

| Kịch bản | Red Team | Blue Team |
|---|---|---|
| **DoS** | Làm dịch vụ web quá tải | Nhận diện kiểu tấn công và lọc lưu lượng |
| **Dò mật khẩu SSH** | Dò cổng, dò mật khẩu | Đọc log, chặn nguồn tấn công |
| **Phishing** | Lừa nhân viên nhập thông tin đăng nhập | Lọc thư, bảo vệ tài khoản |
| **Ransomware** | Lây lan và mã hóa dữ liệu | Cô lập máy, chặn máy chủ điều khiển, khôi phục |

**Luật cần nhớ:**
- **Đọc trước, làm sau.** Lệnh điều tra dùng thoải mái. Chọn sai lệnh hành động thì đội bị trừ điểm và khóa trong một thời gian; càng sai nhiều càng nặng.
- **Báo cáo phải có bằng chứng** lấy từ log, ví dụ `report submit guest 203.0.113.9`.
- **Xong nhiệm vụ của vòng** được cộng 30 điểm và mở bài cá nhân. Đội nhanh nhất thêm 15 điểm.
- **Có lệnh ẩn** không nằm trong `help`. Đọc gợi ý ở bảng *Hidden Ops* để tìm, được cộng điểm.

---

## Câu hỏi thường gặp

**Không thấy mật khẩu tạm của `admin`?** Mật khẩu chỉ in ra ở lần khởi động đầu tiên. Nếu đặt `ADMIN_PASSWORD` trong `.env` trước khi cài thì hệ thống dùng mật khẩu đó. Quên hẳn thì xem cách [đặt lại](VAN-HANH.md#9-mật-khẩu-và-khóa).

**Bị báo đăng nhập sai quá nhiều lần?** Chờ 15 phút, hoặc nhờ người vận hành mở khóa.

**Học viên đăng ký báo mã không đúng?** Kiểm tra lớp còn **Đang mở** không, và mã có thừa khoảng trắng không.

**Máy khác trong mạng LAN không mở được?** Mặc định cyberEdu chỉ mở trên máy cài đặt. Đặt `BIND=0.0.0.0`, đổi `PLATFORM_URL` và `CHALLENGE_URL` sang địa chỉ của máy chủ trong `.env`, rồi chạy `docker compose up -d`.

**Thực hành có tấn công hệ thống thật không?** Không. Lab và Đấu trường đều là mô phỏng.

**Có cần Internet không?** Máy chủ cần Internet khi cài đặt. Khi dùng, phông chữ và video YouTube được tải từ Internet; các phần khác chạy từ máy chủ của bạn.

**Dùng câu hỏi có sẵn để chấm điểm chính thức được không?** Không nên. Đáp án và flag công khai trong mã nguồn. Hãy [thay bằng bộ riêng](PHAT-TRIEN.md#5-thêm-và-sửa-nội-dung).

**Dữ liệu lưu ở đâu?** Trong hai volume Docker trên máy chủ của bạn. Xem cách [sao lưu](VAN-HANH.md#6-sao-lưu).
