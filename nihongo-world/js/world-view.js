/* Nhugnihon World – màn hình thế giới: canvas, joystick ảo, nút ngày/đêm, lưu vị trí. */
JP.views.world = (root) => {
  const u = JP.u, S = JP.S, W = JP.world;
  const saved = S.settings.world || {};
  root.innerHTML = `<div class="wd-wrap">
    <canvas id="wdCv" role="img" aria-label="Thế giới Sakura-machi: Mochi đi bộ trong khu phố, nhìn từ trên xuống nghiêng"></canvas>
    <div class="wd-hud"><a class="wd-btn" href="#games" aria-label="Về trò chơi">←</a><span class="wd-title">Sakura-machi <small id="wdTod"></small></span><button class="wd-btn" id="wdTodBtn" aria-label="Đổi thời gian trong ngày">☀</button></div>
    <div class="wd-joy" id="wdJoy" aria-label="Cần điều khiển: kéo để đi" role="application"><div class="wd-knob" id="wdKnob"></div></div>
    <p class="wd-help muted small">Đi bằng WASD hoặc phím mũi tên · trên điện thoại kéo cần ở góc trái.</p>
  </div>`;
  document.body.classList.add("world-playing");
  const cv = u.$("#wdCv", root);
  const g = W.create(cv, {x: saved.x, y: saved.y, tod: saved.tod, auto: saved.auto});
  if (saved.auto === false && saved.tod != null) g.st.auto = false;
  const label = () => { u.$("#wdTod", root).textContent = "· " + W.TOD[g.st.tod].vi + (g.st.auto ? " (giờ máy)" : ""); };
  label();
  u.$("#wdTodBtn", root).onclick = () => {
    if (g.st.auto) g.setTod(g.st.tod + 1); else if (g.st.tod === 3) { g.st.auto = true; g.st.tod = W.todOf(new Date().getHours()); } else g.setTod(g.st.tod + 1);
    label(); save();
  };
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
  /* lưu vị trí */
  let lastSave = 0;
  const save = () => { S.setSetting("world", {x: +g.st.x.toFixed(2), y: +g.st.y.toFixed(2), tod: g.st.tod, auto: g.st.auto, t: Date.now()}); lastSave = Date.now(); };
  const timer = setInterval(() => { if (!cv.isConnected) return; if (g.st.moving || Date.now() - lastSave > 15000) save(); }, 3000);
  const leave = () => { clearInterval(timer); document.removeEventListener("visibilitychange", vis); window.removeEventListener("hashchange", leave); if (cv.isConnected || true) { try { save(); } catch (e) {} } g.stop(); document.body.classList.remove("world-playing"); };
  const vis = () => { if (document.hidden) save(); };
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("hashchange", leave);
  window.__world = g;
};
