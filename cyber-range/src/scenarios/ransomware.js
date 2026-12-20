// Bài lab mô phỏng: một máy nhiễm → lây lan nội bộ → mã hóa (ransomware). Hoàn toàn là số liệu giả trong trình
// phân tích lệnh, không có mã độc thật, không chạy lệnh hệ điều hành, không có kết nối mạng thật. Mọi "hành động
// tấn công" chỉ là con số điều khiển kịch bản ở mức tổng quát. Trọng tâm học tập: Blue Team phát hiện sớm,
// cô lập, cắt C2, chặn lây lan và khôi phục từ sao lưu.
// Chủ đề: giám sát EDR/log, ứng phó sự cố, phân đoạn mạng, sao lưu & khôi phục.
'use strict';
const C = require('./common');
const { fmt, once, penalty, steady } = C;

const HOSTS = 24;                       // tổng số máy trạm trong phân đoạn mô phỏng
const SPREAD = { fast: 3, slow: 1 };    // số máy nhiễm thêm mỗi nhịp 2 giây khi lây lan không bị chặn
const ENC_RATE = 6;                     // % dữ liệu bị mã hóa thêm mỗi nhịp khi đã kích hoạt
const EXTS = ['locked', 'edulock', 'crypt', 'enc7', 'vault', 'kraken'];
const C2_POOL = ['cdn-update-37.example', 'telemetry-sync-8.example', 'win-update-cache.example', 'cdn-assets-12.example', 'ntp-pool-sync.example'];

function fresh(opts) {
  return Object.assign(C.base(), { level: (opts && opts.level) || 'easy',
    atk: { mapped: false, c2: C.pick(C2_POOL), c2Seen: [], ext: C.pick(EXTS), c2up: false, foothold: false,
           spreading: null, infected: 0, encrypting: false, encrypted: 0,
           blocked: false, rotations: 0, rotateAt: 0 },
    // c2blocked: tên miền đang bị chặn (false = không chặn). Đổi C2 sang tên miền khác là né được.
    def: { edr: false, c2blocked: false, segmented: false, shares: true, backupVerified: false, isolated: 0 },
    counters: { contain: 0 }, served: 100, log: [], notes: 0
  });
}
// Vì sao lây lan bị chặn (chuỗi rỗng = vẫn lây được)
function blockedReason(s) {
  const d = s.def, a = s.atk;
  if (d.segmented) return 'segmented';    // phân đoạn mạng — chặn tận gốc, không né được
  if (!d.shares) return 'hardened';       // tắt chia sẻ quản trị / siết đặc quyền — chặn đường lây
  if (a.blocked) return 'c2_cut';         // mất kênh điều khiển — né được bằng đổi C2
  if (c2Matched(s)) return null;          // sẽ bị cắt C2 trong nhịp tới
  if (d.edr && a.spreading === 'fast') return 'edr'; // EDR bắt được lây lan ồn ào; lây lan SLOW lọt qua một phần
  return '';
}
const c2Matched = s => s.atk.c2up && (s.def.sinkhole || (!!s.def.c2blocked && s.def.c2blocked === s.atk.c2)); // sinkhole (lệnh ẩn Blue) bắt mọi tên miền mới
const isActive = s => !!s.atk.spreading || s.atk.encrypting;
// Số máy nhiễm chưa bị EDR cách ly (máy nhiễm sau lần cách ly cuối vẫn hoạt động)
const liveInfected = s => Math.max(0, s.atk.infected - (s.def.edr ? s.def.isolated : 0));
// Mã hóa còn đang mở rộng không
const encSpreading = s => s.atk.encrypting && !s.def.segmented && liveInfected(s) > 0;
function logLine(s, lvl, msg) {
  const t = new Date(Date.UTC(2026, 11, 2, 9, 0, 0) + s.elapsed).toISOString().slice(11, 19);
  s.log.push(`${t} [${lvl}] EDR: ${msg}`);
  if (s.log.length > 40) s.log.splice(0, s.log.length - 40);
}

function tick(s) {
  const out = [], alerts = [], A = s.atk, D = s.def;
  if (A.c2up && !A.blocked && c2Matched(s)) { // C2 vừa bị chặn: beacon không ra được, mất kênh điều khiển
    A.blocked = true; A.spreading = null;
    logLine(s, 'OK', `Firewall chặn beacon tới ${A.c2} — máy nhiễm mất kênh điều khiển.`);
    alerts.push({ level: 'ok', text: `Đã cắt C2 (${A.c2}). Việc lây lan tạm dừng cho tới khi kẻ tấn công đổi hạ tầng.` });
  } else if (A.c2up && !A.blocked && A.foothold && s.elapsed % 10000 === 0 && Math.random() < 0.5) {
    logLine(s, 'INFO', `Kết nối HTTPS đều đặn ~60s từ ${fmt(Math.max(1, liveInfected(s)))} máy tới ${A.c2} (tên miền mới đăng ký).`);
  }
  if (A.spreading && !blockedReason(s)) {
    // EDR đang bật vẫn làm chậm lây lan SLOW (một nửa số nhịp bị chặn)
    if (!(D.edr && Math.random() < 0.5)) {
      A.infected = Math.min(HOSTS, A.infected + SPREAD[A.spreading]);
      // FAST ồn ào: gần như nhịp nào cũng sinh cảnh báo. SLOW: thỉnh thoảng mới vượt ngưỡng.
      if (Math.random() < (A.spreading === 'fast' ? 0.8 : 0.25)) logLine(s, 'WARN', `Truy cập bất thường từ máy đã nhiễm tới ${fmt(2 + Math.floor(Math.random() * 6))} máy khác qua SMB (admin$).`);
      if (A.infected >= 6) once(s, 'spread6', 'attack', 10, `Lây lan ra ${A.infected} máy trong mạng nội bộ`, out);
    }
  }
  if (encSpreading(s)) {
    const before = A.encrypted;
    A.encrypted = Math.min(100, A.encrypted + ENC_RATE * (liveInfected(s) / HOSTS) * (D.canary ? 0.2 : 1)); // tệp mồi (lệnh ẩn Blue) phát hiện sớm
    if (before < 50 && A.encrypted >= 50) alerts.push({ level: 'crit', text: 'Hơn 50% dữ liệu đã bị mã hóa. Cần chặn ngay đường lây và chuẩn bị khôi phục.' });
    if (Math.random() < 0.5) logLine(s, 'CRIT', `Tiến trình lạ ghi đè hàng loạt tệp trên FILESRV-01 (đuôi .${A.ext}) — ${Math.round(A.encrypted)}% dữ liệu bị ảnh hưởng.`);
  }
  // dữ liệu/máy còn an toàn
  s.served = Math.max(0, 100 - Math.round(A.infected / HOSTS * 35) - Math.round(A.encrypted * 0.5));
  const active = isActive(s);
  const pressing = (A.spreading && !blockedReason(s)) || encSpreading(s);
  if (active && !pressing) steady(s, 'hold', 'defense', 2, 40, 'Giữ máy sạch khi đang bị tấn công', out);
  if (pressing) steady(s, 'press', 'attack', 2, 30, 'Duy trì lây lan / mã hóa', out);
  s.elapsed += C.TICK_MS;
  C.pushSeries(s, { inf: Math.round(A.infected / HOSTS * 100), enc: Math.round(A.encrypted), served: Math.round(s.served) });
  return { awards: out, alerts };
}

const HELP = {
  attack: [
    ['recon network', 'Lập bản đồ các máy trong mạng nội bộ (trinh sát)'],
    ['c2 setup', 'Dựng kênh điều khiển (C2) cho mã mô phỏng'],
    ['foothold establish', 'Có chỗ đứng ban đầu trên một máy'],
    ['spread start <fast|slow>', 'Bắt đầu lây lan sang các máy khác (fast dễ bị phát hiện hơn)'],
    ['spread status', 'Tiến độ lây lan'],
    ['spread stop', 'Dừng lây lan'],
    ['ransomware detonate', 'Kích hoạt mã hóa trên các máy đã nhiễm (mô phỏng)'],
    ['c2 rotate', 'Đổi hạ tầng C2 để né chặn (hồi chiêu 45 giây)'],
    ['clear', 'Xóa màn hình']
  ],
  defense: [
    ['edr alerts', 'Xem cảnh báo EDR gần nhất'],
    ['netflow c2', 'Xem lưu lượng ra ngoài nghi là beacon C2'],
    ['hosts status', 'Số máy sạch / nhiễm / đã cô lập và tỉ lệ mã hóa'],
    ['incident declare <ransomware|malware|normal>', 'Kết luận loại sự cố (sai bị trừ điểm)'],
    ['edr contain', 'EDR cách ly tiến trình độc trên các máy nhiễm'],
    ['c2 block <tên-miền> | c2 unblock', 'Chặn tên miền C2 tại firewall (chặn nhầm bị phạt; có thể bị né bằng đổi C2)'],
    ['network segment', 'Phân đoạn mạng, cắt đường lây lan (chặn tận gốc)'],
    ['shares harden | shares open', 'Tắt chia sẻ quản trị / siết đặc quyền, chặn đường lây'],
    ['backup verify', 'Kiểm tra sao lưu ngoại tuyến (cần trước khi khôi phục)'],
    ['incident resolve', 'Xác nhận đã khống chế và khôi phục'],
    ['report submit <tên-miền-c2> <đuôi-tệp|none>', 'Nộp báo cáo kèm bằng chứng (sai bị phạt)'],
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
    if (c === 'recon network') { A.mapped = true; once(s, 'recon', 'attack', 10, 'Lập bản đồ mạng nội bộ', out);
      return res(`Phân đoạn nội bộ 10.10.20.0/24 — ${HOSTS} máy trạm + 1 máy chủ tệp (FILESRV-01).\nChia sẻ quản trị (admin shares) đang MỞ giữa các máy — đường lây lan thuận lợi.`); }
    if (c === 'c2 setup') { if (!A.mapped) throw new Error('Chưa biết mạng. Chạy recon network trước.'); if (A.c2up) return res(`C2 đã dựng tại ${A.c2}.`); A.c2up = true; if (!A.c2Seen.includes(A.c2)) A.c2Seen.push(A.c2); once(s, 'c2', 'attack', 5, 'Dựng kênh điều khiển C2', out);
      return res(`Đã dựng C2 tại ${A.c2}. Máy nhiễm sẽ gửi beacon định kỳ về đây.`); }
    if (c === 'foothold establish') { if (!A.c2up) throw new Error('Cần dựng C2 trước (c2 setup).'); if (A.foothold) return res('Đã có chỗ đứng từ trước.'); A.foothold = true; A.infected = Math.max(1, A.infected); once(s, 'foothold', 'attack', 5, 'Có chỗ đứng ban đầu trên một máy', out);
      return res('Đã có chỗ đứng trên 1 máy trạm (bệnh nhân số 0). Sẵn sàng lây lan.'); }
    if (a[0] === 'spread') {
      if (a[1] === 'status') { const why = { segmented: 'mạng đã bị phân đoạn', hardened: 'chia sẻ quản trị đã bị tắt', edr: 'EDR chặn hành vi lây lan ồn ào (thử SLOW)' }[blockedReason(s)];
        return res(A.spreading ? `Đang lây lan (${A.spreading}) · ${A.infected}/${HOSTS} máy nhiễm${why ? ' · bị chặn: ' + why : ''}` : (A.blocked ? `Mất kênh C2 · ${A.infected}/${HOSTS} máy nhiễm — dùng c2 rotate để đổi hạ tầng.` : `${A.infected}/${HOSTS} máy nhiễm · chưa lây lan`)); }
      if (a[1] === 'stop') { if (!A.spreading) return res('Không có đợt lây lan nào đang chạy.'); A.spreading = null; return res('Đã dừng lây lan.', { event: 'attack-stop' }); }
      if (a[1] === 'start') { const mode = a[2]; if (!SPREAD[mode] || a.length !== 3) throw new Error('Dùng: spread start <fast|slow>');
        if (!A.foothold) throw new Error('Chưa có chỗ đứng. Chạy foothold establish trước.');
        if (A.blocked) throw new Error('Mất kênh C2. Dùng c2 rotate trước.');
        A.spreading = mode; s.waves = (s.waves || 0) + 1; once(s, 'launch', 'attack', 5, 'Bắt đầu lây lan nội bộ', out);
        logLine(s, 'WARN', `Nhiều kết nối SMB bất thường từ máy nhiễm (${mode === 'fast' ? 'dồn dập' : 'rải rác'}).`);
        return res(`Bắt đầu lây lan ở tốc độ ${mode.toUpperCase()} qua chia sẻ nội bộ.\n${mode === 'fast' ? 'Nhanh nhưng dễ bị EDR phát hiện.' : 'Chậm, khó bị ngưỡng cảnh báo bắt.'}`, { event: 'attack-launch' }); }
    }
    if (c === 'ransomware detonate') {
      if (A.infected < 4) throw new Error('Quá ít máy nhiễm để kích hoạt (cần ít nhất 4 máy).');
      if (A.encrypting) return res('Đã kích hoạt mã hóa trước đó.');
      if (A.blocked) throw new Error('Mất kênh C2, không gửi được lệnh kích hoạt. Dùng c2 rotate trước.');
      A.encrypting = true; once(s, 'detonate', 'attack', 25, `Kích hoạt mã hóa trên ${A.infected} máy đã nhiễm (mô phỏng)`, out);
      logLine(s, 'CRIT', `Hàng loạt tệp bị đổi đuôi và ghi lại trên ${A.infected} máy — nghi ransomware.`);
      return res(`Đã kích hoạt mã hóa trên ${A.infected} máy. Dữ liệu bắt đầu bị mã hóa (mô phỏng).` + (liveInfected(s) < A.infected ? `\n(${A.infected - liveInfected(s)} máy đã bị EDR cách ly, không tham gia mã hóa.)` : '') + (D.segmented ? '\n(Mạng đã phân đoạn: mã hóa không lan ra máy chủ tệp.)' : ''), { event: 'attack-launch' });
    }
    if (a[0] === 'c2' && a[1] === 'rotate') { if (!A.c2up) throw new Error('Chưa có C2 để đổi. Chạy c2 setup trước.'); if (s.elapsed < A.rotateAt) throw new Error(`Đang hồi chiêu, còn ${Math.ceil((A.rotateAt - s.elapsed) / 1000)} giây.`);
      const wasCut = A.blocked; A.c2 = C.pick(C2_POOL.filter(d => d !== A.c2 && d !== D.c2blocked)); A.c2Seen.push(A.c2); A.blocked = false; A.rotations++; A.rotateAt = s.elapsed + 45000;
      if (wasCut && !D.sinkhole) once(s, 'evade:' + A.rotations, 'attack', 15, 'Né chặn bằng cách đổi hạ tầng C2', out);
      return res(`Đã đổi C2 sang ${A.c2}.` + (wasCut ? ' Firewall cũ không còn khớp.' : '') + ((D.segmented || !D.shares) ? '\n(Lây lan vẫn bị chặn do mạng đã phân đoạn/siết chia sẻ.)' : '')); }
  }

  if (team === 'defense') {
    const active = isActive(s);
    if (c === 'edr alerts') {
      const L = s.log.slice(-14);
      if (s.level === 'hard') { const t = new Date(Date.UTC(2026, 11, 2, 9, 0, 0) + s.elapsed).toISOString().slice(11, 19);
        L.push(`${t} [WARN] EDR: TiWorker.exe ghi 2.300 tệp trong C:\\Windows\\WinSxS (cập nhật hệ điều hành)`, `${t} [INFO] EDR: backup-agent đọc hàng loạt tệp trên FILESRV-01 (lịch sao lưu 09:00)`); L.sort(); }
      return res(L.length ? L.join('\n') : 'Chưa có cảnh báo EDR nào.');
    }
    if (c === 'netflow c2') {
      const rows = [[`telemetry.${'edu.lab'}`, 'nội bộ, rải rác theo người dùng', '1,2 MB'], ['cdn.edu-assets.example', 'khi mở web nội bộ', '34 MB']];
      if (A.c2up) rows.push([A.c2, `đều đặn ~60s từ ${fmt(Math.max(1, liveInfected(s)))} máy`, '0,3 MB']);
      if (s.level === 'hard') rows.push(['ocsp.pki-check.example', 'đều ~300s từ mọi máy (kiểm tra chứng thư)', '0,1 MB']);
      rows.sort(() => Math.random() - 0.5);
      return res('Đích ra ngoài 10 phút gần nhất (tên miền · chu kỳ · dung lượng):\n' + rows.map(r => `  ${r[0].padEnd(24)} ${r[1].padEnd(44)} ${r[2]}`).join('\n') + (D.c2blocked ? `\nĐang chặn tại firewall: ${D.c2blocked}` : '') + '\nChặn bằng: c2 block <tên miền>');
    }
    if (c === 'netflow c2') return res(A.c2up ? `Lưu lượng ra ngoài nghi beacon:\n  Đích: ${A.c2} (tên miền mới đăng ký, ít danh tiếng)\n  Chu kỳ đều ~60s từ ${fmt(A.infected)} máy nội bộ\n  Trạng thái: ${A.blocked ? 'đã bị chặn' : 'CHƯA chặn'}` + (D.c2blocked && D.c2blocked !== A.c2 ? `\n  Lưu ý: firewall đang chặn ${D.c2blocked}, nhưng beacon đã chuyển sang tên miền mới.` : '') : 'Không thấy beacon ra ngoài bất thường.');
    if (c === 'hosts status') return res(`Phân đoạn 10.10.20.0/24 (${HOSTS} máy):\n  Nhiễm   : ${fmt(A.infected)}\n  Đã cô lập: ${fmt(D.edr ? Math.min(D.isolated, A.infected) : 0)}\n  Sạch    : ${fmt(Math.max(0, HOSTS - A.infected))}\n  Dữ liệu đã mã hóa: ${Math.round(A.encrypted)}%\n  Chia sẻ quản trị: ${D.shares ? 'MỞ' : 'đã tắt'} · Phân đoạn mạng: ${D.segmented ? 'CÓ' : 'chưa'}`);
    if (a[0] === 'incident' && a[1] === 'declare') {
      const v = a[2]; if (!['ransomware', 'malware', 'normal'].includes(v) || a.length !== 3) throw new Error('Dùng: incident declare <ransomware|malware|normal>');
      const ransom = A.encrypting || A.encrypted > 0, malware = !ransom && A.infected > 0;
      if ((ransom && v === 'ransomware') || (malware && v === 'malware')) { once(s, 'detect', 'defense', 20, 'Xác định đúng loại sự cố', out); return res(`Kết luận khớp dữ liệu: ${v === 'ransomware' ? 'đây là ransomware đang mã hóa dữ liệu.' : 'mã độc đang lây lan nội bộ (chưa mã hóa).'}`); }
      if (v === 'normal' && !ransom && !malware) return res('Đúng: hiện chưa có dấu hiệu tấn công.');
      return res('Kết luận chưa khớp với cảnh báo. Hãy xem edr alerts / netflow c2 / hosts status.', { wrong: `Kết luận sai loại sự cố (${v})` });
    }
    const act = (msg, evt) => res(msg + (active ? `\nSự cố hiện tại: ${(A.spreading && blockedReason(s) === '') || encSpreading(s) ? 'vẫn đang lây lan/mã hóa' : 'lây lan đã bị chặn'}.` : ''), evt ? { event: 'mitigation' } : {});
    const mitig = (reason) => { if (active || A.infected > 0) once(s, 'mitigate', 'defense', 20, reason, out); };
    if (c === 'edr contain') { D.edr = true; D.isolated = A.infected; mitig('EDR cách ly tiến trình độc trên máy nhiễm');
      return act(`Đã cách ly tiến trình độc trên ${A.infected} máy nhiễm. EDR sẽ chặn hành vi lây lan ồn ào.\nLưu ý: máy bị nhiễm SAU lần cách ly này vẫn hoạt động — chạy lại edr contain hoặc phân đoạn mạng.`, 1); }
    if (a[0] === 'c2' && a[1] === 'block') {
      { // mọi mức: phải tự chỉ ra đúng tên miền từ netflow
        const dom = a[2]; if (!dom || a.length !== 3) throw new Error('Dùng: c2 block <tên miền> (xem netflow c2)');
        D.c2blocked = dom;
        if (!A.c2up || dom !== A.c2) return res(`Đã chặn ${dom} tại firewall — nhưng đây không phải kênh điều khiển, dịch vụ hợp lệ bị ảnh hưởng.`, { wrong: `Chặn nhầm tên miền ${dom}`, event: 'mitigation' });
        mitig('Chặn C2 tại firewall, cắt kênh điều khiển'); return act('Đã chặn ' + dom + ' tại firewall.', 1);
      }
      if (!A.c2up) throw new Error('Chưa thấy tên miền C2 nào. Xem netflow c2 trước.');
      D.c2blocked = A.c2; mitig('Chặn C2 tại firewall, cắt kênh điều khiển'); return act('Đã chặn ' + A.c2 + ' tại firewall. (Kẻ tấn công có thể đổi C2 để né.)', 1); }
    if (a[0] === 'c2' && a[1] === 'unblock') { D.c2blocked = false; return act('Đã bỏ chặn C2.'); }
    if (c === 'network segment') { D.segmented = true; mitig('Phân đoạn mạng, cắt đường lây lan tận gốc'); return act('Đã phân đoạn mạng (VLAN cách ly). Máy nhiễm không thể với tới máy khác — lây lan dừng, mã hóa không mở rộng.', 1); }
    if (c === 'shares harden') { D.shares = false; mitig('Tắt chia sẻ quản trị / siết đặc quyền, chặn đường lây'); return act('Đã tắt admin shares và siết đặc quyền. Đường lây lan chính bị chặn.', 1); }
    if (c === 'shares open') { D.shares = true; return act('Đã mở lại chia sẻ quản trị (không khuyến nghị khi đang có sự cố).'); }
    if (c === 'backup verify') { if (D.backupVerified) return res('Sao lưu đã được kiểm tra trước đó.'); D.backupVerified = true; return res('Đã kiểm tra sao lưu ngoại tuyến: bản sao gần nhất còn nguyên vẹn, tách khỏi mạng. Sẵn sàng khôi phục.'); }
    if (c === 'incident resolve') {
      if (A.spreading && !blockedReason(s)) throw new Error('Mã độc vẫn đang lây lan, chưa thể xác nhận khống chế.');
      if (encSpreading(s)) throw new Error('Mã hóa vẫn đang diễn ra trên máy chưa bị cách ly. Phân đoạn mạng hoặc chạy lại edr contain trước.');
      if (!Object.keys(s.awarded).some(k => k.startsWith('mitigate'))) throw new Error('Chưa áp dụng biện pháp khống chế nào.');
      if (A.encrypted > 0 && !D.backupVerified) throw new Error('Đã có dữ liệu bị mã hóa. Hãy kiểm tra sao lưu (backup verify) trước khi xác nhận khôi phục.');
      const lost = Math.round(A.encrypted);
      A.encrypting = false; A.encrypted = 0; once(s, 'restore', 'defense', 20, 'Khống chế lây lan và xác nhận khôi phục', out);
      return res('Đã khống chế sự cố và xác nhận khôi phục.' + (lost ? ` Khôi phục ${lost}% dữ liệu bị mã hóa từ sao lưu ngoại tuyến.` : '') + '\nCác máy nhiễm cần được cài lại sạch. Tiếp tục theo dõi C2 phòng kẻ tấn công quay lại.', { event: 'mitigation' });
    }
    if (c === 'report submit') { if (!Object.keys(s.awarded).some(k => k.startsWith('restore'))) throw new Error('Cần khống chế xong sự cố trước khi nộp báo cáo.'); once(s, 'report', 'defense', 10, 'Nộp báo cáo sự cố', out); return res('Đã nộp báo cáo sự cố.'); }
  }
  throw new Error(C.NOPE);
}

function view(s, team) {
  const A = s.atk, enc = encSpreading(s), lv = enc ? 'crit' : (A.spreading && !blockedReason(s)) || A.infected > 0 ? 'warn' : 'ok';
  const st = { lv, text: enc ? 'ĐANG BỊ MÃ HÓA' : A.spreading && !blockedReason(s) ? 'ĐANG LÂY LAN' : A.encrypting ? 'MÃ HÓA ĐÃ BỊ KHỐNG CHẾ' : A.infected > 0 ? 'CÓ MÁY NHIỄM' : 'AN TOÀN' };
  if (team === 'attack') {
    const cd = Math.max(0, Math.ceil((A.rotateAt - s.elapsed) / 1000));
    return { status: st, info: (A.spreading ? `Lây lan (${A.spreading}) · ${A.infected}/${HOSTS} nhiễm` : A.infected > 1 ? `${A.infected}/${HOSTS} nhiễm` : A.foothold ? 'Đã có chỗ đứng' : 'Chưa xâm nhập') + (A.encrypting ? ` · mã hóa ${Math.round(A.encrypted)}%` : '') + (blockedReason(s) ? ' · bị chặn' : '') + (cd ? ` · đổi C2 sau ${cd}s` : '') };
  }
  const metrics = [
    { label: 'MÁY NHIỄM', val: A.infected + '/' + HOSTS, pct: Math.min(100, A.infected / HOSTS * 100) },
    { label: 'DỮ LIỆU MÃ HÓA', val: Math.round(A.encrypted) + '%', pct: A.encrypted },
    { label: 'BEACON C2', val: A.c2up ? (A.blocked ? 'đã chặn' : 'HOẠT ĐỘNG') : '—', pct: A.c2up && !A.blocked ? 90 : 10 },
    { label: 'MÁY/DỮ LIỆU AN TOÀN', val: Math.round(s.served) + '%', pct: s.served >= 90 ? 8 : 100 - s.served + 40 }
  ];
  const flags = { edr: s.def.edr, c2blocked: !!s.def.c2blocked, segmented: s.def.segmented, hardened: !s.def.shares };
  const o = { status: st, metrics, series: s.series.slice(-90).map(p => [p.inf, p.enc, p.served]), flags };
  if (team === 'admin') {
    o.adminInfo = A.encrypting ? `Red ĐANG MÃ HÓA (${Math.round(A.encrypted)}%), ${A.infected}/${HOSTS} máy nhiễm${blockedReason(s) ? ', lây lan đã bị chặn' : ''}.` : A.spreading ? `Red đang lây lan (${A.spreading}), ${A.infected}/${HOSTS} máy${blockedReason(s) ? ', đang bị chặn' : ''}.` : A.infected > 1 ? `${A.infected} máy nhiễm, chưa lây tiếp.` : A.foothold ? 'Red đã có chỗ đứng.' : 'Chưa có hoạt động.';
    o.adminFlags = [['EDR cách ly', s.def.edr], ['chặn C2', !!s.def.c2blocked && s.def.c2blocked === A.c2], ['phân đoạn mạng', s.def.segmented], ['siết chia sẻ', !s.def.shares], ['sao lưu đã kiểm', s.def.backupVerified]].map(([label, on]) => ({ label, on }));
  }
  return o;
}

const meta = {
  legend: [['Máy nhiễm %', '#ff777e'], ['Dữ liệu mã hóa %', '#f5b94a'], ['An toàn %', '#58a9ff']],
  attack: {
    heading: 'Ransomware & lây lan nội bộ', desc: 'Từ một máy nhiễm, lây lan qua chia sẻ nội bộ rồi kích hoạt mã hóa trên nhiều máy (mô phỏng). Né biện pháp ứng phó của Blue Team.',
    target: ['Phân đoạn nội bộ', '10.10.20.0/24 · ' + HOSTS + ' máy + FILESRV-01'],
    tools: [{ title: 'XÂM NHẬP', items: [{ label: 'Recon mạng', sub: 'Lập bản đồ máy nội bộ', cmd: 'recon network' }, { label: 'Dựng C2', sub: 'Kênh điều khiển', cmd: 'c2 setup' }, { label: 'Chỗ đứng', sub: 'Nhiễm máy đầu tiên', cmd: 'foothold establish' }] },
      { title: 'LÂY LAN & MÃ HÓA (MÔ PHỎNG)', items: [
        { form: 'Bắt đầu lây lan', cls: 'danger', cmd: 'spread start {mode}', fields: [['mode', 'Tốc độ', [['fast', 'FAST (dễ bị bắt)'], ['slow', 'SLOW (lén hơn)']], 'fast']] },
        { label: 'Trạng thái', sub: 'Tiến độ lây lan', cmd: 'spread status' }, { label: 'Dừng', sub: 'Dừng lây lan', cmd: 'spread stop' },
        { label: 'Kích hoạt mã hóa', sub: 'Khi đã nhiễm đủ máy', cmd: 'ransomware detonate', cls: 'danger' },
        { label: 'Đổi C2', sub: 'Né chặn (hồi chiêu 45s)', cmd: 'c2 rotate' }] }],
    hints: [['Trình tự', 'Trinh sát → C2 → chỗ đứng → lây lan. Nhiễm đủ nhiều máy rồi mới kích hoạt mã hóa để thiệt hại lớn.'],
      ['Nhanh hay lén', 'FAST lây nhanh, sinh nhiều cảnh báo và bị EDR chặn hẳn. SLOW ít cảnh báo hơn và vẫn lọt qua EDR một phần.'],
      ['Bị chặn', 'Nếu bị chặn C2, dùng c2 rotate. Nhưng nếu Blue phân đoạn mạng hoặc tắt chia sẻ quản trị thì không còn đường lây.']]
  },
  defense: {
    heading: 'Ứng phó ransomware', desc: 'Phát hiện sớm qua EDR và lưu lượng C2, kết luận đúng loại sự cố, cô lập máy nhiễm, cắt C2, phân đoạn mạng và khôi phục từ sao lưu.',
    tools: [{ title: 'ĐIỀU TRA', items: [{ label: 'EDR Alerts', sub: 'Cảnh báo tiến trình/hành vi', cmd: 'edr alerts' }, { label: 'Netflow C2', sub: 'Beacon ra ngoài', cmd: 'netflow c2' }, { label: 'Hosts Status', sub: 'Nhiễm/cô lập/mã hóa', cmd: 'hosts status' },
      { form: 'Kết luận', cls: 'primary', cmd: 'incident declare {v}', fields: [['v', 'Loại sự cố', [['ransomware', 'Ransomware'], ['malware', 'Mã độc lây lan'], ['normal', 'Bình thường']]]] }], note: 'Kết luận sai bị trừ 5 điểm. Đang mã hóa = ransomware; mới lây lan = mã độc.' },
      { title: 'KHỐNG CHẾ & KHÔI PHỤC', items: [
        { tg: 'edr', on: 'edr contain', off: 'edr contain', label: 'EDR cách ly', sub: 'Cách ly tiến trình độc' },
        { tg: 'c2blocked', on: 'c2 block', off: 'c2 unblock', label: 'Chặn C2', sub: 'Cắt kênh điều khiển (né được)' },
        { tg: 'segmented', on: 'network segment', off: 'network segment', label: 'Phân đoạn mạng', sub: 'Chặn lây lan tận gốc' },
        { tg: 'hardened', on: 'shares harden', off: 'shares open', label: 'Siết chia sẻ', sub: 'Tắt admin shares' },
        { label: 'Kiểm tra sao lưu', sub: 'Trước khi khôi phục', cmd: 'backup verify' },
        { label: '✓ Xác nhận khôi phục', sub: 'Khi đã khống chế', cmd: 'incident resolve', cls: 'ok' }, { label: 'Nộp báo cáo', sub: 'Sau khi xử lý', cmd: 'report submit' }],
        note: 'EDR chỉ cách ly máy đã nhiễm tại thời điểm chạy; máy nhiễm sau đó cần chạy lại. Phải kiểm tra sao lưu trước khi xác nhận khôi phục nếu đã có dữ liệu bị mã hóa.' }],
    hints: [['Dấu hiệu sớm', 'Beacon đều đặn ra tên miền lạ + nhiều kết nối SMB bất thường giữa các máy = mã độc đang lây lan. Chặn trước khi nó kịp mã hóa.'],
      ['Nguy hiểm nhất', 'Khi đã "detonate", dữ liệu bị mã hóa dần. Phân đoạn mạng để ngăn lan rộng rồi khôi phục từ sao lưu ngoại tuyến.'],
      ['Chặn tận gốc', 'Chặn C2 chỉ tạm thời (kẻ tấn công đổi C2). Phân đoạn mạng hoặc tắt chia sẻ quản trị mới cắt được đường lây.']]
  }
};
const OBJ = {
  attack: [['recon', 'Lập bản đồ mạng nội bộ', 10], ['c2', 'Dựng kênh điều khiển C2', 5], ['foothold', 'Có chỗ đứng ban đầu', 5], ['launch', 'Bắt đầu lây lan nội bộ', 5], ['spread6', 'Lây ra từ 6 máy trở lên', 10], ['detonate', 'Kích hoạt mã hóa (mô phỏng)', 25], ['evade', 'Né chặn bằng đổi C2 (mỗi lần)', 15], ['press', 'Duy trì lây lan/mã hóa (+2 mỗi 10 giây, tối đa 30)', 2]],
  defense: [['detect', 'Xác định đúng loại sự cố', 20], ['mitigate', 'Áp dụng biện pháp khống chế đúng', 20], ['restore', 'Khống chế & xác nhận khôi phục', 20], ['report', 'Nộp báo cáo sự cố', 10], ['hold', 'Giữ máy sạch khi bị tấn công (+2 mỗi 10 giây, tối đa 40)', 2]]
};

const EVIDENCE = { n: 2, usage: 'report submit <tên-miền-c2> <đuôi-tệp|none>', note: 'Ví dụ: report submit cdn-assets-12.example crypt — tên miền C2 (netflow c2) và đuôi tệp bị mã hóa (edr alerts), ghi none nếu chưa bị mã hóa.',
  check: (s, [d, e]) => !s.atk.c2Seen.includes(d) ? `${d} không phải tên miền C2` : ((s.atk.encrypting || s.atk.encrypted > 0) ? e.replace(/^\./, '') !== s.atk.ext : e !== 'none') ? `đuôi tệp "${e}" không đúng` : true };
const READ = { attack: ['recon network', 'spread status'], defense: ['edr alerts', 'netflow c2', 'hosts status'] };
// Gợi ý bước tiếp cho Red (không tiết lộ cụ thể Blue đã làm gì)
function nextRed(s) {
  const A = s.atk;
  if (A.encrypting) return '';
  if (!A.mapped) return 'recon network — lập bản đồ mạng nội bộ';
  if (!A.c2up) return 'c2 setup — dựng kênh điều khiển C2';
  if (!A.foothold) return 'foothold establish — chiếm chỗ đứng trên máy đầu tiên';
  if (A.blocked) return 'c2 rotate — mất kênh C2, đổi hạ tầng mới';
  if (A.infected >= 4) return 'ransomware detonate — đã đủ ≥ 4 máy nhiễm, kích hoạt mã hóa' + (A.infected < 6 && A.spreading ? ' (lây tới 6 máy trước thì được thêm điểm)' : '');
  if (!A.spreading) return 'spread start <fast|slow> — bắt đầu lây lan (fast nhanh nhưng dễ bị EDR bắt)';
  if (blockedReason(s)) return 'lây lan đang bị chặn (xem spread status) — thử spread start slow hoặc c2 rotate';
  return 'spread status — chờ đủ 4 máy nhiễm rồi ransomware detonate';
}
// Gợi ý bước tiếp cho Blue: chỉ hướng dẫn đọc ở đâu, làm gì — không lộ đáp án của trận
function nextBlue(s) {
  const A = s.atk, D = s.def, aw = s.awarded; const mitigated = Object.keys(aw).some(k => k.startsWith('mitigate'));
  if (aw.report) return '';
  if (!A.c2up && !A.infected) return 'edr alerts / netflow c2 — theo dõi định kỳ. Chưa có dấu hiệu thì đừng vội kết luận';
  if (!aw.detect) return 'netflow c2 + edr alerts — beacon đều đặn ra tên miền lạ và SMB bất thường giữa các máy. Chưa có tệp bị mã hóa → incident declare malware; đã có tệp bị đổi đuôi/mã hóa → incident declare ransomware';
  if (!mitigated) return 'network segment hoặc shares harden (cắt đường lây tận gốc), edr contain (cách ly máy nhiễm), c2 block <tên-miền> đọc từ netflow c2';
  if (!aw.restore) return A.encrypted > 0 && !D.backupVerified ? 'backup verify — đã có dữ liệu bị mã hóa, phải kiểm tra sao lưu trước khi khôi phục' : 'hosts status rồi incident resolve — khi lây lan và mã hóa đã dừng (máy nhiễm mới thì chạy lại edr contain)';
  return 'report submit <tên-miền-c2> <đuôi-tệp|none> — C2 đọc ở netflow c2, đuôi tệp ở edr alerts (none nếu chưa bị mã hóa)';
}
const done = (s, role) => role === 'attack' ? !!s.awarded.detonate : !!s.awarded.report;
module.exports = { EVIDENCE, READ, done, nextRed, nextBlue, id: 'ransomware', title: 'Ransomware & lây lan nội bộ', summary: 'Red lây lan nội bộ rồi mã hóa (mô phỏng); Blue phát hiện qua EDR/C2, cô lập, phân đoạn mạng và khôi phục.', topic: 'Giám sát EDR, ứng phó sự cố, phân đoạn mạng, sao lưu & khôi phục', fresh, tick, run, view, meta, OBJ, HELP };
