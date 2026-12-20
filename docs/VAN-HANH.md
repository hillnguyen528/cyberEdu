# cyberEdu — Hướng dẫn vận hành

Dành cho **quản trị viên hệ thống**: cài lên máy chủ, mở HTTPS, sao lưu, cập nhật và xử lý sự cố. Mọi lệnh chạy trong thư mục `cyberEdu`, nơi có tệp `docker-compose.yml`.

## Mục lục
1. [Hệ thống gồm những gì](#1-hệ-thống-gồm-những-gì)
2. [Cài lên máy chủ](#2-cài-lên-máy-chủ)
3. [Biến cấu hình](#3-biến-cấu-hình)
4. [HTTPS và tên miền](#4-https-và-tên-miền)
5. [Việc hằng ngày](#5-việc-hằng-ngày)
6. [Sao lưu](#6-sao-lưu)
7. [Khôi phục](#7-khôi-phục)
8. [Cập nhật và quay lại bản cũ](#8-cập-nhật-và-quay-lại-bản-cũ)
9. [Mật khẩu và khóa](#9-mật-khẩu-và-khóa)
10. [Tài liệu và PowerPoint](#10-tài-liệu-và-powerpoint)
11. [Xử lý sự cố](#11-xử-lý-sự-cố)
12. [Danh sách kiểm tra trước khi mở lớp](#12-danh-sách-kiểm-tra-trước-khi-mở-lớp)

---

## 1. Hệ thống gồm những gì

| Dịch vụ | Vai trò | Cổng mặc định | Dữ liệu |
|---|---|---|---|
| `platform` | Nền tảng học tập | `127.0.0.1:3000` | Volume `platform-data`, gắn vào `/data` |
| `challenge` | Đấu trường (Cyber Range) | `127.0.0.1:3001` | Lưu trong `db` |
| `db` | PostgreSQL 16 của Đấu trường | Không mở ra ngoài | Volume `challenge-db` |
| `convert` *(tùy chọn)* | Chuyển PowerPoint sang PDF | Không mở ra ngoài | Không lưu |

Trong `/data` của `platform`:

| Đường dẫn | Chứa gì |
|---|---|
| `db.json` | Tài khoản, lớp, bài làm, tiến độ, thảo luận |
| `docs/` | Tài liệu đã tải lên |
| `subs/` | Tệp bài tập học viên nộp |
| `fo-img/`, `home-img/` | Ảnh trong thảo luận và trang chủ |
| `import/` | Nơi thả tài liệu để nhập hàng loạt |

Ba điều cần nhớ:

- **`platform` giữ dữ liệu trong bộ nhớ** rồi ghi xuống `db.json`. Phải dừng dịch vụ trước khi sửa tệp này bằng tay, nếu không thay đổi sẽ bị ghi đè.
- **Mỗi dịch vụ chỉ chạy một bản.** Không nhân bản `platform` hay `challenge`: hai bản sẽ ghi đè dữ liệu của nhau.
- **`platform`, `challenge` và `db` bị giới hạn 256 MB RAM mỗi dịch vụ**, `convert` 1 GB. Sửa `mem_limit` trong `docker-compose.yml` nếu cần hơn.

## 2. Cài lên máy chủ

**Cần có:** máy Linux có Docker Engine và Docker Compose v2, `git`, hai tên miền (hoặc tên miền con) đã trỏ về máy chủ.

```bash
git clone https://github.com/hillnguyen528/cyberEdu.git
cd cyberEdu
./setup.sh                      # tạo .env với khóa ngẫu nhiên
nano .env                       # sửa theo mục 3
docker compose up -d --build --wait
docker compose logs platform    # mật khẩu tạm của admin
```

Mật khẩu tạm chỉ in ra ở lần khởi động đầu tiên. Đăng nhập và đổi ngay.

`setup.sh` chạy lại nhiều lần vẫn an toàn: đã có `.env` thì giữ nguyên.

## 3. Biến cấu hình

Đặt trong `.env`. Sau khi sửa, chạy `docker compose up -d` để áp dụng (`docker compose restart` **không** nạp lại `.env`).

| Biến | Ý nghĩa | Máy chủ thật nên đặt |
|---|---|---|
| `SSO_SECRET` | Khóa ký khi chuyển từ nền tảng học tập sang Đấu trường | `setup.sh` tự sinh |
| `SESSION_SECRET` | Khóa ký phiên của Đấu trường | `setup.sh` tự sinh |
| `DB_PASSWORD` | Mật khẩu PostgreSQL | `setup.sh` tự sinh |
| `PLATFORM_URL` | Địa chỉ người dùng mở nền tảng học tập | `https://hoc.example.com` |
| `CHALLENGE_URL` | Địa chỉ người dùng mở Đấu trường | `https://dautruong.example.com` |
| `BIND` | Địa chỉ lắng nghe. `0.0.0.0` là mở cho cả mạng | Giữ `127.0.0.1` khi có reverse proxy |
| `PLATFORM_PORT`, `CHALLENGE_PORT` | Cổng trên máy chủ | `3000`, `3001` |
| `TRUST_PROXY` | Tin IP và giao thức do reverse proxy gửi tới | `1` khi chạy sau proxy, còn lại `0` |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Tài khoản giảng viên **đầu tiên**, chỉ dùng khi chưa có dữ liệu | Bỏ trống mật khẩu để tự sinh |
| `CLASS_NAME`, `CLASS_CODE`, `CLASS_COURSE` | Tạo sẵn một lớp ở lần chạy đầu | Tùy chọn |
| `CONVERT_URL` | Dịch vụ chuyển PowerPoint | `http://convert:3000` nếu dùng |

> **Cảnh báo:** đừng đặt `TRUST_PROXY=1` khi không có proxy. Người ngoài sẽ giả được địa chỉ IP để né giới hạn đăng nhập.

## 4. HTTPS và tên miền

Reverse proxy phải làm đủ bốn việc:

1. **Giữ nguyên `Host`.** Thiếu dòng này, mọi thao tác ghi bị từ chối với lỗi *"Yêu cầu bị từ chối"*.
2. **Gửi `X-Real-IP`, `X-Forwarded-For` và `X-Forwarded-Proto`**, đồng thời ghi đè giá trị do người dùng gửi lên.
3. **Cho phép WebSocket** ở tên miền của Đấu trường.
4. **Cho tải lên tới 60 MB** ở tên miền của nền tảng học tập.

Cả hai cấu hình dưới đây đã được chạy thử: đăng nhập, chuyển sang Đấu trường và WebSocket đều hoạt động.

### Caddy (đơn giản nhất, tự xin chứng chỉ)

```caddyfile
hoc.example.com {
    reverse_proxy 127.0.0.1:3000 {
        header_up X-Real-IP {remote_host}
        transport http {
            response_header_timeout 300s
        }
    }
}

dautruong.example.com {
    reverse_proxy 127.0.0.1:3001
}
```

Caddy tự gửi `Host`, `X-Forwarded-For`, `X-Forwarded-Proto` và hỗ trợ WebSocket sẵn, nhưng **không** tự gửi `X-Real-IP`. Vì vậy cần dòng `header_up`.

### nginx

```nginx
map $http_upgrade $connection_upgrade { default upgrade; '' close; }

server {
    listen 443 ssl;
    server_name hoc.example.com;
    ssl_certificate     /etc/letsencrypt/live/hoc.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/hoc.example.com/privkey.pem;
    client_max_body_size 60m;                 # tài liệu tải lên tối đa 60 MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;              # chuyển PowerPoint có thể mất vài phút
    }
}

server {
    listen 443 ssl;
    server_name dautruong.example.com;
    ssl_certificate     /etc/letsencrypt/live/dautruong.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dautruong.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;       # WebSocket
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
    }
}
```

Sau khi cấu hình proxy, đặt `PLATFORM_URL`, `CHALLENGE_URL` và `TRUST_PROXY=1` trong `.env`, rồi chạy `docker compose up -d`.

**Kiểm tra nhanh:** đăng nhập, bấm **Đấu trường (Cyber Range)** trong menu. Vào thẳng không phải đăng nhập lại, và đồng hồ trận chạy đều, là đã đúng.

Nếu có Cloudflare hoặc proxy khác đứng trước, cần cấu hình proxy của bạn lấy IP thật từ lớp đó. Nếu không, mọi học viên sẽ bị tính chung một IP khi giới hạn đăng nhập.

## 5. Việc hằng ngày

| Việc | Lệnh |
|---|---|
| Xem trạng thái | `docker compose ps` |
| Xem nhật ký | `docker compose logs -f --tail 100 platform` (hoặc `challenge`, `db`) |
| Khởi động lại một dịch vụ | `docker compose restart platform` |
| Áp dụng `.env` mới | `docker compose up -d` |
| Tạm dừng, chạy lại | `docker compose stop`, `docker compose up -d` |
| Xem RAM, CPU | `docker stats --no-stream` |
| Xem dung lượng dữ liệu | `docker compose exec platform du -sh /data` |

Khởi động lại `challenge` giữa trận không làm mất trận: trạng thái được lưu trong PostgreSQL và tự khôi phục.

**Giới hạn dung lượng nhật ký.** Docker mặc định không giới hạn. Trên máy chủ thật, thêm vào `/etc/docker/daemon.json` rồi khởi động lại Docker và tạo lại container:

```json
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "5" } }
```

## 6. Sao lưu

```bash
mkdir -p backups && chmod 700 backups
D=$(date +%Y%m%d-%H%M%S)
docker compose exec -T platform tar -C /data -cf - . > backups/platform-$D.tar
docker compose exec -T db pg_dump -U challenge --clean --if-exists challenge > backups/challenge-$D.sql
cp .env backups/env-$D && chmod 600 backups/env-$D
```

Không cần dừng hệ thống khi sao lưu. `tar` và `pg_dump` chạy nối tiếp nên hai tệp lệch nhau vài giây, không ảnh hưởng gì.

- **Tệp sao lưu chứa thông tin cá nhân của học viên và khóa bí mật.** Hãy mã hóa khi chép ra nơi khác, và không đưa vào Git.
- **Bản sao lưu cũ vẫn chứa dữ liệu của tài khoản đã xóa.** Đặt thời hạn lưu và xóa các bản quá hạn. Khôi phục bản cũ sẽ làm tài khoản đã xóa xuất hiện lại, nên phải xóa lần nữa.
- Giữ ít nhất một bản ở máy khác.
- Thử khôi phục định kỳ trên một máy riêng. Bản sao lưu chưa từng khôi phục thì chưa chắc dùng được.

**Tự động mỗi đêm:** lưu các lệnh trên vào một script, thêm `cd /đường/dẫn/cyberEdu` ở đầu, rồi gọi bằng `cron`.

## 7. Khôi phục

> **Cảnh báo:** các lệnh này thay toàn bộ dữ liệu hiện có bằng bản sao lưu. Hãy sao lưu trạng thái hiện tại trước.

```bash
D=20260101-020000                # thời điểm của bản cần khôi phục
docker compose stop platform challenge
docker compose run --rm -T --no-deps platform sh -c 'rm -rf /data/* && tar -C /data -xf -' < backups/platform-$D.tar
docker compose exec -T db psql -q -U challenge -v ON_ERROR_STOP=1 challenge < backups/challenge-$D.sql
docker compose up -d --wait
```

**Chuyển sang máy chủ mới:** cài như mục 2, chép `.env` cũ sang, chạy `docker compose up -d --build --wait` một lần để tạo volume, rồi khôi phục như trên.

Đừng dùng `docker compose cp` để chép dữ liệu vào `/data`: tệp sẽ thuộc về `root` và dịch vụ không ghi được.

## 8. Cập nhật và quay lại bản cũ

```bash
# 1. Sao lưu (mục 6)
# 2. Đọc CHANGELOG.md của bản mới
git fetch --tags
git checkout v1.0.0              # phiên bản muốn dùng
docker compose up -d --build --wait
docker compose logs --tail 30 platform challenge
```

Nếu bạn đã sửa nội dung trong mã nguồn, hãy commit vào nhánh riêng trước khi cập nhật để không mất thay đổi.

**Quay lại bản cũ:** `git checkout` về phiên bản trước rồi chạy lại lệnh `up`. Nếu bản mới đã đổi cấu trúc dữ liệu, khôi phục thêm bản sao lưu ở bước 1.

**Nâng PostgreSQL lên bản lớn hơn** (ví dụ 16 lên 17) không đọc được volume cũ. Hãy sao lưu bằng `pg_dump`, tạo volume mới, rồi khôi phục.

## 9. Mật khẩu và khóa

### Học viên quên mật khẩu
Giảng viên vào **Tài khoản**, bấm **Mật khẩu** ở dòng của học viên.

### Quên mật khẩu `admin`
Lệnh này đặt mật khẩu tạm mới và đăng xuất `admin` khỏi mọi thiết bị. Dữ liệu khác giữ nguyên.

```bash
docker compose stop platform
docker compose run --rm -T --no-deps platform node -e '
const fs=require("fs"),c=require("crypto"),f="/data/db.json",d=JSON.parse(fs.readFileSync(f)),u=Object.values(d.users).find(x=>x.role==="admin");
const pw=c.randomBytes(9).toString("base64url"),salt=c.randomBytes(16).toString("hex");
u.pw={salt,hash:c.scryptSync(pw,salt,64).toString("hex")};u.mustChange=true;
for(const k in d.sessions)if(d.sessions[k].uid===u.id)delete d.sessions[k];
fs.writeFileSync(f,JSON.stringify(d));console.log(u.username,"mật khẩu tạm:",pw)'
docker compose up -d --wait platform
```

### Đổi `SSO_SECRET` và `SESSION_SECRET`
Sinh giá trị mới bằng `openssl rand -hex 32`, thay trong `.env`, rồi chạy `docker compose up -d`. Đổi `SESSION_SECRET` làm mọi người phải vào lại Đấu trường từ menu; phiên ở nền tảng học tập không bị ảnh hưởng.

### Đổi `DB_PASSWORD`
Phải đổi trong PostgreSQL trước. Chỉ sửa `.env` thì Đấu trường không kết nối được, vì PostgreSQL chỉ đọc biến này khi tạo volume lần đầu.

```bash
N=$(openssl rand -hex 32)
docker compose exec -T db psql -q -U challenge -c "ALTER USER challenge PASSWORD '$N'" challenge
sed -i "s/^DB_PASSWORD=.*/DB_PASSWORD=$N/" .env      # macOS: sed -i ''
docker compose up -d --wait
```

### Giới hạn đăng nhập

| Loại | Giới hạn trong 15 phút |
|---|---|
| Sai mật khẩu, theo tài khoản | 8 lần |
| Sai mật khẩu, theo IP | 50 lần (cả lớp thường dùng chung một IP) |
| Đăng ký sai mã lớp, theo IP | 30 lần |

Bộ đếm nằm trong bộ nhớ. Cần mở khóa gấp thì chạy `docker compose restart platform`; học viên không bị đăng xuất.

Phiên đăng nhập kéo dài 14 ngày ở nền tảng học tập và 12 giờ ở Đấu trường.

## 10. Tài liệu và PowerPoint

### Bật chuyển PowerPoint sang PDF
Đặt `CONVERT_URL=http://convert:3000` trong `.env`, rồi:

```bash
docker compose --profile convert up -d --build --wait
```

Lần đầu cần tải image LibreOffice khá lớn. Từ đó, thêm `--profile convert` vào các lệnh `up` để dịch vụ này cũng được cập nhật.

### Nhập nhiều tài liệu một lúc
Đặt tên tệp theo thứ tự muốn hiển thị (`01 Giới thiệu.pdf`, `02 ...`), rồi:

```bash
K=proactive-defense              # hoặc ethical-hacking
tar -C ./thu-muc-tai-lieu -cf - . | docker compose exec -T platform sh -c "mkdir -p /data/import/$K && tar -C /data/import/$K -xf -"
docker compose restart platform
docker compose logs --tail 50 platform
```

Nhật ký báo `Đã nhập: ...` cho từng tệp. Tệp nhập xong được xóa khỏi `import/`; tệp lỗi được giữ lại. Học viên của khóa nhận một thông báo chung. Trên macOS, thêm `COPYFILE_DISABLE=1` trước `tar` để không kéo theo tệp ẩn `._`.

## 11. Xử lý sự cố

Luôn xem nhật ký trước: `docker compose ps`, rồi `docker compose logs --tail 100 <dịch vụ>`.

| Triệu chứng | Nguyên nhân hay gặp | Cách sửa |
|---|---|---|
| `Chạy ./setup.sh trước để tạo file .env` | Chưa có `.env`, hoặc đang ở sai thư mục | Chạy `./setup.sh` trong thư mục `cyberEdu` |
| `port is already allocated` | Cổng 3000 hoặc 3001 đang có ứng dụng khác dùng | Đổi `PLATFORM_PORT`, `CHALLENGE_PORT` và hai địa chỉ URL tương ứng trong `.env` |
| Máy khác không mở được | `BIND=127.0.0.1` | Dùng reverse proxy; hoặc đặt `BIND=0.0.0.0` nếu chỉ chạy trong mạng LAN |
| Đăng nhập báo *"Yêu cầu bị từ chối"* | Proxy đổi header `Host` | Thêm `proxy_set_header Host $host;` |
| Vào Đấu trường báo lỗi đăng nhập một lần | Đồng hồ máy chủ sai, liên kết đã dùng hoặc quá 60 giây, hoặc hai dịch vụ dùng khóa khác nhau | Mở lại từ menu; kiểm tra giờ máy chủ; chạy `docker compose up -d` để cả hai nhận cùng `.env` |
| Bấm Đấu trường mở sai địa chỉ (`localhost`) | Chưa đặt `CHALLENGE_URL` | Sửa `.env`, chạy `docker compose up -d` |
| Đấu trường mở được nhưng không cập nhật | Proxy chưa cho WebSocket | Thêm các dòng `Upgrade` và `Connection` ở mục 4 |
| `challenge` khởi động lại liên tục, nhật ký có `password authentication failed` | `DB_PASSWORD` trong `.env` khác với PostgreSQL | Đặt lại mật khẩu theo mục 9 |
| Cả lớp bị báo đăng nhập sai quá nhiều lần | Sau proxy nhưng `TRUST_PROXY=0`, nên mọi người bị tính chung IP của proxy | Đặt `TRUST_PROXY=1`, gửi `X-Real-IP` |
| Tải tài liệu báo lỗi 413 | Proxy giới hạn dung lượng | nginx: `client_max_body_size 60m;` |
| PowerPoint báo chưa bật chuyển đổi | Chưa đặt `CONVERT_URL` hoặc chưa chạy `convert` | Xem mục 10 |
| `Không đọc được /data/db.json` và `platform` dừng | Tệp hỏng, thường do hết đĩa hoặc sửa tay | Kiểm tra `df -h`, rồi khôi phục theo mục 7. Không xóa tệp hỏng trước khi sao lại |
| Sửa câu hỏi hay giao diện mà không thấy đổi | Nội dung nằm trong image | `docker compose up -d --build` |

## 12. Danh sách kiểm tra trước khi mở lớp

- [ ] Đã đổi mật khẩu tạm của `admin`.
- [ ] Cả hai tên miền mở bằng HTTPS; từ menu vào được Đấu trường.
- [ ] `TRUST_PROXY=1` và `BIND=127.0.0.1`; từ ngoài không mở thẳng được cổng 3000, 3001.
- [ ] `.env` chỉ chủ sở hữu đọc được (`chmod 600 .env`).
- [ ] Đã có lịch sao lưu và đã thử khôi phục một lần.
- [ ] Nếu chấm điểm chính thức: đã thay câu hỏi và flag, vì bộ có sẵn là công khai ([cách thay](PHAT-TRIEN.md#5-thêm-và-sửa-nội-dung)).
- [ ] Đã thử bằng một tài khoản học viên thật, từ đăng ký tới nộp bài.

Xem thêm: [Chính sách bảo mật](../SECURITY.md) · [Hướng dẫn sử dụng](HUONG-DAN-SU-DUNG.md) · [Hướng dẫn phát triển](PHAT-TRIEN.md)
