// Bộ máy mô phỏng DoS: mọi thứ là số liệu ảo, không có lệnh hệ điều hành, không có kết nối mạng thật.
// Trạng thái là một object JSON thuần (lưu được vào PostgreSQL), các hàm ở đây chỉ đọc/ghi object đó và trả về điểm cần cộng.
'use strict';
const C = require('./common');
const TICK_MS = C.TICK_MS;
const VECTORS = {
  http: 'HTTP flood (tầng 7)',
  syn: 'SYN flood (tầng 4)',
  udp: 'UDP flood (băng thông)',
  slowloris: 'Slowloris (giữ kết nối chậm)'
};
const LEVELS = { low: 0.35, medium: 0.8, high: 1 };
const BASE = { cpu: 18, ram: 34, rps: 40, conns: 25, halfOpen: 2, bw: 30, latency: 40 };
const MAX_CONNS = 1024, LINK_MBPS = 1000;
// Tải cộng thêm khi đánh ở mức high và chưa có biện pháp giảm thiểu nào
const IMPACT = {
  http: { rps: 4200, cpu: 82, ram: 26, conns: 320, halfOpen: 0, bw: 90, latency: 900 },
  syn: { rps: 0, cpu: 58, ram: 22, conns: 300, halfOpen: 6000, bw: 60, latency: 1200 },
  udp: { rps: 0, cpu: 36, ram: 8, conns: 0, halfOpen: 0, bw: 960, latency: 2500 },
  slowloris: { rps: 30, cpu: 9, ram: 16, conns: 1010, halfOpen: 0, bw: 4, latency: 300 }
};
// Hệ số còn lại sau mỗi biện pháp (nhỏ = hiệu quả). Biện pháp không khớp vector gần như vô tác dụng.
const MITIG = {
  ratelimit: { http: 0.12, syn: 1, udp: 1, slowloris: 0.55 },
  syncookies: { http: 1, syn: 0.08, udp: 1, slowloris: 1 },
  timeout: { http: 0.95, syn: 1, udp: 1, slowloris: 0.1 },
  udpfilter: { http: 1, syn: 1, udp: 0.05, slowloris: 1 },
  firewall: { http: 0.85, syn: 0.85, udp: 0.95, slowloris: 0.85 },
  block: { http: 0.55, syn: 0.6, udp: 0.9, slowloris: 0.5 } // chỉ có tác dụng khi IP botnet chưa đổi
};
// Biện pháp gây ảnh hưởng người dùng thật nếu bật khi không cần (giảm tỉ lệ phục vụ hợp lệ)
const COLLATERAL = { ratelimit: 7, timeout: 6, firewall: 3 };
const UPTIME_CAP = 60, DOWNTIME_CAP = 60;

const { r1, rnd } = C, ip = C.extIp;

// Hồ sơ mục tiêu (mức Vừa/Khó): một biện pháp đã được bật sẵn từ trước. Red phải đọc kết quả trinh sát để không đánh vào chỗ đã được che.
const PROFILES = { syncookies: 'syn', udpfilter: 'udp' };
function fresh(opts) {
  const level = (opts && opts.level) || 'easy';
  const pre = C.pick(Object.keys(PROFILES)); // mọi mức đều có hồ sơ phòng thủ ngẫu nhiên: Red phải trinh sát và suy luận
  const s = {
    level, pre, elapsed: 0,
    attack: { vector: null, level: null, scanned: false, ips: [ip(), ip(), ip(), ip(), ip()], ipsAll: [], rotateAt: 0, rotations: 0, bots: 2400 }, vectors: [],
    def: { ratelimit: false, syncookies: false, timeout: false, udpfilter: false, firewall: false, blocked: [] },
    m: Object.assign({ status: 'online', legit: 100 }, BASE),
    wave: null, waves: 0,
    counters: { uptime: 0, downtime: 0 },
    awarded: {},
    series: []
  };
  if (pre) s.def[pre] = true;
  s.attack.ipsAll = s.attack.ips.slice();
  return s;
}

// Hệ số còn lại của cuộc tấn công hiện tại sau mọi biện pháp đang bật
function remaining(s) {
  const v = s.attack.vector; if (!v) return 1;
  let f = 1;
  for (const k of ['ratelimit', 'syncookies', 'timeout', 'udpfilter', 'firewall']) if (s.def[k]) f *= MITIG[k][v];
  if (blockActive(s)) f *= MITIG.block[v];
  if (s.def.geo) f *= 0.7;                                          // lệnh ẩn: chặn theo quốc gia
  if (s.def.cdn && (v === 'http' || v === 'udp')) f *= 0.3;         // lệnh ẩn: đưa CDN/scrubbing ra trước
  return f;
}
// Chặn IP chỉ có tác dụng khi đã chặn đúng ít nhất 3/5 nguồn chính (phải đọc log để chỉ ra từng IP)
const blockedHits = s => s.attack.ips.filter(x => s.def.blocked.includes(x)).length;
const blockActive = s => blockedHits(s) >= 3;

function target(s) {
  const t = Object.assign({}, BASE), v = s.attack.vector;
  if (v) {
    const k = LEVELS[s.attack.level] * remaining(s), im = IMPACT[v];
    for (const key of Object.keys(im)) t[key] += im[key] * k;
  }
  const need = { ratelimit: v === 'http' || v === 'slowloris', timeout: v === 'slowloris', firewall: !!v };
  let legit = 100;
  for (const key of Object.keys(COLLATERAL)) if (s.def[key] && !need[key]) legit -= COLLATERAL[key];
  // quá tải cũng làm người dùng thật bị lỗi
  const load = Math.max(t.cpu / 100, t.bw / LINK_MBPS, t.conns / MAX_CONNS, t.halfOpen / 4000);
  if (load > 0.7) legit -= (load - 0.7) * 160;
  t.legit = Math.max(0, legit);
  return t;
}

function statusOf(m) {
  if (m.cpu >= 95 || m.bw >= 950 || m.conns >= MAX_CONNS * 0.98 || m.halfOpen >= 4000) return 'down';
  if (m.cpu >= 75 || m.bw >= 700 || m.conns >= 700 || m.halfOpen >= 1500 || m.latency >= 800) return 'degraded';
  return 'online';
}

// Cộng điểm một lần theo khóa mục tiêu
function once(s, key, team, pts, reason, out) { if (s.awarded[key]) return; s.awarded[key] = 1; out.push({ team, pts, cat: key.split(':')[0], reason }); }

// Một nhịp mô phỏng (2 giây). Trả về { awards, alerts }.
function tick(s) {
  const out = [], alerts = [], t = target(s), m = s.m;
  for (const k of ['cpu', 'ram', 'rps', 'conns', 'halfOpen', 'bw', 'latency', 'legit']) {
    const j = k === 'legit' ? 0 : t[k] * 0.03; // nhiễu nhẹ cho giống thật
    m[k] = Math.max(0, m[k] + (t[k] - m[k]) * 0.45 + rnd(-j, j));
  }
  m.cpu = Math.min(100, m.cpu); m.ram = Math.min(100, m.ram); m.bw = Math.min(LINK_MBPS, m.bw); m.conns = Math.min(MAX_CONNS, m.conns); m.legit = Math.min(100, m.legit);
  const prev = m.status; m.status = statusOf(m);
  if (prev !== m.status) alerts.push({ level: m.status === 'online' ? 'ok' : m.status === 'degraded' ? 'warn' : 'crit', text: m.status === 'online' ? 'Dịch vụ đã trở lại bình thường.' : m.status === 'degraded' ? 'Dịch vụ suy giảm: độ trễ tăng, một phần request bị lỗi.' : 'Dịch vụ NGỪNG PHẢN HỒI.' });
  s.elapsed += TICK_MS;
  const w = s.wave;
  if (w) {
    if (m.status !== 'online') once(s, 'impact:' + w.id, 'attack', 15, `Làm suy giảm dịch vụ (đợt ${w.id}, ${VECTORS[w.vector]})`, out);
    if (m.status === 'down') once(s, 'down:' + w.id, 'attack', 25, `Đánh sập dịch vụ (đợt ${w.id})`, out);
    if (w.rotated && m.status !== 'online') once(s, 'evade:' + w.id, 'attack', 15, `Vượt chặn IP bằng đổi botnet (đợt ${w.id})`, out);
    if (!w.mitigated && remaining(s) <= 0.2) { w.mitigated = true; once(s, 'mitigate:' + w.id, 'defense', 20, `Giảm thiểu đúng ${VECTORS[w.vector]} (đợt ${w.id})`, out); }
    // điểm duy trì: mỗi 10 giây
    if (s.elapsed % 10000 === 0) {
      if (m.status === 'down' && s.counters.downtime < DOWNTIME_CAP) { s.counters.downtime += 2; out.push({ team: 'attack', pts: 2, cat: 'downtime', reason: 'Duy trì dịch vụ ngừng hoạt động' }); }
      if (m.status === 'online' && m.legit >= 90 && s.counters.uptime < UPTIME_CAP) { s.counters.uptime += 2; out.push({ team: 'defense', pts: 2, cat: 'uptime', reason: 'Giữ dịch vụ ổn định khi đang bị tấn công' }); }
    }
  }
  s.series.push({ t: s.elapsed, cpu: r1(m.cpu), bw: Math.round(m.bw), rps: Math.round(m.rps), conns: Math.round(m.conns), st: m.status });
  if (s.series.length > 240) s.series.splice(0, s.series.length - 240);
  return { awards: out, alerts };
}

/* ---------- lệnh ---------- */
const HELP = {
  attack: [
    ['target info', 'Thông tin mục tiêu'],
    ['target scan', 'Quét dịch vụ đang mở (nên làm trước)'],
    ['target status', 'Thử truy cập mục tiêu như người dùng'],
    ['traffic simulate <low|medium|high> <http|syn|udp|slowloris>', 'Mở đợt tấn công mô phỏng'],
    ['traffic status', 'Trạng thái đợt tấn công'],
    ['traffic stop', 'Dừng tấn công'],
    ['botnet status', 'Danh sách IP botnet đang dùng'],
    ['botnet rotate', 'Đổi dải IP botnet (hồi chiêu 45 giây)'],
    ['clear', 'Xóa màn hình']
  ],
  defense: [
    ['server status', 'Tổng quan máy chủ'],
    ['monitor traffic', 'Lưu lượng theo giao thức'],
    ['monitor cpu', 'CPU, RAM, tiến trình'],
    ['connections inspect', 'Phân tích kết nối và IP nguồn'],
    ['logs tail', 'Xem log truy cập web gần nhất'],
    ['incident declare <http|syn|udp|slowloris>', 'Kết luận loại tấn công (sai bị trừ điểm)'],
    ['firewall status', 'Các biện pháp đang bật'],
    ['firewall enable | firewall disable', 'Bật/tắt bộ lọc chung'],
    ['firewall block <ip> | firewall unblock', 'Chặn một IP nguồn cụ thể (đọc log để chỉ ra; cần chặn ≥3 nguồn chính mới có tác dụng; chặn nhầm khách thật bị phạt)'],
    ['ratelimit set strict | ratelimit off', 'Giới hạn request mỗi IP (tầng 7)'],
    ['syncookies enable | syncookies disable', 'Bật SYN cookies (tầng 4)'],
    ['timeout set short | timeout set default', 'Rút ngắn thời gian giữ kết nối'],
    ['upstream filter udp | upstream filter off', 'Nhờ nhà mạng lọc UDP từ xa'],
    ['incident resolve', 'Xác nhận đã khôi phục dịch vụ'],
    ['report submit <kiểu-tấn-công> <ip-nguồn>', 'Nộp báo cáo kèm bằng chứng (sai bị phạt)'],
    ['clear', 'Xóa màn hình']
  ]
};
const { fmt, bar } = C;

function run(s, team, raw) {
  const c = C.checkCmd(raw), a = c.split(' '), out = [];
  const res = (msg, extra) => Object.assign({ msg, awards: out, alerts: [] }, extra || {});
  if (c === 'help') return res(C.helpText(HELP[team]));
  if (c === 'clear') return res('', { clear: true });
  const m = s.m, A = s.attack, D = s.def;

  if (team === 'attack') {
    if (c === 'target info') return res('Mục tiêu : WEB-SERVER-01 (shop.edu.lab)\nIP       : 10.10.10.20 (giả lập)\nVai trò  : Web bán hàng, giờ cao điểm\nĐường truyền: 1 Gbps · Tối đa 1.024 kết nối đồng thời');
    if (c === 'target scan') {
      A.scanned = true; once(s, 'scan', 'attack', 10, 'Trinh sát mục tiêu trước khi tấn công', out);
      const note = { syncookies: { easy: 'TCP: máy chủ trả SYN-ACK có cookie (net.ipv4.tcp_syncookies=1).', medium: 'TCP: máy chủ trả SYN-ACK có cookie (net.ipv4.tcp_syncookies=1).', hard: 'TCP: SYN-ACK mang giá trị sequence "mã hóa theo thời gian", không giữ trạng thái half-open.' },
        udpfilter: { easy: 'Nhà mạng phía trước có dịch vụ lọc UDP (scrubbing).', medium: 'Nhà mạng phía trước có dịch vụ lọc UDP (scrubbing).', hard: 'traceroute: hop 3 = scrub-01.isp-transit.example (thiết bị lọc lưu lượng của nhà mạng).' } };
      return res('PORT     STATE  SERVICE  VERSION\n80/tcp   open   http     nginx 1.24 (keep-alive 75s)\n443/tcp  open   https    nginx 1.24\n53/udp   open   domain   (forwarder)\n22/tcp   filtered ssh\n\nGhi chú: nginx giữ kết nối khá lâu; máy chủ không có CDN phía trước.' + (s.pre ? '\n' + note[s.pre][s.level] : ''));
    }
    if (c === 'target status') {
      const ms = Math.round(m.latency), code = m.status === 'down' ? 'TIMEOUT' : m.status === 'degraded' ? (Math.random() < 0.5 ? '503 Service Unavailable' : '200 OK') : '200 OK';
      return res(`GET https://shop.edu.lab/ → ${code}` + (m.status === 'down' ? '' : ` · ${fmt(ms)} ms`) + `\nĐánh giá: ${m.status === 'online' ? 'mục tiêu phản hồi bình thường' : m.status === 'degraded' ? 'mục tiêu chậm, lỗi lác đác' : 'mục tiêu không phản hồi'}`);
    }
    if (a[0] === 'traffic' && a[1] === 'simulate') {
      const lv = a[2], v = a[3];
      if (!LEVELS[lv] || !VECTORS[v] || a.length !== 4) throw new Error('Dùng: traffic simulate <low|medium|high> <http|syn|udp|slowloris>');
      const newWave = !s.wave || s.wave.vector !== v;
      A.level = lv; A.vector = v;
      if (newWave && !s.vectors.includes(v)) s.vectors.push(v);
      if (newWave) { s.waves++; s.wave = { id: s.waves, vector: v, at: s.elapsed, mitigated: false, rotated: false, declared: false, wrong: 0 }; }
      once(s, 'launch:' + v, 'attack', 5, 'Mở tấn công ' + VECTORS[v], out);
      const shielded = s.pre && PROFILES[s.pre] === v;
      return res((shielded ? `Cảnh báo: mục tiêu đã có sẵn biện pháp chống ${VECTORS[v]} — đòn đánh gần như vô hiệu. Đọc lại kết quả trinh sát!\n` : '') + `${newWave ? 'Đợt ' + s.wave.id + ' bắt đầu' : 'Đổi cường độ đợt ' + s.wave.id}: ${VECTORS[v]} · mức ${lv.toUpperCase()}\nBotnet: ${fmt(A.bots * LEVELS[lv])} máy · nguồn chính ${A.ips.slice(0, 3).join(', ')}…` + (A.scanned ? '' : '\n(Gợi ý: chưa trinh sát mục tiêu. Chạy target scan để biết điểm yếu.)'), shielded ? { wrong: `Tấn công vào điểm đã được che chắn (${VECTORS[v]})` } : {});
    }
    if (c === 'traffic status') return res(A.vector ? `Đang tấn công: ${VECTORS[A.vector]} · mức ${A.level.toUpperCase()} · đợt ${s.wave.id}\nHiệu lực còn lại sau phòng thủ: ~${Math.round(remaining(s) * 100)}%` : 'Không có đợt tấn công nào đang chạy.');
    if (c === 'traffic stop') { if (!A.vector) return res('Không có đợt tấn công nào đang chạy.'); A.vector = A.level = null; s.wave = null; return res('Đã dừng tấn công. Botnet chuyển sang chờ.', { event: 'attack-stop' }); }
    if (c === 'botnet status') return res(`Botnet: ${fmt(A.bots)} máy · đã đổi dải ${A.rotations} lần\nNguồn chính:\n  ${A.ips.join('\n  ')}` + (blockActive(s) ? '\nCẢNH BÁO: phần lớn nguồn chính đang bị chặn.' : ''));
    if (c === 'botnet rotate') {
      if (s.elapsed < A.rotateAt) throw new Error(`Botnet đang hồi chiêu, còn ${Math.ceil((A.rotateAt - s.elapsed) / 1000)} giây.`);
      const wasBlocked = blockActive(s); A.ips = [ip(), ip(), ip(), ip(), ip()]; A.ipsAll = A.ipsAll.concat(A.ips).slice(-60); A.rotations++; A.rotateAt = s.elapsed + 45000;
      if (wasBlocked && s.wave) s.wave.rotated = true;
      return res('Đã chuyển sang dải IP mới:\n  ' + A.ips.join('\n  ') + (wasBlocked ? '\nDanh sách chặn của đối phương không còn khớp.' : ''));
    }
  }

  if (team === 'defense') {
    const pct = (v, max) => Math.round(v / max * 100);
    if (c === 'server status') return res(`WEB-SERVER-01 · ${m.status.toUpperCase()}\nCPU   ${bar(m.cpu)} ${Math.round(m.cpu)}%\nRAM   ${bar(m.ram)} ${Math.round(m.ram)}%\nLINK  ${bar(pct(m.bw, LINK_MBPS))} ${fmt(m.bw)} / ${LINK_MBPS} Mbps\nCONN  ${bar(pct(m.conns, MAX_CONNS))} ${fmt(m.conns)} / ${MAX_CONNS}\nĐộ trễ trung bình: ${fmt(m.latency)} ms · Người dùng thật phục vụ được: ${Math.round(m.legit)}%`);
    if (c === 'monitor traffic') {
      const v = A.vector, k = v ? LEVELS[A.level] * remaining(s) : 0;
      const tcp = 25 + (v === 'http' || v === 'slowloris' ? 60 : v === 'syn' ? 70 : 0) * k, udp = 3 + (v === 'udp' ? 94 : 0) * k;
      return res(`Băng thông vào: ${fmt(m.bw)} Mbps · ${fmt(m.rps)} request/s HTTP\nTheo giao thức:\n  TCP  ${bar(tcp)} ${Math.round(tcp)}%\n  UDP  ${bar(udp)} ${Math.round(udp)}%  ${v === 'udp' && k > 0.1 ? '(đích cổng ngẫu nhiên, gói 1.400 byte)' : ''}\n  ICMP ${bar(2)} 2%\nCờ TCP: SYN ${fmt(m.halfOpen * 3 + 50)}/s · ACK ${fmt(m.rps * 4 + 120)}/s`);
    }
    if (c === 'monitor cpu') return res(`CPU ${Math.round(m.cpu)}% · RAM ${Math.round(m.ram)}% · load avg ${(m.cpu / 25).toFixed(2)}\nTiến trình:\n  nginx: worker   ${Math.round(m.cpu * 0.62)}%\n  php-fpm         ${Math.round(m.cpu * (A.vector === 'http' ? 0.3 : 0.1))}%\n  ksoftirqd/0     ${Math.round(m.cpu * (A.vector === 'syn' || A.vector === 'udp' ? 0.3 : 0.03))}%`);
    if (c === 'connections inspect') {
      const v = A.vector, live = v && remaining(s) > 0.2, src = v && !blockActive(s) ? A.ips : [ip(), ip(), ip()];
      return res(`Kết nối: ${fmt(m.conns)} ESTABLISHED · ${fmt(m.halfOpen)} SYN_RECV (half-open)\nThời gian giữ kết nối trung bình: ${v === 'slowloris' && live ? '214 s (request chưa gửi hết header)' : '1,8 s'}\nTop IP nguồn:\n` + src.slice(0, 4).map((x, i) => `  ${x.padEnd(16)} ${fmt((v && live ? [900, 760, 610, 540][i] : [12, 9, 7, 5][i]) * (v === 'udp' ? 0.1 : 1))} kết nối/phút`).join('\n'));
    }
    if (c === 'logs tail') {
      const v = A.vector, live = v === 'http' && remaining(s) > 0.2;
      const line = (x, p, ua, st) => `${x} - - "GET ${p} HTTP/1.1" ${st} "${ua}"`;
      const L = live ? A.ips.slice(0, 4).map(x => line(x, '/search?q=' + Math.random().toString(36).slice(2, 8), 'Mozilla/5.0 (compatible; LoadBot/2.1)', m.status === 'down' ? 503 : 200))
        : [line('198.19.4.20', '/', 'Mozilla/5.0 (Windows NT 10.0) Chrome/131', 200), line('198.19.9.77', '/san-pham/ao-thun', 'Mozilla/5.0 (iPhone) Safari/604', 200)];
      if (s.level === 'hard') { // nhiễu: bot tìm kiếm hợp lệ và khách thật lẫn vào
        L.splice(1, 0, line('66.249.66.' + (10 + Math.floor(Math.random() * 80)), '/sitemap.xml', 'Mozilla/5.0 (compatible; Googlebot/2.1)', 200), line('198.19.30.' + (2 + Math.floor(Math.random() * 200)), '/gio-hang', 'Mozilla/5.0 (Android 14) Chrome/131', 200));
        L.sort(() => Math.random() - 0.5);
      }
      return res(L.join('\n') + (v === 'slowloris' ? '\n(lỗi nginx: client timed out sending request headers ×' + fmt(m.conns / 3) + ')' : ''));
    }
    if (c === 'incident analyze') {
      throw new Error('Không có công cụ tự kết luận. Hãy tự đọc monitor traffic / connections inspect / logs tail và suy luận.');
      const ind = [];
      if (m.rps > 800) ind.push('Số request HTTP/s tăng vọt, nhiều request lặp cùng mẫu');
      if (m.halfOpen > 600) ind.push('Số kết nối SYN_RECV (half-open) bất thường');
      if (m.bw > 500 && m.rps < 400) ind.push('Băng thông gần bão hòa nhưng request HTTP không tăng');
      if (m.conns > 500 && m.rps < 200 && m.halfOpen < 300) ind.push('Nhiều kết nối mở lâu nhưng gần như không có request hoàn tất');
      if (m.cpu > 70) ind.push('CPU cao');
      if (s.level === 'medium' && ind.length > 1) ind.splice(1); // mức Vừa: chỉ thấy dấu hiệu nổi bật nhất
      return res(ind.length ? 'Dấu hiệu bất thường:\n  - ' + ind.join('\n  - ') + '\nHãy kiểm chứng bằng monitor traffic / connections inspect / logs tail rồi kết luận bằng incident declare <loại>.' : 'Chưa phát hiện dấu hiệu bất thường đáng kể.');
    }
    if (a[0] === 'incident' && a[1] === 'declare') {
      const v = a[2]; if (!VECTORS[v] || a.length !== 3) throw new Error('Dùng: incident declare <http|syn|udp|slowloris>');
      const w = s.wave;
      if (w && w.vector === v) { once(s, 'detect:' + w.id, 'defense', 20, `Xác định đúng ${VECTORS[v]} (đợt ${w.id})`, out); return res(`Đã ghi nhận kết luận: ${VECTORS[v]}. ` + (out.length ? 'Kết luận khớp với dữ liệu điều tra.' : 'Kết luận này đã được ghi nhận trước đó.')); }
      return res('Kết luận không khớp với dữ liệu điều tra. Hãy thu thập thêm bằng chứng.', { wrong: `Kết luận sai loại tấn công (${v})` });
    }
    const flag = (k, on, msg) => {
      const wrongPick = on && !D[k] && A.vector && MITIG[k] && MITIG[k][A.vector] >= 0.9;
      D[k] = on;
      if (wrongPick) return res(msg + `\n⚠ Biện pháp này không tác dụng với kiểu tấn công đang diễn ra.`, { wrong: `Áp biện pháp không khớp (${k})`, event: 'mitigation' });
      return res(msg + `\nHiệu lực tấn công còn lại: ~${Math.round(remaining(s) * 100)}%` + (on && COLLATERAL[k] ? '\nLưu ý: biện pháp này có thể ảnh hưởng người dùng thật nếu bật không đúng lúc.' : ''), { event: 'mitigation' }); };
    if (c === 'firewall status') return res(['ratelimit', 'syncookies', 'timeout', 'udpfilter', 'firewall'].map(k => `  ${k.padEnd(11)} ${D[k] ? 'BẬT' : 'tắt'}`).join('\n') + `\n  chặn IP     ${D.blocked.length ? D.blocked.length + ' IP' + (blockActive(s) ? ' (đang khớp nguồn tấn công)' : ' (không còn khớp nguồn nào)') : 'không'}`);
    if (c === 'firewall enable') return flag('firewall', true, 'Đã bật bộ lọc chung (drop gói sai định dạng, giới hạn ICMP).');
    if (c === 'firewall disable') return flag('firewall', false, 'Đã tắt bộ lọc chung.');
    if (a[0] === 'firewall' && a[1] === 'block') {
      const x = a[2]; if (a.length !== 3 || !/^\d{1,3}(\.\d{1,3}){3}$/.test(x || '')) throw new Error('Dùng: firewall block <ip> (lấy IP từ connections inspect / logs tail)');
      if (D.blocked.includes(x)) return res(`${x} đã nằm trong danh sách chặn.`);
      D.blocked = D.blocked.concat(x).slice(-30);
      if (!A.vector || !A.ips.includes(x)) return res(`Đã chặn ${x} — nhưng đây KHÔNG phải nguồn tấn công hiện tại (khách thật/bot hợp lệ bị chặn).`, { wrong: `Chặn nhầm IP ${x}`, event: 'mitigation' });
      const h = blockedHits(s);
      return res(`Đã chặn ${x}. Đã chặn đúng ${h}/5 nguồn chính` + (h >= 3 ? ` — chặn IP đang có tác dụng. Hiệu lực tấn công còn lại: ~${Math.round(remaining(s) * 100)}%` : ` — cần ít nhất 3 để có tác dụng.`), { event: 'mitigation' });
    }
    if (c === 'firewall unblock') { D.blocked = []; return res('Đã xóa danh sách chặn IP.'); }
    if (c === 'ratelimit set strict') return flag('ratelimit', true, 'Đã giới hạn 20 request/giây và 10 kết nối đồng thời mỗi IP.');
    if (c === 'ratelimit off') return flag('ratelimit', false, 'Đã tắt giới hạn request.');
    if (c === 'syncookies enable') return flag('syncookies', true, 'Đã bật net.ipv4.tcp_syncookies=1.');
    if (c === 'syncookies disable') return flag('syncookies', false, 'Đã tắt SYN cookies.');
    if (c === 'timeout set short') return flag('timeout', true, 'Đã đặt client_header_timeout 10s, keepalive_timeout 15s.');
    if (c === 'timeout set default') return flag('timeout', false, 'Đã trả timeout về mặc định (75s).');
    if (c === 'upstream filter udp') return flag('udpfilter', true, 'Nhà mạng đã áp ACL chặn UDP không cần thiết trước khi vào đường truyền.');
    if (c === 'upstream filter off') return flag('udpfilter', false, 'Đã gỡ ACL lọc UDP ở nhà mạng.');
    if (c === 'incident resolve') {
      const w = s.wave;
      if (m.status !== 'online') throw new Error('Dịch vụ chưa ổn định, chưa thể xác nhận khôi phục.');
      if (!w) return res('Không có sự cố nào đang mở.');
      if (!w.mitigated) throw new Error('Chưa có biện pháp giảm thiểu đúng cho đợt tấn công hiện tại.');
      once(s, 'restore:' + w.id, 'defense', 20, `Khôi phục dịch vụ (đợt ${w.id})`, out);
      return res(out.length ? `Đã xác nhận khôi phục dịch vụ cho đợt ${w.id}. Tiếp tục giám sát, đối phương có thể đổi chiến thuật.` : 'Đợt này đã được xác nhận khôi phục trước đó.');
    }
    if (c === 'report submit') {
      if (!Object.keys(s.awarded).some(k => k.startsWith('restore:'))) throw new Error('Cần khôi phục ít nhất một đợt tấn công trước khi nộp báo cáo.');
      once(s, 'report', 'defense', 10, 'Nộp báo cáo sự cố', out);
      return res(out.length ? 'Đã nộp báo cáo sự cố.' : 'Báo cáo đã được nộp trước đó.');
    }
  }
  throw new Error('Lệnh không được hỗ trợ hoặc không thuộc quyền của đội bạn. Gõ help để xem các lệnh.');
}

const LV = { online: ['ok', 'ONLINE'], degraded: ['warn', 'SUY GIẢM'], down: ['crit', 'NGỪNG HOẠT ĐỘNG'] };
// Dữ liệu mỗi đội được thấy: Attack chỉ biết mục tiêu từ bên ngoài, Defense thấy số liệu máy chủ.
function view(s, team) {
  const m = s.m, st = { lv: LV[m.status][0], text: LV[m.status][1] };
  if (team === 'attack') {
    const cd = Math.max(0, Math.ceil((s.attack.rotateAt - s.elapsed) / 1000));
    return { status: st, info: (m.status === 'down' ? 'Không phản hồi' : 'Độ trễ ~' + fmt(m.latency) + ' ms') + (s.attack.vector ? ` · Đang chạy ${VECTORS[s.attack.vector]} ${s.attack.level.toUpperCase()} (đợt ${s.wave.id})` : ' · Chưa tấn công') + (cd ? ` · Botnet hồi chiêu ${cd}s` : '') };
  }
  const pc = (v, max) => Math.round(v / max * 100);
  const metrics = [['CPU', Math.round(m.cpu) + '%', m.cpu], ['RAM', Math.round(m.ram) + '%', m.ram], ['BĂNG THÔNG', fmt(m.bw) + ' Mbps', pc(m.bw, LINK_MBPS)], ['KẾT NỐI', fmt(m.conns), pc(m.conns, MAX_CONNS)],
    ['REQUEST/S', fmt(m.rps), m.rps / 50], ['HALF-OPEN', fmt(m.halfOpen), m.halfOpen / 40], ['ĐỘ TRỄ', fmt(m.latency) + ' ms', m.latency / 20], ['PHỤC VỤ HỢP LỆ', Math.round(m.legit) + '%', m.legit >= 90 ? 10 : 100 - m.legit + 40]]
    .map(([label, val, pct]) => ({ label, val, pct: Math.max(0, Math.min(100, pct)) }));
  const flags = Object.assign({}, s.def, { blocked: s.def.blocked.length });
  const out = { status: st, metrics, series: s.series.slice(-90).map(p => [p.cpu, p.bw / 10, p.conns / 10.24]), flags };
  if (team === 'admin') {
    out.metrics = [metrics[0], metrics[2], metrics[3], metrics[7]];
    out.adminInfo = s.attack.vector ? `Đang tấn công: ${VECTORS[s.attack.vector]} · ${s.attack.level.toUpperCase()} · đợt ${s.wave.id} · hiệu lực còn lại ${Math.round(remaining(s) * 100)}%${s.wave.mitigated ? ' · đã giảm thiểu' : ''}` : 'Red Team chưa tấn công.';
    out.adminFlags = ['ratelimit', 'syncookies', 'timeout', 'udpfilter', 'firewall'].map(k => ({ label: k, on: !!s.def[k] })).concat([{ label: `chặn ${s.def.blocked.length} IP`, on: s.def.blocked.length > 0 }]);
  }
  return out;
}

const VOPT = Object.entries(VECTORS).map(([k, v]) => [k, v.split(' (')[0]]);
const meta = {
  legend: [['CPU %', '#ff777e'], ['Băng thông %', '#f5b94a'], ['Kết nối %', '#58a9ff']],
  attack: {
    heading: 'Web Server Overload', desc: 'Làm WEB-SERVER-01 ngừng phục vụ bằng tấn công từ chối dịch vụ mô phỏng, và né biện pháp phòng thủ của Blue Team.',
    target: ['WEB-SERVER-01 · shop.edu.lab', '10.10.10.20 (IP giả lập)'],
    tools: [
      { title: 'ATTACK TOOLKIT', items: [{ label: 'Target Scanner', sub: 'Trinh sát dịch vụ mở', cmd: 'target scan' }, { label: 'Probe', sub: 'Thử truy cập như người dùng', cmd: 'target status' },
        { form: 'Khởi chạy', cls: 'danger', cmd: 'traffic simulate {lv} {vec}', fields: [['lv', 'Cường độ', [['low', 'LOW'], ['medium', 'MEDIUM'], ['high', 'HIGH']], 'medium'], ['vec', 'Kiểu tấn công', VOPT]] },
        { label: 'Traffic Monitor', sub: 'Hiệu lực còn lại', cmd: 'traffic status' }, { label: 'Stop', sub: 'Dừng tấn công', cmd: 'traffic stop' },
        { label: 'Botnet', sub: 'Các IP nguồn', cmd: 'botnet status' }, { label: 'Rotate Botnet', sub: 'Đổi dải IP (hồi chiêu 45s)', cmd: 'botnet rotate' }] }],
    hints: [['Trinh sát', 'Quét dịch vụ trước. Ghi chú của bản quét cho biết máy chủ yếu ở đâu.'], ['Chọn vũ khí', 'Mỗi kiểu tấn công đánh vào một tài nguyên khác nhau: CPU, bảng kết nối nửa mở, băng thông, hay số kết nối đồng thời.'], ['Né phòng thủ', 'Bị chặn IP thì đổi dải botnet. Bị giảm thiểu đúng kiểu thì đổi sang kiểu tấn công khác.']]
  },
  defense: {
    heading: 'Giữ dịch vụ web', desc: 'Giữ WEB-SERVER-01 phục vụ người dùng thật: phát hiện, xác định, giảm thiểu tấn công và khôi phục dịch vụ.',
    tools: [
      { title: 'ĐIỀU TRA', items: [{ label: 'Server Status', sub: 'Tổng quan tài nguyên', cmd: 'server status' }, { label: 'Traffic Analyzer', sub: 'Lưu lượng theo giao thức', cmd: 'monitor traffic' },
        { label: 'Connections', sub: 'Kết nối và IP nguồn', cmd: 'connections inspect' }, { label: 'Access Log', sub: 'Log truy cập web', cmd: 'logs tail' },
        { label: 'Process', sub: 'CPU theo tiến trình', cmd: 'monitor cpu' },
        { form: 'Kết luận', cls: 'primary', cmd: 'incident declare {v}', fields: [['v', 'Kết luận loại tấn công', VOPT]] }], note: 'Kết luận sai bị trừ 5 điểm. Hãy thu thập bằng chứng trước.' },
      { title: 'GIẢM THIỂU', items: [{ tg: 'ratelimit', on: 'ratelimit set strict', off: 'ratelimit off', label: 'Rate Limiter', sub: 'Giới hạn request mỗi IP' },
        { tg: 'syncookies', on: 'syncookies enable', off: 'syncookies disable', label: 'SYN Cookies', sub: 'Chống cạn bảng half-open' },
        { tg: 'timeout', on: 'timeout set short', off: 'timeout set default', label: 'Short Timeout', sub: 'Cắt kết nối treo' },
        { tg: 'udpfilter', on: 'upstream filter udp', off: 'upstream filter off', label: 'Upstream Filter', sub: 'Nhà mạng lọc UDP' },
        { tg: 'firewall', on: 'firewall enable', off: 'firewall disable', label: 'Firewall', sub: 'Bộ lọc chung' },
        
        { label: '✓ Xác nhận khôi phục', sub: 'Khi dịch vụ đã ổn định', cmd: 'incident resolve', cls: 'ok' }, { label: 'Nộp báo cáo', sub: 'Sau khi đã khôi phục', cmd: 'report submit' }],
        note: 'Bật biện pháp không cần thiết làm người dùng thật bị ảnh hưởng (giảm "phục vụ hợp lệ").' }],
    hints: [['Phân biệt', 'HTTP flood làm tăng request/s; SYN flood làm đầy SYN_RECV; UDP flood ăn băng thông; Slowloris giữ nhiều kết nối lâu mà không xong request.']]
  }
};
const OBJ = {
  attack: [['scan', 'Trinh sát mục tiêu', 10], ['launch', 'Mở đợt tấn công (mỗi loại +5)', 5], ['impact', 'Làm dịch vụ suy giảm (mỗi đợt)', 15], ['down', 'Đánh sập dịch vụ (mỗi đợt)', 25], ['evade', 'Vượt chặn IP bằng đổi botnet (mỗi đợt)', 15], ['downtime', 'Duy trì dịch vụ sập (+2 mỗi 10 giây, tối đa 60)', 2]],
  defense: [['detect', 'Xác định đúng loại tấn công (mỗi đợt, sai −5)', 20], ['mitigate', 'Áp dụng biện pháp giảm thiểu đúng (mỗi đợt)', 20], ['restore', 'Xác nhận khôi phục dịch vụ (mỗi đợt)', 20], ['report', 'Nộp báo cáo sự cố', 10], ['uptime', 'Giữ dịch vụ ổn định khi bị tấn công (+2 mỗi 10 giây, tối đa 60)', 2]]
};
function fresh2(opts) { const s = fresh(opts); s.counters = { uptime: 0, downtime: 0 }; return s; }

// Lệnh chỉ đọc: chạy ngay, không cần đồng đội xác nhận
// Báo cáo phải kèm bằng chứng (engine giải đấu kiểm tra)
const EVIDENCE = { n: 2, usage: 'report submit <kiểu-tấn-công> <ip-nguồn>', note: 'Ví dụ: report submit udp 203.0.113.9 — kiểu tấn công đã xảy ra và một IP nguồn tấn công thật đọc được từ log.',
  check: (s, [v, x]) => !s.vectors.includes(v) ? `kiểu tấn công "${v}" không khớp với các đợt đã xảy ra` : !s.attack.ipsAll.includes(x) ? `${x} không phải nguồn tấn công` : true };
const READ = { attack: ['target info', 'target scan', 'target status', 'traffic status', 'botnet status'],
  defense: ['server status', 'monitor traffic', 'monitor cpu', 'connections inspect', 'logs tail', 'firewall status'] };
// Đội hoàn thành nhiệm vụ của chặng: Red đánh sập được dịch vụ, Blue khôi phục và nộp báo cáo
// Gợi ý bước tiếp cho Red (không tiết lộ biện pháp Blue vừa bật, chỉ dựa trên điều Red tự quan sát được)
function nextRed(s) {
  const A = s.attack, m = s.m;
  if (!A.scanned) return 'target scan — trinh sát xem mục tiêu đã chống sẵn kiểu tấn công nào';
  if (!A.vector) return 'traffic simulate high <http|syn|udp|slowloris> — chọn kiểu mà kết quả target scan cho thấy CHƯA được che chắn';
  if (s.pre && PROFILES[s.pre] === A.vector) return 'kiểu này đã bị chống sẵn (đọc lại target scan) — đổi kiểu bằng traffic simulate high <kiểu khác>';
  if (blockActive(s)) return 'botnet rotate — nguồn botnet đang bị chặn, đổi dải IP mới';
  if (remaining(s) < 0.4) return 'đòn hiện tại bị giảm mạnh (xem traffic status) — đổi kiểu bằng traffic simulate high <kiểu khác>';
  if (A.level !== 'high') return 'traffic simulate high ' + A.vector + ' — tăng cường độ lên HIGH để đánh sập';
  if (m.status === 'down') return 'giữ nguyên đợt để duy trì dịch vụ sập (+2 mỗi 10 giây); khi bị chặn thì botnet rotate hoặc đổi kiểu';
  return 'target status / traffic status — theo dõi tới khi mục tiêu sập';
}
// Gợi ý bước tiếp cho Blue: chỉ hướng dẫn đọc ở đâu, làm gì — không lộ đáp án của trận
function nextBlue(s) {
  const w = s.wave, aw = s.awarded, restored = Object.keys(aw).some(k => k.startsWith('restore:'));
  if (w && !aw['detect:' + w.id]) return 'monitor traffic, connections inspect, logs tail — xác định kiểu tấn công rồi incident declare <http|syn|udp|slowloris>';
  if (w && !aw['mitigate:' + w.id]) return 'chặn đúng kiểu: http → ratelimit set strict · syn → syncookies enable · udp → upstream filter udp · slowloris → timeout set short (thêm firewall block <ip> cho ≥ 3 IP nguồn)';
  if (w && !aw['restore:' + w.id]) return 'server status — khi dịch vụ ổn định trở lại thì incident resolve';
  if (restored && !aw.report) return 'report submit <kiểu-tấn-công> <ip-nguồn> — kiểu đã kết luận, IP đọc từ connections inspect / logs tail';
  if (!w && !restored) return 'server status / monitor traffic — theo dõi định kỳ. Chưa có tấn công thì đừng vội kết luận';
  return 'tiếp tục theo dõi server status — Red có thể đổi kiểu tấn công hoặc đổi botnet';
}
const done = (s, role) => role === 'attack' ? Object.keys(s.awarded).some(k => k.startsWith('down:')) : !!s.awarded.report;
module.exports = { EVIDENCE, READ, done, nextRed, nextBlue, id: 'dos', title: 'Tấn công từ chối dịch vụ (DoS)', summary: 'Red làm sập web bằng 4 kiểu DoS, Blue điều tra – giảm thiểu – khôi phục.', topic: 'Giám sát & phân tích lưu lượng, phòng chống DoS', fresh: fresh2, tick, run, view, meta, OBJ, HELP };
