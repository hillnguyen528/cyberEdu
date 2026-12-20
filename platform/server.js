// cyberEdu: máy chủ học tập An toàn thông tin, có tài khoản, lớp học và trang quản trị. Chạy: node server.js (không cần cài gói nào).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { promisify } = require('util');
const BANK = require('./content/proactive-defense/questions.js');
const PC = require('./content/prompt.js');
const FLASH = require('./public/flashcards-defense.js'), FLASH_IDS = new Set(FLASH.map(c => c.id));
const scrypt = promisify(crypto.scrypt);

const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'db.json');
const PUB = path.join(__dirname, 'public');
const DOC_DIR = path.join(path.dirname(DB_FILE), 'docs'), DOC_MAX = 60 * 1024 * 1024; // tài liệu PDF, lưu cạnh db.json
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const SESSION_DAYS = 14;
const CHALLENGE_URL = (process.env.CHALLENGE_URL || 'http://localhost:3001').replace(/\/$/, ''), CHALLENGE_SECRET = process.env.CHALLENGE_SSO_SECRET || '';
const QS = BANK.QUESTIONS, MODS = BANK.MODULES, DOMS = BANK.DOMAINS;
if (DOMS.reduce((a, d) => a + d.w, 0) !== 100 || [...new Set(DOMS.flatMap(d => d.mods))].length !== MODS.length) { console.error('DOMAINS trong questions.js phải phủ đủ 20 module và tổng tỷ trọng bằng 100.'); process.exit(1); }
const META = () => ({ modules: MODS, domains: DOMS });

/* ---------- nội dung chấm điểm (chỉ nằm trên máy chủ) ---------- */
const LAB_TASKS = {
  l1a: 'Xem địa chỉ IP của máy', l1b: 'Ping scan 10.0.10.0/24', l1c: 'Dò phiên bản dịch vụ files01', l1d: 'Tìm máy mở Telnet',
  l2a: 'Liệt kê cổng đang lắng nghe', l2b: 'Tắt dịch vụ telnet', l2c: 'Cấm root đăng nhập SSH', l2d: 'Bật ufw default deny',
  l3a: 'Đếm lần SSH thất bại', l3b: 'Thống kê theo IP nguồn', l3c: 'Kiểm tra đăng nhập thành công', l3d: 'Chặn IP tấn công',
  l4a: 'Xem cuối access log nginx', l4b: 'Đếm request lỗi 404', l4c: 'Tìm IP gửi nhiều request nhất', l4d: 'Tìm dấu vết SQL injection',
  l5a: 'Tìm tài khoản UID 0 lạ', l5b: 'Kiểm tra nhóm sudo', l5c: 'Liệt kê tài khoản có shell', l5d: 'Khóa tài khoản lạ',
  l6a: 'Tìm kết nối ra ngoài bất thường', l6b: 'Tìm tiến trình đáng ngờ', l6c: 'Diệt tiến trình độc hại', l6d: 'Gỡ cơ chế bám trụ trong crontab'
};
const LAB_PTS = 50, SCN_PTS = 150;
const SCN = { fw: 'Viết luật firewall', log: 'Đọc access log', pkt: 'Phân tích gói tin', phish: 'Phân tích email lừa đảo', ir: 'Ứng phó ransomware', risk: 'Đánh giá rủi ro định lượng' };
const CTF = [
  { id: 'c1', pts: 50, t: 'Giải mã Base64', d: 'Một ghi chú trong cấu hình có chuỗi sau. Giải mã để lấy flag. Gợi ý: trên Linux/macOS (hoặc Lab terminal) dùng lệnh <code>echo CHUỖI | base64 -d</code>.', puz: 'RURVe2RlZmVuc2VfaW5fZGVwdGh9', f: 'edu{defense_in_depth}' },
  { id: 'c2', pts: 50, t: 'Cổng quen mặt', d: 'Dịch vụ nào mặc định nghe ở cổng 3389/tcp? Trả lời bằng tên viết tắt, chữ thường, dạng <code>EDU{xxx}</code>.', f: 'edu{rdp}' },
  { id: 'c3', pts: 100, t: 'Chia subnet', d: 'Máy có địa chỉ 172.16.37.200/20. Địa chỉ mạng (network address) của nó là gì? Dạng <code>EDU{a.b.c.d}</code>.', f: 'edu{172.16.32.0}' },
  { id: 'c4', need: 'lab', pts: 100, t: 'Banner grabbing', d: 'Trong Lab terminal, máy files01 (10.0.10.25) có một dịch vụ web chạy ở cổng lạ. Tìm cổng đó bằng <code>nmap -sV</code> rồi đọc trang chủ bằng <code>curl</code>.', f: 'edu{banner_grabbing}' },
  { id: 'c5', need: 'lab', pts: 150, t: 'Ai đang dò mật khẩu?', d: 'Trong <code>/var/log/auth.log</code> của Lab terminal, IP nào có nhiều lần đăng nhập SSH thất bại nhất? Dạng <code>EDU{ip}</code>.', f: 'edu{203.0.113.77}' },
  { id: 'c6', need: 'lab', pts: 150, t: 'File ẩn', d: 'Thư mục home của analyst trong Lab terminal có một thư mục ẩn. Nội dung bên trong bị xoay ROT13. Gợi ý: <code>ls -a</code>, rồi <code>cat FILE | tr \'A-Za-z\' \'N-ZA-Mn-za-m\'</code>.', f: 'edu{least_privilege}' },
  { id: 'c7', pts: 100, t: 'Hash yếu', d: 'Cơ sở dữ liệu bị lộ chứa hash MD5 không có salt bên dưới. Mật khẩu gốc là một từ tiếng Anh rất phổ biến. Dạng <code>EDU{matkhau}</code>.', puz: '5f4dcc3b5aa765d61d8327deb882cf99', f: 'edu{password}' },
  { id: 'c8', need: 'scn', pts: 200, t: 'Luật firewall chuẩn', d: 'Hoàn thành bài "Viết luật firewall" ở mục Tình huống. Khi mọi gói thử đều đạt, flag sẽ hiện ra.', f: 'edu{default_deny}' },
  { id: 'c9', need: 'lab', pts: 50, t: 'Cổng hồi đáp', d: 'Trong Lab terminal, máy lạ 10.0.10.77 không có tên miền chỉ mở đúng một cổng. Đó là cổng nào? Dạng <code>EDU{số_cổng}</code>.', f: 'edu{4444}' },
  { id: 'c10', pts: 100, t: 'Hex không phải mã hóa', d: 'Chuỗi dưới đây chỉ là các byte viết ở dạng thập lục phân (hex). Đổi từng cặp ký tự thành ký tự ASCII để đọc flag.', puz: '4544557b6865785f69735f6e6f745f656e6372797074696f6e7d', f: 'edu{hex_is_not_encryption}' },
  { id: 'c11', need: 'lab', pts: 100, t: 'Tài khoản ma', d: 'Trong Lab terminal, ngoài root còn một tài khoản khác có UID 0 trong <code>/etc/passwd</code>. Tên tài khoản đó là gì? Dạng <code>EDU{ten}</code>.', f: 'edu{sysbackup}' },
  { id: 'c12', need: 'lab', pts: 100, t: 'Công cụ của kẻ tấn công', d: 'Trong <code>/var/log/nginx/access.log</code> của Lab terminal có request SQL injection. User-Agent cho biết kẻ tấn công dùng công cụ tự động nào? Chỉ ghi tên công cụ, chữ thường, dạng <code>EDU{ten}</code>.', f: 'edu{sqlmap}' },
  { id: 'c13', need: 'lab', pts: 150, t: 'Kẻ bám trụ', d: 'Lab terminal: crontab đang chạy định kỳ một file ẩn trong <code>/tmp</code>. Đọc file đó, flag được giấu ở dòng chú thích và mã hóa Base64.', f: 'edu{persistence_hunter}' },
  { id: 'c14', pts: 150, t: 'Token không đáng tin', d: 'Ứng dụng web lưu quyền người dùng trong JWT dưới đây và không kiểm tra chữ ký (<code>alg: none</code>). Phần giữa hai dấu chấm là payload mã hóa Base64. Giải mã để thấy flag. Gợi ý: <code>echo PAYLOAD | base64 -d</code> (trên Linux/macOS hoặc Lab terminal).', puz: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJ1c2VyIjoiZ3Vlc3QiLCJyb2xlIjoidXNlciIsIm5vdGUiOiJFRFV7bmV2ZXJfdHJ1c3RfY2xpZW50X3Rva2Vuc30ifQ.', f: 'edu{never_trust_client_tokens}' },
  { id: 'c15', need: 'scn', pts: 200, t: 'Rủi ro có giá', d: 'Hoàn thành bài "Đánh giá rủi ro định lượng" ở mục Tình huống. Khi tính đúng, flag sẽ hiện ra.', f: 'edu{risk_is_money}' }
];
const CTF_MAX = CTF.reduce((s, c) => s + c.pts, 0);
// CTF riêng của khóa Ethical Hacking. Tiến độ lưu ở progress.ctfc[khóa][id], không lẫn với CTF của khóa Proactive Defense.
const COURSE_CTF = { 'ethical-hacking': require('./content/ethical-hacking/ctf.js') };
// Thử thách gắn với Lab terminal: có ở cả hai khóa, tiến độ chung ở progress.ctf (giải một lần, hai khóa cùng ghi nhận).
const LAB_CTF = CTF.filter(c => c.need === 'lab').map(c => Object.assign({ cat: 'lab', lv: c.pts <= 50 ? 1 : c.pts <= 100 ? 2 : 3 }, c));
const ownCtf = cid => COURSE_CTF[cid] && COURSE_CTF[cid].concat(cid === 'ethical-hacking' ? LAB_CTF : []);
const ctfDone = (x, cid, id) => (COURSE_CTF[cid] || []).some(c => c.id === id) ? !!((((x.progress || {}).ctfc || {})[cid] || {})[id]) : !!(x.progress || { ctf: {} }).ctf[id];
// Toàn bộ thử thách tính cho một khóa: khóa CTF = bộ cơ bản (không cần lab) + bộ riêng của khóa; khóa khác = bộ riêng, hoặc bộ Proactive Defense.
const courseCtf = (c, u) => c.kind === 'ctf' ? CTF.filter(t => !t.need).concat(ownCtf(c.id) || []) : ownCtf(c.id) || (u ? ctfFor(u) : CTF) || [];
const FW_ZONES = ['any', 'internet', 'lan', 'admin'], FW_PORTS = ['any', '22', '23', '80', '443', '3306', '3389'];
const FW_TESTS = [['internet', '443', 'ALLOW'], ['internet', '80', 'ALLOW'], ['lan', '443', 'ALLOW'], ['admin', '22', 'ALLOW'], ['internet', '22', 'DENY'], ['lan', '22', 'DENY'], ['admin', '23', 'DENY'], ['lan', '3306', 'ALLOW'], ['internet', '3306', 'DENY'], ['internet', '3389', 'DENY']];

/* ---------- lưu trữ ---------- */
let db = { qz: [], assigns: [], subs: [], users: {}, sessions: {}, attempts: [], events: [], classes: [], courses: [], videos: [], comments: [], notifs: [], docs: [], prompts: [], promptCfg: { open: true, reveal: false }, threads: [], posts: [], demo: [], demoCfg: { bee: '' }, anon: {}, gone: [] };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); } catch (e) { if (e.code !== 'ENOENT') { console.error('Không đọc được ' + DB_FILE + ': ' + e.message); process.exit(1); } }
let saveT = null;
function flush() { clearTimeout(saveT); saveT = null; const tmp = DB_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, DB_FILE); }
const save = () => { if (!saveT) saveT = setTimeout(() => { try { flush(); } catch (e) { console.error('Lỗi ghi dữ liệu: ' + e.message); } }, 300); };
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { try { if (saveT) flush(); } catch (e) {} process.exit(0); });

const now = () => Date.now();
const uid = () => crypto.randomBytes(9).toString('base64url');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const genPass = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 10; i++) s += a[crypto.randomInt(a.length)]; return s; };
async function hashPw(pw) { const salt = crypto.randomBytes(16).toString('hex'); const h = await scrypt(pw, salt, 64); return { salt, hash: h.toString('hex') }; }
async function checkPw(pw, rec) { if (!rec) return false; const h = await scrypt(String(pw), rec.salt, 64); return crypto.timingSafeEqual(h, Buffer.from(rec.hash, 'hex')); }
function logEvent(u, type, detail) { db.events.push({ t: now(), uid: u.id, type, detail: detail || '' }); if (db.events.length > 5000) db.events.splice(0, db.events.length - 5000); }
const blankProgress = () => ({ examBest: 0, lab: {}, scn: {}, ctf: {}, ctfWrong: {}, learned: {}, cards: {} });
const USERNAME = /^[a-z0-9._-]{3,32}$/;
const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60);

async function createUser(username, name, role, password, opts) {
  opts = opts || {};
  const u = { id: uid(), username, name: name || username, role, pw: await hashPw(password), mustChange: opts.mustChange !== undefined ? opts.mustChange : role !== 'admin' || !process.env.ADMIN_PASSWORD,
    classIds: role === 'student' && opts.classId ? [opts.classId] : [], disabled: false, createdAt: now(), lastLogin: 0, lastSeen: 0, progress: blankProgress() };
  db.users[u.id] = u; return u;
}
const findByName = n => Object.values(db.users).find(u => u.username === n);
const classOf = id => db.classes.find(c => c.id === id) || null;
const className = id => (classOf(id) || {}).name || 'Chưa xếp lớp';
/* ---------- khóa học, ghi danh ---------- */
// Mỗi lớp thuộc một khóa học. Học viên được ghi danh vào khóa khi thuộc ít nhất một lớp của khóa đó.
const courseOf = id => db.courses.find(c => c.id === id) || null;
const classesOf = u => (u.classIds || []).map(classOf).filter(Boolean);
const classNames = u => classesOf(u).map(c => c.name).join(', ') || 'Chưa xếp lớp';
const courseIdsOf = u => u.role === 'admin' ? db.courses.map(c => c.id) : [...new Set(classesOf(u).map(c => c.courseId))].filter(courseOf);
const inCourse = (u, cid) => courseIdsOf(u).includes(cid);
const hasKind = (u, kind) => courseIdsOf(u).some(id => (courseOf(id) || {}).kind === kind);
// Khóa loại 'ctf' (vd khóa chỉ có CTF): học viên chỉ có trang thông tin khóa, danh sách lớp và các bài CTF làm độc lập (không cần Lab terminal/Tình huống).
// Không gian học tập theo LỚP: học viên chỉ thấy bài viết/bình luận/xếp hạng của người cùng lớp (trong khóa đó) và của giảng viên.
const myCls = (u, cid) => (u.classIds || []).filter(id => (classOf(id) || {}).courseId === cid);
const peerOk = (u, authorId, cid) => { if (!u || u.role === 'admin' || authorId === u.id) return true; const a = db.users[authorId] || db.anon[authorId]; if (!a || a.role === 'admin') return true; const m = new Set(myCls(u, cid)); return (a.classIds || []).some(id => m.has(id)); };
const inCls = (u, classId) => !classId || u.role === 'admin' || (u.classIds || []).includes(classId);
const thVis = (u, th) => peerOk(u, th.uid, th.courseId) && inCls(u, th.classId);
const docVisible = (u, d) => inCourse(u, d.courseId) && (u.role === 'admin' || !d.classId || (u.classIds || []).includes(d.classId));
const ctfFor = u => hasKind(u, 'defense') ? CTF : hasKind(u, 'ctf') ? CTF.filter(c => !c.need) : null;
// Học viên chỉ thuộc khóa loại 'ctf' (khóa chỉ có CTF) không được dùng tính năng chung toàn hệ thống (Prompt Challenge) vì lộ tên/lớp học viên khóa khác.
const ctfOnly = u => u.role !== 'admin' && courseIdsOf(u).length > 0 && courseIdsOf(u).every(id => courseOf(id).kind === 'ctf');
const noCtfOnly = u => { if (ctfOnly(u)) fail(403, 'Tính năng này không thuộc khóa học của bạn.'); };
const needDefense = u => { if (!hasKind(u, 'defense')) fail(403, 'Bạn chưa được ghi danh vào khóa Proactive Defense.'); };
// Phần dùng chung cho hai khóa có sẵn: Lab terminal, Đấu trường. Tiến độ lab lưu theo học viên, tính cho cả hai khóa.
const coreCourse = c => !!c && (c.kind === 'defense' || c.id === 'ethical-hacking');
const inCore = u => courseIdsOf(u).some(id => coreCourse(courseOf(id)));
const courseOr404 = (u, id) => { const c = courseOf(String(id || '')); if (!c || !inCourse(u, c.id)) fail(404, 'Không tìm thấy khóa học hoặc bạn chưa được ghi danh.'); return c; };
const studentsInCourse = cid => { const cls = new Set(db.classes.filter(c => c.courseId === cid).map(c => c.id)); return Object.values(db.users).filter(x => x.role === 'student' && (x.classIds || []).some(id => cls.has(id))); };
const courseRow = c => ({ id: c.id, name: c.name, desc: c.desc || '', kind: c.kind, createdAt: c.createdAt });
const VIDEO_PTS = 20;
const videoXp = (u, cid) => db.videos.filter(v => v.courseId === cid && (u.vids || {})[v.id]).length * VIDEO_PTS;
/* ---------- thông báo ---------- */
function notify(uids, text, link) {
  const t = now();
  for (const id of new Set(uids)) if (db.users[id]) db.notifs.push({ id: uid(), uid: id, t, text: String(text).slice(0, 300), link: link || '', read: 0 });
  if (db.notifs.length > 5000) db.notifs.splice(0, db.notifs.length - 5000);
}
/* ---------- xóa tài khoản ---------- */
// Xóa mọi dữ liệu cá nhân. Thảo luận và bình luận được giữ cho người khác đọc nhưng gắn sang một mã ngẫu nhiên, hiện tên "Ẩn danh".
// db.anon chỉ nhớ lớp của mã đó, để bài viết không lộ sang lớp khác. db.gone báo cho Đấu trường biết để ẩn danh theo (chỉ lưu mã băm).
const ANON = 'Ẩn danh';
const goneKey = username => crypto.createHmac('sha256', CHALLENGE_SECRET).update('gone:' + username).digest('base64url');
function forgetUser(x) {
  dropSessions(x.id);
  for (const m of [live, qzLive]) for (const [k, v] of m) if (v.uid === x.id) m.delete(k);
  for (const s of db.subs) if (s.uid === x.id && s.file) try { fs.unlinkSync(subFile(s)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  for (const k of ['subs', 'attempts', 'qz', 'events', 'notifs', 'prompts']) db[k] = db[k].filter(r => r.uid !== x.id);
  db.demo = db.demo.filter(r => r.by !== x.username);
  const aid = 'anon-' + uid(), at = new RegExp('(^|[^\\w.@])@' + x.username.replace(/[.]/g, '\\.') + '(?![a-z0-9_-]|\\.[a-z0-9])', 'gi'), hide = s => String(s || '').replace(at, '$1' + ANON);
  for (const o of [...db.threads, ...db.posts, ...db.comments]) {
    if (o.uid === x.id) { o.uid = aid; db.anon[aid] = { classIds: (x.classIds || []).slice() }; }
    for (const k of ['likes', 'likeN']) if (o[k]) o[k] = o[k].filter(id => id !== x.id);
    for (const k of ['title', 'body', 'text']) if (o[k]) o[k] = hide(o[k]);
  }
  for (const n of db.notifs) { n.text = hide(n.text); if (n.link === '#/hoc-vien/' + x.id) n.link = '#/hoc-vien'; if (n.text.startsWith(x.name + ' ')) n.text = ANON + n.text.slice(x.name.length); }
  if (CHALLENGE_SECRET) db.gone = db.gone.concat({ h: goneKey(x.username), t: now() }).slice(-5000);
  delete db.users[x.id];
}
const adminIds = () => Object.values(db.users).filter(x => x.role === 'admin' && !x.disabled).map(x => x.id);
const sameCode = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(String(a))), Buffer.from(sha(String(b))));
const CODE_RE = /^\S{6,64}$/;

/* ---------- thống kê ---------- */
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
// Điểm ước tính theo blueprint: tỷ lệ đúng từng domain nhân tỷ trọng, chỉ tính domain đã có dữ liệu. cover = tổng tỷ trọng đã có dữ liệu.
function blueprint(mods) {
  let sum = 0, cover = 0;
  for (const d of DOMS) { let r = 0, n = 0; for (const m of d.mods) if (mods[m]) { r += mods[m][0]; n += mods[m][1]; } if (n) { sum += d.w * r / n; cover += d.w; } }
  return { bp: cover ? Math.round(sum / cover * 100) : null, bpCover: cover };
}
function statsFor(u, atts) {
  const p = u.progress, exams = atts.filter(a => a.mode === 'exam');
  const mods = {}; let answered = 0, right = 0;
  for (const a of atts) for (const it of a.items) { const m = it[1]; mods[m] = mods[m] || [0, 0]; mods[m][1]++; answered++; if (it[3]) { mods[m][0]++; right++; } }
  const scored = exams.filter(a => a.n >= 10), last3 = scored.slice(-3);
  const ready = last3.length ? Math.round(last3.reduce((s, a) => s + pct(a.correct, a.n), 0) / last3.length) : null;
  const ctfPts = CTF.reduce((s, c) => s + (p.ctf[c.id] ? c.pts : 0), 0);
  const lab = Object.keys(p.lab).length, scn = Object.keys(p.scn).length;
  const xp = { exam: p.examBest || 0, lab: lab * LAB_PTS, scn: scn * SCN_PTS, ctf: ctfPts };
  xp.total = xp.exam + xp.lab + xp.scn + xp.ctf;
  const weak = Object.entries(mods).filter(([, v]) => v[1] >= 3 && v[0] / v[1] < 0.6).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 3).map(([m]) => Number(m));
  let status = 'none';
  if (ready != null) status = ready >= 80 ? 'ready' : ready >= 70 ? 'near' : ready >= 50 ? 'study' : 'help';
  const fc = { kKnown: 0, kReview: 0, qKnown: 0, qReview: 0 };
  for (const [id, v] of Object.entries(p.cards || {})) { const k = id[0] === 'k' ? 'k' : 'q'; fc[k + (v.k ? 'Known' : 'Review')]++; }
  return { xp, lab, scn, ctf: Object.keys(p.ctf).length, learned: Object.keys(p.learned || {}).length, flash: fc, attempts: atts.length, exams: exams.length,
    bestPct: exams.length ? Math.max(...exams.map(a => pct(a.correct, a.n))) : null,
    lastPct: exams.length ? pct(exams[exams.length - 1].correct, exams[exams.length - 1].n) : null,
    ready, status, weak, mods, accuracy: pct(right, answered), answered, ...blueprint(mods),
    doms: DOMS.map(d => d.mods.reduce((a, m) => mods[m] ? [a[0] + mods[m][0], a[1] + mods[m][1]] : a, [0, 0])) };
}
// Thống kê thi thử theo ngân hàng riêng của khóa (vd Ethical Hacking, bài làm ở db.qz): cùng dạng trường với statsFor để giao diện dùng chung.
function qzStatsFor(B, atts) {
  const exams = atts.filter(a => a.mode === 'exam'), mods = {}; let answered = 0, right = 0;
  for (const a of atts) for (const it of a.items) { const m = it[1]; mods[m] = mods[m] || [0, 0]; mods[m][1]++; answered++; if (it[3]) { mods[m][0]++; right++; } }
  const last3 = exams.filter(a => a.n >= 10).slice(-3), ready = last3.length ? Math.round(last3.reduce((x, a) => x + pct(a.correct, a.n), 0) / last3.length) : null;
  const weak = Object.entries(mods).filter(([, v]) => v[1] >= 3 && v[0] / v[1] < 0.6).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 3).map(([m]) => Number(m));
  const doms = B.DOMAINS.map(d => d.mods.reduce((a, m) => mods[m] ? [a[0] + mods[m][0], a[1] + mods[m][1]] : a, [0, 0]));
  let sum = 0, cover = 0, tw = B.DOMAINS.reduce((a, d) => a + d.w, 0) || 100; B.DOMAINS.forEach((d, i) => { if (doms[i][1]) { sum += d.w * doms[i][0] / doms[i][1]; cover += d.w; } });
  const status = ready == null ? 'none' : ready >= 80 ? 'ready' : ready >= 70 ? 'near' : ready >= 50 ? 'study' : 'help';
  return { attempts: atts.length, exams: exams.length, bestPct: exams.length ? Math.max(...exams.map(a => pct(a.correct, a.n))) : null, lastPct: exams.length ? pct(exams[exams.length - 1].correct, exams[exams.length - 1].n) : null,
    ready, status, weak, mods, accuracy: pct(right, answered), answered, bp: cover ? Math.round(sum / cover * 100) : null, bpCover: Math.round(cover / tw * 100), doms };
}
function attemptsBy() { const g = {}; for (const a of db.attempts) (g[a.uid] = g[a.uid] || []).push(a); return g; }
const attemptRow = a => ({ id: a.id, mode: a.mode, mod: a.mod, n: a.n, correct: a.correct, pct: pct(a.correct, a.n), score: a.score, startedAt: a.startedAt, endedAt: a.endedAt });
const publicUser = u => ({ id: u.id, username: u.username, name: u.name, role: u.role, mustChange: !!u.mustChange, classIds: u.classIds || [], className: u.role === 'student' ? classNames(u) : null,
  courses: courseIdsOf(u).map(id => Object.assign(courseRow(courseOf(id)), { docs: docsIn(id).filter(d => docVisible(u, d)).length })),
  classes: (u.role === 'admin' ? db.classes : classesOf(u)).filter(c => courseOf(c.courseId)).map(c => ({ id: c.id, name: c.name, courseId: c.courseId })), challenge: !!CHALLENGE_SECRET && challengeOk(u) });

/* ---------- phiên làm bài (trong bộ nhớ) ---------- */
const live = new Map(); // attemptId -> {uid, mode, mod, qids, perms, picks, startedAt, deadline}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
setInterval(() => { const t = now(); for (const [k, v] of live) if (t > v.deadline + 3600e3) live.delete(k); }, 600e3).unref();

/* ---------- HTTP ---------- */
const SEC = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://i.ytimg.com; frame-src https://www.youtube-nocookie.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
// Mã phiên bản giao diện (băm các file public lúc khởi động): trình duyệt thấy đổi thì tự tải lại khi chuyển trang.
const APP_VER = (() => { const h = crypto.createHash('sha256'); for (const f of ['index.html', 'app.js', 'app.css', 'mobile.js', 'docs.js']) { try { h.update(fs.readFileSync(path.join(__dirname, 'public', f))); } catch (e) {} } return h.digest('hex').slice(0, 12); })();
const json = (res, code, obj, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-App-Ver': APP_VER }, SEC, extra || {})); res.end(JSON.stringify(obj)); };
class HttpErr extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (code, msg) => { throw new HttpErr(code, msg); };
const readBody = req => new Promise((ok, bad) => {
  let b = ''; req.on('data', d => { b += d; if (b.length > 200000) { bad(new HttpErr(413, 'Dữ liệu quá lớn.')); req.destroy(); } });
  req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { bad(new HttpErr(400, 'Dữ liệu không hợp lệ.')); } });
});
const readRaw = (req, max) => new Promise((ok, bad) => {
  const parts = []; let n = 0;
  req.on('data', d => { n += d.length; if (n > max) { bad(new HttpErr(413, 'Tệp quá lớn (tối đa ' + Math.round(max / 1048576) + ' MB).')); req.destroy(); return; } parts.push(d); });
  req.on('end', () => ok(Buffer.concat(parts))); req.on('error', bad);
});
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, v.join('=')]));
const isHttps = req => TRUST_PROXY ? String(req.headers['x-forwarded-proto'] || '').startsWith('https') : !!req.socket.encrypted;
const clientIp = req => (TRUST_PROXY && req.headers['x-real-ip']) || req.socket.remoteAddress || '';
function sessionCookie(req, token, maxAge) { return `ce_sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` + (isHttps(req) ? '; Secure' : ''); }
function currentUser(req) {
  const t = cookies(req).ce_sid; if (!t) return null;
  const s = db.sessions[sha(t)]; if (!s || s.exp < now()) return null;
  const u = db.users[s.uid]; if (!u || u.disabled) return null;
  if (now() - (u.lastSeen || 0) > 60e3) { u.lastSeen = now(); save(); }
  return u;
}
function dropSessions(userId) { for (const [k, s] of Object.entries(db.sessions)) if (s.uid === userId) delete db.sessions[k]; }
setInterval(() => { const t = now(); let n = 0; for (const [k, s] of Object.entries(db.sessions)) if (s.exp < t) { delete db.sessions[k]; n++; } if (n) save(); }, 3600e3).unref();

// Cả lớp thường dùng chung một IP công khai (cùng Wi-Fi), nên ngưỡng theo IP phải cao hơn nhiều so với theo tài khoản.
const fails = new Map(); // khóa: 'ip:...' hoặc 'u:...'
const LIMIT = k => k.startsWith('ip:') ? 50 : k.startsWith('reg:') ? 30 : 8;
function limited(keys) { const t = now(); return keys.some(k => { const f = fails.get(k); return f && f.n >= LIMIT(k) && t - f.first < 15 * 60e3; }); }
setInterval(() => { const t = now(); for (const [k, f] of fails) if (t - f.first > 15 * 60e3) fails.delete(k); }, 600e3).unref();
function noteFail(keys) { const t = now(); for (const k of keys) { const f = fails.get(k); if (!f || t - f.first > 15 * 60e3) fails.set(k, { n: 1, first: t }); else f.n++; } }

/* ---------- API ---------- */
const routes = {};
const on = (method, p, opts, fn) => { routes[method + ' ' + p] = { fn: fn || opts, auth: fn ? opts.auth : 'user', raw: fn ? opts.raw : '' }; };

on('GET', '/api/me', { auth: 'none' }, (req, u) => u ? Object.assign({ user: publicUser(u) }, META()) : fail(401, 'Chưa đăng nhập.'));

/* ---------- Trang chủ (CMS khối, admin tự chỉnh không cần code) ---------- */
const HOME_ICONS = ['exam', 'term', 'flag', 'shield', 'book', 'play', 'cards', 'chart', 'users', 'heart', 'target', 'lock', 'bell', 'home', 'trophy', 'check'];
const HOME_TYPES = ['hero', 'features', 'note', 'stats', 'cta'];
const hClean = (s, n) => String(s == null ? '' : s).normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const hIcon = i => HOME_ICONS.includes(i) ? i : 'check';
const hHref = s => { s = String(s || '').trim(); return (/^#\/[\w./?=&%-]*$/.test(s) || /^https:\/\/[^\s"'<>]+$/.test(s)) ? s : '#/dang-ky'; };
function homeDefault() {
  return { blocks: [
    { id: 'hero', type: 'hero', on: true, title: 'Học An toàn thông tin bằng thực hành', lead: 'Hai khóa Ethical Hacking và Proactive Defense: thi thử theo module, gõ lệnh trên mạng giả lập, giải tình huống và CTF. Giảng viên theo dõi tiến độ từng học viên.' },
    { id: 'feat', type: 'features', on: true, items: [
      { icon: 'exam', title: 'Thi thử có chấm điểm', text: 'Đề ngẫu nhiên, tính giờ, giải thích từng câu, thống kê theo module.' },
      { icon: 'term', title: 'Lab terminal', text: 'nmap, ss, ufw, grep trên mạng 10.0.10.0/24 giả lập.' },
      { icon: 'flag', title: 'Tình huống và CTF', text: 'Viết luật firewall, đọc log, phân tích gói tin, tìm flag.' }
    ] },
    { id: 'note', type: 'note', on: true, text: 'Câu hỏi dùng để tự luyện, không phải đề thi của bất kỳ chứng chỉ nào.' }
  ] };
}
function sanitizeHome(h) {
  const src = (h && Array.isArray(h.blocks)) ? h.blocks : [];
  const blocks = src.slice(0, 20).map((b, i) => {
    const type = HOME_TYPES.includes(b && b.type) ? b.type : 'note';
    const o = { id: hClean(b && b.id, 24) || 'b' + i + Math.random().toString(36).slice(2, 6), type, on: !b || b.on !== false };
    if (type === 'hero') { o.title = hClean(b.title, 160); o.lead = hClean(b.lead, 400); }
    else if (type === 'features') o.items = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(it => ({ icon: hIcon(it && it.icon), title: hClean(it && it.title, 60), text: hClean(it && it.text, 200) }));
    else if (type === 'note') o.text = hClean(b.text, 300);
    else if (type === 'stats') o.items = (Array.isArray(b.items) ? b.items : []).slice(0, 6).map(it => ({ num: hClean(it && it.num, 12), label: hClean(it && it.label, 40) }));
    else if (type === 'cta') { o.label = hClean(b.label, 40) || 'Bắt đầu'; o.href = hHref(b.href); o.text = hClean(b.text, 120); }
    return o;
  });
  const out = {};
  if (blocks.length) out.blocks = blocks;
  const L = sanitizeLanding(h && h.landing);
  if (L) out.landing = L;
  return (out.blocks || out.landing) ? out : homeDefault();
}
// Trang chủ công khai (vLanding): nội dung có cấu trúc cố định, admin sửa chữ/thêm mục; mọi chuỗi đều được client escape khi hiển thị.
function sanitizeLanding(l) {
  if (!l || typeof l !== 'object') return undefined;
  const S = (v, n) => hClean(v, n), arr = (a, n) => Array.isArray(a) ? a.slice(0, n) : [];
  const head = o => ({ kicker: S(o && o.kicker, 40), title: S(o && o.title, 120), sub: S(o && o.sub, 300) });
  return {
    freeTag: S(l.freeTag, 40), eyebrow: S(l.eyebrow, 120), title: S(l.title, 160), lead: S(l.lead, 500), cta1: S(l.cta1, 50),
    stats: arr(l.stats, 8).map(s => ({ num: S(s && s.num, 12), label: S(s && s.label, 40) })),
    progHead: head(l.progHead),
    progs: arr(l.progs, 6).map(p => ({ ic: hIcon(p && p.ic), name: S(p && p.name, 60), lead: S(p && p.lead, 120), d: S(p && p.d, 400), tags: arr(p && p.tags, 10).map(t => S(t, 40)).filter(Boolean), foot: S(p && p.foot, 80) })),
    featHead: head(l.featHead),
    feats: arr(l.feats, 10).map(f => ({ ic: hIcon(f && f.ic), title: S(f && f.title, 60), text: S(f && f.text, 300), tag: S(f && f.tag, 60) })),
    faqHead: head(l.faqHead),
    faq: arr(l.faq, 20).map(q => ({ q: S(q && q.q, 160), a: S(q && q.a, 600) })),
    heroImg: (/^api\/home-img\?r=[A-Za-z0-9_.=&%-]+$/.test(String(l.heroImg || '')) ? l.heroImg : ''),
    css: sanitizeCss(l.css),
    html: sanitizeHtml(l.html)
  };
}
// HTML tùy chỉnh: chỉ giữ tập thẻ an toàn, bỏ script/style/sự kiện; ảnh chỉ nhận từ kho trang chủ.
const HTML_TAGS = { p: 1, br: 1, hr: 1, h1: 1, h2: 1, h3: 1, h4: 1, ul: 1, ol: 1, li: 1, strong: 1, em: 1, b: 1, i: 1, u: 1, a: 1, img: 1, span: 1, div: 1, section: 1, article: 1, figure: 1, figcaption: 1, small: 1, blockquote: 1, table: 1, thead: 1, tbody: 1, tr: 1, td: 1, th: 1 };
function sanitizeHtml(s) {
  s = String(s || '').normalize('NFC');
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/<(script|style|iframe|object|embed|link|meta|form|input|button|textarea|select|svg|math|base|template)\b[\s\S]*?(<\/\1\s*>|$)/gi, '');
  s = s.replace(/<(\/?)([a-zA-Z0-9]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g, (m, close, tag, attrs) => {
    tag = tag.toLowerCase();
    if (!HTML_TAGS[tag]) return '';
    if (close) return '</' + tag + '>';
    let out = '';
    if (tag === 'a') { const h = (attrs.match(/\bhref\s*=\s*"([^"]*)"/i) || [])[1] || ''; out += ` href="${hHref(h)}" target="_blank" rel="noopener noreferrer"`; }
    if (tag === 'img') { const src = (attrs.match(/\bsrc\s*=\s*"([^"]*)"/i) || [])[1] || ''; if (!/^api\/home-img\?r=[A-Za-z0-9_.=&%-]+$/.test(src)) return ''; const alt = ((attrs.match(/\balt\s*=\s*"([^"]*)"/i) || [])[1] || '').replace(/[<>"]/g, ''); out += ` src="${src}" alt="${alt}" loading="lazy"`; }
    const cls = (attrs.match(/\bclass\s*=\s*"([^"]*)"/i) || [])[1]; if (cls && tag !== 'a' && tag !== 'img') out += ` class="${cls.replace(/[^\w \-]/g, '').slice(0, 80)}"`;
    return '<' + tag + out + '>';
  });
  return s.slice(0, 8000);
}
function sanitizeCss(s) {
  return String(s || '').replace(/<\/?[a-z][\s\S]*?>/gi, '').replace(/@import[^;]*;?/gi, '').replace(/expression\s*\(/gi, '').replace(/(javascript|vbscript)\s*:/gi, '').replace(/behavior\s*:/gi, '').replace(/<\/?style/gi, '').slice(0, 6000);
}
const HOMEIMG_DIR = path.join(path.dirname(DB_FILE), 'home-img'), HOMEIMG_MAX = 5 * 1048576;
const homeGet = () => (db.home && ((Array.isArray(db.home.blocks) && db.home.blocks.length) || db.home.landing)) ? db.home : homeDefault();
on('GET', '/api/home', { auth: 'none' }, () => homeGet());
on('GET', '/api/admin/home', { auth: 'admin' }, () => ({ home: homeGet(), icons: HOME_ICONS, images: db.homeImages || [] }));
on('POST', '/api/admin/home', { auth: 'admin' }, (req, u, b) => {
  if (b.reset) { delete db.home; logEvent(u, 'home', 'Khôi phục mặc định'); save(); return { home: homeGet() }; }
  db.home = sanitizeHome(b.home); logEvent(u, 'home', 'Cập nhật trang chủ'); save(); return { home: db.home };
});
// Kho ảnh trang chủ: phục vụ công khai (trang chủ hiển thị khi chưa đăng nhập).
on('POST', '/api/admin/home-img', { auth: 'admin', raw: 'image/' }, (req, u, buf, res, q) => {
  if (q.get('del')) { const ref = String(q.get('del')); if (imgRefOk(ref)) try { fs.unlinkSync(path.join(HOMEIMG_DIR, ref)); } catch (e) {} db.homeImages = (db.homeImages || []).filter(r => r !== ref); save(); return { images: db.homeImages }; }
  const ext = String(q.get('ext') || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!IMG_MIME[ext]) fail(400, 'Chỉ nhận ảnh PNG, JPG, GIF hoặc WebP.');
  if (!buf.length || buf.length > HOMEIMG_MAX) fail(400, 'Ảnh rỗng hoặc lớn hơn 5 MB.');
  if (!imgSniff(buf, ext)) fail(400, 'Tệp không phải ảnh hợp lệ.');
  const ref = uid() + '.' + ext;
  fs.mkdirSync(HOMEIMG_DIR, { recursive: true }); fs.writeFileSync(path.join(HOMEIMG_DIR, ref), buf);
  db.homeImages = [ref, ...(db.homeImages || [])].slice(0, 60); save();
  return { ref, url: 'api/home-img?r=' + ref, images: db.homeImages };
});
on('GET', '/api/home-img', { auth: 'none' }, (req, u, b, res, q) => {
  const ref = String(q.get('r') || ''); if (!imgRefOk(ref)) fail(404, 'Không tìm thấy ảnh.');
  let buf; try { buf = fs.readFileSync(path.join(HOMEIMG_DIR, ref)); } catch (e) { fail(404, 'Ảnh không còn trên máy chủ.'); }
  res.writeHead(200, Object.assign({ 'Content-Type': IMG_MIME[ref.split('.').pop().toLowerCase()] || 'application/octet-stream', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=86400' }, SEC));
  res.end(buf); return undefined;
});

on('POST', '/api/login', { auth: 'none' }, async (req, _, b, res) => {
  const username = String(b.username || '').trim().toLowerCase(), keys = ['ip:' + clientIp(req), 'u:' + username];
  if (limited(keys)) fail(429, 'Đăng nhập sai quá nhiều lần. Thử lại sau 15 phút.');
  const u = findByName(username);
  const ok = await checkPw(String(b.password || ''), u ? u.pw : { salt: '00', hash: '00'.repeat(64) });
  if (!u || !ok) { noteFail(keys); fail(401, 'Sai tên đăng nhập hoặc mật khẩu.'); }
  if (u.disabled) fail(403, 'Tài khoản đã bị khóa. Liên hệ giảng viên.');
  const token = crypto.randomBytes(32).toString('base64url');
  db.sessions[sha(token)] = { uid: u.id, exp: now() + SESSION_DAYS * 864e5, createdAt: now() };
  u.lastLogin = u.lastSeen = now(); logEvent(u, 'login'); save();
  for (const k of keys) fails.delete(k);
  res.setHeader('Set-Cookie', sessionCookie(req, token, SESSION_DAYS * 86400));
  return Object.assign({ user: publicUser(u) }, META());
});
on('POST', '/api/logout', { auth: 'none' }, (req, u, b, res) => {
  const t = cookies(req).ce_sid; if (t) { delete db.sessions[sha(t)]; save(); }
  res.setHeader('Set-Cookie', sessionCookie(req, '', 0)); return { ok: true };
});
on('POST', '/api/register', { auth: 'none' }, async (req, _, b, res) => {
  const key = ['reg:' + clientIp(req)];
  if (limited(key)) fail(429, 'Nhập sai mã lớp quá nhiều lần. Thử lại sau 15 phút.');
  const code = String(b.code || '').trim(), username = String(b.username || '').trim().toLowerCase(), name = cleanName(b.name), password = String(b.password || '');
  const cls = code && db.classes.find(c => c.open && sameCode(c.code, code));
  if (!cls) { noteFail(key); fail(400, 'Mã lớp không đúng hoặc lớp đã đóng đăng ký. Hỏi lại giảng viên.'); }
  if (!name) fail(400, 'Hãy nhập họ tên.');
  if (!USERNAME.test(username)) fail(400, 'Tên đăng nhập chỉ gồm a-z, 0-9, dấu . _ - và dài 3-32 ký tự.');
  if (findByName(username)) fail(409, 'Tên đăng nhập này đã có người dùng. Chọn tên khác.');
  if (password.length < 8) fail(400, 'Mật khẩu cần ít nhất 8 ký tự.');
  const u = await createUser(username, name, 'student', password, { classId: cls.id, mustChange: false });
  const token = crypto.randomBytes(32).toString('base64url');
  db.sessions[sha(token)] = { uid: u.id, exp: now() + SESSION_DAYS * 864e5, createdAt: now() };
  u.lastLogin = u.lastSeen = now(); logEvent(u, 'register', cls.name);
  notify([u.id], `Chào mừng bạn đến với khóa ${(courseOf(cls.courseId) || {}).name || ''}.`, '#/');
  notify(adminIds(), `${u.name} vừa tự đăng ký vào lớp ${cls.name}.`, '#/hoc-vien/' + u.id); save();
  res.setHeader('Set-Cookie', sessionCookie(req, token, SESSION_DAYS * 86400));
  return Object.assign({ user: publicUser(u) }, META());
});
/* ---------- Đấu trường (Cyber Range) (ứng dụng cyber-range/): SSO + đồng bộ danh sách học viên, chung cho hai khóa có sẵn ---------- */
const challengeOk = u => u.role === 'admin' || inCore(u);
function challengeToken(u) {
  const p = Buffer.from(JSON.stringify({ u: u.username, n: u.name, r: u.role === 'admin' ? 'admin' : 'student', c: u.role === 'admin' ? '' : classNames(u), exp: Math.floor(Date.now() / 1000) + 60, j: crypto.randomBytes(12).toString('hex') })).toString('base64url');
  return p + '.' + crypto.createHmac('sha256', CHALLENGE_SECRET).update(p).digest('base64url');
}
on('GET', '/api/challenge-link', (req, u) => {
  if (!CHALLENGE_SECRET) fail(404, 'Đấu trường chưa được bật.');
  if (!challengeOk(u)) fail(403, 'Đấu trường dành cho học viên khóa Ethical Hacking và Proactive Defense.');
  logEvent(u, 'challenge'); save();
  return { url: CHALLENGE_URL + '/sso?t=' + challengeToken(u) };
});
// Nút "Đăng nhập bằng cyberEdu" trên Đấu trường trỏ về đây: đã đăng nhập thì chuyển thẳng sang, chưa thì về trang đăng nhập
on('GET', '/api/challenge-go', { auth: 'none' }, (req, u, b, res) => {
  const ok = CHALLENGE_SECRET && u && !u.mustChange && challengeOk(u);
  if (ok) { logEvent(u, 'challenge'); save(); }
  res.writeHead(302, Object.assign({ Location: ok ? CHALLENGE_URL + '/sso?t=' + challengeToken(u) : '/', 'Cache-Control': 'no-store' }, SEC)); res.end();
  return undefined;
});
on('GET', '/api/challenge/roster', { auth: 'none' }, req => {
  const want = CHALLENGE_SECRET ? Buffer.from('Bearer ' + crypto.createHmac('sha256', CHALLENGE_SECRET).update('challenge-roster').digest('base64url')) : null;
  const got = Buffer.from(String(req.headers.authorization || ''));
  if (!want || got.length !== want.length || !crypto.timingSafeEqual(got, want)) fail(401, 'Không được phép.');
  return { students: Object.values(db.users).filter(x => x.role === 'student' && !x.disabled && challengeOk(x)).map(x => ({ username: x.username, name: x.name, classes: classNames(x) })), deleted: db.gone };
});
on('POST', '/api/password', async (req, u, b) => {
  const next = String(b.next || '');
  if (!(await checkPw(String(b.current || ''), u.pw))) fail(400, 'Mật khẩu hiện tại không đúng.');
  if (next.length < 8) fail(400, 'Mật khẩu mới cần ít nhất 8 ký tự.');
  if (next === String(b.current)) fail(400, 'Mật khẩu mới phải khác mật khẩu cũ.');
  u.pw = await hashPw(next); u.mustChange = false;
  const keep = sha(cookies(req).ce_sid || '');
  for (const [k, s] of Object.entries(db.sessions)) if (s.uid === u.id && k !== keep) delete db.sessions[k];
  logEvent(u, 'password'); save(); return { user: publicUser(u) };
});

on('GET', '/api/overview', (req, u) => {
  needDefense(u);
  const atts = db.attempts.filter(a => a.uid === u.id), st = statsFor(u, atts);
  // Số câu trả lời theo ngày (giờ Việt Nam) trong 84 ngày gần nhất, và điểm 12 bài thi gần nhất.
  const vnDay = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10), since = now() - 84 * 864e5, days = {};
  for (const a of atts) if (a.endedAt >= since) { const k = vnDay(a.endedAt); days[k] = (days[k] || 0) + a.items.filter(it => it[2] >= 0).length; }
  for (const e of db.events) if (e.uid === u.id && e.t >= since && ['lab', 'scn', 'ctf', 'learn', 'flash'].includes(e.type)) { const k = vnDay(e.t); days[k] = (days[k] || 0) + (e.type === 'flash' ? e.n || 0 : 0); }
  const trend = atts.filter(a => a.mode === 'exam' && a.n >= 10).slice(-12).map(a => ({ p: pct(a.correct, a.n), t: a.endedAt, n: a.n }));
  return { stats: st, days, today: vnDay(now()), trend, progress: { lab: Object.keys(u.progress.lab), scn: Object.keys(u.progress.scn), ctf: Object.keys(u.progress.ctf), learned: Object.keys(u.progress.learned || {}).map(Number) },
    recent: atts.slice(-8).reverse().map(attemptRow), totals: { lab: Object.keys(LAB_TASKS).length, scn: Object.keys(SCN).length, ctf: CTF.length, ctfMax: CTF_MAX, questions: QS.length, flash: FLASH.length } };
});

on('POST', '/api/exam/start', (req, u, b) => {
  needDefense(u);
  const mode = b.mode === 'practice' ? 'practice' : 'exam', mod = Number(b.mod) || 0;
  let pool = QS.map((q, i) => i); if (mod) pool = pool.filter(i => QS[i].m === mod);
  const n = Math.max(1, Math.min(Number(b.n) || 20, pool.length));
  const qids = mod ? shuffle(pool).slice(0, n) : pickBlueprint(n), perms = qids.map(() => shuffle([0, 1, 2, 3]));
  const id = uid(), startedAt = now(), deadline = mode === 'exam' ? startedAt + n * 72e3 : startedAt + 6 * 3600e3;
  live.set(id, { uid: u.id, mode, mod, qids, perms, picks: qids.map(() => null), startedAt, deadline });
  return { id, mode, deadline, serverNow: now(), items: qids.map((q, i) => ({ m: QS[q].m, q: QS[q].q, o: perms[i].map(k => QS[q].o[k]) })) };
});
// Rút n câu theo tỷ trọng domain (chia theo phần dư lớn nhất), domain thiếu câu thì dồn phần thiếu sang domain khác.
function pickBlueprint(n) {
  const pools = DOMS.map(d => shuffle(QS.map((q, i) => i).filter(i => d.mods.includes(QS[i].m))));
  const raw = DOMS.map(d => d.w / 100 * n), take = raw.map(Math.floor);
  let left = n - take.reduce((a, b) => a + b, 0);
  for (const [, i] of raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0])) { if (left <= 0) break; take[i]++; left--; }
  let over = 0; take.forEach((t, i) => { if (t > pools[i].length) { over += t - pools[i].length; take[i] = pools[i].length; } });
  while (over > 0) { let moved = false; for (let i = 0; i < take.length && over > 0; i++) if (take[i] < pools[i].length) { take[i]++; over--; moved = true; } if (!moved) break; }
  return shuffle(pools.flatMap((p, i) => p.slice(0, take[i])));
}
function liveFor(u, id) { const x = live.get(String(id || '')); if (!x || x.uid !== u.id) fail(404, 'Phiên làm bài đã hết hạn. Hãy làm đề mới.'); return x; }
on('POST', '/api/exam/check', (req, u, b) => {
  const x = liveFor(u, b.id), i = Number(b.i), pick = Number(b.pick);
  if (x.mode !== 'practice') fail(400, 'Chỉ chế độ luyện tập mới xem đáp án ngay.');
  if (!(i >= 0 && i < x.qids.length) || ![0, 1, 2, 3].includes(pick)) fail(400, 'Lựa chọn không hợp lệ.');
  if (x.picks[i] === null) x.picks[i] = pick;
  const q = QS[x.qids[i]]; return { pick: x.picks[i], correct: x.perms[i].indexOf(q.a), e: q.e };
});
on('POST', '/api/exam/submit', (req, u, b) => {
  const x = liveFor(u, b.id); live.delete(String(b.id));
  const picks = Array.isArray(b.picks) ? b.picks : [];
  if (x.mode === 'exam') x.picks = x.qids.map((_, i) => [0, 1, 2, 3].includes(picks[i]) ? picks[i] : null);
  const items = x.qids.map((qid, i) => { const q = QS[qid], p = x.picks[i], orig = p === null ? -1 : x.perms[i][p]; return [qid, q.m, orig, orig === q.a ? 1 : 0]; });
  const n = items.length, correct = items.reduce((s, it) => s + it[3], 0);
  const score = x.mode === 'exam' ? Math.round(correct / n * 1000 * Math.min(1, n / 20)) : 0;
  const prevBest = u.progress.examBest || 0;
  if (score > prevBest) u.progress.examBest = score;
  const a = { id: uid(), uid: u.id, mode: x.mode, mod: x.mod, n, correct, score, startedAt: x.startedAt, endedAt: now(), items };
  db.attempts.push(a); logEvent(u, 'exam', `${x.mode === 'exam' ? 'Thi' : 'Luyện'} ${correct}/${n} (${pct(correct, n)}%)`); save();
  return { attempt: attemptRow(a), record: score > prevBest, best: u.progress.examBest, review: reviewOf(a, x.perms) };
});
function reviewOf(a, perms) {
  return a.items.map(([qid, m, orig], i) => { const q = QS[qid]; if (!q) return null; const ord = perms ? perms[i] : [0, 1, 2, 3];
    return { m, q: q.q, o: ord.map(k => q.o[k]), pick: orig < 0 ? null : ord.indexOf(orig), correct: ord.indexOf(q.a), e: q.e }; }).filter(Boolean);
}

const needCore = u => { if (u.role !== 'admin' && !inCore(u)) fail(403, 'Lab terminal dành cho học viên khóa Ethical Hacking và Proactive Defense.'); };
const labState = u => ({ lab: Object.keys(u.progress.lab), total: Object.keys(LAB_TASKS).length });
on('GET', '/api/lab', (req, u) => { needCore(u); return labState(u); });
on('POST', '/api/lab', (req, u, b) => {
  needCore(u);
  const t = String(b.task || ''); if (!LAB_TASKS[t]) fail(400, 'Nhiệm vụ không tồn tại.');
  if (!u.progress.lab[t]) { u.progress.lab[t] = now(); logEvent(u, 'lab', LAB_TASKS[t]); save(); }
  return Object.assign({ ok: true }, labState(u));
});
on('POST', '/api/learned', (req, u, b) => {
  needDefense(u);
  const m = Number(b.m); if (!(m >= 1 && m <= MODS.length)) fail(400, 'Module không hợp lệ.');
  const L = u.progress.learned = u.progress.learned || {};
  if (b.on && !L[m]) { L[m] = now(); logEvent(u, 'learn', 'M' + m + '. ' + MODS[m - 1]); }
  else if (!b.on) delete L[m];
  save(); return { learned: Object.keys(L).map(Number) };
});
/* ---------- trắc nghiệm theo khóa (khác Proactive Defense): ngân hàng câu hỏi ở <khóa>-questions.js, bài làm lưu riêng ở db.qz ---------- */
const QZ_BANKS = {};
for (const [cid, file] of [['ethical-hacking', './content/ethical-hacking/questions.js']]) {
  try {
    const B = require(file), nm = B.MODULES.length;
    // Bỏ qua câu sai định dạng nhưng giữ vị trí (bài làm cũ tham chiếu theo chỉ số).
    const ok = x => x && !x.hide && Number.isInteger(x.m) && x.m >= 1 && x.m <= nm && typeof x.q === 'string' && x.q.trim() && Array.isArray(x.o) && x.o.length === 4 && x.o.every(o => typeof o === 'string' && o.trim()) && [0, 1, 2, 3].includes(x.a);
    const bad = B.QUESTIONS.map((x, i) => ok(x) || (x && x.hide) ? -1 : i).filter(i => i >= 0);
    if (bad.length) console.log(`  Ngân hàng ${cid}: bỏ qua ${bad.length} câu sai định dạng (vị trí ${bad.slice(0, 10).join(', ')}${bad.length > 10 ? '…' : ''}).`);
    QZ_BANKS[cid] = Object.assign({}, B, { use: B.QUESTIONS.map((x, i) => ok(x) ? i : -1).filter(i => i >= 0) });
  } catch (e) { console.log(`  Không nạp được ngân hàng câu hỏi ${cid}: ${e.message}`); }
}
const qzLive = new Map(); // id -> {uid, course, mode, mod, qids, perms, picks, startedAt, deadline}
const qzBank = (u, id) => { const c = courseOr404(u, id), B = QZ_BANKS[c.id]; if (!B) fail(404, 'Khóa này chưa có trắc nghiệm.'); return { c, B }; };
function qzBlueprint(B, n) {
  const pools = B.DOMAINS.map(d => shuffle(B.use.filter(i => d.mods.includes(B.QUESTIONS[i].m))));
  const tw = B.DOMAINS.reduce((a, d) => a + d.w, 0) || 100, raw = B.DOMAINS.map(d => d.w / tw * n), take = raw.map(Math.floor);
  let left = n - take.reduce((a, b) => a + b, 0);
  for (const [, i] of raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0])) { if (left <= 0) break; take[i]++; left--; }
  let over = 0; take.forEach((t, i) => { if (t > pools[i].length) { over += t - pools[i].length; take[i] = pools[i].length; } });
  while (over > 0) { let moved = false; for (let i = 0; i < take.length && over > 0; i++) if (take[i] < pools[i].length) { take[i]++; over--; moved = true; } if (!moved) break; }
  return shuffle(pools.flatMap((p, i) => p.slice(0, take[i])));
}
const qzRow = a => ({ id: a.id, mode: a.mode, mod: a.mod, n: a.n, correct: a.correct, pct: pct(a.correct, a.n), score: 0, startedAt: a.startedAt, endedAt: a.endedAt });
on('GET', '/api/qz/stats', (req, u, b, res, q) => {
  const { c, B } = qzBank(u, q.get('course')), atts = db.qz.filter(a => a.uid === u.id && a.course === c.id), mods = {}, count = {};
  for (const a of atts) for (const [, m, , ok] of a.items) { mods[m] = mods[m] || [0, 0]; mods[m][1]++; mods[m][0] += ok; }
  for (const i of B.use) count[B.QUESTIONS[i].m] = (count[B.QUESTIONS[i].m] || 0) + 1;
  const ex = atts.filter(a => a.mode === 'exam');
  return { total: B.use.length, count, mods, names: B.MODULES, exam: B.EXAM, recent: atts.slice(-8).reverse().map(qzRow), best: ex.reduce((m, a) => Math.max(m, pct(a.correct, a.n)), 0), exams: ex.length };
});
on('POST', '/api/qz/start', (req, u, b) => {
  const { c, B } = qzBank(u, b.course), mode = b.mode === 'practice' ? 'practice' : 'exam', mod = Number(b.mod) || 0;
  const pool = mod ? B.use.filter(i => B.QUESTIONS[i].m === mod) : B.use;
  if (!pool.length) fail(400, mod ? `Module M${mod} chưa có câu hỏi.` : 'Khóa này chưa có câu hỏi trắc nghiệm.');
  const n = Math.max(1, Math.min(Number(b.n) || 20, pool.length));
  const qids = mod ? shuffle(pool.slice()).slice(0, n) : qzBlueprint(B, n), perms = qids.map(() => shuffle([0, 1, 2, 3]));
  const per = B.EXAM.minutes * 60e3 / B.EXAM.questions, id = uid(), startedAt = now(), deadline = mode === 'exam' ? startedAt + Math.round(qids.length * per) : startedAt + 6 * 3600e3;
  for (const [k, x] of qzLive) if (x.deadline < startedAt - 3600e3) qzLive.delete(k);
  qzLive.set(id, { uid: u.id, course: c.id, mode, mod, qids, perms, picks: qids.map(() => null), startedAt, deadline });
  return { id, mode, deadline, serverNow: now(), items: qids.map((q, i) => ({ m: B.QUESTIONS[q].m, q: B.QUESTIONS[q].q, o: perms[i].map(k => B.QUESTIONS[q].o[k]) })) };
});
function qzFor(u, id) { const x = qzLive.get(String(id || '')); if (!x || x.uid !== u.id) fail(404, 'Phiên làm bài đã hết hạn. Hãy làm đề mới.'); return x; }
on('POST', '/api/qz/check', (req, u, b) => {
  const x = qzFor(u, b.id), i = Number(b.i), pick = Number(b.pick), B = QZ_BANKS[x.course];
  if (x.mode !== 'practice') fail(400, 'Chỉ chế độ luyện tập mới xem đáp án ngay.');
  if (!(i >= 0 && i < x.qids.length) || ![0, 1, 2, 3].includes(pick)) fail(400, 'Lựa chọn không hợp lệ.');
  if (x.picks[i] === null) x.picks[i] = pick;
  const q = B.QUESTIONS[x.qids[i]]; return { pick: x.picks[i], correct: x.perms[i].indexOf(q.a), e: q.e || '' };
});
on('POST', '/api/qz/submit', (req, u, b) => {
  const x = qzFor(u, b.id), B = QZ_BANKS[x.course]; qzLive.delete(String(b.id));
  const picks = Array.isArray(b.picks) ? b.picks : [];
  if (x.mode === 'exam') x.picks = x.qids.map((_, i) => [0, 1, 2, 3].includes(picks[i]) ? picks[i] : null);
  const items = x.qids.map((qid, i) => { const q = B.QUESTIONS[qid], p = x.picks[i], orig = p === null ? -1 : x.perms[i][p]; return [qid, q.m, orig, orig === q.a ? 1 : 0]; });
  const n = items.length, correct = items.reduce((s, it) => s + it[3], 0);
  const a = { id: uid(), uid: u.id, course: x.course, mode: x.mode, mod: x.mod, n, correct, startedAt: x.startedAt, endedAt: now(), items };
  db.qz.push(a); logEvent(u, 'exam', `${x.course.toUpperCase()} ${x.mode === 'exam' ? 'thi' : 'luyện'} ${correct}/${n} (${pct(correct, n)}%)`); save();
  const review = items.map(([qid, m, orig], i) => { const q = B.QUESTIONS[qid], ord = x.perms[i]; return { m, q: q.q, o: ord.map(k => q.o[k]), pick: orig < 0 ? null : ord.indexOf(orig), correct: ord.indexOf(q.a), e: q.e || '' }; });
  return { attempt: qzRow(a), record: false, best: 0, review };
});

// Lộ trình học của các khóa khác Proactive Defense (dữ liệu ở public/roadmap-<khóa>.js). Tiến độ lưu riêng theo khóa: progress.rm[khóa][module] = thời điểm.
const RM_COURSES = { 'ethical-hacking': { mods: 21, name: n => 'Ethical Hacking M' + n } };
const rmCourse = (u, id) => { const c = courseOr404(u, id); if (!RM_COURSES[c.id]) fail(404, 'Khóa này chưa có lộ trình học.'); return c; };
on('GET', '/api/roadmap', (req, u, b, res, q) => {
  const c = rmCourse(u, q.get('course')), L = ((u.progress || {}).rm || {})[c.id] || {};
  return { learned: Object.keys(L).map(Number) };
});
on('POST', '/api/roadmap', (req, u, b) => {
  const c = rmCourse(u, b.course), R = RM_COURSES[c.id], m = Number(b.m);
  if (u.role === 'admin') fail(400, 'Giảng viên không cần đánh dấu tiến độ.');
  if (!(Number.isInteger(m) && m >= 1 && m <= R.mods)) fail(400, 'Module không hợp lệ.');
  u.progress = u.progress || blankProgress(); const all = u.progress.rm = u.progress.rm || {}, L = all[c.id] = all[c.id] || {};
  if (b.on && !L[m]) { L[m] = now(); logEvent(u, 'learn', R.name(m)); }
  else if (!b.on) delete L[m];
  save(); return { learned: Object.keys(L).map(Number) };
});
/* ---------- flashcard ----------
   Proactive Defense: thẻ ở public/flashcards.js, thẻ quiz rút từ questions.js, tiến độ ở progress.cards.
   Khóa khác (vd Ethical Hacking): thẻ ở public/flashcards-<khóa>.js, thẻ quiz rút từ ngân hàng QZ_BANKS, tiến độ riêng ở progress.fcc[khóa]. */
const FC_COURSES = {};
for (const [cid, file] of [['ethical-hacking', './public/flashcards-hacking.js']]) { try { FC_COURSES[cid] = new Set(require(file).map(c => c.id)); } catch (e) { console.log(`  Không nạp được flashcard ${cid}: ${e.message}`); } }
const validCard = id => typeof id === 'string' && (FLASH_IDS.has(id) || (/^q\d{1,4}$/.test(id) && Number(id.slice(1)) < QS.length));
// Trả về null cho Proactive Defense (giữ hành vi cũ), hoặc {c, ids, B, use, C} cho khóa có flashcard riêng.
function fcCtx(u, course) {
  if (!course) return null;
  const c = courseOr404(u, course), ids = FC_COURSES[c.id], B = QZ_BANKS[c.id];
  if (!ids) fail(404, 'Khóa này chưa có flashcard.');
  u.progress = u.progress || blankProgress(); const all = u.progress.fcc = u.progress.fcc || {};
  return { c, ids, B, use: new Set(B ? B.use : []), C: all[c.id] = all[c.id] || {} };
}
on('GET', '/api/flash/state', (req, u, b, res, q) => {
  const x = fcCtx(u, q.get('course'));
  if (x) return { course: x.c.id, cards: Object.fromEntries(Object.entries(x.C).map(([id, v]) => [id, v.k])), totals: { k: x.ids.size, q: x.use.size } };
  return { course: '', cards: Object.fromEntries(Object.entries(u.progress.cards || {}).map(([id, v]) => [id, v.k])), totals: { k: FLASH.length, q: QS.length } };
});
on('POST', '/api/flash/mark', (req, u, b) => {
  const x = fcCtx(u, b.course); if (!x) needDefense(u);
  const ok = x ? id => typeof id === 'string' && (x.ids.has(id) || (/^q\d{1,4}$/.test(id) && x.use.has(Number(id.slice(1))))) : validCard;
  const marks = (Array.isArray(b.marks) ? b.marks : [b]).slice(0, 50), C = x ? x.C : (u.progress.cards = u.progress.cards || {});
  let n = 0; for (const m of marks) { if (!ok(m.id)) continue; const c = C[m.id] || { n: 0 }; c.k = m.known ? 1 : 0; c.t = now(); c.n++; C[m.id] = c; n++; }
  if (!n) fail(400, 'Thẻ không hợp lệ.'); save(); return { ok: true };
});
on('POST', '/api/flash/session', (req, u, b) => {
  const known = Math.max(0, Math.min(500, Number(b.known) || 0)), review = Math.max(0, Math.min(500, Number(b.review) || 0));
  if (known + review === 0) return { ok: true };
  const x = fcCtx(u, b.course), pre = x ? x.c.id.toUpperCase() + ' ' : '';
  db.events.push({ t: now(), uid: u.id, type: 'flash', detail: `${pre}${b.deck === 'quiz' ? 'Quiz' : 'Kiến thức'}: nhớ ${known}, xem lại ${review}`, n: known + review });
  if (db.events.length > 5000) db.events.splice(0, db.events.length - 5000); save(); return { ok: true };
});
// Thẻ quiz: rút ngẫu nhiên tối đa 50 câu kèm đáp án để tự ôn (giống chế độ luyện tập).
on('GET', '/api/flash/quiz', (req, u, b, res, q) => {
  const x = fcCtx(u, q.get('course')); if (!x) needDefense(u);
  const L = x ? (x.B || { QUESTIONS: [] }).QUESTIONS : QS, C = x ? x.C : (u.progress.cards || {});
  const n = Math.max(1, Math.min(50, Number(q.get('n')) || 20)), mod = Number(q.get('mod')) || 0, only = q.get('only') || 'all';
  let pool = (x ? [...x.use] : QS.map((_, i) => i)).filter(i => !mod || L[i].m === mod);
  if (only === 'new') pool = pool.filter(i => !(C['q' + i] && C['q' + i].k));
  else if (only === 'review') pool = pool.filter(i => C['q' + i] && !C['q' + i].k);
  return { cards: shuffle(pool).slice(0, n).map(i => { const z = L[i], ord = shuffle([0, 1, 2, 3]); return { id: 'q' + i, m: z.m, q: z.q, o: ord.map(k => z.o[k]), a: ord.indexOf(z.a), e: z.e || '' }; }), available: pool.length };
});
on('GET', '/api/ctf', (req, u, b, res, q) => {
  if (q.get('course')) { const c = courseOr404(u, q.get('course')), L = ownCtf(c.id); if (!L) fail(404, 'Khóa này chưa có CTF.');
    return { course: c.id, items: L.map(x => ({ id: x.id, cat: x.cat, lv: x.lv, pts: x.pts, t: x.t, d: x.d, puz: x.puz || null, term: x.term || null, h: x.h || [], solved: ctfDone(u, c.id, x.id) })), max: L.reduce((a, x) => a + x.pts, 0) }; }
  const L = ctfFor(u); if (!L) fail(403, 'Bạn chưa được ghi danh vào khóa có CTF.'); return { items: L.map(c => ({ id: c.id, pts: c.pts, t: c.t, d: c.d, puz: c.puz || null, solved: !!u.progress.ctf[c.id] })), max: L.reduce((a, c) => a + c.pts, 0) }; });
on('POST', '/api/ctf', (req, u, b) => {
  if (b.course) { const cc = courseOr404(u, b.course), CL = ownCtf(cc.id); if (!CL) fail(404, 'Khóa này chưa có CTF.');
    const c = CL.find(x => x.id === b.id); if (!c) fail(400, 'Thử thách không tồn tại.');
    u.progress = u.progress || blankProgress(); const all = u.progress.ctfc = u.progress.ctfc || {}, S = LAB_CTF.includes(c) ? u.progress.ctf : all[cc.id] = all[cc.id] || {};
    if (S[c.id]) return { ok: true };
    const v = String(b.flag || '').trim().toLowerCase().slice(0, 100); if (!v) fail(400, 'Hãy nhập flag.');
    if (v !== c.f) { if (LAB_CTF.includes(c)) { u.progress.ctfWrong[c.id] = (u.progress.ctfWrong[c.id] || 0) + 1; save(); return { ok: false }; }
      const W = u.progress.ctfcWrong = u.progress.ctfcWrong || {}; W[cc.id + ':' + c.id] = (W[cc.id + ':' + c.id] || 0) + 1; save(); return { ok: false }; }
    S[c.id] = now(); logEvent(u, 'ctf', cc.id.toUpperCase() + ' · ' + c.t + ' (+' + c.pts + ')'); save(); return { ok: true }; }
  const L = ctfFor(u); if (!L) fail(403, 'Bạn chưa được ghi danh vào khóa có CTF.');
  const c = L.find(x => x.id === b.id); if (!c) fail(400, 'Thử thách không tồn tại.');
  if (u.progress.ctf[c.id]) return { ok: true };
  const v = String(b.flag || '').trim().toLowerCase().slice(0, 100); if (!v) fail(400, 'Hãy nhập flag.');
  if (v !== c.f) { u.progress.ctfWrong[c.id] = (u.progress.ctfWrong[c.id] || 0) + 1; save(); return { ok: false }; }
  u.progress.ctf[c.id] = now(); logEvent(u, 'ctf', c.t + ' (+' + c.pts + ')'); save(); return { ok: true };
});
on('POST', '/api/scn', (req, u, b) => {
  needDefense(u);
  const id = String(b.id || ''), a = b.answer || {}; let ok = false, out = {};
  if (id === 'fw') {
    const rules = (Array.isArray(a.rules) ? a.rules : []).slice(0, 10).filter(r => r && ['ALLOW', 'DENY'].includes(r.act) && FW_ZONES.includes(r.src) && FW_PORTS.includes(String(r.port)));
    const ev = (src, port) => { for (const r of rules) if ((r.src === 'any' || r.src === src) && (r.port === 'any' || String(r.port) === port)) return r.act; return 'DENY'; };
    out.results = FW_TESTS.map(t => [t[0], t[1], t[2], ev(t[0], t[1]) === t[2]]); ok = out.results.every(r => r[3]);
    if (ok) out.flag = 'EDU{default_deny}';
  } else if (id === 'log') {
    const miss = [];
    if (String(a.ip || '').trim() !== '198.51.100.44') miss.push('IP'); if (a.type !== 'trav') miss.push('kiểu tấn công');
    if (String(a.line) !== '7') miss.push('dòng thành công'); if (a.fix !== 'val') miss.push('cách khắc phục');
    ok = !miss.length; out.msg = ok ? 'Đúng. Dòng 7 trả về 200 với 1873 byte: bộ lọc chỉ xóa "../" một lần nên "....//" lọt qua.' : 'Chưa đúng: ' + miss.join(', ') + '.';
  } else if (id === 'pkt') {
    const miss = [], ps = String(a.ports || '').split(/[^0-9]+/).filter(Boolean).map(Number).sort((x, y) => x - y).join(',');
    if (a.type !== 'syn') miss.push('kiểu quét'); if (String(a.ip || '').trim() !== '10.0.10.77') miss.push('IP máy quét'); if (ps !== '22,80,443') miss.push('cổng mở');
    ok = !miss.length; out.msg = ok ? 'Đúng. Máy quét gửi RST ngay sau SYN/ACK nên không hoàn tất bắt tay ba bước.' : 'Chưa đúng: ' + miss.join(', ') + '.';
  } else if (id === 'phish') {
    const miss = [], from = String(a.from || '').trim().toLowerCase().replace(/^.*@/, ''), link = String(a.link || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    if (from !== 'c0rp.example') miss.push('tên miền người gửi'); if (!(link === 'login-verify.test' || link.endsWith('.login-verify.test'))) miss.push('tên miền của link');
    if (a.sig !== 'auth') miss.push('dấu hiệu kỹ thuật'); if (a.act !== 'report') miss.push('cách xử lý');
    ok = !miss.length; out.msg = ok ? 'Đúng. Tên miền c0rp.example dùng số 0 thay chữ o, SPF và DMARC đều fail, link hiển thị một đằng nhưng trỏ tới login-verify.test. Báo cáo để SOC chặn cho cả công ty.' : 'Chưa đúng: ' + miss.join(', ') + '.';
  } else if (id === 'ir') {
    const miss = [];
    if (String(a.host || '').trim().toUpperCase() !== 'KT-PC07') miss.push('máy bị nhiễm đầu tiên'); if (a.vec !== 'macro') miss.push('vector ban đầu');
    if (a.now !== 'isolate') miss.push('hành động đầu tiên'); if (a.phase !== 'contain') miss.push('giai đoạn NIST'); if (a.rec !== 'offline') miss.push('nguồn khôi phục');
    ok = !miss.length; out.msg = ok ? 'Đúng. Macro trong file .xlsm chạy PowerShell trên KT-PC07 rồi lan qua SMB. Cô lập trước để chặn lây lan (Containment), khôi phục từ bản sao lưu offline đã kiểm tra, không trả tiền chuộc.' : 'Chưa đúng: ' + miss.join(', ') + '.';
  } else if (id === 'risk') {
    const n = v => Number(String(v || '').replace(/[^0-9]/g, '')), miss = [];
    if (n(a.sle) !== 800000000) miss.push('SLE'); if (n(a.ale) !== 400000000) miss.push('ALE hiện tại'); if (n(a.ale2) !== 80000000) miss.push('ALE sau biện pháp'); if (a.dec !== 'buy') miss.push('quyết định');
    ok = !miss.length; out.msg = ok ? 'Đúng. SLE = 2 tỷ × 40% = 800 triệu; ALE = 800 triệu × 0,5 = 400 triệu/năm; sau biện pháp ALE = 80 triệu. Giảm được 320 triệu/năm, lớn hơn chi phí 150 triệu nên nên đầu tư. Flag cho CTF: EDU{risk_is_money}' : 'Chưa đúng: ' + miss.join(', ') + '.';
  } else fail(400, 'Bài tình huống không tồn tại.');
  if (ok && !u.progress.scn[id]) { u.progress.scn[id] = now(); logEvent(u, 'scn', SCN[id]); save(); }
  return Object.assign({ ok, done: Object.keys(u.progress.scn) }, out);
});
// Xếp hạng theo khóa học. Khóa Proactive Defense: XP thi, lab, tình huống, CTF và video. Ethical Hacking: lab, CTF và video. Khóa khác: XP video.
on('GET', '/api/board', (req, u, b, res, q) => {
  const c = courseOr404(u, q.get('course')), g = attemptsBy(), cls = u.role === 'admin' ? q.get('class') || '' : '';
  // Học viên chỉ xem xếp hạng lớp mình (chọn được một lớp nếu thuộc nhiều lớp của khóa).
  const mc = u.role === 'admin' ? null : myCls(u, c.id), pick = q.get('class'), mine = mc ? new Set(mc.includes(pick) ? [pick] : mc) : null;
  const rows = studentsInCourse(c.id).filter(x => !x.disabled && !x.staff && (!cls || (x.classIds || []).includes(cls)) && (!mine || (x.classIds || []).some(id => mine.has(id)))).map(x => {
    const xp = c.kind === 'defense' ? Object.assign({}, statsFor(x, g[x.id] || []).xp) : { total: 0 };
    if (c.kind !== 'defense' && coreCourse(c)) { xp.lab = Object.keys(x.progress.lab).length * LAB_PTS; xp.total += xp.lab; }
    if (c.kind === 'ctf' || COURSE_CTF[c.id]) { xp.ctf = courseCtf(c).filter(t => ctfDone(x, c.id, t.id)).reduce((a, t) => a + t.pts, 0); xp.total += xp.ctf; }
    xp.video = videoXp(x, c.id); xp.total += xp.video; return Object.assign({ name: x.name, me: x.id === u.id }, xp); });
  return { course: courseRow(c), rows: rows.sort((a, b) => b.total - a.total) };
});

/* ---------- khóa học, video, bình luận ---------- */
const vidRow = (v, u) => ({ id: v.id, yt: v.yt, title: v.title, topic: v.topic || '', desc: v.desc || '', done: !!(u.vids || {})[v.id], comments: db.comments.filter(c => c.vid === v.id && !c.del && peerOk(u, c.uid, v.courseId)).length });
const videosIn = cid => db.videos.filter(v => v.courseId === cid).sort((a, b) => a.order - b.order);
on('GET', '/api/courses', (req, u) => ({ courses: courseIdsOf(u).map(id => { const c = courseOf(id), vs = videosIn(id); return Object.assign(courseRow(c), { videos: vs.length, done: vs.filter(v => (u.vids || {})[v.id]).length, classes: u.role === 'admin' ? [] : classesOf(u).filter(x => x.courseId === id).map(x => x.name) }); }) }));
// Thông tin khóa và danh sách học viên theo lớp (học viên chỉ thấy lớp của mình, chỉ họ tên).
on('GET', '/api/course-info', (req, u, b, res, q) => {
  const c = courseOr404(u, q.get('id')), mine = new Set(u.classIds || []);
  const cls = db.classes.filter(x => x.courseId === c.id && (u.role === 'admin' || mine.has(x.id)));
  // Bảng tin lớp: tài liệu và chủ đề thảo luận mới nhất mà người này được thấy; tiến độ cá nhân.
  const vd = docsIn(c.id).filter(d => docVisible(u, d)), L = courseCtf(c, u), vs = videosIn(c.id);
  const feed = vd.map(d => ({ type: 'doc', id: d.id, title: d.title, kind: d.kind === 'slide' ? 'slide' : 'pdf', thumb: d.thumb || 0, pages: d.pages || 0, t: d.createdAt }))
    .concat(db.threads.filter(x => x.courseId === c.id && thVis(u, x) && !(x.pinned && foRole(x.uid) === 'admin')).map(x => ({ type: 'thread', id: x.id, title: x.title, name: foName(x.uid), role: foRole(x.uid), count: foPosts(x, u).length, t: x.last || x.t })))
    .sort((a, b) => b.t - a.t).slice(0, 8);
  const anns = db.threads.filter(x => x.courseId === c.id && x.pinned && foRole(x.uid) === 'admin' && thVis(u, x)).sort((a, b) => b.t - a.t).slice(0, 5)
    .map(x => ({ id: x.id, title: x.title, body: x.body.slice(0, 600), name: foName(x.uid), t: x.t, count: foPosts(x, u).length, classId: x.classId || '' }));
  const due = db.assigns.filter(a => a.courseId === c.id && inCls(u, a.classId)).map(a => asgRow(a, u))
    .filter(a => u.role === 'admin' ? a.due > now() - 3 * 864e5 : !a.my).sort((a, b) => a.due - b.due).slice(0, 5);
  const rd = u.role === 'admin' ? null : vd.filter(d => u.reads && u.reads[d.id]).sort((a, b) => u.reads[b.id].t - u.reads[a.id].t)[0];
  const resume = rd ? Object.assign({ id: rd.id, title: rd.title, kind: rd.kind === 'slide' ? 'slide' : 'pdf', thumb: rd.thumb || 0 }, readOf(u, rd)) : null;
  const pts = L.filter(x => ctfDone(u, c.id, x.id));
  const prog = u.role === 'admin' ? null : { ctf: pts.length, ctfN: L.length, ctfPts: pts.reduce((a, x) => a + x.pts, 0), ctfMax: L.reduce((a, x) => a + x.pts, 0), learned: Object.keys(u.progress.learned || {}).length, vids: vs.filter(v => (u.vids || {})[v.id]).length, vidsN: vs.length };
  if (prog && coreCourse(c)) { const L2 = labState(u); prog.lab = L2.lab.length; prog.labN = L2.total; }
  if (prog) { prog.docsRead = vd.filter(d => { const r = readOf(u, d); return r && r.pct >= 90; }).length; prog.docsN = vd.length; }
  return { feed, anns, due, resume, prog, course: courseRow(c), docs: vd.length, ctf: L.length, classes: cls.map(x => ({ id: x.id, name: x.name,
    students: Object.values(db.users).filter(s => s.role === 'student' && !s.disabled && (s.classIds || []).includes(x.id)).map(s => ({ name: s.name, me: s.id === u.id })).sort((a, b) => a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(), 'vi') || a.name.localeCompare(b.name, 'vi')) })) };
});
on('GET', '/api/course', (req, u, b, res, q) => { const c = courseOr404(u, q.get('id')); return { course: courseRow(c), videos: videosIn(c.id).map(v => vidRow(v, u)), videoPts: VIDEO_PTS }; });
const videoOr404 = (u, id) => { const v = db.videos.find(x => x.id === String(id || '')); if (!v || !inCourse(u, v.courseId)) fail(404, 'Không tìm thấy video.'); return v; };
on('POST', '/api/video/done', (req, u, b) => {
  const v = videoOr404(u, b.vid); u.vids = u.vids || {};
  if (b.on === false) delete u.vids[v.id]; else if (!u.vids[v.id]) { u.vids[v.id] = now(); logEvent(u, 'video', v.title); }
  save(); return { done: !!u.vids[v.id] };
});
on('POST', '/api/join', (req, u, b) => {
  const key = ['reg:' + clientIp(req)]; if (limited(key)) fail(429, 'Nhập sai mã lớp quá nhiều lần. Thử lại sau 15 phút.');
  if (u.role !== 'student') fail(400, 'Giảng viên xem được mọi khóa học, không cần tham gia lớp.');
  const code = String(b.code || '').trim(), cls = code && db.classes.find(c => c.open && sameCode(c.code, code));
  if (!cls) { noteFail(key); fail(400, 'Mã lớp không đúng hoặc lớp đã đóng đăng ký.'); }
  u.classIds = u.classIds || []; if (u.classIds.includes(cls.id)) fail(409, 'Bạn đã ở trong lớp này rồi.');
  u.classIds.push(cls.id); const c = courseOf(cls.courseId); logEvent(u, 'join', cls.name);
  notify([u.id], `Bạn đã được ghi danh vào khóa ${c ? c.name : ''} (lớp ${cls.name}).`, '#/');
  notify(adminIds(), `${u.name} vừa tham gia lớp ${cls.name}.`, '#/hoc-vien/' + u.id); save();
  return { user: publicUser(u), course: c ? c.id : '' };
});
// Danh mục toàn bộ khóa học cho học viên khám phá: đã ghi danh / mở miễn phí / cần mã.
on('GET', '/api/catalog', (req, u) => {
  const mine = new Set(courseIdsOf(u)), adm = u.role === 'admin';
  return { courses: db.courses.map(c => {
    const classes = db.classes.filter(x => x.courseId === c.id), vs = videosIn(c.id), enrolled = adm || mine.has(c.id);
    return Object.assign(courseRow(c), {
      enrolled,
      free: classes.some(x => x.open && x.free),
      codeJoin: classes.some(x => x.open && !x.free),
      videos: vs.length,
      done: enrolled && !adm ? vs.filter(v => (u.vids || {})[v.id]).length : 0,
      students: studentsInCourse(c.id).length,
      classes: adm ? [] : classesOf(u).filter(x => x.courseId === c.id).map(x => x.name)
    });
  }) };
});
on('POST', '/api/join-free', (req, u, b) => {
  if (u.role !== 'student') fail(400, 'Giảng viên xem được mọi khóa học, không cần tham gia.');
  const c = courseOf(String(b.course || '')); if (!c) fail(404, 'Không tìm thấy khóa học.');
  if (myCls(u, c.id).length) fail(409, 'Bạn đã tham gia khóa này rồi.');
  const cls = db.classes.find(x => x.courseId === c.id && x.open && x.free);
  if (!cls) fail(403, 'Khóa này không mở tham gia miễn phí. Hãy nhập mã lớp.');
  u.classIds = u.classIds || []; u.classIds.push(cls.id); logEvent(u, 'join', cls.name + ' (miễn phí)');
  notify([u.id], `Chào mừng bạn đến với khóa ${c.name} (lớp ${cls.name}).`, '#/');
  notify(adminIds(), `${u.name} tự tham gia miễn phí khóa ${c.name} (lớp ${cls.name}).`, '#/hoc-vien/' + u.id); save();
  return { user: publicUser(u), course: c.id };
});
const commentRow = (c, u) => { const a = db.users[c.uid] || {}; return { id: c.id, parent: c.parent || '', name: c.del ? '' : a.name || ANON, role: a.role || '', page: c.page || 0, text: c.del ? '' : c.text, t: c.t, del: !!c.del, mine: c.uid === u.id }; };
on('GET', '/api/comments', (req, u, b, res, q) => { const v = videoOr404(u, q.get('vid')); return { items: db.comments.filter(c => c.vid === v.id && peerOk(u, c.uid, v.courseId)).map(c => commentRow(c, u)) }; });
const cmtRate = new Map();
on('POST', '/api/comment', (req, u, b) => {
  const v = videoOr404(u, b.vid), text = String(b.text || '').replace(/\r/g, '').trim().slice(0, 2000);
  if (!text) fail(400, 'Hãy nhập nội dung bình luận.');
  const r = cmtRate.get(u.id) || [], t = now(), recent = r.filter(x => t - x < 10 * 60e3); if (recent.length >= 20) fail(429, 'Bạn bình luận hơi nhanh. Thử lại sau ít phút.'); recent.push(t); cmtRate.set(u.id, recent);
  let parent = ''; if (b.parent) { const p = db.comments.find(c => c.id === String(b.parent) && c.vid === v.id); if (!p) fail(404, 'Không tìm thấy bình luận gốc.'); parent = p.parent || p.id; }
  const c = { id: uid(), vid: v.id, uid: u.id, parent, text, t }; db.comments.push(c);
  const link = '#/video/' + v.id + '?c=' + c.id, short = text.length > 80 ? text.slice(0, 80) + '…' : text;
  if (parent) { const thread = db.comments.filter(x => !x.del && (x.id === parent || x.parent === parent)).map(x => x.uid); notify(thread.filter(id => id !== u.id && db.users[id] && peerOk(db.users[id], u.id, v.courseId)), `${u.name} trả lời trong video "${v.title}": ${short}`, link); }
  if (foHasAll(text, u)) notify(foAllIds(v.courseId).filter(id => id !== u.id), `📢 ${u.name} nhắc cả lớp ở video "${v.title}": ${short}`, link);
  if (u.role !== 'admin') notify(adminIds().filter(id => id !== u.id), `${u.name} bình luận video "${v.title}": ${short}`, link);
  save(); return { item: commentRow(c, u) };
});
on('POST', '/api/comment/delete', (req, u, b) => {
  const c = db.comments.find(x => x.id === String(b.id || '')); if (!c) fail(404, 'Không tìm thấy bình luận.');
  if (c.uid !== u.id && u.role !== 'admin') fail(403, 'Bạn chỉ xóa được bình luận của mình.');
  if (db.comments.some(x => x.parent === c.id && !x.del)) { c.del = 1; c.text = ''; } else db.comments = db.comments.filter(x => x !== c);
  save(); return { ok: true };
});
/* ---------- Thảo luận: chủ đề theo khóa học, bên dưới là bình luận; tìm kiếm không phân biệt dấu ---------- */
const FO_MARK = /[̀-ͯ]/g;
const fold = s => String(s || '').normalize('NFD').replace(FO_MARK, '').replace(/[đĐ]/g, 'd').toLowerCase();
const foTerms = q => fold(q).split(/\s+/).filter(Boolean).slice(0, 8);
// vị trí từ khóa khớp ở ĐẦU một từ (tránh "gi" khớp vào giữa "giữ")
const foAt = (f, w, from) => { for (let i = f.indexOf(w, from || 0); i >= 0; i = f.indexOf(w, i + 1)) if (!i || !/[a-z0-9]/.test(f[i - 1])) return i; return -1; };
const foHas = (text, w) => foAt(fold(text), w) >= 0;
const foRate = new Map();
function foLimit(u, kind, max) { const k = kind + ':' + u.id, t = now(), r = (foRate.get(k) || []).filter(x => t - x < 10 * 60e3); if (r.length >= max) fail(429, 'Bạn đăng hơi nhanh. Thử lại sau ít phút.'); r.push(t); foRate.set(k, r); }
const foThread = (u, id) => { const th = db.threads.find(x => x.id === String(id || '')); if (!th || !inCourse(u, th.courseId) || !thVis(u, th)) fail(404, 'Không tìm thấy chủ đề.'); return th; };
const foCls = (id, cid) => classesOf(db.users[id] || {}).filter(k => k.courseId === cid).map(k => k.name).join(', ');
const foName = id => (db.users[id] || {}).name || ANON, foRole = id => (db.users[id] || {}).role || '';
const foPosts = (th, u) => db.posts.filter(p => p.tid === th.id && (!u || peerOk(u, p.uid, th.courseId)));
// người trong khóa (học viên các lớp của khóa + giảng viên) để gợi ý @nhắc tên
const foPeople = (cid, u) => studentsInCourse(cid).filter(x => !u || peerOk(u, x.id, cid)).concat(Object.values(db.users).filter(x => x.role === 'admin')).filter(x => !x.disabled);
// @tên-đăng-nhập trong văn bản -> những người trong khóa được nhắc
function foMentions(text, cid, u) {
  const names = new Set([...String(text || '').matchAll(/(^|[^\w.@])@([a-z0-9._-]{3,32})/gi)].map(m => m[2].toLowerCase().replace(/[._-]+$/, '')));
  if (!names.size) return [];
  return foPeople(cid, u).filter(x => names.has(String(x.username).toLowerCase())).slice(0, 10);
}
const foMap = (text, cid, u) => Object.fromEntries(foMentions(text, cid, u).map(x => [x.username.toLowerCase(), x.name]));
// @all / @everyone: chỉ giảng viên dùng được, nhắc TOÀN BỘ học viên trong khóa (giới hạn theo lớp nếu có classId)
const RE_ALL = /(^|[^\w.@])@(all|everyone)\b/i;
const foHasAll = (text, u) => !!u && u.role === 'admin' && RE_ALL.test(String(text || ''));
const foAllIds = (cid, classId) => studentsInCourse(cid).filter(x => !x.disabled && (!classId || (x.classIds || []).includes(classId))).map(x => x.id);
const foLikes = (o, u) => ({ likes: (o.likes || []).length, liked: (o.likes || []).includes(u.id) });
// Ảnh đính kèm trong thảo luận: lưu cạnh db.json, phục vụ qua /api/fo-img, chỉ người đã đăng nhập xem được.
const IMG_DIR = path.join(path.dirname(DB_FILE), 'fo-img'), IMG_MAX = 5 * 1048576;
const IMG_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
const imgRefOk = r => /^[A-Za-z0-9_-]{6,64}\.(png|jpe?g|gif|webp)$/.test(String(r || ''));
const imgFile = r => path.join(IMG_DIR, r);
function imgSniff(buf, ext) { // kiểm tra "magic bytes" để chắc chắn là ảnh thật, không phải tệp đổi đuôi
  if (buf.length < 12) return false;
  if (ext === 'png') return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (ext === 'jpg' || ext === 'jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (ext === 'gif') return buf.slice(0, 4).toString('latin1') === 'GIF8';
  if (ext === 'webp') return buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP';
  return false;
}
const foImgs = b => Array.isArray(b) ? [...new Set(b.map(String))].filter(imgRefOk).filter(r => { try { return fs.existsSync(imgFile(r)); } catch (e) { return false; } }).slice(0, 6) : [];
const foImgDel = refs => (refs || []).forEach(r => { if (imgRefOk(r)) try { fs.unlinkSync(imgFile(r)); } catch (e) {} });
const foSeen = new Map(); // tid:uid -> lần xem gần nhất; một người chỉ tính lại sau 30 phút
// Đoạn trích quanh chỗ khớp đầu tiên (vị trí tính trên chuỗi gốc: fold() giữ nguyên độ dài với chữ Việt dựng sẵn)
function foSnip(text, terms) {
  const t = String(text || ''), f = fold(t); let at = -1;
  for (const w of terms) { const i = foAt(f, w); if (i >= 0 && (at < 0 || i < at)) at = i; }
  if (at < 0) return '';
  const a = Math.max(0, at - 60), b = Math.min(t.length, at + 110);
  return (a ? '…' : '') + t.slice(a, b).replace(/\s+/g, ' ').trim() + (b < t.length ? '…' : '');
}
function foRow(th, u, terms) {
  const ps = foPosts(th, u), last = ps.length ? ps[ps.length - 1] : null;
  const o = { cls: u && u.role === 'admin' && foRole(th.uid) !== 'admin' ? foCls(th.uid, th.courseId) : '', id: th.id, title: th.title, excerpt: th.body.replace(/\s+/g, ' ').slice(0, 160), name: foName(th.uid), role: foRole(th.uid), t: th.t, ed: th.ed || 0, last: th.last || th.t, lastName: last ? foName(last.uid) : '', count: ps.length, pinned: !!th.pinned, locked: !!th.locked, mine: th.uid === u.id, views: th.views || 0, ...foLikes(th, u) };
  if (terms && terms.length) {
    const hay = [th.title, th.body, foName(th.uid)].concat(ps.map(p => p.text + ' ' + foName(p.uid))).join('\n');
    if (!terms.every(w => foHas(hay, w))) return null;
    if (terms.every(w => foHas(th.title, w))) return o; // khớp ngay tiêu đề: hiện đoạn đầu như thường
    const inTitle = terms.some(w => foHas(th.title, w));
    const sb = foSnip(th.body, terms), hit = sb ? null : ps.find(p => foSnip(p.text, terms));
    o.snip = sb || (hit ? foSnip(hit.text, terms) : '');
    o.where = sb ? 'nội dung' : hit ? 'bình luận của ' + foName(hit.uid) : inTitle ? '' : 'tên người viết';
  }
  return o;
}
on('GET', '/api/threads', (req, u, b, res, q) => {
  const c = courseOr404(u, q.get('course')), terms = foTerms(q.get('q')), seen = db.threads.filter(x => x.courseId === c.id && thVis(u, x));
  const items = seen.map(x => foRow(x, u, terms)).filter(Boolean)
    .sort((a, b) => (terms.length ? 0 : b.pinned - a.pinned) || b.last - a.last).slice(0, 200);
  return { items, total: seen.length, q: q.get('q') || '' };
});
on('GET', '/api/thread', (req, u, b, res, q) => {
  const th = foThread(u, q.get('id')), k = th.id + ':' + u.id, t = now();
  if (!foSeen.has(k) || t - foSeen.get(k) > 30 * 60e3) { th.views = (th.views || 0) + 1; save(); } foSeen.set(k, t);
  return { thread: Object.assign(foRow(th, u), { body: th.body, courseId: th.courseId, mentions: foMap(th.body, th.courseId, u) }),
    posts: foPosts(th, u).map(p => ({ cls: u.role === 'admin' && foRole(p.uid) !== 'admin' ? foCls(p.uid, th.courseId) : '', id: p.id, parent: p.parent || '', name: foName(p.uid), username: (db.users[p.uid] || {}).username || '', role: foRole(p.uid), text: p.text, imgs: p.imgs || [], t: p.t, ed: p.ed || 0, mine: p.uid === u.id, mentions: foMap(p.text, th.courseId, u), ...foLikes(p, u) })) };
});
on('GET', '/api/thread/people', (req, u, b, res, q) => {
  const c = courseOr404(u, q.get('course'));
  return { items: foPeople(c.id, u).filter(x => x.id !== u.id && !x.staff).map(x => ({ username: x.username, name: x.name, role: x.role })).sort((a, b) => a.name.localeCompare(b.name, 'vi')) };
});
on('POST', '/api/thread/like', (req, u, b) => {
  let o, th, p = null;
  if (b.post) { p = db.posts.find(x => x.id === String(b.post)); if (!p) fail(404, 'Không tìm thấy bình luận.'); th = foThread(u, p.tid); o = p; } else { th = o = foThread(u, b.id); }
  foLimit(u, 'lk', 120);
  o.likes = o.likes || []; const i = o.likes.indexOf(u.id);
  if (i >= 0) o.likes.splice(i, 1);
  else {
    o.likes.push(u.id); o.likeN = o.likeN || []; // chỉ báo lần đầu mỗi người thả tim
    if (o.uid !== u.id && !o.likeN.includes(u.id)) { o.likeN.push(u.id); notify([o.uid], `${u.name} đã thả tim ${p ? 'bình luận của bạn' : 'chủ đề của bạn'} trong "${th.title.slice(0, 60)}"`, '#/thao-luan/' + th.id + (p ? '?c=' + p.id : '')); }
  }
  save(); return foLikes(o, u);
});
on('POST', '/api/thread', (req, u, b) => {
  const c = courseOr404(u, b.course), title = String(b.title || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 150), body = String(b.body || '').normalize('NFC').replace(/\r/g, '').trim().slice(0, 5000);
  if (title.length < 5) fail(400, 'Tiêu đề cần ít nhất 5 ký tự.');
  if (body.length < 10) fail(400, 'Hãy mô tả nội dung chủ đề (ít nhất 10 ký tự).');
  foLimit(u, 'th', 5);
  const th = { id: uid(), courseId: c.id, uid: u.id, title, body, t: now(), last: now(), pinned: false, locked: false };
  // Thông báo của giảng viên: ghim lên đầu Trang lớp, gắn cho cả khóa hoặc một lớp, báo cho học viên.
  if (u.role === 'admin' && b.ann) {
    const k = b.classId ? classOf(String(b.classId)) : null; if (b.classId && (!k || k.courseId !== c.id)) fail(400, 'Lớp không thuộc khóa đã chọn.');
    th.ann = true; th.pinned = b.pin !== false; if (k) th.classId = k.id;
    notify(studentsInCourse(c.id).filter(x => !k || (x.classIds || []).includes(k.id)).map(x => x.id), `Thông báo mới${k ? ' cho ' + k.name : ''}: ${title.slice(0, 90)}`, '#/gioi-thieu');
  }
  db.threads.push(th); logEvent(u, 'forum', 'Tạo chủ đề: ' + title.slice(0, 80));
  const men = foMentions(body + ' ' + title, c.id, u).map(x => x.id).filter(id => id !== u.id);
  if (men.length) notify(men, `${u.name} nhắc đến bạn trong chủ đề "${title.slice(0, 80)}"`, '#/thao-luan/' + th.id);
  if (foHasAll(body + ' ' + title, u)) notify(foAllIds(c.id, th.classId).filter(id => id !== u.id && !men.includes(id)), `📢 ${u.name} nhắc cả lớp: "${title.slice(0, 80)}"`, '#/thao-luan/' + th.id);
  if (u.role !== 'admin') notify(adminIds().filter(id => id !== u.id && !men.includes(id)), `${u.name} mở chủ đề thảo luận "${title.slice(0, 80)}"`, '#/thao-luan/' + th.id);
  save(); return { id: th.id };
});
on('POST', '/api/thread/post', (req, u, b) => {
  const th = foThread(u, b.id), text = String(b.text || '').normalize('NFC').replace(/\r/g, '').trim().slice(0, 3000), imgs = foImgs(b.imgs);
  if (th.locked && u.role !== 'admin') fail(403, 'Chủ đề đã bị khóa, không nhận thêm bình luận.');
  if (!text && !imgs.length) fail(400, 'Hãy nhập nội dung hoặc đính kèm ảnh.');
  foLimit(u, 'po', 20);
  let to = null; // trả lời một bình luận: gắn vào bình luận gốc (một cấp)
  if (b.reply) { to = db.posts.find(x => x.id === String(b.reply) && x.tid === th.id); if (!to) fail(404, 'Bình luận bạn trả lời đã bị xóa.'); }
  const p = { id: uid(), tid: th.id, uid: u.id, text, t: now() }; if (imgs.length) p.imgs = imgs; if (to) p.parent = to.parent || to.id;
  db.posts.push(p); th.last = p.t;
  logEvent(u, 'forum', (to ? 'Trả lời: ' : 'Bình luận: ') + th.title.slice(0, 80));
  const body = text || '[ảnh]', short = body.length > 70 ? body.slice(0, 70) + '…' : body, link = '#/thao-luan/' + th.id + '?c=' + p.id, tt = th.title.slice(0, 60), done = new Set([u.id]);
  const send = (ids, msg) => { ids = [...new Set(ids)].filter(id => !done.has(id) && db.users[id] && peerOk(db.users[id], u.id, th.courseId)); ids.forEach(id => done.add(id)); if (ids.length) notify(ids, msg, link); };
  send(foMentions(text, th.courseId, u).map(x => x.id), `${u.name} nhắc đến bạn trong "${tt}": ${short}`);
  if (foHasAll(text, u)) send(foAllIds(th.courseId, th.classId), `📢 ${u.name} nhắc cả lớp trong "${tt}": ${short}`);
  if (to) send([to.uid], `${u.name} trả lời bình luận của bạn trong "${tt}": ${short}`);
  send([th.uid].concat(foPosts(th, u).filter(x => x !== p).map(x => x.uid)), `${u.name} bình luận trong "${tt}": ${short}`);
  if (u.role !== 'admin') send(adminIds(), `${u.name} bình luận trong "${tt}": ${short}`);
  save(); return { ok: true, id: p.id };
});
on('POST', '/api/thread/img', { raw: 'image/' }, (req, u, buf, res, q) => {
  foLimit(u, 'img', 60);
  const ext = String(q.get('ext') || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!IMG_MIME[ext]) fail(400, 'Chỉ nhận ảnh PNG, JPG, GIF hoặc WebP.');
  if (!buf.length || buf.length > IMG_MAX) fail(400, 'Ảnh rỗng hoặc lớn hơn 5 MB.');
  if (!imgSniff(buf, ext)) fail(400, 'Tệp không phải ảnh hợp lệ.');
  const ref = uid() + '.' + ext;
  fs.mkdirSync(IMG_DIR, { recursive: true }); fs.writeFileSync(imgFile(ref), buf);
  return { ref };
});
on('GET', '/api/fo-img', (req, u, b, res, q) => {
  const ref = String(q.get('r') || ''); if (!imgRefOk(ref)) fail(404, 'Không tìm thấy ảnh.');
  let buf; try { buf = fs.readFileSync(imgFile(ref)); } catch (e) { fail(404, 'Ảnh không còn trên máy chủ.'); }
  const ext = ref.split('.').pop().toLowerCase();
  res.writeHead(200, Object.assign({ 'Content-Type': IMG_MIME[ext] || 'application/octet-stream', 'Content-Length': buf.length, 'Cache-Control': 'private, max-age=31536000, immutable' }, SEC));
  res.end(buf); return undefined;
});
on('POST', '/api/thread/delete', (req, u, b) => {
  const th = foThread(u, b.id); if (th.uid !== u.id && u.role !== 'admin') fail(403, 'Bạn chỉ xóa được chủ đề của mình.');
  if (u.role !== 'admin' && foPosts(th).some(p => p.uid !== u.id)) fail(409, 'Chủ đề đã có người khác bình luận nên không xóa được. Liên hệ giảng viên nếu cần.');
  db.posts.filter(p => p.tid === th.id).forEach(p => foImgDel(p.imgs));
  db.threads = db.threads.filter(x => x !== th); db.posts = db.posts.filter(p => p.tid !== th.id); save(); return { ok: true };
});
on('POST', '/api/thread/post/delete', (req, u, b) => {
  const p = db.posts.find(x => x.id === String(b.id || '')); if (!p) fail(404, 'Không tìm thấy bình luận.');
  foThread(u, p.tid); if (p.uid !== u.id && u.role !== 'admin') fail(403, 'Bạn chỉ xóa được bình luận của mình.');
  db.posts.filter(x => x === p || x.parent === p.id).forEach(x => foImgDel(x.imgs));
  db.posts = db.posts.filter(x => x !== p && x.parent !== p.id); save(); return { ok: true };
});
on('POST', '/api/thread/edit', (req, u, b) => {
  const th = foThread(u, b.id); if (th.uid !== u.id && u.role !== 'admin') fail(403, 'Bạn chỉ sửa được chủ đề của mình.');
  const title = String(b.title || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 150), body = String(b.body || '').normalize('NFC').replace(/\r/g, '').trim().slice(0, 5000);
  if (title.length < 5) fail(400, 'Tiêu đề cần ít nhất 5 ký tự.');
  if (body.length < 10) fail(400, 'Hãy mô tả nội dung chủ đề (ít nhất 10 ký tự).');
  th.title = title; th.body = body; th.ed = now();
  logEvent(u, 'forum', 'Sửa chủ đề: ' + title.slice(0, 80));
  save(); return { ok: true };
});
on('POST', '/api/thread/post/edit', (req, u, b) => {
  const p = db.posts.find(x => x.id === String(b.id || '')); if (!p) fail(404, 'Không tìm thấy bình luận.');
  foThread(u, p.tid); if (p.uid !== u.id && u.role !== 'admin') fail(403, 'Bạn chỉ sửa được bình luận của mình.');
  const text = String(b.text || '').normalize('NFC').replace(/\r/g, '').trim().slice(0, 3000);
  if (!text) fail(400, 'Hãy nhập nội dung bình luận.');
  p.text = text; p.ed = now(); save(); return { ok: true };
});
on('POST', '/api/thread/mod', { auth: 'admin' }, (req, u, b) => {
  const th = foThread(u, b.id); if (b.pinned !== undefined) th.pinned = !!b.pinned; if (b.locked !== undefined) th.locked = !!b.locked; save(); return { ok: true };
});
on('GET', '/api/notifs', (req, u) => { const mine = db.notifs.filter(n => n.uid === u.id); return { items: mine.slice(-30).reverse().map(n => ({ id: n.id, t: n.t, text: n.text, link: n.link, read: !!n.read })), unread: mine.filter(n => !n.read).length }; });
on('POST', '/api/notifs', (req, u, b) => { for (const n of db.notifs) if (n.uid === u.id && (!b.id || n.id === b.id)) n.read = 1; save(); return { ok: true }; });

/* ---------- quản trị ---------- */
const EV_LABEL = { video: 'Xem video', join: 'Tham gia lớp', flash: 'Flashcard', learn: 'Lộ trình', login: 'Đăng nhập', register: 'Tự đăng ký', password: 'Đổi mật khẩu', exam: 'Nộp bài', lab: 'Lab', scn: 'Tình huống', ctf: 'CTF', prompt: 'Prompt AI', forum: 'Thảo luận', assign: 'Bài tập', doc: 'Đọc tài liệu', 'doc-dl': 'Tải tài liệu', challenge: 'Đấu trường (Cyber Range)', home: 'Sửa trang chủ' };
// Học viên theo bộ lọc quản trị: một lớp, hoặc cả khóa (kèm người chưa thuộc lớp nào để không bị "mất"), hoặc tất cả.
const studentsFor = q => { const cl = q.get('class'), co = q.get('course'); if (cl || !co || !courseOf(co)) return studentsIn(cl); const ids = new Set(studentsInCourse(co).map(x => x.id)); return Object.values(db.users).filter(x => x.role === 'student' && (ids.has(x.id) || !(x.classIds || []).some(id => classOf(id)))); };
const studentsIn = cid => Object.values(db.users).filter(x => x.role === 'student' && (!cid || (x.classIds || []).includes(cid)));
function studentRow(x, atts) {
  const s = statsFor(x, atts);
  return { id: x.id, username: x.username, name: x.name, classIds: x.classIds || [], className: classNames(x), disabled: x.disabled, staff: !!x.staff, mustChange: x.mustChange, createdAt: x.createdAt, lastLogin: x.lastLogin, lastSeen: x.lastSeen,
    xp: s.xp, lab: s.lab, scn: s.scn, ctf: s.ctf, learned: s.learned, attempts: s.attempts, exams: s.exams, bestPct: s.bestPct, lastPct: s.lastPct, ready: s.ready, bp: s.bp, bpCover: s.bpCover, doms: s.doms, flash: s.flash, status: s.status, weak: s.weak, accuracy: s.accuracy, answered: s.answered };
}
on('GET', '/api/admin/summary', { auth: 'admin' }, (req, u, b, res, q) => {
  const g = attemptsBy(), students = studentsFor(q), co = courseOf(String(q.get('course') || ''));
  const rows = students.map(x => studentRow(x, g[x.id] || []));
  // Cột theo loại khóa: bài tập, tài liệu, CTF (khóa CTF), video (khóa video)
  if (co) { const As = db.assigns.filter(a => a.courseId === co.id), Ds = db.docs.filter(d => d.courseId === co.id), Vs = videosIn(co.id), Cf = courseCtf(co);
    for (const r of rows) { const x = db.users[r.id], my = As.filter(a => inCls(x, a.classId)), subs = my.map(a => db.subs.find(sb => sb.aid === a.id && sb.uid === x.id)).filter(Boolean), gr = subs.filter(sb => sb.grade != null);
      const dd = Ds.filter(d => docVisible(x, d)), cs = Cf.filter(c => ctfDone(x, co.id, c.id));
      r.ext = { asg: subs.length, asgN: my.length, late: subs.filter(sb => sb.late).length, avg: gr.length ? Math.round(gr.reduce((a, sb) => a + sb.grade / ((As.find(a => a.id === sb.aid) || {}).max || 10) * 100, 0) / gr.length) : null,
        docs: dd.filter(d => { const k = readOf(x, d); return k && k.pct >= 90; }).length, docsN: dd.length, ctf: cs.length, ctfN: Cf.length, ctfPts: cs.reduce((a, c) => a + c.pts, 0), vids: Vs.filter(v => (x.vids || {})[v.id]).length, vidsN: Vs.length }; } }
  const sids = new Set(students.map(s => s.id)), mods = {}, qs = {};
  // Khóa có ngân hàng riêng (Ethical Hacking): mọi số liệu thi thử lấy từ db.qz của khóa đó; khóa Proactive Defense dùng db.attempts như cũ.
  const QB = co && QZ_BANKS[co.id], ATT = QB ? db.qz.filter(a => a.course === co.id) : db.attempts, QL = QB ? QB.QUESTIONS : QS, ML = QB ? QB.MODULES : MODS;
  if (QB) { const gq = {}; for (const a of ATT) (gq[a.uid] = gq[a.uid] || []).push(a); for (const r of rows) Object.assign(r, qzStatsFor(QB, gq[r.id] || [])); }
  for (const a of ATT) if (sids.has(a.uid)) for (const [qid, m, , ok] of a.items) {
    mods[m] = mods[m] || [0, 0]; mods[m][1]++; if (ok) mods[m][0]++;
    qs[qid] = qs[qid] || [0, 0]; qs[qid][1]++; if (ok) qs[qid][0]++;
  }
  const hard = Object.entries(qs).filter(([q, v]) => v[1] >= 3 && QL[q]).map(([q, v]) => ({ qid: Number(q), m: QL[q].m, q: QL[q].q, a: QL[q].o[QL[q].a], right: v[0], n: v[1], pct: pct(v[0], v[1]) }))
    .sort((a, b) => a.pct - b.pct || b.n - a.n).slice(0, 8);
  const names = Object.fromEntries(Object.values(db.users).map(x => [x.id, x.name]));
  const events = db.events.filter(e => sids.has(e.uid) && e.type !== 'password').slice(-40).reverse().map(e => ({ t: e.t, uid: e.uid, name: names[e.uid] || '?', type: EV_LABEL[e.type] || e.type, detail: e.detail }));
  const t = now(), day = 864e5;
  // Tiến độ đọc tài liệu của nhóm học viên đang xem (cả hệ thống hoặc một lớp)
  const act = students.filter(x => !x.disabled), crs = Object.fromEntries(db.courses.map(c => [c.id, c.name]));
  const rc = String(q.get('course') || ''), rdocs = db.docs.filter(d => (!rc || d.courseId === rc) && act.some(x => docVisible(x, d))).sort((a, b) => a.courseId.localeCompare(b.courseId) || a.order - b.order);
  const reads = { docs: rdocs.map(d => { const A = act.filter(x => docVisible(x, d)), R = A.map(x => readOf(x, d)).filter(Boolean);
      return { id: d.id, title: d.title, kind: d.kind === 'slide' ? 'slide' : 'pdf', pages: d.pages || 0, course: crs[d.courseId] || '', cls: d.classId ? (classOf(d.classId) || {}).name || '' : '', audience: A.length, opened: R.length, done: R.filter(r => r.pct >= 90).length, avg: A.length ? Math.round(R.reduce((a, r) => a + r.pct, 0) / A.length) : 0, last: R.reduce((a, r) => Math.max(a, r.t), 0) }; }),
    matrix: act.filter(x => rdocs.some(d => docVisible(x, d))).map(x => ({ id: x.id, name: x.name, cells: rdocs.map(d => docVisible(x, d) ? ((readOf(x, d) || { pct: -1 }).pct) : null) })) };
  const exam = !co || co.kind === 'defense' ? { code: 'Proactive Defense', doms: DOMS } : QB ? { code: QB.EXAM.code, doms: QB.DOMAINS.map(d => ({ id: d.id, name: d.name, vi: d.vi || d.name, w: d.w, mods: d.mods })) } : null;
  return { kind: co ? co.kind : '', exam, reads, students: rows, modules: ML.map((name, i) => ({ m: i + 1, name, right: (mods[i + 1] || [0, 0])[0], n: (mods[i + 1] || [0, 0])[1] })), hard, events,
    totals: { students: rows.filter(r => !r.disabled).length, active1: students.filter(x => !x.disabled && t - (x.lastSeen || 0) < day).length,
      active7: students.filter(x => !x.disabled && t - (x.lastSeen || 0) < 7 * day).length, attempts: ATT.filter(a => sids.has(a.uid)).length,
      exams7: ATT.filter(a => sids.has(a.uid) && a.mode === 'exam' && t - a.endedAt < 7 * day).length, questions: QS.length, lab: Object.keys(LAB_TASKS).length, scn: Object.keys(SCN).length, ctf: CTF.length } };
});
function studentOr404(id) { const x = db.users[String(id || '')]; if (!x || x.role !== 'student') fail(404, 'Không tìm thấy học viên.'); return x; }
on('GET', '/api/admin/student', { auth: 'admin' }, (req, u, b, res, q) => {
  const x = studentOr404(q.get('id')), atts = db.attempts.filter(a => a.uid === x.id), s = statsFor(x, atts);
  return { student: studentRow(x, atts), modules: MODS.map((name, i) => ({ m: i + 1, name, right: (s.mods[i + 1] || [0, 0])[0], n: (s.mods[i + 1] || [0, 0])[1] })),
    attempts: atts.slice().reverse().map(attemptRow),
    lab: Object.entries(LAB_TASKS).map(([id, t]) => ({ id, t, at: x.progress.lab[id] || 0 })),
    scn: Object.entries(SCN).map(([id, t]) => ({ id, t, at: x.progress.scn[id] || 0 })),
    ctf: CTF.map(c => ({ id: c.id, t: c.t, pts: c.pts, at: x.progress.ctf[c.id] || 0, wrong: x.progress.ctfWrong[c.id] || 0 })),
    learned: MODS.map((name, i) => ({ id: 'm' + (i + 1), t: 'M' + (i + 1) + '. ' + name, at: (x.progress.learned || {})[i + 1] || 0 })),
    events: db.events.filter(e => e.uid === x.id).slice(-30).reverse().map(e => ({ t: e.t, type: EV_LABEL[e.type] || e.type, detail: e.detail })) };
});
on('GET', '/api/admin/attempt', { auth: 'admin' }, (req, u, b, res, q) => {
  const a = db.attempts.find(x => x.id === q.get('id')); if (!a) fail(404, 'Không tìm thấy bài làm.');
  return { attempt: attemptRow(a), name: (db.users[a.uid] || {}).name, review: reviewOf(a) };
});
on('POST', '/api/admin/users', { auth: 'admin' }, async (req, u, b) => {
  const cls = classOf(b.classId); if (!cls) fail(400, 'Hãy chọn lớp cho các tài khoản mới.');
  const lines = String(b.lines || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 300);
  if (!lines.length) fail(400, 'Hãy nhập ít nhất một dòng: tên đăng nhập, họ tên.');
  const created = [], errors = [], added = [], seen = new Set();
  for (const l of lines) {
    const [rawU, ...rest] = l.split(/[,;\t]/); const username = String(rawU || '').trim().toLowerCase(), name = cleanName(rest.join(' ')) || username;
    if (!USERNAME.test(username)) { errors.push(`${l}: tên đăng nhập chỉ gồm a-z, 0-9, dấu . _ - và dài 3-32 ký tự`); continue; }
    const ex = findByName(username);
    if (ex && ex.role === 'student' && !seen.has(username)) { seen.add(username); ex.classIds = ex.classIds || []; if (ex.classIds.includes(cls.id)) errors.push(`${username}: đã ở trong lớp này`); else { ex.classIds.push(cls.id); added.push({ username, name: ex.name }); notify([ex.id], `Bạn đã được ghi danh vào khóa ${(courseOf(cls.courseId) || {}).name || ''} (lớp ${cls.name}).`, '#/'); } continue; }
    if (ex || seen.has(username)) { errors.push(`${username}: đã tồn tại`); continue; }
    seen.add(username); const password = genPass(); await createUser(username, name, 'student', password, { classId: cls.id }); created.push({ username, name, password, className: cls.name });
  }
  if (created.length || added.length) save(); return { created, errors, added };
});
on('POST', '/api/admin/user', { auth: 'admin' }, async (req, u, b) => {
  const x = studentOr404(b.id), act = b.action;
  if (act === 'reset') { const password = genPass(); x.pw = await hashPw(password); x.mustChange = true; dropSessions(x.id); save(); return { username: x.username, name: x.name, password }; }
  if (act === 'disable') { x.disabled = true; dropSessions(x.id); }
  else if (act === 'enable') x.disabled = false;
  else if (act === 'staff') x.staff = !!b.on; // trợ giảng: vẫn học được nhưng ẩn điểm khỏi mọi bảng xếp hạng
  else if (act === 'addclass') { const c = classOf(b.classId); if (!c) fail(400, 'Lớp không tồn tại.'); x.classIds = x.classIds || []; if (!x.classIds.includes(c.id)) { x.classIds.push(c.id); notify([x.id], `Bạn đã được ghi danh vào khóa ${(courseOf(c.courseId) || {}).name || ''} (lớp ${c.name}).`, '#/'); } }
  else if (act === 'rmclass') { x.classIds = (x.classIds || []).filter(id => id !== b.classId); }
  else if (act === 'rename') { const n = cleanName(b.name); if (!n) fail(400, 'Họ tên không được để trống.'); x.name = n; }
  else if (act === 'clear') { x.progress = blankProgress(); db.attempts = db.attempts.filter(a => a.uid !== x.id); db.qz = db.qz.filter(a => a.uid !== x.id); }
  else if (act === 'delete') forgetUser(x);
  else fail(400, 'Thao tác không hợp lệ.');
  save(); return { ok: true };
});
const classRow = c => ({ id: c.id, name: c.name, code: c.code, open: c.open, free: !!c.free, createdAt: c.createdAt, courseId: c.courseId, courseName: (courseOf(c.courseId) || {}).name || '', students: studentsIn(c.id).length });
on('GET', '/api/admin/classes', { auth: 'admin' }, () => ({ classes: db.classes.map(classRow) }));
on('POST', '/api/admin/class', { auth: 'admin' }, (req, u, b) => {
  const act = b.action, name = cleanName(b.name), code = String(b.code || '').trim();
  const checkCode = (id) => { if (!CODE_RE.test(code)) fail(400, 'Mã lớp dài 6-64 ký tự và không chứa khoảng trắng.'); if (db.classes.some(c => c.id !== id && c.code === code)) fail(409, 'Mã này đang dùng cho lớp khác.'); };
  if (act === 'create') {
    if (!name) fail(400, 'Hãy nhập tên lớp.'); checkCode(null); if (!courseOf(b.courseId)) fail(400, 'Hãy chọn khóa học cho lớp.');
    const c = { id: uid(), name, code, courseId: b.courseId, open: b.open !== false, free: !!b.free, createdAt: now() }; db.classes.push(c); save(); return { class: classRow(c) };
  }
  const c = classOf(b.id); if (!c) fail(404, 'Không tìm thấy lớp.');
  if (act === 'update') { if (!name) fail(400, 'Hãy nhập tên lớp.'); checkCode(c.id); c.name = name; c.code = code; c.free = !!b.free; if (b.courseId && courseOf(b.courseId)) c.courseId = b.courseId; }
  else if (act === 'free') c.free = !!b.free;
  else if (act === 'open') c.open = true;
  else if (act === 'close') c.open = false;
  else if (act === 'delete') { if (studentsIn(c.id).length) fail(409, 'Lớp còn học viên. Chuyển hoặc xóa học viên trước.'); db.classes = db.classes.filter(x => x !== c); }
  else fail(400, 'Thao tác không hợp lệ.');
  save(); return { ok: true };
});
on('GET', '/api/admin/courses', { auth: 'admin' }, () => ({ courses: db.courses.map(c => Object.assign(courseRow(c), { classes: db.classes.filter(x => x.courseId === c.id).length, students: studentsInCourse(c.id).length, docs: docsIn(c.id).length,
  feats: { qz: c.kind === 'defense' ? QS.length : QZ_BANKS[c.id] ? QZ_BANKS[c.id].QUESTIONS.length : 0, fc: c.kind === 'defense' || !!FC_COURSES[c.id], rm: c.kind === 'defense' || !!RM_COURSES[c.id], ctf: courseCtf(c).length, lab: coreCourse(c), scn: c.kind === 'defense' },
  videos: videosIn(c.id).map(v => ({ id: v.id, yt: v.yt, title: v.title, topic: v.topic || '', desc: v.desc || '', comments: db.comments.filter(x => x.vid === v.id && !x.del).length })) })) }));
on('POST', '/api/admin/course', { auth: 'admin' }, (req, u, b) => {
  const act = b.action, name = cleanName(b.name), desc = String(b.desc || '').trim().slice(0, 600);
  if (act === 'create') { if (!name) fail(400, 'Hãy nhập tên khóa học.'); const c = { id: uid(), name, desc, kind: 'basic', createdAt: now() }; db.courses.push(c); save(); return { course: courseRow(c) }; }
  const c = courseOf(b.id); if (!c) fail(404, 'Không tìm thấy khóa học.');
  if (act === 'update') { if (!name) fail(400, 'Hãy nhập tên khóa học.'); c.name = name; c.desc = desc; }
  else if (act === 'delete') { if (c.kind === 'defense') fail(400, 'Không xóa được khóa Proactive Defense có sẵn.'); if (db.classes.some(x => x.courseId === c.id)) fail(409, 'Khóa còn lớp học. Xóa hoặc chuyển các lớp trước.'); if (db.docs.some(x => x.courseId === c.id)) fail(409, 'Khóa còn tài liệu. Xóa hoặc chuyển tài liệu trước.');
    const vids = new Set(videosIn(c.id).map(v => v.id)); db.videos = db.videos.filter(v => !vids.has(v.id)); db.comments = db.comments.filter(x => !vids.has(x.vid)); const ths = new Set(db.threads.filter(x => x.courseId === c.id).map(x => x.id)); db.threads = db.threads.filter(x => !ths.has(x.id)); db.posts = db.posts.filter(x => !ths.has(x.tid)); db.courses = db.courses.filter(x => x !== c); }
  else fail(400, 'Thao tác không hợp lệ.');
  save(); return { ok: true };
});
// Nhận link YouTube dạng watch?v=, youtu.be/, /embed/, /shorts/, đoạn <iframe>, hoặc mã video 11 ký tự.
const ytId = s => { s = String(s || '').trim(); const m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/.exec(s); return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(s) ? s : ''; };
on('POST', '/api/admin/video', { auth: 'admin' }, (req, u, b) => {
  const act = b.action, title = String(b.title || '').replace(/\s+/g, ' ').trim().slice(0, 140), topic = cleanName(b.topic), desc = String(b.desc || '').trim().slice(0, 2000);
  if (act === 'create') {
    const c = courseOf(b.courseId); if (!c) fail(400, 'Khóa học không tồn tại.'); const yt = ytId(b.url); if (!yt) fail(400, 'Link YouTube không hợp lệ.'); if (!title) fail(400, 'Hãy nhập tiêu đề video.');
    const vs = videosIn(c.id), v = { id: uid(), courseId: c.id, yt, title, topic, desc, order: vs.length ? vs[vs.length - 1].order + 1 : 1, createdAt: now() }; db.videos.push(v);
    if (b.notify !== false) notify(studentsInCourse(c.id).filter(x => !x.disabled).map(x => x.id), `Video mới trong khóa ${c.name}: ${title}`, '#/video/' + v.id);
    save(); return { id: v.id };
  }
  const v = db.videos.find(x => x.id === String(b.id || '')); if (!v) fail(404, 'Không tìm thấy video.');
  if (act === 'update') { const yt = b.url ? ytId(b.url) : v.yt; if (!yt) fail(400, 'Link YouTube không hợp lệ.'); if (!title) fail(400, 'Hãy nhập tiêu đề video.'); Object.assign(v, { yt, title, topic, desc }); }
  else if (act === 'up' || act === 'down') { const vs = videosIn(v.courseId), i = vs.indexOf(v), j = act === 'up' ? i - 1 : i + 1; if (vs[j]) [v.order, vs[j].order] = [vs[j].order, v.order]; }
  else if (act === 'delete') { db.videos = db.videos.filter(x => x !== v); db.comments = db.comments.filter(x => x.vid !== v.id); }
  else fail(400, 'Thao tác không hợp lệ.');
  save(); return { ok: true };
});
/* ---------- tài liệu học tập (PDF, chỉ xem trên trang) ---------- */
// Tệp nằm ngoài thư mục public, chỉ trả qua API cho người được ghi danh vào khóa. Nội dung được XOR với khóa ngẫu nhiên mỗi lần tải
// để "lưu phản hồi" trong DevTools không ra ngay tệp PDF; trình xem PDF.js giải mã rồi vẽ lên canvas. Đây là rào cản, không phải DRM.
const docFile = d => path.join(DOC_DIR, d.id + '.pdf'), thumbFile = d => path.join(DOC_DIR, d.id + '.jpg'), origFile = d => path.join(DOC_DIR, d.id + '.orig.' + d.orig);
const ORIG_MIME = { pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppsx: 'application/vnd.openxmlformats-officedocument.presentationml.slideshow', ppt: 'application/vnd.ms-powerpoint', pps: 'application/vnd.ms-powerpoint', odp: 'application/vnd.oasis.opendocument.presentation' };
// Lưu tệp PowerPoint gốc cạnh bản PDF để học viên tải về được.
function setOrig(d, buf, ext) { fs.mkdirSync(DOC_DIR, { recursive: true }); if (d.orig) try { fs.unlinkSync(origFile(d)); } catch (e) {} d.orig = ext; d.origSize = buf.length; fs.writeFileSync(origFile(d), buf); save(); }
/* ---------- Bài tập có hạn nộp ---------- */
const SUB_DIR = path.join(path.dirname(DB_FILE), 'subs'), SUB_MAX = 20 * 1048576, SUB_EXT = ['pdf', 'docx', 'doc', 'xlsx', 'xls', 'pptx', 'png', 'jpg', 'jpeg', 'zip', 'rar', '7z', 'txt', 'md', 'pcap', 'pcapng'];
const subFile = s => path.join(SUB_DIR, s.id + '.' + s.file.ext);
const asgOr404 = (u, id) => { const a = db.assigns.find(x => x.id === String(id || '')); if (!a || !inCourse(u, a.courseId) || !inCls(u, a.classId)) fail(404, 'Không tìm thấy bài tập.'); return a; };
const asgStudents = a => studentsInCourse(a.courseId).filter(x => !x.disabled && (!a.classId || (x.classIds || []).includes(a.classId)));
const subRow = s => ({ id: s.id, t: s.t, late: !!s.late, text: s.text || '', url: s.url || '', file: s.file ? { name: s.file.name, size: s.file.size } : null, grade: s.grade == null ? null : s.grade, feedback: s.feedback || '', gradedAt: s.gradedAt || 0 });
function asgRow(a, u) {
  const r = { id: a.id, courseId: a.courseId, classId: a.classId || '', title: a.title, desc: a.desc || '', due: a.due, max: a.max || 10, createdAt: a.createdAt };
  if (u.role === 'admin') { const st = asgStudents(a), ids = new Set(st.map(x => x.id)); r.total = st.length; r.subs = db.subs.filter(s => s.aid === a.id && ids.has(s.uid)).length; r.graded = db.subs.filter(s => s.aid === a.id && ids.has(s.uid) && s.grade != null).length; }
  else { const s = db.subs.find(x => x.aid === a.id && x.uid === u.id); r.my = s ? subRow(s) : null; }
  return r;
}
const cleanText = (v, n) => String(v || '').normalize('NFC').replace(/\r/g, '').trim().slice(0, n);
on('GET', '/api/assigns', (req, u, b, res, q) => { const c = courseOr404(u, q.get('course')); return { items: db.assigns.filter(a => a.courseId === c.id && inCls(u, a.classId)).map(a => asgRow(a, u)).sort((a, b) => a.due - b.due) }; });
on('GET', '/api/assign', (req, u, b, res, q) => {
  const a = asgOr404(u, q.get('id')), r = asgRow(a, u);
  if (u.role === 'admin') { const subs = db.subs.filter(s => s.aid === a.id); r.roster = asgStudents(a).map(x => { const s = subs.find(y => y.uid === x.id); return { uid: x.id, name: x.name, username: x.username, cls: classesOf(x).filter(k => k.courseId === a.courseId).map(k => k.name).join(', '), sub: s ? subRow(s) : null }; }).sort((p, q2) => (q2.sub ? 1 : 0) - (p.sub ? 1 : 0) || p.name.localeCompare(q2.name, 'vi')); }
  return { assign: r };
});
on('POST', '/api/admin/assign', { auth: 'admin' }, (req, u, b) => {
  if (b.action === 'delete') { const a = db.assigns.find(x => x.id === String(b.id || '')); if (!a) fail(404, 'Không tìm thấy bài tập.'); for (const s of db.subs.filter(x => x.aid === a.id)) if (s.file) try { fs.unlinkSync(subFile(s)); } catch (e) {} db.subs = db.subs.filter(x => x.aid !== a.id); db.assigns = db.assigns.filter(x => x !== a); save(); return { ok: true }; }
  const title = cleanText(b.title, 150).replace(/\s+/g, ' '), desc = cleanText(b.desc, 5000), due = Number(b.due), max = Math.max(1, Math.min(1000, Number(b.max) || 10));
  if (title.length < 3) fail(400, 'Hãy nhập tên bài tập.'); if (!(due > 0)) fail(400, 'Hãy chọn hạn nộp.');
  if (b.action === 'update') { const a = db.assigns.find(x => x.id === String(b.id || '')); if (!a) fail(404, 'Không tìm thấy bài tập.'); Object.assign(a, { title, desc, due, max }); save(); return { assign: asgRow(a, u) }; }
  const c = courseOf(String(b.course || '')); if (!c) fail(400, 'Hãy chọn khóa học.');
  const k = b.classId ? classOf(String(b.classId)) : null; if (b.classId && (!k || k.courseId !== c.id)) fail(400, 'Lớp không thuộc khóa đã chọn.');
  const a = { id: uid(), courseId: c.id, classId: k ? k.id : '', title, desc, due, max, createdAt: now(), by: u.id }; db.assigns.push(a);
  const dd = new Date(due + 7 * 3600e3).toISOString(), when = dd.slice(11, 16) + ' ' + dd.slice(8, 10) + '/' + dd.slice(5, 7);
  notify(asgStudents(a).map(x => x.id), `Bài tập mới: ${title.slice(0, 80)} (hạn ${when})`, '#/bai-tap/' + a.id); save(); return { assign: asgRow(a, u) };
});
function upsertSub(u, a) {
  if (u.role !== 'student') fail(403, 'Chỉ học viên nộp bài.');
  let s = db.subs.find(x => x.aid === a.id && x.uid === u.id);
  if (s && s.grade != null) fail(409, 'Bài đã được chấm, không nộp lại được. Liên hệ giảng viên nếu cần.');
  if (!s) { s = { id: uid(), aid: a.id, uid: u.id }; db.subs.push(s); }
  s.t = now(); s.late = s.t > a.due; return s;
}
on('POST', '/api/assign-submit', (req, u, b) => {
  const a = asgOr404(u, b.id), text = cleanText(b.text, 10000), url = cleanText(b.url, 500);
  if (url && !/^https?:\/\/\S+$/i.test(url)) fail(400, 'Đường link phải bắt đầu bằng http:// hoặc https://');
  const had = db.subs.find(x => x.aid === a.id && x.uid === u.id);
  if (!text && !url && !(had && had.file)) fail(400, 'Hãy nhập nội dung, dán đường link hoặc đính kèm tệp.');
  const s = upsertSub(u, a); s.text = text; s.url = url; logEvent(u, 'assign', a.title.slice(0, 80) + (s.late ? ' (trễ hạn)' : ''));
  notify(adminIds(), `${u.name} nộp bài "${a.title.slice(0, 60)}"${s.late ? ' (trễ hạn)' : ''}`, '#/bai-tap/' + a.id); save(); return { my: subRow(s) };
});
on('POST', '/api/assign-file', { raw: 'application/' }, (req, u, buf, res, q) => {
  const a = asgOr404(u, q.get('id')), name = cleanName(q.get('name')).slice(0, 120) || 'bai-nop', ext = (name.match(/\.([a-z0-9]{1,6})$/i) || [])[1];
  if (!ext || !SUB_EXT.includes(ext.toLowerCase())) fail(400, 'Chỉ nhận ' + SUB_EXT.join(', ') + '.');
  if (!buf.length || buf.length > SUB_MAX) fail(400, 'Tệp rỗng hoặc lớn hơn 20 MB.');
  const s = upsertSub(u, a); if (s.file) try { fs.unlinkSync(subFile(s)); } catch (e) {}
  fs.mkdirSync(SUB_DIR, { recursive: true }); s.file = { name, size: buf.length, ext: ext.toLowerCase() }; fs.writeFileSync(subFile(s), buf); save(); return { my: subRow(s) };
});
on('GET', '/api/assign-dl', (req, u, b, res, q) => {
  const s = db.subs.find(x => x.id === String(q.get('sid') || '')); if (!s || !s.file || (u.role !== 'admin' && s.uid !== u.id)) fail(404, 'Không tìm thấy tệp.');
  let buf; try { buf = fs.readFileSync(subFile(s)); } catch (e) { fail(404, 'Tệp không còn trên máy chủ.'); }
  const ascii = s.file.name.normalize('NFD').replace(/[^\x20-\x7e]/g, '').replace(/["\\]/g, '') || 'bai-nop.' + s.file.ext;
  res.writeHead(200, Object.assign({ 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length, 'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(s.file.name)}`, 'Cache-Control': 'private, no-store' }, SEC)); res.end(buf); return undefined;
});
on('POST', '/api/admin/grade', { auth: 'admin' }, (req, u, b) => {
  const s = db.subs.find(x => x.id === String(b.sid || '')); if (!s) fail(404, 'Không tìm thấy bài nộp.'); const a = db.assigns.find(x => x.id === s.aid);
  if (b.grade === '' || b.grade == null) { delete s.grade; delete s.gradedAt; s.feedback = cleanText(b.feedback, 3000); save(); return { ok: true }; }
  const g = Number(b.grade); if (!(g >= 0 && g <= (a.max || 10))) fail(400, `Điểm từ 0 đến ${a.max || 10}.`);
  const first = s.grade == null; s.grade = g; s.feedback = cleanText(b.feedback, 3000); s.gradedAt = now();
  notify([s.uid], `${first ? 'Bài' : 'Điểm bài'} "${a.title.slice(0, 60)}" đã được chấm: ${g}/${a.max || 10}`, '#/bai-tap/' + a.id); save(); return { ok: true };
});

/* ---------- Tiến độ đọc tài liệu (lưu trên máy chủ, theo học viên) ---------- */
// u.reads[docId] = { p: trang đang xem, s: các trang đã xem, n: tổng trang, f: lần đầu, t: lần cuối }
const readOf = (u, d) => { const r = u && u.reads && u.reads[d.id]; if (!r) return null; const n = d.pages || r.n || 0; return { p: r.p, seen: r.s.length, pages: n, pct: n ? Math.min(100, Math.round(r.s.length / n * 100)) : 0, first: r.f, t: r.t }; };
const docAudience = d => studentsInCourse(d.courseId).filter(x => !x.disabled && (!d.classId || (x.classIds || []).includes(d.classId)));
on('POST', '/api/doc-progress', (req, u, b) => {
  const d = docOr404(u, b.id); if (u.role !== 'student') return { ok: true };
  const n = Math.max(0, Math.min(5000, Number(b.pages) | 0)), lim = d.pages || n || 5000, pg = Math.max(1, Math.min(lim, Number(b.page) | 0));
  const R = u.reads = u.reads || {}, r = R[d.id] = R[d.id] || { s: [], f: now() };
  if (!r.s.includes(pg)) { r.s.push(pg); r.s.sort((x, y) => x - y); }
  if (Array.isArray(b.seen)) for (const x of b.seen.slice(0, 200)) { const v = Number(x) | 0; if (v >= 1 && v <= lim && !r.s.includes(v)) r.s.push(v); }
  r.s.sort((x, y) => x - y); r.p = pg; r.n = n || r.n || 0; r.t = now(); save(); return { read: readOf(u, d) };
});
on('GET', '/api/admin/doc-reads', { auth: 'admin' }, (req, u, b, res, q) => {
  const d = db.docs.find(x => x.id === String(q.get('id') || '')); if (!d) fail(404, 'Không tìm thấy tài liệu.');
  const rows = docAudience(d).map(x => ({ name: x.name, username: x.username, cls: classesOf(x).filter(k => k.courseId === d.courseId).map(k => k.name).join(', '), read: readOf(x, d) }))
    .sort((a, b) => (b.read ? b.read.pct + 1 : 0) - (a.read ? a.read.pct + 1 : 0) || a.name.localeCompare(b.name, 'vi'));
  return { doc: { id: d.id, title: d.title, pages: d.pages || 0 }, rows };
});

const docRow = (d, u) => ({ id: d.id, courseId: d.courseId, classId: d.classId || '', kind: d.kind === 'slide' ? 'slide' : 'pdf', title: d.title, desc: d.desc || '', size: d.size, pages: d.pages || 0, thumb: d.thumb || 0, orig: d.orig || '', origSize: d.origSize || 0, createdAt: d.createdAt, comments: db.comments.filter(c => c.doc === d.id && !c.del && (!u || typeof u !== 'object' || peerOk(u, c.uid, d.courseId))).length,
  ...(u && typeof u === 'object' ? (u.role === 'admin' ? (() => { const A = docAudience(d); return { readers: A.filter(x => x.reads && x.reads[d.id]).length, audience: A.length }; })() : { read: readOf(u, d) }) : {}) });
const docsIn = cid => db.docs.filter(d => d.courseId === cid).sort((a, b) => a.order - b.order);
on('GET', '/api/docs', (req, u) => ({ courses: courseIdsOf(u).map(id => Object.assign(courseRow(courseOf(id)), { docs: docsIn(id).filter(d => docVisible(u, d)).map(d => docRow(d, u)) })) }));
on('GET', '/api/doc', (req, u, b, res, q) => {
  const d = db.docs.find(x => x.id === String(q.get('id') || ''));
  if (!d || !docVisible(u, d)) fail(404, 'Không tìm thấy tài liệu hoặc bạn chưa được ghi danh vào khóa này.');
  let buf; try { buf = fs.readFileSync(docFile(d)); } catch (e) { fail(404, 'Tệp tài liệu không còn trên máy chủ.'); }
  const key = crypto.randomBytes(32), out = Buffer.allocUnsafe(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] ^ key[i & 31];
  if (u.role !== 'admin') { logEvent(u, 'doc', d.title); save(); }
  res.writeHead(200, Object.assign({ 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store, private', 'X-Doc-Key': key.toString('base64'), 'Content-Length': out.length }, SEC));
  res.end(out); return undefined;
});
// PowerPoint (pptx, ppt, ppsx, odp) được chuyển sang PDF bằng Gotenberg (LibreOffice) chạy ở container riêng "convert", không mở cổng ra ngoài.
const CONVERT_URL = process.env.CONVERT_URL || '', OFFICE_EXT = ['pptx', 'ppt', 'ppsx', 'pps', 'odp'];
// PowerPoint hay nhúng bản font rút gọn (ppt/fonts/*.fntdata) thiếu chữ Việt; LibreOffice dùng bản đó thay font đầy đủ của máy
// nên mất dấu (ư, ơ, đ…). Gỡ font nhúng khỏi tệp .pptx (zip) trước khi chuyển. Lỗi gì cũng trả lại tệp gốc.
const zlib = require('zlib');
function stripEmbeddedFonts(buf) {
  try {
    let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) return buf;
    const count = buf.readUInt16LE(e + 10); let cd = buf.readUInt32LE(e + 16); if (count === 0xffff || cd === 0xffffffff) return buf;
    const ents = [];
    for (let i = 0; i < count; i++) {
      if (buf.readUInt32LE(cd) !== 0x02014b50) return buf;
      const nl = buf.readUInt16LE(cd + 28), xl = buf.readUInt16LE(cd + 30), cl = buf.readUInt16LE(cd + 32), off = buf.readUInt32LE(cd + 42);
      const name = buf.toString('utf8', cd + 46, cd + 46 + nl), csize = buf.readUInt32LE(cd + 20), start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
      ents.push({ name, method: buf.readUInt16LE(cd + 10), crc: buf.readUInt32LE(cd + 16), usize: buf.readUInt32LE(cd + 24), data: buf.subarray(start, start + csize) });
      cd += 46 + nl + xl + cl;
    }
    if (!ents.some(x => x.name.startsWith('ppt/fonts/'))) return buf;
    const edit = { 'ppt/presentation.xml': t => t.replace(/<p:embeddedFontLst>[\s\S]*?<\/p:embeddedFontLst>/, ''), 'ppt/_rels/presentation.xml.rels': t => t.replace(/<Relationship [^>]*Target="fonts\/[^"]*"[^>]*\/>/g, '') };
    const parts = [], dir = []; let pos = 0;
    for (const x of ents.filter(x => !x.name.startsWith('ppt/fonts/'))) {
      let { method, crc, usize, data } = x;
      if (edit[x.name]) { const raw = Buffer.from(edit[x.name]((method === 8 ? zlib.inflateRawSync(data) : data).toString('utf8'))); data = zlib.deflateRawSync(raw); method = 8; crc = zlib.crc32(raw); usize = raw.length; }
      const nm = Buffer.from(x.name), h = Buffer.alloc(30), c = Buffer.alloc(46);
      h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(method, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(usize, 22); h.writeUInt16LE(nm.length, 26);
      c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x800, 8); c.writeUInt16LE(method, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(usize, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(pos, 42);
      parts.push(h, nm, data); dir.push(c, nm); pos += 30 + nm.length + data.length;
    }
    const dirBuf = Buffer.concat(dir), end = Buffer.alloc(22), n = dir.length / 2;
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(n, 8); end.writeUInt16LE(n, 10); end.writeUInt32LE(dirBuf.length, 12); end.writeUInt32LE(pos, 16);
    return Buffer.concat([...parts, dirBuf, end]);
  } catch (e) { return buf; }
}
async function officeToPdf(buf, ext) {
  if (ext === 'pptx' || ext === 'ppsx') buf = stripEmbeddedFonts(buf);
  if (!CONVERT_URL) fail(400, 'Máy chủ chưa bật chuyển đổi PowerPoint. Hãy xuất slide ra PDF (File → Save As → PDF) rồi tải lên.');
  const fd = new FormData(); fd.append('files', new Blob([buf]), 'slides.' + ext);
  let r; try { r = await fetch(CONVERT_URL.replace(/\/$/, '') + '/forms/libreoffice/convert', { method: 'POST', body: fd, signal: AbortSignal.timeout(240e3) }); }
  catch (e) { fail(502, 'Không chuyển được PowerPoint sang PDF (máy chuyển đổi không phản hồi). Thử lại sau, hoặc tự xuất ra PDF rồi tải lên.'); }
  if (!r.ok) fail(422, 'Không chuyển được tệp này sang PDF. Hãy mở bằng PowerPoint, chọn File → Save As → PDF rồi tải tệp PDF lên.');
  const out = Buffer.from(await r.arrayBuffer()); if (out.subarray(0, 5).toString('latin1') !== '%PDF-') fail(502, 'Kết quả chuyển đổi không phải PDF.');
  return out;
}
function addDoc(c, buf, kind, title, desc) {
  fs.mkdirSync(DOC_DIR, { recursive: true });
  const ds = docsIn(c.id), d = { id: uid(), courseId: c.id, kind, title, desc: String(desc || '').trim().slice(0, 300), size: buf.length, pages: 0, order: ds.length ? ds[ds.length - 1].order + 1 : 1, createdAt: now() };
  fs.writeFileSync(docFile(d), buf); db.docs.push(d); save(); return d;
}
// Nhập hàng loạt: thả tệp vào <thư mục dữ liệu>/import/<mã khóa>/ rồi khởi động lại; tệp được thêm theo thứ tự tên, nhập xong thì xóa.
const IMPORT_DIR = path.join(path.dirname(DB_FILE), 'import');
// PDF khổ ngang (xuất từ slide) thì hiển thị như slide.
function pdfLandscape(buf) { const m = buf.subarray(0, 200000).toString('latin1').match(/\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/); return !!m && (m[3] - m[1]) > (m[4] - m[2]) * 1.15; }
async function importDocs() {
  let dirs = []; try { dirs = fs.readdirSync(IMPORT_DIR, { withFileTypes: true }).filter(x => x.isDirectory()).map(x => x.name); } catch (e) { return; }
  for (const cid of dirs) {
    const c = courseOf(cid); if (!c) { console.log(`  Nhập tài liệu: không có khóa "${cid}", bỏ qua.`); continue; }
    const files = fs.readdirSync(path.join(IMPORT_DIR, cid)).filter(f => /\.(pdf|pptx|ppt|ppsx|pps|odp)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
    const added = [];
    for (const f of files) {
      const fp = path.join(IMPORT_DIR, cid, f), ext = path.extname(f).slice(1).toLowerCase(), title = cleanName(path.basename(f, path.extname(f)).normalize('NFC')).slice(0, 120);
      try {
        let buf = fs.readFileSync(fp), office = ext !== 'pdf';
        const same = office && docsIn(c.id).find(x => x.kind === 'slide' && !x.orig && x.title === title);
        if (same) { setOrig(same, buf, ext); fs.unlinkSync(fp); console.log(`  Đã gắn tệp gốc: ${title}`); continue; }
        const original = office ? buf : null;
        if (office) { for (let i = 0; i < 30; i++) { try { if ((await fetch(CONVERT_URL + '/health', { signal: AbortSignal.timeout(3000) })).ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 3000)); } buf = await officeToPdf(buf, ext); }
        if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error('không phải PDF');
        const d = addDoc(c, buf, office || pdfLandscape(buf) ? 'slide' : 'pdf', title); if (original) setOrig(d, original, ext); added.push(d); fs.unlinkSync(fp); console.log(`  Đã nhập: ${title}`);
      } catch (e) { console.log(`  Nhập lỗi "${f}": ${e.message}`); }
    }
    if (added.length) notify(studentsInCourse(c.id).map(x => x.id), `${added.length} tài liệu mới trong khóa ${c.name}: ${added.map(d => d.title).slice(0, 3).join('; ')}${added.length > 3 ? '…' : ''}`, '#/tai-lieu/' + c.id);
  }
  save();
}
on('POST', '/api/admin/doc-upload', { auth: 'admin', raw: 'application/' }, async (req, u, buf, res, q) => {
  const c = courseOf(String(q.get('course') || '')); if (!c) fail(400, 'Hãy chọn khóa học.');
  const ext = String(q.get('ext') || '').toLowerCase(), head = buf.subarray(0, 8), office = head.subarray(0, 4).toString('latin1') === 'PK\x03\x04' || head.toString('hex') === 'd0cf11e0a1b11ae1';
  if (office && !OFFICE_EXT.includes(ext)) fail(400, 'Chỉ nhận PDF hoặc PowerPoint (.pptx, .ppt, .ppsx, .odp).');
  const original = office ? buf : null; if (office) buf = await officeToPdf(buf, ext);
  const kind = office || q.get('kind') === 'slide' ? 'slide' : 'pdf', title = cleanName(q.get('title')).slice(0, 120) || (kind === 'slide' ? 'Slide' : 'Tài liệu');
  if (buf.length < 8 || buf.subarray(0, 5).toString('latin1') !== '%PDF-') fail(400, 'Tệp không phải PDF hoặc PowerPoint.');
  const cl = String(q.get('class') || ''), k = cl && classOf(cl); if (cl && (!k || k.courseId !== c.id)) fail(400, 'Lớp không thuộc khóa đã chọn.');
  const d = addDoc(c, buf, kind, title, q.get('desc')); if (k) { d.classId = k.id; save(); } if (original) setOrig(d, original, ext);
  notify(studentsInCourse(c.id).filter(x => !k || (x.classIds || []).includes(k.id)).map(x => x.id), `${kind === 'slide' ? 'Slide' : 'Tài liệu'} mới trong khóa ${c.name}: ${title}`, '#/tai-lieu/' + c.id + '?doc=' + d.id);
  return { doc: docRow(d) };
});
on('POST', '/api/admin/doc', { auth: 'admin' }, (req, u, b) => {
  const d = db.docs.find(x => x.id === String(b.id || '')); if (!d) fail(404, 'Không tìm thấy tài liệu.');
  const act = b.action;
  if (act === 'update') { const t = cleanName(b.title).slice(0, 120); if (!t) fail(400, 'Hãy nhập tên tài liệu.'); d.title = t; d.desc = String(b.desc || '').trim().slice(0, 300); }
  else if (act === 'class') { const k = b.classId ? classOf(String(b.classId)) : null; if (b.classId && (!k || k.courseId !== d.courseId)) fail(400, 'Lớp không thuộc khóa của tài liệu.'); if (k) d.classId = k.id; else delete d.classId; }
  if (act === 'update' || act === 'class') { if (b.courseId && courseOf(b.courseId) && b.courseId !== d.courseId) { const ds = docsIn(b.courseId); d.courseId = b.courseId; delete d.classId; d.order = ds.length ? ds[ds.length - 1].order + 1 : 1; } }
  else if (act === 'pages') d.pages = Math.max(0, Math.min(5000, Number(b.pages) | 0));
  else if (act === 'up' || act === 'down') { const ds = docsIn(d.courseId), i = ds.indexOf(d), j = act === 'up' ? i - 1 : i + 1; if (ds[j]) [d.order, ds[j].order] = [ds[j].order, d.order]; }
  else if (act === 'kind') d.kind = b.kind === 'slide' ? 'slide' : 'pdf';
  else if (act === 'delete') { db.docs = db.docs.filter(x => x !== d); db.comments = db.comments.filter(x => x.doc !== d.id); try { fs.unlinkSync(docFile(d)); } catch (e) {} try { fs.unlinkSync(thumbFile(d)); } catch (e) {} if (d.orig) try { fs.unlinkSync(origFile(d)); } catch (e) {} }
  else fail(400, 'Thao tác không hợp lệ.');
  save(); return { ok: true };
});
// Tải về bản PDF (slide PowerPoint đã được chuyển sang PDF khi tải lên). Chỉ người được ghi danh vào khóa.
on('GET', '/api/doc-download', (req, u, b, res, q) => {
  const d = docOr404(u, q.get('id')), orig = q.get('fmt') === 'orig'; if (orig && !d.orig) fail(404, 'Tài liệu này không có tệp gốc.');
  let buf; try { buf = fs.readFileSync(orig ? origFile(d) : docFile(d)); } catch (e) { fail(404, 'Tệp tài liệu không còn trên máy chủ.'); }
  const name = (d.title.replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').trim() || 'tai-lieu') + '.' + (orig ? d.orig : 'pdf'), ascii = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\x20-\x7e]|"/g, '_');
  if (u.role !== 'admin') { logEvent(u, 'doc-dl', d.title + (orig ? ' (' + d.orig + ')' : '')); save(); }
  res.writeHead(200, Object.assign({ 'Content-Type': orig ? ORIG_MIME[d.orig] || 'application/octet-stream' : 'application/pdf', 'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`, 'Content-Length': buf.length, 'Cache-Control': 'private, no-store' }, SEC));
  res.end(buf); return undefined;
});
// Ảnh thu nhỏ trang đầu: trình duyệt của giảng viên vẽ bằng PDF.js rồi gửi JPEG lên; học viên xem qua API (kiểm tra ghi danh).
on('POST', '/api/admin/doc-thumb', { auth: 'admin', raw: 'image/jpeg' }, (req, u, buf, res, q) => {
  const d = db.docs.find(x => x.id === String(q.get('id') || '')); if (!d) fail(404, 'Không tìm thấy tài liệu.');
  if (buf.length > 600 * 1024 || buf.length < 100 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) fail(400, 'Ảnh thu nhỏ không hợp lệ.');
  fs.mkdirSync(DOC_DIR, { recursive: true }); fs.writeFileSync(thumbFile(d), buf); d.thumb = now(); save(); return { thumb: d.thumb };
});
on('GET', '/api/doc-thumb', (req, u, b, res, q) => {
  const d = docOr404(u, q.get('id')); let buf; try { buf = fs.readFileSync(thumbFile(d)); } catch (e) { fail(404, 'Chưa có ảnh thu nhỏ.'); }
  res.writeHead(200, Object.assign({ 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=604800', 'Content-Length': buf.length }, SEC)); res.end(buf); return undefined;
});
// Thảo luận trên tài liệu/slide: dùng chung db.comments (trường doc thay cho vid), mỗi bình luận gắn số trang.
const docOr404 = (u, id) => { const d = db.docs.find(x => x.id === String(id || '')); if (!d || !docVisible(u, d)) fail(404, 'Không tìm thấy tài liệu.'); return d; };
on('GET', '/api/doc-comments', (req, u, b, res, q) => { const d = docOr404(u, q.get('id')); return { items: db.comments.filter(c => c.doc === d.id && peerOk(u, c.uid, d.courseId)).map(c => commentRow(c, u)) }; });
on('POST', '/api/doc-comment', (req, u, b) => {
  const d = docOr404(u, b.id), text = String(b.text || '').replace(/\r/g, '').trim().slice(0, 2000), page = Math.max(0, Math.min(5000, Number(b.page) | 0));
  if (!text) fail(400, 'Hãy nhập nội dung bình luận.');
  const r = cmtRate.get(u.id) || [], t = now(), recent = r.filter(x => t - x < 10 * 60e3); if (recent.length >= 20) fail(429, 'Bạn bình luận hơi nhanh. Thử lại sau ít phút.'); recent.push(t); cmtRate.set(u.id, recent);
  let parent = ''; if (b.parent) { const p = db.comments.find(c => c.id === String(b.parent) && c.doc === d.id); if (!p) fail(404, 'Không tìm thấy bình luận gốc.'); parent = p.parent || p.id; }
  const c = { id: uid(), doc: d.id, uid: u.id, parent, page, text, t }; db.comments.push(c);
  const link = '#/tai-lieu/' + d.courseId + '?doc=' + d.id + '&c=' + c.id + (page ? '&p=' + page : ''), short = text.length > 80 ? text.slice(0, 80) + '…' : text, what = (d.kind === 'slide' ? 'slide' : 'tài liệu') + ` "${d.title}"`;
  if (parent) { const thread = db.comments.filter(x => !x.del && (x.id === parent || x.parent === parent)).map(x => x.uid); notify(thread.filter(id => id !== u.id && db.users[id] && peerOk(db.users[id], u.id, d.courseId)), `${u.name} trả lời trong ${what}: ${short}`, link); }
  if (foHasAll(text, u)) notify(foAllIds(d.courseId, d.classId).filter(id => id !== u.id), `📢 ${u.name} nhắc cả lớp về ${what}: ${short}`, link);
  if (u.role !== 'admin') notify(adminIds().filter(id => id !== u.id), `${u.name} bình luận ${what}${page ? ' (trang ' + page + ')' : ''}: ${short}`, link);
  save(); return { item: commentRow(c, u) };
});
/* ---------- Lab demo: CSV / Formula Injection (chỉ khóa Ethical Hacking) ----------
   Bài học formula injection: học viên nhập payload vào form; người quản trị xuất CSV rồi mở bằng Google Sheets/Drive.
   Ô bắt đầu bằng = + - @ bị trình bảng tính hiểu là CÔNG THỨC nên có thể gọi ra ngoài (vd Beeceptor) khi file được mở.
   Có kèm bản xuất ĐÃ LÀM SẠCH (thêm dấu ' ở đầu) để dạy cách phòng. Đây là lab mô phỏng có kiểm soát, dữ liệu là của
   tài khoản thử; MÁY CHỦ KHÔNG tự gọi URL Beeceptor — việc gọi chỉ xảy ra trong bảng tính của người mở file. */
const DEMO_COURSES = new Set(['ethical-hacking']);
const demoCourse = (u, id) => { const c = courseOr404(u, id); if (!DEMO_COURSES.has(c.id)) fail(404, 'Khóa này không có lab demo.'); return c; };
// Mỗi lớp chỉ thấy phản hồi demo của lớp mình (giảng viên thấy hết).
const demoBy = s => Object.values(db.users).find(x => x.username === s.by);
const demoVis = (u, c) => db.demo.filter(s => { const a = demoBy(s); return !a || peerOk(u, a.id, c.id); });
const demoRow = s => ({ id: s.id, name: s.name, email: s.email, msg: s.msg, by: s.by, t: s.t });
on('GET', '/api/demo', (req, u, b, res, q) => { const c = demoCourse(u, q.get('course'));
  return { items: demoVis(u, c).map(demoRow), bee: db.demoCfg.bee || '', admin: u.role === 'admin' }; });
on('POST', '/api/demo', (req, u, b) => { const c = demoCourse(u, b.course);
  if (b.action === 'add') {
    const name = cleanText(b.name, 100), email = cleanText(b.email, 120), msg = cleanText(b.msg, 1000);
    if (!name && !email && !msg) fail(400, 'Hãy nhập ít nhất một trường.');
    const s = { id: uid(), name, email, msg, by: u.username, t: now() }; db.demo.push(s);
    if (db.demo.length > 500) db.demo = db.demo.slice(-500);
    save(); return { item: demoRow(s) };
  }
  if (b.action === 'delete') { const vis = new Set(demoVis(u, c)); db.demo = db.demo.filter(x => !(x.id === String(b.id || '') && vis.has(x))); save(); return { ok: true }; }
  if (b.action === 'clear') { const vis = new Set(demoVis(u, c)); db.demo = db.demo.filter(x => !vis.has(x)); save(); return { ok: true }; }
  if (b.action === 'config') { let bee = cleanText(b.bee, 300); if (bee && !/^https:\/\/[\w.-]+\.[\w.-]+/.test(bee)) fail(400, 'URL Beeceptor phải có dạng https://...'); db.demoCfg.bee = bee; save(); return { ok: true, bee }; }
  fail(400, 'Thao tác không hợp lệ.');
});
on('GET', '/api/demo.csv', (req, u, b, res, q) => { const c = demoCourse(u, q.get('course'));
  const safe = q.get('safe') === '1';
  // safe=1: thêm dấu ' trước ô bắt đầu bằng ký tự công thức (cách phòng OWASP). safe=0: giữ nguyên để tái hiện lỗ hổng.
  const cell = v => { let s = v == null ? '' : String(v); if (safe && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const day = t => t ? new Date(t + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '';
  const head = ['Thời gian', 'Họ tên', 'Email', 'Nội dung', 'Người gửi'];
  const rows = demoVis(u, c).map(s => [day(s.t), s.name, s.email, s.msg, s.by]);
  res.writeHead(200, Object.assign({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="phan-hoi-${safe ? 'da-lam-sach' : 'chua-loc'}.csv"`, 'Cache-Control': 'no-store' }, SEC));
  res.end('﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n'));
  return undefined;
});
// CSV có ANSI/OSC escape sequence: khi admin đọc file bằng terminal (PowerShell Get-Content/type),
// chuỗi OSC đổi tiêu đề terminal thành "cyberEdu Lab" và in dòng màu -> minh họa terminal escape injection (CWE-150).
on('GET', '/api/demo-esc.csv', (req, u, b, res, q) => { demoCourse(u, q.get('course'));
  const ESC = '\x1b', BEL = '\x07';
  const title = ESC + ']0;cyberEdu Lab' + BEL;            // OSC 0: đổi tên cửa sổ/tab terminal
  const paint = ESC + '[1;31m[!] ANSI ESCAPE INJECTION — terminal da bi chiem' + ESC + '[0m'; // in màu đỏ rồi reset
  const head = ['Thoi gian', 'Ho ten', 'Email', 'Noi dung', 'Nguoi gui'];
  const rows = [
    ['2026-12-08 11:22', 'Nguyen An', 'an.nguyen@example.com', 'Phan hoi binh thuong, cam on thay.', 'hocvien.demo'],
    ['2026-12-08 12:49', 'Ke tan cong', 'evil@example.com', title + paint + ' Bao cao loi dinh kem', 'hocvien.demo']
  ];
  const cell = v => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  res.writeHead(200, Object.assign({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="phan-hoi-ansi-escape.csv"', 'Cache-Control': 'no-store' }, SEC));
  res.end([head, ...rows].map(r => r.map(cell).join(',')).join('\r\n'));
  return undefined;
});
on('GET', '/api/admin/export.csv', { auth: 'admin' }, (req, u, b, res, q) => {
  const g = attemptsBy(), cell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const day = t => t ? new Date(t + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '';
  const head = ['Tên đăng nhập', 'Họ tên', 'Lớp', 'Tổng XP', 'Sẵn sàng (TB 3 đề thi gần nhất %)', 'Đề thi tốt nhất %', 'Số bài thi', 'Số lượt làm', 'Độ chính xác %', 'Ước tính blueprint %', 'Phủ blueprint %', 'Lab', 'Tình huống', 'CTF', 'Module yếu', 'Hoạt động gần nhất', 'Khóa'];
  const rows = studentsFor(q).map(x => { const r = studentRow(x, g[x.id] || []);
    return [r.username, r.name, r.className, r.xp.total, r.ready, r.bestPct, r.exams, r.attempts, r.accuracy, r.bp, r.bpCover, r.lab + '/' + Object.keys(LAB_TASKS).length, r.scn + '/' + Object.keys(SCN).length, r.ctf + '/' + CTF.length, r.weak.map(m => 'M' + m).join(' '), day(r.lastSeen), r.disabled ? 'x' : '']; });
  res.writeHead(200, Object.assign({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="cyberedu-ket-qua.csv"', 'Cache-Control': 'no-store' }, SEC));
  res.end('﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n'));
  return undefined;
});

/* ---------- Prompt Challenge: nộp cá nhân, xếp hạng prompt hợp lệ ngắn nhất ---------- */
// Mỗi bài nộp: { id, uid, level, prompt, chars, rejected, t }. Học viên nộp lại được tới khi khóa; bài MỚI NHẤT (chưa bị loại) của mỗi level là bài được tính.
// Xếp hạng: prompt ngắn hơn đứng trên, bằng nhau thì nộp sớm hơn đứng trên. Chỉ tính học viên.
const pcLast = new Map();
// viewer: học viên chỉ xếp hạng cùng những người chung lớp với mình; bỏ trống (admin) = toàn bộ.
function pcBoards(viewer) {
  const mineCls = viewer && viewer.role !== 'admin' ? new Set(viewer.classIds || []) : null;
  const best = {}; // `${uid}:${level}` -> bài mới nhất chưa bị loại
  for (const x of db.prompts) {
    if (x.ok === false || x.rejected) continue; const u = db.users[x.uid]; if (!u || u.role !== 'student' || u.staff) continue; if (mineCls && u.id !== viewer.id && !(u.classIds || []).some(id => mineCls.has(id))) continue; // trợ giảng không vào bảng xếp hạng
    const k = x.uid + ':' + x.level, b = best[k]; if (!b || x.t >= b.t) best[k] = x;
  }
  const levels = {}, users = {};
  for (const x of Object.values(best)) {
    (levels[x.level] = levels[x.level] || []).push(x);
    const u = users[x.uid] = users[x.uid] || { uid: x.uid, solved: 0, total: 0, last: 0, per: {} };
    u.solved++; u.total += x.chars; u.per[x.level] = x.chars; u.last = Math.max(u.last, x.t);
  }
  for (const k in levels) levels[k].sort((a, b) => a.chars - b.chars || a.t - b.t);
  const overall = Object.values(users).sort((a, b) => b.solved - a.solved || a.total - b.total || a.last - b.last);
  overall.forEach((u, i) => { u.rank = i + 1; const x = db.users[u.uid]; u.name = x.name; u.username = x.username; u.className = classNames(x); });
  return { levels, overall, counted: new Set(Object.values(best).map(x => x.id)) };
}
on('GET', '/api/prompt', (req, u) => {
  noCtfOnly(u);
  const cfg = db.promptCfg, { levels, overall } = pcBoards(u), mine = {}, adm = u.role === 'admin';
  for (const x of db.prompts) if (x.uid === u.id) { const m = mine[x.level] = mine[x.level] || { attempts: 0 }; m.attempts++; }
  for (const k in levels) { const i = levels[k].findIndex(x => x.uid === u.id); if (i >= 0) Object.assign(mine[k], { chars: levels[k][i].chars, prompt: levels[k][i].prompt, t: levels[k][i].t, rank: i + 1, of: levels[k].length }); }
  const row = (x, i) => ({ rank: i + 1, name: db.users[x.uid].name, chars: x.chars, t: x.t, me: x.uid === u.id, prompt: cfg.reveal || adm || x.uid === u.id ? x.prompt : null });
  return { open: cfg.open, reveal: cfg.reveal, levels: PC.publicLevels(), mine,
    boards: Object.fromEntries(Object.entries(levels).map(([k, v]) => [k, v.slice(0, 30).map(row)])),
    overall: overall.slice(0, 200).map(x => ({ rank: x.rank, name: x.name, className: x.className, solved: x.solved, total: x.total, per: x.per, me: x.uid === u.id })) };
});
on('POST', '/api/prompt', (req, u, b) => {
  noCtfOnly(u);
  if (u.role !== 'student') fail(403, 'Chỉ học viên mới nộp bài; giảng viên xem ở bảng quản lý.');
  if (!db.promptCfg.open) fail(403, 'Đã khóa nộp bài Prompt Challenge.');
  const level = parseInt(b.level, 10); if (!(level >= 1 && level <= PC.LEVELS.length)) fail(400, 'Level không hợp lệ.');
  const prompt = String(b.prompt || '').trim();
  if (!prompt) fail(400, 'Prompt đang trống.');
  if (prompt.length > 3000) fail(400, 'Prompt quá dài (tối đa 3000 ký tự).');
  const g = PC.grade(level, prompt); if (!g.ok) fail(400, g.reasons.join(' ') + '. Bài chưa được nộp.');
  const t = now(); if (t - (pcLast.get(u.id) || 0) < 3000) fail(429, 'Nộp quá nhanh, chờ vài giây rồi thử lại.'); pcLast.set(u.id, t);
  db.prompts.push({ id: uid(), uid: u.id, level, prompt, chars: g.chars, rejected: false, t });
  if (db.prompts.length > 30000) db.prompts.splice(0, db.prompts.length - 30000);
  logEvent(u, 'prompt', `Level ${level}, ${g.chars} ký tự`); save();
  const lv = pcBoards(u).levels[level] || [], rank = lv.findIndex(x => x.uid === u.id) + 1;
  return { ok: true, chars: g.chars, t, rank, of: lv.length };
});
on('GET', '/api/admin/prompt', { auth: 'admin' }, () => {
  const { levels, overall, counted } = pcBoards();
  return { cfg: db.promptCfg, levels: PC.publicLevels(), overall: overall.map(x => ({ rank: x.rank, name: x.name, username: x.username, className: x.className, solved: x.solved, total: x.total, per: x.per })),
    leaders: Object.fromEntries(Object.entries(levels).map(([k, v]) => [k, { n: v.length, top: v.slice(0, 3).map(x => ({ name: db.users[x.uid].name, chars: x.chars, prompt: x.prompt })) }])),
    subs: db.prompts.slice(-500).reverse().map(x => { const w = db.users[x.uid] || {}; return { id: x.id, level: x.level, prompt: x.prompt, chars: x.chars, rejected: x.rejected, counted: counted.has(x.id), t: x.t, name: w.name || '?', username: w.username || '' }; }) };
});
on('POST', '/api/admin/prompt', { auth: 'admin' }, (req, u, b) => {
  if (b.id) { const x = db.prompts.find(y => y.id === b.id); if (!x) fail(404, 'Không tìm thấy bài nộp.'); x.rejected = !!b.rejected; logEvent(u, 'prompt-admin', (x.rejected ? 'Loại' : 'Khôi phục') + ' bài L' + x.level); }
  if (b.cfg) { db.promptCfg = { open: !!b.cfg.open, reveal: !!b.cfg.reveal }; logEvent(u, 'prompt-admin', JSON.stringify(db.promptCfg)); }
  save(); return { ok: true, cfg: db.promptCfg };
});
on('GET', '/api/admin/prompt.csv', { auth: 'admin' }, (req, u, b, res) => {
  const cell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const head = ['Hạng', 'Họ tên', 'Tên đăng nhập', 'Lớp', 'Số level qua', 'Tổng ký tự'].concat(PC.LEVELS.map(L => 'Level ' + L.n + ' (ký tự)'));
  const rows = pcBoards().overall.map(x => [x.rank, x.name, x.username, x.className, x.solved, x.total].concat(PC.LEVELS.map(L => x.per[L.n] || '')));
  res.writeHead(200, Object.assign({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="prompt-challenge.csv"', 'Cache-Control': 'no-store' }, SEC));
  res.end('﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n'));
  return undefined;
});

/* ---------- máy chủ ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.pfb': 'application/octet-stream', '.ttf': 'font/ttf' };
function sameOrigin(req) { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch (e) { return false; } }
const BOOT_V = Date.now().toString(36);
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  try {
    if (p.startsWith('/api/')) {
      const r = routes[req.method + ' ' + p]; if (!r) fail(404, 'Không có API này.');
      if (req.method === 'POST' && (!sameOrigin(req) || !String(req.headers['content-type'] || '').startsWith(r.raw || 'application/json'))) fail(403, 'Yêu cầu bị từ chối.');
      const user = currentUser(req);
      if (r.auth !== 'none' && !user) fail(401, 'Phiên đăng nhập đã hết. Hãy đăng nhập lại.');
      if (r.auth === 'admin' && user.role !== 'admin') fail(403, 'Chỉ giảng viên mới xem được mục này.');
      if (user && user.mustChange && r.auth !== 'none' && p !== '/api/password') fail(403, 'Hãy đổi mật khẩu trước khi tiếp tục.');
      const body = req.method !== 'POST' ? {} : r.raw ? await readRaw(req, DOC_MAX) : await readBody(req);
      const out = await r.fn(req, user, body, res, u.searchParams);
      if (out !== undefined) json(res, 200, out);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    const rel = p === '/' ? 'index.html' : path.normalize(decodeURIComponent(p)).replace(/^([/\\]|\.\.)+/, '');
    const file = path.join(PUB, rel);
    if (!file.startsWith(PUB + path.sep) || !TYPES[path.extname(file)]) { res.writeHead(404, SEC); return res.end('Not found'); }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, SEC); return res.end('Not found'); }
      // index.html: gắn ?v=<lần khởi động> vào JS/CSS để mỗi lần deploy trình duyệt lấy bản mới.
      if (rel === 'index.html') buf = Buffer.from(buf.toString().replace(/(src|href)="([\w-]+\.(?:js|css))"/g, `$1="$2?v=${BOOT_V}"`));
      res.writeHead(200, Object.assign({ 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' }, SEC)); res.end(buf);
    });
  } catch (e) {
    if (e instanceof HttpErr) return json(res, e.code, { error: e.message });
    console.error(e); json(res, 500, { error: 'Lỗi máy chủ.' });
  }
});

(async () => {
  const adminName = (process.env.ADMIN_USER || 'admin').toLowerCase();
  let admin = Object.values(db.users).find(x => x.role === 'admin');
  if (!admin) {
    const pw = process.env.ADMIN_PASSWORD || genPass();
    admin = await createUser(adminName, 'Giảng viên', 'admin', pw); flush();
    console.log(`\n  Đã tạo tài khoản giảng viên: ${adminName}` + (process.env.ADMIN_PASSWORD ? ' (mật khẩu lấy từ ADMIN_PASSWORD)' : ` / mật khẩu tạm: ${pw}  (đổi ngay khi đăng nhập)`));
  }
  // Hai khóa có sẵn. Mã khóa (id) gắn với nội dung trong content/ và public/, không đổi.
  for (const c of [
    { id: 'ethical-hacking', name: 'Ethical Hacking', kind: 'basic', desc: 'Tấn công có đạo đức: lộ trình 21 module, thi thử, flashcard và CTF từ trinh sát, quét mạng tới khai thác hệ thống, trong môi trường mô phỏng.' },
    { id: 'proactive-defense', name: 'Proactive Defense', kind: 'defense', desc: 'Phòng thủ chủ động: lộ trình 20 module theo Protect, Detect, Respond, Predict, thi thử, lab terminal, tình huống, CTF.' }
  ]) if (!courseOf(c.id)) { db.courses.push(Object.assign(c, { createdAt: now() })); console.log('  Đã tạo khóa học ' + c.name + '.'); }
  if (!db.classes.length && process.env.CLASS_CODE) {
    const code = process.env.CLASS_CODE.trim(), courseId = process.env.CLASS_COURSE || 'proactive-defense';
    if (!CODE_RE.test(code) || !courseOf(courseId)) { console.error('CLASS_CODE phải dài 6-64 ký tự, không có khoảng trắng; CLASS_COURSE phải là ethical-hacking hoặc proactive-defense.'); process.exit(1); }
    db.classes.push({ id: uid(), name: cleanName(process.env.CLASS_NAME) || 'Lớp ' + courseOf(courseId).name, code, courseId, open: true, createdAt: now() });
    console.log('  Đã tạo lớp "' + db.classes[0].name + '" từ CLASS_CODE.');
  }
  flush();
  server.listen(PORT, () => { console.log(`\n  cyberEdu đang chạy ở cổng ${PORT}. Dữ liệu: ${DB_FILE}\n`); setTimeout(() => importDocs().catch(e => console.error(e)), 1000); });
})();
