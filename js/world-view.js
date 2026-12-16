/* Nhugnihon World – màn hình thế giới: canvas, joystick, nút chạm (E), thẻ từ vựng, menu, lưu cảnh và vị trí. */
JP.views.world = (root) => {
  const u = JP.u, S = JP.S, W = JP.world;
  const saved = S.settings.world || {};
  root.innerHTML = `<div class="wd-wrap">
    <canvas id="wdCv" role="img" aria-label="Thế giới Sakura-machi: Mochi đi bộ trong khu phố, nhìn từ trên xuống nghiêng"></canvas>
    <div class="wd-hud"><button class="wd-btn" id="wdMenuBtn" aria-label="Mở menu học tập" aria-expanded="false">☰</button><span class="wd-title" id="wdTitle">Sakura-machi <small id="wdTod"></small></span><span class="wd-right"><button class="wd-btn" id="wdMBtn" aria-label="Mở phép ngôn ngữ">✨</button><button class="wd-btn" id="wdJBtn" aria-label="Mở nhật ký nhiệm vụ">📖</button><button class="wd-btn" id="wdTodBtn" aria-label="Đổi thời gian trong ngày">☀</button></span></div>
    <div class="wd-joy" id="wdJoy" aria-label="Cần điều khiển: kéo để đi" role="application"><div class="wd-knob" id="wdKnob"></div></div>
    <button class="wd-act" id="wdAct" hidden aria-label="Chạm vật ở gần">E</button>
    <div class="wd-card" id="wdCard" hidden role="status" aria-live="polite"></div>
    <div class="wd-journal" id="wdJ" hidden role="dialog" aria-label="Nhật ký nhiệm vụ"></div>
    <div class="wd-magic" id="wdM" hidden role="dialog" aria-label="Phép ngôn ngữ"></div>
    <nav class="wd-menu" id="wdMenu" hidden aria-label="Menu học tập">
      <a href="#home">Trang chủ</a><a href="#study">Học</a><a href="#vocab">Từ vựng</a><a href="#ontap">Ôn tập</a><a href="#practice">Luyện tập</a><a href="#games">Trò chơi</a><a href="#profile">Hồ sơ</a>
    </nav>
    <p class="wd-help muted small" id="wdHelp">WASD / mũi tên để đi · E để chạm vật · điện thoại: kéo cần bên trái.</p>
  </div>`;
  document.body.classList.add("world-playing");
  const helpT = setTimeout(() => { const h = u.$("#wdHelp", root); if (h) h.hidden = true; }, 8000);
  const cv = u.$("#wdCv", root), card = u.$("#wdCard", root), act = u.$("#wdAct", root);
  let cardTimer = 0, cardObj = null;
  const showCard = (html, obj) => {
    card.innerHTML = html + `<button class="wd-x" aria-label="Đóng">×</button>`; card.hidden = false; cardObj = obj || null;
    u.$(".wd-x", card).onclick = hideCard; clearTimeout(cardTimer); cardTimer = setTimeout(hideCard, 9000);
  };
  const hideCard = () => { card.hidden = true; cardObj = null; clearTimeout(cardTimer); };
  const vocabHtml = id => {
    const w = JP.C && JP.C.vocab && JP.C.vocab[id]; if (!w) return "";
    return `<p class="jp wd-ja" lang="ja">${u.esc(w.reading)}${w.jp && w.jp !== w.reading ? ` <span class="muted">${u.esc(w.jp)}</span>` : ""}</p><p>${u.esc(w.vi)}</p><div class="row wrap">${JP.ui.spk(w.reading, "Nghe từ")}</div>`;
  };
  /* ----- Nhật ký ----- */
  const Q = JP.story;
  const journal = u.$("#wdJ", root);
  const drawJournal = () => {
    const q = Q.state(), cur = Q.STEPS.find(([k]) => !q[k]);
    journal.innerHTML = `<button class="wd-x" aria-label="Đóng nhật ký">×</button><p class="eyebrow">Tập 1</p><h2>Lá thư không có địa chỉ</h2><ol class="wd-steps">${Q.STEPS.map(([k, t]) => `<li class="${q[k] ? "done" : cur && cur[0] === k ? "cur" : ""}">${q[k] ? "✓ " : ""}${u.esc(t)}</li>`).join("")}</ol>
      <h3>Lá lời (kotodama)</h3>${q.kotodama.length ? q.kotodama.map(k => `<p class="jp wd-ja" lang="ja">${u.esc(Q.KOTODAMA[k].ja)} <span class="muted small">${u.esc(Q.KOTODAMA[k].vi)}</span></p>`).join("") : `<p class="muted small">Chưa có. Hoàn thành tập 1 để nhận lá đầu tiên. Cây Ngôn sẽ ra lá từ từ vựng bạn thật sự nhớ (sau này).</p>`}${q.done ? `<p class="muted small">Tập 1 đã xong. Tập 2 sẽ có ở phiên bản sau.</p>` : ""}`;
    u.$(".wd-x", journal).onclick = () => { journal.hidden = true; };
  };
  u.$("#wdJBtn", root).onclick = () => { journal.hidden = !journal.hidden; if (!journal.hidden) drawJournal(); };
  /* ----- Phép ngôn ngữ ----- */
  const M = JP.magic, mp = u.$("#wdM", root);
  let sel = {target: null, verb: null}, mres = null;
  const sentence = () => { if (!sel.target && !sel.verb) return ""; const t = sel.target, isPl = t && M.PLACES[t]; return (t ? (M.NOUNS[t] || M.PLACES[t]).ja + (isPl ? "へ" : "を") : "＿＿を") + " " + (sel.verb ? M.VERBS[sel.verb].masu : "＿＿"); };
  const drawMagic = () => {
    const bag = Object.keys(wf.bag).filter(k => wf.bag[k] > 0);
    mp.innerHTML = `<button class="wd-x" aria-label="Đóng phép ngôn ngữ">×</button><p class="eyebrow">Phép ngôn ngữ</p>
      <p class="muted small">Dựng câu rồi bấm 「Làm đi」, Mochi sẽ làm theo. Có thể gõ kana hoặc romaji (ví dụ: mado o akemasu).</p>
      <form id="wdMF" class="row" autocomplete="off"><input id="wdMI" type="text" lang="ja" placeholder="まどを あけます" aria-label="Câu tiếng Nhật" value="${u.esc(typed)}"><button class="btn primary" type="submit">Làm đi</button></form>
      <div class="wd-chips" aria-label="Vật">${Object.entries(M.NOUNS).map(([k, n]) => `<button class="chip jp" data-t="${k}" aria-pressed="${sel.target === k}">${n.em} ${n.ja}</button>`).join("")}</div>
      <div class="wd-chips" aria-label="Nơi">${Object.entries(M.PLACES).map(([k, n]) => `<button class="chip jp" data-t="${k}" aria-pressed="${sel.target === k}">📍 ${n.ja}</button>`).join("")}</div>
      <div class="wd-chips" aria-label="Động từ">${Object.entries(M.VERBS).map(([k, v]) => `<button class="chip jp" data-v="${k}" aria-pressed="${sel.verb === k}">${v.masu} <small class="muted">${v.vi}</small></button>`).join("")}</div>
      ${bag.length ? `<p class="muted small">Túi: ${bag.map(k => `${M.NOUNS[k].em} ${M.NOUNS[k].ja} ×${wf.bag[k]}`).join("  ")}</p>` : ""}
      <p class="jp wd-ja" id="wdMS">${u.esc(sentence())}</p>
      ${mres ? `<div class="wd-mres ${mres.kind}" role="status">${mres.say ? `<p class="jp wd-ja" lang="ja">${u.esc(mres.say)}</p>${JP.ui.spk(mres.say, "Nghe câu")}` : ""}<p>${u.esc(mres.vi || mres.msg || "")}</p></div>` : ""}`;
    u.$(".wd-x", mp).onclick = () => { mp.hidden = true; };
    u.$$("[data-t]", mp).forEach(b => b.onclick = () => { sel.target = sel.target === b.dataset.t ? null : b.dataset.t; fillInput(); drawMagic(); });
    u.$$("[data-v]", mp).forEach(b => b.onclick = () => { sel.verb = sel.verb === b.dataset.v ? null : b.dataset.v; fillInput(); drawMagic(); });
    u.$("#wdMF", mp).onsubmit = e => { e.preventDefault(); cast(u.$("#wdMI", mp).value); };
  };
  let typed = "";
  const fillInput = () => { typed = sel.target && sel.verb ? sentence().replace(/\s/g, "") : typed; };
  const cast = (text, fromChips) => {
    const q = Q.state(), r = M.cast(text, {scene: g.st.scene, bag: wf.bag, letter: q.letter});
    r.text = text; mres = r; typed = text;
    (r.rec || []).forEach(([id, ok, m]) => { if (id && JP.GC) JP.GC.record(id, ok, "use", "world", "recog", false, ok ? null : m); });
    tcache.t = 0; g.refreshTree();
    const e = r.effect || {};
    if (e.flag) { g.st.flags[e.flag] = true; saveFlags(); }
    if (e.buy) { wf.bag[e.buy] = (wf.bag[e.buy] || 0) + 1; saveFlags(); }
    if (e.use) { wf.bag[e.use] = Math.max(0, (wf.bag[e.use] || 0) - 1); saveFlags(); }
    if (e.go) { const sc = JP.worldData.scenes[e.go]; mp.hidden = true; g.go(e.go, sc.spawn[0], sc.spawn[1]); }
    if (e.msg) showCard(`<p>${u.esc(e.msg)}</p>`);
    if (!mp.hidden) drawMagic();
  };
  u.$("#wdMBtn", root).onclick = () => { mp.hidden = !mp.hidden; if (!mp.hidden) { journal.hidden = true; drawMagic(); } };
  /* ----- Hội thoại ----- */
  let dlg = null;
  const closeDlg = () => { dlg = null; g.st.frozen = false; hideCard(); };
  const drawDlg = () => {
    const node = dlg.tree[dlg.node], np = Q.NPC[dlg.id];
    card.innerHTML = `<p class="eyebrow">${u.esc(np.name)}</p><p class="jp wd-ja" lang="ja">${u.esc(node.npc)}</p>
      <p class="muted small" ${dlg.help ? "" : "hidden"}>${u.esc(node.vi)}</p>
      <div class="row wrap">${JP.ui.spk(node.npc, "Nghe")}${dlg.help ? "" : `<button class="btn small ghost" id="wdHelp2">Xem nghĩa</button>`}</div>
      ${dlg.msg ? `<p class="wd-wrong" role="alert">${u.esc(dlg.msg)}</p>` : ""}
      <div class="wd-opts">${node.options.map((o, i) => `<button class="btn jp" data-opt="${i}">${u.esc(o[0])}${dlg.help ? `<small class="muted"> ${u.esc(o[1])}</small>` : ""}</button>`).join("")}</div>`;
    card.hidden = false; clearTimeout(cardTimer);
    const hb = u.$("#wdHelp2", card); if (hb) hb.onclick = () => { dlg.help = true; drawDlg(); };
    u.$$("[data-opt]", card).forEach(b => b.onclick = () => pick(+b.dataset.opt));
  };
  const pick = i => {
    const node = dlg.tree[dlg.node], o = node.options[i]; if (!o) return;
    const [say, vi, to, good, rec, why] = o;
    if (rec && JP.GC) { const right = node.options.find(x => x[3]); JP.GC.record(rec, good, "use", "world", "recog", !!dlg.help, good ? null : {ask: node.npc, show: node.npc, picked: say, correct: right ? right[0] : "", why, kind: "mc"}); }
    if (!good) { dlg.msg = "Câu này chưa hợp. " + why; drawDlg(); return; }
    dlg.msg = "";
    if (to === "end") { const upd = !!node.onEnd; if (upd) node.onEnd(); closeDlg(); if (upd) u.toast("Nhật ký nhiệm vụ đã cập nhật."); if (!journal.hidden) drawJournal(); return; }
    dlg.node = to; drawDlg();
  };
  const talk = id => { const tr = Q.tree(id, g.st.tod); if (!tr) return; dlg = {id, tree: tr, node: "start", help: false, msg: ""}; g.st.frozen = true; drawDlg(); };
  const onAct = o => {
    if (dlg) return;
    const i = o.i || {};
    if (i.npc) return talk(i.npc);
    let html = `<p class="eyebrow">${u.esc(o.name || "")}</p>`;
    if (i.v) html += vocabHtml(i.v);
    if (i.t) html += `<p class="${i.v ? "muted small" : ""}">${u.esc(i.t)}</p>`;
    if (i.act === "tree") { const v = treeInfo(); html += `<p><b>${v.leaves}</b> lá từ · <b>${v.bloom}</b> hoa (từ nhớ chắc) · <b>${v.gold}</b> lá vàng (kotodama)</p>` + (tcache.words.length ? `<p class="muted small">Lá mới nhất: ${tcache.words.map(id => `<span class="jp" lang="ja">${u.esc(JP.C.vocab[id].reading)}</span>`).join("、")}</p>` : `<p class="muted small">Cây còn trống. Học và trả lời đúng từ trong app (hoặc nói chuyện với dân phố) để cây ra lá.</p>`); }
    if (i.act === "letter" && !Q.state().letter) { Q.set("letter"); html += `<p><b>Bạn nhặt lá thư.</b> Nhật ký nhiệm vụ đã cập nhật (nút 📖).</p>`; }
    showCard(html, o);
  };
  const wf = Object.assign({window: false, lamp: false, bag: {}}, S.settings.worldFlags || {});
  const saveFlags = () => S.setSetting("worldFlags", {window: !!g.st.flags.window, lamp: !!g.st.flags.lamp, bag: wf.bag});
  let tcache = {t: 0, v: {leaves: 0, bloom: 0, gold: 0}, words: []};
  const treeInfo = () => {
    if (Date.now() - tcache.t < 15000) return tcache.v;
    let leaves = 0, bloom = 0;
    try { const idx = JP.GC.skillIndex(); Object.values(idx).forEach(it => { const sk = Object.values(it); if (sk.some(x => x.ok > 0)) leaves++; if (sk.some(x => x.mastered)) bloom++; }); } catch (e) {}
    const seen = new Set(), words = [];
    try { JP.S.events.filter(e => e.act === "answer" && e.ok && e.item).sort((a, b) => b.t - a.t).forEach(e => { if (!seen.has(e.item) && words.length < 5 && JP.C.vocab[e.item]) { seen.add(e.item); words.push(e.item); } }); } catch (e) {}
    tcache = {t: Date.now(), v: {leaves, bloom, gold: Q.state().kotodama.length}, words}; return tcache.v;
  };
  const g = W.create(cv, {flags: wf, treeInfo, marker: id => Q.marker(id), scene: saved.scene, x: saved.scene ? saved.x : undefined, y: saved.scene ? saved.y : undefined, tod: saved.tod, auto: saved.auto,
    onNear: o => { act.hidden = !o; if (!o && cardObj && !dlg) hideCard(); if (!o && dlg) closeDlg(); },
    onMsg: m => showCard(`<p>${u.esc(m)}</p>`),
    onAct, onScene: sc => { const t = u.$("#wdTitle", root); if (t) t.firstChild.textContent = sc.name + " "; hideCard(); }});
  if (saved.auto === false && saved.tod != null) g.st.auto = false;
  const label = () => { u.$("#wdTod", root).textContent = "· " + W.TOD[g.st.tod].vi + (g.st.auto ? " (giờ máy)" : ""); };
  label();
  u.$("#wdTodBtn", root).onclick = () => {
    if (g.st.auto) g.setTod(g.st.tod + 1); else if (g.st.tod === 3) { g.st.auto = true; g.st.tod = W.todOf(new Date().getHours()); } else g.setTod(g.st.tod + 1);
    label(); save();
  };
  act.onclick = () => g.act();
  const menu = u.$("#wdMenu", root), mb = u.$("#wdMenuBtn", root);
  mb.onclick = () => { menu.hidden = !menu.hidden; mb.setAttribute("aria-expanded", String(!menu.hidden)); };
  /* joystick */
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
  /* lưu cảnh và vị trí */
  let lastSave = 0;
  const save = () => { S.setSetting("world", {scene: g.st.scene, x: +g.st.x.toFixed(2), y: +g.st.y.toFixed(2), tod: g.st.tod, auto: g.st.auto, t: Date.now()}); lastSave = Date.now(); };
  const timer = setInterval(() => { if (!cv.isConnected) return; label(); if (g.st.moving || Date.now() - lastSave > 15000) save(); }, 3000);
  const vis = () => { if (document.hidden) save(); };
  const leave = () => { clearInterval(timer); clearTimeout(cardTimer); clearTimeout(helpT); document.removeEventListener("visibilitychange", vis); window.removeEventListener("hashchange", leave); try { save(); } catch (e) {} g.stop(); document.body.classList.remove("world-playing"); };
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("hashchange", leave);
  window.__world = g;
};
