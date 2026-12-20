---
name: cyberedu-dau-truong
description: Hỗ trợ tổ chức, chơi và chữa bài Đấu trường (Cyber Range) của cyberEdu, nơi Red Team đấu Blue Team trong mô phỏng DoS, dò mật khẩu SSH, phishing và ransomware. Dùng khi người dùng muốn tạo trận, chọn thời lượng và mức độ, ghép đội, đồng bộ học viên, xử lý khi học viên không vào được đội hoặc vào trễ, hiểu cách tính điểm và phạt, tra lệnh của từng vai, hoặc phân tích tệp CSV kết quả để chữa bài sau trận.
---

# Đấu trường (Cyber Range)

Mọi thứ là **mô phỏng**: lệnh chỉ thay đổi số liệu, không tạo lưu lượng hay mã độc thật.

Danh sách lệnh và mục tiêu tính điểm của bốn kịch bản: `references/lenh.md`. Đọc tệp đó khi được hỏi về lệnh cụ thể, không đoán tên lệnh.

## Ban tổ chức: từ chuẩn bị tới tổng kết

1. Mở Đấu trường từ menu của nền tảng học tập bằng tài khoản giảng viên. Vào thẳng **Phòng điều khiển**.
2. **Thành viên & đội › Đồng bộ học viên từ cyberEdu** nếu muốn thấy cả người chưa vào.
3. **Điều khiển & giám sát**: chọn nguồn người chơi, kịch bản, mức độ, thời gian; bấm **Xem trước cách ghép**, rồi **Ghép đội & tạo trận**.
4. **Bắt đầu**. Trong trận có thể tạm dừng, **+10 phút**, sang vòng mới, điều chỉnh điểm kèm lý do.
5. **Kết thúc & tổng kết**. Tab **Kết quả** có tệp CSV.

### Gợi ý cấu hình

| Tình huống | Cấu hình |
|---|---|
| Lần đầu, 60 phút | 1 kịch bản *Dò mật khẩu SSH*, mức Dễ, 2 vòng × 20 phút |
| Luyện tập, 90–120 phút | 2–3 kịch bản, mức Vừa, mỗi vòng 20 phút |
| Thi đấu, 180 phút | Cả 4 kịch bản, mức ngẫu nhiên, hết giờ thì *Tạm dừng để đánh giá* |

Giới hạn: tổng 10–480 phút, mỗi vòng từ 5 phút, ít nhất 2 người, mỗi lúc chỉ một trận. Người vào sau khi ghép đội phải chờ trận sau.

Trước buổi thi thật, chạy thử 10 phút với hai tài khoản có tên bắt đầu bằng `test.` và nguồn người chơi **Chỉ tài khoản test**.

## Cách tính điểm

- Đạt mục tiêu của vai mình: xem `references/lenh.md`.
- Xong nhiệm vụ vòng: +30. Đội nhanh nhất: thêm +15 (First Blood).
- Chọn sai lần thứ n trong vòng: trừ 5·n, tối đa 20. Đội bị khóa lệnh hành động 20, 45 hoặc 90 giây tùy mức Dễ, Vừa, Khó; mỗi lần sai sau lâu thêm 50%, tối đa gấp 3.
- Trong lúc bị khóa vẫn dùng được lệnh điều tra.
- Bài cá nhân mở sau khi xong nhiệm vụ vòng: Dễ 10, Vừa 20, Khó 40.
- Lệnh ẩn: có điểm thưởng, gợi ý ở bảng *Hidden Ops*.

## Giúp người chơi

Nhắc quy trình thay vì đọc đáp án: **quan sát → kết luận → hành động → kiểm tra → báo cáo kèm bằng chứng**. Đội bí thì chỉ tới dòng **BƯỚC TIẾP** và lệnh điều tra phù hợp. Không tiết lộ lệnh ẩn trong `cyber-range/src/secrets.js` cho người đang thi.

## Chữa bài sau trận

Từ tệp CSV (xếp hạng, đóng góp cá nhân, nhật ký điểm, nhật ký lệnh), dựng lại diễn biến từng trận:

1. Red bắt đầu tấn công lúc nào, Blue `incident declare` đúng lúc nào? Khoảng cách đó là **thời gian phát hiện**.
2. Từ lúc kết luận đúng tới biện pháp đúng đầu tiên là **thời gian ứng phó**.
3. Các lần chọn sai: do đọc nhầm dấu hiệu nào?
4. Liên hệ thực tế: ngoài đời, bước đó dùng công cụ hay quy trình gì?

Nêu tên đội khi khen. Khi góp ý lỗi sai, nói về quyết định, không nói về người.

## Sự cố hay gặp

| Triệu chứng | Cách xử lý |
|---|---|
| Báo liên kết đăng nhập hết hạn | Mở lại từ menu cyberEdu: liên kết chỉ dùng một lần trong 60 giây |
| Học viên không có trong danh sách | Phải thuộc lớp của Ethical Hacking hoặc Proactive Defense; bấm đồng bộ lại |
| Màn hình đứng yên | Tải lại trang; nếu cả lớp bị, kiểm tra WebSocket ở reverse proxy (skill `cyberedu-van-hanh`) |
| Báo "Đang có một phiên chưa kết thúc" | Kết thúc trận cũ trước khi tạo trận mới |
