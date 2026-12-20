// Bài cá nhân sinh NGẪU NHIÊN (góc nhìn phòng thủ: đọc log, cấu hình, tính toán).
// Mỗi mẫu đề là một hàm sinh: mỗi lần gọi ra số liệu, IP, tên miền, tài khoản khác nhau → không học thuộc đáp án được.
// Đội mở khóa bài lab nào thì được "nhồi" đề của bài đó liên tục: giải xong đề nào, đề mới thay vào ngay.
'use strict';
const TIER = { easy: { name: 'DỄ', pts: 10 }, medium: { name: 'VỪA', pts: 20 }, hard: { name: 'KHÓ', pts: 40 } };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pad = n => String(n).padStart(2, '0');
const hms = sec => `${pad(Math.floor(sec / 3600) % 24)}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`;
// Chỉ dùng dải IP và tên miền dành riêng cho tài liệu/thử nghiệm (RFC 5737, 2544, 2606), không trỏ tới hệ thống thật.
const PUB = ['198.18.231', '198.18.247', '198.18.7', '198.18.22', '198.18.41', '198.18.64', '198.18.90', '198.18.118', '198.18.165', '198.18.203'];
const pubIp = () => `${pick(PUB)}.${ri(2, 250)}`;
const vnIp = () => `${pick(['198.19'])}.${ri(1, 254)}.${ri(2, 250)}`;
const office = () => `10.10.20.${ri(10, 90)}`;
const USERS = ['ketoan', 'nhansu', 'baotri', 'le.tran', 'kinhdoanh', 'thu.ngan', 'kho.hang', 'it.support', 'giamdoc', 'marketing', 'phaply', 'deploy'];
const BAD_TLD = ['example', 'test', 'invalid'];
const uniq = (n, f) => { const s = new Set(); while (s.size < n) s.add(f()); return [...s]; };
const fmtN = n => n.toLocaleString('vi-VN');

// Mỗi mẫu trả về { title, body, q, answers, fmt }
const GEN = {
  dos: {
    easy: [
      () => { // nhận diện kiểu tấn công từ dấu hiệu gói tin
        const t = pick(['syn', 'udp', 'http', 'slowloris']), v = '10.10.10.20', ips = uniq(4, pubIp);
        const body = {
          syn: ips.map((x, i) => `09:14:0${i}.1${i} IP ${x}.${ri(1024, 65000)} > ${v}.443: Flags [S], seq ${ri(1, 99999)}, win 512`).join('\n') + `\n09:14:04.900 IP ${v}.443 > ${ips[0]}: Flags [S.] ...\n(không có gói [.] ACK nào từ các nguồn trên quay lại)`,
          udp: ips.map((x, i) => `09:14:0${i}.2${i} IP ${x}.${ri(1024, 65000)} > ${v}.${ri(1, 65000)}: UDP, length ${ri(1380, 1472)}`).join('\n') + '\n(cổng đích thay đổi liên tục, máy chủ không chạy dịch vụ UDP nào)',
          http: ips.map((x, i) => `${x} - - [09:14:0${i}] "GET /search?q=${Math.random().toString(36).slice(2, 7)} HTTP/1.1" ${i > 2 ? 503 : 200} "LoadBot/${ri(1, 4)}.${ri(0, 9)}"`).join('\n') + `\n(~${fmtN(ri(3000, 9000))} request/giây, TCP bắt tay đầy đủ)`,
          slowloris: `nginx: ${fmtN(ri(800, 1000))} kết nối ESTABLISHED, ${ri(0, 4)} request hoàn tất/giây\n` + ips.map(x => `${x}: kết nối mở ${ri(180, 600)} giây, gửi 1 dòng header mỗi ${ri(10, 30)} giây`).join('\n') + '\n[error] client timed out sending request headers'
        }[t];
        return { title: 'Nhận diện kiểu DoS', body, q: 'Đây là kiểu tấn công nào? (http | syn | udp | slowloris)', answers: [t, t === 'syn' ? 'syn flood' : t === 'udp' ? 'udp flood' : t === 'http' ? 'http flood' : t], fmt: 'một từ' };
      },
      () => { // đếm request của một IP
        const ips = uniq(4, pubIp), target = ips[0], n = ri(4, 9), rows = [];
        for (let i = 0; i < n; i++) rows.push(target);
        for (let i = 0; i < ri(6, 10); i++) rows.push(pick(ips.slice(1)));
        const lines = shuffle(rows).map((x, i) => `${x} - - [09:20:${pad(i)}] "GET ${pick(['/', '/search?q=' + ri(100, 999), '/san-pham', '/gio-hang'])} HTTP/1.1" 200`);
        return { title: 'Đếm request', body: '/var/log/nginx/access.log (trích)\n' + lines.join('\n'), q: `IP ${target} gửi bao nhiêu request trong đoạn log?`, answers: [String(n)], fmt: 'số' };
      }
    ],
    medium: [
      () => { // IP dội nhiều nhất
        const ips = uniq(5, pubIp), counts = shuffle([ri(9, 12), ri(5, 7), ri(3, 4), 2, 1]), rows = [];
        ips.forEach((x, i) => { for (let k = 0; k < counts[i]; k++) rows.push(x); });
        const top = ips[counts.indexOf(Math.max(...counts))];
        const lines = shuffle(rows).map((x, i) => `${x} - - [09:2${Math.floor(i / 10)}:${pad(i % 60)}] "GET /search?q=${Math.random().toString(36).slice(2, 6)} HTTP/1.1" ${pick([200, 200, 503])}`);
        return { title: 'Ai đang dội request?', body: lines.join('\n'), q: 'IP nào gửi nhiều request nhất? (đây là IP cần chặn đầu tiên)', answers: [top], fmt: 'địa chỉ IPv4' };
      },
      () => { // cấu hình giảm thiểu khớp kiểu tấn công nào
        const k = pick([['net.ipv4.tcp_syncookies = 1\nnet.ipv4.tcp_max_syn_backlog = 8192', 'syn'], ['limit_req_zone $binary_remote_addr zone=one:10m rate=20r/s;\nlimit_req zone=one burst=40;', 'http'], ['client_header_timeout 10s;\nclient_body_timeout 10s;\nkeepalive_timeout 15s;', 'slowloris'], ['ACL nhà mạng (upstream):\n deny udp any host 10.10.10.20\n permit tcp any host 10.10.10.20 eq 443', 'udp']]);
        return { title: 'Cấu hình này chống gì?', body: k[0], q: 'Cấu hình trên chủ yếu giảm thiểu kiểu DoS nào? (http | syn | udp | slowloris)', answers: [k[1]], fmt: 'một từ' };
      },
      () => { // tính băng thông
        const pps = pick([40000, 50000, 60000, 80000, 100000]), size = pick([1000, 1250, 1500]), mbps = pps * size * 8 / 1e6;
        return { title: 'Đường truyền có chịu nổi?', body: `Netflow: ${fmtN(pps)} gói/giây UDP, kích thước trung bình ${fmtN(size)} byte.\nĐường truyền của WEB-SERVER-01: 1 Gbps.`, q: 'Lưu lượng tấn công là bao nhiêu Mbps? (1 byte = 8 bit, 1 Mbps = 1.000.000 bit/s)', answers: [String(mbps), mbps + ' mbps', mbps + 'mbps'], fmt: 'số' };
      }
    ],
    hard: [
      () => { // hệ số khuếch đại
        const q = pick([40, 50, 60, 64]), f = pick([30, 40, 50, 54, 70]), r = q * f, proto = pick([['DNS', 53, 'ANY edu.lab'], ['NTP', 123, 'monlist'], ['Memcached', 11211, 'stats']]);
        return { title: 'Hệ số khuếch đại', body: `Netflow 1 phút (lưu lượng VÀO WEB-SERVER-01)\nproto src_port  avg_size  nguồn\nUDP   ${proto[1]}${' '.repeat(8 - String(proto[1]).length)}${fmtN(r)} B   ${fmtN(ri(800, 2000))} máy chủ ${proto[0]} mở khác nhau\nGhi chú: các máy chủ ${proto[0]} nhận truy vấn "${proto[2]}" kích thước ${q} byte, IP nguồn bị giả thành 10.10.10.20.`, q: 'Hệ số khuếch đại (kích thước phản hồi / kích thước truy vấn) là bao nhiêu?', answers: [String(f), f + 'x'], fmt: 'số' };
      },
      () => { // dải /24 đóng góp nhiều nhất
        const nets = uniq(4, () => pick(PUB)), rows = [], sum = {};
        for (const n of nets) for (let i = 0; i < ri(2, 4); i++) { const c = ri(100, 900); rows.push([`${n}.${ri(2, 250)}`, c]); sum[n] = (sum[n] || 0) + c; }
        const best = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0];
        return { title: 'Chặn theo dải', body: 'Top nguồn (kết nối/phút):\n' + shuffle(rows).map(([ip, c]) => `  ${ip.padEnd(16)} ${c}`).join('\n'), q: 'Chặn một dải /24 duy nhất: dải nào cắt được nhiều kết nối nhất? (dạng a.b.c.0/24)', answers: [best + '.0/24'], fmt: 'a.b.c.0/24' };
      }
    ]
  },
  bruteforce: {
    easy: [
      () => { // tài khoản bị dò trúng
        const atk = pubIp(), victim = pick(USERS), other = pick(USERS.filter(u => u !== victim)), off = office(), L = [];
        let t = ri(30000, 40000);
        for (let i = 0; i < ri(3, 6); i++) L.push(`${hms(t++)} sshd: Failed password for ${pick([victim, 'root', 'invalid user oracle', 'invalid user test'])} from ${atk} port ${ri(40000, 60000)} ssh2`);
        L.push(`${hms(t++)} sshd: Failed password for ${other} from ${off} port ${ri(50000, 60000)} ssh2`);
        L.push(`${hms(t++)} sshd: Accepted password for ${victim} from ${atk} port ${ri(40000, 60000)} ssh2`);
        L.push(`${hms(t + 3)} sshd: Accepted password for ${other} from ${off} port ${ri(50000, 60000)} ssh2`);
        return { title: 'Tài khoản thất thủ', body: '/var/log/auth.log (trích)\n' + L.join('\n'), q: 'Tài khoản nào nhiều khả năng đã bị kẻ tấn công dò trúng mật khẩu?', answers: [victim], fmt: 'tên tài khoản' };
      },
      () => { // đếm lần thất bại của một IP
        const a = pubIp(), b = pubIp(), n = ri(4, 9), rows = [];
        for (let i = 0; i < n; i++) rows.push(a); for (let i = 0; i < ri(3, 6); i++) rows.push(pick([b, office()]));
        const L = shuffle(rows).map((x, i) => `Dec  2 09:31:${pad(i)} srv sshd: Failed password for ${pick(USERS)} from ${x} port ${ri(40000, 60000)} ssh2`);
        return { title: 'Đếm lần dò', body: L.join('\n'), q: `IP ${a} đăng nhập thất bại bao nhiêu lần?`, answers: [String(n)], fmt: 'số' };
      }
    ],
    medium: [
      () => { // đọc fail2ban
        const mr = ri(3, 8), ft = pick([5, 10, 15, 30]), bt = pick([30, 60, 120, 1440]), ask = pick(['maxretry', 'bantime']);
        return { title: 'Đọc cấu hình fail2ban', body: `/etc/fail2ban/jail.local\n[sshd]\nenabled  = true\nmaxretry = ${mr}\nfindtime = ${ft}m\nbantime  = ${bt}m`, q: ask === 'maxretry' ? `Một IP sai mật khẩu bao nhiêu lần trong ${ft} phút thì bị chặn?` : 'IP bị chặn trong bao nhiêu phút?', answers: [String(ask === 'maxretry' ? mr : bt)], fmt: 'số' };
      },
      () => { // IP nào vượt ngưỡng
        const mr = ri(4, 6), ips = uniq(4, pubIp), cnt = shuffle([mr + ri(1, 4), mr - 1, mr - 2, 1]), rows = [];
        ips.forEach((x, i) => { for (let k = 0; k < cnt[i]; k++) rows.push(x); });
        const bad = ips[cnt.indexOf(Math.max(...cnt))];
        return { title: 'Ai sẽ bị fail2ban chặn?', body: `fail2ban: maxretry = ${mr}, findtime = 10m\nLog thất bại trong 10 phút qua:\n` + shuffle(rows).map((x, i) => `  09:${pad(30 + Math.floor(i / 3))} Failed password for ${pick(USERS)} from ${x}`).join('\n'), q: 'IP nào vượt ngưỡng và sẽ bị chặn?', answers: [bad], fmt: 'địa chỉ IPv4' };
      },
      () => { // dòng sshd_config theo yêu cầu
        const k = pick([['Cấm đăng nhập SSH trực tiếp bằng root.', 'permitrootlogin no'], ['Chỉ cho phép đăng nhập bằng khóa, tắt đăng nhập bằng mật khẩu.', 'passwordauthentication no'], [`Mỗi kết nối chỉ được thử tối đa ${ri(2, 4)} lần xác thực.`, null], [`Chuyển SSH sang cổng ${pick([2222, 2022, 22022, 8022])}.`, null]]);
        let ans = k[1]; if (!ans) ans = k[0].startsWith('Mỗi') ? 'maxauthtries ' + k[0].match(/\d+/)[0] : 'port ' + k[0].match(/\d+/)[0];
        return { title: 'Làm cứng sshd', body: 'Yêu cầu: ' + k[0], q: 'Viết đúng dòng cấu hình /etc/ssh/sshd_config (Từ_khóa giá_trị).', answers: [ans], fmt: 'Từ_khóa giá_trị' };
      }
    ],
    hard: [
      () => { // dò chậm lọt dưới ngưỡng
        const mr = ri(4, 6), per = mr - 1, every = pick([10, 12, 15, 20]), hours = ri(2, 5), total = per * (60 / every) * hours;
        return { title: 'Lọt dưới ngưỡng', body: `fail2ban: maxretry = ${mr}, findtime = ${every}m.\nMột IP gửi đúng ${per} lần sai mật khẩu, đều đặn mỗi ${every} phút, liên tục ${hours} giờ — không lần nào bị chặn.`, q: `Trong ${hours} giờ đó IP này đã thử tổng cộng bao nhiêu lần?`, answers: [String(total)], fmt: 'số' };
      },
      () => { // thời điểm bị xâm nhập
        const atk = pubIp(), victim = pick(USERS), L = []; let t = ri(28000, 36000), hit = 0;
        for (let i = 0; i < ri(8, 12); i++) { const ok = i > 5 && !hit && Math.random() < 0.4; if (ok) hit = t; L.push(`${hms(t)} sshd: ${ok ? 'Accepted' : 'Failed'} password for ${victim} from ${atk} port ${ri(40000, 60000)} ssh2`); if (Math.random() < 0.4) L.push(`${hms(t + 1)} sshd: Accepted publickey for deploy from ${office()} port ${ri(50000, 60000)} ssh2`); t += ri(3, 40); }
        if (!hit) { hit = t; L.push(`${hms(t)} sshd: Accepted password for ${victim} from ${atk} port ${ri(40000, 60000)} ssh2`); }
        return { title: 'Mốc xâm nhập', body: L.join('\n'), q: 'Kẻ tấn công đăng nhập thành công lúc mấy giờ? (HH:MM:SS)', answers: [hms(hit)], fmt: 'HH:MM:SS' };
      }
    ]
  },
  phishing: {
    easy: [
      () => { // tên miền giả
        const d = pick(['edu-1ab.example', 'edu-lab.' + pick(BAD_TLD), 'eduu.lab-mail.' + pick(BAD_TLD), 'edu.1ab-secure.' + pick(BAD_TLD), '3du-lab.' + pick(BAD_TLD), 'edulab-support.' + pick(BAD_TLD)]), who = pick(['Phòng Kế toán', 'CNTT EDU', 'Ban Giám đốc', 'Nhân sự']);
        return { title: 'Tên miền nhái', body: `From: "${who}" <${pick(['ketoan', 'it', 'hr', 'noreply'])}@${d}>\nSubject: [GẤP] ${pick(['Xác nhận hóa đơn', 'Cập nhật mật khẩu', 'Bảng lương tháng 12', 'Hộp thư sắp đầy'])}\nAuthentication-Results: mail-gw.edu.lab; spf=fail smtp.mailfrom=${d}; dkim=none; dmarc=fail`, q: 'Tên miền người gửi giả mạo là gì? (tên miền thật của công ty: edu.lab)', answers: [d], fmt: 'tên miền' };
      },
      () => { // reply-to
        const d = pick(['mailbox.example', 'inbox-secure.' + pick(BAD_TLD), 'fastmail-' + ri(10, 99) + '.' + pick(BAD_TLD)]), u = pick(USERS);
        return { title: 'Thư trả lời đi đâu?', body: `From: "Giám đốc" <giamdoc@edu.lab>\nReply-To: ${u}.edu@${d}\nSubject: Chuyển khoản gấp\nAuthentication-Results: spf=softfail; dkim=none`, q: 'Nếu nạn nhân bấm "Trả lời", thư sẽ tới tên miền nào?', answers: [d], fmt: 'tên miền' };
      }
    ],
    medium: [
      () => { // lần ngược Received
        const origin = pubIp(), relay = `192.0.2.${ri(2, 250)}`, mid = pick(['relay.mailbox.example', 'smtp-out.bulk-send.example', 'mx.cheap-host.' + pick(BAD_TLD)]);
        return { title: 'Lần ngược đường đi', body: `Received: from mail-gw.edu.lab (10.10.10.5) by mbox.edu.lab; 09:40:12\nReceived: from ${mid} (${relay}) by mail-gw.edu.lab; 09:40:11\nReceived: from [${origin}] (helo=${pick(['pc-home', 'desktop-7781', 'kali'])}) by ${mid}; 09:40:09`, q: 'IP gốc đã gửi bức thư là gì?', answers: [origin], fmt: 'địa chỉ IPv4' };
      },
      () => { // chính sách DMARC
        const k = pick([['TỪ CHỐI hẳn thư mạo danh không qua SPF/DKIM', 'reject'], ['đưa thư mạo danh vào thư mục Spam/cách ly', 'quarantine'], ['chỉ thu thập báo cáo, chưa chặn gì (giai đoạn giám sát)', 'none']]);
        return { title: 'Chính sách DMARC', body: `Yêu cầu: máy chủ bên nhận ${k[0]} khi thư mang tên miền edu.lab.`, q: 'Thẻ p= trong bản ghi DMARC đặt giá trị gì?', answers: [k[1], 'p=' + k[1]], fmt: 'một từ' };
      },
      () => { // đếm người bấm link
        const d = pick(['edu-verify.example', 'login-edu.example', 'secure-edu.' + pick(BAD_TLD)]), users = shuffle(USERS).slice(0, ri(3, 6)), rows = [];
        users.forEach(u => { for (let i = 0; i < ri(1, 3); i++) rows.push(`${u.padEnd(11)} GET https://${d}/login`); });
        for (let i = 0; i < ri(3, 5); i++) rows.push(`${pick(USERS).padEnd(11)} GET https://${pick(['news.example', 'portal.edu.lab', 'docs.edu.lab'])}/`);
        return { title: 'Ai đã bấm link?', body: 'Proxy log (rút gọn):\n' + shuffle(rows).join('\n'), q: `Có bao nhiêu NGƯỜI DÙNG KHÁC NHAU đã truy cập ${d}?`, answers: [String(users.length)], fmt: 'số' };
      }
    ],
    hard: [
      () => { // registrable domain
        const reg = pick(['secure-verify', 'account-check', 'auth-portal', 'sso-login', 'mail-sync']) + '.' + pick(BAD_TLD), sub = pick(['login.edu.lab', 'edu.lab.sso', 'portal-edu.lab', 'mail.edu.lab.id']);
        return { title: 'Tên miền thật sự', body: `Link trong thư: https://${sub}.${reg}/auth?session=${Math.random().toString(16).slice(2, 8)}\nNgười dùng thấy chữ "edu.lab" nên tin là trang nội bộ.`, q: 'Tên miền ĐĂNG KÝ thật (registrable domain) mà link trỏ tới là gì?', answers: [reg], fmt: 'tên miền' };
      },
      () => { // di chuyển bất khả thi
        const users = shuffle(USERS).slice(0, 4), bad = users[0], rows = [];
        rows.push(`${bad.padEnd(10)} 08:${pad(ri(0, 20))}  Hà Nội (văn phòng)`, `${bad.padEnd(10)} 08:${pad(ri(30, 50))}  ${pick(['Frankfurt, DE', 'São Paulo, BR', 'Lagos, NG', 'Moscow, RU'])}  thiết bị mới`);
        for (const u of users.slice(1)) { const c = pick(['Hà Nội', 'TP.HCM', 'Đà Nẵng']); rows.push(`${u.padEnd(10)} 08:${pad(ri(0, 20))}  ${c} (văn phòng)`, `${u.padEnd(10)} ${pad(ri(11, 17))}:${pad(ri(0, 59))}  ${c} (4G, thiết bị đã đăng ký)`); }
        return { title: 'Di chuyển bất khả thi', body: 'Nhật ký đăng nhập hộp thư:\n' + shuffle(rows).join('\n'), q: 'Tài khoản nào nhiều khả năng đã bị chiếm?', answers: [bad], fmt: 'tên tài khoản' };
      }
    ]
  },
  ransomware: {
    easy: [
      () => { // đuôi tệp
        const ext = pick(['edulock', 'locked', 'crypt', 'enc7', 'vault', 'kraken', 'payme']), p = pick(['svch0st.exe', 'winupd.exe', 'rundl132.exe']);
        return { title: 'Đuôi tệp lạ', body: `EDR — FILESRV-01 \\\\KeToan\\\n09:52:10 ${p} WRITE  BaoCao_Q4.xlsx.${ext}\n09:52:10 ${p} DELETE BaoCao_Q4.xlsx\n09:52:11 ${p} WRITE  HopDong_${ri(2020, 2026)}.docx.${ext}\n09:52:11 ${p} WRITE  ${pick(['README_KHOIPHUC.txt', 'HOW_TO_DECRYPT.html', 'DOC_TOI.txt'])}`, q: 'Đuôi mở rộng mã độc gắn vào tệp bị mã hóa là gì? (không cần dấu chấm)', answers: [ext, '.' + ext], fmt: 'một từ' };
      },
      () => { // tiến trình độc
        const p = pick(['svch0st.exe', 'winupd.exe', 'rundl132.exe', 'expl0rer.exe', 'lsasss.exe']);
        return { title: 'Tiến trình nào?', body: `EDR — WS-${ri(1, 40)}\n${shuffle([`09:50:01 chrome.exe       READ   C:\\Users\\a\\Downloads\\menu.pdf`, `09:50:02 ${p.padEnd(16)} WRITE  C:\\Share\\data_${ri(1, 9)}.xlsx.lock`, `09:50:02 ${p.padEnd(16)} DELETE C:\\Share\\data_${ri(1, 9)}.xlsx`, `09:50:03 OUTLOOK.EXE      READ   inbox.ost`, `09:50:03 ${p.padEnd(16)} WRITE  C:\\Share\\README.txt`]).join('\n')}`, q: 'Tên tiến trình đang mã hóa dữ liệu là gì?', answers: [p], fmt: 'tên tệp .exe' };
      }
    ],
    medium: [
      () => { // tìm beacon
        const c2 = pick(['cdn-update-' + ri(10, 99) + '.example', 'telemetry-sync-' + ri(1, 9) + '.example', 'win-update-cache.' + pick(BAD_TLD), 'ntp-pool-sync.' + pick(BAD_TLD)]), per = pick([30, 60, 90, 120]), size = ri(200, 400), rows = [];
        let t = 32400; for (let i = 0; i < 4; i++) { rows.push(`${hms(t)} POST https://${c2}/b  (${size} byte)`); t += per; }
        rows.push(`${hms(32400 + ri(5, 50))} GET https://update.edu-assets.example/check  (1 lần/giờ)`, `${hms(32400 + ri(60, 200))} GET https://news.example/`, `${hms(32400 + ri(10, 200))} POST https://api.vendor-crm.example/sync  (khi mở CRM, ${ri(2, 40)} KB)`);
        rows.sort();
        return { title: 'Tìm beacon', body: `Proxy log — WS-${ri(1, 40)}\n` + rows.join('\n'), q: 'Tên miền nào là kênh điều khiển (C2)?', answers: [c2], fmt: 'tên miền' };
      },
      () => { // chu kỳ beacon
        const per = pick([45, 60, 75, 90, 120, 300]), c2 = 'sync-' + ri(10, 99) + '.' + pick(BAD_TLD); let t = ri(30000, 33000); const rows = [];
        for (let i = 0; i < 5; i++) { rows.push(`${hms(t)} ${c2}  ${ri(280, 300)} B`); t += per; }
        return { title: 'Nhịp beacon', body: 'DNS/Proxy — kết nối ra ngoài của máy nhiễm:\n' + rows.join('\n'), q: 'Chu kỳ beacon là bao nhiêu giây?', answers: [String(per)], fmt: 'số' };
      },
      () => { // patient zero
        const hosts = uniq(5, () => 'WS-' + pad(ri(1, 60))), times = shuffle([0, 1, 2, 3, 4].map(i => 33000 + i * ri(40, 200)));
        const first = hosts[times.indexOf(Math.min(...times))];
        return { title: 'Máy nhiễm đầu tiên', body: 'EDR — lần đầu thấy tiến trình độc (giờ máy chủ):\n' + hosts.map((h, i) => `  ${h}  ${hms(times[i])}`).join('\n'), q: 'Máy nào là "patient zero" (nhiễm đầu tiên) cần điều tra nguồn lây?', answers: [first.toLowerCase(), first], fmt: 'tên máy' };
      }
    ],
    hard: [
      () => { // số bản sao lưu cần dùng
        const days = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'], d = ri(1, 5), kind = pick(['incremental', 'differential']);
        const ans = kind === 'incremental' ? 1 + d : 2;
        return { title: 'Khôi phục đến điểm gần nhất', body: `Lịch sao lưu FILESRV-01:\n  - Full: Chủ nhật 23:00\n  - ${kind === 'incremental' ? 'Incremental' : 'Differential'}: mỗi tối Thứ Hai đến Thứ Bảy, 23:00\nRansomware mã hóa máy chủ lúc 14:00 ${days[d]}. Mọi bản sao lưu còn nguyên (lưu offline).`, q: 'Cần dùng tổng cộng bao nhiêu bản sao lưu để khôi phục về thời điểm gần nhất?', answers: [String(ans)], fmt: 'số' };
      },
      () => { // thời gian mã hóa hết
        const size = pick([600, 800, 1200, 1500, 2400]), rate = pick([10, 20, 30, 40, 60]), done = pick([0, 10, 20, 25]) / 100 * size;
        const left = (size - done) / rate;
        if (left !== Math.round(left)) return GEN.ransomware.hard[0]();
        return { title: 'Còn bao nhiêu thời gian?', body: `FILESRV-01 có ${fmtN(size)} GB dữ liệu. Đã bị mã hóa ${fmtN(done)} GB.\nTốc độ mã hóa đo được: ${rate} GB/phút và không đổi.`, q: 'Nếu không cách ly, sau bao nhiêu phút nữa toàn bộ dữ liệu bị mã hóa?', answers: [String(left)], fmt: 'số' };
      }
    ]
  }
};


// ---------- Bổ sung thêm nhiều dạng đề ----------
const more = {
  dos: {
    easy: [
      () => { // đếm lỗi 503
        const n = ri(3, 8), rows = [];
        for (let i = 0; i < n; i++) rows.push(503); for (let i = 0; i < ri(5, 9); i++) rows.push(pick([200, 200, 304, 404]));
        return { title: 'Dịch vụ quá tải', body: shuffle(rows).map((c, i) => `${pick([pubIp(), vnIp()])} - - [10:05:${pad(i)}] "GET ${pick(['/', '/san-pham', '/search?q=x', '/api/cart'])} HTTP/1.1" ${c}`).join('\n'), q: 'Có bao nhiêu request bị trả lỗi 503 (Service Unavailable)?', answers: [String(n)], fmt: 'số' };
      },
      () => { // User-Agent công cụ flood
        const tool = pick(['LoadBot', 'StressKit', 'FloodHTTP', 'PyFlood', 'HammerX']), rows = [];
        for (let i = 0; i < ri(5, 7); i++) rows.push(`${pubIp()} "GET /search?q=${ri(100, 999)}" "${tool}/${ri(1, 3)}.${ri(0, 9)}"`);
        rows.push(`66.249.66.${ri(10, 90)} "GET /sitemap.xml" "Googlebot/2.1"`, `${vnIp()} "GET /san-pham" "Mozilla/5.0 (iPhone) Safari/604"`, `${vnIp()} "GET /" "Mozilla/5.0 (Windows NT 10.0) Chrome/131"`);
        return { title: 'Công cụ nào đang dội?', body: 'access.log (IP · request · User-Agent)\n' + shuffle(rows).join('\n'), q: 'Tên công cụ (User-Agent, không kèm phiên bản) đang tạo lưu lượng tấn công là gì?', answers: [tool.toLowerCase()], fmt: 'một từ' };
      }
    ],
    medium: [
      () => { // rate limit bị từ chối
        const rate = pick([5, 10, 20]), burst = pick([0, 5, 10]), sec = pick([5, 10]), sent = rate * sec + burst + ri(10, 80);
        return { title: 'Rate limit chặn bao nhiêu?', body: `nginx: limit_req_zone ... rate=${rate}r/s;  limit_req zone=one burst=${burst} nodelay;\nMột IP gửi đều ${fmtN(sent)} request trong ${sec} giây.`, q: `Có khoảng bao nhiêu request của IP này bị từ chối (503)? (cho phép = rate × ${sec} + burst)`, answers: [String(sent - rate * sec - burst)], fmt: 'số' };
      },
      () => { // thời gian lấp đầy bảng half-open
        const backlog = pick([1024, 2048, 4096, 8192]), rate = pick([128, 256, 512, 1024]), t = backlog / rate;
        return { title: 'Bảng half-open đầy sau bao lâu?', body: `net.ipv4.tcp_max_syn_backlog = ${backlog}\nSYN giả đến với tốc độ ${rate} gói/giây, không gói nào hoàn tất bắt tay.\nMỗi mục half-open giữ 60 giây.`, q: 'Sau bao nhiêu giây bảng half-open bị lấp đầy?', answers: [String(t)], fmt: 'số' };
      }
    ],
    hard: [
      () => { // geo-block
        const vn = pick([20, 25, 30, 35, 40]), rest = 100 - vn, a = ri(10, rest - 20), b = ri(5, rest - a - 5), c = rest - a - b;
        return { title: 'Chặn theo quốc gia', body: `Shop chỉ bán trong nước. Phân bố request trong đợt tấn công:\n  VN  ${vn}%\n  ${pick(['US', 'BR', 'IN'])}  ${a}%\n  ${pick(['RU', 'CN', 'ID'])}  ${b}%\n  ${pick(['DE', 'NL', 'TR'])}  ${c}%`, q: 'Nếu chỉ cho phép VN, bao nhiêu % lưu lượng bị loại bỏ?', answers: [String(rest), rest + '%'], fmt: 'số' };
      }
    ]
  },
  bruteforce: {
    easy: [
      () => { // đăng nhập thành công từ ngoài văn phòng
        const bad = pubIp(), u = pick(USERS), rows = [`Accepted password for ${u} from ${bad}`];
        for (let i = 0; i < ri(3, 5); i++) rows.push(`Accepted ${pick(['password', 'publickey'])} for ${pick(USERS)} from ${office()}`);
        return { title: 'Ai vào từ bên ngoài?', body: 'Dải văn phòng: 10.10.20.0/24. Không cho phép đăng nhập từ ngoài.\n' + shuffle(rows).map((r, i) => `09:${pad(10 + i)} sshd: ${r}`).join('\n'), q: 'IP nào đăng nhập thành công từ NGOÀI dải văn phòng?', answers: [bad], fmt: 'địa chỉ IPv4' };
      },
      () => { // đếm tài khoản không tồn tại
        const inv = shuffle(['oracle', 'test', 'postgres', 'ubuntu', 'admin1', 'pi', 'git', 'ftpuser']).slice(0, ri(3, 6)), rows = [], ip = pubIp();
        inv.forEach(u => { for (let k = 0; k < ri(1, 3); k++) rows.push(`Failed password for invalid user ${u} from ${ip}`); });
        for (let i = 0; i < ri(2, 4); i++) rows.push(`Failed password for ${pick(USERS)} from ${ip}`);
        return { title: 'Dò tên tài khoản', body: shuffle(rows).map((r, i) => `09:${pad(20 + Math.floor(i / 4))}:${pad(i * 7 % 60)} sshd: ${r}`).join('\n'), q: 'Có bao nhiêu tên tài khoản KHÔNG TỒN TẠI (invalid user) khác nhau bị thử?', answers: [String(inv.length)], fmt: 'số' };
      }
    ],
    medium: [
      () => { // IP thử nhiều tài khoản khác nhau
        const sp = pubIp(), others = uniq(2, pubIp), rows = [];
        shuffle(USERS).slice(0, ri(5, 7)).forEach(u => rows.push([sp, u]));
        others.forEach(o => { const u = pick(USERS); for (let k = 0; k < ri(3, 5); k++) rows.push([o, u]); });
        return { title: 'Một IP, nhiều tài khoản', body: shuffle(rows).map(([ip, u], i) => `09:4${Math.floor(i / 6)}:${pad(i * 9 % 60)} Failed password for ${u} from ${ip}`).join('\n'), q: 'IP nào thử đăng nhập vào NHIỀU tài khoản khác nhau (mỗi tài khoản ít lần, để lọt ngưỡng khóa từng tài khoản)?', answers: [sp], fmt: 'địa chỉ IPv4' };
      },
      () => { // đăng nhập ngoài giờ
        const odd = pick(USERS), rows = [`${pad(ri(0, 4))}:${pad(ri(0, 59))}  ${odd}  từ ${office()}`];
        for (const u of shuffle(USERS.filter(x => x !== odd)).slice(0, 4)) rows.push(`${pad(ri(8, 17))}:${pad(ri(0, 59))}  ${u}  từ ${office()}`);
        return { title: 'Đăng nhập lúc nửa đêm', body: 'Giờ làm việc: 08:00–18:00. Phiên SSH thành công hôm nay:\n' + rows.sort().join('\n'), q: 'Tài khoản nào đăng nhập bất thường ngoài giờ làm việc?', answers: [odd], fmt: 'tên tài khoản' };
      }
    ],
    hard: [
      () => { // bantime tăng dần
        const b = pick([10, 15, 30, 60]), n = ri(2, 5);
        return { title: 'Chặn tăng dần', body: `fail2ban:\n  bantime = ${b}m\n  bantime.increment = true\n  bantime.factor = 1  (mỗi lần bị chặn lại, thời gian chặn nhân đôi)\nMột IP bị chặn lần thứ ${n}.`, q: 'Lần chặn này kéo dài bao nhiêu phút?', answers: [String(b * Math.pow(2, n - 1))], fmt: 'số' };
      }
    ]
  },
  phishing: {
    easy: [
      () => { // tệp đính kèm nguy hiểm
        const bad = pick(['HoaDon_T12.pdf.exe', 'BangLuong.xlsx.scr', 'HopDong.docx.js', 'ThongBao.pdf.lnk', 'Invoice.zip.exe']);
        const list = shuffle([bad, 'BaoGia_2026.pdf', 'Lich_hop.ics', 'Anh_su_kien.jpg']);
        return { title: 'Tệp đính kèm nào nguy hiểm?', body: 'Các tệp đính kèm trong hộp thư sáng nay:\n' + list.map(x => '  ' + x).join('\n'), q: 'Tệp nào thực chất là tệp thực thi/script đội lốt tài liệu? (ghi đúng tên tệp)', answers: [bad.toLowerCase()], fmt: 'tên tệp' };
      },
      () => { // kết quả SPF
        const r = pick(['fail', 'softfail', 'pass', 'neutral']);
        return { title: 'Đọc kết quả SPF', body: `Authentication-Results: mail-gw.edu.lab;\n  dkim=${pick(['none', 'fail', 'pass'])} header.d=${pick(['edu-1ab.example', 'mailer.example'])};\n  spf=${r} smtp.mailfrom=${pick(['edu-1ab.example', 'mailer.example'])};\n  dmarc=${pick(['fail', 'none'])}`, q: 'Kết quả kiểm tra SPF của thư là gì?', answers: [r], fmt: 'một từ' };
      }
    ],
    medium: [
      () => { // DKIM selector
        const sel = pick(['s1', 'sel2026', 'mail', 'k' + ri(1, 9), 'google', 'mx' + ri(10, 99)]), d = pick(['edu.lab', 'mailer.example', 'edu-1ab.example']);
        return { title: 'Khóa DKIM nào?', body: `DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed;\n  d=${d}; s=${sel}; h=from:to:subject:date; bh=${Math.random().toString(36).slice(2, 10)}=;`, q: `Để kiểm tra chữ ký, cần tra bản ghi DNS <selector>._domainkey.${d}. Selector là gì?`, answers: [sel], fmt: 'một từ' };
      },
      () => { // ai đã nhập thông tin
        const d = 'login-' + pick(['edu', 'portal', 'sso']) + '.' + pick(BAD_TLD), us = shuffle(USERS), post = us.slice(0, ri(2, 4)), get = us.slice(4, 4 + ri(2, 4)), rows = [];
        post.forEach(u => rows.push(`${u.padEnd(11)} GET  https://${d}/login`, `${u.padEnd(11)} POST https://${d}/login`)); get.forEach(u => rows.push(`${u.padEnd(11)} GET  https://${d}/login`));
        return { title: 'Ai đã nhập mật khẩu?', body: 'Proxy log:\n' + shuffle(rows).join('\n'), q: 'Bao nhiêu người đã GỬI thông tin (POST) lên trang giả — cần đổi mật khẩu ngay?', answers: [String(post.length)], fmt: 'số' };
      },
      () => { // SPF record cho phép không
        const net = `203.0.113`, inIp = `${net}.${ri(2, 250)}`, outIp = pubIp(), useIn = Math.random() < 0.5, x = useIn ? inIp : outIp;
        return { title: 'SPF có cho phép?', body: `edu.lab TXT "v=spf1 ip4:${net}.0/24 -all"\nThư From: @edu.lab gửi từ máy chủ ${x}.`, q: 'Kết quả SPF là pass hay fail?', answers: [useIn ? 'pass' : 'fail'], fmt: 'pass | fail' };
      }
    ],
    hard: [
      () => { // link chuyển hướng mã hóa base64
        const evil = pick(['sso-verify', 'account-check', 'mail-auth']) + '-' + ri(10, 99) + '.' + pick(BAD_TLD), b64 = Buffer.from('https://' + evil + '/login').toString('base64');
        return { title: 'Link chuyển hướng', body: `Link trong thư: https://portal.edu.lab/redirect?u=${b64}\n(trang redirect cũ của công ty không kiểm tra đích đến)`, q: 'Tham số u được mã hóa base64. Người dùng thực sự bị đưa tới tên miền nào?', answers: [evil], fmt: 'tên miền' };
      }
    ]
  },
  ransomware: {
    easy: [
      () => { // xóa bản sao bóng
        const tool = pick(['vssadmin', 'wmic', 'wbadmin', 'bcdedit']), cmd = { vssadmin: 'vssadmin delete shadows /all /quiet', wmic: 'wmic shadowcopy delete', wbadmin: 'wbadmin delete catalog -quiet', bcdedit: 'bcdedit /set {default} recoveryenabled no' }[tool];
        return { title: 'Phá đường khôi phục', body: `EDR — FILESRV-01 (process tree)\n09:51:58 cmd.exe /c ${cmd}\n09:52:01 svch0st.exe bắt đầu ghi tệp hàng loạt`, q: 'Công cụ hệ thống nào bị lạm dụng để phá khả năng khôi phục trước khi mã hóa? (tên chương trình)', answers: [tool, tool + '.exe'], fmt: 'một từ' };
      },
      () => { // máy nhiều tệp bị mã hóa nhất
        const hosts = uniq(4, () => pick(['FILESRV-01', 'FILESRV-02', 'WS-' + pad(ri(1, 60)), 'SQL-01', 'BACKUP-01'])), cnt = shuffle([ri(900, 3000), ri(100, 500), ri(10, 90), ri(0, 9)]);
        return { title: 'Thiệt hại lớn nhất', body: 'Số tệp bị mã hóa theo máy:\n' + hosts.map((h, i) => `  ${h.padEnd(11)} ${fmtN(cnt[i])}`).join('\n'), q: 'Máy nào bị mã hóa nhiều tệp nhất (ưu tiên khôi phục)?', answers: [hosts[cnt.indexOf(Math.max(...cnt))].toLowerCase()], fmt: 'tên máy' };
      }
    ],
    medium: [
      () => { // nguồn lây SMB
        const src = 'WS-' + pad(ri(1, 60)), others = uniq(6, () => 'WS-' + pad(ri(61, 99))), rows = [];
        others.slice(0, ri(4, 6)).forEach(o => rows.push(`${src} → ${o}  \\\\${o}\\admin$  ghi svch0st.exe`));
        rows.push(`${others[5]} → FILESRV-01  \\\\FILESRV-01\\KeToan  đọc tài liệu`);
        return { title: 'Ai đang lây lan?', body: 'Kết nối SMB bất thường:\n' + shuffle(rows).join('\n'), q: 'Máy nào đang phát tán mã độc sang các máy khác (cần cách ly đầu tiên)?', answers: [src.toLowerCase()], fmt: 'tên máy' };
      },
      () => { // khớp IOC hash
        const ioc = Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10), hosts = uniq(4, () => 'WS-' + pad(ri(1, 60))), k = ri(0, 3);
        const rows = hosts.map((h, i) => `  ${h}  update.exe  sha256:${i === k ? ioc : Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10)}…`);
        return { title: 'Khớp IOC', body: `Bản tin tình báo: ransomware dùng tệp có sha256 bắt đầu bằng ${ioc}\nKết quả quét tệp update.exe:\n` + rows.join('\n'), q: 'Máy nào chứa tệp khớp IOC?', answers: [hosts[k].toLowerCase()], fmt: 'tên máy' };
      }
    ],
    hard: [
      () => { // RPO
        const every = pick([4, 6, 8, 12]), atkH = ri(9, 22), atkM = pick([0, 15, 30, 45]), last = Math.floor(atkH / every) * every, loss = (atkH - last) * 60 + atkM;
        return { title: 'Mất bao nhiêu dữ liệu?', body: `Sao lưu tự động mỗi ${every} giờ, bắt đầu từ 00:00 (00:00, ${pad(every)}:00, …).\nRansomware mã hóa lúc ${pad(atkH)}:${pad(atkM)}. Khôi phục từ bản sao lưu gần nhất trước thời điểm đó.`, q: 'Lượng dữ liệu bị mất tương ứng bao nhiêu PHÚT làm việc?', answers: [String(loss)], fmt: 'số' };
      },
      () => { // lây theo cấp số nhân
        const k = pick([2, 3, 5, 10]), p = ri(4, 7), n = Math.pow(2, p);
        return { title: 'Tốc độ lây lan', body: `Mã độc bắt đầu từ 1 máy. Cứ mỗi ${k} phút số máy nhiễm tăng gấp đôi.`, q: `Sau bao nhiêu phút sẽ có ${n} máy bị nhiễm nếu không ngăn chặn?`, answers: [String(p * k)], fmt: 'số' };
      }
    ]
  }
};
for (const lab of Object.keys(more)) for (const t of Object.keys(more[lab])) GEN[lab][t].push(...more[lab][t]);

const norm = s => String(s || '').normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.。]+$/, '');
const check = (c, answer) => c.answers.some(a => norm(a) === norm(answer));
// Sinh một đề mới của bài lab, độ khó ngẫu nhiên (Dễ 40% · Vừa 40% · Khó 20%) hoặc chỉ định
// avoid: các mẫu vừa ra (để không lặp dạng đề)
function make(lab, tier, avoid) {
  tier = tier || (Math.random() < 0.4 ? 'easy' : Math.random() < 0.667 ? 'medium' : 'hard');
  const list = t => GEN[lab][t].map((f, i) => [lab + '.' + t + '.' + i, f]).filter(([k]) => !(avoid || []).includes(k));
  if (!list(tier).length) { const alt = ['easy', 'medium', 'hard'].filter(t => list(t).length); if (alt.length) tier = pick(alt); }
  const all = GEN[lab][tier].map((f, i) => [lab + '.' + tier + '.' + i, f]), fresh = list(tier);
  const [tpl, f] = pick(fresh.length ? fresh : all);
  return Object.assign(f(), { lab, tier, pts: TIER[tier].pts, tpl });
}
const count = () => Object.values(GEN).reduce((a, l) => a + Object.values(l).reduce((b, x) => b + x.length, 0), 0);
module.exports = { TIER, GEN, make, check, norm, count };
