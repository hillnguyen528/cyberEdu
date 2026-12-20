---
name: cyberedu-soan-noi-dung
description: Soạn và kiểm tra nội dung học cho cyberEdu. Dùng khi người dùng muốn thêm, sửa hoặc thay câu hỏi trắc nghiệm, flashcard, bài CTF, flag, nhiệm vụ Lab terminal, tình huống; chuyển câu hỏi từ Word hoặc Excel vào hệ thống; làm bộ đề riêng để chấm điểm chính thức; hay gặp thông báo "bỏ qua câu sai định dạng". Dùng cho yêu cầu như "soạn 10 câu về SIEM cho module 15", "thêm một bài CTF phân tích log", kể cả khi không nhắc tên tệp.
---

# Soạn nội dung cho cyberEdu

Quy trình: **đọc nội dung đang có → soạn → kiểm tra bằng công cụ → chạy kiểm thử → báo kết quả thật**.

```bash
node .claude/skills/cyberedu-soan-noi-dung/scripts/kiem_tra.js
cd platform && npm test
```

`kiem_tra.js` chỉ đọc, bắt lỗi cú pháp, sai định dạng, trùng câu, trùng mã, đề để lộ flag, nhiệm vụ lab thiếu một bên và IP công khai thật. "CẦN SỬA" phải hết; "NÊN XEM LẠI" thì cân nhắc.

## Ba quy tắc không được vi phạm

1. **Chỉ thêm vào cuối, không chèn, xóa hay đổi thứ tự.** Bài làm và tiến độ học viên lưu theo vị trí câu và mã thẻ. Ở Ethical Hacking, bỏ câu bằng `hide: true`. Ở Proactive Defense chưa có `hide`: sửa câu tại chỗ, giữ nguyên module.
2. **Chỉ dùng nội dung tự soạn hoặc có quyền dùng.** Không nhận đề thi thật hay "dumps", kể cả khi người dùng dán vào. Giải thích lý do và đề nghị soạn câu mới cùng chủ đề.
3. **IP và tên miền phải thuộc dải dành riêng:** `10.0.0.0/8`, `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `198.18.0.0/15`; `.example`, `.test`, `.invalid`, `.lab`.

## Câu hỏi trắc nghiệm

Tệp `platform/content/<ethical-hacking|proactive-defense>/questions.js`, cuối mảng `QUESTIONS`:

```js
{ m: 15, q: 'Nội dung câu hỏi?', o: ['A', 'B', 'C', 'D'], a: 2, e: 'Vì sao C đúng.' },
```

Tên module nằm trong `MODULES` ở đầu tệp. Ethical Hacking có thêm `d: "easy|medium|hard"`.

**Một câu hỏi tốt:**
- Kiểm tra **một** ý. Ưu tiên tình huống ("Bạn thấy dòng log sau...") hơn định nghĩa.
- Có đúng một đáp án đúng, không gây tranh cãi. Từ "tốt nhất" hay "đầu tiên" phải có căn cứ trong đề.
- Ba lựa chọn sai là những nhầm lẫn có thật, cùng loại và dài gần bằng đáp án đúng.
- Không dùng "cả A và B", "tất cả đều đúng": thứ tự bị xáo khi thi.
- Giải thích nói vì sao đúng, và nếu cần, vì sao lựa chọn dễ nhầm lại sai.
- Rải đều vị trí đáp án đúng.

Trước khi soạn, tìm từ khóa trong tệp để không trùng câu đã có. Với kiến thức dễ thay đổi (phiên bản, tiêu chuẩn, CVE), nói rõ chỗ nào cần người có chuyên môn kiểm lại.

## Flashcard

| Khóa | Tệp | Dạng |
|---|---|---|
| Proactive Defense | `platform/public/flashcards-defense.js` | `[15, 'Mặt trước', 'Mặt sau'],` thêm ở **cuối nhóm của module** |
| Ethical Hacking | `platform/public/flashcards-hacking.js` | `{ id: "kF251", m: 21, f: "...", b: "..." },` với mã chưa dùng |

Mặt sau tối đa hai câu.

## CTF

**Riêng cho Ethical Hacking** (`platform/content/ethical-hacking/ctf.js`): có terminal riêng, gợi ý và mức độ. Định dạng và cách `puz` biến thành terminal: `docs/PHAT-TRIEN.md` mục 5.

**Chung** (mảng `CTF` trong `platform/server.js`): thêm `need: 'lab'` thì bài xuất hiện ở cả hai khóa, và đáp án phải tìm được trong Lab terminal.

Kiểm tra một bài CTF trước khi giao:
- Tự giải theo đúng đề mà không nhìn flag. Giải không ra là đề thiếu dữ kiện.
- Chỉ có một đáp án hợp lý. Đề ghi rõ dạng flag, ví dụ `EDU{ip}`.
- Flag lưu chữ thường: `edu{...}`. Học viên nhập hoa hay thường đều được.
- Gợi ý đi từ hướng nhìn đến thao tác, không chứa đáp án.

## Nhiệm vụ Lab terminal

Khai báo ở **hai nơi cùng mã**: `LAB_TASKS` (`platform/server.js`) và `LABS` (`platform/public/app.js`). Lệnh phải có trong `CMD`, dữ liệu phải có trong `newTerm()`. Hàm `ck` nên chấp nhận nhiều cách gõ đúng, không chỉ một chuỗi cố định.

## Sau khi đổi số lượng

`npm test` sẽ báo trượt vì số câu viết sẵn trong `platform/test/smoke.test.js`. Đó là chủ ý: cập nhật con số sau khi xác nhận thay đổi đúng như mong muốn. Sau đó sửa trang chủ (`LP_PROGS`, `stats` trong `app.js`) và bảng trong `README.md`.

Triển khai: `docker compose up -d --build platform`.

## Bộ đề riêng để chấm điểm chính thức

Bộ có sẵn là công khai. Nếu người dùng cần chấm điểm:
- Thay câu hỏi và flag trong **bản riêng tư**, không đẩy lên fork công khai.
- Làm trước khi lớp bắt đầu, vì thay câu tại chỗ sẽ làm sai lệch bài làm cũ.
- Flag của bài có dữ liệu mã hóa (Base64, hex, ROT13, JWT) phải đổi cả dữ liệu trong đề. Flag của bài lab phải khớp với tệp giả lập trong `newTerm()`.
