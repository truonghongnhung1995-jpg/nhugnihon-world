/* Nhugnihon World – màn hình thế giới: canvas, joystick, nút chạm (E), thẻ từ vựng, menu, lưu cảnh và vị trí. */
JP.views.world = (root) => {
  const u = JP.u, S = JP.S, W = JP.world;
  const saved = S.settings.world || {};
  root.innerHTML = `<div class="wd-wrap">
    <canvas id="wdCv" role="img" aria-label="Thế giới Sakura-machi: Mochi đi bộ trong khu phố, nhìn từ trên xuống nghiêng"></canvas>
    <div class="wd-hud"><button class="wd-btn" id="wdMenuBtn" aria-label="Mở menu học tập" aria-expanded="false">☰</button><span class="wd-title" id="wdTitle">Sakura-machi <small id="wdTod"></small></span><button class="wd-btn" id="wdTodBtn" aria-label="Đổi thời gian trong ngày">☀</button></div>
    <div class="wd-joy" id="wdJoy" aria-label="Cần điều khiển: kéo để đi" role="application"><div class="wd-knob" id="wdKnob"></div></div>
    <button class="wd-act" id="wdAct" hidden aria-label="Chạm vật ở gần">E</button>
    <div class="wd-card" id="wdCard" hidden role="status" aria-live="polite"></div>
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
  const onAct = o => {
    const i = o.i || {}; let html = `<p class="eyebrow">${u.esc(o.name || "")}</p>`;
    if (i.v) html += vocabHtml(i.v);
    if (i.t) html += `<p class="${i.v ? "muted small" : ""}">${u.esc(i.t)}</p>`;
    showCard(html, o);
  };
  const g = W.create(cv, {scene: saved.scene, x: saved.scene ? saved.x : undefined, y: saved.scene ? saved.y : undefined, tod: saved.tod, auto: saved.auto,
    onNear: o => { act.hidden = !o; if (!o && cardObj) hideCard(); },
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
