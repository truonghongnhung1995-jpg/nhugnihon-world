/* Liên kết giữa các phần: tra từ tại chỗ, câu ví dụ cho Kanji, từ liên quan, kiểm tra gói offline. */
JP.links = (() => {
  const u = JP.u, C = JP.C, S = JP.S;

  /* ----- Tra tại chỗ: mở bảng trượt, không rời bài đang học ----- */
  const results = q => {
    const r = JP.more.search(q); if (!r) return `<p class="muted small">Gõ chữ Nhật, romaji hoặc tiếng Việt.</p>`;
    const words = r.words.slice(0, 8).map(w => `<div class="lk-row"><a href="#word/${w.id}"><b class="jp" lang="ja">${u.esc(w.jp)}${w.jp === w.reading ? "" : " · " + u.esc(w.reading)}</b><small class="muted">${u.esc(w.vi)}</small></a><button class="btn small" data-later="${w.id}" aria-pressed="${S.isLater(w.id)}">${S.isLater(w.id) ? "Đã lưu" : "Lưu để học lại"}</button></div>`);
    const kanji = r.kanji.slice(0, 4).map(k => `<button class="kanji-cell" data-lkk="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${u.esc(k.vi)}</small></button>`);
    const grammar = r.grammar.slice(0, 4).map(g => `<div class="lk-row"><a href="#lesson/${g.lesson}"><b class="jp">${u.ruby(g.title)}</b><small class="muted">${u.esc(g.meaning)}</small></a></div>`);
    return words.concat(grammar).join("") + (kanji.length ? `<div class="row wrap">${kanji.join("")}</div>` : "") || `<p class="muted small">Không tìm thấy trong dữ liệu của app (không phải từ điển đầy đủ).</p>`;
  };
  function lookup(prefill = "") {
    JP.ui.open(`<div class="search"><input id="lkq" type="search" value="${u.esc(prefill)}" placeholder="Chữ Nhật, romaji hoặc tiếng Việt" aria-label="Tra từ"></div><div id="lkRes">${results(prefill)}</div>`, "Tra từ");
    const inp = u.$("#lkq"), box = u.$("#lkRes");
    inp.oninput = () => { box.innerHTML = results(inp.value); };
    box.onclick = e => {
      const later = e.target.closest("[data-later]"), k = e.target.closest("[data-lkk]");
      if (later) { const on = S.toggleLater(later.dataset.later); later.textContent = on ? "Đã lưu" : "Lưu để học lại"; later.setAttribute("aria-pressed", on); }
      if (k) JP.ui.kanjiDetail(C.kanji[k.dataset.lkk]);
    };
    inp.focus();
  }
  document.addEventListener("click", e => { if (e.target.closest(".lk-open")) lookup(String(window.getSelection ? window.getSelection() : "").trim().slice(0, 30)); });
  const BUTTON = `<div class="row end lk-bar"><button class="btn small ghost lk-open">Tra từ</button></div>`;
  ["read", "listen", "talk", "lesson"].forEach(name => {
    const view = JP.views[name];
    JP.views[name] = (root, id, ...rest) => { view(root, id, ...rest); if (id && !root.querySelector(".lk-bar")) root.insertAdjacentHTML("beforeend", BUTTON); };
  });

  /* ----- Kanji trong câu ----- */
  const sentences = ch => C.vocabList.filter(w => w.ex && (w.ex.raw || w.ex.jp).includes(ch)).slice(0, 3);
  const kanjiMore = k => { const s = sentences(k.ch); return s.length ? `<p class="eyebrow">Câu ví dụ</p><div class="examples">${s.map(w => `<div class="ex-row">${JP.ui.spk(w.ex.say, "Nghe câu ví dụ")}<div><div class="jp ex-jp" lang="ja">${w.ex.html}</div><div class="ex-vi">${u.esc(w.ex.vi)}</div></div></div>`).join("")}</div>` : ""; };

  /* ----- Từ liên quan: cùng chữ Hán, hoặc cùng chủ đề, bài học ----- */
  function related(w, n = 8) {
    const kanji = [...w.jp].filter(c => C.kanji[c]);
    const byKanji = C.vocabList.filter(x => x.id !== w.id && kanji.some(c => x.jp.includes(c))).slice(0, 5);
    const t = JP.topics.list.find(x => x.id === JP.topics.of[w.id]);
    const L = !t && C.lessonOrder.map(id => C.lessons[id]).find(x => x && C.lessonWords(x).includes(w.id));
    const group = (t ? t.words : L ? C.lessonWords(L) : []).filter(id => id !== w.id && !byKanji.some(x => x.id === id));
    return {kanji: byKanji, group: group.slice(0, n - byKanji.length).map(id => C.vocab[id]), title: t ? t.title : L ? L.title : ""};
  }
  const wordView = JP.views.word;
  JP.views.word = (root, id) => {
    wordView(root, id); const w = C.vocab[id]; if (!w || !root.querySelector(".card")) return;
    const r = related(w), chip = x => `<a class="chip jp" href="#word/${x.id}">${u.esc(x.jp)} – ${u.esc(x.vi)}</a>`;
    if (r.kanji.length || r.group.length) root.insertAdjacentHTML("beforeend", `<section class="card lk-related"><p class="eyebrow">Từ liên quan</p>${r.kanji.length ? `<p class="small">Cùng chữ Hán</p><div class="row wrap">${r.kanji.map(chip).join("")}</div>` : ""}${r.group.length ? `<p class="small">Cùng nhóm: ${u.esc(r.title)}</p><div class="row wrap">${r.group.map(chip).join("")}</div>` : ""}</section>`);
  };

  /* ----- Gói offline của app ----- */
  const appFiles = () => new Promise((resolve, reject) => {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller; if (!sw) return reject(new Error("Chế độ offline chưa sẵn sàng. Hãy tải lại trang một lần."));
    const ch = new MessageChannel(), timer = setTimeout(() => reject(new Error("Bản offline chưa trả lời. Hãy cập nhật app rồi thử lại.")), 4000);
    ch.port1.onmessage = e => { clearTimeout(timer); resolve(e.data); }; sw.postMessage({type: "app-files"}, [ch.port2]);
  });
  async function measure(cache, urls) {
    let bytes = 0; const missing = [];
    for (const f of urls) { const r = await cache.match(f, {ignoreSearch: true}); if (r) bytes += (await r.blob()).size; else missing.push(f); }
    return {bytes, missing};
  }
  const mb = b => (b / 1048576).toFixed(1) + " MB";
  async function packStatus() {
    const info = await appFiles(), cache = await caches.open(info.cache), app = await measure(cache, info.files);
    const audio = await caches.open("nhg-audio-v1"), keys = await audio.keys(), a = await measure(audio, keys.map(k => k.url));
    return {total: info.files.length, missing: app.missing, bytes: app.bytes, audio: keys.length, audioBytes: a.bytes, version: info.cache};
  }
  function packCard(box) {
    box.insertAdjacentHTML("beforeend", `<section class="card" id="pk"><h2>Gói offline của app</h2><p class="muted small">Xóa âm thanh đã tải không ảnh hưởng tiến độ học.</p><div class="row wrap"><button class="btn" id="pkCheck">Kiểm tra gói</button></div><div id="pkOut" aria-live="polite"></div></section>`);
    const out = box.querySelector("#pkOut");
    const check = async () => {
      out.innerHTML = `<p class="muted small">Đang kiểm tra…</p>`;
      try {
        const s = await packStatus();
        out.innerHTML = `<p class="small">Tệp của app: <b>${s.total - s.missing.length}/${s.total}</b> (${mb(s.bytes)}). Âm thanh đã tải: ${s.audio} tệp (${mb(s.audioBytes)}).</p>
          ${s.missing.length ? `<p class="bad-text small">Thiếu ${s.missing.length} tệp: có thể không dùng đủ khi mất mạng.</p><button class="btn small" id="pkFix">Tải lại tệp thiếu</button>` : `<p class="ok-text small">Đủ tệp để dùng offline.</p>`}
          ${s.audio ? `<button class="btn small ghost" id="pkDrop">Xóa âm thanh đã tải</button>` : ""}`;
        const fix = out.querySelector("#pkFix"); if (fix) fix.onclick = () => { navigator.serviceWorker.controller.postMessage({type: "cache-files", files: s.missing}); u.toast("Đang tải lại…"); setTimeout(check, 3000); };
        const drop = out.querySelector("#pkDrop"); if (drop) drop.onclick = async () => { if (drop.dataset.c !== "1") { drop.dataset.c = "1"; drop.textContent = "Xác nhận xóa âm thanh đã tải"; return; } await caches.delete("nhg-audio-v1"); check(); };
      } catch (e) { out.innerHTML = `<p class="small">${u.esc(e.message)}</p>`; }
    };
    box.querySelector("#pkCheck").onclick = check;
  }
  const profile = JP.views.profile;
  JP.views.profile = (root, tab) => { profile(root, tab); const box = root.querySelector("#pBody"); if (box && tab === "data") packCard(box); if (box && (!tab || tab === "overview")) box.insertAdjacentHTML("afterbegin", `<a class="card sk-row" href="#map"><span class="sk-g jp" aria-hidden="true">図</span><span class="sk-t"><b>Bản đồ kiến thức</b><small class="muted">Giáo trình, mức thành thạo, sẵn sàng thi</small></span></a>`); };

  return {lookup, kanjiMore, sentences, related, packStatus};
})();
