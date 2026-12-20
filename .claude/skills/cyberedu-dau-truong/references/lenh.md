# Lệnh và mục tiêu của từng kịch bản

Tệp này sinh tự động bằng `scripts/sinh_lenh.js`, không sửa tay. Lệnh ẩn không có ở đây. Ở mức Khó, trò chơi che danh sách giá trị của lệnh hành động.

## Tấn công từ chối dịch vụ (DoS)

Red làm sập web bằng 4 kiểu DoS, Blue điều tra – giảm thiểu – khôi phục.

### Red Team (tấn công)

| Lệnh | Tác dụng |
|---|---|
| `target info` | Thông tin mục tiêu |
| `target scan` | Quét dịch vụ đang mở (nên làm trước) |
| `target status` | Thử truy cập mục tiêu như người dùng |
| `traffic simulate <low\|medium\|high> <http\|syn\|udp\|slowloris>` | Mở đợt tấn công mô phỏng |
| `traffic status` | Trạng thái đợt tấn công |
| `traffic stop` | Dừng tấn công |
| `botnet status` | Danh sách IP botnet đang dùng |
| `botnet rotate` | Đổi dải IP botnet (hồi chiêu 45 giây) |

| Mục tiêu | Điểm |
|---|---|
| Trinh sát mục tiêu | 10 |
| Mở đợt tấn công (mỗi loại +5) | 5 |
| Làm dịch vụ suy giảm (mỗi đợt) | 15 |
| Đánh sập dịch vụ (mỗi đợt) | 25 |
| Vượt chặn IP bằng đổi botnet (mỗi đợt) | 15 |
| Duy trì dịch vụ sập (+2 mỗi 10 giây, tối đa 60) | 2 |

### Blue Team (phòng thủ)

| Lệnh | Tác dụng |
|---|---|
| `server status` | Tổng quan máy chủ |
| `monitor traffic` | Lưu lượng theo giao thức |
| `monitor cpu` | CPU, RAM, tiến trình |
| `connections inspect` | Phân tích kết nối và IP nguồn |
| `logs tail` | Xem log truy cập web gần nhất |
| `incident declare <http\|syn\|udp\|slowloris>` | Kết luận loại tấn công (sai bị trừ điểm) |
| `firewall status` | Các biện pháp đang bật |
| `firewall enable \| firewall disable` | Bật/tắt bộ lọc chung |
| `firewall block <ip> \| firewall unblock` | Chặn một IP nguồn cụ thể (đọc log để chỉ ra; cần chặn ≥3 nguồn chính mới có tác dụng; chặn nhầm khách thật bị phạt) |
| `ratelimit set strict \| ratelimit off` | Giới hạn request mỗi IP (tầng 7) |
| `syncookies enable \| syncookies disable` | Bật SYN cookies (tầng 4) |
| `timeout set short \| timeout set default` | Rút ngắn thời gian giữ kết nối |
| `upstream filter udp \| upstream filter off` | Nhờ nhà mạng lọc UDP từ xa |
| `incident resolve` | Xác nhận đã khôi phục dịch vụ |
| `report submit <kiểu-tấn-công> <ip-nguồn>` | Nộp báo cáo kèm bằng chứng (sai bị phạt) |

| Mục tiêu | Điểm |
|---|---|
| Xác định đúng loại tấn công (mỗi đợt, sai −5) | 20 |
| Áp dụng biện pháp giảm thiểu đúng (mỗi đợt) | 20 |
| Xác nhận khôi phục dịch vụ (mỗi đợt) | 20 |
| Nộp báo cáo sự cố | 10 |
| Giữ dịch vụ ổn định khi bị tấn công (+2 mỗi 10 giây, tối đa 60) | 2 |

**Báo cáo:** Ví dụ: report submit udp 203.0.113.9 — kiểu tấn công đã xảy ra và một IP nguồn tấn công thật đọc được từ log.

## Dò cổng & dò mật khẩu SSH

Red trinh sát rồi mô phỏng dò mật khẩu SSH; Blue phát hiện qua log và làm cứng dịch vụ.

### Red Team (tấn công)

| Lệnh | Tác dụng |
|---|---|
| `nmap scan` | Dò cổng mở trên mục tiêu (bước trinh sát đầu tiên) |
| `service probe` | Xem phiên bản dịch vụ SSH trên cổng tìm được |
| `user enum` | Thử liệt kê tài khoản tồn tại trên hệ thống |
| `bruteforce start <user> <fast\|slow>` | Bắt đầu đợt dò mật khẩu vào một tài khoản (fast dễ bị phát hiện hơn) |
| `bruteforce status` | Tiến độ đợt dò hiện tại |
| `bruteforce stop` | Dừng đợt dò |
| `source rotate` | Đổi IP nguồn để né danh sách chặn (hồi chiêu 45 giây) |

| Mục tiêu | Điểm |
|---|---|
| Dò cổng mục tiêu | 10 |
| Xác định dịch vụ SSH | 5 |
| Liệt kê tài khoản | 5 |
| Mở đợt dò mật khẩu | 5 |
| Dò trúng tài khoản mật khẩu yếu | 25 |
| Né chặn IP (mỗi lần) | 15 |
| Duy trì áp lực dò (+2 mỗi 10 giây, tối đa 30) | 2 |

### Blue Team (phòng thủ)

| Lệnh | Tác dụng |
|---|---|
| `auth tail` | Xem log xác thực SSH gần nhất |
| `auth stats` | Thống kê đăng nhập thất bại theo IP / tài khoản |
| `who` | Các phiên đăng nhập đang mở |
| `sshd config` | Xem cấu hình dịch vụ SSH hiện tại |
| `incident declare <bruteforce\|portscan\|normal>` | Kết luận loại sự cố (sai bị trừ điểm) |
| `fail2ban enable \| fail2ban disable` | Tự chặn IP sau nhiều lần thất bại |
| `account lock <user> \| account unlock <user>` | Khóa tạm tài khoản đang bị nhắm |
| `sshd disable-root \| sshd enable-root` | Cấm / cho phép đăng nhập trực tiếp bằng root |
| `sshd key-only \| sshd password-auth` | Chỉ cho đăng nhập bằng khóa / cho phép mật khẩu |
| `mfa enable` | Bật xác thực hai yếu tố cho SSH |
| `incident resolve` | Xác nhận đã xử lý xong sự cố |
| `report submit <tài-khoản-bị-nhắm> <ip-nguồn>` | Nộp báo cáo kèm bằng chứng (sai bị phạt) |

| Mục tiêu | Điểm |
|---|---|
| Xác định đúng loại sự cố | 20 |
| Áp dụng biện pháp làm cứng đúng (mỗi đợt) | 20 |
| Chặn đứng và xác nhận xử lý | 20 |
| Nộp báo cáo sự cố | 10 |
| Giữ máy chủ an toàn khi bị dò (+2 mỗi 10 giây, tối đa 40) | 2 |

**Báo cáo:** Ví dụ: report submit guest 203.0.113.9 — tài khoản bị dò và IP nguồn đọc được từ auth tail.

## Phishing & chiếm tài khoản

Red phát tán phishing để lấy thông tin và chiếm tài khoản; Blue phát hiện qua cổng thư/log đăng nhập và chặn.

### Red Team (tấn công)

| Lệnh | Tác dụng |
|---|---|
| `recon targets` | Thu thập địa chỉ email nhân viên (OSINT) — bước đầu tiên |
| `lure craft <generic\|invoice\|reset>` | Soạn mẫu email lừa đảo (mẫu khác nhau có tỉ lệ bấm khác nhau) |
| `domain register` | Đăng ký tên miền giả mạo gần giống công ty |
| `campaign send <small\|wide>` | Phát tán chiến dịch (wide nhiều người bấm hơn nhưng lộ hơn) |
| `campaign status` | Thống kê gửi / bấm / nhập thông tin |
| `campaign stop` | Dừng chiến dịch |
| `session use` | Dùng thông tin thu được để đăng nhập (chiếm tài khoản) |
| `domain rotate` | Đổi tên miền gửi để né danh sách chặn (hồi chiêu 45 giây) |

| Mục tiêu | Điểm |
|---|---|
| Thu thập mục tiêu (OSINT) | 10 |
| Soạn email lừa đảo thuyết phục | 5 |
| Đăng ký tên miền giả mạo | 5 |
| Phát tán chiến dịch phishing | 5 |
| Chiếm được một tài khoản (mô phỏng) | 25 |
| Né chặn bằng đổi tên miền (mỗi lần) | 15 |
| Duy trì chiến dịch (+2 mỗi 10 giây, tối đa 30) | 2 |

### Blue Team (phòng thủ)

| Lệnh | Tác dụng |
|---|---|
| `mail gateway` | Thống kê thư vào và điểm nghi ngờ |
| `mail headers` | Soi header một thư nghi ngờ (SPF/DKIM/DMARC, tên miền giả) |
| `auth anomalies` | Đăng nhập bất thường (thiết bị lạ, vị trí lạ) |
| `sessions list` | Các phiên đăng nhập đang mở |
| `incident declare <phishing\|spam\|normal>` | Kết luận loại sự cố (sai bị trừ điểm) |
| `mail block <tên-miền> \| mail unblock` | Chặn tên miền gửi tại cổng thư (chặn nhầm bị phạt; có thể bị né bằng đổi tên miền) |
| `dmarc enforce \| dmarc monitor` | Đặt DMARC policy reject để chặn thư giả mạo tên miền công ty |
| `mfa enforce` | Bắt buộc xác thực đa yếu tố — mật khẩu bị lộ cũng không đủ |
| `sessions revoke <tài-khoản>` | Thu hồi phiên của tài khoản bị chiếm (thu hồi nhầm bị phạt) |
| `incident resolve` | Xác nhận đã xử lý xong sự cố |
| `report submit <tên-miền-gửi> <tài-khoản-bị-chiếm\|none>` | Nộp báo cáo kèm bằng chứng (sai bị phạt) |

| Mục tiêu | Điểm |
|---|---|
| Xác định đúng loại sự cố | 20 |
| Áp dụng biện pháp ngăn chặn đúng | 20 |
| Thu hồi phiên & xác nhận xử lý | 20 |
| Nộp báo cáo sự cố | 10 |
| Giữ tài khoản an toàn khi bị tấn công (+2 mỗi 10 giây, tối đa 40) | 2 |

**Báo cáo:** Ví dụ: report submit login-edu.example none — tên miền gửi phishing (mail headers) và tài khoản bị chiếm (sessions list), ghi none nếu chưa có tài khoản nào bị chiếm.

## Ransomware & lây lan nội bộ

Red lây lan nội bộ rồi mã hóa (mô phỏng); Blue phát hiện qua EDR/C2, cô lập, phân đoạn mạng và khôi phục.

### Red Team (tấn công)

| Lệnh | Tác dụng |
|---|---|
| `recon network` | Lập bản đồ các máy trong mạng nội bộ (trinh sát) |
| `c2 setup` | Dựng kênh điều khiển (C2) cho mã mô phỏng |
| `foothold establish` | Có chỗ đứng ban đầu trên một máy |
| `spread start <fast\|slow>` | Bắt đầu lây lan sang các máy khác (fast dễ bị phát hiện hơn) |
| `spread status` | Tiến độ lây lan |
| `spread stop` | Dừng lây lan |
| `ransomware detonate` | Kích hoạt mã hóa trên các máy đã nhiễm (mô phỏng) |
| `c2 rotate` | Đổi hạ tầng C2 để né chặn (hồi chiêu 45 giây) |

| Mục tiêu | Điểm |
|---|---|
| Lập bản đồ mạng nội bộ | 10 |
| Dựng kênh điều khiển C2 | 5 |
| Có chỗ đứng ban đầu | 5 |
| Bắt đầu lây lan nội bộ | 5 |
| Lây ra từ 6 máy trở lên | 10 |
| Kích hoạt mã hóa (mô phỏng) | 25 |
| Né chặn bằng đổi C2 (mỗi lần) | 15 |
| Duy trì lây lan/mã hóa (+2 mỗi 10 giây, tối đa 30) | 2 |

### Blue Team (phòng thủ)

| Lệnh | Tác dụng |
|---|---|
| `edr alerts` | Xem cảnh báo EDR gần nhất |
| `netflow c2` | Xem lưu lượng ra ngoài nghi là beacon C2 |
| `hosts status` | Số máy sạch / nhiễm / đã cô lập và tỉ lệ mã hóa |
| `incident declare <ransomware\|malware\|normal>` | Kết luận loại sự cố (sai bị trừ điểm) |
| `edr contain` | EDR cách ly tiến trình độc trên các máy nhiễm |
| `c2 block <tên-miền> \| c2 unblock` | Chặn tên miền C2 tại firewall (chặn nhầm bị phạt; có thể bị né bằng đổi C2) |
| `network segment` | Phân đoạn mạng, cắt đường lây lan (chặn tận gốc) |
| `shares harden \| shares open` | Tắt chia sẻ quản trị / siết đặc quyền, chặn đường lây |
| `backup verify` | Kiểm tra sao lưu ngoại tuyến (cần trước khi khôi phục) |
| `incident resolve` | Xác nhận đã khống chế và khôi phục |
| `report submit <tên-miền-c2> <đuôi-tệp\|none>` | Nộp báo cáo kèm bằng chứng (sai bị phạt) |

| Mục tiêu | Điểm |
|---|---|
| Xác định đúng loại sự cố | 20 |
| Áp dụng biện pháp khống chế đúng | 20 |
| Khống chế & xác nhận khôi phục | 20 |
| Nộp báo cáo sự cố | 10 |
| Giữ máy sạch khi bị tấn công (+2 mỗi 10 giây, tối đa 40) | 2 |

**Báo cáo:** Ví dụ: report submit cdn-assets-12.example crypt — tên miền C2 (netflow c2) và đuôi tệp bị mã hóa (edr alerts), ghi none nếu chưa bị mã hóa.
