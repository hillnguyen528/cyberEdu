// Đấu trường (Cyber Range) cyberEdu: giải đấu 4 đội, mỗi chặng một bài lab, 2 trận tấn công/phòng thủ song song.
// Đăng nhập bằng SSO từ cyberEdu; học viên chọn đội (hoặc Ban tổ chức chia đội). Toàn bộ "tấn công" là số liệu mô phỏng.
'use strict';
const http = require('http'), path = require('path'), crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const db = require('./db');
const T = require('./tournament');

const ENV = process.env;
const PORT = Number(ENV.PORT) || 3000;
const SESSION_SECRET = ENV.SESSION_SECRET || '', SSO_SECRET = ENV.SSO_SECRET || '';
const TRAINING_URL = (ENV.TRAINING_URL || 'http://localhost:3000').replace(/\/$/, ''); // địa chỉ trình duyệt dùng
const TRAINING_INTERNAL_URL = (ENV.TRAINING_INTERNAL_URL || TRAINING_URL).replace(/\/$/, ''); // địa chỉ máy chủ gọi máy chủ
const TRUST_PROXY = ENV.TRUST_PROXY === '1';
if (SESSION_SECRET.length < 32 || SSO_SECRET.length < 32) { console.error('Cần SESSION_SECRET và SSO_SECRET dài tối thiểu 32 ký tự.'); process.exit(1); }

const app = express(), server = http.createServer(app);
const io = new Server(server, { serveClient: true, maxHttpBufferSize: 1e4 });
app.disable('x-powered-by');
if (TRUST_PROXY) app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws: wss:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" });
  next();
});
app.use(express.json({ limit: '20kb' }));

/* ---------- phiên đăng nhập: cookie ký HMAC ---------- */
const sign = p => crypto.createHmac('sha256', SESSION_SECRET).update(p).digest('base64url');
const HOURS = 12;
function setSession(req, res, uid) {
  const p = Buffer.from(JSON.stringify({ uid, exp: Date.now() + HOURS * 3600e3 })).toString('base64url');
  res.cookie('hm_sid', p + '.' + sign(p), { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: HOURS * 3600e3, path: '/' });
}
function readSession(raw) {
  const [p, s] = String(raw || '').split('.'); if (!p || !s) return null;
  const want = Buffer.from(sign(p)), got = Buffer.from(s);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  try { const c = JSON.parse(Buffer.from(p, 'base64url').toString()); return c.exp > Date.now() ? c.uid : null; } catch (e) { return null; }
}
const cookieOf = (h, name) => { const m = String(h || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : ''; };
async function userById(id) { const r = await db.query('SELECT id, username, display_name, role, team, class_name, disabled FROM users WHERE id=$1', [id]); const u = r.rows[0]; return u && !u.disabled ? u : null; }
const pub = u => ({ id: u.id, username: u.username, name: u.display_name, role: u.role, team: u.team, className: u.class_name });
async function audit(u, action, detail, req) { try { await db.query('INSERT INTO audit(user_id, action, detail, ip) VALUES($1,$2,$3,$4)', [u ? u.id : null, action, String(detail || '').slice(0, 500), req ? req.ip : null]); } catch (e) { console.error('audit', e.message); } }

const wrap = fn => (req, res) => Promise.resolve(fn(req, res)).catch(e => { if (e.status) return res.status(e.status).json({ error: e.message }); console.error(e); res.status(500).json({ error: 'Lỗi máy chủ.' }); });
const err = (status, message) => Object.assign(new Error(message), { status });
// Chống CSRF: API ghi chỉ nhận JSON từ chính trang này
function guard(req) {
  if (req.method !== 'POST') return;
  const o = req.get('origin'); if (o) { try { if (new URL(o).host !== req.get('host')) throw 0; } catch (e) { throw err(403, 'Yêu cầu bị từ chối.'); } }
  if (!req.is('application/json')) throw err(403, 'Yêu cầu bị từ chối.');
}
// Đăng ký route có kiểm tra đăng nhập/quyền. Backend là nơi duy nhất quyết định quyền truy cập.
const route = (method, p, role, fn) => app[method](p, wrap(async (req, res) => {
  guard(req);
  const u = await userById(readSession(cookieOf(req.headers.cookie, 'hm_sid')));
  if (!u) throw err(401, 'Vui lòng đăng nhập.');
  if (role === 'admin' && u.role !== 'admin') { await audit(u, 'denied', req.method + ' ' + req.path, req); throw err(403, 'Bạn không có quyền truy cập.'); }
  req.user = u; return fn(req, res);
}));

/* ---------- SSO từ cyberEdu ---------- */
const usedJti = new Map();
setInterval(() => { const t = Date.now() / 1000; for (const [k, e] of usedJti) if (e < t) usedJti.delete(k); }, 60e3).unref();
function verifySso(tok) {
  const [p, s] = String(tok || '').split('.'); if (!p || !s) return null;
  const want = crypto.createHmac('sha256', SSO_SECRET).update(p).digest(); let got;
  try { got = Buffer.from(s, 'base64url'); } catch (e) { return null; }
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  let c; try { c = JSON.parse(Buffer.from(p, 'base64url').toString()); } catch (e) { return null; }
  const now = Date.now() / 1000;
  if (!c || typeof c.u !== 'string' || typeof c.j !== 'string' || !(c.exp > now) || c.exp > now + 120) return null;
  if (!/^[a-z0-9._-]{1,40}$/.test(c.u) || usedJti.has(c.j)) return null;
  usedJti.set(c.j, c.exp); return c;
}
app.get('/sso', wrap(async (req, res) => {
  const c = verifySso(req.query.t);
  if (!c) { await audit(null, 'sso-fail', '', req); return res.redirect('/?e=sso'); }
  const role = c.r === 'admin' ? 'admin' : 'player';
  const r = await db.query(`INSERT INTO users(username, display_name, role, class_name, source, last_login) VALUES($1,$2,$3,$4,'training',NOW())
    ON CONFLICT (username) DO UPDATE SET display_name=EXCLUDED.display_name, role=EXCLUDED.role, class_name=COALESCE(EXCLUDED.class_name, users.class_name), last_login=NOW() RETURNING id, disabled`,
    [c.u, String(c.n || c.u).slice(0, 120), role, c.c ? String(c.c).slice(0, 200) : null]);
  if (r.rows[0].disabled) { await audit({ id: r.rows[0].id }, 'login-disabled', '', req); return res.redirect('/?e=disabled'); }
  setSession(req, res, r.rows[0].id); await audit({ id: r.rows[0].id }, 'login-sso', c.u, req); pushMembers();
  res.redirect('/');
}));
app.get('/login/training', (req, res) => res.redirect(TRAINING_URL + '/api/challenge-go'));

// Tài khoản quản trị dự phòng (khi cyberEdu không truy cập được)
const fails = new Map();
app.post('/api/login', wrap(async (req, res) => {
  guard(req);
  const ip = req.ip, f = fails.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - f.t > 15 * 60e3) { f.n = 0; f.t = Date.now(); }
  if (f.n >= 8) throw err(429, 'Đăng nhập sai quá nhiều lần. Thử lại sau 15 phút.');
  const { username, password } = req.body || {};
  const ok = ENV.ADMIN_USERNAME && ENV.ADMIN_PASSWORD && typeof username === 'string' && typeof password === 'string' && username === ENV.ADMIN_USERNAME &&
    crypto.timingSafeEqual(crypto.createHash('sha256').update(password).digest(), crypto.createHash('sha256').update(ENV.ADMIN_PASSWORD).digest());
  if (!ok) { f.n++; fails.set(ip, f); await audit(null, 'login-fail', String(username || '').slice(0, 60), req); throw err(401, 'Sai tài khoản hoặc mật khẩu.'); }
  fails.delete(ip);
  const r = await db.query(`INSERT INTO users(username, display_name, role, source, last_login) VALUES($1,'Quản trị viên','admin','local',NOW())
    ON CONFLICT (username) DO UPDATE SET role='admin', last_login=NOW() RETURNING id`, ['local.' + username]);
  setSession(req, res, r.rows[0].id); await audit({ id: r.rows[0].id }, 'login-local', username, req);
  res.json({ ok: true });
}));
app.post('/api/logout', (req, res) => { res.clearCookie('hm_sid', { path: '/' }); res.json({ ok: true }); });

/* ---------- cài đặt ---------- */
const SET = { teamsLocked: false };
async function loadSettings() { const r = await db.query('SELECT key, value FROM settings'); for (const x of r.rows) SET[x.key] = x.value; }
async function saveSetting(k, v) { SET[k] = v; await db.query('INSERT INTO settings(key, value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, JSON.stringify(v)]); }

/* ---------- phiên thi đấu đang mở (giữ trong bộ nhớ, ghi xuống DB liên tục) ---------- */
let EX = null; // { id, title, status, duration_min, state, totals, breakdown }
async function loadExercise() {
  const r = await db.query("SELECT * FROM exercises WHERE status <> 'finished' ORDER BY created_at DESC LIMIT 1");
  EX = r.rows[0] || null;
  if (EX && (!EX.state || EX.state.v !== 3)) { // phiên kiểu cũ không chạy được với bộ máy ghép đội mới
    await db.query("UPDATE exercises SET status='finished', ended_at=COALESCE(ended_at, NOW()) WHERE id=$1", [EX.id]);
    console.log('Đóng phiên kiểu cũ:', EX.title); EX = null;
  }
  if (EX) await refreshTotals();
}
const GROUPS = ['secret', 'chal', 'bonus', 'wrong', 'manual'];
async function totalsOf(exId, st) {
  const r = await db.query(`SELECT team, COALESCE(SUM(points),0)::int total, ${GROUPS.map(g => `COALESCE(SUM(CASE WHEN category='${g}' THEN points ELSE 0 END),0)::int "${g}"`).join(', ')}
    FROM scores WHERE exercise_id=$1 GROUP BY team`, [exId]);
  const totals = {}, breakdown = {};
  for (const t of T.teamsPub(st)) { totals[t.id] = 0; breakdown[t.id] = { match: 0, secret: 0, chal: 0, bonus: 0, wrong: 0, manual: 0 }; }
  for (const x of r.rows) { if (!(x.team in totals)) continue; totals[x.team] = x.total; const b = breakdown[x.team]; for (const g of GROUPS) b[g] = x[g]; b.match = x.total - GROUPS.reduce((a, g) => a + x[g], 0); }
  return { totals, breakdown };
}
async function refreshTotals() { if (!EX) return; Object.assign(EX, await totalsOf(EX.id, EX.state)); }
let saving = false;
async function persist() { if (!EX || saving) return; saving = true; try { await db.query('UPDATE exercises SET state=$2, status=$3 WHERE id=$1', [EX.id, EX.state, EX.status]); } finally { saving = false; } }
const remainingMs = () => EX ? Math.max(0, EX.duration_min * 60000 - EX.state.elapsed) : 0;
const exInfo = () => EX ? { id: EX.id, title: EX.title, status: EX.status, duration: EX.duration_min, remaining: remainingMs(), elapsed: EX.state.elapsed, totals: EX.totals, stage: T.stageInfo(EX.state), level: T.stageInfo(EX.state).level, mixed: !!EX.state.levels, timeUp: !!EX.state.timeUp, onEnd: EX.state.onEnd, teamCount: EX.state.teams.length } : null;
function ranking(totals, breakdown, st) {
  return T.teamsPub(st).map(t => ({ id: t.id, name: t.name, color: t.color, solo: t.solo, total: (totals || {})[t.id] || 0, breakdown: (breakdown || {})[t.id] || {}, members: t.members.length, who: t.members.map(m => m.name), roles: t.roles }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)).map((x, i, arr) => Object.assign(x, { rank: i > 0 && arr[i - 1].total === x.total ? arr[i - 1].rank : i + 1 }));
}
const board = () => EX ? ranking(EX.totals, EX.breakdown, EX.state) : [];

async function addScores(list) {
  if (!EX || !list.length) return;
  for (const x of list) await db.query('INSERT INTO scores(exercise_id, team, category, points, reason, user_id) VALUES($1,$2,$3,$4,$5,$6)', [EX.id, x.team, x.cat, x.pts, x.reason, x.uid || null]);
  await refreshTotals();
  io.emit('score', { totals: EX.totals, board: board(), gained: list.map(x => ({ team: x.team, pts: x.pts, reason: x.reason, cat: x.cat })) });
  io.to('admin').emit('score-log', list.map(x => ({ at: Date.now(), team: x.team, pts: x.pts, reason: x.reason, cat: x.cat })));
}
function emitNotices(list) {
  for (const n of list || []) { if (n.all) io.emit('notice', n); else if (n.team) io.to('team:' + n.team).to('admin').emit('notice', n); }
}

/* ---------- realtime ---------- */
io.use(async (socket, next) => {
  try { const u = await userById(readSession(cookieOf(socket.handshake.headers.cookie, 'hm_sid'))); if (!u) return next(new Error('unauthorized')); socket.user = u; next(); } catch (e) { next(new Error('unauthorized')); }
});
// Đội nằm trong trạng thái trận đấu (ghép ngẫu nhiên khi tạo trận)
const teamOf = u => u.role === 'admin' ? 'admin' : (EX && EX.state.member[u.id]) || null;
// Số thành viên khác nhau của một đội đang online (để quyết định có cần xác nhận 2 người không)
function onlineCount(team) { const ids = new Set(); for (const [, s] of io.of('/').sockets) if (s.user.role !== 'admin' && teamOf(s.user) === team) ids.add(s.user.id); return ids.size; }
io.on('connection', socket => {
  const u = socket.user, t = teamOf(u);
  socket.join('user:' + u.id);
  if (t === 'admin') socket.join('admin'); else if (t) socket.join('team:' + t);
  pushMembers();
  socket.on('disconnect', () => pushMembers());
  let last = 0;
  const gate = async () => {
    const now = Date.now(); if (now - last < 150) throw new Error('Gửi quá nhanh.'); last = now;
    const fresh = await userById(u.id); if (!fresh) throw new Error('Phiên đăng nhập không còn hiệu lực.');
    const ft = teamOf(fresh);
    if (fresh.role === 'admin' || !ft) throw new Error('Bạn chưa được ghép đội trong trận này.');
    if (ft !== t) throw new Error('Đội của bạn vừa thay đổi. Tải lại trang.');
    fresh.team = ft;
    if (!EX || EX.status !== 'running') throw new Error(EX && EX.status === 'paused' ? 'Ban tổ chức đang tạm dừng trận đấu.' : 'Trận đấu chưa bắt đầu.');
    return fresh;
  };
  socket.on('cmd', async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      const fresh = await gate(), cmd = String(payload && payload.command || '').slice(0, 120);
      const r = T.command(EX.state, { team: fresh.team, uid: fresh.id, name: fresh.display_name, online: onlineCount(fresh.team) }, cmd);
      const line = { at: Date.now(), user: fresh.display_name, username: fresh.username, cmd, ok: r.ok, msg: r.msg, clear: !!r.clear, team: fresh.team };
      await db.query('INSERT INTO events(exercise_id, user_id, team, kind, command, message, ok) VALUES($1,$2,$3,$4,$5,$6,$7)', [EX.id, fresh.id, fresh.team, r.proposed ? 'propose' : 'command', cmd, String(r.msg || '').slice(0, 2000), r.ok]);
      if (!r.clear) socket.to('team:' + fresh.team).emit('feed', line);
      io.to('admin').emit('feed', line);
      if (r.awards.length) await addScores(r.awards);
      emitNotices(r.notices); pushTick();
      reply({ ok: r.ok, msg: r.msg, clear: !!r.clear });
    } catch (e) { reply({ ok: false, msg: e.message }); }
  });
  socket.on('flag', async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      const fresh = await gate(), id = String(payload && payload.id || '').slice(0, 40), ans = String(payload && payload.answer || '').slice(0, 120);
      const ctx = { team: fresh.team, uid: fresh.id, name: fresh.display_name };
      const r = payload && payload.skip ? T.skip(EX.state, ctx, id) : T.submit(EX.state, ctx, id, ans);
      await db.query('INSERT INTO events(exercise_id, user_id, team, kind, command, message, ok) VALUES($1,$2,$3,$4,$5,$6,$7)', [EX.id, fresh.id, fresh.team, 'flag', (payload && payload.skip ? 'skip ' : 'flag ') + id + (ans ? ' = ' + ans : ''), r.msg, r.ok]);
      if (r.awards.length) await addScores(r.awards);
      if (r.solved) io.to('team:' + fresh.team).to('admin').emit('notice', { team: fresh.team, kind: 'good', text: `${fresh.display_name} giải đúng đề ${r.solved.tier === 'hard' ? 'KHÓ' : r.solved.tier === 'medium' ? 'VỪA' : 'DỄ'} "${r.solved.title}" (+${r.solved.pts})` });
      pushTick(); reply({ ok: r.ok, msg: r.msg });
    } catch (e) { reply({ ok: false, msg: e.message }); }
  });
});
// Gửi trạng thái cho từng kết nối (mỗi người thấy đề xuất/bài cá nhân của chính mình)
function pushTick() {
  if (!EX) return;
  const info = exInfo(), b = board(); let adm = null;
  for (const [, s] of io.of('/').sockets) {
    const tm = teamOf(s.user);
    if (tm === 'admin') { adm = adm || T.adminView(EX.state); s.emit('tick', { ex: info, admin: adm, board: b }); }
    else if (tm) s.emit('tick', { ex: info, view: T.view(EX.state, tm, s.user.id), board: b });
  }
}
let memT = null;
function pushMembers() { clearTimeout(memT); memT = setTimeout(async () => { try { io.to('admin').emit('members', await members()); } catch (e) {} }, 300); }
async function onlineIds() { const ids = new Set(); for (const [, s] of io.of('/').sockets) ids.add(s.user.id); return ids; }
async function members() {
  const on = await onlineIds();
  const r = await db.query("SELECT id, username, display_name, role, class_name, disabled, last_login FROM users WHERE role='player' AND source<>'deleted' ORDER BY display_name");
  return r.rows.map(x => ({ id: x.id, username: x.username, name: x.display_name, team: EX ? EX.state.member[x.id] || null : null, test: /^test[._-]/i.test(x.username), className: x.class_name, disabled: x.disabled, lastLogin: x.last_login, online: on.has(x.id) }));
}
// Danh sách người chơi để ghép đội: 'online' = đang mở trang, 'all' = mọi học viên chưa bị khóa
async function poolOf(mode, pick) {
  const on = await onlineIds();
  const r = await db.query("SELECT id, username, display_name FROM users WHERE role='player' AND NOT disabled ORDER BY id");
  const want = Array.isArray(pick) ? new Set(pick.map(String)) : null;
  return r.rows.filter(x => want ? (want.has(String(x.id)) || want.has(x.username)) : mode === 'all' || (mode === 'tests' ? /^test[._-]/i.test(x.username) : on.has(x.id))).map(x => ({ id: x.id, name: x.display_name, username: x.username }));
}
function kick(uid) { for (const [, s] of io.of('/').sockets) if (s.user.id === uid) { s.emit('reload'); s.disconnect(true); } }

/* ---------- vòng mô phỏng ---------- */
setInterval(async () => {
  if (!EX || EX.status !== 'running') return;
  try {
    const { awards, alerts, notices, stageChanged } = T.tick(EX.state);
    for (const a of alerts) io.to('team:' + a.team).to('admin').emit('alert', Object.assign({ at: Date.now() }, a));
    if (awards.length) await addScores(awards);
    emitNotices(notices);
    if (stageChanged) { await audit(null, 'stage', `${EX.id} → ${EX.state.stage + 1}`); io.emit('exercise', exInfo()); }
    if (remainingMs() <= 0) {
      if (EX.state.onEnd === 'pause' && !EX.state.timeUp) { // hết giờ: tạm dừng để Ban tổ chức đánh giá (có thể cộng giờ hoặc kết thúc)
        EX.state.timeUp = true; await control('pause', null);
        io.emit('notice', { all: true, kind: 'warn', text: 'HẾT GIỜ. Trận đấu tạm dừng để Ban tổ chức đánh giá.' }); return;
      }
      await control('finish', null); return;
    }
    pushTick(); await persist();
  } catch (e) { console.error('tick', e.message); }
}, 2000).unref();

async function control(action, u, body) {
  if (action === 'create') {
    if (EX) throw err(409, 'Đang có một phiên chưa kết thúc.');
    const labs = Array.isArray(body.labs) ? body.labs.filter(l => T.LABS[l]) : T.LAB_ORDER;
    if (!labs.length) throw err(400, 'Hãy chọn ít nhất một bài lab.');
    const level = T.LEVELS[body.level] ? body.level : 'mixed';
    const dur = Math.max(10, Math.min(480, Number(body.duration) || 180)), roundMin = Math.max(5, Math.min(dur, Number(body.roundMin) || 20));
    const players = await poolOf(['all', 'tests'].includes(body.pool) ? body.pool : 'online', body.players);
    let st; try { st = T.fresh({ players, tests: body.pool === 'tests' ? 'include' : ['include', 'exclude'].includes(body.tests) ? body.tests : 'auto', labs, level, duration: dur, roundMin, onEnd: body.onEnd === 'finish' ? 'finish' : 'pause' }); } catch (e) { throw err(400, e.message + ` (hiện có ${players.length} người${body.pool === 'online' || !body.pool ? ' online' : ''})`); }
    const title = String(body.title || '').trim().slice(0, 200) || `Đấu trường · ${st.teams.length} đội · ${st.labs.length} vòng × ${roundMin} phút`;
    const id = crypto.randomUUID();
    await db.query('INSERT INTO exercises(id, title, duration_min, scenario, state, created_by) VALUES($1,$2,$3,$4,$5,$6)', [id, title, dur, 'tournament', st, u ? u.id : null]);
    await loadExercise(); await audit(u, 'exercise-create', `${id} ${st.teams.length} đội`);
    io.emit('reload'); return; // mọi người tải lại để vào đúng phòng đội mới
  } else if (action === 'extend') {
    if (!EX) throw err(400, 'Chưa có phiên.');
    const add = Math.max(5, Math.min(120, Number(body && body.minutes) || 10));
    EX.duration_min += add; EX.state.timeUp = false;
    await db.query('UPDATE exercises SET duration_min=$2 WHERE id=$1', [EX.id, EX.duration_min]);
    io.emit('notice', { all: true, kind: 'warn', text: `Ban tổ chức cộng thêm ${add} phút.` });
  } else if (action === 'next') {
    if (!EX) throw err(400, 'Chưa có phiên.');
    const notices = []; if (!T.advance(EX.state, notices)) throw err(409, 'Đang ở vòng cuối.');
    emitNotices(notices); await persist();
  } else {
    if (!EX) throw err(400, 'Chưa có phiên.');
    const to = { start: ['waiting', 'running'], pause: ['running', 'paused'], resume: ['paused', 'running'], finish: [null, 'finished'] }[action];
    if (!to) throw err(400, 'Thao tác không hợp lệ.');
    if (to[0] && EX.status !== to[0]) throw err(409, 'Không thể thực hiện ở trạng thái hiện tại.');
    await db.query(`UPDATE exercises SET status=$2::varchar, state=$3, started_at=COALESCE(started_at, CASE WHEN $2::varchar='running' THEN NOW() END), ended_at=CASE WHEN $2::varchar='finished' THEN NOW() ELSE ended_at END WHERE id=$1`, [EX.id, to[1], EX.state]);
    EX.status = to[1];
    if (action === 'finish') { const info = exInfo(), fin = { ex: info, board: board(), schedule: T.schedule(EX.state) }; io.emit('exercise', info); io.emit('final', fin); EX = null; await audit(u, 'exercise-finish', info.id); return; }
  }
  await audit(u, 'exercise-' + action, EX.id);
  io.emit('exercise', exInfo()); pushTick();
}

/* ---------- API người chơi ---------- */
route('get', '/api/me', 'user', async (req, res) => res.json({ user: Object.assign(pub(req.user), { team: req.user.role === 'admin' ? null : teamOf(req.user) }), teams: EX ? T.teamsPub(EX.state) : [], ex: exInfo(),
  labs: req.user.role === 'admin' ? T.catalog : undefined, levels: req.user.role === 'admin' ? T.LEVELS : undefined }));
route('post', '/api/team', 'user', async () => { throw err(410, 'Đội được ghép ngẫu nhiên khi Ban tổ chức tạo trận.'); });
async function feedFor(team) {
  const ev = await db.query(`SELECT e.created_at, e.team, e.command, e.message, e.ok, u.display_name, u.username FROM events e LEFT JOIN users u ON u.id=e.user_id
    WHERE e.exercise_id=$1 AND e.kind <> 'flag' ${team ? 'AND e.team=$2 AND e.created_at >= to_timestamp($3::double precision / 1000)' : ''} ORDER BY e.id DESC LIMIT 80`, team ? [EX.id, team, EX.state.stageAt || 0] : [EX.id]);
  return ev.rows.reverse().map(x => ({ at: +x.created_at, team: x.team, user: x.display_name, username: x.username, cmd: x.command, ok: x.ok, msg: x.message }));
}
route('get', '/api/state', 'user', async (req, res) => {
  const u = req.user, t = teamOf(u);
  const out = { ex: exInfo(), teams: EX ? T.teamsPub(EX.state) : [], board: board(), schedule: EX ? T.schedule(EX.state) : null };
  if (!t || !EX) return res.json(out);
  if (t === 'admin') { out.admin = T.adminView(EX.state); out.feed = await feedFor(null); return res.json(out); }
  out.view = T.view(EX.state, t, u.id); out.meta = T.metaFor(EX.state, t); out.feed = await feedFor(t);
  const on = await onlineIds(), tm = EX.state.teams.find(x => x.id === t);
  out.mates = tm ? tm.members.map(x => ({ name: x.name, online: on.has(x.id), me: x.id === u.id })) : [];
  res.json(out);
});
// Bảng xếp hạng cuối: phiên đang mở, hoặc phiên vừa kết thúc gần nhất
route('get', '/api/final', 'user', async (req, res) => {
  const x = EX || (await db.query("SELECT * FROM exercises WHERE status='finished' AND scenario='tournament' ORDER BY ended_at DESC NULLS LAST LIMIT 1")).rows[0];
  if (!x) return res.json({ board: null });
  if (!x.state || !x.state.teams) return res.json({ board: null });
  const tb = EX ? EX : await totalsOf(x.id, x.state);
  const mvp = await db.query(`SELECT u.id, u.display_name, SUM(s.points)::int pts FROM scores s JOIN users u ON u.id=s.user_id WHERE s.exercise_id=$1 AND s.points>0 GROUP BY u.id ORDER BY pts DESC LIMIT 5`, [x.id]);
  res.json({ ex: { id: x.id, title: x.title, status: x.status, endedAt: x.ended_at }, teams: T.teamsPub(x.state), board: ranking(tb.totals, tb.breakdown, x.state), schedule: T.schedule(x.state), mvp: mvp.rows.map(m => ({ display_name: m.display_name, pts: m.pts, team: x.state.member[m.id] || null })) });
});

/* ---------- API quản trị ---------- */
route('get', '/api/admin/overview', 'admin', async (req, res) => {
  const out = { ex: exInfo(), teams: EX ? T.teamsPub(EX.state) : [], members: await members(), training: TRAINING_URL, labs: T.catalog, levels: T.LEVELS, board: board() };
  if (EX) {
    const sc = await db.query('SELECT team, category, points, reason, created_at FROM scores WHERE exercise_id=$1 ORDER BY id DESC LIMIT 100', [EX.id]);
    out.scoreLog = sc.rows.map(x => ({ team: x.team, cat: x.category, pts: x.points, reason: x.reason, at: +x.created_at }));
    out.schedule = T.schedule(EX.state);
  }
  res.json(out);
});
route('post', '/api/admin/exercise', 'admin', async (req, res) => { await control(String(req.body.action || ''), req.user, req.body); res.json({ ok: true, ex: exInfo() }); });
route('post', '/api/admin/score', 'admin', async (req, res) => {
  const { team, points, reason } = req.body || {}, p = Math.round(Number(points));
  if (!EX) throw err(400, 'Chưa có phiên.');
  if (!EX.state.teams.some(x => x.id === team) || !p || Math.abs(p) > 500) throw err(400, 'Điểm điều chỉnh không hợp lệ (−500 đến 500, khác 0).');
  const why = String(reason || '').trim().slice(0, 200); if (why.length < 3) throw err(400, 'Hãy ghi lý do điều chỉnh.');
  await addScores([{ team, pts: p, cat: 'manual', reason: 'Ban tổ chức: ' + why, uid: req.user.id }]); await audit(req.user, 'score-adjust', `${team} ${p} ${why}`, req);
  res.json({ ok: true, totals: EX.totals });
});
route('post', '/api/admin/user', 'admin', async (req, res) => {
  const { id, team, disabled } = req.body || {};
  const r = await db.query("SELECT id FROM users WHERE id=$1 AND role='player'", [Number(id)]); if (!r.rows.length) throw err(404, 'Không tìm thấy người chơi.');
  if (disabled !== undefined) { await db.query('UPDATE users SET disabled=$2 WHERE id=$1', [id, !!disabled]); await audit(req.user, disabled ? 'user-disable' : 'user-enable', String(id), req); }
  kick(Number(id)); pushMembers(); res.json({ ok: true });
});
// Xem trước cách ghép đội (không lưu): pool = online|all, tests = auto|include|exclude
route('post', '/api/admin/preview', 'admin', async (req, res) => {
  const b = req.body || {}, players = await poolOf(['all', 'tests'].includes(b.pool) ? b.pool : 'online'), p = T.planTeams(players, b.pool === 'tests' ? 'include' : ['include', 'exclude'].includes(b.tests) ? b.tests : 'auto');
  res.json({ total: players.length, used: p.used.length, tests: p.used.filter(x => /^test[._-]/i.test(x.username)).length, layout: p.layout, teams: p.teams.map(t => ({ name: t.name, solo: t.solo, members: t.members.map(m => m.name + (m.test ? ' (test)' : '')) })) });
});
// Đồng bộ danh sách học viên từ cyberEdu (máy chủ gọi máy chủ, xác thực bằng khóa dẫn xuất từ SSO_SECRET)
async function fetchRoster() {
  const key = crypto.createHmac('sha256', SSO_SECRET).update('challenge-roster').digest('base64url');
  const r = await fetch(TRAINING_INTERNAL_URL + '/api/challenge/roster', { headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(15000) }).catch(e => { throw err(502, 'Không kết nối được cyberEdu: ' + e.message); });
  if (!r.ok) throw err(502, 'cyberEdu từ chối đồng bộ (HTTP ' + r.status + ').');
  return r.json();
}
// Tài khoản đã bị xóa ở cyberEdu: giữ điểm của đội nhưng bỏ tên, lớp, IP. cyberEdu chỉ gửi mã băm của tên đăng nhập và thời điểm xóa.
// Đổi tên đăng nhập ở bước cuối cùng: nếu lỗi giữa chừng thì lần sau làm lại từ đầu.
const ANON = 'Ẩn danh';
async function forgetDeleted(list) {
  const gone = new Map((list || []).map(x => [x.h, Number(x.t) || 0])); if (!gone.size) return 0;
  const r = await db.query("SELECT id, username, display_name, created_at FROM users WHERE role='player' AND source='training'"); let n = 0;
  for (const u of r.rows) {
    const t = gone.get(crypto.createHmac('sha256', SSO_SECRET).update('gone:' + u.username).digest('base64url')); if (!t || +u.created_at > t) continue;
    const hide = st => { for (const tm of (st && st.teams) || []) for (const m of tm.members || []) if (m.id === u.id) m.name = ANON; return st; };
    if (EX) { hide(EX.state); await db.query('UPDATE exercises SET state=$2 WHERE id=$1', [EX.id, EX.state]); }
    const xs = await db.query("SELECT id, state FROM exercises WHERE status='finished' AND jsonb_exists(state->'member', $1)", [String(u.id)]);
    for (const x of xs.rows) await db.query('UPDATE exercises SET state=$2 WHERE id=$1', [x.id, hide(x.state)]);
    for (const [tb, col] of [['scores', 'reason'], ['events', 'message']]) await db.query(`UPDATE ${tb} SET ${col}=replace(replace(${col}, $2, $3), $4, $5) WHERE user_id=$1`, [u.id, '— ' + u.display_name, '— ' + ANON, '(' + u.display_name + ')', '(' + ANON + ')']);
    await db.query('UPDATE audit SET detail=NULL, ip=NULL WHERE user_id=$1', [u.id]);
    await db.query("UPDATE users SET username=$2, display_name=$3, class_name=NULL, last_login=NULL, disabled=TRUE, source='deleted' WHERE id=$1", [u.id, 'an danh ' + u.id, ANON]); // dấu cách: không trùng tên đăng nhập thật
    kick(u.id); n++;
  }
  if (n) { await audit(null, 'forget', n + ' tài khoản'); pushMembers(); }
  return n;
}
let forgetting = false;
async function checkDeleted() { if (forgetting) return; forgetting = true; try { await forgetDeleted((await fetchRoster()).deleted); } catch (e) { console.error('Ẩn danh tài khoản đã xóa:', e.message); } finally { forgetting = false; } }
setInterval(checkDeleted, 60e3).unref();
route('post', '/api/admin/sync', 'admin', async (req, res) => {
  const d = await fetchRoster(); await forgetDeleted(d.deleted); let added = 0, updated = 0;
  for (const s of d.students || []) {
    if (!/^[a-z0-9._-]{1,40}$/.test(s.username || '')) continue;
    const q = await db.query(`INSERT INTO users(username, display_name, role, class_name, source) VALUES($1,$2,'player',$3,'training')
      ON CONFLICT (username) DO UPDATE SET display_name=EXCLUDED.display_name, class_name=EXCLUDED.class_name, disabled=users.disabled WHERE users.role='player' RETURNING (xmax = 0) AS inserted`, [s.username, String(s.name || s.username).slice(0, 120), String(s.classes || '').slice(0, 200)]);
    if (q.rows[0]) q.rows[0].inserted ? added++ : updated++;
  }
  await audit(req.user, 'roster-sync', `+${added} ~${updated}`, req); pushMembers();
  res.json({ ok: true, added, updated, total: (d.students || []).length });
});
route('get', '/api/admin/exercises', 'admin', async (req, res) => {
  const r = await db.query(`SELECT x.id, x.title, x.status, x.scenario, x.duration_min, x.created_at, x.started_at, x.ended_at, x.state->>'level' AS level, x.state->'teams' AS teams,
    (SELECT json_object_agg(team, s) FROM (SELECT team, SUM(points)::int s FROM scores WHERE exercise_id=x.id GROUP BY team) q) AS totals,
    (SELECT COUNT(*) FROM events e WHERE e.exercise_id=x.id)::int events FROM exercises x ORDER BY x.created_at DESC LIMIT 50`);
  res.json({ exercises: r.rows });
});
route('get', '/api/admin/report.csv', 'admin', async (req, res) => {
  const id = String(req.query.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) throw err(400, 'Mã phiên không hợp lệ.');
  const x = (await db.query('SELECT * FROM exercises WHERE id=$1', [id])).rows[0]; if (!x) throw err(404, 'Không tìm thấy phiên.');
  if (!x.state || !x.state.teams) throw err(400, 'Phiên kiểu cũ không có báo cáo theo đội.');
  const tb = await totalsOf(id, x.state), rk = ranking(tb.totals, tb.breakdown, x.state), tn = Object.fromEntries(x.state.teams.map(t => [t.id, t.name]));
  const sc = await db.query('SELECT s.created_at, s.team, s.category, s.points, s.reason, u.username FROM scores s LEFT JOIN users u ON u.id=s.user_id WHERE exercise_id=$1 ORDER BY s.id', [id]);
  const ev = await db.query('SELECT e.created_at, e.team, e.kind, u.username, u.display_name, e.command, e.ok FROM events e LEFT JOIN users u ON u.id=e.user_id WHERE exercise_id=$1 ORDER BY e.id', [id]);
  const per = await db.query(`SELECT u.id, u.username, u.display_name, u.class_name, COUNT(e.*)::int cmds, SUM(CASE WHEN e.ok THEN 1 ELSE 0 END)::int ok,
    COALESCE((SELECT SUM(points) FROM scores s WHERE s.exercise_id=$1 AND s.user_id=u.id),0)::int pts,
    (SELECT COUNT(*) FROM scores s WHERE s.exercise_id=$1 AND s.user_id=u.id AND s.category='chal')::int chal
    FROM events e JOIN users u ON u.id=e.user_id WHERE e.exercise_id=$1 GROUP BY u.id ORDER BY pts DESC`, [id]);
  const cell = v => { const s = v == null ? '' : String(v instanceof Date ? v.toISOString() : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = [['Phiên', x.title], ['Trạng thái', x.status], ['Mức độ', (x.state && x.state.level) || ''], ['Bắt đầu', x.started_at], ['Kết thúc', x.ended_at], [],
    ['BẢNG XẾP HẠNG'], ['Hạng', 'Đội', 'Thành viên', 'Tổng điểm', 'Trận đấu', 'Lệnh ẩn', 'Bài cá nhân', 'Thưởng/First Blood', 'Phạt chọn sai', 'BTC điều chỉnh'],
    ...rk.map(r => [r.rank, r.name, r.who.join(' + '), r.total, r.breakdown.match, r.breakdown.secret, r.breakdown.chal, r.breakdown.bonus, r.breakdown.wrong, r.breakdown.manual]), [],
    ['ĐÓNG GÓP CÁ NHÂN'], ['Tên đăng nhập', 'Họ tên', 'Lớp', 'Đội', 'Số lệnh/lượt nộp', 'Hợp lệ', 'Điểm mang lại', 'Bài cá nhân đã giải'], ...per.rows.map(r => [r.username, r.display_name, r.class_name, tn[x.state.member[r.id]] || '', r.cmds, r.ok, r.pts, r.chal]), [],
    ['NHẬT KÝ ĐIỂM'], ['Thời điểm', 'Đội', 'Hạng mục', 'Điểm', 'Lý do', 'Người thực hiện'], ...sc.rows.map(r => [r.created_at, tn[r.team] || r.team, r.category, r.points, r.reason, r.username]), [],
    ['NHẬT KÝ LỆNH'], ['Thời điểm', 'Đội', 'Loại', 'Tên đăng nhập', 'Họ tên', 'Lệnh', 'Hợp lệ'], ...ev.rows.map(r => [r.created_at, tn[r.team] || r.team, r.kind, r.username, r.display_name, r.command, r.ok ? 'x' : ''])];
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="cyber-range-${id.slice(0, 8)}.csv"`, 'Cache-Control': 'no-store' });
  res.send('﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n'));
});
route('get', '/api/admin/audit', 'admin', async (req, res) => {
  const r = await db.query('SELECT a.created_at, a.action, a.detail, a.ip, u.username FROM audit a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 200');
  res.json({ audit: r.rows });
});

app.use(express.static(path.join(__dirname, '..', 'public'), { etag: true, maxAge: 0, setHeaders: r => r.set('Cache-Control', 'no-cache') }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Không có API này.' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));

(async () => {
  await db.init();
  // Nâng cấp CSDL từ phiên bản 2 đội (attack/defense) lên 4 đội
  await db.query("ALTER TABLE exercises ADD COLUMN IF NOT EXISTS scenario VARCHAR(40) NOT NULL DEFAULT 'dos'");
  await db.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_team_check');
  await db.query('ALTER TABLE scores DROP CONSTRAINT IF EXISTS scores_team_check');
  await db.query('ALTER TABLE users ALTER COLUMN team TYPE VARCHAR(20)');
  await db.query('ALTER TABLE scores ALTER COLUMN team TYPE VARCHAR(20)');
  await db.query('ALTER TABLE events ALTER COLUMN team TYPE VARCHAR(20)');
  await loadSettings(); await loadExercise();
  if (EX && EX.status === 'running') console.log('Khôi phục phiên đang chạy:', EX.title);
  server.listen(PORT, () => { console.log('Đấu trường chạy ở cổng ' + PORT); checkDeleted(); });
})().catch(e => { console.error(e); process.exit(1); });
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, async () => { try { await persist(); } catch (e) {} process.exit(0); });
