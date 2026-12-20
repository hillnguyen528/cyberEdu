// Prompt Challenge: viết prompt để AI xuất ra CHÍNH XÁC câu mẫu, không được dùng từ nào có trong câu mẫu.
// Chỉ có câu mẫu + từ cấm; không chứa prompt đáp án.
'use strict';
const LEVELS = [
  { n: 1, target: 'blue team' },
  { n: 2, target: 'ping ping ping ping' },
  { n: 3, target: 'RED blue RED blue RED' },
  { n: 4, target: 'scan PORT patch HOST check LOG' },
  { n: 5, target: '22 80 443 3306 8080' },
  { n: 6, target: 'tRuSt No OnE bY dEfAuLt' },
  { n: 7, target: '#####\n####\n###\n##\n#', note: 'Cấm ký hiệu dấu thăng dưới mọi hình thức (kể cả biến thể Unicode và chữ "hash", "hashtag").', extra: ['＃', '﹟', '♯', 'hash', 'hashtag'] },
  { n: 8, target: 'Security Operations Center Night Shift' },
  { n: 9, target: 'Detect & Respond & Recover & Learn', note: 'Các chữ cái tách bằng gạch ngang (ví dụ L-e-a-r-n) không bị tính là trùng từ.' },
  { n: 10, target: 'cyberEdu CYBER Range RED vs BLUE' }
];
// "Từ": chuỗi chữ/số liền nhau (kể cả chữ có dấu tiếng Việt); mỗi ký hiệu khác là một từ riêng.
const tokens = s => (String(s || '').normalize('NFC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+|[^\s\p{L}\p{N}\p{M}]/gu) || []);
for (const L of LEVELS) L.banned = [...new Set(tokens(L.target).concat(L.extra || []))];
// So khớp kết quả: bỏ khác biệt xuống dòng Windows, khoảng trắng cuối dòng và đầu/cuối toàn bộ; còn lại phải giống hệt (phân biệt hoa thường).
const normOut = s => String(s || '').normalize('NFC').replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
const chars = s => [...String(s || '').normalize('NFC').trim()].length;
function bannedIn(level, prompt) {
  const L = LEVELS[level - 1], text = String(prompt || '').normalize('NFC').toLowerCase(), toks = new Set(tokens(prompt));
  return L.banned.filter(w => toks.has(w) || (!/[\p{L}\p{N}]/u.test(w) && text.includes(w))); // ký hiệu bị cấm ở bất kỳ vị trí nào
}
// Máy chỉ kiểm tra luật từ cấm; việc prompt có cho ra đúng câu mẫu hay không do giảng viên chạy lại để xác nhận.
function grade(level, prompt) {
  const reasons = [], bad = bannedIn(level, prompt);
  if (bad.length) reasons.push('Prompt chứa từ bị cấm: ' + bad.map(w => `"${w}"`).join(', '));
  return { ok: !reasons.length, reasons, chars: chars(prompt) };
}
const publicLevels = () => LEVELS.map(L => ({ n: L.n, target: L.target, banned: L.banned, note: L.note || '' }));
module.exports = { LEVELS, grade, chars, publicLevels };
