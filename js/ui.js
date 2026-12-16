/* Thành phần giao diện dùng chung. */
JP.ui = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const SPK = () => JP.ICON_SPK;

  /* ----- Tiến độ bài học ----- */
  const readyLessons = () => C.lessonOrder.filter(id => C.lessons[id]);
  const prereqOk = L => (L.prereq || []).every(S.isDone);
  const locked = L => S.settings.mode === "path" && !prereqOk(L);
  function nextLesson() {
    const ids = readyLessons();
    const id = ids.find(id => !S.isDone(id) && prereqOk(C.lessons[id])) || ids.find(id => !S.isDone(id));
    return id ? C.lessons[id] : null; /* null = đã hoàn thành mọi bài hiện có */
  }
  const stageProgress = s => { const ids = s.chapters.flatMap(c => c.lessons); return {done: ids.filter(S.isDone).length, total: ids.length}; };
  function showRo() { const m = S.settings.romaji; return m === "always" || (m === "auto" && !S.isDone("L1-15")); }
  /* Romaji: hiện trực tiếp ở giai đoạn đầu, sau đó ẩn sau nút chạm để xem */
  const ro = text => !text ? "" : showRo() ? `<span class="ro">${u.esc(text)}</span>` : `<button class="ro-hidden" data-ro="${u.esc(text)}" aria-label="Hiện romaji">romaji</button>`;
  document.addEventListener("click", e => { const b = e.target.closest(".ro-hidden"); if (b) { b.outerHTML = `<span class="ro">${u.esc(b.dataset.ro)}</span>`; } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-speak]"); if (b) JP.speech.speak(b.dataset.speak, b.dataset.rate ? +b.dataset.rate : undefined); });
  const spk = (text, label = "Nghe") => `<button class="speak" data-speak="${u.esc(text)}" aria-label="${label}">${SPK()}</button>`;

  /* ----- Khối nội dung bài học ----- */
  function blocks(list, L) {
    return list.map(b => {
      switch (b.t) {
        case "p": return `<p>${u.fmt(b.text)}</p>`;
        case "tip": return `<div class="callout tip"><b>Mẹo</b><p>${u.fmt(b.text)}</p></div>`;
        case "warn": return `<div class="callout warn"><b>Lưu ý</b><p>${u.fmt(b.text)}</p></div>`;
        case "list": return `<ul class="bullets">${b.items.map(i => `<li>${u.fmt(i)}</li>`).join("")}</ul>`;
        case "table": return `<div class="table-wrap"><table><thead><tr>${b.head.map(h => `<th>${u.esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td class="${/[぀-ヿ一-龯]/.test(c) ? "jp" : ""}">${u.ruby(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        case "ex": return `<div class="examples">${b.items.map(x => `<div class="ex-row">${spk(x.jp)}<div><div class="jp ex-jp" lang="ja">${u.ruby(x.jp)}</div>${ro(x.ro)}<div class="ex-vi">${u.esc(x.vi)}</div>${x.note ? `<div class="muted small">${u.esc(x.note)}</div>` : ""}</div></div>`).join("")}</div>`;
        case "dialog": return `<div class="dialog">${b.title ? `<p class="eyebrow">${u.esc(b.title)}</p>` : ""}${b.lines.map(l => `<div class="line"><span class="who">${u.esc(l.who)}</span><div>${spk(l.jp)} <span class="jp" lang="ja">${u.ruby(l.jp)}</span> ${ro(l.ro)}<div class="ex-vi">${u.esc(l.vi)}</div></div></div>`).join("")}
          <div class="row"><button class="btn ghost small" data-speak="${u.esc(b.lines.map(l => l.jp).join(" "))}">${SPK()} Nghe cả đoạn</button></div></div>`;
        /* Bài đọc: đọc trước, bản dịch ẩn để tự kiểm tra */
        case "reading": return `<div class="reading">${b.title ? `<p class="eyebrow">${u.esc(b.title)}</p>` : ""}<div class="reading-text jp" lang="ja">${b.text.split("\n").map(p => `<p>${u.ruby(p)}</p>`).join("")}</div>
          <div class="row wrap">${spk(b.text.replace(/\n/g, " "), "Nghe bài đọc")}<details class="small"><summary>Xem bản dịch</summary><p>${u.esc(b.vi)}</p></details></div></div>`;
        /* Bài nghe: nghe trước, lời thoại ẩn. Giọng đọc là giọng máy (ghi rõ trong app). */
        case "listen": return `<div class="listen">${b.title ? `<p class="eyebrow">${u.esc(b.title)}</p>` : ""}<p class="small muted">Nghe đoạn hội thoại rồi làm bài ở tab Kiểm tra. Chỉ xem lời thoại sau khi đã nghe ít nhất hai lần.</p>
          <div class="row wrap"><button class="btn primary small" data-speak="${u.esc(b.lines.map(l => l.jp).join("。"))}">${SPK()} Nghe hội thoại</button><button class="btn ghost small" data-speak="${u.esc(b.lines.map(l => l.jp).join("。"))}" data-rate="0.75">Nghe chậm</button></div>
          <details><summary class="small">Xem lời thoại</summary>${b.lines.map(l => `<div class="line"><span class="who">${u.esc(l.who)}</span><div><span class="jp" lang="ja">${u.ruby(l.jp)}</span><div class="ex-vi">${u.esc(l.vi)}</div></div></div>`).join("")}</details></div>`;
        case "pairs": {
          const gs = C.confusables.filter(g => b.only ? g.chars.some(c => b.only.includes(c)) : g.chars.every(c => C.kana[c] && C.kana[c].script === b.script));
          return `<div class="pairs">${gs.map(g => `<div class="pair"><div class="pair-chars">${g.chars.map(c => `<button class="pair-ch jp" data-speak="${c}" lang="ja">${c}<small>${C.kana[c].ro}</small></button>`).join("")}</div><p class="small">${u.esc(g.tip)}</p></div>`).join("")}</div>`;
        }
        default: return "";
      }
    }).join("");
  }

  /* ----- Thẻ chữ kana (chi tiết) ----- */
  function kanaDetail(k) {
    JP.srs.introduce(k.id);
    const w = k.ex && C.vocab[k.ex];
    const lv = JP.srs.level(k.id);
    open(`<div class="kana-detail">
      <div class="kd-top"><div id="kdStroke" class="kd-stroke"></div>
        <div class="kd-info"><div class="kd-ro">${u.esc(k.ro)}</div>${spk(k.ch, "Nghe chữ " + k.ch)}
        <p class="muted small">${k.script === "hira" ? "Hiragana" : "Katakana"} · ${JP.write.count(k.ch) || "?"} nét · ${JP.srs.LEVEL_LABEL[lv]}</p>
        ${k.pair ? `<p class="small">${k.script === "hira" ? "Katakana" : "Hiragana"} tương ứng: <span class="jp big-inline">${u.esc(k.pair)}</span></p>` : ""}</div></div>
      ${JP.memory ? JP.memory.panel(k.id) : ""}
      ${w ? `<div class="kd-word"><p class="eyebrow">Từ ví dụ</p>${wordLine(w)}</div>` : (JP.data.kana.rare || {})[k.ch] ? `<p class="callout tip">${u.esc(JP.data.kana.rare[k.ch])}</p>` : ""}
      <p class="eyebrow">Luyện viết</p><div id="kdPad"></div></div>`, k.ch);
    JP.write.viewer(u.$("#kdStroke"), k.ch);
    JP.write.pad(u.$("#kdPad"), k.ch, (ok, msg) => { S.answer(k.id, ok, "write", "self"); u.toast(msg); });
  }
  function wordLine(w) {
    return `<div class="word-line">${spk(w.reading)}<div><span class="jp word-jp" lang="ja">${u.esc(w.jp)}</span>${w.jp !== w.reading ? ` <span class="jp muted">${u.esc(w.reading)}</span>` : ""} ${ro(w.ro)} <span class="word-vi">${u.esc(w.vi)}</span>
      <div class="ex-mini">${spk(w.ex.say, "Nghe câu ví dụ")}<span class="jp" lang="ja">${w.ex.html}</span> <span class="muted">${u.esc(w.ex.vi)}</span></div></div>
      <button class="btn ghost small" data-word="${w.id}">Chi tiết</button></div>`;
  }
  /* Chi tiết từ là một trang riêng (js/views-vocab.js) */
  const wordDetail = w => { if (w) location.hash = "#word/" + w.id; };

  /* ----- Kanji ----- */
  /* Bộ thủ (ký tự bộ Khang Hy bắt đầu từ U+2F00) và các chữ dễ nhìn nhầm có trong app */
  function radicalHTML(k) {
    const n = (JP.data.radicals || {})[k.ch], name = n && (JP.data.radicalNames || {})[n];
    const sim = (JP.data.kanjiSimilar || []).filter(g => g[0].includes(k.ch)).map(g => [g[0].filter(c => c !== k.ch && C.kanji[c]), g[1]]).filter(g => g[0].length);
    return `${n ? `<p class="small"><b>Bộ thủ:</b> <span class="jp" lang="ja">${String.fromCharCode(0x2F00 + n - 1)}</span> ${name ? `${u.esc(name[0])} (${u.esc(name[1])}) · ` : ""}bộ số ${n}</p>` : ""}
      ${sim.length ? `<p class="eyebrow">Chữ dễ nhầm</p>${sim.map(([chs, tip]) => `<div class="row wrap kd-sim">${chs.map(c => kanjiCell(C.kanji[c])).join("")}</div><p class="muted small">${u.esc(tip)}</p>`).join("")}` : ""}`;
  }
  function kanjiDetail(k) {
    JP.srs.introduce(k.id);
    open(`<div class="kana-detail">
      <div class="kd-top"><div id="kdStroke" class="kd-stroke"></div>
        <div class="kd-info"><div class="kd-ro">${u.esc(k.hv)}</div><p><b>${u.esc(k.vi)}</b></p>
        <dl class="kv small"><dt>Âm On</dt><dd class="jp">${u.esc(k.on.join("、") || "—")}</dd><dt>Âm Kun</dt><dd class="jp">${u.esc(k.kun.join("、") || "—")}</dd>
        <dt>Số nét</dt><dd>${JP.write.count(k.ch) || "?"}</dd><dt>Ghi nhớ</dt><dd>${JP.srs.LEVEL_LABEL[JP.srs.level(k.id)]}</dd></dl>
        ${k.verify ? `<span class="badge verify">cần kiểm chứng cấp độ</span><p class="muted small">${u.esc(k.refNote)}</p>` : ""}</div></div>
      ${radicalHTML(k)}
      ${JP.links ? JP.links.kanjiMore(k) : ""}
      ${JP.memory ? JP.memory.panel(k.id) : ""}
      <p class="muted small">Âm On là cách đọc gốc Hán (viết bằng Katakana), thường dùng trong từ ghép. Âm Kun là cách đọc thuần Nhật (Hiragana), thường dùng khi chữ đứng một mình hoặc có đuôi Hiragana.</p>
      <p class="eyebrow">Từ ví dụ</p><div class="examples">${k.ex.map(e => `<div class="ex-row">${spk(e.r)}<div><span class="jp ex-jp" lang="ja">${u.esc(e.w)}</span> <span class="jp muted">${u.esc(e.r)}</span><div class="ex-vi">${u.esc(e.vi)}</div></div></div>`).join("")}</div>
      <p class="eyebrow">Luyện viết</p><div id="kdPad"></div></div>`, k.ch + " · " + k.hv);
    JP.write.viewer(u.$("#kdStroke"), k.ch);
    JP.write.pad(u.$("#kdPad"), k.ch, (ok, msg) => { S.answer(k.id, ok, "write", "self"); u.toast(msg); });
  }
  const kanjiCell = k => `<button class="kanji-cell lv-${JP.srs.level(k.id)}" data-kanji="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${u.esc(k.hv)}</small></button>`;
  document.addEventListener("click", e => { const b = e.target.closest("[data-kanji]"); if (b && C.kanji[b.dataset.kanji]) { kanjiDetail(C.kanji[b.dataset.kanji]); const lv = JP.srs.level("kanji:" + b.dataset.kanji); if (b.classList.contains("kj-main")) b.parentNode.className = "kj m-" + lv; else b.className = "kanji-cell lv-" + lv; } });

  /* ----- Ngữ pháp ----- */
  function grammarCard(g, open) {
    return `<details class="grammar card gm m-${JP.srs.level(g.id)}" ${open ? "open" : ""}><summary><span class="g-title jp">${u.ruby(g.title)}</span><span class="g-mean">${u.esc(g.meaning)}</span></summary>
      ${g.form ? `<div class="g-form jp">${g.form.map(f => `<div>${u.ruby(f)}</div>`).join("")}</div>` : ""}
      <p>${u.fmt(g.explain)}</p>
      <div class="examples">${g.ex.map(x => `<div class="ex-row">${spk(x.jp)}<div><div class="jp ex-jp" lang="ja">${u.ruby(x.jp)}</div>${ro(x.ro)}<div class="ex-vi">${u.esc(x.vi)}</div></div></div>`).join("")}</div>
      ${g.note ? `<div class="callout tip"><b>Lưu ý</b><p>${u.fmt(g.note)}</p></div>` : ""}
      ${(JP.data.talks || []).some(t => t.lesson === g.lesson) ? `<p class="small">Hội thoại cùng bài: ${JP.data.talks.filter(t => t.lesson === g.lesson).map(t => `<a href="#talk/${t.id}">${u.esc(t.title)}</a>`).join(" · ")}</p>` : ""}</details>`;
  }

  /* ----- Bảng trượt (sheet) ----- */
  function open(html, title) {
    const sh = u.$("#sheet");
    sh.innerHTML = `<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="${u.esc(title || "Chi tiết")}"><div class="sheet-bar"><span class="jp">${u.esc(title || "")}</span><button class="btn ghost small" id="sheetClose" aria-label="Đóng">Đóng ✕</button></div><div class="sheet-body">${html}</div></div>`;
    sh.hidden = false; document.body.classList.add("noscroll");
    u.$("#sheetClose").onclick = close;
    sh.onclick = e => { if (e.target === sh) close(); };
    u.$("#sheetClose").focus();
  }
  function close() { const sh = u.$("#sheet"); sh.hidden = true; sh.innerHTML = ""; document.body.classList.remove("noscroll"); }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !u.$("#sheet").hidden) close(); });

  const levelLabel = () => {
    const n = nextLesson(); if (!n) return "Đã hoàn thành các bài hiện có";
    const s = C.stageOf(n.stage); return `Giai đoạn ${s.no} – ${s.name}`;
  };
  return {readyLessons, prereqOk, locked, nextLesson, stageProgress, showRo, ro, spk, blocks, kanaDetail, kanjiDetail, kanjiCell, grammarCard, wordDetail, wordLine, open, close, levelLabel};
})();
