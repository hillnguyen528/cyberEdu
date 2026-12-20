// Chạy máy chủ thật trên thư mục tạm rồi đi qua các luồng chính của giảng viên và học viên.
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), net = require('net'), crypto = require('crypto');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), SECRET = crypto.randomBytes(32).toString('hex');
const DEF = require('../content/proactive-defense/questions.js'), HACK = require('../content/ethical-hacking/questions.js'), HCTF = require('../content/ethical-hacking/ctf.js');
let proc, base, dir;
const freePort = () => new Promise((ok, bad) => { const s = net.createServer(); s.on('error', bad); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
function client() {
  let cookie = '';
  return Object.assign(async (p, body, expect = 200) => {
    const r = await fetch(base + '/api/' + p, { method: body ? 'POST' : 'GET', headers: Object.assign({ cookie }, body ? { 'content-type': 'application/json' } : {}), body: body && JSON.stringify(body) });
    const c = r.headers.get('set-cookie'); if (c) cookie = c.split(';')[0];
    const d = await r.json(); assert.equal(r.status, expect, p + ': ' + JSON.stringify(d).slice(0, 200)); return d;
  }, { cookie: () => cookie });
}
const admin = client(), def = client(), hack = client();

test.before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cyberedu-'));
  const port = await freePort(); base = 'http://127.0.0.1:' + port;
  proc = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { PATH: process.env.PATH, PORT: String(port), DB_FILE: path.join(dir, 'db.json'), ADMIN_PASSWORD: 'test-admin-pass', CHALLENGE_SSO_SECRET: SECRET } });
  await new Promise((ok, bad) => { let log = ''; const on = d => { log += d; if (log.includes('đang chạy')) ok(); }; proc.stdout.on('data', on); proc.stderr.on('data', on); proc.on('exit', c => bad(new Error('Máy chủ dừng (' + c + '): ' + log))); });
});
test.after(() => { if (proc) { proc.removeAllListeners('exit'); proc.kill(); } if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

test('có đúng hai khóa học và không có dữ liệu sẵn', async () => {
  const { user } = await admin('login', { username: 'admin', password: 'test-admin-pass' });
  assert.deepEqual(user.courses.map(c => [c.id, c.name]), [['ethical-hacking', 'Ethical Hacking'], ['proactive-defense', 'Proactive Defense']]);
  const { courses } = await admin('admin/courses');
  assert.deepEqual(courses.map(c => [c.students, c.classes, c.docs, c.videos.length]), [[0, 0, 0, 0], [0, 0, 0, 0]]);
  for (const c of courses) assert.ok(c.feats.qz && c.feats.fc && c.feats.rm && c.feats.ctf, c.id);
});

test('học viên đăng ký bằng mã lớp và chỉ thấy khóa của mình', async () => {
  for (const [courseId, code, who, username] of [['proactive-defense', 'DEFENSE-01', def, 'blue'], ['ethical-hacking', 'HACKING-01', hack, 'red']]) {
    await admin('admin/class', { action: 'create', name: 'Lớp ' + username, code, courseId });
    const { user } = await who('register', { code, username, name: 'Người học ' + username, password: 'student-pass' });
    assert.deepEqual(user.courses.map(c => c.id), [courseId]);
  }
  await hack('overview', undefined, 403);
  await def('qz/stats?course=ethical-hacking', undefined, 404);
  await def('admin/summary', undefined, 403);
});

test('thi thử cả hai khóa', async () => {
  const a = await def('exam/start', { mode: 'exam', n: 100 }); assert.equal(a.items.length, 100);
  assert.equal((await def('exam/submit', { id: a.id, picks: [] })).review.length, 100);
  const b = await hack('qz/start', { course: 'ethical-hacking', mode: 'exam', n: 125 }); assert.equal(b.items.length, 125);
  assert.equal((await hack('qz/submit', { id: b.id, picks: [] })).review.length, 125);
});

test('flashcard và lộ trình', async () => {
  assert.equal((await def('flash/state')).totals.k, 300);
  assert.equal((await hack('flash/state?course=ethical-hacking')).totals.k, 250);
  assert.deepEqual((await hack('roadmap', { course: 'ethical-hacking', m: 21, on: true })).learned, [21]);
  assert.deepEqual((await def('learned', { m: 20, on: true })).learned, [20]);
});

test('CTF: chuỗi đã mã hóa giải ra đúng flag', async () => {
  const { items } = await def('ctf'); assert.equal(items.length, 15);
  const puz = id => items.find(x => x.id === id).puz;
  const app = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const rot13 = s => s.replace(/[a-z]/gi, c => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26));
  const b64 = s => Buffer.from(s, 'base64').toString();
  const flags = { c1: b64(puz('c1')), c10: Buffer.from(puz('c10'), 'hex').toString(), c14: JSON.parse(b64(puz('c14').split('.')[1])).note,
    c6: rot13(/note\.txt'\]: '[^']*?(\w+\{\w+\})/.exec(app)[1]), c13: b64(/# build: ([\w+/=]+)/.exec(app)[1]) };
  for (const [id, flag] of Object.entries(flags)) { assert.match(flag, /^EDU\{\w+\}$/); assert.equal((await def('ctf', { id, flag })).ok, true, id + ' ' + flag); }
  assert.equal((await def('ctf', { id: 'c2', flag: 'EDU{sai}' })).ok, false);
  for (const c of HCTF) { assert.match(c.f, /^edu\{.+\}$/, c.id); assert.equal((await hack('ctf', { course: 'ethical-hacking', id: c.id, flag: c.f })).ok, true, c.id); }
});

test('tình huống firewall và Đấu trường SSO', async () => {
  const rules = [['ALLOW', 'any', '443'], ['ALLOW', 'internet', '80'], ['ALLOW', 'admin', '22'], ['ALLOW', 'lan', '3306'], ['DENY', 'any', 'any']].map(([act, src, port]) => ({ act, src, port }));
  assert.equal((await def('scn', { id: 'fw', answer: { rules } })).flag, 'EDU{default_deny}');
  const t = new URL((await def('challenge-link')).url).searchParams.get('t'), [p, s] = t.split('.');
  assert.equal(s, crypto.createHmac('sha256', SECRET).update(p).digest('base64url'));
  await admin('challenge/roster', undefined, 401);
});

test('phần Mở rộng chung cho hai khóa, không mở cho khóa khác', async () => {
  for (const who of [def, hack]) { assert.ok((await who('me')).user.challenge); assert.ok((await who('challenge-link')).url.includes('/sso?t=')); assert.ok((await who('prompt')).levels.length); }
  const { course } = await admin('admin/course', { action: 'create', name: 'Khóa riêng' }), other = client();
  await admin('admin/class', { action: 'create', name: 'Lớp khác', code: 'OTHER-01', courseId: course.id });
  assert.equal((await other('register', { code: 'OTHER-01', username: 'other', name: 'Người học khác', password: 'student-pass' })).user.challenge, false);
  await other('challenge-link', undefined, 403); await other('lab', undefined, 403); await other('lab', { task: 'l4a' }, 403);
  for (const [who, id] of [[def, 'proactive-defense'], [hack, 'ethical-hacking']]) {
    assert.deepEqual(await who('lab'), { lab: [], total: 24 });
    assert.deepEqual((await who('lab', { task: 'l4a' })).lab, ['l4a']);
    assert.deepEqual((await who('lab', { task: 'l4a' })).lab, ['l4a']);
    const me = (await who('board?course=' + id)).rows.find(x => x.me); assert.equal(me.lab, 50); assert.ok(me.total >= 50 && me.total === (me.exam || 0) + me.lab + (me.scn || 0) + me.ctf + me.video, id);
    assert.equal((await who('course-info?id=' + id)).prog.lab, 1);
  }
  await hack('scn', { id: 'fw', answer: {} }, 403);
  const key = 'Bearer ' + crypto.createHmac('sha256', SECRET).update('challenge-roster').digest('base64url');
  const r = await (await fetch(base + '/api/challenge/roster', { headers: { authorization: key } })).json();
  assert.deepEqual(r.students.map(x => x.username).sort(), ['blue', 'red']);
});

test('ngân hàng câu hỏi đúng định dạng', () => {
  for (const [B, n] of [[DEF, 410], [HACK, 500]]) {
    assert.equal(B.QUESTIONS.length, n);
    B.QUESTIONS.forEach((q, i) => assert.ok(q.m >= 1 && q.m <= B.MODULES.length && q.o.length === 4 && q.a >= 0 && q.a < 4 && q.q, 'câu ' + i));
  }
});

test('CTF gắn với lab có ở cả hai khóa, tiến độ chung', async () => {
  const H = 'ethical-hacking', labs = (await hack('ctf?course=' + H)).items.filter(x => x.cat === 'lab');
  assert.deepEqual(labs.map(x => x.id), ['c4', 'c5', 'c6', 'c9', 'c11', 'c12', 'c13']);
  for (const c of labs) assert.ok(!('f' in c) && c.lv && c.pts, c.id);
  await hack('ctf', { course: H, id: 'c8', flag: 'EDU{default_deny}' }, 400);
  const both = client();
  await both('register', { code: 'DEFENSE-01', username: 'both', name: 'Học hai khóa', password: 'student-pass' }); await both('join', { code: 'HACKING-01' });
  assert.equal((await both('ctf', { course: H, id: 'c5', flag: 'EDU{sai}' })).ok, false);
  assert.equal((await both('ctf', { course: H, id: 'c5', flag: 'EDU{203.0.113.77}' })).ok, true);
  assert.equal((await both('ctf', { id: 'c6', flag: 'EDU{least_privilege}' })).ok, true);
  for (const p of ['ctf', 'ctf?course=' + H]) assert.deepEqual((await both(p)).items.filter(x => x.solved).map(x => x.id), ['c5', 'c6'], p);
  for (const id of [H, 'proactive-defense']) assert.equal((await both('board?course=' + id)).rows.find(x => x.me).ctf, 300, id);
});

test('xóa tài khoản: xóa hết dữ liệu cá nhân, thảo luận thành Ẩn danh và vẫn chỉ lớp cũ xem được', async () => {
  const H = 'ethical-hacking', join = async (code, username, name) => { const c = client(); await c('register', { code, username, name, password: 'student-pass' }); return c; };
  for (const code of ['XOA-LOP-1', 'XOA-LOP-2']) await admin('admin/class', { action: 'create', name: code, code, courseId: H });
  const gone = await join('XOA-LOP-1', 'tran.thi.xoa', 'Trần Thị Xóa'), mate = await join('XOA-LOP-1', 'tran.thi.xoa2', 'Bạn Cùng Lớp'), other = await join('XOA-LOP-2', 'lop.khac', 'Lớp Khác');
  const classId = (await admin('admin/classes')).classes.find(c => c.name === 'XOA-LOP-1').id, id = (await admin('admin/summary?course=' + H)).students.find(r => r.username === 'tran.thi.xoa').id;

  await gone('ctf', { course: H, id: 'c9', flag: 'EDU{4444}' }); await gone('prompt', { level: 1, prompt: 'hai từ màu và đội' });
  const { id: mine } = await gone('thread', { course: H, title: 'Chủ đề của người sẽ xóa', body: 'Nội dung câu hỏi cần giữ lại cho lớp.' });
  const { id: theirs } = await mate('thread', { course: H, title: 'Chủ đề của bạn cùng lớp', body: 'Nhờ @tran.thi.xoa xem giúp, và @tran.thi.xoa2 nữa.' });
  await gone('thread/post', { id: theirs, text: 'Trả lời của người sẽ xóa' }); await gone('thread/like', { id: theirs });
  const { assign } = await admin('admin/assign', { action: 'create', course: H, classId, title: 'Bài tập thử', desc: 'Nộp báo cáo', max: 10, due: Date.now() + 864e5 }), aid = (assign || (await admin('assigns?course=' + H)).items[0]).id;
  await gone('assign-submit', { id: aid, text: 'Bài làm riêng tư' });
  const file = path.join(dir, 'subs'), up = await fetch(base + '/api/assign-file?id=' + aid + '&name=bao-cao.txt', { method: 'POST', headers: { cookie: gone.cookie(), 'content-type': 'application/octet-stream' }, body: 'riêng tư' });
  assert.equal(up.status, 200, await up.text()); assert.equal(fs.readdirSync(file).length, 1);

  await admin('admin/user', { action: 'delete', id });
  await gone('courses', undefined, 401); assert.equal(fs.readdirSync(file).length, 0, 'tệp bài nộp phải bị xóa');
  const t1 = (await mate('thread?id=' + mine)).thread, t2 = await mate('thread?id=' + theirs);
  assert.deepEqual([t1.name, t1.body], ['Ẩn danh', 'Nội dung câu hỏi cần giữ lại cho lớp.']);
  assert.deepEqual(t2.posts.map(p => [p.name, p.username, p.text]), [['Ẩn danh', '', 'Trả lời của người sẽ xóa']]);
  assert.equal(t2.thread.body, 'Nhờ Ẩn danh xem giúp, và @tran.thi.xoa2 nữa.'); assert.equal(t2.thread.likes, 0);
  await other('thread?id=' + mine, undefined, 404); // lớp khác không được thấy, kể cả khi tác giả đã ẩn danh
  assert.equal((await admin('thread?id=' + mine)).thread.name, 'Ẩn danh');

  const key = crypto.createHmac('sha256', SECRET).update('challenge-roster').digest('base64url'), roster = await (await fetch(base + '/api/challenge/roster', { headers: { authorization: 'Bearer ' + key } })).json();
  assert.deepEqual(roster.deleted.map(x => x.h), [crypto.createHmac('sha256', SECRET).update('gone:tran.thi.xoa').digest('base64url')]);
  for (let i = 0, raw; ; i++) { // máy chủ ghi db.json sau tối đa 300 ms
    raw = fs.readFileSync(path.join(dir, 'db.json'), 'utf8'); const left = [id, 'Trần Thị Xóa', 'Bài làm riêng tư', 'bao-cao.txt', 'hai từ màu và đội'].filter(s => raw.includes(s)).concat(/tran\.thi\.xoa(?!2)/.test(raw) ? ['tên đăng nhập'] : []);
    if (!left.length) break; assert.ok(i < 40, 'db.json còn: ' + left.join(', ')); await new Promise(r => setTimeout(r, 50));
  }
});
