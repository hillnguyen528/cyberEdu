/* Chấm điểm an toàn sử dụng thiết bị di động (Android / iOS).
   Chấm hoàn toàn trên trình duyệt, không gửi và không lưu kết quả: tải lại trang là mất. */
(function () {
  const { ICONS, VIEWS, ACT, esc, toast, bar, ic, render, BRAND } = window.CE;
  ICONS.phone = '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>';

  // [nhóm, câu hỏi, cách kiểm tra, trọng số 3/2/1, cách khắc phục]
  const Q = {
    android: [
      ['Khóa màn hình & xác thực', 'Máy có khóa màn hình bằng mã PIN 6 số trở lên, mật khẩu hoặc sinh trắc học (không dùng hình vẽ, không để trống)?', 'Cài đặt → Bảo mật → Khóa màn hình', 3, 'Đặt PIN ≥ 6 số hoặc mật khẩu, bật vân tay/khuôn mặt. Không dùng hình vẽ (dễ bị nhìn trộm qua vết tay).'],
      ['Khóa màn hình & xác thực', 'Màn hình tự khóa sau 1 phút không dùng trở xuống?', 'Cài đặt → Màn hình → Thời gian chờ màn hình', 2, 'Đặt thời gian chờ màn hình 30 giây – 1 phút.'],
      ['Khóa màn hình & xác thực', 'Đã ẩn nội dung thông báo trên màn hình khóa (mã OTP, tin nhắn không hiện khi máy đang khóa)?', 'Cài đặt → Thông báo → Thông báo trên màn hình khóa', 2, 'Chọn "Ẩn nội dung nhạy cảm" để OTP và tin nhắn không lộ khi máy bị người khác cầm.'],
      ['Khóa màn hình & xác thực', 'Tài khoản Google của máy đã bật xác minh 2 bước?', 'myaccount.google.com → Bảo mật → Xác minh 2 bước', 3, 'Bật xác minh 2 bước, ưu tiên khóa bảo mật hoặc ứng dụng xác thực thay vì SMS.'],
      ['Cập nhật', 'Bản vá bảo mật Android mới trong vòng 3 tháng gần đây?', 'Cài đặt → Giới thiệu điện thoại → Phiên bản Android → Cấp bản vá bảo mật', 3, 'Cập nhật hệ điều hành ngay. Nếu máy đã hết hỗ trợ cập nhật, cân nhắc thay máy cho công việc.'],
      ['Cập nhật', 'Đã bật tự động cập nhật ứng dụng trên Google Play?', 'Play Store → Ảnh đại diện → Cài đặt → Lựa chọn ưu tiên mạng → Tự động cập nhật ứng dụng', 2, 'Bật tự động cập nhật ứng dụng qua Wi-Fi.'],
      ['Cập nhật', 'Đã cập nhật hệ thống Google Play (Google Play system update) trong 3 tháng gần đây?', 'Cài đặt → Bảo mật và quyền riêng tư → Cập nhật hệ thống', 1, 'Vào mục Cập nhật hệ thống và cài bản Google Play system update mới nhất.'],
      ['Ứng dụng & quyền', 'Chỉ cài ứng dụng từ Google Play (đã tắt "Cài ứng dụng không rõ nguồn gốc" cho mọi ứng dụng)?', 'Cài đặt → Ứng dụng → Quyền truy cập đặc biệt → Cài ứng dụng không rõ nguồn gốc', 3, 'Tắt quyền cài APK cho trình duyệt, Zalo, Telegram, trình quản lý tệp… Không cài APK gửi qua tin nhắn (thủ đoạn lừa đảo phổ biến).'],
      ['Ứng dụng & quyền', 'Google Play Protect đang bật và quét gần đây không phát hiện ứng dụng độc hại?', 'Play Store → Ảnh đại diện → Play Protect', 3, 'Bật Play Protect, bấm Quét và gỡ mọi ứng dụng bị cảnh báo.'],
      ['Ứng dụng & quyền', 'Không có ứng dụng lạ nào được cấp quyền Trợ năng (Accessibility)?', 'Cài đặt → Hỗ trợ tiếp cận → Ứng dụng đã tải xuống', 3, 'Thu hồi quyền Trợ năng của mọi ứng dụng không cần thiết. Mã độc ngân hàng thường xin quyền này để đọc màn hình và tự bấm.'],
      ['Ứng dụng & quyền', 'Không có ứng dụng lạ được quyền quản trị thiết bị hoặc hiển thị trên ứng dụng khác?', 'Cài đặt → Bảo mật → Ứng dụng quản trị thiết bị; Quyền truy cập đặc biệt → Hiển thị trên ứng dụng khác', 2, 'Tắt quyền quản trị và quyền hiển thị chồng của các ứng dụng không rõ. Nếu không gỡ được, khởi động vào chế độ an toàn để gỡ.'],
      ['Ứng dụng & quyền', 'Đã rà quyền vị trí, camera, micro, danh bạ, SMS và chỉ cấp cho ứng dụng thật sự cần?', 'Cài đặt → Bảo mật và quyền riêng tư → Trình quản lý quyền', 2, 'Thu hồi quyền thừa; với vị trí, camera, micro chọn "Chỉ khi dùng ứng dụng".'],
      ['Ứng dụng & quyền', 'Đã gỡ các ứng dụng không còn dùng (từ 3 tháng trở lên)?', 'Play Store → Quản lý ứng dụng và thiết bị', 1, 'Gỡ ứng dụng không dùng để giảm bề mặt tấn công và dữ liệu bị thu thập.'],
      ['Hệ thống', 'Máy KHÔNG bị root và chưa mở khóa bootloader?', 'Ứng dụng ngân hàng từ chối chạy, hoặc có ứng dụng Magisk/SuperSU là dấu hiệu đã root', 3, 'Khôi phục ROM gốc và khóa lại bootloader. Máy đã root mất hầu hết cơ chế bảo vệ của Android.'],
      ['Hệ thống', 'Tùy chọn nhà phát triển và Gỡ lỗi USB đang tắt?', 'Cài đặt → Hệ thống → Tùy chọn nhà phát triển', 2, 'Tắt Gỡ lỗi USB và Tùy chọn nhà phát triển khi không lập trình.'],
      ['Hệ thống', 'Bộ nhớ máy đã được mã hóa (mặc định với máy Android 10 trở lên có đặt khóa màn hình)?', 'Cài đặt → Bảo mật → Mã hóa và thông tin xác thực', 2, 'Đặt khóa màn hình để kích hoạt mã hóa; với máy cũ, bật mã hóa thủ công.'],
      ['Mất máy & sao lưu', 'Đã bật "Tìm thiết bị" (Find My Device) để định vị và xóa máy từ xa?', 'Cài đặt → Google → Tìm thiết bị', 3, 'Bật Tìm thiết bị và thử vào android.com/find để kiểm tra.'],
      ['Mất máy & sao lưu', 'Đã bật sao lưu tự động (Google One hoặc của hãng) cho danh bạ, ảnh, dữ liệu ứng dụng?', 'Cài đặt → Google → Sao lưu', 2, 'Bật sao lưu tự động để không mất dữ liệu khi máy hỏng, mất hoặc bị mã độc tống tiền.'],
      ['Mất máy & sao lưu', 'Đã đặt mã PIN cho SIM?', 'Cài đặt → Bảo mật → Cài đặt khác → Khóa thẻ SIM', 1, 'Bật khóa SIM để kẻ trộm không lắp SIM sang máy khác nhận OTP. Ghi lại mã PUK trước khi đổi.'],
      ['Mạng & kết nối', 'Không dùng Wi-Fi công cộng không mật khẩu cho ngân hàng, email công việc (hoặc luôn dùng VPN tin cậy khi đó)?', 'Thói quen sử dụng', 2, 'Dùng 4G/5G hoặc VPN của công ty khi ở Wi-Fi công cộng; tắt tự kết nối Wi-Fi mở.'],
      ['Mạng & kết nối', 'Đã bật DNS riêng tư (Private DNS) hoặc VPN của tổ chức?', 'Cài đặt → Mạng và Internet → DNS riêng tư', 1, 'Đặt DNS riêng tư (ví dụ dns.google hoặc 1dot1dot1dot1.cloudflare-dns.com) để chống nghe lén, giả mạo DNS.'],
      ['Mạng & kết nối', 'Bluetooth, NFC tắt khi không dùng và máy không để chế độ hiển thị với mọi người?', 'Cài đặt → Thiết bị đã kết nối', 1, 'Tắt Bluetooth/NFC khi không dùng; từ chối yêu cầu ghép nối lạ.'],
      ['Thói quen', 'Không bấm link hoặc gọi lại số trong tin nhắn tự xưng ngân hàng, công an, điện lực, giao hàng…?', 'Thói quen sử dụng', 3, 'Tự gõ địa chỉ hoặc gọi tổng đài chính thức. Cơ quan chức năng không yêu cầu cài ứng dụng hay chuyển tiền qua điện thoại.'],
      ['Thói quen', 'Chưa từng cung cấp mã OTP, mật khẩu hoặc cài ứng dụng điều khiển từ xa theo yêu cầu người khác?', 'Thói quen sử dụng', 3, 'Không bao giờ đọc OTP cho ai. Nếu đã lỡ, đổi mật khẩu ngay và báo ngân hàng/bộ phận CNTT.'],
      ['Thói quen', 'Dùng trình quản lý mật khẩu, mỗi tài khoản một mật khẩu riêng?', 'Google Password Manager, Bitwarden, 1Password…', 2, 'Dùng trình quản lý mật khẩu và chạy Kiểm tra mật khẩu để đổi các mật khẩu trùng hoặc đã bị lộ.'],
    ],
    ios: [
      ['Khóa màn hình & xác thực', 'Đã đặt mật mã 6 số trở lên (hoặc mật mã chữ và số) kèm Face ID / Touch ID?', 'Cài đặt → Face ID & Mật mã', 3, 'Đổi sang mật mã 6 số hoặc chữ-số; không dùng mật mã 4 số, ngày sinh, 123456.'],
      ['Khóa màn hình & xác thực', 'Tự động khóa sau 1 phút trở xuống?', 'Cài đặt → Màn hình & Độ sáng → Tự động khóa', 2, 'Đặt Tự động khóa 30 giây – 1 phút.'],
      ['Khóa màn hình & xác thực', 'Đã tắt truy cập Trung tâm điều khiển, USB, Ví… khi máy đang khóa?', 'Cài đặt → Face ID & Mật mã → Cho phép truy cập khi bị khóa', 2, 'Tắt Trung tâm điều khiển và Phụ kiện USB khi khóa để kẻ trộm không bật chế độ máy bay chặn định vị.'],
      ['Khóa màn hình & xác thực', 'Đã ẩn bản xem trước thông báo khi máy khóa?', 'Cài đặt → Thông báo → Hiển thị bản xem trước → Khi được mở khóa', 2, 'Chọn "Khi được mở khóa" để OTP và tin nhắn không lộ trên màn hình khóa.'],
      ['Khóa màn hình & xác thực', 'Apple ID đã bật xác thực hai yếu tố?', 'Cài đặt → [Tên bạn] → Đăng nhập & Bảo mật', 3, 'Bật xác thực hai yếu tố; cân nhắc thêm khóa bảo mật vật lý.'],
      ['Khóa màn hình & xác thực', 'Đã bật Bảo vệ thiết bị bị đánh cắp (Stolen Device Protection, iOS 17.3+)?', 'Cài đặt → Face ID & Mật mã → Bảo vệ thiết bị bị đánh cắp', 3, 'Bật tính năng này để kẻ trộm biết mật mã vẫn không đổi được mật khẩu Apple ID khi máy ở nơi lạ.'],
      ['Cập nhật', 'Đang dùng phiên bản iOS mới nhất (hoặc chậm nhất 1 bản)?', 'Cài đặt → Cài đặt chung → Cập nhật phần mềm', 3, 'Cập nhật iOS ngay. Máy không còn nhận cập nhật nên thay cho công việc.'],
      ['Cập nhật', 'Đã bật tự động cập nhật iOS và Phản hồi bảo mật nhanh (Security Responses)?', 'Cài đặt → Cài đặt chung → Cập nhật phần mềm → Cập nhật tự động', 2, 'Bật cả "Cài đặt bản cập nhật iOS" và "Phản hồi bảo mật & tệp hệ thống".'],
      ['Cập nhật', 'Đã bật tự động cập nhật ứng dụng trong App Store?', 'Cài đặt → App Store → Cập nhật ứng dụng', 2, 'Bật Cập nhật ứng dụng tự động.'],
      ['Ứng dụng & quyền', 'Máy KHÔNG bị jailbreak?', 'Có ứng dụng Cydia/Sileo/unc0ver, hoặc ứng dụng ngân hàng báo thiết bị không an toàn', 3, 'Khôi phục iOS gốc qua máy tính. Máy jailbreak mất sandbox và chữ ký mã, rất dễ nhiễm mã độc.'],
      ['Ứng dụng & quyền', 'Không có hồ sơ cấu hình (Configuration Profile) hoặc quản lý thiết bị (MDM) lạ?', 'Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị', 3, 'Xóa mọi hồ sơ không do công ty cấp. Hồ sơ lạ có thể chặn bắt lưu lượng hoặc cài ứng dụng ngoài App Store.'],
      ['Ứng dụng & quyền', 'Chỉ cài ứng dụng từ App Store (không cài ứng dụng ký doanh nghiệp, TestFlight lạ)?', 'Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị → Ứng dụng doanh nghiệp', 2, 'Gỡ ứng dụng cài ngoài App Store mà không rõ nguồn.'],
      ['Ứng dụng & quyền', 'Đã rà quyền vị trí, camera, micro, ảnh, danh bạ và chỉ cấp cho ứng dụng thật sự cần?', 'Cài đặt → Quyền riêng tư & Bảo mật', 2, 'Thu hồi quyền thừa; vị trí chọn "Khi dùng ứng dụng", ảnh chọn "Ảnh được chọn".'],
      ['Ứng dụng & quyền', 'Đã chạy Kiểm tra an toàn (Safety Check) để rà người và ứng dụng được chia sẻ dữ liệu?', 'Cài đặt → Quyền riêng tư & Bảo mật → Kiểm tra an toàn', 1, 'Chạy Kiểm tra an toàn, dừng chia sẻ vị trí/dữ liệu với người hoặc ứng dụng không còn cần.'],
      ['Ứng dụng & quyền', 'Đã gỡ ứng dụng không dùng và bật "Báo cáo quyền riêng tư của ứng dụng" để theo dõi?', 'Cài đặt → Quyền riêng tư & Bảo mật → Báo cáo quyền riêng tư của ứng dụng', 1, 'Gỡ ứng dụng thừa, xem báo cáo để phát hiện ứng dụng truy cập dữ liệu bất thường.'],
      ['Mất máy & sao lưu', 'Đã bật Tìm iPhone (Find My) và Gửi vị trí sau cùng?', 'Cài đặt → [Tên bạn] → Tìm → Tìm iPhone', 3, 'Bật Tìm iPhone, Mạng Tìm và Gửi vị trí sau cùng; thử định vị tại icloud.com/find.'],
      ['Mất máy & sao lưu', 'Đã bật sao lưu iCloud (hoặc sao lưu mã hóa lên máy tính) gần đây?', 'Cài đặt → [Tên bạn] → iCloud → Sao lưu iCloud', 2, 'Bật sao lưu iCloud; với dữ liệu nhạy cảm bật thêm Bảo vệ dữ liệu nâng cao.'],
      ['Mất máy & sao lưu', 'Đã đặt mã PIN cho SIM?', 'Cài đặt → Di động → PIN của SIM', 1, 'Bật PIN SIM để kẻ trộm không lắp SIM sang máy khác nhận OTP. Ghi lại mã PUK trước khi đổi.'],
      ['Mất máy & sao lưu', 'Đã bật "Xóa dữ liệu" sau 10 lần nhập sai mật mã (nếu dữ liệu nhạy cảm và có sao lưu)?', 'Cài đặt → Face ID & Mật mã → Xóa dữ liệu', 1, 'Bật khi đã có sao lưu đầy đủ, để chống dò mật mã.'],
      ['Mạng & kết nối', 'Không dùng Wi-Fi công cộng không mật khẩu cho ngân hàng, email công việc (hoặc luôn dùng VPN tin cậy)?', 'Thói quen sử dụng', 2, 'Dùng 4G/5G hoặc VPN công ty; tắt "Hỏi để kết nối mạng" với mạng mở.'],
      ['Mạng & kết nối', 'AirDrop đặt "Chỉ danh bạ" hoặc "Nhận trong 10 phút", không để "Mọi người" thường trực?', 'Cài đặt → Cài đặt chung → AirDrop', 1, 'Chọn "Chỉ danh bạ" để tránh nhận ảnh/tệp lạ nơi đông người.'],
      ['Mạng & kết nối', 'Đã bật Địa chỉ Wi-Fi riêng tư và Giới hạn theo dõi địa chỉ IP?', 'Cài đặt → Wi-Fi → (i) cạnh mạng đang dùng', 1, 'Bật "Địa chỉ Wi-Fi riêng tư" và "Giới hạn theo dõi địa chỉ IP" cho mọi mạng.'],
      ['Thói quen', 'Không bấm link hoặc gọi lại số trong tin nhắn tự xưng ngân hàng, công an, điện lực, giao hàng…?', 'Thói quen sử dụng', 3, 'Tự gõ địa chỉ hoặc gọi tổng đài chính thức. Không cài hồ sơ cấu hình hay ứng dụng theo hướng dẫn qua điện thoại.'],
      ['Thói quen', 'Chưa từng cung cấp mã OTP, mật khẩu Apple ID hoặc mã xác minh cho người khác?', 'Thói quen sử dụng', 3, 'Không bao giờ đọc mã cho ai, kể cả người tự xưng nhân viên Apple. Nếu đã lỡ, đổi mật khẩu Apple ID ngay.'],
      ['Thói quen', 'Dùng iCloud Keychain/trình quản lý mật khẩu và đã xử lý cảnh báo "Mật khẩu bị lộ"?', 'Cài đặt → Mật khẩu → Đề xuất bảo mật (hoặc ứng dụng Mật khẩu)', 2, 'Đổi các mật khẩu bị đánh dấu trùng hoặc đã bị lộ; dùng passkey khi dịch vụ hỗ trợ.'],
    ],
  };
  const OS = { android: 'Android', ios: 'iOS (iPhone)' };
  const ANS = [['y', 'Có'], ['n', 'Chưa'], ['u', 'Không rõ']];
  const W = { 3: ['Rất quan trọng', 'bad'], 2: ['Quan trọng', 'warn'], 1: ['Nên làm', 'info'] };
  const MB = { android: { a: {}, done: false, miss: false }, ios: { a: {}, done: false, miss: false } };

  const band = p => p >= 85 ? ['An toàn tốt', 'ok', 'Thiết bị được bảo vệ tốt. Duy trì cập nhật và thói quen hiện tại.']
    : p >= 70 ? ['Khá', 'info', 'Nền tảng ổn, còn vài điểm cần khắc phục bên dưới.']
      : p >= 50 ? ['Cần cải thiện', 'warn', 'Thiết bị có lỗ hổng đáng kể. Ưu tiên xử lý các mục "Rất quan trọng".']
        : ['Nguy cơ cao', 'bad', 'Thiết bị dễ bị chiếm quyền hoặc lộ dữ liệu. Nên khắc phục ngay trước khi dùng cho công việc.'];

  function score(os) {
    const qs = Q[os], s = MB[os], groups = {};
    let got = 0, max = 0;
    qs.forEach((q, i) => {
      const g = groups[q[0]] || (groups[q[0]] = { got: 0, max: 0 });
      max += q[3]; g.max += q[3];
      if (s.a[i] === 'y') { got += q[3]; g.got += q[3]; }
    });
    return { pct: Math.round(got / max * 100), got, max, groups };
  }

  function vPick() {
    return `<div class="page"><div class="page-head"><div><h1>Chấm điểm an toàn thiết bị di động</h1>
      <p class="sub">Tự đánh giá mức an toàn khi dùng điện thoại cho học tập và công việc. Chọn hệ điều hành của máy bạn, trả lời từng câu theo đúng tình trạng hiện tại rồi nộp để xem điểm.</p></div></div>
      <div class="grid g2">${Object.keys(OS).map(k => `<section class="card stack">
        <div class="row">${ic('phone')}<h2>${OS[k]}</h2><span class="pill">${Q[k].length} câu</span></div>
        <p class="muted small">${k === 'android' ? 'Khóa màn hình, bản vá, Play Protect, quyền Trợ năng, root, cài APK, Tìm thiết bị…' : 'Mật mã, Bảo vệ thiết bị bị đánh cắp, cập nhật, hồ sơ cấu hình lạ, jailbreak, Tìm iPhone…'}</p>
        <div><a class="btn" href="#/an-toan-mobile/${k}">Bắt đầu ${ic('arrow')}</a></div></section>`).join('')}</div>
      <p class="note small">Kết quả chỉ hiển thị cho bạn và <strong>không được lưu</strong> lên hệ thống. Tải lại trang là bài làm bị xóa.</p></div>`;
  }

  function vForm(os) {
    const qs = Q[os], s = MB[os], left = qs.filter((q, i) => !s.a[i]).length;
    let last = '';
    const rows = qs.map((q, i) => {
      const head = q[0] !== last ? `<tr class="mb-grp"><th colspan="4">${esc(q[0])}</th></tr>` : ''; last = q[0];
      const miss = s.miss && !s.a[i];
      return head + `<tr class="${miss ? 'mb-miss' : ''}"><td class="num muted">${i + 1}</td>
        <td class="mb-q"><div>${esc(q[1])}</div><div class="xs muted">Kiểm tra: ${esc(q[2])}</div></td>
        <td><span class="pill ${W[q[3]][1]}">${W[q[3]][0]}</span></td>
        <td><div class="seg mb-ans" role="radiogroup" aria-label="Câu ${i + 1}">${ANS.map(a => `<button type="button" role="radio" aria-checked="${s.a[i] === a[0]}" aria-pressed="${s.a[i] === a[0]}" data-act="mbans" data-os="${os}" data-i="${i}" data-v="${a[0]}">${a[1]}</button>`).join('')}</div></td></tr>`;
    }).join('');
    return `<div class="page"><div class="page-head"><div><div class="crumb"><a href="#/an-toan-mobile">An toàn thiết bị di động</a> / ${OS[os]}</div>
      <h1>Phiếu tự đánh giá ${OS[os]}</h1><p class="sub">Trả lời "Có" nếu máy bạn đã đáp ứng đúng nội dung câu hỏi. Không chắc thì chọn "Không rõ" (tính như chưa đạt). Mục "Kiểm tra" chỉ chỗ xem trong máy.</p></div>
      <div class="row"><a class="btn ghost" href="#/an-toan-mobile/${os === 'android' ? 'ios' : 'android'}">Chuyển sang ${OS[os === 'android' ? 'ios' : 'android']}</a></div></div>
      <section class="card flush"><div class="tbl-wrap"><table class="mb-tbl"><thead><tr><th>#</th><th>Nội dung kiểm tra</th><th>Mức độ</th><th>Trả lời</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <div class="row between"><span class="muted small">${left ? `Còn <strong class="num">${left}</strong> / ${qs.length} câu chưa trả lời` : 'Đã trả lời đủ tất cả câu hỏi'}</span>
      <div class="row"><button class="btn ghost" data-act="mbreset" data-os="${os}">Xóa câu trả lời</button><button class="btn" data-act="mbsubmit" data-os="${os}">Nộp và xem điểm</button></div></div>
      <p class="note small">Kết quả không được lưu lên hệ thống, chỉ hiển thị cho bạn.</p></div>`;
  }

  function vResult(os) {
    const qs = Q[os], s = MB[os], r = score(os), b = band(r.pct);
    const fixes = qs.map((q, i) => [q, i]).filter(x => s.a[x[1]] !== 'y').sort((x, y) => y[0][3] - x[0][3] || x[1] - y[1]);
    return `<div class="page"><div class="page-head"><div><div class="crumb"><a href="#/an-toan-mobile">An toàn thiết bị di động</a> / ${OS[os]} / Kết quả</div>
      <h1>Kết quả đánh giá ${OS[os]}</h1></div>
      <div class="row"><button class="btn ghost" data-act="mbedit" data-os="${os}">Sửa câu trả lời</button><button class="btn" data-act="mbreset" data-os="${os}">${ic('refresh')}Làm lại</button></div></div>
      <section class="card mb-score"><div class="mb-big"><span class="num">${r.pct}</span><small>/100 điểm</small></div>
        <div class="stack tight grow"><div class="row"><span class="pill ${b[1]}">${b[0]}</span><span class="muted small">${qs.filter((q, i) => s.a[i] === 'y').length}/${qs.length} mục đạt · ${r.got}/${r.max} điểm trọng số</span></div>
        <div class="bar ${b[1] === 'info' ? '' : b[1]}" style="height:10px"><i style="width:${r.pct}%"></i></div><p class="small">${b[2]}</p></div></section>
      <div class="grid g2"><section class="card"><div class="card-h"><h2>Điểm theo nhóm</h2></div><div class="stack">
        ${Object.keys(r.groups).map(g => { const x = r.groups[g], p = Math.round(x.got / x.max * 100); return `<div class="stack tight"><div class="row between small"><span>${esc(g)}</span><span class="num">${p}%</span></div>${bar(p)}</div>`; }).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>Cần khắc phục <span class="pill">${fixes.length}</span></h2></div>
        ${fixes.length ? `<ol class="mb-fix">${fixes.map(([q, i]) => `<li><div class="row"><span class="pill ${W[q[3]][1]}">${W[q[3]][0]}</span><strong>${esc(q[1])}</strong></div><p class="small">${esc(q[4])}</p><p class="xs muted">${s.a[i] === 'u' ? 'Bạn chọn "Không rõ" · ' : ''}Xem tại: ${esc(q[2])}</p></li>`).join('')}</ol>` : '<p class="empty">Không còn mục nào cần khắc phục. Rất tốt!</p>'}</section></div>
      <p class="note small">Kết quả không được lưu lên hệ thống. Ghi lại điểm nếu bạn cần báo cho giảng viên.</p></div>`;
  }

  VIEWS['an-toan-mobile'] = () => {
    const arg = window.CE.arg, os = Q[arg] ? arg : '';
    document.title = 'An toàn thiết bị di động · ' + BRAND;
    return !os ? vPick() : MB[os].done ? vResult(os) : vForm(os);
  };
  Object.assign(ACT, {
    mbans(el) { const s = MB[el.dataset.os]; s.a[el.dataset.i] = el.dataset.v; render(); },
    mbreset(el) { MB[el.dataset.os] = { a: {}, done: false, miss: false }; render(); window.scrollTo(0, 0); },
    mbedit(el) { MB[el.dataset.os].done = false; render(); },
    mbsubmit(el) {
      const os = el.dataset.os, s = MB[os], left = Q[os].filter((q, i) => !s.a[i]).length;
      if (left) { s.miss = true; render(); toast(`Còn ${left} câu chưa trả lời (đã tô vàng).`); const m = document.querySelector('.mb-miss'); if (m) m.scrollIntoView({ block: 'center' }); return; }
      s.done = true; s.miss = false; render(); window.scrollTo(0, 0);
    },
  });
})();
