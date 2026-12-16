/* Module Từ vựng, đợt 1: thư viện (tìm, lọc, danh sách hoặc thẻ, giữ vị trí) và trang chi tiết từng từ.
   Chỉ xem không ghi gì vào tiến độ học. */
JP.vocab = (() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;

  /* ----- Chuẩn hóa để tìm kiếm ----- */
  const strip = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const hasMarks = s => strip(s) !== String(s).normalize("NFD").toLowerCase();
  const romaji = s => strip(s).replace(/[\s'’\-.]/g, "");
  /* Điểm khớp: 0 không khớp, 3 khớp hẳn, 2 khớp đầu, 1 chứa. Gõ có dấu thì so có dấu, gõ không dấu thì bỏ dấu. */
  function score(w, q) {
    const marked = hasMarks(q), vi = marked ? w.vi.toLowerCase() : strip(w.vi), qv = marked ? q.toLowerCase() : strip(q);
    const kana = u.toHira(q), ro = romaji(q);
    const fields = [[w.jp.toLowerCase(), q.toLowerCase()], [u.toHira(w.reading), kana], [vi, qv]];
    if (ro && /^[a-z]+$/.test(ro)) fields.push([romaji(w.ro), ro]);
    let best = 0;
    fields.forEach(([f, k]) => {
      if (!k) return;
      if (f === k || f.split(/[,;()]\s*/).includes(k)) best = Math.max(best, 3);
      else if (f.startsWith(k)) best = Math.max(best, 2);
      else if (f.includes(k)) best = Math.max(best, 1);
    });
    return best;
  }

  /* Gom các nhãn từ loại trong dữ liệu thành nhóm để lọc (không sửa dữ liệu gốc) */
  const POS = [["noun", "Danh từ", /^Danh từ/], ["verb", "Động từ", /Động từ/], ["adj", "Tính từ", /^Tính từ/], ["adv", "Phó từ", /^Phó từ|Từ tượng/],
    ["num", "Số từ", /^Số từ/], ["dem", "Đại từ, chỉ định, để hỏi", /^Đại từ|^Liên thể|^Từ để hỏi/], ["other", "Khác", null]];
  function posGroups(w) {
    const out = POS.filter(p => p[2] && p[2].test(w.pos)).map(p => p[0]);
    if (/\/ Động từ/.test(w.pos) && !out.includes("verb")) out.push("verb");
    return out.length ? out : ["other"];
  }
  const LEVELS = [["", "Mọi cấp độ"], ["N5", "N5"], ["N4", "N4"], ["other", "Ngoài danh sách"], ["unsure", "Cấp độ chưa chắc"]];
  const STATUS = [["", "Mọi trạng thái"], ["none", "Chưa học"], ["learned", "Đã học"], ["learning", "Đang học"], ["known", "Đã nhớ"], ["master", "Thành thạo"], ["due", "Cần ôn"], ["fav", "Yêu thích"], ["later", "Cần học lại"], ["weak", "Hay sai"]];
  const SCRIPT = [["", "Mọi kiểu chữ"], ["kanji", "Có Kanji"], ["hira", "Hiragana"], ["kata", "Katakana"]];
  const COURSE = [["", "Mọi nguồn"], ["n5", "Trong giáo trình N5"], ["kana", "Từ giai đoạn bảng chữ"]];

  /* ----- Trạng thái thư viện: giữ trong phiên trình duyệt, kể cả khi tải lại trang ----- */
  const KEY = "jp-vocab-lib", CTX = "jp-vocab-ctx";
  const read = (store, k, d) => { try { const v = store.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (store, k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const blank = {q: "", level: "", pos: "", status: "", script: "", course: "", scroll: 0};
  const st = Object.assign({}, blank, read(sessionStorage, KEY, {}));
  const keep = () => write(sessionStorage, KEY, st);
  const viewMode = () => read(localStorage, "jp-vocab-view", "list") === "card" ? "card" : "list";

  let n5Set = null;
  const inCourse = id => (n5Set || (n5Set = new Set(C.lessonOrder.map(i => C.lessons[i]).filter(L => L && L.stage === "s2").flatMap(C.lessonWords)))).has(id);
  const isDue = id => { const c = JP.srs.card(id); return !!c && c.due <= Date.now(); };
  function filtered(f = st) {
    const weak = f.status === "weak" ? new Set(JP.srs.weak(500)) : null, q = f.q.trim();
    const list = C.vocabList.filter(w => {
      if (f.level === "unsure" ? !w.verify : f.level === "other" ? w.level !== "Khác" : f.level && w.level !== f.level) return false;
      if (f.pos && !posGroups(w).includes(f.pos)) return false;
      if (f.script && w.script !== f.script) return false;
      if (f.course === "n5" ? !inCourse(w.id) : f.course === "kana" && w.set !== "kana") return false;
      const lv = f.status && JP.srs.level(w.id);
      switch (f.status) {
        case "": return true;
        case "learned": return lv !== "none";
        case "due": return isDue(w.id);
        case "fav": return S.isFav(w.id);
        case "later": return S.isLater(w.id);
        case "weak": return weak.has(w.id);
        default: return lv === f.status;
      }
    });
    if (!q) return list;
    return list.map((w, i) => [w, score(w, q), i]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  }

  /* ----- Hình minh họa: chỉ có cho một số danh từ cụ thể ----- */
  const picture = (w, size = 72) => {
    const code = (JP.data.vocabImages || {})[w.id];
    return code ? `<img class="vpic" src="images/tw/${code}.svg" alt="Hình minh họa: ${u.esc(w.vi)}" width="${size}" height="${size}" loading="lazy">` : "";
  };
  /* Tải hình lỗi thì nói rõ, không để ô ảnh vỡ */
  document.addEventListener("error", e => {
    const img = e.target; if (!img || img.tagName !== "IMG" || !img.classList.contains("vpic")) return;
    const note = document.createElement("span"); note.className = "muted small vpic-miss"; note.textContent = "Không tải được hình."; img.replaceWith(note);
  }, true);

  /* ----- Thư viện ----- */
  const marks = id => {
    const lv = JP.srs.level(id);
    return `<span class="vi-state lv-${lv}">${JP.srs.LEVEL_LABEL[lv]}</span>${isDue(id) ? '<span class="badge due">Cần ôn</span>' : ""}`;
  };
  const toggles = w => `<button type="button" class="fav ${S.isFav(w.id) ? "on" : ""}" data-fav="${w.id}" aria-pressed="${S.isFav(w.id)}" aria-label="Yêu thích">★</button>
    <button type="button" class="later ${S.isLater(w.id) ? "on" : ""}" data-later="${w.id}" aria-pressed="${S.isLater(w.id)}" aria-label="Cần học lại" title="Cần học lại">↻</button>`;
  const level = w => `<span class="badge">${w.level === "Khác" ? (w.verify ? "Chưa rõ" : "Bổ trợ") : w.level + (w.verify ? "?" : "")}</span>`;
  const item = w => `<article class="vitem m-${JP.srs.level(w.id)}">
    <a class="vitem-main" href="#word/${w.id}" data-word="${w.id}">
      ${picture(w, 40)}<span class="vitem-jp jp" lang="ja">${u.esc(w.jp)}</span>
      <span class="vitem-text"><span class="jp muted" lang="ja">${w.jp !== w.reading ? u.esc(w.reading) : ""}</span><span class="vitem-vi">${u.esc(w.vi)}</span></span>
    </a>
    <div class="vitem-meta">${level(w)}${marks(w.id)}</div>
    <div class="vitem-act">${ui.spk(w.reading, "Nghe " + w.vi)}${toggles(w)}</div></article>`;

  function library(root, head) {
    JP.timer.set("learn");
    const restore = st.scroll;
    const select = (k, list, label) => `<select data-f="${k}" aria-label="${label}">${list.map(([v, l]) => `<option value="${v}" ${st[k] === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    root.innerHTML = `${head}
      <div class="search"><input id="vq" type="search" placeholder="Tìm chữ Nhật, romaji, nghĩa" value="${u.esc(st.q)}" aria-label="Tìm từ vựng, nghĩa tiếng Việt gõ không dấu cũng được"></div>
      <details class="vfbox" id="vFilters" ${st.fopen || window.innerWidth >= 900 ? "open" : ""}><summary id="vFSum"></summary>
        <div class="vfilters">${select("level", LEVELS, "Cấp độ JLPT")}${select("pos", [["", "Mọi từ loại"]].concat(POS.map(p => [p[0], p[1]])), "Từ loại")}${select("status", STATUS, "Trạng thái học")}${select("script", SCRIPT, "Kiểu chữ")}${select("course", COURSE, "Nguồn")}</div></details>
      <div class="row between"><span class="muted small num" id="vCount" aria-live="polite"></span>
        <div class="seg small" role="group" aria-label="Kiểu hiển thị"><button data-view="list" aria-pressed="${viewMode() === "list"}">Danh sách</button><button data-view="card" aria-pressed="${viewMode() === "card"}">Thẻ</button></div></div>
      <div class="row wrap"><button class="btn small" id="vFlash">Flashcard các từ đang lọc</button><button class="btn small" id="vQuiz">Kiểm tra nhanh các từ đang lọc</button><button class="btn small ghost" id="vReset">Xóa bộ lọc</button></div>
      <p class="small"><a href="#topic">Học từ mở rộng theo chủ đề</a></p>
      <div id="vList"></div><div id="vRun"></div>
      <p class="muted small">Cấp độ JLPT chỉ mang tính tham khảo, vì JLPT không công bố danh sách từ chính thức. Chỉ xem từ không được tính là đã học.</p>`;
    let list = [];
    const draw = () => {
      list = filtered();
      u.$("#vCount", root).textContent = `${list.length}/${C.vocabList.length} từ`;
      u.$("#vReset", root).hidden = !["q", "level", "pos", "status", "script", "course"].some(k => st[k]);
      const on = ["level", "pos", "status", "script", "course"].filter(k => st[k]).length;
      u.$("#vFSum", root).textContent = on ? `Bộ lọc (đang dùng ${on})` : "Bộ lọc";
      u.$("#vList", root).innerHTML = list.length ? `<div class="vitems ${viewMode()}">${list.map(item).join("")}</div>`
        : `<div class="empty">${st.status === "fav" ? "Chưa có từ yêu thích. Bấm ★ ở một từ để thêm." : st.status === "later" ? "Chưa có từ cần học lại. Bấm ↻ ở một từ để thêm." : st.status === "due" ? "Không có từ nào đến hạn ôn." : "Không tìm thấy từ phù hợp. Thử bỏ bớt bộ lọc."}</div>`;
    };
    draw();
    const changed = () => { st.scroll = 0; keep(); draw(); };
    u.$("#vq", root).oninput = e => { st.q = e.target.value; changed(); };
    u.$("#vFSum", root).onclick = () => { st.fopen = !u.$("#vFilters", root).open; keep(); };
    u.$$("select[data-f]", root).forEach(s => s.onchange = () => { st[s.dataset.f] = s.value; changed(); });
    u.$$("[data-view]", root).forEach(b => b.onclick = () => { write(localStorage, "jp-vocab-view", b.dataset.view); u.$$("[data-view]", root).forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
    u.$("#vReset", root).onclick = () => { Object.assign(st, blank); keep(); library(root, head); };
    u.$("#vFlash", root).onclick = () => { if (!list.length) return u.toast("Không có từ nào trong danh sách."); JP.views.review(root, u.shuffle(list.map(w => w.id)).slice(0, 30), "Flashcard từ vựng"); };
    u.$("#vQuiz", root).onclick = () => {
      if (!list.length) return u.toast("Không có từ nào trong danh sách.");
      const g = JP.gen; const qs = u.sample(list, 10).map((w, i) => [g.wordMeaning, g.wordRead, g.wordFromVi, g.fillBlank, g.sentenceOrder][i % 5](w));
      u.$("#vList", root).innerHTML = "";
      JP.quiz.run(u.$("#vRun", root), {questions: qs, title: "Kiểm tra từ vựng", timeKind: "practice", src: "vocab", again: () => JP.views.vocab(root), back: () => JP.views.vocab(root), backLabel: "Về danh sách"});
    };
    /* Quay lại đúng chỗ đang xem */
    if (restore) setTimeout(() => { if (u.$("#vList", root)) window.scrollTo(0, restore); }, 0);
  }
  /* Ghi vị trí đúng lúc rời thư viện (hoặc tải lại trang). Tệp này nạp trước app.js nên chạy trước khi trang bị vẽ lại. */
  const savePosition = () => { st.scroll = Math.round(window.scrollY); keep(); };
  window.addEventListener("hashchange", e => { if (e.oldURL.endsWith("#vocab") && u.$("#vList .vitems")) savePosition(); });
  window.addEventListener("pagehide", () => { if (location.hash === "#vocab" && u.$("#vList .vitems")) savePosition(); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* Nút yêu thích / học lại ở mọi nơi trong module */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fav],[data-later]"); if (!b) return;
    const fav = b.dataset.fav, on = fav ? S.toggleFav(fav) : S.toggleLater(b.dataset.later);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    u.toast(fav ? (on ? "Đã thêm vào yêu thích." : "Đã bỏ khỏi yêu thích.") : (on ? "Đã thêm vào danh sách cần học lại." : "Đã bỏ khỏi danh sách cần học lại."));
  });

  /* ----- Mở trang chi tiết: nhớ danh sách đang xem để chuyển từ trước / sau ----- */
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-word]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.dataset.word; if (!C.vocab[id]) return;
    e.preventDefault();
    if (location.hash.startsWith("#word/")) { location.replace("#word/" + id); return; }
    const host = a.closest("#sheet") || u.$("#view");
    const ids = location.hash === "#vocab" ? filtered().map(w => w.id) : u.uniq(u.$$("[data-word]", host).map(x => x.dataset.word));
    write(sessionStorage, CTX, {ids, from: location.hash || "#home"});
    location.hash = "#word/" + id;
  });
  function neighbours(id) {
    const ctx = read(sessionStorage, CTX, null);
    const ids = ctx && Array.isArray(ctx.ids) && ctx.ids.includes(id) ? ctx.ids.filter(i => C.vocab[i]) : C.vocabList.map(w => w.id);
    const i = ids.indexOf(id);
    return {prev: ids[i - 1], next: ids[i + 1], i, n: ids.length, from: ctx && ctx.from};
  }
  document.addEventListener("keydown", e => {
    if (!location.hash.startsWith("#word/") || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key === "ArrowLeft" ? "#wPrev" : e.key === "ArrowRight" ? "#wNext" : "";
    const b = k && u.$(k); if (b && !b.disabled) b.click();
  });

  /* ----- Trang chi tiết một từ ----- */
  const showRo = () => S.settings.vocabRomaji === "show" || (S.settings.vocabRomaji !== "hide" && ui.showRo());
  const open = {}; /* phần mở rộng nào đang mở, giữ khi chuyển từ */
  const section = (key, title, body) => body ? `<details class="card wsec" data-sec="${key}" ${open[key] ? "open" : ""}><summary><b>${title}</b></summary>${body}</details>` : "";
  const date = t => new Date(t).toLocaleDateString("vi-VN");
  function word(root, id) {
    const w = C.vocab[id];
    if (!w) { JP.timer.set(null); root.innerHTML = JP.mascot.empty("think", `Không tìm thấy từ này. <a href="#vocab">Về thư viện</a>`); return; }
    JP.timer.set("learn");
    const nb = neighbours(id), c = JP.srs.card(id), ro = showRo();
    const roma = t => ro && t ? `<div class="ro">${u.esc(t)}</div>` : "";
    const kanji = [...w.jp].map(ch => C.kanji[ch]).filter(Boolean);
    const lessons = C.lessonOrder.map(i => C.lessons[i]).filter(L => L && C.lessonWords(L).includes(id));
    const answers = S.events.filter(e => e.act === "answer" && e.item === id), hist = answers.slice(-8).reverse(), okN = answers.filter(e => e.ok).length;
    const rel = w.rel.map(r => C.vocab[r]).filter(Boolean);
    root.innerHTML = `<nav class="crumb"><a href="#vocab" id="wBack">‹ Quay lại</a></nav>
      <header class="page-head">${JP.mascot.side("study", 56)}<h1 class="sr">Chi tiết từ</h1><span class="muted small num">${nb.i + 1}/${nb.n}</span></header>
      <section class="card wmain">
        ${picture(w, 96)}
        <div class="wjp jp" lang="ja">${u.esc(w.jp)}</div>
        ${w.jp !== w.reading ? `<div class="wreading jp" lang="ja">${u.esc(w.reading)}</div>` : ""}
        ${roma(w.ro)}
        <div class="wvi">${u.esc(w.vi)}</div>
        <div class="row center wrap"><span class="badge">${u.esc(w.pos)}</span>${level(w)}${marks(id)}</div>
        <div class="row center wrap"><button class="btn primary" data-speak="${u.esc(w.reading)}">${JP.ICON_SPK} Nghe</button><button class="btn" data-speak="${u.esc(w.reading)}" data-rate="0.65">Nghe chậm</button>${toggles(w)}</div>
        <p class="muted small">${u.esc(JP.speech.sourceLabel(w.reading))}</p>
        <button class="btn ghost small" id="wRo" aria-pressed="${ro}">${ro ? "Ẩn romaji" : "Hiện romaji"}</button>
      </section>
      <section class="card"><p class="eyebrow">Ví dụ</p><div class="ex-row">${ui.spk(w.ex.say, "Nghe câu ví dụ")}<div><div class="jp ex-jp" lang="ja">${w.ex.html}</div>${roma(w.ex.ro)}<div class="ex-vi">${u.esc(w.ex.vi)}</div></div></div></section>
      ${section("use", "Cách dùng", w.use ? `<p>${u.esc(w.use)}</p>` : "")}
      ${section("kanji", "Kanji trong từ", kanji.length ? `<ul class="bullets">${kanji.map(k => `<li><span class="jp big-inline" lang="ja">${u.esc(k.ch)}</span> ${u.esc(k.vi)} <span class="muted small">(âm Hán Việt: ${u.esc(k.hv)})</span></li>`).join("")}</ul>` : "")}
      ${section("rel", "Từ liên quan", rel.length ? `<div class="row wrap">${rel.map(r => `<a class="chip jp" href="#word/${r.id}" data-word="${r.id}">${u.esc(r.jp)} · ${u.esc(r.vi)}</a>`).join("")}</div>` : "")}
      ${section("mem", "Ghi nhớ và lịch sử", `<dl class="kv"><dt>Trạng thái</dt><dd>${JP.srs.LEVEL_LABEL[JP.srs.level(id)]}</dd>
        <dt>Đúng / sai</dt><dd>${answers.length ? `${okN} / ${answers.length - okN}` : "chưa có"}</dd>
        <dt>Lần ôn tới</dt><dd>${c ? (c.due <= Date.now() ? "đang đến hạn" : date(c.due)) : "chưa vào lịch ôn"}</dd>
        <dt>Khoảng cách</dt><dd>${c ? (c.relearn ? "đang học lại" : c.iv ? c.iv + " ngày" : "mới") : "–"}</dd></dl>
        ${hist.length ? `<ul class="bullets small">${hist.map(e => `<li>${when(e)}</li>`).join("")}</ul>` : `<p class="muted small">Chưa có lượt trả lời nào.</p>`}`)}
      ${section("lesson", "Có trong bài học", lessons.length ? `<ul class="bullets">${lessons.map(L => `<li><a href="#lesson/${L.id}">${u.esc(L.title)}</a></li>`).join("")}</ul>` : "")}
      ${c ? "" : `<div class="row center"><button class="btn" id="wLearn">Học từ này</button></div>`}
      <div class="wnav"><button class="btn" id="wPrev"${nb.prev ? "" : "disabled"}>‹ Từ trước</button><button class="btn primary" id="wNext" ${nb.next ? "" : "disabled"}>Từ sau ›</button></div>`;
    u.$$("details[data-sec]", root).forEach(d => d.ontoggle = () => { open[d.dataset.sec] = d.open; });
    const lb = u.$("#wLearn", root); if (lb) lb.onclick = () => JP.vocab.start([id]);
    u.$("#wRo", root).onclick = () => { S.setSetting("vocabRomaji", ro ? "hide" : "show"); word(root, id); };
    /* Chuyển từ thì thay địa chỉ, để nút quay lại vẫn về danh sách */
    u.$("#wPrev", root).onclick = () => { if (nb.prev) location.replace("#word/" + nb.prev); };
    u.$("#wNext", root).onclick = () => { if (nb.next) location.replace("#word/" + nb.next); };
    u.$("#wBack", root).onclick = e => { if (nb.from && history.length > 1) { e.preventDefault(); history.back(); } };
  }
  JP.views.word = word;

  /* ----- Ôn tập từ vựng: việc cần làm, lịch sắp tới, lịch sử ----- */
  function review(root, head) {
    JP.timer.set(null);
    const now = Date.now(), cards = JP.srs.cards().filter(c => C.vocab[c.id]);
    const dueIds = JP.srs.due().filter(id => C.vocab[id]), others = JP.srs.due().length - dueIds.length;
    const endOf = d => u.startOfDay(now) + (d + 1) * u.DAY;
    const later = cards.filter(c => c.due > now).sort((a, b) => a.due - b.due);
    const stat = (v, l) => `<div class="stat-card"><b class="num">${v}</b><span>${l}</span></div>`;
    const hist = S.events.filter(e => e.act === "answer" && C.vocab[e.item]).slice(-30).reverse();
    const link = id => `<a href="#word/${id}" data-word="${id}"><span class="jp" lang="ja">${u.esc(C.vocab[id].jp)}</span> <span class="muted">${u.esc(C.vocab[id].vi)}</span></a>`;
    root.innerHTML = `${head}
      <section class="card"><h2>${dueIds.length ? `${dueIds.length} từ đến hạn ôn` : "Không có từ nào đến hạn"}</h2>
        <p class="muted small">${dueIds.length ? "Từ đang học lại và từ hay quên được hỏi trước." : cards.length ? "Quay lại khi đến lịch, hoặc luyện thêm trong Thư viện." : "Từ sẽ vào lịch ôn khi bạn làm bài học, trả lời sai, hoặc tự đánh giá trên thẻ lật."}</p>
        <div class="row wrap">${dueIds.length ? `<button class="btn primary" id="rvGo">Ôn ${Math.min(dueIds.length, 50)} từ</button>` : ""}${others ? `<a class="btn" href="#review">Ôn cả ${others} mục Kana, Kanji, ngữ pháp</a>` : ""}</div></section>
      <div class="stat-grid">${stat(dueIds.length, "đang đến hạn")}${stat(later.filter(c => c.due < endOf(1)).length, "đến hạn thêm đến hết ngày mai")}${stat(later.filter(c => c.due < endOf(7)).length, "đến hạn thêm trong 7 ngày")}${stat(cards.length, "từ đang trong lịch ôn")}</div>
      <section class="card"><h2>Sắp đến hạn</h2>${later.length ? later.slice(0, 10).map(c => `<div class="lvl-row">${link(c.id)}<span class="muted small num">${date(c.due)}</span></div>`).join("") : `<p class="muted small">Chưa có.</p>`}</section>
      <section class="card"><h2>Lịch sử gần đây</h2>${hist.length ? hist.map(e => `<div class="lvl-row">${link(e.item)}<span class="small">${when(e)}</span></div>`).join("") : `<p class="muted small">Chưa có lượt trả lời nào về từ vựng.</p>`}</section>
      <details class="card wsec"><summary><b>Cách tính lịch ôn</b></summary><ul class="bullets small">
        <li>Chỉ <b>lượt ôn</b> (từ đến hạn) làm giãn lịch. <b>Quên</b>: hỏi lại sau 10 phút; nhớ lại thì khoảng cách còn một phần tư. <b>Khó</b>: tăng ít. <b>Nhớ</b>: ví dụ 1 → 3 → 8 → 20 → 50 ngày. <b>Dễ</b>: tăng nhanh hơn. Tối đa 365 ngày.</li>
        <li>Luyện tập, trò chơi trả lời <b>đúng</b> không đổi lịch. Trả lời <b>sai</b> đưa từ về hàng đợi ôn ngay.</li>
        <li>Làm đúng trong bài học: từ mới vào lịch, ôn lại ngày mai.</li>
        <li>Chỉ xem từ hoặc lật thẻ mà không đánh giá thì không ghi gì.</li></ul></details>`;
    const go = u.$("#rvGo", root); if (go) go.onclick = () => JP.views.review(root, dueIds.slice(0, 50), "Ôn từ vựng");
  }
  const KIND = {review: "Ôn", practice: "Luyện tập", learn: "Bài học"};
  /* Bản ghi trước 1.8.0 không có loại lượt và mức đánh giá */
  const when = e => {
    const kind = KIND[e.k] || (e.skill === "review" ? "Ôn" : "Luyện tập");
    const result = e.skill === "review" && e.q !== undefined ? JP.srs.GRADE[e.q] : e.ok ? "đúng" : "sai";
    return `<span class="muted">${date(e.t)} · ${kind}</span> · <b class="${e.ok ? "ok-text" : "bad-text"}">${u.esc(result)}</b>`;
  };
  return {library, review, filtered, score, posGroups, when, showRo, picture, state: st};
})();
