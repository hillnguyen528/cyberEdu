#!/usr/bin/env node
// Sinh references/lenh.md từ mã nguồn các kịch bản Đấu trường. Không in lệnh ẩn.
'use strict';
const path = require('path'), S = path.join(__dirname, '..', '..', '..', '..', 'cyber-range', 'src', 'scenarios');
const cell = s => String(s).replace(/\|/g, '\\|'), out = ['# Lệnh và mục tiêu của từng kịch bản', '', 'Tệp này sinh tự động bằng `scripts/sinh_lenh.js`, không sửa tay. Lệnh ẩn không có ở đây. Ở mức Khó, trò chơi che danh sách giá trị của lệnh hành động.'];
for (const id of ['dos', 'bruteforce', 'phishing', 'ransomware']) {
  const L = require(path.join(S, id + '.js')); out.push('', '## ' + L.title, '', L.summary);
  for (const [r, name] of [['attack', 'Red Team (tấn công)'], ['defense', 'Blue Team (phòng thủ)']]) {
    out.push('', '### ' + name, '', '| Lệnh | Tác dụng |', '|---|---|');
    for (const [k, d] of L.HELP[r]) if (k !== 'clear') out.push(`| \`${cell(k)}\` | ${cell(d)} |`);
    out.push('', '| Mục tiêu | Điểm |', '|---|---|'); for (const [, t, p] of L.OBJ[r]) out.push(`| ${cell(t)} | ${p} |`);
  }
  out.push('', '**Báo cáo:** ' + L.EVIDENCE.note);
}
console.log(out.join('\n'));
