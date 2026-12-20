# Chính sách bảo mật

## Phiên bản được hỗ trợ
| Phiên bản | Hỗ trợ |
|---|---|
| 1.x | ✅ |

## Báo cáo lỗ hổng
Vui lòng **không** mở issue công khai cho lỗ hổng bảo mật.
Hãy dùng [GitHub Private Vulnerability Reporting](https://github.com/hillnguyen528/cyberEdu/security/advisories/new) của repo, kèm bước tái hiện và mức ảnh hưởng.

Chúng tôi sẽ phản hồi trong vòng 7 ngày và công bố bản vá cùng ghi nhận người báo cáo (nếu bạn đồng ý).

## Triển khai an toàn
- Chạy `./setup.sh` để sinh khóa ngẫu nhiên. Không dùng lại khóa giữa các hệ thống, không commit `.env`.
- Mở ra Internet thì đặt sau reverse proxy có HTTPS và đặt `TRUST_PROXY=1`. Nếu không có proxy, giữ `0`; đặt `1` sẽ cho người ngoài giả IP để né giới hạn đăng nhập.
- Cấu hình reverse proxy mẫu và cách sao lưu có trong [Hướng dẫn vận hành](docs/VAN-HANH.md).
- Dữ liệu học viên nằm trong volume Docker `platform-data` và `challenge-db`. Không đưa bản sao lưu vào Git.

## Nội dung cố ý không an toàn
Lab "Live demo" của khóa Ethical Hacking cố ý xuất CSV chưa lọc để dạy về formula injection và terminal escape injection. Đây không phải lỗ hổng.

## Sử dụng có trách nhiệm
Chỉ áp dụng kỹ thuật trong khóa học lên hệ thống bạn sở hữu hoặc được cho phép kiểm thử bằng văn bản.
