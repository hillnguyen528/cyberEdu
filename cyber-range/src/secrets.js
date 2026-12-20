// Lệnh ẩn: không có trong help, mỗi đội tự khám phá dựa trên gợi ý nhẹ. Tìm ra lần đầu thì đội được cộng điểm.
// Phía Blue: công cụ điều tra / biện pháp phòng thủ nâng cao, có tác dụng thật lên trận đấu.
// Phía Red: chỉ là lệnh trinh sát trả về thông tin giúp chọn chiến thuật (không mô phỏng kỹ thuật tấn công mới).
// run(s) nhận trạng thái của bài trong trận và trả về nội dung hiển thị; có thể bật cờ phòng thủ trong s.def.
'use strict';
const C = require('./scenarios/common');
const PTS = { attack: { easy: 10, medium: 20, hard: 30 }, defense: { easy: 15, medium: 30, hard: 50 } };
const def = (role, tier, cmd, title, hint, run) => ({ id: cmd.replace(/[^a-z0-9]+/g, '-'), role, tier, cmd, title, hint, run, pts: PTS[role][tier] });

const DOS_SAMPLE = {
  http: 'IP 203.0.113.x.51544 > 10.10.10.20.443: Flags [P.], length 517  (GET /search?q=… lặp lại)',
  syn: 'IP 203.0.113.x.4120 > 10.10.10.20.443: Flags [S], seq 0, win 512  (không có ACK đáp lại)',
  udp: 'IP 203.0.113.x.53 > 10.10.10.20.37021: UDP, length 1400  (cổng đích ngẫu nhiên)',
  slowloris: 'IP 203.0.113.x.6011 > 10.10.10.20.443: Flags [P.], length 12  ("X-a: b\\r\\n" mỗi 10 giây, không bao giờ kết thúc header)'
};

const SECRETS = {
  dos: [
    def('defense', 'easy', 'tcpdump', 'Bắt gói tin', 'Công cụ bắt gói kinh điển trên Linux. Gõ đúng tên của nó.', s => {
      const v = s.attack.vector;
      return 'tcpdump -i eth0 -c 4 (mẫu)\n' + (v ? [1, 2, 3].map(() => '  ' + DOS_SAMPLE[v].replace('x', 2 + Math.floor(Math.random() * 250))).join('\n') : '  IP 198.19.4.20.50122 > 10.10.10.20.443: Flags [P.], length 312 (lưu lượng bình thường)');
    }),
    def('defense', 'medium', 'geoip block', 'Chặn theo quốc gia', 'Shop chỉ bán trong nước, nhưng botnet đến từ khắp nơi… chặn theo địa lý (2 từ).', s => {
      s.def.geo = true; return 'Đã chặn lưu lượng từ các quốc gia không có khách hàng. Hiệu lực tấn công còn lại giảm khoảng 30%, kể cả khi botnet đổi IP.';
    }),
    def('defense', 'hard', 'cdn enable', 'Đưa CDN ra phía trước', 'Đặt một lớp "phân phối nội dung" hấp thụ lưu lượng trước máy chủ (viết tắt 3 chữ + bật).', s => {
      s.def.cdn = true; return 'Đã chuyển tên miền qua CDN có lớp lọc (scrubbing). HTTP flood và UDP flood bị hấp thụ phần lớn ở biên.';
    }),
    def('attack', 'easy', 'whois shop.edu.lab', 'Tra cứu tên miền', 'Tra thông tin đăng ký tên miền của mục tiêu.', s => 'Domain: shop.edu.lab · Registrar: EDU-Lab Registrar\nName server: ns1.edu.lab (tự quản trị, không dùng CDN)\nHosting: một máy chủ duy nhất, đường truyền 1 Gbps'),
    def('attack', 'medium', 'traceroute shop.edu.lab', 'Dò đường đi', 'Xem gói tin đi qua những chặng nào để tới mục tiêu.', s => '1  gw.attacker.lab  1 ms\n2  core-01.isp-transit.example  8 ms\n' + (s.pre === 'udpfilter' ? '3  scrub-01.isp-transit.example  9 ms   ← thiết bị lọc UDP của nhà mạng\n' : '3  edge-02.isp-transit.example  9 ms\n') + '4  shop.edu.lab (10.10.10.20)  11 ms'),
    def('attack', 'hard', 'banner grab', 'Đọc banner dịch vụ', 'Kết nối thử và đọc "lời chào" mà dịch vụ tự khai ra (2 từ).', s => 'HTTP/1.1 400 Bad Request\nServer: nginx/1.24.0\nKeep-Alive: timeout=75\n' + (s.pre === 'syncookies' ? 'TCP: SYN-ACK mang cookie (máy chủ không giữ trạng thái half-open)' : 'TCP: backlog half-open mặc định 1024')),
  ],
  bruteforce: [
    def('defense', 'easy', 'lastb', 'Đăng nhập thất bại', 'Lệnh Linux xem các lần đăng nhập THẤT BẠI — "anh em" của lệnh last.', s => {
      const A = s.atk; if (!A.attempts) return 'btmp begins Wed Dec  2 08:00:00 2026 (chưa có bản ghi)';
      return [1, 2, 3, 4].map(() => `${(A.running || 'root').padEnd(9)} ssh:notty    ${A.srcIp.padEnd(16)} Wed Dec  2 09:${String(10 + Math.floor(Math.random() * 40)).padStart(2, '0')}`).join('\n') + `\n… tổng ${Math.round(A.attempts)} bản ghi, gần như toàn bộ từ ${A.srcIp}`;
    }),
    def('defense', 'medium', 'ssh port 2222', 'Đổi cổng SSH', 'Chuyển dịch vụ sang chỗ ở khác khiến công cụ dò tự động lạc đường (3 từ, có số cổng thay thế phổ biến).', s => {
      s.def.portMoved = true; return 'Đã chuyển SSH sang cổng 2222. Lưu lượng dò vào cổng 22 không còn tới được dịch vụ, cho tới khi đối phương quét lại.';
    }),
    def('defense', 'hard', 'honeypot deploy', 'Triển khai máy mồi', 'Một cái "bẫy mật ngọt" giả làm máy chủ thật để hút kẻ dò (2 từ).', s => {
      s.def.honey = true; return 'Đã dựng máy mồi và chuyển hướng lưu lượng đáng ngờ vào đó. Mọi lần dò tiếp theo chỉ chạm vào bẫy và bị ghi lại.';
    }),
    def('attack', 'easy', 'ping srv-ssh01', 'Kiểm tra máy sống', 'Kiểm tra mục tiêu còn sống không bằng lệnh cơ bản nhất.', s => 'PING srv-ssh01 (10.10.10.30): 64 bytes, ttl=63, time=2 ms\nTTL 63 → nhiều khả năng là máy Linux sau 1 router.'),
    def('attack', 'medium', 'whois edu.lab', 'Tra cứu tổ chức', 'Tra thông tin đăng ký tên miền của công ty mục tiêu.', s => 'Org: EDU Lab · Admin contact: it-ops@edu.lab\nGhi chú công khai: "Phòng kế toán dùng chung máy chủ SSH để lấy báo cáo"'),
    def('attack', 'hard', 'sshd banner', 'Đọc banner SSH', 'Dịch vụ SSH tự giới thiệu trước khi xác thực (2 từ).', s => `SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.6\nPermitRootLogin (suy đoán từ phản hồi): ${s.def.rootlogin ? 'yes' : 'no'}`),
  ],
  phishing: [
    def('defense', 'easy', 'user report', 'Kênh báo cáo của nhân viên', 'Nhân viên được huấn luyện có thể "báo cáo" thư đáng ngờ (2 từ).', s => {
      s.def.aware = true; return `Đã gửi nhắc nhở toàn công ty và mở nút "Báo cáo phishing". 7 nhân viên vừa báo cáo thư từ ${s.atk.srcDomain}. Tỉ lệ bấm link giảm một nửa.`;
    }),
    def('defense', 'medium', 'url rewrite', 'Viết lại liên kết', 'Viết lại mọi đường link trong thư để quét trước khi người dùng mở (2 từ).', s => {
      s.def.rewrite = true; return 'Đã bật Safe Links: mọi URL trong thư được quét lúc bấm. Trang đăng nhập giả bị chặn với phần lớn người dùng.';
    }),
    def('defense', 'hard', 'domain takedown', 'Gỡ tên miền giả', 'Báo cáo lạm dụng cho nhà đăng ký để gỡ tên miền giả mạo (2 từ).', s => {
      const d = s.atk.srcDomain; s.atk.sending = null; s.atk.blocked = true; s.def.senderblock = true;
      return `Nhà đăng ký đã gỡ ${d}. Chiến dịch hiện tại ngừng hoạt động; đối phương phải dựng tên miền mới.`;
    }),
    def('attack', 'easy', 'dig mx edu.lab', 'Tra bản ghi thư', 'Tra bản ghi máy chủ thư (MX) của công ty bằng công cụ DNS quen thuộc.', s => 'edu.lab.  MX 10 mail-gw.edu.lab.\n_dmarc.edu.lab.  TXT "v=DMARC1; p=' + (s.def.dmarc ? 'reject' : 'none') + '"'),
    def('attack', 'medium', 'dig txt edu.lab', 'Tra bản ghi SPF', 'Bản ghi văn bản của tên miền thường chứa chính sách gửi thư.', s => 'edu.lab.  TXT "v=spf1 ip4:10.10.10.0/24 ~all"\n(~all = softfail: thư giả mạo chỉ bị đánh dấu, không bị từ chối)'),
    def('attack', 'hard', 'osint org', 'Tình báo nguồn mở về tổ chức', 'Tình báo nguồn mở về tổ chức (2 từ, viết tắt tiếng Anh + "tổ chức").', s => 'Tin tuyển dụng gần đây: "Kế toán viên — xử lý hóa đơn nhà cung cấp"\nBài đăng nội bộ bị lộ: "CNTT sẽ yêu cầu đổi mật khẩu định kỳ vào tuần sau"'),
  ],
  ransomware: [
    def('defense', 'easy', 'edr hunt', 'Săn mối đe dọa', 'Chủ động "săn" trên EDR thay vì chờ cảnh báo (2 từ).', s => {
      const n = s.atk.infected; if (!n) return 'Threat hunt: không thấy tiến trình bất thường.';
      return `Threat hunt — ${n} máy có tiến trình lạ:\n  svch0st.exe (chữ số 0) chạy từ C:\\Users\\Public\\, cha: rundll32.exe\n  kết nối ra ${s.atk.c2up ? s.atk.c2 : '(chưa có)'}\nMáy chưa cách ly: ${Math.max(0, n - (s.def.edr ? s.def.isolated : 0))}`;
    }),
    def('defense', 'medium', 'dns sinkhole', 'Hố DNS', 'Trả lời "sai có chủ đích" cho mọi tên miền mới đăng ký, để beacon rơi vào hố (2 từ).', s => {
      s.def.sinkhole = true; return 'Đã bật DNS sinkhole cho tên miền mới đăng ký (<30 ngày). Beacon tới C2 hiện tại và cả các C2 thay thế đều bị hút vào hố.';
    }),
    def('defense', 'hard', 'canary deploy', 'Tệp mồi', 'Rải các tệp "chim hoàng yến" — kẻ mã hóa chạm vào là lộ (2 từ).', s => {
      s.def.canary = true; return 'Đã rải tệp mồi trên FILESRV-01 và các máy trạm. Tiến trình nào ghi đè tệp mồi sẽ bị EDR chặn ngay — tốc độ mã hóa giảm mạnh.';
    }),
    def('attack', 'easy', 'net view', 'Liệt kê chia sẻ', 'Lệnh Windows cổ điển để xem các máy và thư mục chia sẻ trong mạng (2 từ).', s => `\\\\FILESRV-01   Disk  KeToan, NhanSu, DuAn\n\\\\WS-01 … \\\\WS-24   admin$ ${s.def.shares ? '(MỞ)' : '(đã đóng)'}`),
    def('attack', 'medium', 'arp scan', 'Quét mạng LAN', 'Quét lớp 2 trong mạng nội bộ để xem máy nào thấy được nhau (2 từ).', s => s.def.segmented ? 'Chỉ thấy 1 máy trong VLAN hiện tại — mạng đã bị phân đoạn.' : 'Thấy 24 máy trạm + FILESRV-01 cùng một phân đoạn phẳng.'),
    def('attack', 'hard', 'edr check', 'Dò phần mềm bảo vệ', 'Kiểm tra máy nạn nhân có "người gác cổng" theo dõi hành vi không (2 từ).', s => s.def.edr ? 'Phát hiện agent EDR đang chặn hành vi lây lan ồn ào. Lây lan SLOW có cơ hội lọt hơn.' : 'Không thấy agent EDR hoạt động ở chế độ chặn.'),
  ]
};
for (const lab of Object.keys(SECRETS)) SECRETS[lab] = { attack: SECRETS[lab].filter(x => x.role === 'attack'), defense: SECRETS[lab].filter(x => x.role === 'defense') };
module.exports = { SECRETS, PTS };
