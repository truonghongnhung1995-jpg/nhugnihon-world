/* Màn hình Hồ sơ học tập: tổng quan, lịch sử, cài đặt, dữ liệu & offline, âm thanh, giới thiệu. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;
  const TABS = [["overview", "Tổng quan"], ["history", "Lịch sử"], ["settings", "Cài đặt"], ["data", "Đồng bộ & dữ liệu"], ["audio", "Âm thanh"], ["about", "Giới thiệu"]];
  let chartRange = 7;

  JP.views.profile = (root, tab) => {
    JP.timer.set(null);
    tab = TABS.some(t => t[0] === tab) ? tab : "overview";
    root.innerHTML = `<header class="page-head"><h1>Hồ sơ học tập</h1></header>
      <div class="tabs scroll" role="tablist">${TABS.map(([k, l]) => `<a role="tab" href="#profile/${k}" aria-selected="${k === tab}">${l}</a>`).join("")}</div><div id="pBody"></div>`;
    ({overview, history, settings, data, audio, about})[tab](u.$("#pBody", root));
  };

  /* ----- Tổng quan ----- */
  function overview(el) {
    const lessons = ui.readyLessons(); const doneL = lessons.filter(S.isDone).length;
    const kanaN = C.kanaList.filter(k => JP.srs.card(k.id)).length, wordN = C.vocabList.filter(w => JP.srs.card(w.id)).length;
    const ans = S.events.filter(e => e.act === "answer"); const okN = ans.filter(e => e.ok).length;
    const lv = {learning: 0, known: 0, master: 0}; Object.keys(S.srs).forEach(id => { if (C.item(id)) { const l = JP.srs.level(id); if (lv[l] !== undefined) lv[l]++; } });
    const skills = {}; ans.forEach(e => { if (!e.skill) return; const s = skills[e.skill] || (skills[e.skill] = {ok: 0, n: 0}); s.n++; if (e.ok) s.ok++; });
    const ranked = Object.entries(skills).filter(([, s]) => s.n >= 10).map(([k, s]) => [k, s.ok / s.n, s.n]).sort((a, b) => b[1] - a[1]);
    const tests = S.tests.slice().sort((a, b) => b.t - a.t).slice(0, 8);
    const streak = S.streak();
    el.innerHTML = `
      <section class="card hero"><div class="hero-pig">${JP.mascot.svg(streak >= 7 ? "award" : "wave", {size: 96})}</div>
        <div class="hero-text"><h2>${u.esc(S.settings.name || "Người học")}</h2><div class="greet-chips"><span class="badge">${u.esc(ui.levelLabel())}</span><span class="badge ok">${streak} ngày liên tục</span><span class="badge">${lv.known + lv.master} mục đã ghi nhớ</span></div>
        <p class="muted small">Đã học: đã mở và vào lịch ôn. Đã hoàn thành: bài đạt kiểm tra. Đã ghi nhớ: khoảng cách ôn từ 7 ngày trở lên.</p></div></section>
      <div class="bt-grid four">${(() => {
        const kanjiN = C.kanjiList.filter(k => JP.srs.card(k.id)).length;
        const t = (href, glyph, n, all, name, color) => ({href, glyph, name: n + "/" + all, desc: name, pct: u.pct(n, all), color});
        return [t("#kana", "あ", kanaN, C.kanaList.length, "chữ kana đã học", 0), t("#vocab/me", "語", wordN, C.vocabList.length, "từ vựng đã học", 3),
          t("#vocab/kanji", "字", kanjiN, C.kanjiList.length, "Kanji đã học", 2), t("#path", "✓", doneL, lessons.length, "bài đã hoàn thành", 1)].map(JP.tiles.big).join("");
      })()}</div>
      <div class="stat-grid">
        ${card(C.grammarList.filter(g => JP.srs.card(g.id)).length, "cấu trúc ngữ pháp", C.grammarList.length ? "" : "Chưa có nội dung ngữ pháp")}${card(S.streak(), "ngày học liên tục")}
        ${card(ans.length ? u.pct(okN, ans.length) + "%" : "–", "tỉ lệ trả lời đúng", ans.length + " câu")}${card(JP.srs.due().length, "mục cần ôn")}
      </div>
      <section class="card"><div class="row between"><h2>Thời gian học</h2><div class="seg small" role="group"><button data-r="7" aria-pressed="${chartRange === 7}">7 ngày</button><button data-r="30" aria-pressed="${chartRange === 30}">30 ngày</button></div></div>${chart(chartRange)}</section>
      <section class="card"><h2>Hoàn thành theo cấp độ</h2>${C.stages.map(s => { const p = ui.stageProgress(s); return `<div class="lvl-row"><span>${s.no}. ${u.esc(s.name)}</span><div class="progress"><i style="width:${u.pct(p.done, p.total)}%"></i></div><span class="muted small num">${s.status === "ready" ? u.pct(p.done, p.total) + "%" : "chưa có nội dung"}</span></div>`; }).join("")}</section>
      <div class="grid2">
        <section class="card"><h2>Mức độ ghi nhớ</h2>${[["learning", "Đang học (< 7 ngày)"], ["known", "Đã nhớ (7–20 ngày)"], ["master", "Thành thạo (≥ 21 ngày)"]].map(([k, l]) => `<div class="lvl-row"><span><i class="lvdot lv-${k}"></i> ${l}</span><b class="num">${lv[k]}</b></div>`).join("")}</section>
        <section class="card"><h2>Kỹ năng</h2>${ranked.length ? ranked.map(([k, r, n]) => `<div class="lvl-row"><span>${u.esc(JP.SKILL[k] || k)}</span><div class="progress"><i style="width:${Math.round(r * 100)}%"></i></div><span class="small num">${Math.round(r * 100)}% · ${n} câu</span></div>`).join("") +
          `<p class="small">Mạnh nhất: <b>${u.esc(JP.SKILL[ranked[0][0]] || ranked[0][0])}</b>${ranked.length > 1 ? ` · Cần cải thiện: <b>${u.esc(JP.SKILL[ranked[ranked.length - 1][0]] || ranked[ranked.length - 1][0])}</b>` : ""}</p>`
          : `<p class="muted small">Chưa đủ dữ liệu. Mỗi kỹ năng cần ít nhất 10 câu trả lời để đánh giá.</p>`}</section>
      </div>
      <section class="card"><h2>Kết quả kiểm tra</h2><p class="muted small">Điểm luyện tập trong app, không phải điểm thi JLPT chính thức.</p>
        ${tests.length ? `<div class="table-wrap"><table><thead><tr><th>Ngày</th><th>Bài</th><th>Điểm</th><th>Kết quả</th></tr></thead><tbody>${tests.map(t => `<tr><td class="num">${new Date(t.t).toLocaleDateString("vi-VN")}</td><td>${u.esc(t.name)}</td><td class="num">${t.score}/${t.total}</td><td>${t.incomplete || /\(không nghe\)/.test(t.name) ? '<span class="badge verify">Thiếu phần nghe</span>' : t.pass ? '<span class="badge ok">Đạt</span>' : '<span class="badge">Chưa đạt</span>'}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Chưa làm bài kiểm tra nào.</p>`}</section>
      <section class="card"><h2>Nội dung hay sai</h2>${(() => { const w = JP.srs.weak(20); return w.length ? `<div class="row wrap">${w.map(id => { const it = C.item(id); return `<span class="chip jp">${u.esc(C.label(it))}</span>`; }).join("")}</div><a class="btn small" href="#practice/weak">Luyện các mục này</a>` : `<p class="muted small">Chưa có.</p>`; })()}<a class="btn small ghost" href="#mistakes">Mở sổ tay lỗi sai</a></section>`;
    u.$$("[data-r]", el).forEach(b => b.onclick = () => { chartRange = +b.dataset.r; overview(el); });
  }
  const card = (v, l, sub) => `<div class="stat-card"><b class="num">${v}</b><span>${l}</span>${sub ? `<small class="muted">${u.esc(sub)}</small>` : ""}</div>`;
  function chart(days) {
    const data = []; for (let i = days - 1; i >= 0; i--) { const d = u.dayKey(Date.now() - i * u.DAY); data.push([d, S.dayTotal(d) / 60]); }
    const max = Math.max(10, ...data.map(x => x[1])); const goal = S.settings.minutes;
    const W = 640, H = 180, pl = 34, pb = 24, bw = (W - pl) / days;
    const y = v => H - pb - v / max * (H - pb - 10);
    const ticks = [0, Math.round(max / 2), Math.round(max)];
    const total = data.reduce((a, x) => a + x[1], 0);
    return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Số phút học mỗi ngày trong ${days} ngày qua">
      ${ticks.map(t => `<line x1="${pl}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${pl - 6}" y="${y(t) + 4}" class="axis" text-anchor="end">${t}</text>`).join("")}
      ${goal <= max ? `<line x1="${pl}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="${W - 4}" y="${y(goal) - 4}" class="axis" text-anchor="end">mục tiêu ${goal}′</text>` : ""}
      ${data.map(([d, v], i) => `<rect x="${pl + i * bw + bw * .18}" y="${y(v)}" width="${bw * .64}" height="${Math.max(0, H - pb - y(v))}" rx="3" class="bar ${v >= goal ? "hit" : ""}"><title>${d}: ${Math.round(v)} phút</title></rect>
        ${days <= 7 || i % 5 === 0 || i === days - 1 ? `<text x="${pl + i * bw + bw / 2}" y="${H - 6}" class="axis" text-anchor="middle">${d.slice(8)}/${d.slice(5, 7)}</text>` : ""}`).join("")}
    </svg></div><p class="muted small">Tổng ${Math.round(total)} phút trong ${days} ngày. Chỉ tính thời gian bạn thực sự thao tác trong bài.</p>`;
  }

  /* ----- Lịch sử ----- */
  function history(el) {
    const days = u.uniq(S.events.map(e => e.day).concat(Object.keys(S.daily))).sort().reverse().slice(0, 60);
    el.innerHTML = days.length ? `<div class="table-wrap"><table><thead><tr><th>Ngày</th><th>Thời gian</th><th>Câu trả lời</th><th>Đúng</th><th>Bài hoàn thành</th></tr></thead><tbody>${days.map(d => {
      const a = S.events.filter(e => e.day === d && e.act === "answer"); const ok = a.filter(e => e.ok).length;
      const fin = Object.entries(S.lessons).filter(([, v]) => v.doneAt && u.dayKey(v.doneAt) === d).map(([id]) => C.lessons[id] ? C.lessons[id].title : id);
      return `<tr><td class="num">${d.split("-").reverse().join("/")}</td><td class="num">${Math.round(S.dayTotal(d) / 60)} phút</td><td class="num">${a.length}</td><td class="num">${a.length ? u.pct(ok, a.length) + "%" : "–"}</td><td>${fin.map(u.esc).join(", ") || "–"}</td></tr>`;
    }).join("")}</tbody></table></div>` : JP.mascot.empty("rest", "Chưa có lịch sử học. Lịch sử sẽ xuất hiện sau buổi học đầu tiên.");
  }

  /* ----- Cài đặt ----- */
  function settings(el) {
    const s = S.settings;
    const voices = JP.speech.ranked();
    el.innerHTML = `<form class="card form" id="setForm">
      <label for="sName">Tên của bạn (dùng để chào)</label><input id="sName" value="${u.esc(s.name)}" maxlength="30">
      <label for="sMin">Mục tiêu mỗi ngày: <b id="sMinV">${s.minutes}</b> phút</label><input id="sMin" type="range" min="10" max="120" step="5" value="${s.minutes}">
      <label for="sRo">Hiển thị romaji</label><select id="sRo">
        <option value="auto" ${s.romaji === "auto" ? "selected" : ""}>Tự động: hiện ở giai đoạn đầu, ẩn sau khi xong Kiểm tra Hiragana</option>
        <option value="always" ${s.romaji === "always" ? "selected" : ""}>Luôn hiện</option><option value="never" ${s.romaji === "never" ? "selected" : ""}>Ẩn (chạm để xem)</option></select>
      <label for="sMode">Chế độ học</label><select id="sMode"><option value="path" ${s.mode === "path" ? "selected" : ""}>Theo lộ trình (mở bài theo thứ tự)</option><option value="free" ${s.mode === "free" ? "selected" : ""}>Học tự do (mở mọi bài, có cảnh báo)</option></select>
      <label for="sTheme">Giao diện</label><select id="sTheme"><option value="system" ${s.theme === "system" ? "selected" : ""}>Theo hệ thống</option><option value="light" ${s.theme === "light" ? "selected" : ""}>Sáng</option><option value="dark" ${s.theme === "dark" ? "selected" : ""}>Tối</option></select>
      <label for="sMotion">Chuyển động của linh vật</label><select id="sMotion"><option value="on" ${s.motion !== "off" ? "selected" : ""}>Bật (nhẹ)</option><option value="off" ${s.motion === "off" ? "selected" : ""}>Tắt</option></select>
      <label for="sRate">Tốc độ đọc: <b id="sRateV">${s.rate}</b></label><input id="sRate" type="range" min="0.5" max="1.3" step="0.1" value="${s.rate}">
      <label for="sVoice">Giọng đọc</label><select id="sVoice"><option value="">Tự chọn giọng tốt nhất</option>${voices.map(v => `<option value="${u.esc(v.voiceURI)}" ${s.voice === v.voiceURI ? "selected" : ""}>${u.esc(v.name)}${v.localService ? "" : " (cần Internet)"}</option>`).join("")}</select>
      <p class="muted small">Cài đặt được lưu tự động.</p></form>`;
    const f = u.$("#setForm", el);
    f.oninput = e => {
      const t = e.target;
      if (t.id === "sName") S.setSetting("name", t.value.trim());
      if (t.id === "sMin") { S.setSetting("minutes", +t.value); u.$("#sMinV", el).textContent = t.value; }
      if (t.id === "sRate") { S.setSetting("rate", +t.value); u.$("#sRateV", el).textContent = t.value; }
    };
    f.onchange = e => {
      const t = e.target;
      if (t.id === "sRo") S.setSetting("romaji", t.value);
      if (t.id === "sMode") S.setSetting("mode", t.value);
      if (t.id === "sTheme") { S.setSetting("theme", t.value); JP.applyTheme(); }
      if (t.id === "sMotion") { S.setSetting("motion", t.value); JP.applyTheme(); }
      if (t.id === "sVoice") { S.setSetting("voice", t.value); JP.speech.speak("こんにちは"); }
    };
  }

  /* ----- Dữ liệu & offline ----- */
  async function data(el) {
    const online = JP.net.online;
    el.innerHTML = `
      <section class="card" id="syncCard"></section>
      <section class="card"><h2>Trạng thái</h2>
        <div class="kv2"><span>Kết nối</span><b>${online ? "Đang online" : "Đang offline"}</b>
        <span>Chế độ offline</span><b id="swState">Đang kiểm tra…</b>
        <span>Lưu trữ</span><b>${S.storageOk ? "Lưu trên thiết bị (IndexedDB)" : "Không lưu được – trình duyệt chặn bộ nhớ, tiến độ sẽ mất khi đóng"}</b>
        <span>Chống xóa tự động</span><b id="persist">…</b>
        <span>Dung lượng đã dùng</span><b id="usage">…</b></div>
        <p class="muted small">Dữ liệu học tập luôn được lưu trên thiết bị này trước. Nếu bạn đăng nhập đồng bộ online, một bản sao được gửi lên tài khoản của bạn để học tiếp trên máy khác. Nếu không đăng nhập, dữ liệu không gửi đi đâu. App không bao giờ tự xóa dữ liệu của bạn.</p></section>
      <section class="card"><h2>Gói nội dung offline</h2><div id="packs"></div>
        <div class="row wrap"><button class="btn" id="packDl" ${online ? "" : "disabled"}>${online ? "Tải lại / cập nhật gói đã có" : "Cần Internet để tải gói"}</button><button class="btn ghost" id="upd" ${online ? "" : "disabled"}>Kiểm tra phiên bản mới</button></div></section>
      <section class="card"><h2>Sao lưu và khôi phục</h2>
        <p class="small">Bản sao lưu gồm: tiến độ bài học, lịch ôn tập, lịch sử trả lời, kết quả kiểm tra, từ yêu thích, ghi chú gia sư và cài đặt.</p>
        <div class="row wrap"><button class="btn primary" id="exp">Xuất dữ liệu (.json)</button><label class="btn" for="impFile">Chọn tệp để nhập</label><input type="file" id="impFile" accept="application/json,.json" hidden></div>
        <div id="impBox"></div><div id="undoBox"></div><div id="snapBox"></div></section>
      <section class="card"><h2>Kiểm tra dữ liệu giáo trình</h2><p class="muted small">Tìm dữ liệu trùng, thiếu trường, liên kết sai hoặc đáp án không hợp lệ.</p><button class="btn" id="val">Chạy kiểm tra</button><div id="valOut"></div></section>
      <section class="card"><h2>Tính năng cần Internet</h2><ul class="bullets small">
        <li>Nhận diện giọng nói trong Luyện nói (trình duyệt gửi âm thanh lên máy chủ của trình duyệt để nhận diện).</li>
        <li>Mở chatbot AI bên ngoài trong Gia sư AI.</li>
        <li>Giọng đọc trực tuyến (các giọng ghi "cần Internet" trong Cài đặt). Giọng có sẵn trên máy vẫn dùng được offline.</li>
        <li>Tải gói nội dung mới và cập nhật app.</li></ul>
        <p class="small">Mọi phần còn lại (bài học, bài tập, kiểm tra, ôn tập, luyện viết, tiến độ, sao lưu) dùng được offline sau lần mở đầu tiên.</p></section>`;
    /* Đồng bộ online */
    const box = u.$("#syncCard", el);
    const drawSync = s => {
      if (!document.body.contains(box)) return off();
      const head = `<div class="row between"><h2>Đồng bộ online</h2><span class="badge">Cần Internet</span></div>`;
      const last = s.last ? new Date(s.last).toLocaleString("vi-VN") : "chưa lần nào";
      let body;
      if (s.state === "unconfigured") body = `<p class="small">Bản app này chưa bật đồng bộ online. Tiến độ chỉ lưu trên máy này.</p><p class="muted small">Người cài đặt app cần điền cấu hình Firebase vào <code>js/sync-config.js</code> (xem tệp HUONG-DAN-ONLINE.md).</p>`;
      else if (s.state === "offline" && !s.user) body = `<p class="small">Đang offline. Cần Internet để đăng nhập. Bạn vẫn học bình thường, tiến độ được lưu trên máy.</p>`;
      else if (s.state === "loading") body = `<p class="small muted">Đang kết nối…</p>`;
      else if (!s.user) body = `<p class="small">Đăng nhập bằng tài khoản Google để <b>tự lưu tiến độ online</b> và học tiếp trên bất kỳ máy nào (máy tính, điện thoại).</p>
        ${s.state === "error" ? `<div class="callout warn"><p>${u.esc(s.msg)}</p></div>` : ""}
        ${JP.sync.inApp() ? `<div class="callout warn"><b>Bạn đang mở app bên trong một ứng dụng khác</b><p>Google không cho đăng nhập ở đây. Hãy sao chép đường link, rồi mở bằng <b>Safari</b> (iPhone) hoặc <b>Chrome</b> (Android).</p><button class="btn small" id="syCopy">Sao chép đường link</button></div>` : ""}
        <button class="btn primary" id="syIn">Đăng nhập bằng Google</button>
        <p class="muted small">App chỉ lưu tiến độ học của bạn (bài đã học, lịch ôn, lịch sử trả lời, ghi chú, cài đặt). Mỗi tài khoản chỉ đọc được dữ liệu của chính mình.</p>`;
      else if (s.state === "conflict") body = `<div class="callout warn"><b>Bạn đăng nhập một tài khoản khác</b><p>Tiến độ đang có trên máy này thuộc về tài khoản trước. App chưa gửi và chưa gộp gì. Tài khoản hiện tại: <b>${u.esc(s.user.email || s.user.name)}</b>.</p></div>
        <div class="row wrap"><button class="btn primary" id="syDown">Chỉ dùng dữ liệu của tài khoản này</button><button class="btn" id="syMerge">Gộp dữ liệu máy này vào tài khoản</button><button class="btn ghost" id="syOut">Đăng xuất</button></div>
        <p class="muted small">“Chỉ dùng dữ liệu của tài khoản này”: app tải về máy một tệp sao lưu của tiến độ hiện tại, rồi thay bằng dữ liệu của tài khoản đang đăng nhập.</p>`;
      else body = `<div class="kv2"><span>Tài khoản</span><b>${u.esc(s.user.name || s.user.email)}${s.user.name && s.user.email ? `<br><small class="muted">${u.esc(s.user.email)}</small>` : ""}</b>
          <span>Trạng thái</span><b>${s.state === "syncing" ? "Đang đồng bộ…" : s.state === "offline" ? "Đang offline – sẽ tự gửi khi có mạng" : s.state === "error" ? '<span class="bad-text">Lỗi</span>' : JP.sync.pending ? "Có thay đổi, sẽ tự gửi sau ít giây" : "Đã đồng bộ"}</b>
          <span>Lần đồng bộ gần nhất</span><b>${last}</b></div>
        ${s.state === "error" ? `<div class="callout warn"><p>${u.esc(s.msg)}</p></div>` : ""}
        <div class="row wrap"><button class="btn primary" id="syNow" ${s.state === "syncing" || s.state === "offline" ? "disabled" : ""}>Đồng bộ ngay</button><button class="btn ghost" id="syOut">Đăng xuất</button></div>
        <p class="muted small">Tiến độ tự gửi lên khoảng 30 giây sau khi bạn học, và khi bạn đóng hoặc chuyển khỏi app. Nên học trên một máy tại một thời điểm; nếu học cùng lúc trên hai máy, app sẽ gộp dữ liệu của cả hai.</p>`;
      box.innerHTML = head + body;
      const b1 = u.$("#syIn", box); if (b1) b1.onclick = () => JP.sync.signIn();
      const b0 = u.$("#syCopy", box); if (b0) b0.onclick = () => u.copy(location.origin + location.pathname);
      const b2 = u.$("#syNow", box); if (b2) b2.onclick = () => JP.sync.syncNow();
      [["#syDown", "download", "Xác nhận: sao lưu rồi thay dữ liệu máy này"], ["#syMerge", "merge", "Xác nhận gộp vào tài khoản này"]].forEach(([sel, choice, ask]) => {
        const b = u.$(sel, box); if (b) b.onclick = () => { if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = ask; return; } b.disabled = true; JP.sync.resolveOwner(choice); };
      });
      const b3 = u.$("#syOut", box); if (b3) b3.onclick = ev => {
        const b = ev.currentTarget; if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Xác nhận đăng xuất"; return; }
        JP.sync.signOut();
      };
    };
    const off = JP.sync.on(drawSync); drawSync(JP.sync.status);
    /* Trạng thái service worker và gói */
    const swOk = "serviceWorker" in navigator && navigator.serviceWorker.controller;
    u.$("#swState", el).textContent = !("serviceWorker" in navigator) ? "Trình duyệt không hỗ trợ" : location.protocol === "file:" ? "Không khả dụng khi mở tệp trực tiếp (hãy chạy qua server)" : swOk ? "Đã sẵn sàng" : "Đang cài đặt (tải lại trang một lần)";
    try { u.$("#persist", el).textContent = navigator.storage && navigator.storage.persisted ? (await navigator.storage.persisted() ? "Đã bật" : "Chưa bật (trình duyệt có thể xóa khi đầy bộ nhớ)") : "Không hỗ trợ"; } catch (e) { u.$("#persist", el).textContent = "Không rõ"; }
    try { const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; u.$("#usage", el).textContent = est ? (est.usage / 1048576).toFixed(1) + " MB" : "Không rõ"; } catch (e) { u.$("#usage", el).textContent = "Không rõ"; }
    drawPacks();
    async function drawPacks() {
      const rows = [];
      for (const p of C.packs) {
        let state;
        if (p.status !== "ready") state = `<span class="badge">Chưa có nội dung</span><span class="muted small">${u.esc(p.note || "")}</span>`;
        else {
          let have = 0;
          if ("caches" in window) for (const f of p.files) { if (await caches.match(f)) have++; }
          state = have === p.files.length ? `<span class="badge ok">Đã tải về – dùng được offline</span>` : `<span class="badge">${have}/${p.files.length} tệp đã tải</span>`;
        }
        rows.push(`<div class="pack"><b>${u.esc(p.name)}</b>${state}</div>`);
      }
      u.$("#packs", el).innerHTML = rows.join("");
    }
    u.$("#packDl", el).onclick = async () => {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return u.toast("Chế độ offline chưa sẵn sàng. Hãy tải lại trang.");
      const files = C.packs.filter(p => p.status === "ready").flatMap(p => p.files);
      navigator.serviceWorker.controller.postMessage({type: "cache-files", files});
      u.toast("Đang tải gói nội dung…"); setTimeout(drawPacks, 2500);
    };
    u.$("#upd", el).onclick = () => JP.checkUpdate(true);
    u.$("#exp", el).onclick = () => { u.download("nihongo-sao-luu-" + u.dayKey() + ".json", S.exportData()); u.toast("Đã tạo tệp sao lưu."); };
    S.importBackup().then(b => {
      const box = u.$("#undoBox", el); if (!b || !box) return;
      box.innerHTML = `<p class="small muted">App đã lưu tiến độ ngay trước lần nhập tệp lúc ${u.esc(new Date(b.t).toLocaleString("vi-VN"))}.${JP.sync.status.user ? " Bạn đang đăng nhập đồng bộ: phần đã gửi lên mạng có thể được gộp trở lại ở lần đồng bộ sau." : ""}</p>
        <div class="row wrap"><button class="btn small" id="undoImp">Hoàn tác lần nhập</button><button class="btn small ghost" id="undoGet">Tải bản lưu đó (.json)</button></div>
        ${JP.sync.status.user ? `<p class="small muted">Sau khi hoàn tác, nếu muốn bản trên mạng giống máy này: bấm nút dưới. App tải bản trên mạng về thành tệp trước. Máy khác còn giữ dữ liệu cũ vẫn có thể gộp trở lại: trên máy đó hãy đăng xuất hoặc cũng hoàn tác.</p><button class="btn small danger" id="cloudOver">Ghi đè bản trên mạng bằng dữ liệu máy này</button>` : ""}`;
      const over = u.$("#cloudOver", box); if (over) over.onclick = async ev => {
        const btn = ev.currentTarget; if (btn.dataset.c !== "1") { btn.dataset.c = "1"; btn.textContent = "Xác nhận ghi đè bản trên mạng"; return; }
        btn.disabled = true;
        try { await JP.sync.overwriteCloud(); u.toast("Đã ghi đè bản trên mạng. Bản cũ đã được tải về máy.", 6000); } catch (err) { u.toast("Không ghi đè được: " + err.message, 6000); btn.disabled = false; }
      };
      u.$("#undoGet", box).onclick = () => u.download("nhugnihon-truoc-khi-nhap-" + u.dayKey(b.t) + ".json", b.data);
      u.$("#undoImp", box).onclick = async ev => {
        const btn = ev.currentTarget; if (btn.dataset.c !== "1") { btn.dataset.c = "1"; btn.textContent = "Xác nhận hoàn tác (bỏ thay đổi sau lúc đó)"; return; }
        u.download("nhugnihon-truoc-khi-hoan-tac-" + u.dayKey() + ".json", S.exportData());
        try { await S.undoImport(); u.toast("Đã hoàn tác."); JP.applyTheme(); JP.views.profile(u.$("#view"), "data"); } catch (err) { u.toast(err.message, 6000); }
      };
    });
    S.getSnapshot().then(snap => {
      const box = u.$("#snapBox", el); if (!snap || !box) return;
      box.innerHTML = `<p class="small muted">App đã giữ một ảnh chụp tiến độ trên máy này trước khi cập nhật lên 1.6.1.</p><button class="btn small" id="snapGet">Tải ảnh chụp đó (.json)</button>`;
      u.$("#snapGet", box).onclick = () => u.download("nhugnihon-truoc-1.6.1.json", snap);
    });
    u.$("#impFile", el).onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const box = u.$("#impBox", el);
      try {
        const o = S.parseImport(await f.text());
        box.innerHTML = `<div class="callout tip"><b>Tệp hợp lệ</b><p>Bản app ${u.esc(o.version || "không rõ")}, cấu trúc dữ liệu ${o.schema}. Xuất ngày ${u.esc(new Date(o.exportedAt).toLocaleString("vi-VN"))}: ${Object.keys(o.kv.lessons || {}).length} bài, ${o.srs.length} thẻ ôn, ${o.events.length} câu trả lời, ${o.notes.length} ghi chú.</p>
          <div class="row wrap"><button class="btn primary" id="impMerge">Gộp vào dữ liệu hiện tại</button><button class="btn danger" id="impRep">Thay thế toàn bộ</button></div>
          <p class="muted small">Gộp: giữ cả hai, phần nào mới hơn được ưu tiên. Thay thế: xóa dữ liệu hiện tại trên máy này và dùng dữ liệu trong tệp. Nên xuất bản sao lưu hiện tại trước khi thay thế.</p></div>`;
        const empty = S.isEmptyBackup(o);
        if (empty) box.insertAdjacentHTML("afterbegin", `<div class="callout warn"><b>Tệp này không có tiến độ nào</b><p>Nếu chọn “Thay thế toàn bộ”, tiến độ trên máy này sẽ bị xóa trống. Khi xác nhận, app tải trước một bản sao lưu của dữ liệu hiện tại.</p></div>`);
        u.$("#impMerge", box).onclick = async () => { try { await S.backupBeforeImport(); await S.importData(o, "merge"); u.toast("Đã gộp dữ liệu. Có thể hoàn tác ở mục Sao lưu."); JP.views.profile(u.$("#view"), "data"); } catch (err) { u.toast("Không gộp được: " + err.message, 6000); } };
        u.$("#impRep", box).onclick = async ev => {
          const b = ev.currentTarget; if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = empty ? "Xác nhận: xóa trống toàn bộ tiến độ" : "Xác nhận: xóa dữ liệu hiện tại và thay thế"; return; }
          if (empty) u.download("nhugnihon-truoc-khi-thay-" + u.dayKey() + ".json", S.exportData());
          try { await S.backupBeforeImport(); await S.importData(o, "replace"); u.toast("Đã thay thế dữ liệu. Có thể hoàn tác ở mục Sao lưu."); JP.applyTheme(); JP.views.profile(u.$("#view"), "data"); }
          catch (err) { u.toast("Không thay thế được: " + err.message + " Hãy dùng Hoàn tác lần nhập.", 8000); }
        };
      } catch (err) { box.innerHTML = `<div class="callout warn"><b>Không nhập được</b><p>${u.esc(err.message)}</p></div>`; }
      e.target.value = "";
    };
    u.$("#val", el).onclick = () => {
      const r = JP.validate();
      u.$("#valOut", el).innerHTML = `<p class="small">${r.stats.kana} kana · ${r.stats.words} từ · ${r.stats.kanji} Kanji · ${r.stats.grammar} mẫu ngữ pháp · ${r.stats.lessons} bài · ${r.stats.exercises} câu hỏi soạn sẵn · ${r.stats.prompts} prompt</p>
        <p class="${r.errors.length ? "bad-text" : "ok-text"}"><b>${r.errors.length} lỗi</b>, ${r.warnings.length} cảnh báo</p>
        ${r.errors.length ? `<ul class="bullets small">${r.errors.map(x => `<li class="bad-text">${u.esc(x)}</li>`).join("")}</ul>` : ""}
        ${r.warnings.length ? `<details><summary class="small">Xem cảnh báo</summary><ul class="bullets small">${r.warnings.map(x => `<li>${u.esc(x)}</li>`).join("")}</ul></details>` : ""}`;
    };
  }

  /* ----- Âm thanh ----- */
  function audio(el) {
    const st = JP.speech.status(), vs = JP.speech.ranked(), rec = JP.speech.recStatus();
    const nRec = Object.keys(JP.data.audio || {}).length, nFile = JP.speech.audioFiles().length;
    const sources = Object.values(JP.data.audioSources || {});
    const link = (url, text) => /^https:\/\//.test(url || "") ? `<a href="${u.esc(url)}" target="_blank" rel="noopener">${u.esc(text)}</a>` : u.esc(text);
    el.innerHTML = `<section class="card"><div class="page-head">${JP.mascot.side("listen", 60)}<h2>Nguồn âm thanh</h2></div>
      <ol class="bullets small"><li><b>Ưu tiên 1 – Thu âm người Nhật bản ngữ:</b> ${nRec ? nFile + " tệp thu âm cho một phần từ vựng và từ ví dụ Kanji. Kana đơn, câu, hội thoại và các từ còn lại vẫn đọc bằng giọng máy." : "chưa có tệp thu âm nào, nên mọi âm thanh hiện tại là giọng máy."}</li>
        <li><b>Ưu tiên 2 – Giọng đọc của thiết bị:</b> app tự chọn giọng tiếng Nhật tự nhiên nhất (ví dụ Microsoft Nanami, Google 日本語, Apple Kyoko). Đây là giọng máy, không phải người thật đọc.</li></ol>
      <p>${st.ok ? `Đang dùng: <b>${u.esc(st.voice.name)}</b>${st.voice.localService ? " (có sẵn trên máy, dùng được offline)" : " (giọng trực tuyến, cần Internet)"}` : `<span class="bad-text">${u.esc(st.reason)}</span>`}</p>
      <div class="row wrap"><button class="btn primary" data-speak="こんにちは。にほんごを べんきょうしましょう。">Nghe thử</button><a class="btn ghost" href="#profile/settings">Đổi giọng, tốc độ</a></div>
      ${vs.length ? `<p class="small muted">Giọng tiếng Nhật trên thiết bị (xếp theo độ tự nhiên): ${vs.map(v => u.esc(v.name)).join(", ")}</p>` : ""}</section>
      <section class="card"><h2>Âm thanh người bản xứ</h2>
        ${sources.length ? `<ul class="bullets small">${sources.map(s => `<li><b>${link(s.url, s.name)}</b> – ${u.esc(s.speaker || "người bản ngữ")}. Giấy phép: ${link(s.licenseUrl, s.license)}. ${u.esc(s.attribution || "")}</li>`).join("")}</ul>
        <p class="small" id="aSaved">Đang kiểm tra…</p>
        <div class="row wrap"><button class="btn primary" id="aGet">Tải âm thanh để nghe offline</button><button class="btn ghost" id="aDel">Xóa âm thanh đã tải</button></div>`
        : `<p class="small">Chưa có gói thu âm nào được cài, nên chưa có gì để tải offline.</p>`}</section>
      <section class="card"><h2>Cài giọng đọc tiếng Nhật (miễn phí)</h2>
        <ul class="bullets small">
          <li><b>Windows 10/11:</b> Cài đặt → Thời gian và ngôn ngữ → Ngôn ngữ và khu vực → Thêm ngôn ngữ → Tiếng Nhật, chọn kèm "Chuyển văn bản thành giọng nói". Khởi động lại trình duyệt. Trình duyệt Edge còn có giọng tự nhiên trực tuyến (Nanami) khi có Internet.</li>
          <li><b>Android:</b> Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra văn bản thành giọng nói → Công cụ của Google → tải dữ liệu giọng tiếng Nhật.</li>
          <li><b>iPhone/iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Nhật → tải giọng Kyoko hoặc Otoya (bản Nâng cao nếu có).</li>
          <li><b>macOS:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng → Tiếng Nhật.</li></ul></section>
      <section class="card"><h2>Nhận diện giọng nói</h2><p class="small">${rec.ok ? "Sẵn sàng (cần Internet)." : u.esc(rec.reason)}</p>
        <p class="muted small">Tính năng này chỉ cho biết máy có nghe ra đúng từ hay không. Đây không phải chấm điểm phát âm chính xác.</p></section>`;
    const get = u.$("#aGet", el); if (!get) return;
    const msg = t => { const p = u.$("#aSaved", el); if (p) p.textContent = t; };
    const show = () => JP.speech.savedCount().then(n => msg(`Đã lưu trên máy: ${n}/${nFile} tệp.`)).catch(() => msg("Trình duyệt này không lưu được âm thanh để dùng offline."));
    show();
    get.onclick = async () => {
      get.disabled = true;
      try { const r = await JP.speech.download((ok, bad, all) => msg(`Đang tải ${ok + bad}/${all}…`));
        msg(r.failed ? `Đã lưu ${r.ok}/${r.total} tệp, lỗi ${r.failed}. Kiểm tra mạng rồi bấm tải lại.` : `Đã lưu đủ ${r.ok} tệp, nghe được khi mất mạng.`); }
      catch (e) { msg(e.message); }
      get.disabled = false;
    };
    u.$("#aDel", el).onclick = () => JP.speech.removeDownloads().then(show);
  }

  /* ----- Giới thiệu ----- */
  function about(el) {
    el.innerHTML = `<section class="card prose"><div class="result-pig">${JP.mascot.svg("wave", {size: 120})}</div><h2>Nhugnihon ${JP.VERSION}</h2>
      <p>App học tiếng Nhật miễn phí cho người Việt, chạy offline, dữ liệu lưu trên thiết bị. Có thể đăng nhập Google (không bắt buộc) để tự đồng bộ tiến độ giữa các máy. Không quảng cáo, không API trả phí.</p>
      <h3>Phạm vi phiên bản này</h3><ul class="bullets"><li>Có đầy đủ: Nhập môn, Hiragana, Katakana (âm đục, bán đục, âm ghép, âm ngắt, trường âm, âm mở rộng), thứ tự nét, luyện viết, nghe, nói, ôn tập ngắt quãng, kiểm tra, gia sư AI qua prompt, sao lưu.</li><li>Trò chơi học: 10 trò, kèm thống kê.</li><li>JLPT N5: 26 bài gồm từ vựng, 105 Kanji, ngữ pháp, đọc, nghe, kiểm tra chương và đề thi thử. Nội dung soạn riêng, nên được người rành tiếng Nhật rà lại.</li><li>Chưa có: nội dung N4 → N1${Object.keys(JP.data.audio || {}).length ? "" : ", giọng thu âm người bản ngữ"}.</li></ul>
      <h3>Nguồn và giấy phép</h3><ul class="bullets"><li>Dữ liệu thứ tự nét: <b>KanjiVG</b> (kanjivg.tagaini.net), © Ulrich Apel, giấy phép CC BY-SA 3.0.</li><li>Bài học, giải thích, ví dụ: soạn riêng cho app, không sao chép giáo trình có bản quyền.</li><li>Âm thanh người bản xứ: <b>Kanji alive</b>, giấy phép CC BY 4.0 (xem Hồ sơ → Âm thanh).</li><li>Hình minh họa từ vựng: <b>Twemoji</b> (github.com/jdecked/twemoji), © Twitter, Inc. và cộng tác viên, giấy phép CC BY 4.0.</li><li>Đối chiếu cách đọc và cấp độ cũ: <b>JMdict, KANJIDIC2</b> của EDRDG (edrdg.org), giấy phép CC BY-SA 4.0.</li><li>Cấp độ JLPT của từ vựng dựa trên danh sách tham khảo phổ biến; JLPT không công bố danh sách chính thức. Mục đánh dấu "cần kiểm chứng" chưa chắc chắn về cấp độ.</li></ul>
      <h3>Lưu ý về JLPT</h3><p>JLPT chỉ đánh giá kiến thức ngôn ngữ, đọc và nghe. Điểm trong app là điểm luyện tập, không phải điểm thi chính thức. Hoàn thành N1 không đồng nghĩa với giao tiếp thành thạo, vì vậy app luôn có phần luyện nói, viết và hội thoại song song.</p></section>`;
  }
})();
