#!/usr/bin/env node
// Kiểm tra nội dung cyberEdu: câu hỏi, flashcard, CTF, nhiệm vụ lab. Chỉ đọc, không sửa gì.
// Chạy ở bất kỳ đâu trong repo: node .claude/skills/cyberedu-soan-noi-dung/scripts/kiem_tra.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', '..'), P = path.join(ROOT, 'platform');
if (!fs.existsSync(path.join(P, 'server.js'))) { console.error('Không thấy platform/server.js. Công cụ này phải nằm trong repo cyberEdu.'); process.exit(2); }
const load = f => { try { return require(path.join(P, f)); } catch (e) {
  const at = /^(.*?):(\d+)\n/.exec(String(e.stack)); console.error(`Không đọc được platform/${f}${at ? ', gần dòng ' + at[2] : ''}: ${e.message}\nThường do thiếu dấu phẩy ở cuối dòng trước, hoặc thiếu dấu nháy.`); process.exit(1); } };
const read = f => fs.readFileSync(path.join(P, f), 'utf8');
const errors = [], warns = [], err = m => errors.push(m), warn = m => warns.push(m);
const short = s => String(s).replace(/\s+/g, ' ').slice(0, 70);
const dups = list => { const seen = new Map(), out = []; for (const [k, where] of list) { if (seen.has(k)) out.push([k, seen.get(k), where]); else seen.set(k, where); } return out; };

/* ---------- câu hỏi ---------- */
const summary = [];
for (const c of ['ethical-hacking', 'proactive-defense']) {
  const B = load(`content/${c}/questions.js`), Q = B.QUESTIONS, pos = [0, 0, 0, 0], per = {};
  Q.forEach((x, i) => {
    const w = `${c}, câu vị trí ${i}`;
    if (!x || typeof x.q !== 'string' || !x.q.trim()) return err(`${w}: thiếu nội dung câu hỏi (q)`);
    if (x.hide) { if (c === 'proactive-defense') err(`${w}: khóa này không hỗ trợ hide`); return; }
    if (!Number.isInteger(x.m) || x.m < 1 || x.m > B.MODULES.length) err(`${w}: module m=${x.m} không hợp lệ (1-${B.MODULES.length})`);
    if (!Array.isArray(x.o) || x.o.length !== 4 || x.o.some(o => typeof o !== 'string' || !o.trim())) err(`${w}: phải có đúng 4 lựa chọn`);
    else if (new Set(x.o.map(o => o.trim().toLowerCase())).size < 4) err(`${w}: có lựa chọn trùng nhau`);
    if (![0, 1, 2, 3].includes(x.a)) err(`${w}: đáp án a=${x.a} phải từ 0 đến 3`); else pos[x.a]++;
    if (!x.e || !String(x.e).trim()) warn(`${w}: chưa có giải thích (e)`);
    if (Array.isArray(x.o) && x.o.some(o => /^(cả|both)\s+[a-d]\b/i.test(o))) warn(`${w}: lựa chọn nhắc tới chữ cái, nhưng thứ tự bị xáo khi thi`);
    per[x.m] = (per[x.m] || 0) + 1;
  });
  for (const [k, a, b] of dups(Q.map((x, i) => [x && x.q + '|' + (x.o || []).slice().sort().join('|'), i]))) err(`${c}: câu ${b} trùng hoàn toàn câu ${a}: ${short(k)}`);
  const n = pos.reduce((a, b) => a + b, 0), top = Math.max(...pos); if (n > 40 && top / n > 0.45) warn(`${c}: ${Math.round(top / n * 100)}% đáp án đúng nằm cùng một vị trí`);
  const thin = B.MODULES.map((_, i) => i + 1).filter(m => (per[m] || 0) < 5); if (thin.length) warn(`${c}: module ít hơn 5 câu: ${thin.join(', ')}`);
  summary.push(`${c}: ${Q.length} câu`);
}

/* ---------- flashcard ---------- */
const FD = load('public/flashcards-defense.js'), FH = load('public/flashcards-hacking.js');
for (const [name, list, max] of [['flashcards-defense', FD, 20], ['flashcards-hacking', FH, 21]]) {
  for (const x of list) { if (!x.id || !x.f || !x.b) err(`${name}: thẻ ${x.id || '?'} thiếu mã hoặc nội dung`); if (!(x.m >= 1 && x.m <= max)) err(`${name}: thẻ ${x.id} có module ${x.m} không hợp lệ`); }
  for (const [k] of dups(list.map(x => [x.id, x.id]))) err(`${name}: trùng mã thẻ ${k}`);
  summary.push(`${name}: ${list.length} thẻ`);
}

/* ---------- CTF và lab ---------- */
const sv = read('server.js'), app = read('public/app.js');
const block = (src, start, end) => { const i = src.indexOf(start), j = src.indexOf(end, i); if (i < 0 || j < 0) throw new Error('Không tìm thấy khối ' + start); return src.slice(i + start.indexOf('=') + 1, j + end.length - 1); };
const CTF = new Function('return ' + block(sv, 'const CTF = [', '\n];'))(), HCTF = load('content/ethical-hacking/ctf.js');
for (const [name, L] of [['CTF trong server.js', CTF], ['ctf.js', HCTF]]) for (const c of L) {
  const w = `${name}, bài ${c.id}`;
  if (!c.t || !c.d) err(`${w}: thiếu tên hoặc đề`);
  if (!/^edu\{.+\}$/.test(c.f || '') || c.f !== String(c.f).toLowerCase()) { err(`${w}: flag phải có dạng edu{...} viết chữ thường`); continue; }
  if (!(c.pts > 0)) err(`${w}: điểm không hợp lệ`);
  const ans = c.f.slice(4, -1); if ((c.d + ' ').toLowerCase().includes(c.f) || (ans.length > 5 && c.d.toLowerCase().includes(ans))) err(`${w}: đề bài để lộ đáp án`);
  if (L === HCTF) { if (!['recon', 'scan', 'sys'].includes(c.cat)) err(`${w}: cat không hợp lệ`); if (![1, 2, 3].includes(c.lv)) err(`${w}: lv phải là 1, 2 hoặc 3`); if (!(c.h || []).length) warn(`${w}: chưa có gợi ý`); }
  else if (c.need && !['lab', 'scn'].includes(c.need)) err(`${w}: need phải là lab hoặc scn`);
}
for (const [k] of dups(CTF.concat(HCTF).map(c => [c.id, c.id]))) err(`CTF: trùng mã ${k}`);
summary.push(`CTF: ${CTF.length} bài chung, ${HCTF.length} bài riêng của Ethical Hacking`);

const srvLab = Object.keys(new Function('return ' + block(sv, 'const LAB_TASKS = {', '\n};'))()), uiLab = [...block(app, 'const LABS = [', '\n];').matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]);
for (const id of srvLab) if (!uiLab.includes(id)) err(`Lab: nhiệm vụ ${id} có ở server.js nhưng thiếu trong public/app.js`);
for (const id of uiLab) if (!srvLab.includes(id)) err(`Lab: nhiệm vụ ${id} có ở public/app.js nhưng thiếu trong server.js`);
summary.push(`Lab: ${srvLab.length} nhiệm vụ`);

/* ---------- địa chỉ IP công khai thật ---------- */
const reserved = ip => { const [a, b, c] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 198 && (b === 18 || b === 19)) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113); };
const known = new Set(['8.8.8.8', '8.8.4.4', '1.1.1.1', '9.9.9.9', '2.000.000.000']);
const files = ['server.js', 'content/prompt.js', 'content/ethical-hacking/ctf.js', 'content/ethical-hacking/questions.js', 'content/proactive-defense/questions.js', 'public/app.js', 'public/mobile.js', 'public/demo.js', 'public/roadmap-hacking.js', 'public/roadmap-defense.js', 'public/flashcards-hacking.js', 'public/flashcards-defense.js'];
for (const f of files) { const seen = new Set(); for (const [ip] of read(f).matchAll(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.]|\w)/g)) if (!known.has(ip) && ip.split('.').every(n => +n < 256) && !reserved(ip) && !seen.has(ip)) { seen.add(ip); warn(`${f}: ${ip} là IP công khai, nên đổi sang dải dành cho tài liệu`); } }

console.log(summary.map(s => '  ' + s).join('\n'));
const show = (t, L) => { if (!L.length) return; console.log(`\n${t} (${L.length}):`); for (const m of L.slice(0, 30)) console.log('  - ' + m); if (L.length > 30) console.log(`  ... và ${L.length - 30} mục nữa`); };
show('CẦN SỬA', errors); show('NÊN XEM LẠI', warns);
console.log(errors.length ? '\nChưa đạt.' : '\nĐạt.'); process.exit(errors.length ? 1 : 0);
