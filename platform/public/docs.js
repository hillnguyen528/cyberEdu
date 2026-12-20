/* Tài liệu học tập: PDF và slide bài giảng chia theo khóa xem trên trang hoặc tải bản PDF.
   Máy chủ trả nội dung đã XOR với khóa ngẫu nhiên; ở đây giải mã rồi vẽ từng trang lên canvas bằng PDF.js, kèm watermark cyberEdu.
   Muốn lưu thì dùng nút Tải PDF (api/doc-download), có kiểm tra ghi danh.
   Slide là PDF xuất từ PowerPoint, xem từng trang một (← →, toàn màn hình). Mỗi tài liệu có khung Thảo luận, bình luận gắn với số trang. */
(function () {
  const { ICONS, VIEWS, ACT, esc, toast, ic, render, BRAND, api } = window.CE;
  ICONS.doc = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>';
  ICONS.slide = '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M8 9l3 2-3 2z"/>';
  ICONS.prev = '<path d="m15 6-6 6 6 6"/>'; ICONS.next = '<path d="m9 6 6 6-6 6"/>';
  ICONS.dl = '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>';
  ICONS.full = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';

  let DOCS = null, loadingDocs = false, UP = { busy: false, open: false, file: null, kind: 'slide' };
  const load = () => {
    if (loadingDocs) return; loadingDocs = true;
    api('docs').then(d => { DOCS = d.courses; }).catch(e => { DOCS = []; toast(e.message); }).finally(() => { loadingDocs = false; render(); });
  };
  const size = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const day = t => new Date(t).toLocaleDateString('vi-VN');
  const ago = t => { const s = (Date.now() - t) / 1000; return s < 90 ? 'Vừa xong' : s < 3600 ? Math.round(s / 60) + ' phút trước' : s < 86400 ? Math.round(s / 3600) + ' giờ trước' : s < 7 * 86400 ? Math.round(s / 86400) + ' ngày trước' : day(t); };
  const initials = n => { const w = String(n || '?').trim().split(/\s+/); return ((w.length > 1 ? w[w.length - 2][0] : '') + w[w.length - 1][0]).toUpperCase(); };
  const kindName = d => d.kind === 'slide' ? 'Slide' : 'PDF';
  const hashQuery = () => new URLSearchParams(location.hash.split('?')[1] || '');

  const LF = { q: '', edit: false, f: 'all' }; // bộ lọc danh sách
  const fold = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  // "Buổi 1 · Tiêu đề" → nhãn nhỏ "Buổi 1" + tiêu đề; tiền tố ngắn trước dấu ·, –, : được tách làm nhãn.
  function splitTitle(t) { const m = String(t).match(/^(.{2,32}?)\s+[·–—:|]\s+(.+)$/); return m ? [m[1], m[2]] : ['', t]; }
  const clsOf = cid => (window.CE.ME.classes || []).filter(k => k.courseId === cid);
  const clsName = id => ((window.CE.ME.classes || []).find(k => k.id === id) || {}).name || 'lớp đã xóa';
  function readHtml(d) {
    const r = d.read; if (!r) return '';
    if (r.pct >= 90) return `<span class="dc-rp done">${ic('check')}Đã xem hết${r.pages ? ' ' + r.pages + (d.kind === 'slide' ? ' slide' : ' trang') : ''}</span>`;
    return `<span class="dc-rp"><i><b style="width:${r.pct}%"></b></i>Đã xem ${r.seen}${r.pages ? '/' + r.pages : ''} · đang ở ${d.kind === 'slide' ? 'slide' : 'trang'} ${r.p}</span>`;
  }
  function docRow(d, i, n) {
    const sl = d.kind === 'slide', [eb, title] = splitTitle(d.title), edit = LF.edit;
    return `<div class="dc-row ${sl ? 'sl' : ''}">
      <button class="dc-th" data-act="docopen" data-id="${d.id}" tabindex="-1" aria-hidden="true">
        ${d.thumb ? `<img src="api/doc-thumb?id=${d.id}&v=${d.thumb}" alt="" loading="lazy" draggable="false">` : `<span class="dc-th-ic">${ic(sl ? 'slide' : 'doc')}</span>`}
        ${d.pages ? `<span class="dc-th-n">${d.pages} ${sl ? 'slide' : 'trang'}</span>` : ''}</button>
      <button class="dc-rb" data-act="docopen" data-id="${d.id}">
        <span class="dc-eb">${esc(eb || (sl ? 'Slide' : 'Tài liệu PDF'))}${window.CE.ME.role === 'admin' ? `<span class="dc-cls">${d.classId ? esc(clsName(d.classId)) : 'Cả khóa'}</span>` : ''}</span>
        <span class="dc-rt">${esc(title)}</span>
        ${d.desc ? `<span class="dc-rd">${esc(d.desc)}</span>` : ''}
        ${readHtml(d)}${d.comments ? `<span class="dc-rm">${ic('msg')}${d.comments} bình luận</span>` : ''}</button>
      ${window.CE.ME.role === 'admin' && !edit ? `<button class="btn ghost sm dc-rdbtn" data-act="docreads" data-id="${d.id}" title="Ai đã đọc tài liệu này">${d.readers || 0}/${d.audience || 0} đã xem</button>` : ''}
      ${edit ? `<div class="dc-ed">
          <button class="icon-btn" data-act="docmv" data-id="${d.id}" data-dir="up" ${i ? '' : 'disabled'} title="Lên" aria-label="Lên">↑</button>
          <button class="icon-btn" data-act="docmv" data-id="${d.id}" data-dir="down" ${i < n - 1 ? '' : 'disabled'} title="Xuống" aria-label="Xuống">↓</button>
          <select class="dc-clsel" data-id="${d.id}" aria-label="Lớp được xem"><option value="">Cả khóa</option>${clsOf(d.courseId).map(k => `<option value="${k.id}" ${d.classId === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select>
          <button class="btn ghost sm" data-act="docedit" data-id="${d.id}">Sửa</button>
          <button class="btn danger sm" data-act="docdel" data-id="${d.id}">Xóa</button></div>`
        : `<div class="dc-acts"><a class="btn ghost dc-dl" href="api/doc-download?id=${d.id}" download title="Tải bản PDF" aria-label="Tải ${esc(d.title)} (PDF)">${ic('dl')}<span>PDF</span></a>${d.orig ? `<a class="btn ghost dc-dl dc-dlo" href="api/doc-download?id=${d.id}&fmt=orig" download title="Tải tệp PowerPoint gốc (${size(d.origSize)})" aria-label="Tải ${esc(d.title)} (${d.orig.toUpperCase()})">${ic('dl')}<span>${d.orig.toUpperCase()}</span></a>` : ''}<button class="btn ghost dc-go" data-act="docopen" data-id="${d.id}">${sl ? 'Xem slide' : 'Đọc'}</button></div>`}
    </div>`;
  }
  function uploadPanel(sel) {
    return `<section class="card dc-upc"><div class="card-h"><h2>Thêm tài liệu</h2><button class="icon-btn" data-act="docupx" aria-label="Đóng">${ic('x')}</button></div>
      <label class="dc-drop ${UP.file ? 'has' : ''}" for="dc-file"><input id="dc-file" type="file" accept="application/pdf,.pdf,.pptx,.ppt,.ppsx,.pps,.odp">
        <span class="dc-drop-ic">${ic('plus')}</span>
        <span class="dc-drop-t">${UP.file ? esc(UP.file.name) : 'Kéo thả tệp vào đây hoặc bấm để chọn'}</span>
        <span class="xs muted">${UP.file ? size(UP.file.size) + ' · bấm để đổi tệp' : 'PDF hoặc PowerPoint (.pptx, .ppt) · tối đa 60 MB'}</span></label>
      <div class="dc-upf">
        <label class="field">Tên<input id="dc-title" maxlength="120" value="${esc(UP.t || '')}" placeholder="${UP.file ? esc(UP.file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ')) : 'Để trống: lấy theo tên tệp'}"></label>
        <label class="field">Mô tả ngắn<input id="dc-desc" maxlength="300" value="${esc(UP.d || '')}" placeholder="Không bắt buộc"></label>
        <label class="field">Khóa học<select id="dc-course">${DOCS.map(c => `<option value="${c.id}" ${c.id === (UP.c || sel.id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label class="field">Lớp được xem<select id="dc-class"><option value="">Tất cả lớp của khóa</option>${clsOf(UP.c || sel.id).map(k => `<option value="${k.id}" ${UP.k === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>
        <label class="field">Cách xem<select id="dc-kind"><option value="slide" ${UP.kind === 'slide' ? 'selected' : ''}>Slide: từng trang, trình chiếu</option><option value="pdf" ${UP.kind === 'pdf' ? 'selected' : ''}>Tài liệu: cuộn đọc liên tục</option></select></label>
      </div>
      <div class="row between dc-upa"><span class="xs muted">PowerPoint được tự chuyển sang PDF. Học viên xem trực tuyến, thảo luận theo trang, tải được bản PDF và tệp PowerPoint gốc.</span>
        <div class="row"><button class="btn ghost" data-act="docupx">Hủy</button><button class="btn" data-act="docup" ${UP.busy ? 'disabled' : ''}>${UP.busy ? esc(UP.busy) : 'Tải lên'}</button></div></div></section>`;
  }
  function paintList() { const el = document.getElementById('dc-res'); if (el) el.innerHTML = listHtml(); }
  let LCTX = null;
  const pctOf = d => d.read ? Math.min(100, d.read.pct) : 0;
  // Thẻ tài liệu: ảnh bìa 16:9 (số trang + thanh đã đọc), nhãn buổi, tiêu đề 2 dòng, dòng trạng thái và nút mở/tải gọn.
  function docCard(d, admin) {
    const sl = d.kind === 'slide', [eb, title] = splitTitle(d.title), r = d.read, p = pctOf(d);
    const st = admin ? `<button class="dc-cst" data-act="docreads" data-id="${d.id}" title="Ai đã đọc tài liệu này">${ic('users')}<span><b>${d.readers || 0}</b>/${d.audience || 0} đã mở</span></button>`
      : !r ? '<span class="dc-cst">Chưa mở</span>' : p >= 90 ? `<span class="dc-cst ok">${ic('check')}Đã xem hết</span>` : `<span class="dc-cst acc">Đang đọc · ${sl ? 'slide' : 'trang'} ${r.p}${r.pages ? '/' + r.pages : ''}</span>`;
    return `<article class="dc-card ${sl ? 'sl' : 'pdf'}">
      <button class="dc-cth" data-act="docopen" data-id="${d.id}" aria-label="Mở ${esc(d.title)}">${d.thumb ? `<img src="api/doc-thumb?id=${d.id}&v=${d.thumb}" alt="" loading="lazy" draggable="false">` : `<span class="dc-th-ic">${ic(sl ? 'slide' : 'doc')}</span>`}
        <span class="dc-cbadge">${ic(sl ? 'slide' : 'doc')}${d.pages ? d.pages + (sl ? ' slide' : ' trang') : kindName(d)}</span>${!admin && r ? `<i class="dc-cbar"><b style="width:${p}%"></b></i>` : ''}</button>
      <div class="dc-cb"><span class="dc-eb">${esc(eb || (sl ? 'Bài giảng' : 'Tài liệu PDF'))}${admin ? `<span class="dc-cls">${d.classId ? esc(clsName(d.classId)) : 'Cả khóa'}</span>` : ''}</span>
        <button class="dc-ct" data-act="docopen" data-id="${d.id}" title="${esc(d.title)}">${esc(title)}</button>
        ${d.desc ? `<p class="dc-cd">${esc(d.desc)}</p>` : ''}
        <div class="dc-cf">${st}${d.comments ? `<span class="dc-cst">${ic('msg')}${d.comments}</span>` : ''}<span class="grow"></span>
          <a class="icon-btn" href="api/doc-download?id=${d.id}" download title="Tải PDF" aria-label="Tải ${esc(d.title)} (PDF)">${ic('dl')}</a>${d.orig ? `<a class="icon-btn dc-orig" href="api/doc-download?id=${d.id}&fmt=orig" download title="Tải tệp ${d.orig.toUpperCase()} gốc (${size(d.origSize)})" aria-label="Tải ${esc(d.title)} (${d.orig.toUpperCase()})">${d.orig.toUpperCase()}</a>` : ''}</div></div></article>`;
  }
  function listHtml() {
    const { sel, admin } = LCTX, q = fold(LF.q).trim();
    if (!sel.docs.length) return `<div class="card dc-empty"><span class="dc-th-ic">${ic('doc')}</span><h3>Khóa này chưa có tài liệu</h3><p class="muted small">${admin ? 'Tải slide PowerPoint hoặc PDF lên để học viên xem và thảo luận.' : 'Giảng viên sẽ đăng slide và tài liệu tại đây.'}</p>${admin && !UP.open ? `<button class="btn" data-act="docupo">${ic('plus')}Thêm tài liệu đầu tiên</button>` : ''}</div>`;
    const all = sel.docs, F = { all: () => true, todo: d => pctOf(d) < 90, slide: d => d.kind === 'slide', pdf: d => d.kind !== 'slide' };
    const hit = d => (!q || fold(d.title + ' ' + d.desc).includes(q)) && (LF.edit || (F[LF.f] || F.all)(d));
    if (LF.edit) return `<p class="xs muted" style="margin:0 0 8px">Chế độ sắp xếp: đổi thứ tự, lớp được xem, sửa hoặc xóa từng tài liệu. Bấm <b>Xong</b> khi hoàn tất.</p><div class="card flush dc-rows">${all.filter(hit).map(d => docRow(d, all.indexOf(d), all.length)).join('')}</div>`;
    const sec = (h, list) => list.length ? `<section class="dc-sec"><h2>${h}<span>${list.length}</span></h2><div class="dc-grid">${list.map(d => docCard(d, admin)).join('')}</div></section>` : '';
    const out = sec('Bài giảng', all.filter(d => d.kind === 'slide' && hit(d))) + sec('Tài liệu tham khảo', all.filter(d => d.kind !== 'slide' && hit(d)));
    return out || `<div class="card dc-empty"><p class="muted">${q ? `Không có tài liệu khớp "${esc(LF.q)}".` : LF.f === 'todo' ? 'Bạn đã xem hết mọi tài liệu.' : 'Không có tài liệu nào.'}</p></div>`;
  }

  VIEWS['tai-lieu'] = () => {
    document.title = 'Tài liệu học tập · ' + BRAND;
    const ME = window.CE.ME, admin = ME.role === 'admin';
    const head = (extra) => `<div class="page-head"><div><h1>Tài liệu học tập</h1><p class="sub">${extra || 'Slide bài giảng và tài liệu PDF, xem trực tuyến và thảo luận theo từng trang.'}</p></div>`;
    if (DOCS === null) { load(); return `<div class="page">${head()}</div><div class="card empty">Đang tải tài liệu…</div></div>`; }
    if (!DOCS.length) return `<div class="page">${head()}</div><div class="card empty">Bạn chưa được ghi danh vào khóa học nào.</div></div>`;
    const cur = (window.CE.curCourse() || {}).id;
    const sel = (admin && DOCS.find(c => c.id === window.CE.arg)) || DOCS.find(c => c.id === cur) || DOCS[0];
    // Liên kết từ thông báo: #/tai-lieu/<khóa>?doc=<id>&p=<trang>&c=<bình luận> mở thẳng trình xem.
    const hq = hashQuery(), deep = hq.get('doc') && find(hq.get('doc'));
    if (deep) { history.replaceState(null, '', '#/tai-lieu/' + deep.courseId); setTimeout(() => openViewer(deep, { page: +hq.get('p') || 0, c: hq.get('c') || '' }), 0); }
    LCTX = { sel, admin }; if (admin) setTimeout(backfill, 300);
    const D0 = sel.docs, nS = D0.filter(d => d.kind === 'slide').length, me = window.CE.curClass();
    const tile = (icn, k, v, d, color) => `<div class="tile"><span class="k">${ic(icn)}${k}</span><span class="v" ${color ? `style="color:var(--${color})"` : ''}>${v}</span><span class="d">${d}</span></div>`;
    let tiles = '';
    if (D0.length && admin) { const aud = D0.reduce((a, d) => a + (d.audience || 0), 0), opened = D0.reduce((a, d) => a + (d.readers || 0), 0), cm = D0.reduce((a, d) => a + (d.comments || 0), 0), none = D0.filter(d => !d.readers).length;
      tiles = tile('doc', 'Tài liệu', D0.length, `${nS} bài giảng · ${D0.length - nS} tài liệu PDF`) + tile('users', 'Lượt mở', `${opened}<small>/${aud}</small>`, `${aud ? Math.round(opened / aud * 100) : 0}% học viên được giao đã mở`, aud && opened / aud < .3 ? 'warn' : '') + tile('clock', 'Chưa ai mở', none, 'tài liệu', none ? 'warn' : '') + tile('msg', 'Bình luận', cm, 'thảo luận theo trang'); }
    else if (D0.length) { const done = D0.filter(d => pctOf(d) >= 90).length, reading = D0.filter(d => d.read && pctOf(d) < 90).length, avg = Math.round(D0.reduce((a, d) => a + pctOf(d), 0) / D0.length);
      tiles = tile('check', 'Đã xem hết', `${done}<small>/${D0.length}</small>`, 'tài liệu', done === D0.length ? 'ok' : '') + tile('doc', 'Đang đọc', reading, 'mở rồi, chưa xem hết') + tile('clock', 'Chưa mở', D0.length - done - reading, 'tài liệu') + tile('target', 'Tiến độ', avg + '%', 'tổng số trang đã xem', avg >= 80 ? 'ok' : ''); }
    const filt = [['all', 'Tất cả', D0.length], ...(admin ? [] : [['todo', 'Chưa xem hết', D0.filter(d => pctOf(d) < 90).length]]), ['slide', 'Bài giảng', nS], ['pdf', 'Tài liệu PDF', D0.length - nS]].filter(f => f[0] === 'all' || f[2]);
    const bar = D0.length ? `<div class="dc-fbar">${LF.edit ? '' : `<div class="seg" role="group" aria-label="Lọc">${filt.map(f => `<button data-act="docf" data-v="${f[0]}" aria-pressed="${LF.f === f[0]}">${f[1]} <span class="num muted">${f[2]}</span></button>`).join('')}</div>`}
      <label class="dc-search">${ic('search')}<input id="dc-q" type="search" placeholder="Tìm bài giảng, tài liệu…" value="${esc(LF.q)}" aria-label="Tìm tài liệu"></label></div>` : '';
    return `<div class="page">${head(`${!admin && me ? `Lớp <strong>${esc(me.name)}</strong> · ` : ''}Khóa <strong>${esc(sel.name)}</strong> · slide bài giảng và tài liệu, xem trực tuyến và thảo luận theo từng trang.`)}
      ${admin ? `<div class="row">${D0.length ? `<button class="btn ghost ${LF.edit ? 'on' : ''}" data-act="docedm" aria-pressed="${!!LF.edit}">${LF.edit ? 'Xong' : 'Sắp xếp / sửa'}</button>` : ''}${UP.open ? '' : `<button class="btn" data-act="docupo">${ic('plus')}Thêm tài liệu</button>`}</div>` : ''}</div>
      ${admin && UP.open ? uploadPanel(sel) : ''}${tiles ? `<div class="grid g4">${tiles}</div>` : ''}${bar}<div id="dc-res">${listHtml()}</div></div>`;
  };

  /* ---------- tải PDF và ảnh thu nhỏ ---------- */
  async function fetchPdf(id) {
    const [lib, r] = await Promise.all([pdfjs(), fetch('api/doc?id=' + encodeURIComponent(id), { credentials: 'same-origin', cache: 'no-store' })]);
    if (!r.ok) { let m = 'Không mở được tài liệu.'; try { m = (await r.json()).error || m; } catch (e) {} throw new Error(m); }
    const key = Uint8Array.from(atob(r.headers.get('X-Doc-Key') || ''), c => c.charCodeAt(0)), data = new Uint8Array(await r.arrayBuffer());
    for (let i = 0; i < data.length; i++) data[i] ^= key[i & 31];
    return lib.getDocument({ data, isEvalSupported: false, standardFontDataUrl: 'vendor/pdfjs/standard_fonts/' }).promise;
  }
  // Vẽ trang 1 rộng 480px thành JPEG, gửi lên máy chủ; cập nhật luôn số trang nếu chưa có.
  async function makeThumb(d, pdf) {
    const page = await pdf.getPage(1), base = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 480 / base.width });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.min(Math.round(vp.height), 900);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: g, viewport: vp }).promise;
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.8));
    const r = await fetch('api/admin/doc-thumb?id=' + encodeURIComponent(d.id), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob, credentials: 'same-origin' });
    if (!r.ok) throw new Error('thumb'); d.thumb = (await r.json()).thumb;
    if (!d.pages) { d.pages = pdf.numPages; api('admin/doc', { id: d.id, action: 'pages', pages: pdf.numPages }).catch(() => {}); }
  }
  const tried = new Set(); let filling = false;
  async function backfill() { // tạo ảnh thu nhỏ còn thiếu, lần lượt từng tệp, chỉ khi giảng viên mở trang
    if (filling || !DOCS || window.CE.ME.role !== 'admin') return; filling = true;
    try {
      for (;;) {
        const d = DOCS.flatMap(c => c.docs).find(x => !x.thumb && !tried.has(x.id)); if (!d) break; tried.add(d.id);
        let pdf; try { pdf = await fetchPdf(d.id); await makeThumb(d, pdf); paintList(); } catch (e) {} finally { pdf && pdf.destroy(); }
      }
    } finally { filling = false; }
  }

  /* ---------- trình xem ---------- */
  let pdfjsP = null;
  const pdfjs = () => pdfjsP || (pdfjsP = import('./vendor/pdfjs/pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.mjs'; return m; }));
  let V = null; // {el, d, doc, scale, obs, cur, side, C:{items, reply, draft, rdraft, only, armed}}
  const isSlide = () => V && V.d.kind === 'slide';
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);

  // "Tiếp tục học" trên Trang lớp: nhớ tài liệu và trang đang xem gần nhất (theo từng khóa).
  function remember(d, page) { try { const m = JSON.parse(localStorage.getItem('th-last') || '{}'); m[d.courseId] = { id: d.id, title: d.title, kind: d.kind, thumb: d.thumb || 0, pages: d.pages || 0, page: page || 1, t: Date.now() }; localStorage.setItem('th-last', JSON.stringify(m)); } catch (e) {} }
  function closeViewer() {
    if (!V) return; remember(V.d, V.cur); flushRead(); try { V.obs && V.obs.disconnect(); V.ro && V.ro.disconnect(); V.doc && V.doc.destroy(); } catch (e) {}
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    V.el.remove(); document.body.classList.remove('dc-lock'); document.removeEventListener('keydown', onKey, true); V = null;
  }
  function onKey(e) {
    const k = e.key.toLowerCase();
    if (typing(e)) { if (k === 'escape') { e.preventDefault(); e.stopPropagation(); e.target.blur(); } return; }
    if (k === 'escape') { e.preventDefault(); e.stopPropagation(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else closeViewer(); return; }
    if (!V || !V.doc || e.ctrlKey || e.metaKey || e.altKey) return;
    const step = { arrowright: 1, arrowdown: 1, pagedown: 1, ' ': 1, arrowleft: -1, arrowup: -1, pageup: -1 }[k];
    if (isSlide() && step) { e.preventDefault(); e.stopPropagation(); go(V.cur + step); }
    else if (isSlide() && k === 'home') { e.preventDefault(); go(1); } else if (isSlide() && k === 'end') { e.preventDefault(); go(V.doc.numPages); }
    else if (k === 'f' && isSlide()) { e.preventDefault(); fullscreen(); }
  }
  function mark(ME) {
    const t = 'cyberEdu';
    return `<div class="dc-wm" aria-hidden="true">${Array.from({ length: 24 }, () => `<span>${t}</span>`).join('')}</div>`;
  }
  async function paint(wrap, scale) {
    if (!V || wrap.dataset.done) return; wrap.dataset.done = '1';
    const page = await V.doc.getPage(+wrap.dataset.n), vp = page.getViewport({ scale: scale || V.scale }), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width * dpr); cv.height = Math.floor(vp.height * dpr);
    cv.style.width = vp.width + 'px'; cv.style.height = vp.height + 'px';
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
    wrap.querySelector('canvas') && wrap.querySelector('canvas').remove(); wrap.prepend(cv);
  }
  const box = () => V.el.querySelector('.dc-pages');
  // Lưu tiến độ đọc lên máy chủ: gom các trang đã xem, gửi sau 3 giây đứng yên hoặc khi đóng.
  function track() { if (!V || !V.doc || window.CE.ME.role === 'admin') return; (V.seen = V.seen || new Set()).add(V.cur); clearTimeout(V.tk); V.tk = setTimeout(flushRead, 3000); }
  function flushRead() { if (!V || !V.seen || !V.seen.size) return; clearTimeout(V.tk); const d = V.d, seen = [...V.seen]; V.seen.clear();
    window.CE.api('doc-progress', { id: d.id, page: V.cur, pages: V.doc.numPages, seen }).then(r => { const x = DOCS && find(d.id); if (x && r.read) x.read = r.read; }).catch(() => {}); }
  const counter = () => { track(); const c = V.el.querySelector('.dc-cur'); if (c) c.textContent = `${V.cur} / ${V.doc.numPages}`; const s = V.el.querySelector('.dc-pgnow'); if (s) s.textContent = V.cur; if (V.C.only && V.C.items) paintSide(); };

  /* PDF: cuộn liên tục, trang hiện tại = trang có phần trên gần đầu khung nhìn nhất */
  async function layoutScroll() {
    const b = box(); b.innerHTML = ''; V.obs && V.obs.disconnect();
    V.obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) paint(e.target); }), { root: b, rootMargin: '600px 0px' });
    const ME = window.CE.ME, vp = V.first.getViewport({ scale: V.scale });
    for (let n = 1; n <= V.doc.numPages; n++) {
      const w = document.createElement('div'); w.className = 'dc-page'; w.dataset.n = n; w.style.width = vp.width + 'px'; w.style.height = vp.height + 'px';
      w.innerHTML = mark(ME) + `<span class="dc-pn">${n}/${V.doc.numPages}</span>`; b.appendChild(w); V.obs.observe(w);
    }
    V.el.querySelector('.dc-zoom').textContent = Math.round(V.scale * 100) + '%';
    b.onscroll = () => { const top = b.getBoundingClientRect().top + 80; let cur = 1; for (const w of b.children) { if (w.getBoundingClientRect().top <= top) cur = +w.dataset.n; else break; } if (cur !== V.cur) { V.cur = cur; counter(); } };
  }
  /* Slide: một trang, vừa khít khung (cả rộng lẫn cao) */
  async function layoutSlide() {
    const b = box(), n = V.cur, page = await V.doc.getPage(n); if (!V || V.cur !== n) return;
    const base = page.getViewport({ scale: 1 }), s = Math.max(0.2, Math.min((b.clientWidth - 24) / base.width, (b.clientHeight - 24) / base.height)), vp = page.getViewport({ scale: s });
    const w = document.createElement('div'); w.className = 'dc-page'; w.dataset.n = n; w.style.width = vp.width + 'px'; w.style.height = vp.height + 'px';
    w.innerHTML = mark(window.CE.ME); await paint(w, s); if (!V || V.cur !== n) return;
    b.innerHTML = ''; b.appendChild(w); counter();
    V.el.querySelector('[data-act="docgo"][data-z="-1"]').disabled = n <= 1; V.el.querySelector('[data-act="docgo"][data-z="1"]').disabled = n >= V.doc.numPages;
  }
  function go(n) {
    if (!V || !V.doc) return; n = Math.max(1, Math.min(V.doc.numPages, n | 0));
    if (isSlide()) { if (n !== V.cur) { V.cur = n; layoutSlide(); } return; }
    const w = box().querySelector(`.dc-page[data-n="${n}"]`); if (w) { box().scrollTop = w.offsetTop - 12; V.cur = n; counter(); }
  }
  function fullscreen() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else V.el.requestFullscreen && V.el.requestFullscreen().catch(() => toast('Trình duyệt không cho bật toàn màn hình.')); }

  async function openViewer(d, opt) {
    opt = opt || {}; closeViewer();
    const slide = d.kind === 'slide', el = document.createElement('div'); el.className = 'dc-viewer' + (slide ? ' slide' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', d.title);
    el.innerHTML = `<div class="dc-bar"><span class="pill ${slide ? 'acc' : ''}">${kindName(d)}</span><strong class="dc-t">${esc(d.title)}</strong><span class="grow"></span>
      ${slide ? `<button class="btn ghost sm" data-act="docgo" data-z="-1" aria-label="Slide trước">${ic('prev')}</button><span class="dc-cur num">…</span><button class="btn ghost sm" data-act="docgo" data-z="1" aria-label="Slide sau">${ic('next')}</button>
        <button class="btn ghost sm dc-hide-sm" data-act="docfull" title="Toàn màn hình (F)">${ic('full')}</button>`
      : `<span class="dc-cur num dc-hide-sm">…</span><button class="btn ghost sm" data-act="doczoom" data-z="-1" aria-label="Thu nhỏ">−</button><span class="dc-zoom num">…</span><button class="btn ghost sm" data-act="doczoom" data-z="1" aria-label="Phóng to">+</button>`}
      <a class="btn ghost sm" href="api/doc-download?id=${d.id}" download title="Tải bản PDF">${ic('dl')}<span class="dc-hide-sm">PDF</span></a>
      ${d.orig ? `<a class="btn ghost sm dc-hide-sm" href="api/doc-download?id=${d.id}&fmt=orig" download title="Tải tệp PowerPoint gốc">${ic('dl')}<span>${esc(d.orig.toUpperCase())}</span></a>` : ''}
      <button class="btn ghost sm dc-side-t" data-act="docside" aria-pressed="false">${ic('msg')}<span>Thảo luận</span><span class="pill dc-ncm">${d.comments || 0}</span></button>
      <button class="btn sm" data-act="docclose">${ic('x')}<span class="dc-hide-sm">Đóng</span></button></div>
      <div class="dc-body"><div class="dc-pages"><div class="dc-msg">Đang tải ${slide ? 'slide' : 'tài liệu'}…</div></div><aside class="dc-side" aria-label="Thảo luận"></aside></div>`;
    el.querySelector('.dc-pages').addEventListener('click', e => { if (isSlide() && V.doc && !e.target.closest('button')) { const r = e.currentTarget.getBoundingClientRect(); go(V.cur + (e.clientX - r.left < r.width / 3 ? -1 : 1)); } });
    document.body.appendChild(el); document.body.classList.add('dc-lock'); document.addEventListener('keydown', onKey, true);
    V = { el, d, id: d.id, scale: 1, obs: null, cur: 1, side: false, C: { items: null, reply: '', draft: '', rdraft: '', only: false, armed: '', hl: opt.c || '' } };
    remember(d, opt.page || 1); setSide(opt.c ? true : window.innerWidth >= 1100);
    loadComments();
    try {
      const pdf = await fetchPdf(d.id);
      if (!V || V.el !== el) { pdf.destroy(); return; }
      V.doc = pdf;
      const p1 = await V.doc.getPage(1); V.first = p1;
      V.cur = Math.max(1, Math.min(V.doc.numPages, opt.page || 1));
      if (slide) { await layoutSlide(); let t; V.ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => V && V.doc && layoutSlide(), 120); }); V.ro.observe(box()); }
      else { const fit = (box().clientWidth - 32) / p1.getViewport({ scale: 1 }).width; V.scale = Math.max(0.5, Math.min(1.6, Math.round(fit * 10) / 10)); await layoutScroll(); if (V.cur > 1) go(V.cur); else counter(); }
      paintSide();
      const ME = window.CE.ME;
      if (ME.role === 'admin' && !d.thumb) { tried.add(d.id); makeThumb(d, V.doc).catch(() => {}); }
      else if (ME.role === 'admin' && !d.pages) { d.pages = V.doc.numPages; api('admin/doc', { id: d.id, action: 'pages', pages: V.doc.numPages }).catch(() => {}); }
    } catch (e) { if (V && V.el === el) box().innerHTML = `<div class="dc-msg">${esc(e.message)}</div>`; }
  }

  /* ---------- thảo luận ---------- */
  function setSide(on) {
    V.side = on; V.el.classList.toggle('side-on', on);
    const t = V.el.querySelector('.dc-side-t'); t.setAttribute('aria-pressed', String(on)); t.classList.toggle('on', on);
    if (on) paintSide();
  }
  function loadComments() {
    const id = V.id; api('doc-comments?id=' + encodeURIComponent(id)).then(r => { if (!V || V.id !== id) return; V.C.items = r.items; paintSide(); }).catch(e => toast(e.message));
  }
  function paintSide() {
    if (!V) return; const C = V.C, el = V.el.querySelector('.dc-side'), ME = window.CE.ME, admin = ME.role === 'admin', unit = isSlide() ? 'Slide' : 'Trang';
    const n = (C.items || []).filter(c => !c.del).length; V.el.querySelector('.dc-ncm').textContent = n;
    const dd = find(V.id); if (dd) dd.comments = n;
    if (!V.side) return;
    const keep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : '', sel = keep && document.activeElement.selectionStart;
    if (!C.items) { el.innerHTML = `<div class="dc-sh"><h2>Thảo luận</h2><button class="icon-btn" data-act="docside" aria-label="Ẩn thảo luận">${ic('x')}</button></div><p class="muted small dc-spad">Đang tải bình luận…</p>`; return; }
    const all = C.items, tops = all.filter(c => !c.parent && (!C.only || c.page === V.cur)).sort((a, b) => (a.page || 1e9) - (b.page || 1e9) || b.t - a.t), kids = id => all.filter(c => c.parent === id).sort((a, b) => a.t - b.t);
    const one = (c, kid) => `<div class="cmt ${kid ? 'kid' : ''}" id="dcc-${c.id}"><span class="avatar">${c.del ? '' : esc(initials(c.name))}</span><div class="grow">
      ${c.del ? '<p class="muted small"><em>Bình luận đã bị xóa.</em></p>' : `<div class="cmt-h">${!kid && c.page ? `<button class="pill acc dc-pg" data-act="docgo" data-n="${c.page}" title="Tới ${unit.toLowerCase()} ${c.page}">${unit} ${c.page}</button>` : ''}<strong>${esc(c.name)}</strong>${c.role === 'admin' ? '<span class="pill acc">Giảng viên</span>' : ''}<span class="xs muted">${ago(c.t)}</span></div><p class="cmt-t">${esc(c.text)}</p>
      <div class="cmt-a">${kid ? '' : `<button data-act="dcreply" data-id="${c.id}">Trả lời</button>`}${c.mine || admin ? `<button data-act="dcdel" data-id="${c.id}">${C.armed === c.id ? 'Bấm lần nữa để xóa' : 'Xóa'}</button>` : ''}</div>`}
      ${kid ? '' : kids(c.id).map(k => one(k, true)).join('')}
      ${!kid && C.reply === c.id ? `<div class="cmt-form"><textarea id="dc-r" rows="2" maxlength="2000" placeholder="Viết câu trả lời…" aria-label="Trả lời bình luận">${esc(C.rdraft)}</textarea><div class="row"><button class="btn sm" data-act="dcsend" data-parent="${c.id}">Gửi</button><button class="btn ghost sm" data-act="dcreply" data-id="">Hủy</button></div></div>` : ''}</div></div>`;
    el.innerHTML = `<div class="dc-sh"><h2>Thảo luận <span class="muted num" style="font-weight:400">${n}</span></h2><button class="icon-btn" data-act="docside" aria-label="Ẩn thảo luận">${ic('x')}</button></div>
      <div class="dc-spad"><div class="cmt-form"><textarea id="dc-n" rows="3" maxlength="2000" placeholder="${admin ? 'Viết bình luận hoặc giải đáp…' : `Hỏi hoặc ghi chú về ${unit.toLowerCase()} đang xem…`}" aria-label="Viết bình luận">${esc(C.draft)}</textarea>
        <div class="row between"><label class="xs muted row" style="gap:6px"><input type="checkbox" id="dc-pgon" ${C.nopage ? '' : 'checked'}>Gắn với ${unit.toLowerCase()} <b class="dc-pgnow">${V.cur}</b></label><button class="btn sm" data-act="dcsend" data-parent="">${ic('msg')}Gửi</button></div></div>
        <div class="dc-filter" role="group" aria-label="Lọc bình luận"><button class="${C.only ? '' : 'on'}" data-act="dconly" data-v="0">Tất cả</button><button class="${C.only ? 'on' : ''}" data-act="dconly" data-v="1">${unit} này</button></div>
        <div class="cmt-list">${tops.map(c => one(c, false)).join('') || `<p class="muted small">${C.only ? `Chưa có bình luận cho ${unit.toLowerCase()} này.` : 'Chưa có bình luận. Hãy là người đầu tiên đặt câu hỏi.'}</p>`}</div></div>`;
    if (keep) { const f = document.getElementById(keep); if (f) { f.focus(); if (sel != null) try { f.selectionStart = f.selectionEnd = sel; } catch (e) {} } }
    if (C.hl) { const t = document.getElementById('dcc-' + C.hl); if (t) { t.classList.add('hl'); t.scrollIntoView({ block: 'center' }); C.hl = ''; } }
  }
  document.addEventListener('input', e => { if (!V) return; if (e.target.id === 'dc-n') V.C.draft = e.target.value; else if (e.target.id === 'dc-r') V.C.rdraft = e.target.value; else if (e.target.id === 'dc-pgon') V.C.nopage = !e.target.checked; });
  // Chọn tệp (bấm hoặc kéo thả): giữ trong UP.file, chỉ cập nhật ô thả tệp để không mất các trường đã gõ.
  function pickFile(f) {
    if (!f) return; UP.file = f;
    const drop = document.querySelector('.dc-drop'); if (!drop) return; drop.classList.add('has');
    drop.querySelector('.dc-drop-t').textContent = f.name; drop.querySelector('.xs').textContent = size(f.size) + ' · bấm để đổi tệp';
    const t = document.getElementById('dc-title'); if (t) t.placeholder = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
    const k = document.getElementById('dc-kind'); if (k && /\.(pptx?|ppsx?|odp)$/i.test(f.name)) k.value = 'slide';
  }
  document.addEventListener('change', e => {
    if (V && e.target.id === 'dc-pgon') V.C.nopage = !e.target.checked;
    if (e.target.id === 'dc-file') pickFile(e.target.files[0]);
    if (e.target.id === 'dc-kind') UP.kind = e.target.value;
    if (e.target.id === 'dc-class') UP.k = e.target.value;
    if (e.target.id === 'dc-course') { const g = id => (document.getElementById(id) || {}).value; UP.t = g('dc-title'); UP.d = g('dc-desc'); UP.c = e.target.value; UP.k = ''; window.CE.render(); }
    if (e.target.classList && e.target.classList.contains('dc-clsel')) window.CE.api('admin/doc', { id: e.target.dataset.id, action: 'class', classId: e.target.value })
      .then(() => { window.CE.toast(e.target.value ? 'Chỉ lớp đã chọn thấy tài liệu này.' : 'Cả khóa thấy tài liệu này.'); DOCS = null; window.CE.render(); }).catch(x => window.CE.toast(x.message));
  });
  document.addEventListener('input', e => { if (e.target.id === 'dc-q') { LF.q = e.target.value; paintList(); } });
  document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('.dc-drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
  document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('.dc-drop'); if (d) d.classList.remove('over'); });
  document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('.dc-drop'); if (d) { e.preventDefault(); d.classList.remove('over'); pickFile(e.dataTransfer.files[0]); } });

  const find = id => DOCS && DOCS.flatMap(c => c.docs).find(x => x.id === id);
  Object.assign(ACT, {
    docupo() { Object.assign(UP, { open: true, file: null, t: '', d: '', c: '' }); render(); const d = document.querySelector('.dc-upc'); if (d) d.scrollIntoView({ block: 'nearest' }); },
    docupx() { if (UP.busy) return; UP.open = false; UP.file = null; render(); },
    docedm() { LF.edit = !LF.edit; render(); },
    docf(el) { LF.f = el.dataset.v; render(); },
    docopen(el) { const d = find(el.dataset.id); if (d) openViewer(d, d.read && d.read.pct < 90 && d.read.p > 1 ? { page: d.read.p } : {}); },
    docclose() { closeViewer(); },
    docside() { if (V) setSide(!V.side); },
    docfull() { if (V) fullscreen(); },
    docgo(el) { if (!V || !V.doc) return; if (el.dataset.n) { go(+el.dataset.n); if (window.innerWidth < 900) setSide(false); } else go(V.cur + +el.dataset.z); },
    doczoom(el) { if (!V || !V.doc) return; const cur = V.cur; V.scale = Math.max(0.5, Math.min(3, Math.round((V.scale + 0.2 * +el.dataset.z) * 10) / 10)); layoutScroll().then(() => go(cur)); },
    dconly(el) { if (!V) return; V.C.only = el.dataset.v === '1'; paintSide(); },
    dcreply(el) { if (!V) return; V.C.reply = el.dataset.id || ''; V.C.rdraft = ''; paintSide(); const f = document.getElementById('dc-r'); if (f) f.focus(); },
    async dcsend(el) {
      if (!V) return; const C = V.C, parent = el.dataset.parent || '', ta = document.getElementById(parent ? 'dc-r' : 'dc-n'), text = ta ? ta.value.trim() : '';
      if (!text) return toast('Hãy nhập nội dung.');
      el.disabled = true; const id = V.id;
      try {
        const r = await api('doc-comment', { id, text, parent, page: parent || C.nopage ? 0 : V.cur });
        if (!V || V.id !== id) return; C.items = (C.items || []).concat(r.item); if (parent) { C.reply = ''; C.rdraft = ''; } else C.draft = '';
        if (document.activeElement) document.activeElement.blur(); C.hl = r.item.id; paintSide(); toast('Đã gửi bình luận');
      } catch (e) { toast(e.message); el.disabled = false; }
    },
    async dcdel(el) {
      if (!V) return; const C = V.C, id = el.dataset.id;
      if (C.armed !== id) { C.armed = id; paintSide(); setTimeout(() => { if (V && V.C.armed === id) { V.C.armed = ''; paintSide(); } }, 4000); return; }
      C.armed = ''; try { await api('comment/delete', { id }); toast('Đã xóa bình luận'); loadComments(); } catch (e) { toast(e.message); paintSide(); }
    },
    async docup() {
      const f = UP.file, course = document.getElementById('dc-course').value, kind = document.getElementById('dc-kind').value, cls = document.getElementById('dc-class').value;
      if (!f) return toast('Hãy chọn tệp PDF hoặc PowerPoint.');
      const ext = (f.name.match(/\.([a-z0-9]+)$/i) || [])[1] || '', office = /^(pptx?|ppsx?|odp)$/i.test(ext);
      if (/^key$/i.test(ext)) return toast('Tệp Keynote: hãy xuất ra PDF hoặc PowerPoint trước.');
      if (!office && !/^pdf$/i.test(ext)) return toast('Chỉ nhận PDF hoặc PowerPoint (.pptx, .ppt).');
      if (f.size > 60 * 1048576) return toast('Tệp quá lớn (tối đa 60 MB).');
      const title = document.getElementById('dc-title').value.trim() || f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
      const q = new URLSearchParams({ course, class: cls, kind: office ? 'slide' : kind, ext: ext.toLowerCase(), title, desc: document.getElementById('dc-desc').value.trim() });
      Object.assign(UP, { t: document.getElementById('dc-title').value, d: document.getElementById('dc-desc').value, c: course, kind: office ? 'slide' : kind });
      UP.busy = office ? 'Đang tải lên và chuyển sang PDF…' : 'Đang tải lên…'; render();
      try {
        const r = await fetch('api/admin/doc-upload?' + q, { method: 'POST', headers: { 'Content-Type': office ? 'application/octet-stream' : 'application/pdf' }, body: f, credentials: 'same-origin' });
        const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Tải lên thất bại.');
        toast(`Đã thêm ${d.doc.kind === 'slide' ? 'slide' : 'tài liệu'} "${d.doc.title}".`); UP.open = false; UP.file = null; UP.t = UP.d = UP.c = UP.k = ''; LF.q = ''; location.hash = '#/tai-lieu/' + course;
      } catch (e) { toast(e.message); }
      UP.busy = false; DOCS = null; render();
    },
    async docreads(el) {
      try {
        const r = await window.CE.api('admin/doc-reads?id=' + encodeURIComponent(el.dataset.id)), A = r.rows, done = A.filter(x => x.read && x.read.pct >= 90).length, some = A.filter(x => x.read).length;
        const t = x => x ? new Date(x).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
        window.CE.modal(`<div class="row between"><h2>Ai đã đọc</h2><button class="icon-btn" data-act="modalclose" aria-label="Đóng">${ic('x')}</button></div>
          <p class="small muted">${esc(r.doc.title)} · ${some}/${A.length} học viên đã mở · ${done} xem hết</p>
          <div class="tbl-wrap" style="max-height:60vh"><table><thead><tr><th>Học viên</th><th>Lớp</th><th>Tiến độ</th><th>Lần cuối</th></tr></thead><tbody>
          ${A.map(x => `<tr><td><strong>${esc(x.name)}</strong><div class="xs muted">${esc(x.username)}</div></td><td class="small">${esc(x.cls)}</td>
            <td>${x.read ? `<div class="dc-rp ${x.read.pct >= 90 ? 'done' : ''}"><i><b style="width:${x.read.pct}%"></b></i>${x.read.seen}${x.read.pages ? '/' + x.read.pages : ''} (${x.read.pct}%)</div>` : '<span class="pill">Chưa mở</span>'}</td>
            <td class="xs muted">${x.read ? t(x.read.t) : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Chưa có học viên.</td></tr>'}</tbody></table></div>`, true);
      } catch (e) { window.CE.toast(e.message); }
    },
    async docmv(el) { try { await api('admin/doc', { id: el.dataset.id, action: el.dataset.dir }); DOCS = null; render(); } catch (e) { toast(e.message); } },
    async docedit(el) {
      const d = find(el.dataset.id); if (!d) return;
      const t = prompt('Tên', d.title); if (t === null) return;
      const ds = prompt('Mô tả ngắn (có thể để trống)', d.desc); if (ds === null) return;
      const k = prompt('Loại: gõ "slide" để trình chiếu từng trang, "pdf" để cuộn đọc', d.kind); if (k === null) return;
      try {
        await api('admin/doc', { id: d.id, action: 'update', title: t, desc: ds });
        const nk = /slide/i.test(k) ? 'slide' : 'pdf'; if (nk !== d.kind) await api('admin/doc', { id: d.id, action: 'kind', kind: nk });
        DOCS = null; render();
      } catch (e) { toast(e.message); }
    },
    async docdel(el) {
      const d = find(el.dataset.id); if (!d || !confirm(`Xóa "${d.title}"? Tệp và toàn bộ bình luận sẽ bị xóa khỏi máy chủ.`)) return;
      try { await api('admin/doc', { id: d.id, action: 'delete' }); toast('Đã xóa.'); DOCS = null; render(); } catch (e) { toast(e.message); }
    },
  });
  window.addEventListener('hashchange', () => { if (V) closeViewer(); });
})();
