// Bộ máy giải đấu: học viên được ghép NGẪU NHIÊN thành đội 2 người (dư thì có solo 1-1 hoặc một đội 3).
// Trận đấu chia thành các VÒNG nối tiếp tới hết giờ; mỗi vòng bốc ngẫu nhiên bài lab + mức độ,
// ghép cặp tấn công ⚔ phòng thủ (ưu tiên đối thủ chưa gặp, cân bằng số lần tấn công/phòng thủ).
// - Lệnh điều tra (chỉ đọc) chạy ngay. Lệnh hành động cần 2 thành viên khác nhau cùng gõ trong 60 giây (nếu đội có ≥2 người online).
// - Chọn sai (kết luận sai, biện pháp không khớp, đánh vào chỗ đã che…) bị trừ điểm và cả đội bị khóa lệnh hành động một thời gian.
// - Lệnh ẩn: không có trong help, có gợi ý nhẹ; tìm ra lần đầu được cộng điểm.
// - Báo cáo sự cố phải kèm bằng chứng lấy từ log (IP, tên miền, tài khoản…); sai bị phạt. Phạt tăng dần theo số lần sai trong vòng.
// - Hoàn thành nhiệm vụ vòng: thưởng điểm (+ First Blood cho đội nhanh nhất) và mở luồng bài cá nhân NGẪU NHIÊN của bài lab đó:
//   giải xong đề nào, đề mới thay vào ngay — đội giải nhanh được nhồi đề liên tục.
// Trạng thái là JSON thuần để lưu vào PostgreSQL.
'use strict';
const C = require('./scenarios/common');
const { SECRETS } = require('./secrets');
const CH = require('./challenges');
const LABS = { dos: require('./scenarios/dos'), bruteforce: require('./scenarios/bruteforce'), phishing: require('./scenarios/phishing'), ransomware: require('./scenarios/ransomware') };
const LAB_ORDER = ['dos', 'bruteforce', 'phishing', 'ransomware'];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const isTest = p => /^test[._-]/i.test(p.username || '');
// Bố cục đội theo số người N: ưu tiên toàn đội 2 người; dư 2 → 2 người solo (đấu 1-1 với nhau); lẻ → thêm một đội 3.
function layout(n) {
  if (n < 2) return null;
  if (n === 3) return { duo: 1, solo: 1, trio: 0 }; // 3 người: một đội 2 đấu một người
  const r = n % 4;
  if (r === 0) return { duo: n / 2, solo: 0, trio: 0 };
  if (r === 2) return { duo: (n - 2) / 2, solo: 2, trio: 0 };
  if (r === 1) return { duo: (n - 3) / 2, solo: 0, trio: 1 };
  return { duo: (n - 5) / 2, solo: 2, trio: 1 };
}
const cost = l => l ? l.solo + l.trio * 2 : 99;
// players: [{ id, name, username }]. tests: 'auto' (chỉ trộn tài khoản test khi giúp ghép đều hơn) | 'include' | 'exclude'
function planTeams(players, tests) {
  const real = players.filter(p => !isTest(p)), tst = players.filter(isTest);
  let pool = real;
  if (tests === 'include') pool = real.concat(tst);
  else if (tests !== 'exclude') {
    let best = real, bc = cost(layout(real.length));
    for (let k = 1; k <= tst.length; k++) { const c = cost(layout(real.length + k)); if (c < bc) { bc = c; best = real.concat(tst.slice(0, k)); } }
    pool = best;
  }
  const L = layout(pool.length); if (!L) return { teams: [], used: pool, layout: null };
  // Tài khoản test không đứng chung với nhau và không đứng solo
  const r2 = shuffle(pool.filter(p => !isTest(p))), t2 = shuffle(pool.filter(isTest)), groups = [];
  const take = () => r2.length ? r2.shift() : t2.shift();
  for (let i = 0; i < L.solo; i++) groups.push([take()]);
  for (let i = 0; i < L.trio; i++) groups.push([take(), take(), t2.length ? t2.shift() : take()]);
  for (let i = 0; i < L.duo; i++) groups.push([take(), t2.length ? t2.shift() : take()]);
  const g = shuffle(groups.map(x => x.filter(Boolean)).filter(x => x.length)), n = g.length;
  const teams = g.map((m, i) => ({ id: 't' + String(i + 1).padStart(2, '0'), name: (m.length === 1 ? 'SOLO ' : 'ĐỘI ') + String(i + 1).padStart(2, '0'),
    color: `hsl(${Math.round(i * 360 / n)} 52% 62%)`, solo: m.length === 1, members: m.map(p => ({ id: p.id, name: p.name, test: isTest(p) })) }));
  return { teams, used: pool, layout: L };
}
const LEVELS = { easy: { name: 'DỄ', lock: 20 }, medium: { name: 'VỪA', lock: 45 }, hard: { name: 'KHÓ', lock: 90 } };
const QUORUM_MS = 60000, WRONG_PTS = -5, DONE_PTS = 30, FIRST_BLOOD = 15;
const CHAL_WRONG = -2, CHAL_SKIP = -5;
const ROLE_VI = { attack: 'TẤN CÔNG', defense: 'PHÒNG THỦ' };
const tname = (st, id) => { const t = st.teams.find(x => x.id === id); return t ? t.name : id; };

// opts: { players, tests, labs, level ('mixed'|easy|medium|hard), duration (phút), roundMin (phút/vòng), onEnd ('pause'|'finish') }
function fresh(opts) {
  opts = opts || {};
  const allow = (Array.isArray(opts.labs) ? opts.labs : LAB_ORDER).filter(l => LABS[l]);
  if (!allow.length) allow.push(...LAB_ORDER);
  const dur = Math.max(5, Number(opts.duration) || 180), roundMin = Math.max(5, Math.min(dur, Number(opts.roundMin) || 20));
  const rounds = Math.max(1, Math.floor(dur / roundMin));
  // Trình tự bài lab: xáo trộn từng lượt, không lặp 2 vòng liền nhau
  const labs = []; while (labs.length < rounds) { const b = shuffle(allow); if (b.length > 1 && b[0] === labs[labs.length - 1]) b.push(b.shift()); labs.push(...b); } labs.length = rounds;
  const level = LEVELS[opts.level] ? opts.level : 'mixed';
  let levels = null;
  if (level === 'mixed') { levels = []; while (levels.length < rounds) levels.push(...shuffle(['easy', 'medium', 'hard'])); levels.length = rounds; }
  const plan = planTeams(opts.players || [], opts.tests);
  if (plan.teams.length < 2) throw new Error('Cần ít nhất 2 người chơi để ghép trận.');
  const st = { v: 3, level, levels, labs, onEnd: opts.onEnd === 'finish' ? 'finish' : 'pause', stage: 0, stageStart: 0, stageMs: roundMin * 60000,
    teams: plan.teams, member: {}, met: {}, roles: {}, history: [], bye: null, timeUp: false,
    elapsed: 0, warned: false, matches: [], locks: {}, wrongs: {}, pending: {}, unlocked: {}, done: {}, firstBlood: {}, found: {}, chal: {}, seq: 0 };
  for (const t of st.teams) { for (const m of t.members) st.member[m.id] = t.id; st.unlocked[t.id] = []; st.chal[t.id] = { open: [], solved: { easy: 0, medium: 0, hard: 0 }, skipped: 0 }; st.roles[t.id] = { attack: 0, defense: 0 }; }
  st.matches = makeMatches(st, 0);
  return st;
}
// Ghép cặp ngẫu nhiên: solo đấu solo; tránh gặp lại đối thủ cũ; đội lẻ ra được nghỉ (bye)
function pairUp(st) {
  const key = (a, b) => [a, b].sort().join('|');
  const solos = shuffle(st.teams.filter(t => t.solo).map(t => t.id)), rest = st.teams.filter(t => !t.solo).map(t => t.id);
  if (solos.length % 2) rest.push(solos.pop());
  // đội vừa nghỉ vòng trước không nghỉ tiếp
  let best = null, bc = Infinity;
  for (let k = 0; k < 80; k++) {
    // ghép tham lam: lần lượt mỗi đội chọn đối thủ ít gặp nhất, rồi tới đối thủ giúp cân bằng vai tấn công/phòng thủ
    const pool = shuffle(rest), pairs = []; let bye = null;
    if (pool.length % 2) { const cands = pool.filter(x => x !== st.bye); bye = cands.length ? cands[Math.floor(Math.random() * cands.length)] : pool[0]; pool.splice(pool.indexOf(bye), 1); }
    while (pool.length) {
      const x = pool.shift(); let bi = 0, bm = Infinity;
      pool.forEach((y, j) => { const d = r => st.roles[r].attack - st.roles[r].defense, m = (st.met[key(x, y)] || 0) * 3 + Math.abs(d(x) + d(y)) * 0.6 + Math.random() * 0.5; if (m < bm) { bm = m; bi = j; } });
      pairs.push([x, pool.splice(bi, 1)[0]]);
    }
    const c = pairs.reduce((x, [p, q]) => x + (st.met[key(p, q)] || 0) * 10, 0) + (bye && bye === st.bye ? 100 : 0);
    if (c < bc) { bc = c; best = { pairs, bye }; if (!c) break; }
  }
  const sp = []; for (let i = 0; i + 1 < solos.length; i += 2) sp.push([solos[i], solos[i + 1]]);
  return { pairs: sp.concat(best ? best.pairs : []), bye: best ? best.bye : null };
}
function makeMatches(st, i) {
  const lab = st.labs[i], { pairs, bye } = pairUp(st);
  st.bye = bye;
  const ms = pairs.map(([x, y], k) => {
    const dx = st.roles[x].attack - st.roles[x].defense, dy = st.roles[y].attack - st.roles[y].defense;
    const xAtk = dx < dy || (dx === dy && Math.random() < 0.5), atk = xAtk ? x : y, def = xAtk ? y : x;
    st.roles[atk].attack++; st.roles[def].defense++;
    const kk = [x, y].sort().join('|'); st.met[kk] = (st.met[kk] || 0) + 1;
    return { id: k, lab, atk, def, s: LABS[lab].fresh({ level: lvOf(st, i) }) };
  });
  st.history[i] = { n: i + 1, lab, level: lvOf(st, i), matches: ms.map(m => ({ atk: m.atk, def: m.def })), bye };
  return ms;
}
const lvOf = (st, i) => st.levels ? st.levels[i] : st.level;
const curLv = st => lvOf(st, st.stage);
const matchOf = (st, team) => st.matches.find(m => m.atk === team || m.def === team) || null;
const roleIn = (m, team) => m.atk === team ? 'attack' : 'defense';
const teamOfRole = (m, role) => role === 'attack' ? m.atk : m.def;
const stageLeft = st => Math.max(0, st.stageStart + st.stageMs - st.elapsed);
const lockLeft = (st, team) => Math.max(0, (st.locks[team] || 0) - st.elapsed);
const stageInfo = st => ({ n: st.stage + 1, of: st.labs.length, bye: st.bye, lab: st.labs[st.stage], title: LABS[st.labs[st.stage]].title, left: st.stage < st.labs.length - 1 ? stageLeft(st) : null, ms: st.stageMs, level: curLv(st), levelName: LEVELS[curLv(st)].name, mixed: !!st.levels });

// Gắn đội vào điểm của bài lab (bài trả về theo vai attack/defense)
const mapAwards = (m, list, uid) => (list || []).map(a => ({ team: teamOfRole(m, a.team), pts: a.pts, cat: a.cat, reason: `[${LABS[m.lab].title.split(' (')[0]}] ${a.reason}`, uid: uid || null }));

// Phạt tăng dần: lần sai thứ n trong vòng bị trừ 5·n điểm (tối đa 20) và khóa lâu hơn 50% mỗi lần (tối đa ×3)
function applyWrong(st, m, role, why, awards, notices, scenarioPenalized) {
  const team = teamOfRole(m, role), wk = st.stage + ':' + team, n = (st.wrongs[wk] = (st.wrongs[wk] || 0) + 1);
  const sec = Math.round(LEVELS[curLv(st)].lock * Math.min(3, 1 + 0.5 * (n - 1))), pts = Math.max(-20, WRONG_PTS * n);
  st.locks[team] = st.elapsed + sec * 1000;
  const extra = scenarioPenalized ? pts - WRONG_PTS : pts; // bài lab đã tự trừ 5 thì chỉ trừ thêm phần tăng dần
  if (extra < 0) awards.push({ team, pts: extra, cat: 'wrong', reason: `Chọn sai lần ${n}${why ? ': ' + why : ''}` });
  notices.push({ team, kind: 'bad', text: `[PHẠT] Chọn sai lần ${n}${why ? ' (' + why + ')' : ''}: ${pts} điểm, đội bị khóa lệnh hành động ${sec} giây.` });
  return sec;
}
// Kiểm tra hoàn thành nhiệm vụ vòng của cả hai đội trong trận
function checkDone(st, m, awards, notices) {
  const L = LABS[m.lab];
  for (const role of ['attack', 'defense']) {
    const team = teamOfRole(m, role), key = st.stage + ':' + team;
    if (st.done[key] || !L.done(m.s, role)) continue;
    st.done[key] = st.elapsed;
    awards.push({ team, pts: DONE_PTS, cat: 'bonus', reason: `Hoàn thành nhiệm vụ ${ROLE_VI[role].toLowerCase()} vòng ${st.stage + 1}` });
    const fb = st.stage + ':' + role;
    if (!st.firstBlood[fb]) { st.firstBlood[fb] = team; awards.push({ team, pts: FIRST_BLOOD, cat: 'bonus', reason: `FIRST BLOOD — đội ${ROLE_VI[role].toLowerCase()} hoàn thành sớm nhất vòng ${st.stage + 1}` }); notices.push({ all: true, kind: 'blood', text: `FIRST BLOOD: ${tname(st, team)} hoàn thành nhiệm vụ ${ROLE_VI[role].toLowerCase()} đầu tiên!` }); }
    if (!st.unlocked[team].includes(m.lab)) { st.unlocked[team].push(m.lab); refill(st, team, m.lab); notices.push({ team, kind: 'good', text: `Đã mở luồng bài cá nhân ngẫu nhiên của ${L.title}. Giải xong đề nào có đề mới ngay — giải càng nhanh càng nhiều điểm!` }); }
  }
}

function tick(st) {
  const awards = [], alerts = [], notices = [];
  for (const m of st.matches) {
    const r = LABS[m.lab].tick(m.s);
    awards.push(...mapAwards(m, r.awards));
    for (const a of r.alerts) alerts.push(Object.assign({ team: m.def }, a));
    checkDone(st, m, awards, notices);
  }
  st.elapsed += C.TICK_MS;
  let stageChanged = false;
  const last = st.stage >= st.labs.length - 1, left = stageLeft(st);
  if (!last && left <= 60000 && !st.warned) { st.warned = true; notices.push({ all: true, kind: 'warn', text: `Vòng ${st.stage + 1} còn 1 phút.` }); }
  if (!last && left <= 0) { advance(st, notices); stageChanged = true; }
  return { awards, alerts, notices, stageChanged };
}
function advance(st, notices) {
  if (st.stage >= st.labs.length - 1) return false;
  st.stage++; st.stageStart = st.elapsed; st.stageAt = Date.now(); st.warned = false; st.pending = {}; st.locks = {};
  st.matches = makeMatches(st, st.stage);
  const L = LABS[st.labs[st.stage]];
  if (notices) {
    notices.push({ all: true, kind: 'warn', text: `▶ VÒNG ${st.stage + 1}: ${L.title} · mức ${LEVELS[curLv(st)].name}. Đã ghép cặp mới — xem đối thủ ở đầu trang.` });
    if (st.bye) notices.push({ team: st.bye, kind: 'warn', text: 'Vòng này đội bạn được nghỉ (bye): tập trung giải bài cá nhân.' });
  }
  return true;
}

// Help theo độ khó: mức Khó ẩn danh sách giá trị của lệnh hành động (phải tự suy ra từ log/kết quả điều tra)
function helpFor(st, L, role) {
  const list = L.HELP[role].map(([k, d]) => {
    if (curLv(st) === 'hard' && !L.READ[role].some(r => k.startsWith(r))) k = k.replace(/<([^>]*\|[^>]*)>/g, '<?>');
    return [k, d];
  });
  return C.helpText(list) + '\n\nNgoài ra còn các LỆNH ẨN không có trong danh sách — xem gợi ý ở bảng "Hidden Ops".\nMọi thành viên đều chạy được lệnh ngay, không cần đồng đội xác nhận.';
}

// Luồng đề cá nhân: luôn giữ đủ số đề đang mở cho đội (mỗi bài lab đã mở khóa 3 đề)
const SLOTS_PER_LAB = 3, MAX_OPEN = 9;
function refill(st, team, preferLab) {
  const T = st.chal[team], labs = st.unlocked[team]; if (!labs.length) return;
  const want = Math.min(MAX_OPEN, SLOTS_PER_LAB * labs.length);
  while (T.open.length < want) {
    const cnt = l => T.open.filter(x => x.lab === l).length;
    const lab = preferLab && cnt(preferLab) < SLOTS_PER_LAB ? preferLab : labs.slice().sort((a, b) => cnt(a) - cnt(b))[0];
    T.recent = T.recent || [];
    const c = CH.make(lab, null, T.open.map(x => x.tpl).concat(T.recent));
    T.recent = T.recent.concat(c.tpl).slice(-10);
    T.open.push(Object.assign(c, { id: 'q' + (++st.seq), at: Date.now(), fails: {} }));
    preferLab = null;
  }
}

// Gợi ý "Bước tiếp" theo vai (Red/Blue), rỗng khi đã xong nhiệm vụ
const nextFor = (m, role) => { const f = LABS[m.lab][role === 'attack' ? 'nextRed' : 'nextBlue']; return f ? f(m.s) || '' : ''; };
// Gắn gợi ý "Bước tiếp" sau mỗi lệnh (kể cả lệnh sai), tới khi xong nhiệm vụ
function command(st, ctx, raw) {
  const r = command0(st, ctx, raw);
  if (r.clear || r.proposed) return r;
  const m = matchOf(st, ctx.team);
  const n = m ? nextFor(m, roleIn(m, ctx.team)) : '';
  if (n) r.msg = (r.msg ? r.msg + '\n\n' : '') + '→ Bước tiếp: ' + n;
  return r;
}
// ctx: { team, uid, name, online } — trả về { ok, msg, clear, awards, notices, proposed }
function command0(st, ctx, raw) {
  const awards = [], notices = [];
  const out = (ok, msg, extra) => Object.assign({ ok, msg, awards, notices }, extra || {});
  let c; try { c = C.checkCmd(raw); } catch (e) { return out(false, e.message); }
  const m = matchOf(st, ctx.team); if (!m) return out(false, 'Đội của bạn được nghỉ ở vòng này (bye). Hãy giải bài cá nhân.');
  const role = roleIn(m, ctx.team), L = LABS[m.lab];
  if (c === 'help') return out(true, helpFor(st, L, role));
  if (c === 'clear') return out(true, '', { clear: true });
  // Lệnh ẩn
  const sec = SECRETS[m.lab][role].find(x => x.cmd === c);
  if (sec) {
    const msg = sec.run(m.s, st), f = (st.found[ctx.team] = st.found[ctx.team] || {}), key = st.stage + ':' + sec.id;
    if (!f[key]) { f[key] = ctx.uid; awards.push({ team: ctx.team, pts: sec.pts, cat: 'secret', reason: `Lệnh ẩn "${sec.title}" (${ctx.name})`, uid: ctx.uid }); notices.push({ team: ctx.team, kind: 'good', text: `${ctx.name} tìm ra lệnh ẩn "${sec.title}" (+${sec.pts})` }); }
    const r = out(true, `[LỆNH ẨN · ${sec.title}]\n` + msg); checkDone(st, m, awards, notices); return r;
  }
  // Báo cáo sự cố phải kèm bằng chứng: report submit <bằng chứng 1> <bằng chứng 2>
  const EV = role === 'defense' && L.EVIDENCE, isReport = EV && /^report submit\b/.test(c);
  let runCmd = c;
  if (isReport) {
    const args = c.split(' ').slice(2);
    if (args.length !== EV.n) return out(false, `Báo cáo phải kèm bằng chứng. Dùng: ${EV.usage}\n${EV.note}`);
    runCmd = 'report submit';
  }
  const exec = (note) => {
    if (isReport) {
      const why = EV.check(m.s, c.split(' ').slice(2));
      if (why !== true) { const sec2 = applyWrong(st, m, role, 'báo cáo sai bằng chứng', awards, notices); return out(true, (note ? note + '\n' : '') + `✖ Báo cáo bị bác: ${why}\nĐội bị khóa lệnh hành động ${sec2} giây. Đọc lại log rồi nộp lại.`); }
    }
    let r; try { r = L.run(m.s, role, runCmd); } catch (e) { return out(false, e.message); }
    awards.push(...mapAwards(m, r.awards, ctx.uid));
    let msg = (note ? note + '\n' : '') + r.msg;
    const wrongAward = r.awards.some(a => a.cat === 'wrong');
    if (r.wrong || wrongAward) { const sec2 = applyWrong(st, m, role, r.wrong || (r.awards.find(a => a.cat === 'wrong') || {}).reason || '', awards, notices, wrongAward && !r.wrong); msg += `\nĐội bị khóa lệnh hành động ${sec2} giây (vẫn dùng được lệnh điều tra).`; }
    checkDone(st, m, awards, notices);
    return out(true, msg, { clear: !!r.clear });
  };
  if (L.READ[role].includes(c)) return exec();
  const lk = lockLeft(st, ctx.team);
  if (lk > 0) return out(false, `Đội đang bị phạt chờ ${Math.ceil(lk / 1000)} giây vì chọn sai. Trong lúc chờ vẫn dùng được lệnh điều tra.`);
  // Chạy thử trên bản sao để báo lỗi cú pháp ngay, không bắt đồng đội xác nhận một lệnh hỏng
  try { L.run(JSON.parse(JSON.stringify(m.s)), role, runCmd); } catch (e) { return out(false, e.message); }
  const need = 1; // bỏ chế độ 2 người xác nhận: đội có thể vắng thành viên
  if (need > 1) {
    const now = Date.now(), p = (st.pending[ctx.team] = st.pending[ctx.team] || {}), e = p[c];
    for (const k of Object.keys(p)) if (now - p[k].at > QUORUM_MS) delete p[k];
    if (!p[c]) { p[c] = { by: [ctx.uid], names: [ctx.name], at: now }; return out(true, `[CHỜ] Đã đề xuất "${c}". Cần thêm 1 đồng đội gõ lại đúng lệnh này (hoặc bấm XÁC NHẬN) trong 60 giây.`, { proposed: true }); }
    if (e.by.includes(ctx.uid)) return out(false, 'Bạn đã đề xuất lệnh này. Cần một đồng đội KHÁC xác nhận.');
    delete p[c];
    return exec(`✔ ${e.names[0]} đề xuất · ${ctx.name} xác nhận`);
  }
  return exec();
}

// Nộp đáp án bài cá nhân (đề của đội; ai trong đội giải đúng trước thì đội được điểm, đề mới thay vào ngay)
function submit(st, ctx, id, answer) {
  const awards = [], T = st.chal[ctx.team];
  const i = T ? T.open.findIndex(x => x.id === id) : -1;
  if (i < 0) return { ok: false, msg: 'Đề này không còn (đồng đội đã giải hoặc đã đổi đề).', awards };
  const c = T.open[i], f = c.fails[ctx.uid] || { n: 0, until: 0 }, now = Date.now();
  if (f.until > now) return { ok: false, msg: `Bạn vừa trả lời sai. Chờ ${Math.ceil((f.until - now) / 1000)} giây rồi thử lại.`, awards };
  if (typeof answer !== 'string' || !answer.trim() || answer.length > 120) return { ok: false, msg: 'Hãy nhập đáp án.', awards };
  if (!CH.check(c, answer)) {
    f.n++; f.until = now + 10000 * Math.min(6, f.n); c.fails[ctx.uid] = f;
    awards.push({ team: ctx.team, pts: CHAL_WRONG, cat: 'wrong', reason: `Trả lời sai bài cá nhân "${c.title}" — ${ctx.name}`, uid: ctx.uid });
    return { ok: false, msg: `Sai: ${CHAL_WRONG} điểm cho đội. Bạn phải chờ ${10 * Math.min(6, f.n)} giây trước khi trả lời đề này lần nữa.`, awards };
  }
  T.open.splice(i, 1); T.solved[c.tier]++;
  awards.push({ team: ctx.team, pts: c.pts, cat: 'chal', reason: `Bài cá nhân ${CH.TIER[c.tier].name} "${c.title}" — ${ctx.name}`, uid: ctx.uid });
  refill(st, ctx.team, c.lab);
  return { ok: true, msg: `Chính xác! +${c.pts} điểm cho đội. Đề mới đã được thêm vào.`, awards, solved: c };
}
// Bỏ qua (đổi) một đề quá khó: đội bị trừ điểm, đề mới thay vào
function skip(st, ctx, id) {
  const awards = [], T = st.chal[ctx.team], i = T ? T.open.findIndex(x => x.id === id) : -1;
  if (i < 0) return { ok: false, msg: 'Đề này không còn.', awards };
  const c = T.open.splice(i, 1)[0]; T.skipped++;
  awards.push({ team: ctx.team, pts: CHAL_SKIP, cat: 'wrong', reason: `Đổi đề "${c.title}" — ${ctx.name}`, uid: ctx.uid });
  refill(st, ctx.team, c.lab);
  return { ok: true, msg: `Đã đổi đề (${CHAL_SKIP} điểm). Đề mới đã được thêm vào.`, awards };
}

// Lọc bảng công cụ theo độ khó: Dễ đủ nút; Vừa chỉ còn nút điều tra; Khó chỉ dùng terminal
function panelsFor(st, L, role) {
  const p = L.meta[role]; if (!p) return null;
  const read = L.READ[role];
  // Mọi mức đều là đề thi: không có nút/danh sách chọn sẵn cho lệnh hành động (tránh chọn bừa), chỉ còn nút điều tra
  const lv = curLv(st), tools = lv === 'hard' ? [] : p.tools.map(g => Object.assign({}, g, { items: g.items.filter(it => it.cmd && !it.form && !it.tg && read.includes(it.cmd)) })).filter(g => g.items.length);
  return Object.assign({}, p, { tools, hints: lv === 'hard' ? p.hints.slice(0, 1) : lv === 'medium' ? p.hints.slice(0, 2) : p.hints });
}
function objectives(m, role) {
  const s = m.s, a = s.awarded || {}, c = s.counters || {};
  return LABS[m.lab].OBJ[role].map(([k, label, pts]) => ({ key: k, label, pts, done: k in c ? c[k] : Object.keys(a).filter(x => (x === k || x.startsWith(k + ':')) && a[x] === 1).length }));
}
function challengesFor(st, team, uid) {
  const T = st.chal[team]; if (!T) return [];
  return T.open.map(c => { const f = c.fails[uid];
    return { id: c.id, lab: c.lab, labTitle: LABS[c.lab].title, tier: c.tier, tierName: CH.TIER[c.tier].name, pts: c.pts, title: c.title, body: c.body, q: c.q, fmt: c.fmt, tries: Object.values(c.fails).reduce((a, x) => a + x.n, 0), wait: f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0 }; });
}

// Dữ liệu một đội được thấy (chỉ trận của mình, theo vai)
function view(st, team, uid) {
  const m = matchOf(st, team), base = { stage: stageInfo(st), lock: Math.ceil(lockLeft(st, team) / 1000), challenges: challengesFor(st, team, uid), chalStats: st.chal[team] ? { solved: st.chal[team].solved, skipped: st.chal[team].skipped } : null };
  if (!m) return base;
  const role = roleIn(m, team), L = LABS[m.lab], f = st.found[team] || {};
  const pend = Object.entries(st.pending[team] || {}).filter(([, e]) => Date.now() - e.at <= QUORUM_MS).map(([cmd, e]) => ({ cmd, by: e.names[0], left: Math.ceil((QUORUM_MS - (Date.now() - e.at)) / 1000), mine: e.by.includes(uid) }));
  return Object.assign(base, {
    role, roleName: ROLE_VI[role], lab: m.lab, labTitle: L.title, opponent: role === 'attack' ? m.def : m.atk,
    sub: L.view(m.s, role), obj: objectives(m, role), pending: pend, next: nextFor(m, role),
    secrets: SECRETS[m.lab][role].map(x => ({ tier: x.tier, pts: x.pts, hint: x.hint, found: !!f[st.stage + ':' + x.id], title: f[st.stage + ':' + x.id] ? x.title + ' — ' + x.cmd : null })),
    done: !!st.done[st.stage + ':' + team]
  });
}
// Ban tổ chức thấy cả hai trận
function adminView(st) {
  return { stage: stageInfo(st), matches: st.matches.map(m => ({ lab: m.lab, title: LABS[m.lab].title, atk: m.atk, def: m.def, view: LABS[m.lab].view(m.s, 'admin'), obj: { attack: objectives(m, 'attack'), defense: objectives(m, 'defense') },
    wrongs: { [m.atk]: st.wrongs[st.stage + ':' + m.atk] || 0, [m.def]: st.wrongs[st.stage + ':' + m.def] || 0 }, lock: { [m.atk]: Math.ceil(lockLeft(st, m.atk) / 1000), [m.def]: Math.ceil(lockLeft(st, m.def) / 1000) }, done: { [m.atk]: !!st.done[st.stage + ':' + m.atk], [m.def]: !!st.done[st.stage + ':' + m.def] } })),
    legend: LABS[st.labs[st.stage]].meta.legend };
}
function metaFor(st, team) {
  const m = matchOf(st, team); if (!m) return null;
  const role = roleIn(m, team), L = LABS[m.lab];
  return { legend: L.meta.legend, panels: panelsFor(st, L, role), help: helpFor(st, L, role) };
}
// Lịch thi đấu đầy đủ (để hiển thị)
const schedule = st => (st.labs || []).map((lab, i) => ({ n: i + 1, lab, title: LABS[lab].title, level: lvOf(st, i), matches: st.history && st.history[i] ? st.history[i].matches : null, bye: st.history && st.history[i] ? st.history[i].bye : null }));
const teamsPub = st => st && st.teams ? st.teams.map(t => ({ id: t.id, name: t.name, color: t.color, solo: t.solo, members: t.members.map(m => ({ id: m.id, name: m.name, test: m.test })), roles: st.roles[t.id] })) : [];
const catalog = LAB_ORDER.map(id => ({ id, title: LABS[id].title, summary: LABS[id].summary, topic: LABS[id].topic }));

module.exports = { planTeams, layout, teamsPub, LEVELS, LABS, LAB_ORDER, catalog, fresh, tick, advance, command, submit, skip, view, adminView, metaFor, schedule, stageInfo, matchOf, roleIn };
