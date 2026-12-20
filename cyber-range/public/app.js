/* Đấu trường (Cyber Range) · giải đấu 4 đội. Mọi quyền và điểm số do máy chủ quyết định; trang này chỉ hiển thị và gửi lệnh. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(Number(n) || 0).toLocaleString('vi-VN');
const clock = ms => { const t = Math.max(0, Math.round(ms / 1000)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (h ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
const hhmm = t => new Date(t).toLocaleTimeString('vi-VN', { hour12: false });
const STATUS = { waiting: ['CHỜ BẮT ĐẦU', ''], running: ['LIVE', 'live'], paused: ['TẠM DỪNG', 'paused'], finished: ['ĐÃ KẾT THÚC', 'done'] };
const LVL = { easy: 'DỄ', medium: 'VỪA', hard: 'KHÓ', mixed: 'NGẪU NHIÊN' };
const CATS = [['match', 'Trận đấu'], ['secret', 'Lệnh ẩn'], ['chal', 'Bài cá nhân'], ['bonus', 'Thưởng'], ['wrong', 'Phạt'], ['manual', 'BTC']];

let ME = null, socket = null, S = { tab: ['mission', 'chal', 'board'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'mission' }, A = { tab: 'live' }, clk = { total: 0, stage: null, at: 0 };
const TM = id => (S.teams || []).find(t => t.id === id) || { id, name: String(id || '—').toUpperCase(), color: '#7d91ab' };
const teamTag = id => { const t = TM(id); return `<span class="tteam" style="--c:${t.color}"><span class="team-dot"></span>${esc(t.name)}</span>`; };

function toast(msg, kind) { const d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = msg; $('#toasts').append(d); setTimeout(() => d.remove(), kind === 'blood' ? 7000 : 4200); }
async function api(url, body) {
  const r = await fetch(url, body !== undefined ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin' });
  let d = {}; try { d = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error(d.error || 'Có lỗi xảy ra.'); e.status = r.status; throw e; }
  return d;
}

/* ---------- khởi động ---------- */
async function boot() {
  try { const d = await api('/api/me'); ME = d.user; S.teams = d.teams; S.ex = d.ex; A.labs = d.labs; A.levels = d.levels; }
  catch (e) { if (e.status === 401) return vLogin(); $('#root').innerHTML = `<div class="boot">${esc(e.message)}</div>`; return; }
  connect();
  if (ME.role === 'admin') return vAdmin();
  if (!ME.team) return vWait();
  vPlayer();
}
// Khung trang mở đầu kiểu CTF: bên trái giới thiệu giải, bên phải hộp thao tác
// Trang mở đầu: thanh tiêu đề mảnh + bảng thông tin giải (trái) + hộp thao tác (phải)
function landing(side) {
  return `<header class="topbar"><div class="brand"><div class="logo">&gt;_</div><div><b>CYBER_RANGE</b><small>Đấu trường cyberEdu</small></div></div></header>
  <div class="landing"><section class="intro">
      <div class="eyebrow">Attack / Defense · Team-based</div>
      <h1>Đấu trường (Cyber Range)</h1>
      <p class="lead">Giải thực hành tấn công – phòng thủ theo đội trong môi trường mô phỏng. Các đội luân phiên làm Red Team và Blue Team qua nhiều vòng cho tới hết giờ.</p>
      <table class="info"><tbody>
        <tr><th>Đội</th><td>2 người, ghép ngẫu nhiên khi Ban tổ chức tạo trận</td></tr>
        <tr><th>Vòng đấu</th><td>Mỗi vòng bốc ngẫu nhiên bài lab, mức độ và đối thủ</td></tr>
        <tr><th>Red Team</th><td>Trinh sát và tấn công mô phỏng theo mục tiêu của bài</td></tr>
        <tr><th>Blue Team</th><td>Đọc log, tìm bằng chứng, xử lý sự cố và nộp báo cáo</td></tr>
        <tr><th>Chấm điểm</th><td>Mục tiêu trận, lệnh ẩn, bài cá nhân; chọn sai bị trừ điểm</td></tr>
        <tr><th>Môi trường</th><td>Mô phỏng hoàn toàn, không tạo kết nối mạng thật</td></tr>
      </tbody></table></section>
    <section class="side">${side}</section></div>`;
}
function vLogin() {
  const e = new URLSearchParams(location.search).get('e');
  const msg = { sso: 'Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Hãy thử lại.', disabled: 'Tài khoản đã bị Ban tổ chức khóa.' }[e] || '';
  $('#root').innerHTML = landing(`<div class="auth">
    <div class="auth-head"><span class="prompt">$</span> login --event cyber-range</div>
    <h2>Đăng nhập</h2><p class="muted">Dùng tài khoản cyberEdu của bạn. Sau khi vào, hãy giữ trang mở để được ghép đội.</p>
    <a class="cta" href="/login/training">Đăng nhập bằng cyberEdu</a>
    <p class="error">${esc(msg)}</p>
    <details><summary>Quản trị viên dự phòng</summary><form id="lf"><input id="lu" autocomplete="username" placeholder="Tài khoản" required><input id="lp" type="password" autocomplete="current-password" placeholder="Mật khẩu" required><button class="primary">Đăng nhập</button></form></details>
    </div>`);
  $('#lf').addEventListener('submit', async ev => { ev.preventDefault(); try { await api('/api/login', { username: $('#lu').value, password: $('#lp').value }); location.href = '/'; } catch (e) { $('.error').textContent = e.message; } });
}
function vWait() {
  const ex = S.ex;
  $('#root').innerHTML = landing(`<div class="auth">
    <div class="auth-head"><span class="prompt">$</span> whoami → ${esc(ME.name)}</div>
    <div class="wait-state ${ex ? 'late' : ''}"><div><b>${ex ? 'Chưa có trong trận' : 'Đang chờ ghép đội'}</b><small>${ex ? 'Trận hiện tại đã ghép đội trước khi bạn vào' : 'Giữ trang này mở — trang tự chuyển khi có đội'}</small></div></div>
    <p class="muted">${ex ? 'Hãy báo Ban tổ chức để được xếp vào trận sau.' : 'Khi Ban tổ chức tạo trận, mọi người đang online được ghép ngẫu nhiên thành đội 2 người.'}</p>
    <ol class="steps"><li>Ghép ngẫu nhiên đội 2 người (dư người: solo 1-1 hoặc đội 3)</li><li>Mỗi vòng: bài lab, mức độ, đối thủ ngẫu nhiên; luân phiên tấn công / phòng thủ</li><li>Xong nhiệm vụ → mở luồng bài cá nhân để kiếm thêm điểm</li><li>Chơi liên tục tới hết giờ, xếp hạng theo đội</li></ol>
    <button class="ghost" data-act="logout">Đăng xuất</button></div>`);
}

/* ---------- realtime ---------- */
function connect() {
  socket = io({ withCredentials: true });
  socket.on('reload', () => setTimeout(() => location.reload(), 300));
  socket.on('notice', n => { toast(n.text, n.kind === 'blood' ? 'blood' : n.kind === 'bad' ? 'bad' : n.kind === 'warn' ? 'warn' : 'good'); if (ME.role !== 'admin') termSys(n.text, n.kind === 'bad' ? 'err' : 'prop'); });
  socket.on('exercise', ex => {
    const was = S.ex && S.ex.id + ':' + (S.ex.stage && S.ex.stage.n) + ':' + S.ex.status;
    S.ex = ex && ex.status !== 'finished' ? ex : null; setClock();
    if (ex && ex.status === 'finished') { toast('Trận đấu đã kết thúc!', 'good'); return ME.role === 'admin' ? adminTab() : vFinal(); }
    const now = S.ex && S.ex.id + ':' + (S.ex.stage && S.ex.stage.n) + ':' + S.ex.status;
    if (ME.role === 'admin') adminTab(); else if (now !== was) vPlayer(); else paintTop();
  });
  socket.on('tick', d => {
    const ps = S.ex && S.ex.stage && S.ex.stage.n; S.ex = d.ex; S.board = d.board; setClock(); paintTop();
    if (ME.role === 'admin') { A.adm = d.admin; if (ps && d.ex.stage.n !== ps) return adminTab(); return paintAdminLive(); }
    S.view = d.view; if (ps && d.ex.stage.n !== ps) return vPlayer(); paintPlayer();
  });
  socket.on('score', d => { if (S.ex) S.ex.totals = d.totals; S.board = d.board; paintTop(); paintBoards(); if (ME.role !== 'admin') for (const g of d.gained) if (g.team === ME.team && g.cat !== 'chal') toast((g.pts > 0 ? '+' : '') + g.pts + ' · ' + g.reason, g.pts > 0 ? 'good' : 'bad'); });
  socket.on('score-log', list => { A.scoreLog = list.concat(A.scoreLog || []).slice(0, 120); paintScoreLog(); });
  socket.on('feed', line => { if (ME.role === 'admin') { (A.feed = A.feed || []).push(line); paintTimeline(); } else termLine(line, true); });
  socket.on('alert', a => { (S.alerts = S.alerts || []).unshift(a); S.alerts = S.alerts.slice(0, 40); paintAlerts(); if (a.level === 'crit' && ME.role !== 'admin') toast(a.text, 'bad'); });
  socket.on('members', m => { A.members = m; if (A.tab === 'members') adminTab(); });
  socket.on('final', () => { if (ME.role !== 'admin') vFinal(); });
}
function setClock() { const sg = S.ex && S.ex.stage; clk.total = S.ex ? S.ex.remaining : 0; clk.stage = sg ? (sg.left == null ? S.ex.remaining : sg.left) : null; clk.ms = sg && sg.ms || 0; clk.at = Date.now(); }
function tickClock() {
  const ex = S.ex, run = ex && ex.status === 'running', d = run ? Date.now() - clk.at : 0;
  const a = $('#clk-total'); if (a) a.textContent = ex ? clock(clk.total - d) : '--:--';
  const left = ex && clk.stage != null ? Math.max(0, clk.stage - d) : null;
  const b = $('#clk-stage'); if (b) b.textContent = left != null ? clock(left) : '--:--';
  const bar = $('#clk-bar'); if (bar) bar.style.width = (left != null && clk.ms ? Math.min(100, Math.max(0, 100 - left / clk.ms * 100)) : 0) + '%';
  const cc = $('.clock-card'); if (cc) { cc.classList.toggle('hurry', run && left != null && left < 60000); cc.classList.toggle('stopped', !!ex && !run); }
}
setInterval(tickClock, 500);
// Thẻ đồng hồ: thời gian còn lại của vòng (to) + tổng thời gian còn lại (nhỏ) + thanh tiến độ vòng
function clockCard() {
  const ex = S.ex, sg = ex && ex.stage, st = ex ? STATUS[ex.status] || [ex.status, ''] : null;
  return `<div class="clock-card"><div class="cc-head"><span>${sg ? `VÒNG ${sg.n}/${sg.of} · CÒN LẠI` : 'CHƯA CÓ TRẬN'}</span>${st && ex.status !== 'running' ? `<span class="cc-st">${st[0]}</span>` : ''}</div>
    <div class="clock" id="clk-stage">--:--</div><div class="cc-bar"><i id="clk-bar"></i></div>
    <div class="cc-total"><span>Tổng thời gian còn</span><b id="clk-total">--:--</b></div></div>`;
}

/* ---------- khung chung ---------- */
function topbar(right) {
  return `<header class="topbar"><div class="brand"><div class="logo">&gt;_</div><div><b>CYBER_RANGE</b><small>Đấu trường cyberEdu</small></div></div>
    <div class="top-mid" id="topmid"></div><div class="user-info">${right || ''}<span class="muted">${esc(ME.name)}</span><button class="ghost" data-act="logout">Thoát</button></div></header>`;
}
function paintTop() {
  const el = $('#topmid'); if (!el) return; const ex = S.ex;
  if (!ex) { el.innerHTML = '<span class="pill">Chưa có trận đấu</span>'; return; }
  const st = STATUS[ex.status] || [ex.status, ''], sg = ex.stage || {};
  el.innerHTML = `<span class="pill ${st[1]}">${st[0]}</span><span class="pill">Vòng <b>${sg.n}/${sg.of}</b></span><span class="pill lv-${ex.level}">${LVL[ex.level] || ''}</span>`;
  const cc = $('#clockcard'); if (cc) { cc.innerHTML = clockCard(); tickClock(); }
}

/* ---------- người chơi ---------- */
async function vPlayer() {
  let d; try { d = await api('/api/state'); } catch (e) { return toast(e.message, 'bad'); }
  Object.assign(S, { ex: d.ex, board: d.board, schedule: d.schedule, view: d.view, meta: d.meta, mates: d.mates, teams: d.teams || S.teams }); setClock();
  const me = TM(ME.team);
  $('#root').innerHTML = topbar(`<span class="team-chip" style="--c:${me.color}"><i></i>${esc(me.name)}</span><span id="rolechip" class="role-chip"></span>`) + `<main class="container" style="--c:${me.color}"><div id="hero"></div>
    <nav class="tabs">${[['mission', 'NHIỆM VỤ'], ['chal', 'BÀI CÁ NHÂN'], ['board', 'BẢNG XẾP HẠNG']].map(([k, v]) => `<button data-ptab="${k}" class="${S.tab === k ? 'on' : ''}">${v}${k === 'chal' ? '<span class="count" id="chal-count"></span>' : ''}</button>`).join('')}</nav>
    <div id="ptab"></div></main>`;
  paintHero(); paintTop(); playerTab(d.feed || []);
}
function paintHero() {
  const el = $('#hero'); if (!el) return; const v = S.view, ex = S.ex, me = TM(ME.team);
  const role = !ex ? null : (!v || !v.role) ? 'bye' : v.role;
  setRole(role);
  const RB = { attack: ['RED TEAM', 'TẤN CÔNG', 'Bạn là phe tấn công'], defense: ['BLUE TEAM', 'PHÒNG THỦ', 'Bạn là phe phòng thủ'], bye: ['NGHỈ', 'VÒNG NÀY', 'Không có đối thủ'] }[role];
  const block = RB ? `<div class="role-block ${role}"><small>PHE CỦA BẠN</small><b>${RB[0]}</b><span>${RB[1]}</span></div>` : '';
  const wrap = (c, body) => `<section class="hero ${role ? 'has-role' : ''}" style="--c:${c}">${block}<div class="hero-main">${body}</div><div id="clockcard">${clockCard()}</div></section>`;
  if (!ex) { el.innerHTML = wrap(me.color, `<div class="eyebrow">${esc(me.name)}</div><h1>Đang chờ Ban tổ chức</h1><p>Trận đấu sẽ hiện ở đây khi Ban tổ chức mở phiên. <a href="#" data-act="final">Xem kết quả gần nhất</a></p>`); return; }
  if (!v || !v.role) { el.innerHTML = wrap(me.color, `<div class="eyebrow">VÒNG ${ex.stage.n}/${ex.stage.of} · NGHỈ</div><h1>${teamTag(ME.team)} <span class="vs">nghỉ vòng này</span></h1><p>Số đội lẻ nên vòng này đội bạn được nghỉ. Hãy giải <b>Bài cá nhân</b> để kiếm điểm — vòng sau sẽ có đối thủ.</p>`); return; }
  const atk = v.role === 'attack', p = S.meta && S.meta.panels;
  el.innerHTML = wrap(atk ? 'var(--atk)' : 'var(--def)', `<div class="eyebrow">VÒNG ${ex.stage.n}/${ex.stage.of} · ${esc(v.labTitle)}</div>
      <h1>${teamTag(ME.team)}<span class="vs">${atk ? 'tấn công' : 'phòng thủ trước'}</span>${teamTag(v.opponent)}</h1>
      <p>${esc(p ? p.desc : '')}</p>
      <div class="meta"><span class="tag lv-${ex.level}">MỨC ${LVL[ex.level]}</span><span id="lamp"></span>${v.done ? '<span class="tag live">NHIỆM VỤ HOÀN THÀNH</span>' : ''}</div>`);
  paintLamp(); tickClock();
}
// Ghi vai hiện tại lên trang (vạch màu, huy hiệu topbar) và nhắc khi vai đổi giữa các vòng
function setRole(role) {
  document.body.dataset.role = role || '';
  const chip = $('#rolechip'); if (chip) { chip.className = 'role-chip ' + (role || ''); chip.textContent = { attack: 'RED · TẤN CÔNG', defense: 'BLUE · PHÒNG THỦ', bye: 'NGHỈ' }[role] || ''; }
  const n = S.ex && S.ex.stage ? S.ex.stage.n : 0, key = n + ':' + role;
  // Vào vòng mới (không phải lần mở trang đầu tiên): hiệu ứng báo phe; nếu phe đổi thì nhấn mạnh ĐỔI PHE
  if (role && S.lastRole && S.lastRole.split(':')[0] !== String(n)) roleFlash(role, S.lastRole.split(':')[1] !== role);
  S.lastRole = key;
}
function roleFlash(role, changed) {
  const old = $('#roleflash'); if (old) old.remove();
  const sg = S.ex && S.ex.stage || {}, T = { attack: ['RED TEAM', 'TẤN CÔNG'], defense: ['BLUE TEAM', 'PHÒNG THỦ'], bye: ['NGHỈ', 'VÒNG NÀY KHÔNG CÓ ĐỐI THỦ'] }[role];
  const opp = S.view && S.view.opponent ? TM(S.view.opponent).name : '';
  const d = document.createElement('div'); d.id = 'roleflash'; d.className = `roleflash ${role}${changed ? ' changed' : ''}`;
  d.innerHTML = `<div class="rf-band"><div class="rf-top">VÒNG ${sg.n}/${sg.of} · ${esc((sg.title || '').split(' (')[0])}${changed ? '<span class="rf-swap">ĐỔI PHE</span>' : ''}</div>
    <div class="rf-role">${T[0]}</div><div class="rf-sub">${T[1]}${opp ? ` · đối thủ ${esc(opp)}` : ''}</div></div>`;
  d.addEventListener('click', () => d.remove());
  document.body.append(d); setTimeout(() => d.classList.add('out'), changed ? 3600 : 2600); setTimeout(() => d.remove(), changed ? 4200 : 3200);
}
function paintLamp() { const l = $('#lamp'), st = S.view && S.view.sub && S.view.sub.status; if (l && st) l.innerHTML = `<span class="lamp ${st.lv}"><i></i>${esc(st.text)}</span>`; }
function playerTab(feed) {
  document.querySelectorAll('[data-ptab]').forEach(b => b.classList.toggle('on', b.dataset.ptab === S.tab));
  const el = $('#ptab'); if (!el) return;
  if (S.tab === 'board') { el.innerHTML = boardHTML(true) + scheduleHTML(); paintChalCount(); return; }
  if (S.tab === 'chal') { el.innerHTML = '<div id="chals"></div>'; paintChals(true); return; }
  const v = S.view;
  if (!S.ex || !v || !v.role) { el.innerHTML = `<div class="grid g2"><section class="panel"><div class="panel-title">LỊCH THI ĐẤU</div>${scheduleHTML(true)}</section>${boardHTML()}</div>`; paintChalCount(); return; }
  const p = (S.meta && S.meta.panels) || { tools: [], hints: [] }, atk = v.role === 'attack';
  const left = (atk
      ? `<section class="panel"><div class="panel-title">MỤC TIÊU</div><div class="target"><b>${esc(p.target ? p.target[0] : '')}</b><code>${esc(p.target ? p.target[1] : '')}</code><span class="muted small" id="tinfo"></span></div></section>`
      : `<section class="panel"><div class="panel-title">GIÁM SÁT</div><div class="metrics" id="mx"></div><svg id="chart" class="chart" viewBox="0 0 600 130" preserveAspectRatio="none"></svg>
        <div class="legend">${((S.meta && S.meta.legend) || []).filter(l => l[0]).map(l => `<span><i style="background:${l[1]}"></i>${esc(l[0])}</span>`).join('')}</div><div class="flags" id="defflags" style="margin-top:8px"></div></section>`)
    + (p.tools || []).map(g => `<section class="panel"><div class="panel-title">${esc(g.title)}</div><div class="tool-list">${g.items.map(toolItem).join('')}</div>${g.note ? `<p class="small muted" style="margin:8px 0 0">${esc(g.note)}</p>` : ''}</section>`).join('')
    + (true ? `<section class="panel"><div class="panel-title">CHẾ ĐỘ ${LVL[S.ex.level]}</div><p class="small muted" style="margin:0">${S.ex.level === 'hard' ? 'Không có nút bấm: mọi thao tác đều gõ trên terminal. Danh sách giá trị của lệnh hành động bị ẩn trong help.' : 'Chỉ có nút cho lệnh điều tra. Lệnh hành động phải tự gõ (xem help).'} Lệnh hành động và báo cáo phải chỉ đích danh bằng chứng đọc từ log (IP, tên miền, tài khoản…). Chọn bừa sai bị phạt tăng dần: −5, −10, −15… và khóa lâu hơn mỗi lần.</p></section>` : '')
    + `<section class="panel"><div class="panel-title">MỤC TIÊU CHẤM ĐIỂM</div><ul class="obj" id="obj"></ul></section>`
    + ((p.hints || []).length ? `<section class="panel"><div class="panel-title">GỢI Ý</div>${p.hints.map(h => `<details class="hint"><summary>${esc(h[0])}</summary>${esc(h[1])}</details>`).join('')}</section>` : '');
  el.innerHTML = `<div class="layout"><div class="stack">${left}</div>
    <div class="stack"><section class="panel term ${atk ? 'atk' : 'def'}"><div class="term-head"><span class="dots"><i></i><i></i><i></i></span><span>${atk ? 'ATTACK' : 'DEFENSE'}@${esc(TM(ME.team).name)}:~$</span><span id="matecount"></span></div>
      <div class="lockbar" id="lockbar">PENALTY LOCK <b id="lockleft"></b><span>— đội chọn sai, chỉ dùng được lệnh điều tra</span></div><div class="pendbar" id="pend"></div><div class="nextbar" id="nextbar"></div>
      <div id="out" class="terminal-output" role="log" aria-live="polite"><span class="sys">CYBER_RANGE simulation terminal · gõ help để xem lệnh
Mọi thành viên đều chạy được lệnh ngay, không cần chờ đồng đội.${TM(ME.team).solo ? '' : '\nLệnh của đồng đội hiện màu xanh lam.'}\nLàm theo dòng → BƯỚC TIẾP (vàng) nếu chưa biết làm gì.
</span></div>
      <form id="tf" class="terminal-input"><span>❯</span><input id="cmd" autocomplete="off" spellcheck="false" maxlength="80" placeholder="nhập lệnh… (↑ lệnh trước, Tab gợi ý)"><button class="primary">CHẠY</button></form></section></div>
    <div class="stack right"><section class="panel"><div class="panel-title">HIDDEN OPS <span class="small" id="sec-count"></span></div><div id="secrets"></div><p class="small muted" style="margin:6px 0 0">Lệnh ẩn không có trong help. Tìm ra lần đầu được cộng điểm cho đội.</p></section>
      ${atk ? '' : '<section class="panel"><div class="panel-title">CẢNH BÁO</div><div class="alerts" id="alerts"><div class="muted small">Đang chờ dữ liệu…</div></div></section>'}
      <section class="panel"><div class="panel-title">BẢNG ĐIỂM</div><div id="miniboard" class="mini-board"></div></section>
      <section class="panel"><div class="panel-title">ĐỒNG ĐỘI</div><div id="mates" class="mates"></div></section></div></div>`;
  bindTerm(); paintPlayer(); paintAlerts(); paintMates(); (feed || []).forEach(l => termLine(l, l.username !== ME.username));
}
function toolItem(it) {
  if (it.form) {
    const sels = it.fields.map(([name, label, opts, def]) => `<label>${esc(label)}<select data-fld="${name}">${opts.map(o => `<option value="${o[0]}"${o[0] === (def || '') ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`).join('');
    return `<div class="actions" style="grid-column:1/-1;margin:2px 0">${sels}<button class="${it.cls === 'danger' ? 'danger' : 'primary'}" data-form="${esc(it.cmd)}">${esc(it.form)}</button></div>`;
  }
  if (it.tg) return `<button class="tool" data-tg="${it.tg}" data-on="${esc(it.on)}" data-off="${esc(it.off)}"><b>${esc(it.label)} <span class="flag" id="f-${it.tg}">tắt</span></b><small>${esc(it.sub)}</small></button>`;
  if (it.count) return `<button class="tool" data-cmd="${esc(it.cmd)}"><b>${esc(it.label)} <span class="flag" id="f-${it.count}">0</span></b><small>${esc(it.sub)}</small></button>`;
  return `<button class="tool ${it.cls === 'ok' ? 'ok' : it.cls === 'danger' ? 'danger' : ''}" data-cmd="${esc(it.cmd)}"><b>${esc(it.label)}</b><small>${esc(it.sub)}</small></button>`;
}
function metric(m) { const p = Math.max(0, Math.min(100, m.pct)); return `<div class="metric ${p >= 90 ? 'crit' : p >= 70 ? 'warn' : ''}"><small>${esc(m.label)}</small><strong>${esc(String(m.val))}</strong><div class="bar"><i style="width:${p}%"></i></div></div>`; }
function chart(el, series, legend) {
  if (!el || !series || series.length < 2) return; const n = series.length, x = i => i / (n - 1) * 600, y = v => 126 - Math.min(100, v) * 1.2;
  const cols = (legend || []).map(l => l[1]); const idx = [0, 1, 2].filter(i => (legend || [])[i] && legend[i][0]);
  el.innerHTML = `<line x1="0" x2="600" y1="${y(75)}" y2="${y(75)}" stroke="#22385a" stroke-dasharray="4 4"/>` + idx.map(i => `<polyline fill="none" stroke="${cols[i]}" stroke-width="2" points="${series.map((p, k) => x(k).toFixed(1) + ',' + y(p[i] || 0).toFixed(1)).join(' ')}"/>`).join('');
}
function paintPlayer() {
  const v = S.view; paintBoards(); paintChalCount();
  if (S.tab === 'chal') return paintChals(false);
  if (!v || !v.role || !$('#obj')) return;
  paintLamp();
  const sub = v.sub || {};
  if (v.role === 'attack') { const ti = $('#tinfo'); if (ti) ti.textContent = sub.info || ''; }
  else {
    const mx = $('#mx'); if (mx && sub.metrics) mx.innerHTML = sub.metrics.map(metric).join('');
    chart($('#chart'), sub.series, S.meta && S.meta.legend);
    if (sub.flags) { const df = $('#defflags'); if (df && !(S.meta.panels.tools || []).some(g => g.items.some(i => i.tg))) df.innerHTML = Object.entries(sub.flags).map(([k, val]) => `<span class="flag ${(typeof val === 'number' ? val > 0 : val) ? 'on' : ''}">${esc(k)}${typeof val === 'number' ? ' ' + val : ''}</span>`).join('');
      for (const k of Object.keys(sub.flags)) { const f = $('#f-' + k); if (f) { const val = sub.flags[k]; const on = typeof val === 'number' ? val > 0 : !!val; f.textContent = typeof val === 'number' ? val : (on ? 'BẬT' : 'tắt'); f.className = 'flag' + (on ? ' on' : ''); } } }
  }
  $('#obj').innerHTML = (v.obj || []).map(x => `<li class="${x.done ? 'done' : ''}"><span class="ck">${x.done ? '✓' : ''}</span>${esc(x.label)}<span class="pts">${x.done ? (['press', 'hold', 'uptime', 'downtime'].includes(x.key) ? '+' + x.done : '×' + x.done) : (x.pts > 0 ? '+' : '') + x.pts}</span></li>`).join('');
  const lb = $('#lockbar'); if (lb) { lb.classList.toggle('on', v.lock > 0); $('#lockleft').textContent = clock(v.lock * 1000); }
  const nb = $('#nextbar'); if (nb) nb.innerHTML = v.next ? `<b>→ BƯỚC TIẾP</b><span>${esc(v.next)}</span>` : (v.done ? '<b class="ok">✓ ĐÃ XONG NHIỆM VỤ</b><span>Làm bài cá nhân để kiếm thêm điểm.</span>' : '');
  const pd = $('#pend'); if (pd) pd.innerHTML = (v.pending || []).map(p => `<div class="pend"><code>${esc(p.cmd)}</code><span class="muted">${esc(p.by)} · ${p.left}s</span>${p.mine ? '<span class="muted small">chờ đồng đội…</span>' : `<button class="primary" data-cmd="${esc(p.cmd)}">XÁC NHẬN</button>`}</div>`).join('');
  const se = $('#secrets'); if (se) { se.innerHTML = (v.secrets || []).map(x => `<div class="secret ${x.found ? 'found' : ''}"><div class="t"><span class="lv-${x.tier}">${LVL[x.tier]} · +${x.pts}</span><span>${x.found ? '✓ ĐÃ TÌM' : '???'}</span></div><div class="h">${esc(x.found ? x.title : x.hint)}</div></div>`).join(''); $('#sec-count').textContent = (v.secrets || []).filter(x => x.found).length + '/' + (v.secrets || []).length; }
}
function paintAlerts() { const el = $('#alerts'); if (!el) return; el.innerHTML = (S.alerts || []).map(a => `<div class="alert ${a.level}"><time>${hhmm(a.at)}</time>${esc(a.text)}</div>`).join('') || '<div class="muted small">Chưa có cảnh báo.</div>'; }
function paintMates() { const el = $('#mates'); if (!el) return; const m = S.mates || []; const mc = $('#matecount'); if (mc) mc.textContent = m.filter(x => x.online).length + '/' + m.length + ' online'; el.innerHTML = m.map(x => `<span class="mate-chip ${x.online ? 'on' : ''}">${esc(x.name)}</span>`).join(''); }
function paintChalCount() { const c = $('#chal-count'); if (!c) return; const n = ((S.view && S.view.challenges) || []).length; c.textContent = n || ''; c.style.display = n ? '' : 'none'; }

/* bài cá nhân: luồng đề ngẫu nhiên của đội, giải xong đề nào có đề mới ngay */
function paintChals(full) {
  const el = $('#chals'); if (!el) return; const list = (S.view && S.view.challenges) || [], st = S.view && S.view.chalStats;
  if (!full && el.querySelector('input:focus')) return; // không vẽ lại khi đang gõ đáp án
  if (!list.length) { el.innerHTML = `<section class="panel"><div class="empty">Chưa mở luồng bài cá nhân.<br><br>Đội cần HOÀN THÀNH NHIỆM VỤ của một vòng (tấn công: đạt mục tiêu chính · phòng thủ: khôi phục và nộp báo cáo kèm bằng chứng đúng).<br>Sau đó đề được sinh NGẪU NHIÊN liên tục (DỄ 10 · VỪA 20 · KHÓ 40): giải xong đề nào có đề mới ngay — đội giải càng nhanh càng nhiều điểm.<br>Trả lời sai −2 điểm và phải chờ; đổi đề −5 điểm.</div></section>`; return; }
  if (S.openChal && !list.some(x => x.id === S.openChal)) S.openChal = null;
  const labs = [...new Set(list.map(x => x.lab))], tierC = { easy: '#3ddc97', medium: '#ffb020', hard: '#ff4d6d' }, open = S.openChal;
  const stat = st ? `<section class="panel" style="margin-bottom:14px"><div class="actions"><span class="tag lv-easy">DỄ ✓ ${st.solved.easy}</span><span class="tag lv-medium">VỪA ✓ ${st.solved.medium}</span><span class="tag lv-hard">KHÓ ✓ ${st.solved.hard}</span><span class="tag">ĐỔI ĐỀ ${st.skipped}</span><span class="small muted" style="margin-left:auto">Đề của cả đội: ai giải đúng trước thì đội được điểm, đề mới thay vào ngay. Chia nhau giải song song!</span></div></section>` : '';
  el.innerHTML = stat + labs.map(l => `<div class="lab-h">// ${esc(list.find(x => x.lab === l).labTitle.toUpperCase())}</div><div class="chal-grid">${list.filter(x => x.lab === l).map(c => `<button class="chal ${c.id === open ? 'solved' : ''}" style="--c:${tierC[c.tier]}" data-chal="${c.id}">
      <span class="tag lv-${c.tier}">${c.tierName}</span><h3>${esc(c.title)}</h3><span class="p">${c.pts}</span><span class="small muted">${c.tries ? c.tries + ' lần trả lời sai' : 'chưa ai thử'}${c.wait ? ' · bạn chờ ' + c.wait + 's' : ''}</span></button>`).join('')}</div>`).join('')
    + (open ? chalDetail(list.find(x => x.id === open)) : '');
}
function chalDetail(c) {
  if (!c) return '';
  return `<section class="panel chal-detail" style="margin-top:16px" id="chal-detail"><div class="panel-title"><b>${esc(c.title)}</b><span class="tag lv-${c.tier}">${c.tierName} · ${c.pts} điểm</span></div>
    <pre>${esc(c.body)}</pre><p><b>${esc(c.q)}</b> <span class="muted small">(định dạng: ${esc(c.fmt)})</span></p>
    ${c.wait ? `<div class="banner bad">Bạn vừa trả lời sai, chờ ${c.wait} giây (đồng đội khác vẫn trả lời được).</div>` : `<form class="actions" id="flagf" data-id="${c.id}"><input id="flag-ans" maxlength="120" autocomplete="off" placeholder="Đáp án…" style="flex:1"><button class="primary">NỘP</button></form>`}
    <p style="margin:10px 0 0"><button class="ghost" data-skip="${c.id}">↻ Đổi đề khác (−5 điểm)</button></p></section>`;
}

/* bảng xếp hạng */
function boardHTML(big) {
  return `<section class="panel"><div class="panel-title">LIVE SCOREBOARD <span class="tag live">REALTIME</span></div><div class="board" id="bigboard" data-big="${big ? 1 : ''}">${boardRows(big)}</div></section>`;
}
function boardRows(big) {
  const b = S.board || [], max = Math.max(1, ...b.map(x => Math.abs(x.total)));
  return b.map(x => `<div class="brow r${x.rank} ${ME.team === x.id ? 'me' : ''}" style="--c:${x.color}">
    <span class="rk">#${x.rank}</span><div><div class="nm">${esc(x.name)}${ME.team === x.id ? ' <span class="small muted">(đội bạn)</span>' : ''} <span class="small" style="color:var(--ink);letter-spacing:0;font-weight:400">${esc((x.who || []).join(' · '))}</span></div>${big ? `<div class="bd">${CATS.map(([k, n]) => `${n} ${fmt((x.breakdown || {})[k])}`).join(' · ')}${x.roles ? ` · tấn công ${x.roles.attack} / phòng thủ ${x.roles.defense} lượt` : ''}</div>` : ''}</div><span class="sc">${fmt(x.total)}</span><span class="bar" style="width:${Math.max(0, x.total) / max * 100}%"></span></div>`).join('');
}
function paintBoards() {
  const mb = $('#miniboard'); if (mb) mb.innerHTML = (S.board || []).map(x => `<div class="row ${ME.team === x.id ? 'me' : ''}" style="--c:${x.color}"><span class="muted">#${x.rank}</span><b>${esc(x.name)}</b><span>${fmt(x.total)}</span></div>`).join('');
  const bb = $('#bigboard'); if (bb) bb.innerHTML = boardRows(!!bb.dataset.big);
}
function scheduleHTML(bare) {
  const sc = S.schedule; if (!sc) return '';
  const cur = S.ex && S.ex.stage && S.ex.stage.n, mine = ME.role !== 'admin' ? ME.team : null;
  const cell = r => { if (!r.matches) return '<span class="muted small">ghép ngẫu nhiên khi vào vòng</span>';
    const ms = mine ? r.matches.filter(m => m.atk === mine || m.def === mine) : r.matches;
    return (ms.length ? ms.map(m => `<span style="white-space:nowrap;margin-right:12px">${teamTag(m.atk)} <span class="muted">→</span> ${teamTag(m.def)}</span>`).join(' ') : '') + (r.bye && (!mine || r.bye === mine) ? ` <span class="tag">${esc(TM(r.bye).name)} NGHỈ</span>` : ''); };
  const t = `<table class="sched"><thead><tr><th>VÒNG</th><th>BÀI LAB</th><th>MỨC</th><th>${mine ? 'TRẬN CỦA ĐỘI BẠN' : 'CÁC TRẬN'}</th></tr></thead><tbody>${sc.map(r => `<tr class="${r.n === cur ? 'now' : ''}"><td>${r.n}${r.n === cur ? ' ◀' : ''}</td><td>${r.n <= (cur || 0) ? esc(r.title) : '<span class="muted">?</span>'}</td><td>${r.n <= (cur || 0) ? `<span class="tag lv-${r.level}">${LVL[r.level]}</span>` : '<span class="muted">?</span>'}</td><td>${cell(r)}</td></tr>`).join('')}</tbody></table>`;
  return bare ? t : `<section class="panel" style="margin-top:14px"><div class="panel-title">CÁC VÒNG ĐẤU <span class="small">A → B: A tấn công, B phòng thủ · bài lab, mức độ và đối thủ của vòng sau được bốc khi bắt đầu vòng</span></div>${t}</section>`;
}

/* kết quả chung cuộc */
async function vFinal() {
  let d; try { d = await api('/api/final'); } catch (e) { return toast(e.message, 'bad'); }
  if (!d.board) return toast('Chưa có kết quả trận đấu nào.', 'warn'); document.body.dataset.role = '';
  S.teams = d.teams || S.teams || []; const b = d.board, top = [b[1], b[0], b[2]];
  $('#root').innerHTML = topbar() + `<main class="container final"><div class="eyebrow" style="margin-top:10px">${d.ex.status === 'finished' ? 'KẾT QUẢ CHUNG CUỘC' : 'XẾP HẠNG TẠM THỜI'}</div><h1 class="glitch" style="font-size:clamp(26px,4vw,44px);margin:8px 0">${esc(d.ex.title)}</h1>
    <div class="podium">${top.map((x, i) => x ? `<div class="pod p${x.rank <= 3 ? x.rank : 3}" style="--c:${x.color}"><div class="medal">${['#2', '#1', '#3'][i]}</div><div class="nm">${esc(x.name)}</div><div class="sc">${fmt(x.total)}</div><div class="small muted">hạng ${x.rank}</div></div>` : '<div></div>').join('')}</div>
    <div class="grid g2" style="text-align:left;max-width:1200px;margin:0 auto"><div>${(S.board = b, boardHTML(true))}</div>
      <section class="panel"><div class="panel-title">MVP · ĐÓNG GÓP CÁ NHÂN</div>${(d.mvp || []).map((m, i) => `<div class="brow" style="--c:${TM(m.team).color};grid-template-columns:46px 1fr 90px"><span class="rk">${i + 1}</span><div><div class="nm" style="font-size:14px">${esc(m.display_name)}</div><div class="bd">${esc(TM(m.team).name)}</div></div><span class="sc" style="font-size:18px">${fmt(m.pts)}</span></div>`).join('') || '<div class="empty">Chưa có dữ liệu.</div>'}</section></div>
    <p style="margin-top:24px"><button data-act="home">← Quay lại</button></p></main>`;
}

/* terminal */
const HIST = []; let hi = -1;
function termSys(text, cls) { const out = $('#out'); if (!out) return; const d = document.createElement('div'); d.innerHTML = `<span class="${cls || 'sys'}">» ${esc(text)}</span>`; out.append(d); out.scrollTop = out.scrollHeight; }
function termLine(l, mate) {
  const out = $('#out'); if (!out) return;
  if (l.clear && !mate) { out.innerHTML = ''; return; }
  const d = document.createElement('div'), prop = /^\[CHỜ\]/.test(l.msg || ''), raw = l.msg || '', hi = raw.lastIndexOf('→ Bước tiếp: ');
  const hint = hi >= 0 ? raw.slice(hi + 13) : '', body0 = (hi >= 0 ? raw.slice(0, hi) : raw).replace(/\n+$/, ''), body = l.ok ? body0 : '✖ ' + body0;
  d.innerHTML = `<span class="${mate ? 'mate' : 'cmd'}">${mate ? `<span class="who">[${esc(l.user)}]</span> ` : ''}❯ ${esc(l.cmd)}</span>\n<span class="${l.ok ? (prop ? 'prop' : '') : 'err'}">${esc(body)}</span>${hint ? `<span class="hint">→ BƯỚC TIẾP: ${esc(hint)}</span>` : ''}`;
  out.append(d); while (out.children.length > 300) out.firstChild.remove(); out.scrollTop = out.scrollHeight;
}
const Q = []; let lastSent = 0;
function send(cmd) {
  cmd = cmd.trim(); if (!cmd) return;
  if (!socket || !socket.connected) return termLine({ cmd, ok: false, msg: 'Mất kết nối máy chủ, đang thử lại…' });
  HIST.unshift(cmd); HIST.length = Math.min(HIST.length, 50); hi = -1; Q.push(cmd); if (Q.length === 1) pump();
}
function pump() {
  const cmd = Q[0]; if (!cmd) return; const wait = 220 - (Date.now() - lastSent); if (wait > 0) return setTimeout(pump, wait); lastSent = Date.now();
  socket.timeout(8000).emit('cmd', { command: cmd }, (e, r) => { termLine(e ? { cmd, ok: false, msg: 'Máy chủ không phản hồi.' } : { cmd, ok: r.ok, msg: r.msg, clear: r.clear }); Q.shift(); if (Q.length) pump(); });
}
function bindTerm() {
  $('#tf').addEventListener('submit', e => { e.preventDefault(); const i = $('#cmd'); send(i.value); i.value = ''; });
  $('#cmd').addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && HIST.length) { e.preventDefault(); hi = Math.min(HIST.length - 1, hi + 1); e.target.value = HIST[hi]; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(-1, hi - 1); e.target.value = hi < 0 ? '' : HIST[hi]; }
    if (e.key === 'Tab') { // gợi ý theo các lệnh trong help (không gợi ý lệnh ẩn)
      e.preventDefault(); const v = e.target.value.toLowerCase(), help = ((S.meta && S.meta.help) || '').split('\n').map(x => x.trim()).filter(x => x && !x.includes(' <?>') && /^[a-z]/.test(x)).flatMap(x => x.split(' | ')).map(x => x.replace(/ <.*$/, ''));
      const m = help.filter(x => x.startsWith(v)); if (m.length === 1) e.target.value = m[0] + ' '; else if (m.length) termSys(m.join('   '), 'sys');
    }
  });
}

/* ---------- Ban tổ chức ---------- */
async function vAdmin() {
  $('#root').innerHTML = topbar('<span class="team-chip" style="--c:var(--amber)"><i></i>Ban tổ chức</span>') + `<main class="container">
    <section class="hero admin-hero" style="--c:var(--neon)"><div class="hero-main"><div class="eyebrow">CONTROL ROOM</div><h1>Phòng điều khiển</h1><p>Ghép đội, điều khiển vòng đấu và theo dõi các trận theo thời gian thực.</p></div><div id="clockcard">${clockCard()}</div></section>
    <nav class="tabs">${[['live', 'ĐIỀU KHIỂN & GIÁM SÁT'], ['members', 'THÀNH VIÊN & ĐỘI'], ['history', 'KẾT QUẢ'], ['audit', 'NHẬT KÝ']].map(([k, v]) => `<button data-tab="${k}" class="${A.tab === k ? 'on' : ''}">${v}</button>`).join('')}</nav>
    <div id="tab"></div></main>`;
  try { const d = await api('/api/admin/overview'); Object.assign(A, d); S.ex = d.ex; S.board = d.board; S.schedule = d.schedule; S.teams = d.teams || []; setClock(); } catch (e) { toast(e.message, 'bad'); }
  paintTop(); adminTab();
}
async function adminTab() {
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === A.tab));
  const el = $('#tab'); if (!el) return; paintTop();
  if (A.tab === 'live') {
    const ex = S.ex;
    if (!ex) {
      el.innerHTML = `<div class="create-grid"><section class="panel"><div class="panel-title">TẠO TRẬN ĐẤU MỚI</div><form id="newex" class="steps-form">
        <fieldset><legend><i>1</i>Người tham gia</legend><div class="actions"><label>Nguồn người chơi<select id="ex-pool"><option value="online" selected>Những người đang online</option><option value="all">Tất cả học viên (kể cả chưa vào)</option><option value="tests">Chỉ tài khoản test (chạy thử)</option></select></label>
          <label>Tài khoản test (test.*)<select id="ex-tests"><option value="auto" selected>Tự động — chỉ trộn vào nếu giúp ghép đều</option><option value="include">Luôn trộn vào</option><option value="exclude">Bỏ ra</option></select></label>
          <button type="button" data-act="preview">Xem trước cách ghép</button></div><div id="preview"></div></fieldset>
        <fieldset><legend><i>2</i>Nội dung thi</legend><div class="checks" id="ex-labs">${(A.labs || []).map(l => `<label><input type="checkbox" value="${l.id}" checked> ${esc(l.title)}</label>`).join('')}</div>
          <div class="actions" style="margin-top:10px"><label>Mức độ<select id="ex-lv"><option value="mixed" selected>Ngẫu nhiên mỗi vòng (trộn Dễ / Vừa / Khó)</option>${Object.entries(A.levels || {}).map(([k, v]) => `<option value="${k}">Cố định ${v.name} — phạt chờ ${v.lock}s</option>`).join('')}</select></label></div></fieldset>
        <fieldset><legend><i>3</i>Thời gian</legend><div class="actions"><label>Tổng thời gian (phút)<input id="ex-dur" type="number" min="10" max="480" value="180"></label>
          <label>Mỗi vòng (phút)<input id="ex-round" type="number" min="5" max="120" value="20"></label>
          <label>Khi hết giờ<select id="ex-end"><option value="pause" selected>Tạm dừng để đánh giá</option><option value="finish">Kết thúc luôn & tổng kết</option></select></label></div>
          <p class="est" id="ex-est"></p></fieldset>
        <fieldset><legend><i>4</i>Tạo trận</legend><div class="actions"><label style="flex:3">Tên trận đấu<input id="ex-title" maxlength="200" placeholder="Để trống: tự đặt tên"></label><button class="primary">Ghép đội & tạo trận</button></div></fieldset>
        </form></section>
        <aside class="panel rules"><div class="panel-title">LUẬT GHÉP ĐỘI</div>
          <table class="rule-tbl"><thead><tr><th>Số người N</th><th>Cách ghép</th></tr></thead><tbody>
            <tr><td>N chia hết cho 4</td><td>Toàn bộ là đội <b>2 người</b></td></tr>
            <tr><td>N chia 4 dư 2</td><td>Thêm <b>2 người SOLO</b> đấu 1-1 với nhau</td></tr>
            <tr><td>N lẻ</td><td>Thêm <b>1 đội 3 người</b></td></tr></tbody></table>
          <h4>Tài khoản test</h4><p>Ở chế độ <b>Tự động</b>, tài khoản test chỉ được trộn vào nếu nhờ đó mọi đội đều đủ 2 người. Tài khoản test luôn đi cùng một học viên thật.</p>
          <div class="example"><span>30 học viên</span><em>+</em><span>2 test</span><em>→</em><span><b>16</b> đội</span><em>→</em><span><b>8</b> trận / vòng</span></div>
          <h4>Vòng đấu</h4><ul class="ticks"><li>Các vòng nối tiếp nhau tới hết giờ</li><li>Mỗi vòng bốc ngẫu nhiên <b>bài lab</b>, <b>mức độ</b> và <b>đối thủ</b></li><li>Ưu tiên đối thủ chưa gặp, cân bằng lượt tấn công / phòng thủ</li><li>Số đội lẻ: một đội được nghỉ luân phiên</li></ul>
          <div class="note">Khi bấm tạo trận, mọi người đang mở trang sẽ tự tải lại để vào đội.</div></aside></div>`;
      const est = () => { const d = +$('#ex-dur').value || 0, r = +$('#ex-round').value || 0, n = r ? Math.max(1, Math.floor(d / r)) : 0; $('#ex-est').innerHTML = n ? `→ <b>${n} vòng</b> × ${r} phút${d % r ? ` (vòng cuối kéo dài thêm ${d % r} phút)` : ''}` : ''; };
      ['#ex-dur', '#ex-round'].forEach(q => $(q).addEventListener('input', est)); est();
      return;
    }
    el.innerHTML = `<section class="panel"><div class="actions"><span><b>${esc(ex.title)}</b> <span class="muted">· ${ex.duration} phút · ${ex.mixed ? 'mức ngẫu nhiên, vòng này ' : 'mức '}${LVL[ex.level]} · hết giờ: ${ex.onEnd === 'finish' ? 'kết thúc' : 'tạm dừng'}</span></span><span style="flex:1"></span>
        ${ex.timeUp ? '<span class="tag paused">HẾT GIỜ · ĐANG ĐÁNH GIÁ</span>' : ''}<button data-ex="extend">+10 phút</button>
        ${ex.status === 'waiting' ? '<button class="primary" data-ex="start">Bắt đầu</button>' : ''}${ex.status === 'running' ? '<button data-ex="pause">Tạm dừng</button>' : ''}${ex.status === 'paused' ? '<button class="primary" data-ex="resume">Tiếp tục</button>' : ''}
        ${ex.stage.n < ex.stage.of ? `<button data-ex="next">Sang vòng ${ex.stage.n + 1}</button>` : ''}<button class="danger" data-ex="finish">Kết thúc & tổng kết</button></div></section>
      <div class="grid g4" style="margin-top:14px" id="matches"></div>
      <div class="grid g2" style="margin-top:14px"><div class="stack">${boardHTML(true)}${scheduleHTML()}
          <section class="panel"><div class="panel-title">ĐIỀU CHỈNH ĐIỂM</div><form class="actions" id="adj"><label>Đội<select id="adj-t">${(S.teams || []).map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select></label>
            <label>Điểm<input id="adj-p" type="number" min="-500" max="500" value="10"></label><label style="flex:2">Lý do<input id="adj-r" maxlength="200" placeholder="Bắt buộc"></label><button>ÁP DỤNG</button></form></section></div>
        <div class="stack"><section class="panel"><div class="panel-title">LIVE TIMELINE <span class="small" id="cmdcount"></span></div><div class="timeline" id="timeline"></div></section>
          <section class="panel"><div class="panel-title">NHẬT KÝ ĐIỂM</div><div class="timeline" id="scorelog" style="max-height:260px"></div></section>
          <section class="panel"><div class="panel-title">CẢNH BÁO</div><div class="alerts" id="alerts"></div></section></div></div>`;
    try { const d = await api('/api/state'); A.adm = d.admin; A.feed = d.feed || []; S.board = d.board; S.schedule = d.schedule; } catch (e) {}
    paintAdminLive(); paintTimeline(); paintScoreLog(); paintAlerts();
  } else if (A.tab === 'members') {
    const m = A.members || [], on = m.filter(x => x.online && !x.disabled);
    el.innerHTML = `<div class="grid g4"><section class="panel stat"><span class="eyebrow">ĐANG ONLINE</span><strong>${on.length}</strong><span class="small muted">${on.filter(x => x.test).length} tài khoản test</span></section>
      <section class="panel stat"><span class="eyebrow">TỔNG HỌC VIÊN</span><strong>${m.filter(x => !x.disabled).length}</strong><span class="small muted">${m.filter(x => x.disabled).length} bị khóa</span></section>
      <section class="panel stat"><span class="eyebrow">TRONG TRẬN</span><strong>${m.filter(x => x.team).length}</strong><span class="small muted">${(S.teams || []).length} đội</span></section>
      <section class="panel stat"><span class="eyebrow">CHƯA ĐƯỢC GHÉP</span><strong>${S.ex ? on.filter(x => !x.team).length : '—'}</strong><span class="small muted">online nhưng vào sau khi ghép</span></section></div>
      <section class="panel" style="margin-top:14px"><div class="panel-title">HỌC VIÊN</div><div class="actions" style="margin-bottom:12px"><button class="primary" data-act="sync">Đồng bộ học viên từ cyberEdu</button>
        <span class="muted small" style="margin-left:auto">Đội được ghép ngẫu nhiên khi tạo trận (tab Điều khiển). Khóa tài khoản để loại một người khỏi lần ghép sau.</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>HỌC VIÊN</th><th>LỚP</th><th>ĐỘI TRONG TRẬN</th><th>ĐĂNG NHẬP GẦN NHẤT</th><th></th></tr></thead><tbody>
      ${m.slice().sort((a, b) => (b.online - a.online) || a.name.localeCompare(b.name)).map(x => `<tr${x.disabled ? ' style="opacity:.5"' : ''}><td><span class="dot ${x.online ? 'on' : ''}"></span><b>${esc(x.name)}</b> <span class="muted small">${esc(x.username)}</span>${x.test ? ' <span class="tag">TEST</span>' : ''}</td><td class="small muted">${esc(x.className || '')}</td>
        <td>${x.team ? teamTag(x.team) : '<span class="muted">—</span>'}</td>
        <td class="small muted">${x.lastLogin ? new Date(x.lastLogin).toLocaleString('vi-VN') : 'Chưa vào'}</td><td><button class="ghost" data-udis="${x.id}" data-v="${x.disabled ? 0 : 1}">${x.disabled ? 'Mở khóa' : 'Khóa'}</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Chưa có học viên.</td></tr>'}</tbody></table></div></section>`;
  } else if (A.tab === 'history') {
    el.innerHTML = '<section class="panel"><div class="empty">Đang tải…</div></section>';
    try { const d = await api('/api/admin/exercises');
      el.innerHTML = `<section class="panel"><div class="panel-title">CÁC TRẬN ĐẤU <button data-act="final">Màn hình tổng kết gần nhất</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>TRẬN</th><th>TRẠNG THÁI</th><th>BẮT ĐẦU</th><th>ĐIỂM</th><th>SỰ KIỆN</th><th></th></tr></thead><tbody>
        ${d.exercises.map(x => `<tr><td><b>${esc(x.title)}</b><div class="muted small">${x.duration_min} phút${x.level ? ' · mức ' + LVL[x.level] : ''}</div></td><td>${STATUS[x.status][0]}</td><td class="small">${x.started_at ? new Date(x.started_at).toLocaleString('vi-VN') : '—'}</td>
          <td class="small mono">${Object.entries(x.totals || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, p]) => `${esc(((x.teams || []).find(z => z.id === t) || { name: t }).name)} ${p}`).join(' · ') || '—'}</td><td>${x.events}</td><td><a href="/api/admin/report.csv?id=${x.id}">CSV</a></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Chưa có trận nào.</td></tr>'}</tbody></table></div></section>`;
    } catch (e) { el.innerHTML = `<section class="panel"><div class="empty">${esc(e.message)}</div></section>`; }
  } else if (A.tab === 'audit') {
    try { const d = await api('/api/admin/audit');
      el.innerHTML = `<section class="panel"><div class="panel-title">NHẬT KÝ QUẢN TRỊ & ĐĂNG NHẬP</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>THỜI ĐIỂM</th><th>TÀI KHOẢN</th><th>HÀNH ĐỘNG</th><th>CHI TIẾT</th><th>IP</th></tr></thead><tbody>
        ${d.audit.map(x => `<tr><td class="small">${new Date(x.created_at).toLocaleString('vi-VN')}</td><td>${esc(x.username || '—')}</td><td class="mono small">${esc(x.action)}</td><td class="small">${esc(x.detail)}</td><td class="small muted">${esc(x.ip)}</td></tr>`).join('')}</tbody></table></div></section>`;
    } catch (e) { el.innerHTML = `<section class="panel"><div class="empty">${esc(e.message)}</div></section>`; }
  }
}
function paintAdminLive() {
  paintBoards(); const el = $('#matches'), a = A.adm; if (!el || !a) return;
  const cnt = l => (l || []).filter(x => x.done).length + '/' + (l || []).length;
  el.innerHTML = a.matches.map((m, mi) => { const v = m.view || {}, st = v.status || {};
    const side = (t, role, l) => `<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;margin-top:6px">${teamTag(t)}<span class="small muted">${(TM(t).members || []).map(x => esc(x.name)).join(' + ')}</span><span class="flag ${m.done[t] ? 'on' : ''}">${role} ${cnt(l)}${m.done[t] ? ' ✓' : ''}</span>${m.lock[t] ? `<span class="flag" style="color:var(--red);border-color:var(--red)">khóa ${m.lock[t]}s</span>` : ''}${m.wrongs && m.wrongs[t] ? `<span class="flag" style="color:var(--amber);border-color:var(--amber)">sai ${m.wrongs[t]}</span>` : ''}</div>`;
    return `<section class="panel match-card" style="padding:10px 12px"><div class="panel-title" style="margin-bottom:4px"><span>TRẬN ${mi + 1}</span><span class="lamp ${st.lv}" style="font-size:10px;padding:2px 6px"><i></i>${esc(st.text || '')}</span></div>
      ${side(m.atk, 'ATK', m.obj.attack)}${side(m.def, 'DEF', m.obj.defense)}<p class="small" style="color:var(--atk);margin:8px 0 0;min-height:1.4em">${esc(v.adminInfo || '')}</p></section>`; }).join('');
}
function paintTimeline() {
  const el = $('#timeline'); if (!el) return; const f = (A.feed || []).slice(-200);
  el.innerHTML = f.slice().reverse().map(l => `<div class="tl ${l.ok ? '' : 'bad'}" style="--c:${TM(l.team).color}"><time>${hhmm(l.at)}</time>${teamTag(l.team)} ${esc(l.user)} <b class="mono">❯ ${esc(l.cmd)}</b><pre>${esc(l.msg)}</pre></div>`).join('') || '<div class="empty">Chưa có hoạt động.</div>';
  const c = $('#cmdcount'); if (c) c.textContent = f.length + ' lệnh gần nhất';
}
function paintScoreLog() { const el = $('#scorelog'); if (!el) return; el.innerHTML = (A.scoreLog || []).map(s => `<div class="tl" style="--c:${TM(s.team).color}"><time>${hhmm(s.at)}</time><b style="color:${s.pts > 0 ? 'var(--neon)' : 'var(--red)'}">${s.pts > 0 ? '+' : ''}${s.pts}</b> ${teamTag(s.team)} · ${esc(s.reason)}</div>`).join('') || '<div class="empty">Chưa có điểm.</div>'; }

/* ---------- sự kiện giao diện ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button, a'); if (!b) return;
  try {
    if (b.dataset.act === 'logout') { await api('/api/logout', {}); location.href = '/'; }
    else if (b.dataset.act === 'final') { e.preventDefault(); vFinal(); }
    else if (b.dataset.act === 'home') { ME.role === 'admin' ? vAdmin() : vPlayer(); }
    else if (b.dataset.team) { await api('/api/team', { team: b.dataset.team }); location.reload(); }
    else if (b.dataset.ptab) { S.tab = b.dataset.ptab; history.replaceState(null, '', '#' + S.tab); playerTab([]); if (S.tab === 'mission') { const d = await api('/api/state'); (d.feed || []).forEach(l => termLine(l, l.username !== ME.username)); } }
    else if (b.dataset.chal) { S.openChal = b.dataset.chal; paintChals(true); const dd = $('#chal-detail'); if (dd) { dd.scrollIntoView({ behavior: 'smooth', block: 'center' }); const i = $('#flag-ans'); if (i) i.focus(); } }
    else if (b.dataset.skip) { if (!confirm('Đổi đề này? Đội bị trừ 5 điểm.')) return; socket.timeout(8000).emit('flag', { id: b.dataset.skip, skip: true }, (er, r) => { if (er) return toast('Máy chủ không phản hồi.', 'bad'); toast(r.msg, r.ok ? 'warn' : 'bad'); S.openChal = null; }); }
    else if (b.dataset.cmd) send(b.dataset.cmd);
    else if (b.dataset.tg) { const f = S.view && S.view.sub && S.view.sub.flags; send(f && f[b.dataset.tg] ? b.dataset.off : b.dataset.on); }
    else if (b.dataset.form) { let cmd = b.dataset.form; const box = b.closest('.actions') || document; box.querySelectorAll('[data-fld]').forEach(sel => { cmd = cmd.replace('{' + sel.dataset.fld + '}', sel.value); }); send(cmd); }
    else if (b.dataset.tab) { A.tab = b.dataset.tab; if (A.tab === 'members') { const d = await api('/api/admin/overview'); A.members = d.members; } adminTab(); }
    else if (b.dataset.ex) { if (b.dataset.ex === 'finish' && !confirm('Kết thúc trận đấu và công bố kết quả? Không thể tiếp tục sau khi kết thúc.')) return; if (b.dataset.ex === 'next' && !confirm('Chuyển sang vòng tiếp theo ngay?')) return; await api('/api/admin/exercise', { action: b.dataset.ex, minutes: 10 }); }
    else if (b.dataset.act === 'preview') { const d = await api('/api/admin/preview', { pool: $('#ex-pool').value, tests: $('#ex-tests').value }); const pv = $('#preview');
      pv.innerHTML = `<div class="banner">${d.total} người → dùng ${d.used} (${d.tests} tài khoản test) → <b>${d.teams.length} đội</b>${d.layout ? ` (${d.layout.duo} đội 2${d.layout.solo ? ', ' + d.layout.solo + ' solo đấu 1-1' : ''}${d.layout.trio ? ', 1 đội 3' : ''})` : ''}, ${Math.floor(d.teams.length / 2)} trận mỗi vòng${d.teams.length % 2 ? ', 1 đội nghỉ luân phiên' : ''}.<div class="small muted" style="margin-top:6px">${d.teams.map(t => `<b>${esc(t.name)}</b>: ${esc(t.members.join(' + '))}`).join(' · ')}</div><div class="small muted">Đây chỉ là ví dụ — khi tạo trận sẽ xáo lại ngẫu nhiên.</div></div>`; }
    else if (b.dataset.act === 'sync') { b.disabled = true; const d = await api('/api/admin/sync', {}); toast(`Đồng bộ xong: ${d.total} học viên (${d.added} mới).`, 'good'); const o = await api('/api/admin/overview'); A.members = o.members; adminTab(); }
    else if (b.dataset.udis) { await api('/api/admin/user', { id: +b.dataset.udis, disabled: b.dataset.v === '1' }); }
  } catch (err) { toast(err.message, 'bad'); b.disabled = false; }
});
document.addEventListener('change', async e => {
  const t = e.target;
  try {
    
  } catch (err) { toast(err.message, 'bad'); }
});
document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.id === 'newex') { e.preventDefault(); try { await api('/api/admin/exercise', { action: 'create', labs: [...document.querySelectorAll('#ex-labs input:checked')].map(x => x.value), level: $('#ex-lv').value, duration: +$('#ex-dur').value, roundMin: +$('#ex-round').value, onEnd: $('#ex-end').value, pool: $('#ex-pool').value, tests: $('#ex-tests').value, title: $('#ex-title').value }); const o = await api('/api/admin/overview'); Object.assign(A, o); S.ex = o.ex; S.schedule = o.schedule; adminTab(); } catch (err) { toast(err.message, 'bad'); } }
  if (f.id === 'adj') { e.preventDefault(); try { await api('/api/admin/score', { team: $('#adj-t').value, points: +$('#adj-p').value, reason: $('#adj-r').value }); $('#adj-r').value = ''; toast('Đã điều chỉnh điểm.', 'good'); } catch (err) { toast(err.message, 'bad'); } }
  if (f.id === 'flagf') {
    e.preventDefault(); const id = f.dataset.id, ans = $('#flag-ans').value;
    socket.timeout(8000).emit('flag', { id, answer: ans }, (er, r) => { if (er) return toast('Máy chủ không phản hồi.', 'bad'); toast(r.msg, r.ok ? 'good' : 'bad'); if (r.ok) { S.openChal = null; const i = $('#flag-ans'); if (i) i.blur(); } });
  }
});
boot();
