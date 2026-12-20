// Bài lab mô phỏng: chiến dịch phishing → chiếm tài khoản. Hoàn toàn là số liệu giả trong trình phân tích lệnh,
// không gửi email thật, không chạy lệnh hệ điều hành, không có kết nối mạng thật. Trọng tâm: Blue Team phát hiện và xử lý.
// Chủ đề: an ninh email (SPF/DKIM/DMARC), phát hiện đăng nhập bất thường, quản lý phiên & xác thực đa yếu tố.
'use strict';
const C = require('./common');
const { fmt, once, penalty, steady } = C;

// Mẫu email mồi: ctr = tỉ lệ người nhận bấm vào (chỉ là con số điều khiển kịch bản, không phải nội dung thật).
const LURE = {
  generic: { ctr: 0.12, name: 'Thông báo chung' },
  invoice: { ctr: 0.28, name: 'Hóa đơn/chuyển khoản' },
  reset:   { ctr: 0.40, name: 'Yêu cầu đổi mật khẩu CNTT' }
};
const RATE = { small: 8, wide: 25 };   // số email gửi mỗi nhịp 2 giây
const COMPANY = 'edu.lab';

const DOMAINS = ['edu-secure-login.example', 'edu-verify.example', 'secure-edu-login.example', 'edu-mail-support.example', 'login-edu.example', 'edu-1ab.example', 'edulab-portal.example', '3du-lab.example'];
const VICTIMS = ['nhansu', 'le.tran', 'ketoan2', 'kinhdoanh', 'thu.ngan', 'kho.hang', 'marketing'];
function freshPh(opts) { const s = fresh(opts); s.atk.domainsAll = [s.atk.srcDomain]; return s; }
function fresh(opts) {
  return Object.assign(C.base(), { level: (opts && opts.level) || 'easy',
    atk: { srcDomain: C.pick(DOMAINS), domainsAll: [], victim: C.pick(VICTIMS), reconned: false, lure: null, domainReg: false,
           sending: null, delivered: 0, clicked: 0, submitted: 0, usedSession: false,
           blocked: false, rotations: 0, rotateAt: 0 },
    def: { senderblock: false, dmarc: false, mfa: false, revoked: false },
    counters: { contain: 0 }, served: 100, log: [], notes: 0
  });
}
// Vì sao chiến dịch không phát tán được (chuỗi rỗng = vẫn đang phát tán)
function blockedReason(s) {
  if (s.def.dmarc) return 'dmarc';        // DMARC reject chặn thư giả mạo tên miền công ty — không né được
  if (s.atk.blocked) return 'sender';     // cổng thư chặn người gửi — né được bằng đổi tên miền
  return '';
}
// Gợi ý bước tiếp cho Red, dựa trên tiến độ hiện tại
function nextRed(s) {
  const A = s.atk;
  if (!A.reconned) return 'recon targets — thu thập email mục tiêu';
  if (!A.lure) return 'lure craft <generic|invoice|reset> — soạn email mồi (reset có tỉ lệ bấm cao nhất)';
  if (!A.domainReg && !A.sending) return 'domain register — đăng ký tên miền giả để đặt trang đăng nhập';
  if (!A.sending && !A.usedSession) return 'campaign send <small|wide> — phát tán chiến dịch';
  if (A.usedSession) return '';
  if (A.submitted >= 2 && !blockedReason(s)) return 'session use — đã đủ thông tin đăng nhập, chiếm tài khoản ngay trước khi Blue bật MFA';
  if (blockedReason(s)) return 'domain rotate — thư đang bị chặn, thử đổi tên miền gửi để né' + (A.submitted >= 2 ? ' (hoặc session use vì đã có thông tin đăng nhập)' : '');
  if (A.submitted >= 2) return 'session use — đã đủ thông tin đăng nhập, chiếm tài khoản ngay trước khi Blue bật MFA';
  return 'campaign status — chờ vài giây tới khi "Nhập TT" ≥ 2 rồi gõ session use';
}
function logLine(s, msg) {
  const t = new Date(Date.UTC(2026, 11, 2, 9, 0, 0) + s.elapsed).toISOString().slice(11, 19);
  s.log.push(`${t} mail-gw: ${msg}`);
  if (s.log.length > 40) s.log.splice(0, s.log.length - 40);
}

function tick(s) {
  const out = [], alerts = [], A = s.atk, D = s.def;
  if (A.sending && A.lure) {
    const reason = blockedReason(s);
    if (!reason) {
      A.delivered += RATE[A.sending];
      const nc = Math.round(RATE[A.sending] * LURE[A.lure].ctr * (D.aware ? 0.5 : 1)); // lệnh ẩn Blue: nhân viên được nhắc cảnh giác
      A.clicked += nc;
      const ns = Math.round(nc * (D.rewrite ? 0.15 : 0.5)); // lệnh ẩn Blue: link được quét trước khi mở
      if (ns > 0 && !A.usedSession) {
        A.submitted += ns;
        if (Math.random() < 0.7) logLine(s, `nhận ${fmt(RATE[A.sending])} thư từ ${A.srcDomain} (giả mạo @${COMPANY}), SPF=fail DKIM=none`);
        if (A.submitted >= 2 && !s.awarded['harvest']) {
          once(s, 'harvest', 'attack', 10, 'Thu được thông tin đăng nhập từ người dùng (mô phỏng)', out);
          alerts.push({ level: 'warn', text: `Có người dùng đã nhập thông tin vào trang giả mạo (${A.srcDomain}).` });
        }
      }
    }
  }
  // tài khoản an toàn: giảm theo số thông tin bị lộ và khi có phiên bị chiếm
  let served = 100 - Math.min(40, A.submitted * 2) - (A.usedSession ? 30 : 0);
  s.served = Math.max(0, served);
  const active = !!A.sending;
  if (active && blockedReason(s)) steady(s, 'hold', 'defense', 2, 40, 'Giữ tài khoản an toàn khi đang bị tấn công', out);
  if (active && !blockedReason(s) && !A.usedSession) steady(s, 'press', 'attack', 2, 30, 'Duy trì chiến dịch phishing', out);
  s.elapsed += C.TICK_MS;
  C.pushSeries(s, { sub: A.submitted, clk: A.clicked, served: Math.round(s.served) });
  return { awards: out, alerts };
}

const HELP = {
  attack: [
    ['recon targets', 'Thu thập địa chỉ email nhân viên (OSINT) — bước đầu tiên'],
    ['lure craft <generic|invoice|reset>', 'Soạn mẫu email lừa đảo (mẫu khác nhau có tỉ lệ bấm khác nhau)'],
    ['domain register', 'Đăng ký tên miền giả mạo gần giống công ty'],
    ['campaign send <small|wide>', 'Phát tán chiến dịch (wide nhiều người bấm hơn nhưng lộ hơn)'],
    ['campaign status', 'Thống kê gửi / bấm / nhập thông tin'],
    ['campaign stop', 'Dừng chiến dịch'],
    ['session use', 'Dùng thông tin thu được để đăng nhập (chiếm tài khoản)'],
    ['domain rotate', 'Đổi tên miền gửi để né danh sách chặn (hồi chiêu 45 giây)'],
    ['clear', 'Xóa màn hình']
  ],
  defense: [
    ['mail gateway', 'Thống kê thư vào và điểm nghi ngờ'],
    ['mail headers', 'Soi header một thư nghi ngờ (SPF/DKIM/DMARC, tên miền giả)'],
    ['auth anomalies', 'Đăng nhập bất thường (thiết bị lạ, vị trí lạ)'],
    ['sessions list', 'Các phiên đăng nhập đang mở'],
    ['incident declare <phishing|spam|normal>', 'Kết luận loại sự cố (sai bị trừ điểm)'],
    ['mail block <tên-miền> | mail unblock', 'Chặn tên miền gửi tại cổng thư (chặn nhầm bị phạt; có thể bị né bằng đổi tên miền)'],
    ['dmarc enforce | dmarc monitor', 'Đặt DMARC policy reject để chặn thư giả mạo tên miền công ty'],
    ['mfa enforce', 'Bắt buộc xác thực đa yếu tố — mật khẩu bị lộ cũng không đủ'],
    ['sessions revoke <tài-khoản>', 'Thu hồi phiên của tài khoản bị chiếm (thu hồi nhầm bị phạt)'],
    ['incident resolve', 'Xác nhận đã xử lý xong sự cố'],
    ['report submit <tên-miền-gửi> <tài-khoản-bị-chiếm|none>', 'Nộp báo cáo kèm bằng chứng (sai bị phạt)'],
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
    if (c === 'recon targets') { A.reconned = true; once(s, 'recon', 'attack', 10, 'Thu thập mục tiêu (OSINT)', out);
      return res('Tìm được định dạng email công ty: ten.ho@' + COMPANY + '\nDanh sách suy đoán (OSINT): ketoan, nhansu, cntt-helpdesk, giamdoc, le.tran …\nGhi chú: phòng kế toán & nhân sự thường bấm vào email "hóa đơn".'); }
    if (a[0] === 'lure' && a[1] === 'craft') { const tpl = a[2]; if (!LURE[tpl] || a.length !== 3) throw new Error('Dùng: lure craft <generic|invoice|reset>');
      A.lure = tpl; once(s, 'lure', 'attack', 5, 'Soạn email lừa đảo', out);
      return res(`Đã soạn mẫu "${LURE[tpl].name}". Tỉ lệ bấm dự kiến: ${Math.round(LURE[tpl].ctr * 100)}%.\nMẫu dẫn tới trang đăng nhập giả trên ${A.srcDomain}.`); }
    if (c === 'domain register') { A.domainReg = true; once(s, 'domain', 'attack', 5, 'Đăng ký tên miền giả mạo', out);
      return res(`Đã đăng ký ${A.srcDomain} (gần giống ${COMPANY}). Cài trang đăng nhập giả.`); }
    if (a[0] === 'campaign') {
      if (a[1] === 'status') return res(A.sending || A.delivered ? `Chiến dịch: ${A.sending ? A.sending.toUpperCase() + ' (đang gửi)' : 'đã dừng'}\n  Đã gửi   : ${fmt(A.delivered)}\n  Đã bấm   : ${fmt(A.clicked)}\n  Nhập TT  : ${fmt(A.submitted)}${A.usedSession ? '\n  ĐÃ CHIẾM 1 TÀI KHOẢN' : ''}${blockedReason(s) ? '\n  (đang bị chặn, không gửi tới được)' : ''}` : 'Chưa phát tán chiến dịch nào.');
      if (a[1] === 'stop') { A.sending = null; return res('Đã dừng chiến dịch phishing.'); }
      if (a[1] === 'send') { const mode = a[2]; if (!RATE[mode] || a.length !== 3) throw new Error('Dùng: campaign send <small|wide>');
        if (!A.lure) throw new Error('Chưa có mẫu email. Dùng lure craft trước.');
        A.sending = mode; s.waves = (s.waves || 0) + 1;
        once(s, 'launch', 'attack', 5, 'Phát tán chiến dịch phishing', out);
        logLine(s, `bắt đầu nhận loạt thư từ ${A.srcDomain}`);
        return res(`Phát tán chiến dịch ở mức ${mode.toUpperCase()} từ ${A.srcDomain}.\n${mode === 'wide' ? 'Gửi rộng: nhiều người bấm nhưng dễ bị cổng thư gắn cờ.' : 'Gửi hẹp: ít bị chú ý hơn.'}`, { event: 'attack-launch' }); }
    }
    if (c === 'session use') {
      if (A.submitted < 2) throw new Error('Chưa thu được thông tin đăng nhập nào dùng được.');
      if (D.mfa) throw new Error('Đăng nhập bị chặn: tài khoản yêu cầu mã xác thực đa yếu tố (MFA).');
      if (D.revoked) throw new Error('Phiên/thông tin đã bị thu hồi, không dùng được nữa.');
      A.usedSession = true; once(s, 'takeover', 'attack', 25, 'Chiếm được một tài khoản bằng thông tin thu thập (mô phỏng)', out);
      logLine(s, `đăng nhập thành công từ thiết bị lạ (${C.extIp()}) — nghi chiếm tài khoản`);
      return res('Đã đăng nhập bằng thông tin thu thập được. Chiếm được một tài khoản nội bộ (mô phỏng).', { event: 'attack-launch' });
    }
    if (c === 'domain rotate') { if (s.elapsed < A.rotateAt) throw new Error(`Đang hồi chiêu, còn ${Math.ceil((A.rotateAt - s.elapsed) / 1000)} giây.`);
      const wasBlocked = A.blocked; A.srcDomain = C.pick(DOMAINS.filter(d => d !== A.srcDomain)); A.domainsAll.push(A.srcDomain); A.blocked = false; A.rotations++; A.rotateAt = s.elapsed + 45000;
      if (wasBlocked) once(s, 'evade', 'attack', 15, 'Né chặn người gửi bằng cách đổi tên miền', out);
      return res(`Đã đổi tên miền gửi sang ${A.srcDomain}.` + (wasBlocked ? ' Danh sách chặn cũ không còn khớp.' : '') + (D.dmarc ? '\n(Vẫn bị DMARC reject chặn vì thư giả mạo tên miền công ty.)' : '')); }
  }

  if (team === 'defense') {
    const running = !!A.sending;
    if (c === 'mail gateway') {
      if (!(running || A.delivered)) return res('Không có bất thường: lưu lượng thư ở mức nền.' + (s.level === 'hard' ? '\n  newsletter@daily-news.example · 120 thư · SPF=pass' : ''));
      if (s.level === 'hard') return res(`Thư vào 5 phút gần nhất (top người gửi):\n  newsletter@daily-news.example   ${fmt(120)} thư · SPF=pass DKIM=pass\n  no-reply@${A.srcDomain}   ${fmt(A.delivered)} thư · SPF=fail DKIM=none\n  hr@${COMPANY}   ${fmt(14)} thư · SPF=pass DKIM=pass\nNgười đã bấm link ngoài: ${fmt(A.clicked)}`);
      return res(`Thư vào 5 phút gần nhất:\n  Tổng: ${fmt(A.delivered || 0)} · gắn cờ nghi ngờ: ${fmt(Math.round((A.delivered || 0) * 0.8))}\n  Người gửi nhiều nhất: ${A.srcDomain}${s.level === 'easy' ? ' (điểm spam 8.9/10)\n  Tên miền gần giống ' + COMPANY + ': CÓ' : ''}\n  Người đã bấm link: ${fmt(A.clicked)} · đã nhập thông tin: ${fmt(A.submitted)}`);
    }
    if (c === 'mail headers') return res(running || A.delivered ? `Mẫu thư nghi ngờ:\n  From: "CNTT EDU" <no-reply@${A.srcDomain}>\n  Return-Path: @${A.srcDomain}\n  SPF=fail  DKIM=none  DMARC=${D.dmarc ? 'reject (đã chặn)' : 'none'}\n  Liên kết: https://${A.srcDomain}/login?u=...` + (s.level === 'easy' ? `\nNhận xét: tên miền giả mạo ${COMPANY}, xác thực thư đều thất bại.` : '') : 'Chưa có thư nghi ngờ để phân tích.');
    if (c === 'auth anomalies') return res(A.usedSession ? `Đăng nhập BẤT THƯỜNG:\n  Tài khoản nội bộ đăng nhập từ IP lạ ngoài văn phòng\n  Thiết bị mới, "di chuyển bất khả thi" so với lần trước\n  Ngay sau khi người dùng bấm link ${A.srcDomain}` : (A.submitted ? 'Chưa thấy đăng nhập bất thường, nhưng đã có người nhập thông tin — nguy cơ bị dùng lại.' : 'Không có đăng nhập bất thường.'));
    if (c === 'sessions list') { s.sessIp = s.sessIp || C.extIp(); const decoy = VICTIMS.filter(v => v !== A.victim); const list = ['ketoan     10.10.20.15     Windows · văn phòng', `${decoy[0].padEnd(10)} 198.19.14.21    iPhone · 4G Viettel · thiết bị đã đăng ký`, `${decoy[1].padEnd(10)} 10.10.20.44     macOS · văn phòng`]; if (A.usedSession) list.push(`${A.victim.padEnd(10)} ${s.sessIp.padEnd(15)} Linux · trình duyệt mới · đăng nhập ngay sau khi bấm link`); return res('Phiên đang mở (tài khoản · IP · thiết bị):\n  ' + (s.level === 'easy' ? list : list.sort()).join('\n  ')); }
    if (a[0] === 'incident' && a[1] === 'declare') {
      const v = a[2]; if (!['phishing', 'spam', 'normal'].includes(v) || a.length !== 3) throw new Error('Dùng: incident declare <phishing|spam|normal>');
      if ((running || A.clicked > 0) && v === 'phishing') { once(s, 'detect', 'defense', 20, 'Xác định đúng loại sự cố (phishing)', out); return res('Kết luận khớp dữ liệu: đây là chiến dịch phishing nhắm vào nhân viên.'); }
      if (v === 'normal' && !running && !A.delivered) return res('Đúng: hiện chưa có dấu hiệu tấn công.');
      return res('Kết luận chưa khớp với dữ liệu. Hãy xem mail gateway / mail headers / auth anomalies.', { wrong: `Kết luận sai loại sự cố (${v})` });
    }
    const act = (msg, evt) => res(msg + (running ? `\nChiến dịch hiện tại: ${blockedReason(s) ? 'đã bị chặn' : 'vẫn đang phát tán tới người dùng'}.` : ''), evt ? { event: 'mitigation' } : {});
    const mitig = (reason) => { if ((running || A.submitted > 0 || A.usedSession)) once(s, 'mitigate', 'defense', 20, reason, out); };
    if (a[0] === 'mail' && a[1] === 'block') {
      const d = a[2]; if (a.length !== 3 || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d || '')) throw new Error('Dùng: mail block <tên-miền> (đọc mail gateway / mail headers)');
      D.senderblock = d;
      if (d === COMPANY || d !== A.srcDomain) return res(`Đã chặn thư từ ${d} — nhưng đây không phải tên miền đang gửi phishing, thư hợp lệ bị chặn.`, { wrong: `Chặn nhầm tên miền ${d}`, event: 'mitigation' });
      A.blocked = true; mitig('Chặn tên miền gửi phishing tại cổng thư'); return act('Đã chặn ' + d + ' tại cổng thư. (Kẻ tấn công có thể đổi tên miền để né.)', 1); }
    if (c === 'mail unblock') { A.blocked = false; D.senderblock = false; return act('Đã bỏ chặn người gửi.'); }
    if (c === 'dmarc enforce') { D.dmarc = true; mitig('Đặt DMARC policy reject, chặn thư giả mạo tên miền'); return act('Đã đặt DMARC p=reject cho ' + COMPANY + '. Thư giả mạo tên miền công ty bị từ chối ngay.', 1); }
    if (c === 'dmarc monitor') { D.dmarc = false; return act('Đã đặt DMARC về p=none (chỉ giám sát).'); }
    if (c === 'mfa enforce') { D.mfa = true; mitig('Bắt buộc MFA — mật khẩu bị lộ không đủ để đăng nhập'); return act('Đã bắt buộc xác thực đa yếu tố. Có mật khẩu đúng vẫn cần mã OTP.', 1); }
    if (a[0] === 'sessions' && a[1] === 'revoke') {
      const u = a[2]; if (a.length !== 3 || !/^[a-z0-9._-]+$/.test(u || '')) throw new Error('Dùng: sessions revoke <tài-khoản> (đọc sessions list)');
      if (u !== A.victim || !A.usedSession) { s.served = Math.max(0, s.served - 6); return res(`Đã thu hồi phiên của ${u} — nhưng tài khoản này không bị chiếm, người dùng thật bị gián đoạn.`, { wrong: `Thu hồi nhầm phiên ${u}`, event: 'mitigation' }); }
      const wasTaken = A.usedSession; D.revoked = true; A.usedSession = false;
      if (wasTaken) once(s, 'mitigate', 'defense', 20, 'Thu hồi phiên, cắt tài khoản đang bị chiếm', out);
      else { s.served = Math.max(0, s.served - 6); logLine(s, 'quản trị thu hồi toàn bộ phiên — người dùng phải đăng nhập lại'); }
      return act('Đã thu hồi toàn bộ phiên đăng nhập.' + (wasTaken ? ' Phiên bị chiếm đã bị cắt.' : ' Lưu ý: thu hồi khi chưa cần làm gián đoạn người dùng thật.'), 1);
    }
    if (c === 'incident resolve') {
      if (running && !blockedReason(s)) throw new Error('Chiến dịch vẫn đang phát tán tới người dùng, chưa thể xác nhận xử lý xong.');
      if (!Object.keys(s.awarded).some(k => k.startsWith('mitigate'))) throw new Error('Chưa áp dụng biện pháp xử lý nào.');
      if (A.usedSession) throw new Error('Vẫn còn phiên bị chiếm. Hãy thu hồi phiên (sessions revoke) trước.');
      once(s, 'restore', 'defense', 20, 'Khống chế sự cố và xác nhận xử lý', out);
      return res('Đã xác nhận xử lý xong sự cố phishing. Tiếp tục theo dõi, kẻ tấn công có thể đổi tên miền hoặc mẫu email khác.');
    }
    if (c === 'report submit') { if (!Object.keys(s.awarded).some(k => k.startsWith('restore'))) throw new Error('Cần xử lý xong sự cố trước khi nộp báo cáo.'); once(s, 'report', 'defense', 10, 'Nộp báo cáo sự cố', out); return res('Đã nộp báo cáo sự cố.'); }
  }
  throw new Error(C.NOPE);
}

function view(s, team) {
  const A = s.atk, running = !!A.sending, lv = A.usedSession ? 'crit' : running && !blockedReason(s) ? 'warn' : 'ok';
  const st = { lv, text: A.usedSession ? 'TÀI KHOẢN BỊ CHIẾM' : running && !blockedReason(s) ? 'ĐANG BỊ PHISHING' : 'AN TOÀN' };
  if (team === 'attack') {
    const cd = Math.max(0, Math.ceil((A.rotateAt - s.elapsed) / 1000));
    return { status: st, info: (running ? `Chiến dịch ${A.sending.toUpperCase()} · gửi ${fmt(A.delivered)} · nhập TT ${fmt(A.submitted)}${A.usedSession ? ' · ĐÃ CHIẾM' : ''}${blockedReason(s) ? ' · bị chặn' : ''}` : A.lure ? 'Đã có mẫu, chưa phát tán' : 'Chưa phát tán') + (cd ? ` · đổi tên miền sau ${cd}s` : '') };
  }
  const metrics = [
    { label: 'EMAIL ĐỘC ĐÃ GỬI', val: fmt(A.delivered), pct: Math.min(100, A.delivered / 4) },
    { label: 'NGƯỜI BẤM LINK', val: fmt(A.clicked), pct: Math.min(100, A.clicked * 2) },
    { label: 'THÔNG TIN BỊ LỘ', val: fmt(A.submitted), pct: Math.min(100, A.submitted * 8) },
    { label: 'TÀI KHOẢN AN TOÀN', val: Math.round(s.served) + '%', pct: s.served >= 90 ? 8 : 100 - s.served + 40 }
  ];
  const flags = { senderblock: s.def.senderblock, dmarc: s.def.dmarc, mfa: s.def.mfa };
  const o = { status: st, metrics, series: s.series.slice(-90).map(p => [Math.min(100, p.sub * 8), Math.min(100, p.clk * 2), p.served]), flags };
  if (team === 'admin') {
    o.adminInfo = A.usedSession ? `Red ĐÃ CHIẾM một tài khoản. Chiến dịch ${running ? A.sending.toUpperCase() : 'đã dừng'}, nhập TT ${fmt(A.submitted)}.` : running ? `Red đang phishing (${A.sending.toUpperCase()}), gửi ${fmt(A.delivered)}, nhập TT ${fmt(A.submitted)}${blockedReason(s) ? ', đang bị chặn' : ''}.` : A.lure ? 'Red đã chuẩn bị, chưa phát tán.' : 'Chưa có hoạt động.';
    o.adminFlags = [['block-sender', s.def.senderblock], ['DMARC reject', s.def.dmarc], ['MFA', s.def.mfa], ['đã thu hồi phiên', s.def.revoked]].map(([label, on]) => ({ label, on }));
  }
  return o;
}

const meta = {
  legend: [['Thông tin bị lộ %', '#ff777e'], ['Người bấm link %', '#f5b94a'], ['Tài khoản an toàn %', '#58a9ff']],
  attack: {
    heading: 'Chiến dịch Phishing', desc: 'Lừa nhân viên nhập thông tin đăng nhập trên trang giả, rồi dùng thông tin đó chiếm một tài khoản nội bộ. Né bộ lọc email của Blue Team.',
    target: ['Nhân viên công ty', '@' + COMPANY + ' · cổng SSO'],
    tools: [{ title: 'CHUẨN BỊ', items: [{ label: 'Recon', sub: 'Thu thập email mục tiêu', cmd: 'recon targets' },
        { form: 'Soạn email mồi', cls: '', cmd: 'lure craft {tpl}', fields: [['tpl', 'Mẫu email', [['generic', 'Thông báo chung'], ['invoice', 'Hóa đơn/chuyển khoản'], ['reset', 'Đổi mật khẩu CNTT']], 'invoice']] },
        { label: 'Đăng ký tên miền giả', sub: 'Tên miền gần giống công ty', cmd: 'domain register' }] },
      { title: 'PHÁT TÁN & CHIẾM', items: [
        { form: 'Phát tán', cls: 'danger', cmd: 'campaign send {mode}', fields: [['mode', 'Quy mô', [['small', 'SMALL (lén)'], ['wide', 'WIDE (rộng)']], 'wide']] },
        { label: 'Trạng thái', sub: 'Gửi / bấm / nhập TT', cmd: 'campaign status' }, { label: 'Dừng', sub: 'Dừng chiến dịch', cmd: 'campaign stop' },
        { label: 'Chiếm tài khoản', sub: 'Dùng thông tin thu được', cmd: 'session use', cls: 'danger' },
        { label: 'Đổi tên miền', sub: 'Né chặn người gửi (hồi chiêu 45s)', cmd: 'domain rotate' }] }],
    hints: [['Chọn mồi', 'Mẫu "hóa đơn" và "đổi mật khẩu CNTT" có tỉ lệ bấm cao hơn thông báo chung.'],
      ['Rộng hay lén', 'Gửi WIDE trúng nhiều người nhưng cổng thư dễ gắn cờ. SMALL kín hơn.'],
      ['Bị chặn', 'Nếu cổng thư chặn người gửi, dùng domain rotate để đổi tên miền. Nhưng nếu Blue bật DMARC reject thì giả mạo tên miền công ty hết tác dụng.']]
  },
  defense: {
    heading: 'Bảo vệ người dùng & tài khoản', desc: 'Phát hiện chiến dịch phishing qua cổng thư và log đăng nhập, kết luận đúng loại sự cố, chặn người gửi, bật DMARC/MFA và thu hồi phiên bị chiếm.',
    tools: [{ title: 'ĐIỀU TRA', items: [{ label: 'Mail Gateway', sub: 'Thống kê thư vào', cmd: 'mail gateway' }, { label: 'Mail Headers', sub: 'Soi SPF/DKIM/DMARC', cmd: 'mail headers' }, { label: 'Đăng nhập bất thường', sub: 'Thiết bị/vị trí lạ', cmd: 'auth anomalies' }, { label: 'Phiên đăng nhập', sub: 'Ai đang đăng nhập', cmd: 'sessions list' },
      { form: 'Kết luận', cls: 'primary', cmd: 'incident declare {v}', fields: [['v', 'Loại sự cố', [['phishing', 'Phishing'], ['spam', 'Spam thường'], ['normal', 'Bình thường']]]] }], note: 'Kết luận sai bị trừ 5 điểm. Hãy soi header và log trước.' },
      { title: 'NGĂN CHẶN', items: [
        { tg: 'senderblock', on: 'mail block-sender', off: 'mail allow-sender', label: 'Chặn người gửi', sub: 'Chặn tại cổng thư (né được)' },
        { tg: 'dmarc', on: 'dmarc enforce', off: 'dmarc monitor', label: 'DMARC reject', sub: 'Chặn giả mạo tên miền' },
        { tg: 'mfa', on: 'mfa enforce', off: 'mfa enforce', label: 'Bắt buộc MFA', sub: 'Mật khẩu lộ cũng vô hiệu' },
        { label: 'Thu hồi phiên', sub: 'Cắt phiên bị chiếm', cmd: 'sessions revoke', cls: 'danger' },
        { label: '✓ Xác nhận xử lý', sub: 'Khi đã khống chế', cmd: 'incident resolve', cls: 'ok' }, { label: 'Nộp báo cáo', sub: 'Sau khi xử lý', cmd: 'report submit' }],
        note: 'Thu hồi phiên khi chưa có phiên nào bị chiếm sẽ bắt mọi người đăng nhập lại — gián đoạn người dùng thật.' }],
    hints: [['Dấu hiệu', 'Nhiều thư từ tên miền gần giống công ty, SPF/DKIM/DMARC thất bại, dẫn tới trang đăng nhập lạ — đó là phishing.'],
      ['Nguy hiểm nhất', 'Một đăng nhập từ thiết bị/vị trí lạ ngay sau khi người dùng bấm link nghĩa là tài khoản đã bị chiếm. Thu hồi phiên và bắt buộc MFA ngay.'],
      ['Chặn tận gốc', 'DMARC reject chặn giả mạo tên miền công ty; MFA khiến mật khẩu bị lộ trở nên vô dụng — kẻ tấn công đổi tên miền cũng không qua được.']]
  }
};
const OBJ = {
  attack: [['recon', 'Thu thập mục tiêu (OSINT)', 10], ['lure', 'Soạn email lừa đảo thuyết phục', 5], ['domain', 'Đăng ký tên miền giả mạo', 5], ['launch', 'Phát tán chiến dịch phishing', 5], ['takeover', 'Chiếm được một tài khoản (mô phỏng)', 25], ['evade', 'Né chặn bằng đổi tên miền (mỗi lần)', 15], ['press', 'Duy trì chiến dịch (+2 mỗi 10 giây, tối đa 30)', 2]],
  defense: [['detect', 'Xác định đúng loại sự cố', 20], ['mitigate', 'Áp dụng biện pháp ngăn chặn đúng', 20], ['restore', 'Thu hồi phiên & xác nhận xử lý', 20], ['report', 'Nộp báo cáo sự cố', 10], ['hold', 'Giữ tài khoản an toàn khi bị tấn công (+2 mỗi 10 giây, tối đa 40)', 2]]
};

const EVIDENCE = { n: 2, usage: 'report submit <tên-miền-gửi> <tài-khoản-bị-chiếm|none>', note: 'Ví dụ: report submit login-edu.example none — tên miền gửi phishing (mail headers) và tài khoản bị chiếm (sessions list), ghi none nếu chưa có tài khoản nào bị chiếm.',
  check: (s, [d, u]) => !s.atk.domainsAll.includes(d) ? `${d} không phải tên miền gửi phishing` : (s.awarded.takeover ? u !== s.atk.victim : u !== 'none') ? `tài khoản bị chiếm "${u}" không đúng` : true };
const READ = { attack: ['recon targets', 'campaign status'], defense: ['mail gateway', 'mail headers', 'auth anomalies', 'sessions list'] };
// Gợi ý bước tiếp cho Blue: chỉ hướng dẫn đọc ở đâu, làm gì — không lộ đáp án của trận
function nextBlue(s) {
  const A = s.atk, D = s.def, aw = s.awarded; const mitigated = Object.keys(aw).some(k => k.startsWith('mitigate'));
  if (aw.report) return '';
  if (!A.sending && !A.delivered) return 'mail gateway — theo dõi cổng thư định kỳ. Red chưa phát tán thì đừng vội kết luận';
  if (!aw.detect) return 'mail headers — soi SPF/DKIM và tên miền gửi gần giống edu.lab, rồi incident declare phishing';
  if (A.usedSession && !D.revoked) return 'auth anomalies rồi sessions list — tìm phiên đăng nhập lạ ngay sau khi bấm link, sau đó sessions revoke <tài-khoản>';
  if (!mitigated) return 'dmarc enforce (chặn giả mạo, không né được) và mfa enforce (mật khẩu lộ cũng vô dụng); có thể thêm mail block <tên-miền> đọc từ mail headers';
  if (!aw.restore) return 'incident resolve — xác nhận đã khống chế (thư phải đang bị chặn và không còn phiên bị chiếm)';
  return 'report submit <tên-miền-gửi> <tài-khoản-bị-chiếm|none> — tên miền đọc ở mail headers, tài khoản ở sessions list (none nếu chưa bị chiếm)';
}
const done = (s, role) => role === 'attack' ? !!s.awarded.takeover : !!s.awarded.report;
module.exports = { EVIDENCE, READ, done, nextRed, nextBlue, id: 'phishing', title: 'Phishing & chiếm tài khoản', summary: 'Red phát tán phishing để lấy thông tin và chiếm tài khoản; Blue phát hiện qua cổng thư/log đăng nhập và chặn.', topic: 'An ninh email (SPF/DKIM/DMARC), quản lý phiên & MFA, phát hiện đăng nhập bất thường', fresh: freshPh, tick, run, view, meta, OBJ, HELP };
