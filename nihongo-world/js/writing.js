/* Thứ tự nét (dữ liệu KanjiVG) và khung luyện viết.
   App chỉ tự kiểm tra SỐ NÉT bạn viết; hình dạng chữ do bạn tự so với mẫu (không giả vờ chấm chữ viết tay). */
JP.write = (() => {
  const u = JP.u, NS = "http://www.w3.org/2000/svg";
  const strokesOf = ch => [...ch].map(c => (JP.data.strokes || {})[c] || null);
  const count = ch => strokesOf(ch).reduce((n, s) => n + (s ? s.length : 0), 0);
  const hasData = ch => strokesOf(ch).every(Boolean);

  /* Vẽ chữ bằng SVG. mode: "full" (tĩnh), "guide" (mờ), "anim" (hoạt họa từng nét, có số thứ tự) */
  function svg(ch, mode, onEnd) {
    const parts = strokesOf(ch); const n = parts.length;
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", `0 0 ${109 * n} 109`); s.setAttribute("class", "glyph-svg " + mode); s.setAttribute("aria-hidden", "true");
    const paths = [];
    parts.forEach((list, ci) => {
      if (!list) return;
      const g = document.createElementNS(NS, "g"); g.setAttribute("transform", `translate(${ci * 109} 0)` + ([..."ゃゅょャュョァィゥェォっッ"].includes([...ch][ci]) ? "" : ""));
      list.forEach(d => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); g.appendChild(p); paths.push(p); });
      s.appendChild(g);
    });
    if (mode === "anim") requestAnimationFrame(() => animate(s, paths, onEnd));
    return s;
  }
  function animate(s, paths, onEnd) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.dataset.len = L; });
    const nums = [];
    function step() {
      if (!s.isConnected) return;
      if (i >= paths.length) { onEnd && onEnd(); return; }
      const p = paths[i]; const L = +p.dataset.len;
      const pt = p.getPointAtLength(0); const ctm = p.parentNode.getAttribute("transform");
      const t = document.createElementNS(NS, "text"); t.textContent = i + 1; t.setAttribute("x", pt.x - 6); t.setAttribute("y", pt.y - 3);
      t.setAttribute("class", "snum"); p.parentNode.appendChild(t); nums.push(t);
      if (reduce) { p.style.strokeDashoffset = 0; i++; setTimeout(step, 350); return; }
      const dur = Math.max(350, L * 9); const t0 = performance.now();
      (function frame(now) {
        const k = Math.min(1, (now - t0) / dur); p.style.strokeDashoffset = L * (1 - k);
        if (k < 1) requestAnimationFrame(frame); else { i++; setTimeout(step, 180); }
      })(t0);
    }
    step();
  }

  /* Ô thứ tự nét để xem trong bài học */
  function viewer(el, ch) {
    if (!hasData(ch)) { el.innerHTML = `<div class="glyph-fallback jp" lang="ja">${u.esc(ch)}</div><p class="muted small">Chưa có dữ liệu thứ tự nét cho chữ này.</p>`; return; }
    el.innerHTML = `<div class="stroke-box"></div><div class="row center"><button class="btn ghost small" data-replay>Xem lại thứ tự nét</button><span class="muted small">${count(ch)} nét</span></div>`;
    const box = u.$(".stroke-box", el);
    const play = () => { box.innerHTML = ""; box.appendChild(svg(ch, "guide")); box.appendChild(svg(ch, "anim")); };
    u.$("[data-replay]", el).onclick = play; play();
  }

  /* Khung luyện viết: vẽ bằng ngón tay/chuột lên chữ mờ, đếm số nét, rồi tự đánh giá */
  function pad(el, ch, onAssess) {
    const expected = count(ch); const ok = hasData(ch);
    el.innerHTML = `<div class="pad">
      <div class="pad-area"><div class="pad-guide"></div><canvas aria-label="Khung viết chữ ${u.esc(ch)}"></canvas></div>
      <div class="row center wrap">
        <button class="btn ghost small" data-act="anim" ${ok ? "" : "disabled"}>Xem thứ tự nét</button>
        <button class="btn ghost small" data-act="guide" aria-pressed="true">Ẩn chữ mờ</button>
        <button class="btn ghost small" data-act="undo">Xóa nét cuối</button>
        <button class="btn ghost small" data-act="clear">Viết lại</button>
      </div>
      <p class="pad-info muted small">${ok ? `Chữ này có ${expected} nét. Viết xong, so với mẫu rồi tự đánh giá.` : "Chưa có dữ liệu thứ tự nét, hãy viết theo chữ mẫu."}</p>
      ${onAssess ? `<div class="row center"><button class="btn" data-act="bad">Cần luyện thêm</button><button class="btn primary" data-act="good">Tôi viết đúng</button></div>` : ""}
    </div>`;
    const guide = u.$(".pad-guide", el), cv = u.$("canvas", el), ctx = cv.getContext("2d");
    const showGuide = () => { guide.innerHTML = ""; if (ok) guide.appendChild(svg(ch, "guide")); else guide.innerHTML = `<div class="glyph-fallback jp" lang="ja">${u.esc(ch)}</div>`; };
    showGuide();
    const strokes = []; let cur = null;
    function size() {
      const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw();
    }
    function redraw() {
      const r = cv.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(5, r.width / 28);
      ctx.strokeStyle = getComputedStyle(el).getPropertyValue("--ink").trim() || "#333";
      strokes.forEach(s => { ctx.beginPath(); s.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (s.length === 1) ctx.lineTo(s[0][0] + .1, s[0][1]); ctx.stroke(); });
    }
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); redraw(); e.preventDefault(); });
    cv.addEventListener("pointermove", e => { if (!cur) return; cur.push(pos(e)); redraw(); });
    const end = () => { cur = null; info(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    function info() {
      if (!ok) return;
      const n = strokes.length, p = u.$(".pad-info", el);
      p.textContent = n === 0 ? `Chữ này có ${expected} nét.` : n === expected ? `Bạn viết ${n}/${expected} nét: đúng số nét. Hãy so hình dạng và hướng nét với mẫu.` : `Bạn viết ${n} nét, chữ này có ${expected} nét. Xem lại thứ tự nét nhé.`;
      p.className = "pad-info small " + (n === 0 ? "muted" : n === expected ? "ok-text" : "bad-text");
    }
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-act]"); if (!b || !el.contains(b)) return;
      const a = b.dataset.act;
      if (a === "anim") { guide.innerHTML = ""; guide.appendChild(svg(ch, "guide")); guide.appendChild(svg(ch, "anim")); }
      if (a === "guide") { const on = b.getAttribute("aria-pressed") === "true"; guide.style.visibility = on ? "hidden" : "visible"; b.setAttribute("aria-pressed", String(!on)); b.textContent = on ? "Hiện chữ mờ" : "Ẩn chữ mờ"; }
      if (a === "undo") { strokes.pop(); redraw(); info(); }
      if (a === "clear") { strokes.length = 0; redraw(); info(); }
      if ((a === "good" || a === "bad") && onAssess) {
        if (!strokes.length) { u.toast("Hãy viết chữ vào khung trước."); return; }
        const right = strokes.length === expected || !ok;
        const msg = (a === "good" ? "Tự đánh giá: viết đúng." : "Tự đánh giá: cần luyện thêm.") + (ok ? ` Số nét: ${strokes.length}/${expected}${right ? "" : " (chưa khớp)"}.` : "");
        u.$$("[data-act=good],[data-act=bad]", el).forEach(x => x.disabled = true);
        /* Chỉ tính là đúng khi bạn tự đánh giá đúng VÀ số nét khớp */
        onAssess(a === "good" && right, msg);
      }
    });
    new ResizeObserver(size).observe(cv);
  }
  return {svg, viewer, pad, count, hasData};
})();
