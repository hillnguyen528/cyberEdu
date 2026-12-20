# cyberEdu — Hướng dẫn phát triển

Dành cho người **sửa mã, thêm nội dung hoặc viết kịch bản mới**. Quy trình gửi đóng góp có trong [CONTRIBUTING.md](../CONTRIBUTING.md).

## Mục lục
1. [Chạy để phát triển](#1-chạy-để-phát-triển)
2. [Bản đồ mã nguồn](#2-bản-đồ-mã-nguồn)
3. [Nền tảng học tập hoạt động thế nào](#3-nền-tảng-học-tập-hoạt-động-thế-nào)
4. [Dữ liệu](#4-dữ-liệu)
5. [Thêm và sửa nội dung](#5-thêm-và-sửa-nội-dung)
6. [Thêm một API](#6-thêm-một-api)
7. [Thêm một trang giao diện](#7-thêm-một-trang-giao-diện)
8. [Đấu trường hoạt động thế nào](#8-đấu-trường-hoạt-động-thế-nào)
9. [Thêm kịch bản Đấu trường](#9-thêm-kịch-bản-đấu-trường)
10. [Kiểm thử](#10-kiểm-thử)
11. [Quy tắc an toàn khi viết mã](#11-quy-tắc-an-toàn-khi-viết-mã)
12. [Phát hành](#12-phát-hành)

---

## 1. Chạy để phát triển

**Nền tảng học tập** không cần cài gói nào, chỉ cần Node.js 20 trở lên:

```bash
cd platform
DB_FILE=/tmp/cyberedu/db.json ADMIN_PASSWORD=dev-only-pass node --watch server.js
```

Tạo thư mục `/tmp/cyberedu` trước. `--watch` tự khởi động lại khi sửa `server.js` hoặc tệp nội dung mà máy chủ nạp. Tệp trong `public/` được đọc lại ở mỗi lần tải trang.

**Cả hệ thống**, gồm Đấu trường và PostgreSQL:

```bash
./setup.sh && docker compose up -d --build --wait
docker compose up -d --build platform     # dựng lại sau khi sửa
```

Muốn có bản thử tách khỏi bản đang dùng, đặt tên dự án và cổng riêng: chép `.env` thành `.env.dev`, đổi hai cổng và hai URL, rồi chạy `docker compose -p cyberedu-dev --env-file .env.dev up -d --build`.

## 2. Bản đồ mã nguồn

```
platform/
  server.js                      Toàn bộ máy chủ: API, phân quyền, chấm điểm, phục vụ tệp tĩnh
  content/<khóa>/questions.js    Câu hỏi (có đáp án, chỉ nằm trên máy chủ)
  content/ethical-hacking/ctf.js CTF riêng của Ethical Hacking (có flag)
  content/prompt.js              Prompt Challenge
  public/app.js                  Giao diện chính (một trang, JavaScript thuần)
  public/docs.js, demo.js, mobile.js   Tài liệu, Live demo, An toàn thiết bị di động
  public/roadmap-*.js, flashcards-*.js Lộ trình và flashcard
  public/vendor/                 PDF.js, không sửa
  test/smoke.test.js             Kiểm thử
cyber-range/
  src/server.js                  Đăng nhập, API, Socket.IO, vòng lặp 2 giây
  src/tournament.js              Ghép đội, vòng đấu, phạt, thưởng
  src/scenarios/                 4 kịch bản và tiện ích chung (common.js)
  src/secrets.js                 Lệnh ẩn
  src/challenges.js              Bài cá nhân sinh ngẫu nhiên
  database/schema.sql            Bảng PostgreSQL, tự áp khi khởi động
  public/                        Giao diện Đấu trường
```

Dự án cố ý **ít phụ thuộc**: `platform` không có gói npm nào, `cyber-range` chỉ dùng `express`, `pg` và `socket.io`. Hãy giữ như vậy nếu không có lý do thật cần thiết.

## 3. Nền tảng học tập hoạt động thế nào

Một yêu cầu tới `/api/...` đi qua các bước sau, ở cuối `platform/server.js`:

1. Tìm route theo `METHOD /đường-dẫn`.
2. Với `POST`: kiểm tra `Origin` cùng tên miền và `Content-Type` đúng loại (chống CSRF).
3. Tìm phiên từ cookie `ce_sid`. Máy chủ chỉ lưu mã băm SHA-256 của cookie.
4. Kiểm tra quyền: `none`, `user` (mặc định) hoặc `admin`. Người chưa đổi mật khẩu tạm chỉ gọi được API đổi mật khẩu.
5. Chạy hàm xử lý. Giá trị trả về thành JSON; gọi `fail(mã, 'thông báo')` để trả lỗi.

Các hàm phân quyền cần biết:

| Hàm | Dùng để |
|---|---|
| `courseOr404(u, id)` | Lấy khóa, báo 404 nếu học viên chưa ghi danh |
| `inCls(u, classId)` | Học viên có thuộc lớp này không |
| `peerOk(u, authorId, courseId)` | Có được thấy bài viết của người kia không (cùng lớp hoặc giảng viên) |
| `coreCourse(c)` | Khóa có Lab terminal và Đấu trường không (hai khóa có sẵn) |

Khóa `proactive-defense` có `kind: 'defense'` và dùng các API cũ (`/api/exam/*`, `/api/overview`, `/api/ctf`). Khóa `ethical-hacking` có `kind: 'basic'` và dùng API theo khóa (`/api/qz/*`, `/api/roadmap`, `/api/ctf?course=...`). Khóa do giảng viên tự tạo cũng là `basic`, có lớp, tài liệu, video, bài tập và thảo luận, nhưng chưa có phần luyện tập.

## 4. Dữ liệu

`platform` giữ dữ liệu trong đối tượng `db` và ghi xuống `db.json`. Gọi `save()` sau khi thay đổi: hệ thống gom các lần ghi trong 300 ms, ghi ra tệp tạm rồi đổi tên để không hỏng tệp khi mất điện.

| Khóa trong `db` | Nội dung |
|---|---|
| `users` | Tài khoản, mật khẩu đã băm (scrypt), lớp, `progress` |
| `classes`, `courses` | Lớp và khóa |
| `attempts`, `qz` | Bài thi thử: Proactive Defense, và các khóa khác |
| `assigns`, `subs` | Bài tập và bài nộp |
| `docs`, `videos`, `comments` | Tài liệu, video, bình luận |
| `threads`, `posts` | Thảo luận |
| `prompts` | Bài nộp Prompt Challenge |
| `anon` | Lớp của những tác giả đã xóa, theo mã ngẫu nhiên. Nhờ đó bài "Ẩn danh" vẫn chỉ lớp cũ xem được |
| `gone` | Mã băm tên đăng nhập đã xóa, để Đấu trường ẩn danh theo |
| `sessions`, `events`, `notifs` | Phiên, nhật ký và thông báo (giữ tối đa 5.000 mục mỗi loại) |

Trong `progress` của học viên:

| Trường | Ghi nhận |
|---|---|
| `lab`, `scn` | Nhiệm vụ lab và tình huống đã xong |
| `ctf` | CTF của Proactive Defense, gồm 7 bài gắn với lab mà cả hai khóa dùng chung |
| `ctfc[khóa]` | CTF riêng của từng khóa |
| `learned`, `cards` | Lộ trình và flashcard của Proactive Defense |

Thêm trường mới thì luôn đọc theo kiểu `(u.progress.x || {})`, vì dữ liệu cũ chưa có trường đó.

**Thêm nơi lưu dữ liệu gắn với học viên** thì phải xử lý cả trong `forgetUser()` (`platform/server.js`), hoặc `forgetDeleted()` nếu ở Đấu trường. Kiểm thử *xóa tài khoản* tìm dấu vết ngay trong `db.json`; hãy bổ sung dữ liệu mới vào đó.

**Các mã không được đổi sau khi đã có người học:** vị trí câu hỏi trong danh sách, mã flashcard, `id` của CTF, mã nhiệm vụ lab, `id` của khóa. Tiến độ học viên lưu theo những mã này.

## 5. Thêm và sửa nội dung

Sau mỗi lần sửa, chạy công cụ kiểm tra rồi chạy kiểm thử:

```bash
node .claude/skills/cyberedu-soan-noi-dung/scripts/kiem_tra.js
cd platform && npm test
```

### Câu hỏi
Tệp `platform/content/<khóa>/questions.js`, thêm vào **cuối** mảng `QUESTIONS`:

```js
{ m: 3, q: 'Nội dung câu hỏi?', o: ['A', 'B', 'C', 'D'], a: 1, e: 'Vì sao B đúng.' },
```

`m` là số module, `a` là vị trí đáp án đúng tính từ 0, `e` là giải thích. Bài thi tự xáo thứ tự lựa chọn, nên không viết "cả A và B". Với Ethical Hacking, muốn bỏ một câu thì thêm `hide: true` thay vì xóa.

### Flashcard
- `public/flashcards-defense.js`: `[module, 'mặt trước', 'mặt sau']`. Mã thẻ tính theo thứ tự trong module, nên chỉ thêm vào cuối mỗi module.
- `public/flashcards-hacking.js`: `{ id: 'kF251', m: 21, f: '...', b: '...' }` với `id` chưa dùng.

### CTF của Ethical Hacking
Tệp `platform/content/ethical-hacking/ctf.js`:

```js
{ id: 'r7', cat: 'recon', lv: 1, pts: 50, t: 'Tên bài',
  d: 'Đề bài, cho phép HTML. Dạng <code>EDU{...}</code>.',
  puz: `$ dig example.test MX +short
10 mail.example.test.`,
  h: ['Gợi ý 1', 'Gợi ý 2'],
  f: 'edu{dap_an}' },
```

- `cat`: `recon`, `scan` hoặc `sys`. `lv`: 1 dễ, 2 trung bình, 3 khó. `f` viết chữ thường.
- Phần `puz` có dòng `$ lệnh` được tự tách thành terminal mô phỏng: học viên gõ đúng lệnh sẽ thấy kết quả tương ứng. Nếu không có dòng lệnh, khai báo thêm ở `SH` trong cùng tệp.
- `GUIDE` trong cùng tệp chứa phần **Mục tiêu** và **Cách làm** của từng bài.

### CTF dùng chung và nhiệm vụ lab
- Danh sách `CTF` trong `platform/server.js`. Bài có `need: 'lab'` tự xuất hiện ở cả hai khóa; `need: 'scn'` chỉ có ở Proactive Defense.
- Nhiệm vụ lab khai báo ở **hai nơi với cùng mã**: `LAB_TASKS` trong `server.js` (tên, để chấm điểm) và `LABS` trong `public/app.js` (gợi ý `h`, hàm kiểm tra `ck`).
- Lệnh mô phỏng là các hàm trong đối tượng `CMD`, còn tệp giả lập nằm trong `newTerm()`, đều ở `public/app.js`. Hàm nhận `(tham_số, đầu_vào_từ_pipe)` và trả về chuỗi.

> Việc hoàn thành nhiệm vụ lab được kiểm tra trên trình duyệt, nên học viên rành kỹ thuật có thể tự báo hoàn thành. Phần này hợp để luyện tập, không nên dùng làm điểm chính thức. Đáp án thi thử và flag CTF thì chấm trên máy chủ.

### Những con số viết sẵn cần sửa theo

| Khi đổi số lượng | Sửa ở |
|---|---|
| Câu hỏi, flashcard, CTF, nhiệm vụ lab | `platform/test/smoke.test.js` |
| Các con số ở trang chủ | `LP_PROGS` và `stats` trong `platform/public/app.js` |
| Bảng giới thiệu | `README.md`, `README.en.md`, `CHANGELOG.md` |

### Thêm phần luyện tập cho một khóa mới
Mở rộng theo khóa `ethical-hacking` là cách dễ nhất. Các nơi cần khai báo mã khóa:

| Tệp | Khai báo |
|---|---|
| `platform/server.js` | Danh sách khóa tạo sẵn ở cuối tệp; `QZ_BANKS`, `FC_COURSES`, `RM_COURSES`, `COURSE_CTF`; `coreCourse` nếu muốn có lab và Đấu trường |
| `platform/public/app.js` | `QZ`, `CTFC`, `FCC`, `hasExtra`, `LP_PROGS` |
| `platform/public/roadmap-<khóa>.js` | `ROADMAPS['<mã khóa>']`, và thêm thẻ `<script>` trong `index.html` |

## 6. Thêm một API

```js
on('POST', '/api/ghi-chu', (req, u, b) => {
  const c = courseOr404(u, b.course);                  // luôn kiểm tra quyền trước
  const text = String(b.text || '').trim().slice(0, 500);
  if (!text) fail(400, 'Hãy nhập nội dung.');
  u.notes = u.notes || {}; u.notes[c.id] = text;
  save(); return { ok: true };
});
```

Hàm xử lý nhận `(req, user, body, res, query)`. API cho giảng viên thêm `{ auth: 'admin' }` làm tham số thứ ba. Tự gửi phản hồi (tải tệp, chuyển hướng) thì trả về `undefined`.

## 7. Thêm một trang giao diện

1. Viết hàm `vTenTrang()` trả về chuỗi HTML. Cần dữ liệu từ máy chủ thì dùng `need()`:

   ```js
   function vGhiChu() {
     if (!need('notes', () => api('ghi-chu'))) return skeleton('Ghi chú');
     return `<div class="page"><h1>Ghi chú</h1><p>${esc(D.notes.text)}</p></div>`;
   }
   ```
2. Đăng ký trong `VIEWS` và thêm mục vào menu ở `navFor()`.
3. Nút bấm dùng `data-act="tenHanhDong"` và viết hàm cùng tên trong `ACT`. Biểu mẫu dùng `data-form`.
4. Dữ liệu tải về được giữ trong `D`. Sau khi thay đổi, `delete D.khóa` rồi gọi `render()` để tải lại.

**Luôn bọc `esc()`** quanh mọi chữ do người dùng nhập. Chính sách CSP chặn `onclick=""` và script viết thẳng trong HTML, nên không dùng các cách đó.

## 8. Đấu trường hoạt động thế nào

**Đăng nhập một lần.** `platform` tạo một mã có chữ ký HMAC-SHA256 bằng `SSO_SECRET`, hết hạn sau 60 giây và chỉ dùng được một lần, rồi chuyển trình duyệt tới `/sso?t=...`. `challenge` kiểm tra chữ ký và đặt cookie phiên `hm_sid`. Nút **Đồng bộ học viên** gọi `/api/challenge/roster` giữa hai máy chủ, xác thực cũng bằng `SSO_SECRET`.

**Nhịp trận đấu.** Cứ 2 giây, máy chủ gọi `tournament.tick()`, hàm này gọi `tick()` của kịch bản ở từng trận, cộng điểm, gửi trạng thái qua Socket.IO và lưu xuống PostgreSQL. Mỗi lúc chỉ có một phiên đấu đang mở.

**Lệnh của người chơi** đi theo thứ tự: `help`/`clear`, lệnh ẩn, kiểm tra bằng chứng báo cáo, lệnh chỉ đọc (chạy được cả khi đang bị phạt), rồi lệnh hành động.

| Quy tắc điểm | Giá trị |
|---|---|
| Chọn sai | Lần thứ n trong vòng trừ 5·n điểm, tối đa 20; đội bị khóa lệnh hành động |
| Thời gian khóa | Dễ 20 giây, Vừa 45, Khó 90; mỗi lần sai tăng thêm 50%, tối đa gấp 3 |
| Hoàn thành nhiệm vụ vòng | +30; đội nhanh nhất thêm 15 (First Blood) |
| Bài cá nhân | Dễ 10, Vừa 20, Khó 40 |

## 9. Thêm kịch bản Đấu trường

1. Tạo `cyber-range/src/scenarios/<mã>.js`. Cách nhanh nhất là đọc `bruteforce.js` rồi làm theo. Module phải xuất đủ:

   | Tên | Vai trò |
   |---|---|
   | `id`, `title`, `summary`, `topic` | Thông tin hiển thị |
   | `fresh({ level })` | Tạo trạng thái ban đầu. Phải là JSON thuần, có `elapsed` và `awarded: {}` |
   | `tick(s)` | Một nhịp 2 giây, trả về `{ awards, alerts }` |
   | `run(s, vai, lệnh)` | Xử lý lệnh, trả về `{ msg, awards, alerts }`; lệnh sai thì `throw new Error('...')` |
   | `view(s, vai)` | Số liệu mỗi đội được thấy, gửi xuống sau mỗi nhịp |
   | `meta` | Nội dung màn hình theo vai: `attack` và `defense` (tiêu đề, mục tiêu, nút điều tra, gợi ý), cùng `legend` |
   | `HELP`, `OBJ` | Danh sách lệnh và mục tiêu, theo `attack` và `defense` |
   | `READ` | Các lệnh điều tra, không bị khóa khi phạt |
   | `EVIDENCE` | Bằng chứng phải kèm khi nộp báo cáo |
   | `done(s, vai)`, `nextRed(s)`, `nextBlue(s)` | Điều kiện hoàn thành và dòng gợi ý bước tiếp |

2. Đăng ký vào `LABS` và `LAB_ORDER` trong `tournament.js`.
3. Thêm lệnh ẩn vào `SECRETS` (`secrets.js`) và bài cá nhân vào `GEN` (`challenges.js`), đủ ba mức `easy`, `medium`, `hard`. Thiếu một trong hai, trận đấu sẽ lỗi.
4. Chơi thử ở cả ba mức độ, cả hai vai.

**Giới hạn bắt buộc:** kịch bản chỉ thay đổi số liệu trong trạng thái. Không gọi `child_process`, không mở kết nối mạng, không đọc ghi tệp. IP lấy từ `C.extIp()`; tên miền dùng `.example`, `.test`, `.invalid` hoặc `.lab`.

`view()` không được trả cho đội này thông tin bí mật của đội kia, vì học viên đọc được mọi dữ liệu gửi xuống trình duyệt.

## 10. Kiểm thử

```bash
cd platform && npm test
```

Kiểm thử chạy máy chủ thật trên thư mục tạm, đi qua các luồng chính của giảng viên và học viên: ghi danh, phân quyền, thi thử, flashcard, CTF, lab, SSO. Không cần Docker.

Mỗi lần đẩy mã lên, GitHub Actions chạy kiểm thử trên Node.js 20 và 22, rồi dựng cả hệ thống bằng Docker.

Đấu trường hiện chưa có kiểm thử tự động. Sau khi sửa `cyber-range/`, hãy tạo một trận ngắn (10 phút, mỗi vòng 5 phút) với hai tài khoản và chơi tới phần tổng kết.

Sửa lỗi thì viết kiểm thử tái hiện lỗi trước, rồi mới sửa.

## 11. Quy tắc an toàn khi viết mã

- Quyền truy cập luôn kiểm tra ở máy chủ. Ẩn nút trên giao diện không phải là phân quyền.
- Không gửi đáp án hay flag xuống trình duyệt trước khi học viên nộp bài.
- Mọi đầu vào phải có giới hạn độ dài và kiểu dữ liệu.
- Câu lệnh SQL dùng tham số `$1, $2`, không ghép chuỗi.
- So sánh mã bí mật bằng `crypto.timingSafeEqual`.
- Không ghi mật khẩu, mã phiên hay khóa vào nhật ký. Ngoại lệ duy nhất là mật khẩu tạm của `admin` ở lần chạy đầu.
- Không đưa dữ liệu học viên, địa chỉ máy chủ thật hay `.env` vào Git.

## 12. Phát hành

1. Cập nhật `CHANGELOG.md` và `version` trong hai tệp `package.json` theo [Semantic Versioning](https://semver.org/lang/vi/).
2. Chạy kiểm thử, rồi thử cập nhật từ bản trước trên dữ liệu có sẵn.
3. Gắn thẻ `vX.Y.Z` và tạo Release trên GitHub kèm nội dung trong `CHANGELOG.md`.

Xem thêm: [Hướng dẫn vận hành](VAN-HANH.md) · [Hướng dẫn sử dụng](HUONG-DAN-SU-DUNG.md) · [Skills cho Claude](../.claude/skills/README.md)
