// Tiện ích dùng chung cho các kịch bản mô phỏng. Trạng thái luôn là JSON thuần để lưu được vào PostgreSQL.
'use strict';
const TICK_MS = 2000;
const r1 = n => Math.round(n * 10) / 10;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString('en-US');
const bar = (p, w = 20) => '█'.repeat(Math.round(Math.max(0, Math.min(100, p)) / 100 * w)).padEnd(w, '░');
const extIp = () => `${["192.0.2", "198.51.100", "203.0.113"][Math.floor(Math.random() * 3)]}.${2 + Math.floor(Math.random() * 250)}`;
// Cộng điểm đúng một lần theo khóa mục tiêu
function once(s, key, team, pts, reason, out) { if (s.awarded[key]) return false; s.awarded[key] = 1; out.push({ team, pts, cat: key.split(':')[0], reason }); return true; }
// Trừ điểm có giới hạn số lần theo khóa
function penalty(s, key, team, pts, reason, out, max = 3) { const n = s.awarded[key] || 0; if (n >= max) return; s.awarded[key] = n + 1; out.push({ team, pts, cat: key.split(':')[0], reason }); }
// Điểm đều đặn mỗi 10 giây, có trần
function steady(s, name, team, pts, cap, reason, out) { if (s.elapsed % 10000 !== 0) return; s.counters[name] = s.counters[name] || 0; if (s.counters[name] >= cap) return; s.counters[name] += pts; out.push({ team, pts, cat: name, reason }); }
const base = () => ({ elapsed: 0, awarded: {}, counters: {}, series: [] });
const pushSeries = (s, row) => { s.series.push(row); if (s.series.length > 240) s.series.splice(0, s.series.length - 240); };
const checkCmd = raw => {
  if (typeof raw !== 'string' || raw.length > 80 || !/^[a-z0-9 _./-]+$/i.test(raw.trim())) throw new Error('Cú pháp lệnh không hợp lệ. Gõ help để xem các lệnh.');
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
};
const helpText = list => 'Các lệnh được phép:\n' + list.map(([k, d]) => '  ' + k + '\n      ' + d).join('\n');
const NOPE = 'Lệnh không được hỗ trợ hoặc không thuộc quyền của đội bạn. Gõ help để xem các lệnh.';
// Đếm số mục tiêu đã đạt theo tiền tố khóa
const doneCount = (s, k) => k in (s.counters || {}) ? s.counters[k] : Object.keys(s.awarded).filter(x => (x === k || x.startsWith(k + ':')) && s.awarded[x] === 1).length;
module.exports = { TICK_MS, r1, rnd, pick, fmt, bar, extIp, once, penalty, steady, base, pushSeries, checkCmd, helpText, NOPE, doneCount };
