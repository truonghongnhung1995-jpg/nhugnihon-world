/* Nhugnihon World – màn hình thế giới (bản 6.3): canvas, HUD, bản đồ nhỏ, ngăn kéo Phép ngôn ngữ, túi (túi đồ, ngôn linh, trang trí),
   nhật ký, hội thoại, tạm dừng + tùy chọn âm thanh/hiệu ứng, lưu cảnh và vị trí. */
JP.views.world = (root) => {
  const u = JP.u, S = JP.S, W = JP.world, FX = JP.worldFx, M = JP.magic, Q = JP.story, MT = JP.worldMeta;
  const saved = S.settings.world || {};
  const ic = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', zoom: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2M8.5 11h5M11 8.5v5"/>', magic: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    bag: '<path d="M6 8h12l1 12H5zM9 8V6a3 3 0 016 0v2"/>', book: '<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM8 4v13"/>', pause: '<path d="M8 5v14M16 5v14"/>', map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2zM9 4v14M15 6v14"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const I = n => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;
  root.innerHTML = `<div class="wd-wrap">
    <canvas id="wdCv" role="img" aria-label="Thế giới Sakura-machi: Mochi đi bộ trong khu phố, nhìn từ trên xuống nghiêng"></canvas>
    <div class="wd-hud"><button class="wd-btn" id="wdMenuBtn" aria-label="Mở menu học tập" aria-expanded="false">${I("menu")}</button>
      <button class="wd-title" id="wdTitle" aria-label="Nhiệm vụ hiện tại, bấm để mở nhật ký"><span class="wd-sc"><b id="wdSc">Sakura-machi</b> <small id="wdTod"></small></span><span class="wd-quest" id="wdQ"></span></button>
      <span class="wd-right"><button class="wd-btn" id="wdMBtn" aria-label="Mở phép ngôn ngữ">${I("magic")}</button><button class="wd-btn" id="wdBBtn" aria-label="Mở túi">${I("bag")}</button><button class="wd-btn" id="wdJBtn" aria-label="Mở nhật ký nhiệm vụ">${I("book")}</button><button class="wd-btn" id="wdPBtn" aria-label="Tạm dừng và tùy chọn">${I("pause")}</button></span></div>
    <button class="wd-mini" id="wdMini" aria-label="Bản đồ nhỏ, bấm để phóng to"><canvas id="wdMiniCv" width="132" height="132"></canvas></button>
    <div class="wd-joy" id="wdJoy" aria-label="Cần điều khiển: kéo để đi" role="application"><div class="wd-knob" id="wdKnob"></div></div>
    <button class="wd-zoom" id="wdZ" aria-label="Đổi cỡ nhìn: gần hoặc toàn cảnh">${I("zoom")}</button><button class="wd-act" id="wdAct" hidden aria-label="Chạm vật ở gần">E</button>
    <div class="wd-card" id="wdCard" hidden role="status" aria-live="polite"></div>
    <div class="wd-toast" id="wdToast" hidden role="status"></div>
    <div class="wd-journal wd-panel" id="wdJ" hidden role="dialog" aria-label="Nhật ký nhiệm vụ"></div>
    <div class="wd-bag wd-panel" id="wdB" hidden role="dialog" aria-label="Túi"></div>
    <div class="wd-magic" id="wdM" hidden role="dialog" aria-label="Phép ngôn ngữ"></div>
    <div class="wd-pause" id="wdP" hidden role="dialog" aria-label="Tạm dừng"></div>
    <nav class="wd-menu" id="wdMenu" hidden aria-label="Menu học tập">
      <a href="#world3d">Thế giới 3D (thử nghiệm)</a><a href="#home">Trang chủ</a><a href="#study">Học</a><a href="#vocab">Từ vựng</a><a href="#ontap">Ôn tập</a><a href="#practice">Luyện tập</a><a href="#games">Trò chơi</a><a href="#profile">Hồ sơ</a>
    </nav>
    <p class="wd-help muted small" id="wdHelp">Kéo cần trái để đi · chạm E để tương tác · mở sách Phép để nói tiếng Nhật</p>
  </div>`;
  document.body.classList.add("world-playing");
  const helpT = setTimeout(() => { const h = u.$("#wdHelp", root); if (h) h.hidden = true; }, 9000);
  const cv = u.$("#wdCv", root), card = u.$("#wdCard", root), act = u.$("#wdAct", root), toastEl = u.$("#wdToast", root);
  let cardTimer = 0, cardObj = null, toastTimer = 0;
  const toast = t => { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2800); };
  const showCard = (html, obj) => { card.innerHTML = html + `<button class="wd-x" aria-label="Đóng">×</button>`; card.hidden = false; cardObj = obj || null; u.$(".wd-x", card).onclick = hideCard; clearTimeout(cardTimer); cardTimer = setTimeout(hideCard, 9000); };
  const hideCard = () => { card.hidden = true; cardObj = null; clearTimeout(cardTimer); };
  const vocabHtml = id => { const w = JP.C && JP.C.vocab && JP.C.vocab[id]; if (!w) return ""; return `<p class="jp wd-ja" lang="ja">${u.esc(w.reading)}${w.jp && w.jp !== w.reading ? ` <span class="muted">${u.esc(w.jp)}</span>` : ""}</p><p>${u.esc(w.vi)}</p><div class="row wrap">${JP.ui.spk(w.reading, "Nghe từ")}</div>`; };
  const panels = {journal: u.$("#wdJ", root), bag: u.$("#wdB", root), magic: u.$("#wdM", root), pause: u.$("#wdP", root)};
  const openOnly = name => { hideCard(); Object.entries(panels).forEach(([k, el]) => { if (k !== name) el.hidden = true; }); };
  const syncShift = () => { const r = root.querySelector(".wd-wrap").getBoundingClientRect(); g.shift(panels.magic.hidden ? 0 : Math.min(r.height * 0.2, 150)); };
  /* ---------- trạng thái lưu ---------- */
  const wf = Object.assign({window: false, lamp: false, bag: {}}, S.settings.worldFlags || {});
  const saveFlags = () => S.setSetting("worldFlags", {window: !!g.st.flags.window, lamp: !!g.st.flags.lamp, bag: wf.bag});
  let tcache = {t: 0, v: {leaves: 0, bloom: 0, gold: 0}, words: []};
  const treeInfo = () => {
    if (Date.now() - tcache.t < 15000) return tcache.v;
    let leaves = 0, bloom = 0;
    try { const idx = JP.GC.skillIndex(); Object.values(idx).forEach(it => { const sk = Object.values(it); if (sk.some(x => x.ok > 0)) leaves++; if (sk.some(x => x.mastered)) bloom++; }); } catch (e) {}
    const seen = new Set(), words = [];
    try { S.events.filter(e => e.act === "answer" && e.ok && e.item).sort((a, b) => b.t - a.t).forEach(e => { if (!seen.has(e.item) && words.length < 5 && JP.C.vocab[e.item]) { seen.add(e.item); words.push(e.item); } }); } catch (e) {}
    tcache = {t: Date.now(), v: {leaves, bloom, gold: Q.state().kotodama.length}, words}; return tcache.v;
  };
  /* ---------- nhật ký ---------- */
  const journal = panels.journal;
  const hearts = lv => "♥".repeat(lv) + "♡".repeat(3 - lv);
  const drawJournal = () => {
    const q = Q.state(), cur = Q.STEPS.find(([k]) => !q[k]);
    journal.innerHTML = `<button class="wd-x" aria-label="Đóng nhật ký">×</button><p class="eyebrow">Tập 1</p><h2>Lá thư không có địa chỉ</h2><ol class="wd-steps">${Q.STEPS.map(([k, t]) => `<li class="${q[k] ? "done" : cur && cur[0] === k ? "cur" : ""}">${q[k] ? "✓ " : ""}${u.esc(t)}</li>`).join("")}</ol>
      <h3>Dân phố</h3><ul class="wd-fr">${["mio", "kenta", "hanae"].map(n => { const f = MT.friend(n); return `<li><b>${u.esc(Q.NPC[n].name)}</b> <span class="wd-heart" aria-label="Thân thiết mức ${f.level}/3">${hearts(f.level)}</span> <span class="muted small">${f.label}${f.next ? ` · còn ${f.next - f.xp} điểm` : ""}</span></li>`; }).join("")}</ul>
      <p class="muted small">Nói chuyện mỗi ngày với dân phố để thân hơn (mỗi người +1 điểm mỗi ngày).</p>
      <h3>Lá lời (kotodama)</h3>${q.kotodama.length ? q.kotodama.map(k => `<p class="jp wd-ja" lang="ja">${u.esc(Q.KOTODAMA[k].ja)} <span class="muted small">${u.esc(Q.KOTODAMA[k].vi)}</span></p>`).join("") : `<p class="muted small">Chưa có. Hoàn thành tập 1 để nhận lá đầu tiên.</p>`}${q.done ? `<p class="muted small">Tập 1 đã xong. Khu phố đã hồi sinh. Tập 2 sẽ có ở phiên bản sau.</p>` : ""}`;
    u.$(".wd-x", journal).onclick = () => { journal.hidden = true; };
  };
  const toggle = (name, draw) => { const el = panels[name]; if (el.hidden) { openOnly(name); el.hidden = false; draw(); } else el.hidden = true; syncShift(); };
  u.$("#wdJBtn", root).onclick = () => toggle("journal", drawJournal);
  u.$("#wdTitle", root).onclick = () => toggle("journal", drawJournal);
  const questLabel = () => { const q = Q.state(), cur = Q.STEPS.find(([k]) => !q[k]); const el = u.$("#wdQ", root); if (el) el.textContent = cur ? ({letter: "Nhặt lá thư", mio: "Hỏi Mio về lá thư", kenta: "Mua trà ở Konbini", done: "Đưa trà và thư cho Bà Hanae"})[cur[0]] : "Tập 1 hoàn thành"; };
  const refreshRev = () => { g.setRev(Q.rev()); questLabel(); };
  /* ---------- Phép ngôn ngữ ---------- */
  const mp = panels.magic;
  let sel = {target: null, verb: null}, mres = null, typed = "", chipsUsed = false, edited = false, recall = false, task = M.TASKS[0], evNote = "";
  const KLAB = {ok: "Mochi đã làm", okidle: "Câu đúng (đã ở trạng thái đó)", need: "Câu đúng, nhưng thiếu điều kiện", odd: "Đúng ngữ pháp, nhưng không hợp nghĩa", grammar: "Sai ngữ pháp", unsupported: "Ngoài phạm vi phép (không tính là lỗi)", empty: ""};
  const partOf = () => sel.target && M.PLACES[sel.target] ? (sel.verb && sel.verb !== "iku" ? "を" : "へ") : "を";
  const sentence = () => { const t = sel.target, T = t && (M.NOUNS[t] || M.PLACES[t]); return (T ? T.ja + partOf() + " " : "") + (sel.verb ? M.VERBS[sel.verb].masu : ""); };
  const syncFromText = text => { const p = M.parse(text); sel.target = p && (p.noun || p.place) || null; sel.verb = p && p.verb || null; };
  const syncChips = () => { u.$$("[data-t]", mp).forEach(b => b.setAttribute("aria-pressed", String(sel.target === b.dataset.t))); u.$$("[data-v]", mp).forEach(b => b.setAttribute("aria-pressed", String(sel.verb === b.dataset.v))); const ms = u.$("#wdMS", mp); if (ms) ms.textContent = sentence(); };
  const drawMagic = () => {
    const bag = Object.keys(wf.bag).filter(k => wf.bag[k] > 0), r = mres;
    const kk = r ? (r.kind === "ok" && !r.done ? "okidle" : r.kind) : "";
    mp.innerHTML = `<div class="wd-mh"><b>Phép ngôn ngữ</b><label class="wd-sw" title="Tự nhớ: ẩn chip và ví dụ, bạn tự gõ câu"><input type="checkbox" id="wdRc" ${recall ? "checked" : ""}> Tự nhớ</label><button class="wd-x" aria-label="Đóng phép ngôn ngữ">×</button></div>
      ${recall ? `<p class="wd-task">Nhiệm vụ: <b>${u.esc(task[0])}</b> <button class="btn small ghost" id="wdTk" type="button">Đổi</button></p>` : `<p class="muted small wd-tip">Chạm chip hoặc tự gõ (kana, romaji, kanji). Ví dụ: mado o akemasu</p>`}
      <form id="wdMF" class="row" autocomplete="off"><input id="wdMI" type="text" lang="ja" enterkeyhint="go" placeholder="${recall ? "Gõ câu tiếng Nhật" : "まどを あけます"}" aria-label="Câu tiếng Nhật" value="${u.esc(typed)}"><button class="btn primary" type="submit">Làm đi</button></form>
      ${r ? `<div class="wd-mres ${kk}" role="status"><p class="wd-kind">${KLAB[kk] || ""}</p>${r.say ? `<p class="jp wd-ja" lang="ja">${u.esc(r.say)} ${JP.ui.spk(r.say, "Nghe câu")}</p>` : ""}<p>${u.esc(r.vi || r.msg || "")}</p>${r.fix && r.kind !== "ok" ? `<p class="small">Gợi ý: <span class="jp" lang="ja">${u.esc(r.fix)}</span></p>` : ""}${evNote ? `<p class="muted small">${u.esc(evNote)}</p>` : ""}</div>` : ""}
      ${recall ? "" : `<div class="wd-chips" aria-label="Vật">${Object.entries(M.NOUNS).map(([k, n]) => `<button type="button" class="chip jp" data-t="${k}" aria-pressed="${sel.target === k}">${n.ja}<small class="muted"> ${n.vi}</small></button>`).join("")}</div>
      <div class="wd-chips" aria-label="Nơi">${Object.entries(M.PLACES).map(([k, n]) => `<button type="button" class="chip jp" data-t="${k}" aria-pressed="${sel.target === k}">${n.ja}<small class="muted"> ${n.vi.replace(/ \(.*\)/, "")}</small></button>`).join("")}</div>
      <div class="wd-chips" aria-label="Động từ">${Object.entries(M.VERBS).map(([k, v]) => `<button type="button" class="chip jp" data-v="${k}" aria-pressed="${sel.verb === k}">${v.masu}<small class="muted"> ${v.vi}</small></button>`).join("")}</div>`}
      ${bag.length ? `<p class="muted small">Túi: ${bag.map(k => `${M.NOUNS[k].ja} ×${wf.bag[k]}`).join("  ")}</p>` : ""}
      <p class="jp wd-ja wd-sent" id="wdMS" ${recall ? "hidden" : ""}>${u.esc(sentence())}</p>`;
    u.$(".wd-x", mp).onclick = () => { mp.hidden = true; syncShift(); };
    u.$("#wdRc", mp).onchange = e => { recall = e.target.checked; sel = {target: null, verb: null}; typed = ""; mres = null; evNote = ""; chipsUsed = false; if (recall) task = M.TASKS[Math.floor(Math.random() * M.TASKS.length)]; drawMagic(); };
    const tk = u.$("#wdTk", mp); if (tk) tk.onclick = () => { task = M.TASKS[Math.floor(Math.random() * M.TASKS.length)]; drawMagic(); };
    const inp = u.$("#wdMI", mp);
    u.$$("[data-t]", mp).forEach(b => b.onclick = () => { sel.target = sel.target === b.dataset.t ? null : b.dataset.t; chipsUsed = true; inp.value = typed = sentence(); syncChips(); });
    u.$$("[data-v]", mp).forEach(b => b.onclick = () => { sel.verb = sel.verb === b.dataset.v ? null : b.dataset.v; chipsUsed = true; inp.value = typed = sentence(); syncChips(); });
    inp.onfocus = e => e.target.select();
    inp.oninput = e => { typed = e.target.value; edited = true; syncFromText(typed); syncChips(); };
    u.$("#wdMF", mp).onsubmit = e => { e.preventDefault(); cast(inp.value); };
  };
  const cast = text => {
    const q = Q.state(), r = M.cast(text, {scene: g.st.scene, bag: wf.bag, letter: q.letter, flags: g.st.flags});
    r.text = text; mres = r;
    const via = chipsUsed ? "chip" : "typed", apply = recall && r.kind === "ok" && task[1] === r.tgt && task[2] === r.verb;
    const ev = M.evidence(r, {via, recall, apply});
    evNote = !ev.level ? "" : ev.logged ? ({assist: "Đã ghi: ghép câu có hỗ trợ (chip).", build: "Đã ghi: tự gõ, vẫn có chip gợi ý.", recall: "Đã ghi: tự nhớ (không gợi ý).", apply: "Đã ghi: vận dụng đúng nhiệm vụ (không gợi ý)."})[ev.level] : "Hôm nay mục này đã ghi đủ, lần này chỉ luyện thêm (không làm lệch tiến độ).";
    if (r.kind === "ok" && r.done) { FX.play("ok"); typed = ""; chipsUsed = false; edited = false; sel = {target: null, verb: null}; if (recall) task = M.TASKS[Math.floor(Math.random() * M.TASKS.length)]; } else if (r.kind === "odd" || r.kind === "grammar") FX.play("no"); else FX.play("soft");
    tcache.t = 0; g.refreshTree();
    const e = r.effect || {};
    if (r.anim) g.fx(r.anim);
    if (e.flag) { g.st.flags[e.flag] = true; saveFlags(); }
    if (e.buy) { wf.bag[e.buy] = (wf.bag[e.buy] || 0) + 1; saveFlags(); }
    if (e.use) { wf.bag[e.use] = Math.max(0, (wf.bag[e.use] || 0) - 1); saveFlags(); }
    if (e.go) { const sc = JP.worldData.scenes[e.go]; mp.hidden = true; syncShift(); setTimeout(() => g.go(e.go, sc.spawn[0], sc.spawn[1]), 650); }
    if (e.msg) showCard(`<p>${u.esc(e.msg)}</p>`);
    if (r.kind === "ok" && r.anim && r.anim.t === "readLetter") showCard(`<p class="eyebrow">Lá thư</p><p class="jp wd-ja" lang="ja">さくらの はなが さいたら、また あいましょう。</p><p>Khi hoa anh đào nở, hãy gặp lại nhé.</p>${JP.ui.spk("さくらの はなが さいたら、また あいましょう。", "Nghe thư")}`);
    if (!mp.hidden) drawMagic();
    if (!mp.hidden && r.kind === "ok" && r.done) { const i = u.$("#wdMI", mp); if (i && !recall) i.value = ""; }
  };
  u.$("#wdMBtn", root).onclick = () => toggle("magic", drawMagic);
  /* ---------- Túi: đồ, ngôn linh, trang trí ---------- */
  const bagPanel = panels.bag; let bagTab = "items", kcv = null, kraf = 0;
  const stopK = () => { cancelAnimationFrame(kraf); kraf = 0; };
  const drawBag = () => {
    stopK(); const info = treeInfo(), un = MT.kotoUnlocked(info), m = MT.get();
    const tabs = [["items", "Đồ"], ["koto", "Ngôn linh"], ["decor", "Trang trí"]];
    let body = "";
    if (bagTab === "items") {
      const items = Object.keys(wf.bag).filter(k => wf.bag[k] > 0);
      body = `<p class="wd-petal"><b>${m.petals}</b> cánh hoa</p><div class="wd-slots">${Array.from({length: 12}, (_, i) => items[i] ? `<button class="wd-slot has" data-it="${items[i]}" aria-label="${M.NOUNS[items[i]].ja} ${M.NOUNS[items[i]].vi} x${wf.bag[items[i]]}"><canvas width="64" height="64" data-ic="${items[i]}"></canvas><span class="n">${wf.bag[items[i]]}</span><small class="jp" lang="ja">${M.NOUNS[items[i]].ja}</small></button>` : `<div class="wd-slot"></div>`).join("")}</div><p class="wd-itd muted small" id="wdItd">${items.length ? "Chạm một ô để xem tên. Nói 「おちゃを のみます」 hoặc 「パンを たべます」 trong sách Phép để dùng." : "Túi đang trống. Đến Konbini và nói 「パンを かいます」 để mua."}</p>`;
    } else if (bagTab === "koto") {
      body = `<p class="muted small">Ngôn linh là linh hồn của những lời bạn đã học. Chọn một bạn đồng hành đi theo Mochi, chạm vào bạn ấy ngoài phố để chơi.</p><div class="wd-kotos">${FX.KOTO_IDS.map(id => { const k = FX.KOTO[id], ok = un[id]; return `<div class="wd-koto ${ok ? "" : "lock"}" data-k="${id}" style="--kc:${({arigatou: "#ff8fb0", ohayou: "#ffb92e", konnichiwa: "#6cc3ef"})[id]}"><canvas width="96" height="96" data-kc="${id}" aria-label="${ok ? k.name : "Chưa mở"}"></canvas><b>${ok ? k.name : "???"}</b><span class="jp" lang="ja">${ok ? k.ja : "・・・"}</span><span class="muted small">${ok ? k.vi : "Chưa mở khóa"}</span><span class="small">${ok ? k.desc : k.src}</span>${ok ? `<button class="btn small ${m.comp === id ? "primary" : ""}" data-comp="${id}">${m.comp === id ? "Đang đồng hành" : "Chọn đồng hành"}</button>` : ""}</div>`; }).join("")}</div><p class="muted small">Dữ liệu: Cây Ngôn đang có ${info.leaves} lá, ${info.bloom} hoa (từ lịch sử học thật).</p>`;
    } else {
      body = `<p class="wd-petal"><b>${m.petals}</b> cánh hoa · kiếm thêm bằng hoàn thành Tập 1 hoặc gặp mèo may mắn ngoài phố</p>` + Object.entries(MT.DECOR).map(([slot, list]) => `<h4>${MT.SLOT_VI[slot]}</h4><div class="wd-dec">${[{id: null, vi: "Trống", cost: 0}].concat(list).map(it => { const own = !it.id || m.owned.includes(slot + ":" + it.id), on = (m.decor[slot] || null) === it.id; return `<button class="btn small ${on ? "primary" : ""}" data-slot="${slot}" data-did="${it.id || ""}">${u.esc(it.vi)}${own ? "" : ` · ${it.cost} 🌸`}</button>`; }).join("")}</div>`).join("") + `<p class="muted small">Vào tiệm Mochi để xem món đã đặt.</p>`;
    }
    bagPanel.innerHTML = `<button class="wd-x" aria-label="Đóng túi">×</button><div class="wd-tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${bagTab === k}" data-tab="${k}">${t}</button>`).join("")}</div><div class="wd-bb">${body}</div>`;
    u.$(".wd-x", bagPanel).onclick = () => { bagPanel.hidden = true; stopK(); };
    u.$$("[data-tab]", bagPanel).forEach(b => b.onclick = () => { bagTab = b.dataset.tab; drawBag(); });
    u.$$("[data-ic]", bagPanel).forEach(cv => { FX.prop(cv.getContext("2d"), cv.dataset.ic, 32, 50, 0, 1.9); });
    u.$$("[data-it]", bagPanel).forEach(b => b.onclick = () => { const k = b.dataset.it, N = M.NOUNS[k], d = u.$("#wdItd", bagPanel); if (d) d.textContent = `${N.ja} · ${N.vi} ×${wf.bag[k]}`; FX.play("soft"); });
    u.$$("[data-comp]", bagPanel).forEach(b => b.onclick = () => { MT.setComp(MT.get().comp === b.dataset.comp ? null : b.dataset.comp); FX.play("leaf"); drawBag(); });
    u.$$("[data-slot]", bagPanel).forEach(b => b.onclick = () => {
      const slot = b.dataset.slot, id = b.dataset.did || null;
      if (id && !MT.get().owned.includes(slot + ":" + id)) { const r = MT.buy(slot, id); if (!r.ok) { toast(r.why); FX.play("no"); return; } FX.play("coin"); }
      MT.place(slot, id); FX.play("soft"); toast(id ? "Đã đặt vào tiệm Mochi." : "Đã gỡ."); drawBag();
    });
    if (bagTab === "koto") { const cs = u.$$("[data-kc]", bagPanel), t0 = performance.now(); const loop = () => { if (bagPanel.hidden || bagTab !== "koto") return; const t = (performance.now() - t0) / 1000; cs.forEach(c => { const x = c.getContext("2d"); x.clearRect(0, 0, 96, 96); const id = c.dataset.kc, ok = un[id]; if (ok) FX.koto(x, id, 48, 52, t, 1.5, ""); else { x.save(); x.globalAlpha = 0.25; x.filter = "brightness(0)"; FX.koto(x, id, 48, 52, 0, 1.5, ""); x.restore(); } }); kraf = requestAnimationFrame(loop); }; loop(); }
  };
  u.$("#wdBBtn", root).onclick = () => toggle("bag", drawBag);
  let wide = false; u.$("#wdZ", root).onclick = () => { wide = !wide; g.setZoom(wide ? 0.66 : 1); FX.play("soft"); };
  /* ---------- Tạm dừng và tùy chọn ---------- */
  const pausePanel = panels.pause;
  const drawPause = () => {
    pausePanel.innerHTML = `<div class="wd-pbox"><h2>Tạm dừng</h2>
      <label class="wd-sw"><input type="checkbox" id="oSfx" ${FX.opt.sfx ? "checked" : ""}> Âm thanh</label>
      <label class="wd-sw"><input type="checkbox" id="oFx" ${FX.opt.fx ? "checked" : ""}> Hiệu ứng (hạt, cánh hoa)</label>
      <label class="wd-sw">Âm lượng <input type="range" id="oVol" min="0" max="100" value="${Math.round(FX.opt.vol * 100)}" aria-label="Âm lượng"></label>
      <p class="muted small">Giờ trong ngày</p><div class="wd-chips">${[["auto", "Theo giờ máy"], [0, "Bình minh"], [1, "Ban ngày"], [2, "Hoàng hôn"], [3, "Ban đêm"]].map(([v, t]) => `<button class="chip" data-tod="${v}" aria-pressed="${v === "auto" ? g.st.auto : !g.st.auto && g.st.tod === v}">${t}</button>`).join("")}</div>
      <div class="row wrap"><button class="btn primary" id="oGo">Tiếp tục chơi</button><a class="btn" href="#home">Về trang học</a></div></div>`;
    u.$("#oSfx", pausePanel).onchange = e => { FX.opt.sfx = e.target.checked; FX.saveOpt(); if (FX.opt.sfx) FX.play("soft"); };
    u.$("#oFx", pausePanel).onchange = e => { FX.opt.fx = e.target.checked; FX.saveOpt(); };
    u.$("#oVol", pausePanel).oninput = e => { FX.opt.vol = +e.target.value / 100; };
    u.$("#oVol", pausePanel).onchange = () => { FX.saveOpt(); FX.play("ok"); };
    u.$$("[data-tod]", pausePanel).forEach(b => b.onclick = () => { if (b.dataset.tod === "auto") { g.st.auto = true; g.st.tod = W.todOf(new Date().getHours()); } else g.setTod(+b.dataset.tod); label(); save(); drawPause(); });
    u.$("#oGo", pausePanel).onclick = resume;
  };
  const doPause = () => { openOnly("pause"); pausePanel.hidden = false; g.pause(true); drawPause(); save(); };
  const resume = () => { pausePanel.hidden = true; g.pause(false); };
  u.$("#wdPBtn", root).onclick = () => pausePanel.hidden ? doPause() : resume();
  /* ---------- Hội thoại ---------- */
  let dlg = null, porRaf = 0;
  const closeDlg = () => { dlg = null; cancelAnimationFrame(porRaf); card.classList.remove("dlg"); g.st.frozen = false; hideCard(); };
  const drawDlg = () => {
    const node = dlg.tree[dlg.node], np = Q.NPC[dlg.id], f = MT.friend(dlg.id);
    card.classList.add("dlg"); card.innerHTML = `<div class="wd-dh"><canvas class="wd-por" id="wdPor" width="112" height="112" aria-label="Chân dung ${u.esc(np.name)}"></canvas><div class="wd-dn"><p class="wd-name">${u.esc(np.name)} <span class="wd-heart">${hearts(f.level)}</span></p>${dlg.act ? `<p class="muted small">${u.esc(dlg.act)}</p>` : ""}</div></div>
      <div class="wd-say"><p class="jp wd-ja" lang="ja">${u.esc(node.npc)}</p>
      <p class="muted small" ${dlg.help ? "" : "hidden"}>${u.esc(node.vi)}</p>
      <div class="row wrap">${JP.ui.spk(node.npc, "Nghe")}${dlg.help ? "" : `<button class="btn small ghost" id="wdHelp2">Xem nghĩa</button>`}</div></div>
      ${dlg.msg ? `<p class="wd-wrong" role="alert">${u.esc(dlg.msg)}</p>` : ""}
      <div class="wd-opts">${node.options.map((o, i) => `<button class="btn jp" data-opt="${i}">${u.esc(o[0])}${dlg.help ? `<small class="muted"> ${u.esc(o[1])}</small>` : ""}</button>`).join("")}</div>`;
    { const pc = u.$("#wdPor", card); if (pc) { cancelAnimationFrame(porRaf); let first = true; const lp = () => { if (!pc.isConnected || !dlg || (!first && card.hidden)) return; first = false; JP.worldChar.portrait(pc, dlg.id, dlg.msg ? "" : "happy"); porRaf = requestAnimationFrame(lp); }; lp(); } }
    card.hidden = false; clearTimeout(cardTimer);
    const hb = u.$("#wdHelp2", card); if (hb) hb.onclick = () => { dlg.help = true; drawDlg(); };
    u.$$("[data-opt]", card).forEach(b => b.onclick = () => pick(+b.dataset.opt));
  };
  const celebrate = () => {
    FX.play("leaf"); setTimeout(() => FX.play("ok"), 500); MT.addPetals(10); refreshRev(); g.refreshTree();
    showCard(`<p class="eyebrow">Hoàn thành Tập 1</p><h3>Lá thư đã đến nơi!</h3><canvas id="wdCel" width="120" height="110" aria-label="Ngôn linh Hazu"></canvas><p class="jp wd-ja" lang="ja">ありがとう</p><p>Bà Hanae tặng Mochi chiếc lá lời đầu tiên. Ngôn linh <b>Hazu</b> đã đến! Khu phố hồi sinh, nhận 10 cánh hoa. Mở Túi để chọn Hazu đồng hành và trang trí tiệm.</p>`);
    clearTimeout(cardTimer); cardTimer = setTimeout(hideCard, 15000); const c2 = u.$("#wdCel", card), x = c2 && c2.getContext("2d"), t0 = performance.now();
    const lp = () => { if (!c2 || !c2.isConnected || card.hidden) return; x.clearRect(0, 0, 120, 110); FX.koto(x, "arigatou", 60, 62, (performance.now() - t0) / 1000, 1.8, "happy"); requestAnimationFrame(lp); }; lp();
  };
  const pick = i => {
    const node = dlg.tree[dlg.node], o = node.options[i]; if (!o) return;
    const [say, vi, to, good, rec, why] = o;
    if (rec && JP.GC) { const right = node.options.find(x => x[3]); JP.GC.record(rec, good, "use", "world", "recog", !!dlg.help, good ? null : {ask: node.npc, show: node.npc, picked: say, correct: right ? right[0] : "", why, kind: "mc"}); }
    if (!good) { dlg.msg = "Câu này chưa hợp. " + why; FX.play("no"); drawDlg(); return; }
    dlg.msg = ""; FX.play("talk");
    if (to === "end") {
      const upd = !!node.onEnd, wasDone = Q.state().done; if (upd) node.onEnd(); const id = dlg.id; closeDlg();
      if (upd) { const r = MT.friendXp(id, 2, false); refreshRev(); if (Q.state().done && !wasDone) celebrate(); else { FX.play("ok"); toast("Nhật ký nhiệm vụ đã cập nhật."); } if (r.up) setTimeout(() => toast(`${Q.NPC[id].name} thân với bạn hơn rồi ♥${r.gift ? " (+2 cánh hoa)" : ""}`), 1800); }
      if (!journal.hidden) drawJournal(); return;
    }
    dlg.node = to; drawDlg();
  };
  const talk = (id, o) => {
    const tr = Q.tree(id, g.st.tod); if (!tr) return; dlg = {id, tree: tr, node: "start", help: false, msg: "", act: o && o.actTxt}; g.st.frozen = true; FX.play("talk");
    const r = MT.friendXp(id, 1, true); if (r.up) toast(`${Q.NPC[id].name} thân với bạn hơn rồi ♥${r.gift ? " (+2 cánh hoa)" : ""}`);
    drawDlg();
  };
  const onAct = o => {
    if (dlg) return;
    const i = o.i || {};
    if (i.npc) return talk(i.npc, o);
    if (i.event === "neko") {
      const gain = MT.nekoReward(), w = Q.GREET[g.st.tod]; g.removeEvent(o); FX.play("leaf");
      showCard(`<p class="eyebrow">Mèo may mắn</p><p class="jp wd-ja" lang="ja">にゃーん！ ${w}！</p><p class="muted small">Meo meo! ${u.esc(["Chào buổi sáng", "Xin chào", "Chào buổi tối", "Chào buổi tối"][g.st.tod])}!</p><p>${gain ? "Mèo để lại <b>1 cánh hoa</b> cho bạn." : "Hôm nay mèo đã tặng đủ cánh hoa rồi, nhưng vẫn rất vui được gặp bạn."}</p>${JP.ui.spk(w, "Nghe")}`);
      return;
    }
    let html = `<p class="eyebrow">${u.esc(o.name || "")}</p>`;
    if (i.v) html += vocabHtml(i.v);
    if (i.t) html += `<p class="${i.v ? "muted small" : ""}">${u.esc(i.t)}</p>`;
    if (i.act === "tree") { const v = treeInfo(); html += `<p><b>${v.leaves}</b> lá từ · <b>${v.bloom}</b> hoa (từ nhớ chắc) · <b>${v.gold}</b> lá vàng (kotodama)</p>` + (tcache.words.length ? `<p class="muted small">Lá mới nhất: ${tcache.words.map(id => `<span class="jp" lang="ja">${u.esc(JP.C.vocab[id].reading)}</span>`).join("、")}</p>` : `<p class="muted small">Cây còn trống. Học và trả lời đúng từ trong app (hoặc nói chuyện với dân phố) để cây ra lá.</p>`) + `<p class="muted small">Cây Ngôn càng nhiều lá, ngôn linh mới càng xuất hiện (mở Túi → Ngôn linh).</p>`; FX.play("leaf"); }
    if (i.act === "letter" && !Q.state().letter) { Q.set("letter"); FX.play("ok"); html += `<p><b>Bạn nhặt lá thư.</b> Nhật ký nhiệm vụ đã cập nhật.</p>`; refreshRev(); }
    showCard(html, o);
  };
  /* ---------- Engine ---------- */
  const g = W.create(cv, {flags: wf, treeInfo, marker: id => Q.marker(id), qstate: () => Q.state(), decor: () => MT.get().decor || {}, getCompanion: () => MT.companion(tcache.v),
    scene: saved.scene, x: saved.scene ? saved.x : undefined, y: saved.scene ? saved.y : undefined, tod: saved.tod, auto: saved.auto,
    onNear: o => { act.hidden = !o; if (!o && cardObj && !dlg) hideCard(); if (!o && dlg) closeDlg(); },
    onMsg: m => showCard(`<p>${u.esc(m)}</p>`),
    onEvent: (k, o) => {
      if (k === "poke") { const kt = FX.KOTO[o]; let extra = ""; const m = MT.get(); m.kd = m.kd || {}; const day = new Date().toDateString();
        if (o === "ohayou" && m.kd[o] !== day) { m.kd[o] = day; MT.put(m); MT.addPetals(1); extra = `<p class="small">Asahi mang nắng sớm cho bạn: +1 cánh hoa.</p>`; }
        else if (o === "konnichiwa") extra = `<p class="small muted">Kumo rắc một cơn mưa nhỏ lên Cây Ngôn.</p>`;
        else if (o === "arigatou") extra = `<p class="small muted">Hazu đỏ mặt vì được chạm.</p>`;
        showCard(`<p class="eyebrow">${u.esc(kt.name)}</p><p class="jp wd-ja" lang="ja">${u.esc(kt.ja)}</p><p class="muted small">${u.esc(kt.vi)}</p>${extra}${JP.ui.spk(kt.ja, "Nghe")}`); }
      if (k === "neko-spawn") toast("Có tiếng meo… một chú mèo may mắn ghé phố!");
    },
    onAct, onScene: sc => { const t = u.$("#wdSc", root); if (t) t.textContent = sc.name; hideCard(); }});
  if (saved.auto === false && saved.tod != null) g.st.auto = false;
  refreshRev();
  const label = () => { u.$("#wdTod", root).textContent = "· " + W.TOD[g.st.tod].vi + (g.st.auto ? " (giờ máy)" : ""); };
  label();
  act.onclick = () => g.act();
  cv.addEventListener("pointerdown", e => { if (g.poke(e.clientX, e.clientY)) e.preventDefault(); });
  const menu = u.$("#wdMenu", root), mb = u.$("#wdMenuBtn", root);
  mb.onclick = () => { menu.hidden = !menu.hidden; mb.setAttribute("aria-expanded", String(!menu.hidden)); };
  /* ---------- Bản đồ nhỏ ---------- */
  const mini = u.$("#wdMini", root), mcv = u.$("#wdMiniCv", root), mx = mcv.getContext("2d");
  const MC = {".": "#a8dc8a", "=": "#e0cfae", p: "#efe3cc", O: "#d8c8e8", "#": "#7cc4ee", w: "#d9b384", m: "#c8626e", G: "#cdb58a", t: "#f4f1ea", T: "#e3dfd4"};
  const drawMini = () => {
    if (!mcv.isConnected) return; const sc = g.scene(), N = sc.rows.length, Mw = sc.rows[0].length, z = Math.floor(Math.min(mcv.width / Mw, mcv.height / N)), ox = (mcv.width - z * Mw) / 2, oy = (mcv.height - z * N) / 2;
    mx.clearRect(0, 0, mcv.width, mcv.height); mx.fillStyle = "rgba(255,255,255,.55)"; mx.fillRect(0, 0, mcv.width, mcv.height);
    for (let y = 0; y < N; y++) for (let x = 0; x < Mw; x++) { mx.fillStyle = MC[sc.rows[y][x]] || MC["."]; mx.fillRect(ox + x * z, oy + y * z, z, z); }
    g.objs().forEach(o => { if (o.k === "b") mx.fillStyle = o.col[0]; else if (o.k === "t" || o.k === "wall") mx.fillStyle = o.k === "t" ? "#4faa5a" : "#b9a58a"; else if (o.k === "f") mx.fillStyle = "#b0875a"; else return; mx.fillRect(ox + o.x * z, oy + o.y * z, Math.max(2, o.w * z), Math.max(2, o.h * z)); });
    (sc.portals || []).forEach(p => { if (p.to) { mx.fillStyle = "#fff"; mx.fillRect(ox + p.x * z, oy + p.y * z, z, z); mx.strokeStyle = "#e0577c"; mx.strokeRect(ox + p.x * z, oy + p.y * z, z, z); } });
    g.objs().forEach(o => { if (o.k !== "n") return; const mk = o.npc !== "neko" && Q.marker(o.npc); mx.fillStyle = o.npc === "neko" ? "#ff7a9c" : mk ? "#ffd44d" : "#6a5aa0"; mx.beginPath(); mx.arc(ox + (o.x + .5) * z, oy + (o.y + .5) * z, mk || o.npc === "neko" ? 3.4 : 2.4, 0, 7); mx.fill(); if (mk) { mx.strokeStyle = "#c99a22"; mx.stroke(); } });
    mx.fillStyle = "#e0577c"; mx.beginPath(); mx.arc(ox + g.st.x * z, oy + g.st.y * z, 3.6, 0, 7); mx.fill(); mx.strokeStyle = "#fff"; mx.lineWidth = 1.5; mx.stroke();
  };
  mini.onclick = () => mini.classList.toggle("big");
  const miniT = setInterval(drawMini, 200); drawMini();
  /* ---------- Joystick ---------- */
  const joy = u.$("#wdJoy", root), knob = u.$("#wdKnob", root); let pid = null;
  const move = e => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    g.joy.x = Math.abs(dx) < 0.15 ? 0 : dx; g.joy.y = Math.abs(dy) < 0.15 ? 0 : dy;
    knob.style.transform = `translate(${dx * R * .55}px,${dy * R * .55}px)`;
  };
  const rel = () => { pid = null; g.joy.x = g.joy.y = 0; knob.style.transform = ""; };
  joy.addEventListener("pointerdown", e => { pid = e.pointerId; joy.setPointerCapture(pid); move(e); e.preventDefault(); });
  joy.addEventListener("pointermove", e => { if (e.pointerId === pid) move(e); });
  joy.addEventListener("pointerup", rel); joy.addEventListener("pointercancel", rel);
  /* ---------- Lưu cảnh và vị trí ---------- */
  let lastSave = 0;
  const save = () => { S.setSetting("world", {scene: g.st.scene, x: +g.st.x.toFixed(2), y: +g.st.y.toFixed(2), tod: g.st.tod, auto: g.st.auto, t: Date.now()}); lastSave = Date.now(); };
  const timer = setInterval(() => { if (!cv.isConnected) return; label(); if (g.st.moving || Date.now() - lastSave > 15000) save(); }, 3000);
  const vis = () => { if (document.hidden) { save(); } };
  const leave = () => { clearInterval(timer); clearInterval(miniT); clearTimeout(cardTimer); clearTimeout(helpT); clearTimeout(toastTimer); stopK(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("hashchange", leave); try { save(); } catch (e) {} g.stop(); document.body.classList.remove("world-playing"); };
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("hashchange", leave);
  window.__world = g;
};
