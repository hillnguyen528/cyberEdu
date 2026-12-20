// Bài lab mô phỏng: dò cổng → dò mật khẩu SSH. Hoàn toàn là số liệu giả trong trình phân tích lệnh,
// không chạy lệnh hệ điều hành, không có kết nối mạng thật. Trọng tâm: Blue Team phát hiện và xử lý.
// Chủ đề: giám sát & phân tích log xác thực, kiểm soát truy cập, làm cứng dịch vụ (service hardening).
'use strict';
const C = require('./common');
const { fmt, once, penalty, steady } = C;

// Mục tiêu mô phỏng: SRV-SSH01. "resist" = số lần gõ cửa tối đa trước khi coi như đoán trúng mật khẩu yếu.
// Tài khoản mật khẩu mạnh thì không bao giờ trúng (Infinity). Đây chỉ là con số điều khiển kịch bản, không phải mật khẩu thật.
const ACCOUNTS = {
  root: { resist: Infinity },     // nên cấm đăng nhập trực tiếp
  admin: { resist: Infinity },
  deploy: { resist: Infinity },
  ketoan: { resist: 90 },         // mật khẩu yếu: mắt xích dễ bị lợi dụng nhất
  guest: { resist: 150 }
};
const RATE = { fast: 40, slow: 5 };   // số lần gõ cửa mỗi nhịp 2 giây
const OFFICE = '10.10.20.0/24';

function fresh(opts) {
  return Object.assign(C.base(), { level: (opts && opts.level) || 'easy',
    atk: { srcIp: C.extIp(), ipsAll: [], targets: [], portScanned: false, serviceFound: false, enumerated: false,
           running: null, attempts: 0, rounds: 0, weakHit: false, rotations: 0, rotateAt: 0, blocked: false },
    def: { fail2ban: false, rootlogin: true, pwauth: true, lockout: false, mfa: false, hardenedAt: 0, locked: {} },
    counters: { contain: 0 }, served: 100, log: [], notes: 0
  });
}
function freshBf(opts) { const s = fresh(opts); s.atk.ipsAll = [s.atk.srcIp]; return s; }
// Phòng thủ đã vô hiệu hóa đợt dò mật khẩu hiện tại chưa, và vì lý do gì
function blockedReason(s) {
  const d = s.def;
  if (d.honey) return 'honeypot';          // lệnh ẩn Blue: lưu lượng dò bị dẫn vào máy mồi
  if (d.portMoved) return 'port_moved';    // lệnh ẩn Blue: dịch vụ đã chuyển cổng
  if (s.atk.blocked) return 'ip_banned';
  if (!d.pwauth) return 'pwauth_off';
  if (s.atk.running === 'root' && !d.rootlogin) return 'root_off';
  if (d.locked[s.atk.running]) return 'locked';
  if (d.mfa && s.elapsed >= d.hardenedAt) return 'mfa';
  if (d.fail2ban && s.atk.attempts >= 40) return null; // chưa có biện pháp nào khác: fail2ban sẽ chặn IP trong tick tới
  return '';
}
function logLine(s, msg) {
  const t = new Date(Date.UTC(2026, 11, 2, 9, 0, 0) + s.elapsed).toISOString().slice(11, 19);
  s.log.push(`${t} SRV-SSH01 sshd[${1000 + Math.floor(Math.random() * 8000)}]: ${msg}`);
  if (s.log.length > 40) s.log.splice(0, s.log.length - 40);
}

function tick(s) {
  const out = [], alerts = [], A = s.atk, D = s.def;
  // tiến trình đợt dò mật khẩu
  if (A.running) {
    const reason = blockedReason(s);
    if (reason === null) { // fail2ban vừa kích hoạt
      A.blocked = true; A.running = null;
      logLine(s, `Possible break-in attempt from ${A.srcIp} — banned by fail2ban`);
      alerts.push({ level: 'ok', text: `fail2ban đã tự chặn ${A.srcIp} sau loạt đăng nhập thất bại.` });
    } else if (reason) {
      // bị một biện pháp phòng thủ chặn: không tiến triển, nhưng vẫn đếm là "cố gắng vô ích"
      A.attempts += RATE[A.mode] * 0.2;
    } else {
      A.attempts += RATE[A.mode];
      const acc = ACCOUNTS[A.running];
      if (acc && A.attempts >= acc.resist && !A.weakHit) {
        A.weakHit = true;
        once(s, 'weakpass', 'attack', 25, `Dò trúng mật khẩu yếu của tài khoản "${A.running}" (mô phỏng)`, out);
        logLine(s, `Accepted password for ${A.running} from ${A.srcIp} — SAU ${fmt(A.attempts)} LẦN THỬ`);
        alerts.push({ level: 'crit', text: `Có phiên đăng nhập THÀNH CÔNG của "${A.running}" ngay sau hàng loạt lần thất bại — nghi bị dò trúng.` });
      } else if (s.level === 'hard' && Math.random() < 0.3) { // nhiễu mức Khó: nhân viên văn phòng gõ nhầm mật khẩu
        logLine(s, `Failed password for ${C.pick(['ketoan', 'nhansu', 'le.tran'])} from 10.10.20.${10 + Math.floor(Math.random() * 40)} port ${50000 + Math.floor(Math.random() * 9000)} ssh2`);
      } else if (Math.random() < 0.6) {
        logLine(s, `Failed password for ${Math.random() < 0.5 ? A.running : 'invalid user ' + ['oracle', 'test', 'postgres', 'ubuntu'][Math.floor(Math.random() * 4)]} from ${A.srcIp} port ${40000 + Math.floor(Math.random() * 20000)} ssh2`);
      }
    }
  }
  // người dùng thật bị ảnh hưởng nếu khóa nhầm tài khoản hoặc tắt nhầm xác thực mật khẩu khi chưa có MFA
  let served = 100;
  if (D.locked.ketoan || D.locked.guest) served -= 8;
  if (!D.pwauth && !D.mfa) served -= 20; // cắt mật khẩu mà chưa có cách đăng nhập thay thế
  if (A.running && !blockedReason(s)) served -= Math.min(30, A.attempts / 40); // dịch vụ bị dò nặng
  s.served = Math.max(0, served);
  // điểm duy trì
  const underAttack = !!A.running && !A.blocked;
  if (underAttack && blockedReason(s)) steady(s, 'hold', 'defense', 2, 40, 'Chặn được đợt dò mật khẩu đang diễn ra', out);
  if (underAttack && !blockedReason(s) && !A.weakHit) steady(s, 'press', 'attack', 2, 30, 'Duy trì áp lực dò mật khẩu', out);
  s.elapsed += C.TICK_MS;
  C.pushSeries(s, { fails: Math.round(A.attempts), served: Math.round(s.served), run: !!A.running });
  return { awards: out, alerts };
}

const HELP = {
  attack: [
    ['nmap scan', 'Dò cổng mở trên mục tiêu (bước trinh sát đầu tiên)'],
    ['service probe', 'Xem phiên bản dịch vụ SSH trên cổng tìm được'],
    ['user enum', 'Thử liệt kê tài khoản tồn tại trên hệ thống'],
    ['bruteforce start <user> <fast|slow>', 'Bắt đầu đợt dò mật khẩu vào một tài khoản (fast dễ bị phát hiện hơn)'],
    ['bruteforce status', 'Tiến độ đợt dò hiện tại'],
    ['bruteforce stop', 'Dừng đợt dò'],
    ['source rotate', 'Đổi IP nguồn để né danh sách chặn (hồi chiêu 45 giây)'],
    ['clear', 'Xóa màn hình']
  ],
  defense: [
    ['auth tail', 'Xem log xác thực SSH gần nhất'],
    ['auth stats', 'Thống kê đăng nhập thất bại theo IP / tài khoản'],
    ['who', 'Các phiên đăng nhập đang mở'],
    ['sshd config', 'Xem cấu hình dịch vụ SSH hiện tại'],
    ['incident declare <bruteforce|portscan|normal>', 'Kết luận loại sự cố (sai bị trừ điểm)'],
    ['fail2ban enable | fail2ban disable', 'Tự chặn IP sau nhiều lần thất bại'],
    ['account lock <user> | account unlock <user>', 'Khóa tạm tài khoản đang bị nhắm'],
    ['sshd disable-root | sshd enable-root', 'Cấm / cho phép đăng nhập trực tiếp bằng root'],
    ['sshd key-only | sshd password-auth', 'Chỉ cho đăng nhập bằng khóa / cho phép mật khẩu'],
    ['mfa enable', 'Bật xác thực hai yếu tố cho SSH'],
    ['incident resolve', 'Xác nhận đã xử lý xong sự cố'],
    ['report submit <tài-khoản-bị-nhắm> <ip-nguồn>', 'Nộp báo cáo kèm bằng chứng (sai bị phạt)'],
    ['clear', 'Xóa màn hình']
  ]
};

function run(s, team, raw) {
  const c = C.checkCmd(raw), a = c.split(' '), out = [];
  const res = (msg, extra) => Object.assign({ msg, awards: out, alerts: [] }, extra || {});
  if (c === 'help') return res(C.helpText(HELP[team]));
  if (c === 'clear') return res('', { clear: true });
  const A = s.atk, D = s.def;

  if (team === 'attack') {
    if (c === 'nmap scan') { A.portScanned = true; if (D.portMoved) { D.portMoved = false; return res('Kết quả quét SRV-SSH01 (10.10.10.30):\nPORT      STATE   SERVICE\n22/tcp    closed  ssh\n2222/tcp  open    ssh\n\nGhi chú: SSH đã chuyển sang cổng 2222. Có thể dò tiếp.'); } once(s, 'scan', 'attack', 10, 'Dò cổng mục tiêu', out);
      return res(`Kết quả quét SRV-SSH01 (10.10.10.30):\nPORT     STATE   SERVICE\n22/tcp   open    ssh\n80/tcp   filtered http\n3306/tcp filtered mysql\n\nGhi chú: chỉ SSH mở ra ngoài — đây là bề mặt để thử đăng nhập.`); }
    if (c === 'service probe') { if (!A.portScanned) throw new Error('Chưa biết cổng nào mở. Chạy nmap scan trước.'); A.serviceFound = true; once(s, 'probe', 'attack', 5, 'Xác định dịch vụ SSH', out);
      return res('22/tcp open ssh — OpenSSH 8.9 (Ubuntu)\nCho phép đăng nhập bằng mật khẩu: có (theo phản hồi dịch vụ).'); }
    if (c === 'user enum') { A.enumerated = true; once(s, 'enum', 'attack', 5, 'Liệt kê tài khoản', out);
      return res('Tài khoản có khả năng tồn tại (suy đoán từ phản hồi dịch vụ):\n  root, admin, deploy, ketoan, guest\nGợi ý: tài khoản người dùng thường dễ có mật khẩu yếu hơn tài khoản hệ thống.'); }
    if (a[0] === 'bruteforce') {
      if (a[1] === 'status') return res(A.running ? `Đang dò "${A.running}" (${A.mode}) · ${fmt(A.attempts)} lần thử${A.weakHit ? ' · ĐÃ TRÚNG' : ''}${blockedReason(s) ? ' · đang bị chặn, không tiến triển' : ''}` : (A.blocked ? 'IP nguồn đang bị chặn. Dùng source rotate để đổi IP.' : 'Không có đợt dò nào đang chạy.'));
      if (a[1] === 'stop') { A.running = null; return res('Đã dừng đợt dò mật khẩu.'); }
      if (a[1] === 'start') {
        const u = a[2], mode = a[3];
        if (!ACCOUNTS[u] || !RATE[mode] || a.length !== 4) throw new Error('Dùng: bruteforce start <root|admin|deploy|ketoan|guest> <fast|slow>');
        if (A.blocked) throw new Error('IP nguồn đang bị chặn. Dùng source rotate trước.');
        A.running = u; A.mode = mode; if (!A.targets.includes(u)) A.targets.push(u); A.attempts = A.weakHit ? A.attempts : 0; s.waves = (s.waves || 0) + 1;
        once(s, 'launch', 'attack', 5, 'Mở đợt dò mật khẩu SSH', out);
        logLine(s, `${RATE[mode] > 10 ? 'Nhiều' : 'Rải rác'} lần thử đăng nhập cho ${u} từ ${A.srcIp}`);
        return res(`Bắt đầu dò mật khẩu tài khoản "${u}" ở tốc độ ${mode.toUpperCase()}.\nNguồn: ${A.srcIp}. ${mode === 'fast' ? 'Nhanh nhưng dễ bị phát hiện/chặn.' : 'Chậm, khó bị ngưỡng cảnh báo bắt hơn.'}`, { event: 'attack-launch' });
      }
    }
    if (c === 'source rotate') { if (s.elapsed < A.rotateAt) throw new Error(`Đang hồi chiêu, còn ${Math.ceil((A.rotateAt - s.elapsed) / 1000)} giây.`);
      const wasBanned = A.blocked; A.srcIp = C.extIp(); A.ipsAll.push(A.srcIp); A.blocked = false; A.rotations++; A.rotateAt = s.elapsed + 45000;
      if (wasBanned) once(s, 'evade', 'attack', 15, 'Né chặn IP bằng cách đổi nguồn', out);
      return res(`Đã đổi IP nguồn sang ${A.srcIp}.` + (wasBanned ? ' Danh sách chặn cũ không còn khớp.' : '')); }
  }

  if (team === 'defense') {
    const running = !!A.running;
    if (c === 'auth tail') return res(s.log.length ? s.log.slice(-14).join('\n') : 'Chưa có sự kiện xác thực nào.');
    if (c === 'auth stats') {
      if (s.level === 'hard') throw new Error('Mức Khó: không có bảng thống kê. Hãy tự đọc auth tail.');
      const fails = Math.round(A.attempts);
      return res(running || fails ? `Cửa sổ 5 phút gần nhất:\n  Đăng nhập thất bại: ${fmt(fails)}\n  Số IP nguồn khác nhau: ${s.level === 'hard' ? 'nhiều' : 1 + (A.rotations || 0)}\n  (Muốn biết IP/tài khoản cụ thể: đọc auth tail)\n  Tốc độ: ${running ? (A.mode === 'fast' ? '~20 lần/giây (bất thường)' : '~2 lần/giây') : '—'}` : 'Không có bất thường: số đăng nhập thất bại ở mức nền.');
    }
    if (c === 'who') { const sess = ['ketoan pts/0  ' + OFFICE.replace('0/24', '15') + '  (bình thường)']; if (A.weakHit) sess.push(`${A.running} pts/1  ${A.srcIp}  (ĐÁNG NGỜ — IP ngoài văn phòng)`); return res('Phiên đang mở:\n  ' + sess.join('\n  ')); }
    if (c === 'sshd config') return res(`PermitRootLogin ${D.rootlogin ? 'yes' : 'no'}\nPasswordAuthentication ${D.pwauth ? 'yes' : 'no'}\nMaxAuthTries 6\nfail2ban: ${D.fail2ban ? 'đang bật' : 'tắt'}\nMFA (2FA): ${D.mfa ? 'bật' : 'tắt'}\nTài khoản đang khóa: ${Object.keys(D.locked).filter(k => D.locked[k]).join(', ') || 'không'}`);
    if (a[0] === 'incident' && a[1] === 'declare') {
      const v = a[2]; if (!['bruteforce', 'portscan', 'normal'].includes(v) || a.length !== 3) throw new Error('Dùng: incident declare <bruteforce|portscan|normal>');
      const real = running ? 'bruteforce' : (A.portScanned && !A.enumerated ? 'portscan' : 'bruteforce');
      if ((running && v === 'bruteforce') || (!running && A.portScanned && v === 'portscan')) { once(s, 'detect', 'defense', 20, 'Xác định đúng loại sự cố (dò mật khẩu)', out); return res('Kết luận khớp dữ liệu log: đây là hoạt động dò mật khẩu SSH.'); }
      if (v === 'normal' && !running && !A.portScanned) return res('Đúng: hiện chưa có dấu hiệu tấn công.');
      return res('Kết luận chưa khớp với log. Hãy xem auth stats và auth tail để kiểm chứng.', { wrong: `Kết luận sai loại sự cố (${v})` });
    }
    const act = (ok, msg, evt) => res(msg + (running ? `\nĐợt dò hiện tại: ${blockedReason(s) ? 'đã bị chặn' : 'vẫn đang tiến triển'}.` : ''), evt ? { event: 'mitigation' } : {});
    if (c === 'fail2ban enable') { D.fail2ban = true; if (running && A.attempts >= 40) once(s, 'mitigate', 'defense', 20, 'Bật fail2ban chặn IP đang dò', out); return act(1, 'Đã bật fail2ban: tự chặn IP sau 5 lần thất bại trong 10 phút.', 1); }
    if (c === 'fail2ban disable') { D.fail2ban = false; return act(1, 'Đã tắt fail2ban.'); }
    if (a[0] === 'account' && (a[1] === 'lock' || a[1] === 'unlock')) {
      const u = a[2]; if (!ACCOUNTS[u]) throw new Error('Tài khoản không tồn tại.');
      const wrongLock = a[1] === 'lock' && running && A.running !== u && !D.locked[u];
      D.locked[u] = a[1] === 'lock';
      if (wrongLock) return res(`Đã khóa tài khoản "${u}" — nhưng đây KHÔNG phải tài khoản đang bị nhắm, người dùng thật bị gián đoạn.`, { wrong: `Khóa nhầm tài khoản "${u}"`, event: 'mitigation' });
      if (a[1] === 'lock' && running && A.running === u) once(s, 'mitigate', 'defense', 20, `Khóa tạm tài khoản bị nhắm "${u}"`, out);
      return act(1, `Đã ${a[1] === 'lock' ? 'khóa' : 'mở khóa'} tài khoản "${u}".` + (a[1] === 'lock' && !['ketoan', 'guest'].includes(u) ? ' Lưu ý: khóa tài khoản không bị nhắm có thể gây gián đoạn người dùng thật.' : ''), 1); }
    if (c === 'sshd disable-root') { D.rootlogin = false; if (running && A.running === 'root') once(s, 'mitigate', 'defense', 20, 'Cấm đăng nhập trực tiếp bằng root', out); return act(1, 'Đã đặt PermitRootLogin no.', 1); }
    if (c === 'sshd enable-root') { D.rootlogin = true; return act(1, 'Đã cho phép đăng nhập root (không khuyến nghị).'); }
    if (c === 'sshd key-only') { D.pwauth = false; D.hardenedAt = s.elapsed; if (running) once(s, 'mitigate', 'defense', 20, 'Chuyển SSH sang chỉ dùng khóa, vô hiệu dò mật khẩu', out); return act(1, 'Đã đặt PasswordAuthentication no — chỉ cho đăng nhập bằng khóa. Dò mật khẩu trở nên vô hiệu.', 1); }
    if (c === 'sshd password-auth') { D.pwauth = true; return act(1, 'Đã cho phép đăng nhập bằng mật khẩu.'); }
    if (c === 'mfa enable') { D.mfa = true; D.hardenedAt = s.elapsed; if (running) once(s, 'mitigate', 'defense', 20, 'Bật xác thực hai yếu tố cho SSH', out); return act(1, 'Đã bật 2FA cho SSH: có mật khẩu đúng cũng cần mã OTP.', 1); }
    if (c === 'incident resolve') {
      if (running && !blockedReason(s)) throw new Error('Đợt dò mật khẩu vẫn đang tiến triển, chưa thể xác nhận xử lý xong.');
      if (!Object.keys(s.awarded).some(k => k.startsWith('mitigate'))) throw new Error('Chưa áp dụng biện pháp xử lý nào.');
      once(s, 'restore', 'defense', 20, 'Xác nhận đã chặn đứng sự cố', out);
      return res('Đã xác nhận xử lý xong sự cố dò mật khẩu. Tiếp tục theo dõi, đối phương có thể đổi IP hoặc chuyển tài khoản khác.');
    }
    if (c === 'report submit') { if (!Object.keys(s.awarded).some(k => k.startsWith('restore'))) throw new Error('Cần xử lý xong ít nhất một sự cố trước khi nộp báo cáo.'); once(s, 'report', 'defense', 10, 'Nộp báo cáo sự cố', out); return res('Đã nộp báo cáo sự cố.'); }
  }
  throw new Error(C.NOPE);
}

function view(s, team) {
  const A = s.atk, running = !!A.running, lv = A.weakHit ? 'crit' : running && !blockedReason(s) ? 'warn' : 'ok';
  const st = { lv, text: A.weakHit ? 'ĐÃ BỊ XÂM NHẬP' : running && !blockedReason(s) ? 'ĐANG BỊ DÒ MẬT KHẨU' : 'AN TOÀN' };
  if (team === 'attack') {
    const cd = Math.max(0, Math.ceil((A.rotateAt - s.elapsed) / 1000));
    return { status: st, info: (running ? `Đang dò "${A.running}" (${A.mode}) · ${fmt(A.attempts)} lần${A.weakHit ? ' · ĐÃ TRÚNG' : ''}${blockedReason(s) ? ' · bị chặn' : ''}` : A.blocked ? 'IP bị chặn — cần đổi nguồn' : 'Chưa dò mật khẩu') + (cd ? ` · đổi IP sau ${cd}s` : '') };
  }
  const metrics = [
    { label: 'ĐĂNG NHẬP THẤT BẠI/5P', val: fmt(Math.round(A.attempts)), pct: Math.min(100, A.attempts / 5) },
    { label: 'TỐC ĐỘ', val: running ? (A.mode === 'fast' ? 'CAO' : 'thấp') : '—', pct: running ? (A.mode === 'fast' ? 90 : 30) : 0 },
    { label: 'PHIÊN ĐÁNG NGỜ', val: A.weakHit ? '1' : '0', pct: A.weakHit ? 100 : 0 },
    { label: 'PHỤC VỤ HỢP LỆ', val: Math.round(s.served) + '%', pct: s.served >= 90 ? 8 : 100 - s.served + 40 }
  ];
  const flags = { fail2ban: s.def.fail2ban, rootlogin: !s.def.rootlogin, keyonly: !s.def.pwauth, mfa: s.def.mfa, blocked: Object.keys(s.def.locked).filter(k => s.def.locked[k]).length };
  const out = { status: st, metrics, series: s.series.slice(-90).map(p => [Math.min(100, p.fails / 5), 0, p.served]), flags };
  if (team === 'admin') { out.adminInfo = running ? `Red đang dò "${A.running}" (${A.mode}), ${fmt(Math.round(A.attempts))} lần thử${A.weakHit ? ', ĐÃ TRÚNG mật khẩu yếu' : ''}${blockedReason(s) ? ', đang bị chặn' : ''}.` : (A.blocked ? 'Red bị chặn IP.' : A.portScanned ? 'Red đã dò cổng, chưa dò mật khẩu.' : 'Chưa có hoạt động.');
    out.adminFlags = [['fail2ban', s.def.fail2ban], ['no-root-login', !s.def.rootlogin], ['key-only', !s.def.pwauth], ['mfa', s.def.mfa]].map(([label, on]) => ({ label, on })); }
  return out;
}

const meta = {
  legend: [['Đăng nhập thất bại %', '#ff777e'], ['', '#f5b94a'], ['Phục vụ hợp lệ %', '#58a9ff']],
  attack: {
    heading: 'Dò cổng → Dò mật khẩu SSH', desc: 'Trinh sát mục tiêu, tìm dịch vụ SSH mở, rồi mô phỏng dò mật khẩu để tìm tài khoản có mật khẩu yếu. Né biện pháp phòng thủ của Blue Team.',
    target: ['SRV-SSH01', '10.10.10.30 (IP giả lập)'],
    tools: [{ title: 'TRINH SÁT', items: [{ label: 'Nmap Scan', sub: 'Dò cổng mở', cmd: 'nmap scan' }, { label: 'Service Probe', sub: 'Phiên bản dịch vụ SSH', cmd: 'service probe' }, { label: 'User Enum', sub: 'Liệt kê tài khoản', cmd: 'user enum' }] },
      { title: 'DÒ MẬT KHẨU (MÔ PHỎNG)', items: [
        { form: 'Bắt đầu dò', cls: 'danger', cmd: 'bruteforce start {user} {mode}', fields: [['user', 'Tài khoản', [['root', 'root'], ['admin', 'admin'], ['deploy', 'deploy'], ['ketoan', 'ketoan'], ['guest', 'guest']]], ['mode', 'Tốc độ', [['fast', 'FAST (dễ bị bắt)'], ['slow', 'SLOW (lén hơn)']], 'fast']] },
        { label: 'Trạng thái', sub: 'Tiến độ đợt dò', cmd: 'bruteforce status' }, { label: 'Dừng', sub: 'Dừng đợt dò', cmd: 'bruteforce stop' }, { label: 'Đổi IP nguồn', sub: 'Né chặn IP (hồi chiêu 45s)', cmd: 'source rotate' }] }],
    hints: [['Chọn mục tiêu', 'Tài khoản hệ thống (root, admin, deploy) thường có mật khẩu mạnh. Tài khoản người dùng dễ có mật khẩu yếu hơn.'],
      ['Nhanh hay lén', 'Tốc độ FAST trúng nhanh nhưng dễ vượt ngưỡng cảnh báo và bị fail2ban chặn. SLOW khó bị bắt hơn.'],
      ['Bị chặn IP', 'Nếu fail2ban chặn, dùng source rotate để đổi IP rồi dò tiếp.']]
  },
  defense: {
    heading: 'Bảo vệ máy chủ SSH', desc: 'Phát hiện hoạt động dò cổng và dò mật khẩu qua log xác thực, kết luận đúng loại sự cố rồi làm cứng dịch vụ SSH để chặn đứng.',
    tools: [{ title: 'ĐIỀU TRA', items: [{ label: 'Auth Log', sub: 'Log xác thực gần nhất', cmd: 'auth tail' }, { label: 'Auth Stats', sub: 'Thống kê thất bại theo IP', cmd: 'auth stats' }, { label: 'Phiên đăng nhập', sub: 'Ai đang đăng nhập', cmd: 'who' }, { label: 'SSH Config', sub: 'Cấu hình hiện tại', cmd: 'sshd config' },
      { form: 'Kết luận', cls: 'primary', cmd: 'incident declare {v}', fields: [['v', 'Loại sự cố', [['bruteforce', 'Dò mật khẩu'], ['portscan', 'Dò cổng'], ['normal', 'Bình thường']]]] }], note: 'Kết luận sai bị trừ 5 điểm. Hãy xem log trước khi kết luận.' },
      { title: 'LÀM CỨNG DỊCH VỤ', items: [
        { tg: 'fail2ban', on: 'fail2ban enable', off: 'fail2ban disable', label: 'fail2ban', sub: 'Tự chặn IP dò mật khẩu' },
        { tg: 'rootlogin', on: 'sshd disable-root', off: 'sshd enable-root', label: 'Cấm root login', sub: 'PermitRootLogin no' },
        { tg: 'keyonly', on: 'sshd key-only', off: 'sshd password-auth', label: 'Chỉ dùng khóa', sub: 'Tắt đăng nhập mật khẩu' },
        { tg: 'mfa', on: 'mfa enable', off: 'mfa enable', label: 'Bật 2FA', sub: 'Thêm mã OTP' },
        { form: 'Khóa tài khoản', cls: '', cmd: 'account lock {u}', fields: [['u', 'Tài khoản', [['ketoan', 'ketoan'], ['guest', 'guest'], ['deploy', 'deploy'], ['admin', 'admin'], ['root', 'root']]]] },
        { label: '✓ Xác nhận xử lý', sub: 'Khi đã chặn đứng', cmd: 'incident resolve', cls: 'ok' }, { label: 'Nộp báo cáo', sub: 'Sau khi xử lý', cmd: 'report submit' }],
        note: 'Khóa nhầm tài khoản không bị nhắm, hoặc tắt mật khẩu khi chưa có cách đăng nhập thay thế, sẽ làm gián đoạn người dùng thật.' }],
    hints: [['Dấu hiệu', 'Nhiều "Failed password" từ cùng một IP, tốc độ cao, nhắm một hoặc nhiều tài khoản — đó là dò mật khẩu.'],
      ['Nguy hiểm nhất', 'Một "Accepted password" ngay sau hàng loạt lần thất bại nghĩa là đã bị dò trúng. Khóa tài khoản đó và chặn IP ngay.'],
      ['Chặn tận gốc', 'Chuyển SSH sang chỉ dùng khóa (key-only) hoặc bật 2FA thì dò mật khẩu trở nên vô hiệu, bất kể IP nào.']]
  }
};
const OBJ = {
  attack: [['scan', 'Dò cổng mục tiêu', 10], ['probe', 'Xác định dịch vụ SSH', 5], ['enum', 'Liệt kê tài khoản', 5], ['launch', 'Mở đợt dò mật khẩu', 5], ['weakpass', 'Dò trúng tài khoản mật khẩu yếu', 25], ['evade', 'Né chặn IP (mỗi lần)', 15], ['press', 'Duy trì áp lực dò (+2 mỗi 10 giây, tối đa 30)', 2]],
  defense: [['detect', 'Xác định đúng loại sự cố', 20], ['mitigate', 'Áp dụng biện pháp làm cứng đúng (mỗi đợt)', 20], ['restore', 'Chặn đứng và xác nhận xử lý', 20], ['report', 'Nộp báo cáo sự cố', 10], ['hold', 'Giữ máy chủ an toàn khi bị dò (+2 mỗi 10 giây, tối đa 40)', 2]]
};

const EVIDENCE = { n: 2, usage: 'report submit <tài-khoản-bị-nhắm> <ip-nguồn>', note: 'Ví dụ: report submit guest 203.0.113.9 — tài khoản bị dò và IP nguồn đọc được từ auth tail.',
  check: (s, [u, x]) => !s.atk.targets.includes(u) ? `tài khoản "${u}" không bị nhắm tới` : !s.atk.ipsAll.includes(x) ? `${x} không phải IP tấn công` : true };
const READ = { attack: ['nmap scan', 'service probe', 'user enum', 'bruteforce status'], defense: ['auth tail', 'auth stats', 'who', 'sshd config'] };
// Gợi ý bước tiếp cho Red (không tiết lộ cụ thể Blue đã làm gì)
function nextRed(s) {
  const A = s.atk;
  if (A.weakHit) return '';
  if (!A.portScanned) return 'nmap scan — dò xem cổng nào đang mở';
  if (!A.running && !A.serviceFound) return 'service probe — xác định dịch vụ trên cổng SSH';
  if (!A.running && !A.enumerated) return 'user enum — liệt kê các tài khoản có thể tồn tại';
  if (A.blocked) return 'source rotate — IP nguồn đang bị chặn, đổi IP mới';
  if (!A.running) return 'bruteforce start <tài-khoản> <fast|slow> — ưu tiên tài khoản người dùng (đọc lại user enum), tài khoản hệ thống thường có mật khẩu mạnh';
  if (blockedReason(s)) return 'đợt dò không tiến triển (xem bruteforce status) — thử nmap scan lại, source rotate hoặc dò tài khoản khác';
  if (ACCOUNTS[A.running].resist === Infinity && A.attempts >= 200) return `đã thử ${fmt(A.attempts)} lần chưa trúng "${A.running}" — có lẽ mật khẩu mạnh, đổi sang tài khoản khác (bruteforce start <tài-khoản> <fast|slow>)`;
  return 'bruteforce status — theo dõi tới khi báo ĐÃ TRÚNG';
}
// Gợi ý bước tiếp cho Blue: chỉ hướng dẫn đọc ở đâu, làm gì — không lộ đáp án của trận
function nextBlue(s) {
  const A = s.atk, D = s.def, aw = s.awarded; const mitigated = Object.keys(aw).some(k => k.startsWith('mitigate'));
  if (aw.report) return '';
  if (!A.running && !A.attempts && !A.portScanned) return 'auth stats / auth tail — theo dõi log SSH định kỳ. Chưa có tấn công thì đừng vội kết luận';
  if (!aw.detect) return A.running || A.attempts ? 'auth tail — thấy hàng loạt "Failed password" từ một IP lạ, rồi incident declare bruteforce' : 'mới chỉ bị quét cổng — nếu chưa thấy dò mật khẩu trong auth tail thì incident declare portscan';
  if (A.weakHit) return 'who — có phiên lạ từ IP ngoài văn phòng: account lock <tài-khoản> và mfa enable ngay';
  if (!mitigated) return 'chặn đợt dò: fail2ban enable, sshd disable-root, mfa enable hoặc account lock <tài-khoản-bị-dò> (đọc auth tail để biết tài khoản)';
  if (!aw.restore) return 'incident resolve — xác nhận đã xử lý (đợt dò phải đang bị chặn; xem sshd config)';
  return 'report submit <tài-khoản-bị-nhắm> <ip-nguồn> — cả hai đọc được từ auth tail';
}
const done = (s, role) => role === 'attack' ? !!s.awarded.weakpass : !!s.awarded.report;
module.exports = { EVIDENCE, READ, done, nextRed, nextBlue, id: 'bruteforce', title: 'Dò cổng & dò mật khẩu SSH', summary: 'Red trinh sát rồi mô phỏng dò mật khẩu SSH; Blue phát hiện qua log và làm cứng dịch vụ.', topic: 'Phân tích log xác thực, kiểm soát truy cập, làm cứng dịch vụ', fresh: freshBf, tick, run, view, meta, OBJ, HELP };
