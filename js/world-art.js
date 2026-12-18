/* Nhugnihon World – mỹ thuật (Cozy Japanese): mái ngói cong, đèn lồng, noren, hiên engawa, bóng đổ theo giờ, cây anh đào,
   nội thất vector, Mochi (heo đưa thư) và NPC có hoạt ảnh. Mọi hàm nhận `e` (môi trường vẽ do world.js cấp). Không dùng emoji trong canvas. */
JP.worldArt = (() => {
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
  const tp = (e, o, u0, v0, u1, v1, col, z) => e.poly([e.P(o.x + o.w * u0, o.y + o.h * v0, z == null ? o.hgt : z), e.P(o.x + o.w * u1, o.y + o.h * v0, z == null ? o.hgt : z), e.P(o.x + o.w * u1, o.y + o.h * v1, z == null ? o.hgt : z), e.P(o.x + o.w * u0, o.y + o.h * v1, z == null ? o.hgt : z)], col);
  /* ---------- bóng đổ trên nền ---------- */
  function shadow(e, o) {
    const L = [1.1, 0.55, 1.35, 0.3][e.st.tod] * Math.min(2.2, o.hgt || 1), dx = L * 0.8, dy = L * 0.38, a = [0.16, 0.14, 0.2, 0.08][e.st.tod], c = e.c;
    c.fillStyle = `rgba(30,20,50,${a})`;
    if (o.k === "t") { const [sx, sy] = e.P(o.x + (o.big ? 1 : .5) + dx * .5, o.y + (o.big ? 1 : .5) + dy * .5, 0); c.beginPath(); c.ellipse(sx, sy, o.big ? 70 : 20, o.big ? 26 : 8, 0, 0, 7); c.fill(); return; }
    const x = o.x, y = o.y, w = o.w, h = o.h, q = (ax, ay) => e.P(ax, ay, 0);
    e.poly([q(x + w, y), q(x + w + dx, y + dy), q(x + w + dx, y + h + dy), q(x + w, y + h)], c.fillStyle);
    e.poly([q(x, y + h), q(x + dx, y + h + dy), q(x + w + dx, y + h + dy), q(x + w, y + h)], c.fillStyle);
  }
  /* ---------- mái ngói kiểu hip, mép cong ---------- */
  function roof(e, o) {
    const {P, poly, shade, c} = e, rc = o.col[0], x = o.x, y = o.y, w = o.w, h = o.h, z = o.hgt, ov = 0.4, rh = Math.min(w, h) * 0.3 + 0.35, m = Math.min(w, h) / 2, lw = w >= h;
    const D = [x - ov, y + h + ov], C = [x + w + ov, y + h + ov], B = [x + w + ov, y - ov];
    const R1 = lw ? [x + m, y + h / 2] : [x + w / 2, y + m], R2 = lw ? [x + w - m, y + h / 2] : [x + w / 2, y + h - m];
    const pD = P(D[0], D[1], z + 0.1), pC = P(C[0], C[1], z - 0.03), pB = P(B[0], B[1], z + 0.1), r1 = P(R1[0], R1[1], z + rh), r2 = P(R2[0], R2[1], z + rh);
    const quadTiles = (p0, p1, p2, p3, col, lines) => {
      poly([p0, p1, p2, p3], col, "rgba(40,20,30,.35)");
      c.strokeStyle = "rgba(40,20,30,.16)"; c.lineWidth = 1; c.beginPath();
      for (let i = 1; i < lines; i++) { const t = i / lines, a = lerp(p0, p3, t), b = lerp(p1, p2, t); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      const nv = Math.max(4, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 26));
      for (let i = 1; i < nv; i++) { const t = i / nv, a = lerp(p0, p1, t), b = lerp(p3, p2, t); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      c.stroke();
    };
    if (lw) { quadTiles(pD, pC, r2, r1, shade(rc, 0.96), 4); poly([pC, pB, r2], shade(rc, 0.78), "rgba(40,20,30,.35)"); }
    else { poly([pD, pC, r2], shade(rc, 0.96), "rgba(40,20,30,.35)"); quadTiles(pC, pB, r1, r2, shade(rc, 0.78), 4); }
    c.strokeStyle = shade(rc, 1.18); c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(r1[0], r1[1]); c.lineTo(r2[0], r2[1]); c.stroke(); c.lineCap = "butt";
    c.strokeStyle = "rgba(60,30,40,.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(pD[0], pD[1]); c.lineTo(pC[0], pC[1]); c.lineTo(pB[0], pB[1]); c.stroke();
    c.fillStyle = shade(rc, 1.25); [pD, pB].forEach(p => { c.beginPath(); c.arc(p[0], p[1] - 1, 2.6, 0, 7); c.fill(); });
  }
  /* ---------- chi tiết nhà: noren, đèn lồng, hiên, bậc thềm, chậu hoa ---------- */
  const chochin = (e, sx, sy, glow) => { const c = e.c; c.strokeStyle = "#5a3a40"; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy - 6); c.lineTo(sx, sy - 2); c.stroke(); c.fillStyle = "#d94a3a"; c.beginPath(); c.ellipse(sx, sy + 5, 6, 8, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(sx - 2, sy + 2, 1.8, 4, 0, 0, 7); c.fill(); c.fillStyle = "#6a2a24"; c.fillRect(sx - 3, sy - 3, 6, 2); c.fillRect(sx - 3, sy + 12, 6, 2); if (glow) e.glow(sx, sy + 5, 28, "255,200,120", 0.55); };
  function bldgExtra(e, o, rev, lit) {
    const c = e.c;
    /* khung gỗ lộ ra: dầm mái, cột góc, nền đá */
    { const H = o.hgt * 35, INK = "rgba(52,30,22,.95)", WD = "#8a5a38";
      e.faceL(o, () => { c.fillStyle = INK; c.fillRect(-0.05, 0, o.w + 0.1, 7); c.fillStyle = "#9a9aa8"; if (o.door != null) { c.fillRect(-0.03, 0, o.door + 0.03, 5); c.fillRect(o.door + 1, 0, o.w - o.door - 1 + 0.03, 5); } else c.fillRect(-0.03, 0, o.w + 0.06, 5);
        c.fillStyle = INK; c.fillRect(-0.06, 0, 0.12, H); c.fillRect(o.w - 0.06, 0, 0.12, H); c.fillRect(-0.05, H - 11, o.w + 0.1, 11); c.fillStyle = WD; c.fillRect(-0.03, H - 9, o.w + 0.06, 6); c.fillStyle = "rgba(255,220,170,.45)"; c.fillRect(-0.03, H - 4, o.w + 0.06, 1.3); c.fillStyle = WD; c.fillRect(-0.035, 0, 0.07, H); });
      e.faceR(o, () => { c.fillStyle = INK; c.fillRect(-0.05, 0, o.h + 0.1, 6); c.fillRect(-0.05, H - 11, o.h + 0.1, 11); c.fillStyle = "#6e4a30"; c.fillRect(-0.03, H - 9, o.h + 0.06, 6); }); }
    /* engawa (hiên gỗ) */
    if (o.engawa) { const y0 = o.y + o.h; e.poly([e.P(o.x, y0, 0.14), e.P(o.x + o.w, y0, 0.14), e.P(o.x + o.w, y0 + 0.5, 0.14), e.P(o.x, y0 + 0.5, 0.14)], "#c89a68", "rgba(70,40,20,.35)"); e.poly([e.P(o.x, y0 + 0.5, 0), e.P(o.x + o.w, y0 + 0.5, 0), e.P(o.x + o.w, y0 + 0.5, 0.14), e.P(o.x, y0 + 0.5, 0.14)], "#8f6a40"); }
    /* noren trước cửa */
    if (o.noren != null && o.door != null) { const p = e.P(o.x + o.door + 0.5, o.y + o.h, o.hgt * 0.62), p2 = e.P(o.x + o.door + 0.5, o.y + o.h, 0.15); c.fillStyle = o.noren; for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? o.noren : e.shade(o.noren, 1.12); const dx = -19 + i * 13; e.poly([[p[0] + dx - 3, p[1] - 4], [p[0] + dx + 11, p[1] + 2], [p[0] + dx + 11, p[1] + 26 + Math.sin(e.st.time * 2 + i) * 1.2], [p[0] + dx - 3, p[1] + 20]], c.fillStyle, "rgba(60,30,30,.3)"); } c.strokeStyle = "#6a4a34"; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] - 23, p[1] - 6); c.lineTo(p[0] + 16, p[1] + 4); c.stroke(); }
    /* chậu hoa */
    if (o.pots) o.pots.forEach(u => { const p = e.P(o.x + u, o.y + o.h + 0.2, 0); c.fillStyle = "#b46a4a"; c.fillRect(p[0] - 6, p[1] - 8, 12, 8); c.fillStyle = "#5fbf74"; c.beginPath(); c.arc(p[0], p[1] - 11, 7, 0, 7); c.fill(); [["#ff9db8", -4], ["#fff", 2], ["#ffd44d", 6]].forEach(([col, dx]) => { c.fillStyle = col; c.beginPath(); c.arc(p[0] + dx, p[1] - 14, rev >= 1 ? 2.6 : 1.6, 0, 7); c.fill(); }); });
    /* đèn lồng treo sau khi khu phố hồi sinh */
    if (rev >= 1 && o.lanterns) { const n = o.lanterns; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = e.P(o.x + 0.3 + (o.w - 0.6) * t, o.y + o.h + 0.25, o.hgt * 0.78); chochin(e, p[0], p[1] + Math.sin(e.st.time * 1.8 + i) * 0.8, lit); } }
    /* cờ vải (rev 2) */
    if (rev >= 2 && o.bunting) { const a = e.P(o.x, o.y + o.h + 0.3, o.hgt * 0.9), b = e.P(o.x + o.w, o.y + o.h + 0.3, o.hgt * 0.9); c.strokeStyle = "#6a4a34"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14, b[0], b[1]); c.stroke(); for (let i = 1; i < 8; i++) { const t = i / 8, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 14; c.fillStyle = ["#ff9db8", "#ffd44d", "#8fd3ff", "#9be58a"][i % 4]; e.poly([[px - 4, py], [px + 4, py + 1], [px, py + 10]], c.fillStyle); } }
  }
  /* ---------- cây ---------- */
  function sakuraTree(e, o) {
    const [sx, sy] = e.P(o.x + .5, o.y + .5, 0), c = e.c, t = e.st.time, rev = e.rev;
    c.fillStyle = "#7a4f33"; c.beginPath(); c.moveTo(sx - 5, sy); c.lineTo(sx + 5, sy); c.lineTo(sx + 3, sy - 26); c.lineTo(sx - 3, sy - 26); c.fill(); c.strokeStyle = "#5e3a24"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx, sy - 18); c.lineTo(sx - 9, sy - 30); c.moveTo(sx, sy - 20); c.lineTo(sx + 9, sy - 31); c.stroke();
    const cols = rev >= 1 ? ["#f7a8c0", "#ffc2d4", "#ffd9e4"] : ["#e9b4c4", "#f0c8d4", "#f5d9e0"], sw = Math.sin(t * 1.3 + o.x) * 1.2;
    [[0, -40, 17, 0], [-12, -32, 13, 1], [12, -33, 13, 1], [-3, -50, 11, 2], [6, -42, 10, 2]].forEach(([dx, dy, r, ci]) => { c.fillStyle = cols[ci]; c.beginPath(); c.arc(sx + dx + sw, sy + dy, r, 0, 7); c.fill(); });
    c.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(sx - 14 + i * 5.5 + sw, sy - 52 + hash(o.x + i, o.y) * 28, 1.6, 0, 7); c.fill(); }
  }
  function leafTree(e, o) {
    const [sx, sy] = e.P(o.x + .5, o.y + .5, 0), c = e.c, sw = Math.sin(e.st.time * 1.1 + o.x * 2) * 1;
    c.fillStyle = "#8a5a3a"; c.fillRect(sx - 3.5, sy - 24, 7, 25); c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(sx + 0.5, sy - 24, 3, 25);
    [[0, -36, 19, "#4f9f5c"], [-10, -27, 14, "#5cae68"], [10, -27, 14, "#5cae68"], [0, -44, 12, "#6cc078"]].forEach(([dx, dy, r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(sx + dx + sw, sy + dy, r, 0, 7); c.fill(); });
    c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(sx - 6 + sw, sy - 42, 8, 0, 7); c.fill();
  }
  /* ---------- đồ vật ngoài phố ---------- */
  function streetProp(e, o) {
    const c = e.c, n = o.name, [cx, cy] = e.P(o.x + o.w / 2, o.y + o.h / 2, 0), night = e.night;
    if (n === "Máy bán hàng") {
      const L = e.shade("#d94a4a", 1), x0 = cx - 11;
      e.box(o, "#f0d6d6", "#d94a4a", "#b83838"); c.fillStyle = "#2a2f3a"; c.fillRect(x0 + 3, cy - 50, 16, 26);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { c.fillStyle = ["#7ac0ee", "#ffd44d", "#9be58a", "#ff9db8"][(r + k) % 4]; c.fillRect(x0 + 4.5 + k * 3.7, cy - 48 + r * 8, 2.6, 6); }
      c.fillStyle = "#1a1d26"; c.fillRect(x0 + 5, cy - 18, 12, 5); if (night) e.glow(cx, cy - 36, 46, "190,230,255", 0.5); return true;
    }
    if (n === "Hòm thư") { c.fillStyle = "#d94a4a"; e.rr(c, cx - 7, cy - 26, 14, 24, 5); c.fill(); c.fillStyle = "#a83232"; c.fillRect(cx - 7, cy - 18, 14, 2); c.fillStyle = "#222"; c.fillRect(cx - 4, cy - 22, 8, 2); c.fillStyle = "#e8c24a"; c.fillRect(cx - 1, cy - 12, 2, 6); c.fillStyle = "#8a2a2a"; c.fillRect(cx - 5, cy - 3, 3, 3); c.fillRect(cx + 2, cy - 3, 3, 3); return true; }
    if (n === "Biển chỉ hướng ga") { c.fillStyle = "#6a5a4a"; c.fillRect(cx - 2, cy - 44, 4, 44); c.fillStyle = "#2f7fd0"; e.rr(c, cx - 15, cy - 54, 30, 17, 3); c.fill(); c.fillStyle = "#fff"; c.font = "bold 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("駅 →", cx, cy - 45); return true; }
    if (n === "Ghế đá") { const bx = {x: o.x + .05, y: o.y + .2, w: o.w - .1, h: o.h - .4}; e.box(Object.assign({hgt: 0.34}, bx), "#d6b184", "#b08a5e", "#957248"); [0.1, 0.9].forEach(u => { const a = e.P(o.x + o.w * u, o.y + .25, 0.34), b = e.P(o.x + o.w * u, o.y + .25, 0.95); c.strokeStyle = "#7a5a38"; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); const a1 = e.P(o.x + .1, o.y + .25, 0.8), b1 = e.P(o.x + o.w - .1, o.y + .25, 0.8); c.strokeStyle = "#a07c52"; c.lineWidth = 4; c.beginPath(); c.moveTo(a1[0], a1[1]); c.lineTo(b1[0], b1[1]); c.stroke(); return true; }
    if (n === "Đèn lồng đá") { c.fillStyle = "#9aa0a8"; c.fillRect(cx - 5, cy - 8, 10, 8); c.fillRect(cx - 2.5, cy - 22, 5, 14); c.fillStyle = "#b5bac2"; c.fillRect(cx - 8, cy - 30, 16, 9); c.fillStyle = night ? "#ffe9a0" : "#4a4e56"; c.fillRect(cx - 4, cy - 28, 8, 5); c.fillStyle = "#8c929a"; c.beginPath(); c.moveTo(cx - 12, cy - 30); c.lineTo(cx, cy - 40); c.lineTo(cx + 12, cy - 30); c.closePath(); c.fill(); if (night) e.glow(cx, cy - 26, 40, "255,226,150", 0.5); return true; }
    if (n === "Xe đạp") { c.strokeStyle = "#3a4a5a"; c.lineWidth = 1.8; [[-9, 0], [9, 0]].forEach(([dx]) => { c.beginPath(); c.arc(cx + dx, cy - 7, 7, 0, 7); c.stroke(); }); c.strokeStyle = "#e86a4a"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx - 9, cy - 7); c.lineTo(cx - 2, cy - 17); c.lineTo(cx + 6, cy - 17); c.lineTo(cx + 9, cy - 7); c.moveTo(cx - 2, cy - 17); c.lineTo(cx + 1, cy - 7); c.lineTo(cx - 9, cy - 7); c.stroke(); c.strokeStyle = "#3a4a5a"; c.beginPath(); c.moveTo(cx + 6, cy - 17); c.lineTo(cx + 8, cy - 22); c.lineTo(cx + 12, cy - 22); c.stroke(); c.fillStyle = "#8a5a3a"; c.fillRect(cx - 5, cy - 20, 7, 3); return true; }
    return false;
  }
  /* ---------- nội thất vector ---------- */
  function furnArt(e, o, st) {
    const c = e.c, n = o.name, prop = JP.worldFx.prop, tt = e.st.time;
    const top = (u, v, type, s) => { const p = e.P(o.x + o.w * u, o.y + o.h * v, o.hgt); prop(c, type, p[0], p[1] + 2, tt, s || 0.9); };
    if (streetProp(e, o)) return true;
    if (n === "Giường") { tp(e, o, 0, 0.32, 1, 1, "#d9a7e8"); tp(e, o, 0, 0.32, 1, 0.5, "#c58ad8"); tp(e, o, 0.08, 0.04, 0.92, 0.3, "#fffaf2"); tp(e, o, 0.1, 0.07, 0.9, 0.12, "#f1e6f5"); return true; }
    if (n === "Kệ sách") { e.faceL(o, () => { for (let r = 0; r < 2; r++) { const y0 = 5 + r * 26; c.fillStyle = "#6e4a2a"; c.fillRect(0.05, y0, o.w - 0.1, 2); for (let u = 0.1; u < o.w - 0.2; u += 0.115) { const hh = 14 + hash(Math.floor(u * 100), r) * 8; c.fillStyle = ["#c24f5f", "#4f7fc2", "#e0b84a", "#5fae7a", "#8a62c2", "#e07a4a"][Math.floor(hash(Math.floor(u * 90), r + 3) * 6)]; c.fillRect(u, y0 + 2, 0.09, hh); } } }); if (st.decor && st.decor.shelf) shelfItem(e, o, st.decor.shelf); return true; }
    if (n === "Quầy tiệm") { tp(e, o, 0.05, 0.1, 0.95, 0.9, "#f5e8c8"); top(0.18, 0.5, "pan", 0.7); top(0.45, 0.5, "ocha", 0.7); top(0.72, 0.5, "hon", 0.7); e.faceL(o, () => { c.fillStyle = "#c9524a"; c.fillRect(0.05, 20, o.w - 0.1, 8); c.fillStyle = "#fff"; for (let u = 0.1; u < o.w - 0.1; u += 0.5) c.fillRect(u, 20, 0.22, 8); }); return true; }
    if (n === "Bàn viết") { tp(e, o, 0.08, 0.08, 0.92, 0.92, "#e8d2a8"); if (!st.letter) { const p = e.P(o.x + o.w * 0.5, o.y + o.h * 0.5, o.hgt); prop(c, "tegami", p[0], p[1] + 2, tt, 1.2); c.strokeStyle = `rgba(255,214,90,${0.5 + 0.4 * Math.sin(tt * 4)})`; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1] - 6, 16 + Math.sin(tt * 4) * 2, 0, 7); c.stroke(); } else top(0.7, 0.35, "coin", 0.0); c.fillStyle = "#2c3a4a"; const p2 = e.P(o.x + o.w * 0.15, o.y + o.h * 0.2, o.hgt); c.beginPath(); c.ellipse(p2[0], p2[1], 5, 2.5, 0, 0, 7); c.fill(); return true; }
    if (n === "Bàn ăn") { tp(e, o, 0.05, 0.05, 0.95, 0.95, "#efd9b0"); top(0.5, 0.45, "ocha", 1); top(0.25, 0.7, "ocha", 0.8); top(0.75, 0.7, "ocha", 0.8); const p = e.P(o.x + o.w * 0.5, o.y + o.h * 0.45, o.hgt); if (Math.random() < 0.04) JP.worldFx.emit("steam", p[0], p[1] - 14, 1, {vx: 0, vy: -14, g: 0, max: 1.4, size: 2.4}); return true; }
    if (n === "Cây cảnh") { const p = e.P(o.x + .5, o.y + .5, 0); c.fillStyle = "#b46a4a"; c.fillRect(p[0] - 9, p[1] - 14, 18, 14); c.fillStyle = "#cf8a64"; c.fillRect(p[0] - 10, p[1] - 17, 20, 4); [[0, -34, 12], [-9, -26, 9], [9, -27, 9]].forEach(([dx, dy, r]) => { c.fillStyle = "#4faa5a"; c.beginPath(); c.ellipse(p[0] + dx + Math.sin(tt + dx) * .8, p[1] + dy, r * .7, r, dx * .04, 0, 7); c.fill(); }); return true; }
    if (n === "Đèn") { const p = e.P(o.x + .5, o.y + .5, 0); c.fillStyle = "#6a5a4a"; c.fillRect(p[0] - 1.5, p[1] - 40, 3, 40); c.fillStyle = "#6a5a4a"; c.fillRect(p[0] - 7, p[1] - 3, 14, 3); c.fillStyle = st.lamp ? "#fff0b0" : "#e8dcc0"; c.beginPath(); c.moveTo(p[0] - 10, p[1] - 38); c.lineTo(p[0] - 5, p[1] - 54); c.lineTo(p[0] + 5, p[1] - 54); c.lineTo(p[0] + 10, p[1] - 38); c.closePath(); c.fill(); c.strokeStyle = "rgba(80,50,30,.5)"; c.lineWidth = 1; c.stroke(); return true; }
    if (n === "Tủ lạnh") { e.faceL(o, () => { c.fillStyle = "rgba(200,235,250,.55)"; c.fillRect(0.08, 6, o.w - 0.16, 44); for (let i = 0; i < o.w * 5; i++) { const u = 0.15 + i * 0.2; c.fillStyle = ["#7ac0ee", "#ffd44d", "#9be58a", "#ff9db8", "#a98fd0"][i % 5]; c.fillRect(u, 8, 0.1, 12); c.fillRect(u, 28, 0.1, 12); } c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(0.08, 25, o.w - 0.16, 1.5); }); return true; }
    if (n === "Giá bánh") { [0.2, 0.5, 0.8].forEach(u => top(u, 0.5, "pan", 0.8)); e.faceL(o, () => { c.fillStyle = "#c9a76a"; c.fillRect(0.05, 8, o.w - 0.1, 2); c.fillStyle = "#e3a85c"; for (let u = 0.15; u < o.w - 0.2; u += 0.35) { c.beginPath(); c.ellipse(u + 0.1, 16, 0.16, 6, 0, 0, 7); c.fill(); } }); return true; }
    if (n === "Giá cơm") { [0.2, 0.5, 0.8].forEach(u => top(u, 0.5, "gohan", 0.7)); e.faceL(o, () => { c.fillStyle = "#c9b890"; c.fillRect(0.05, 8, o.w - 0.1, 2); c.fillStyle = "#fff"; for (let u = 0.15; u < o.w - 0.2; u += 0.35) { c.beginPath(); c.moveTo(u + 0.1, 26); c.lineTo(u + 0.26, 8); c.lineTo(u + 0.0, 8); c.fill(); } }); return true; }
    if (n === "Kệ đồ ăn vặt") { e.faceL(o, () => { for (let r = 0; r < 2; r++) { c.fillStyle = "#a96c6c"; c.fillRect(0.05, 4 + r * 16, o.w - 0.1, 1.6); for (let u = 0.12; u < o.w - 0.2; u += 0.22) { c.fillStyle = ["#ff9db8", "#ffd44d", "#7ac0ee", "#9be58a"][Math.floor(hash(Math.floor(u * 50), r) * 4)]; c.fillRect(u, 6 + r * 16, 0.17, 10); } } }); return true; }
    if (n === "Kệ đồ uống") { [0.2, 0.4, 0.6, 0.8].forEach((u, i) => top(u, 0.5, i % 2 ? "mizu" : "ocha", 0.6)); return true; }
    if (n === "Quầy tính tiền") { tp(e, o, 0.05, 0.1, 0.95, 0.9, "#f0e2bb"); const p = e.P(o.x + o.w * 0.75, o.y + o.h * 0.5, o.hgt); c.fillStyle = "#3a4a5a"; e.rr(c, p[0] - 9, p[1] - 14, 18, 12, 2); c.fill(); c.fillStyle = "#9be58a"; c.fillRect(p[0] - 6, p[1] - 12, 12, 4); top(0.25, 0.5, "coin", 0.9); return true; }
    if (n === "Kệ trang trí") { return false; }
    return false;
  }
  /* ---------- nhân vật ---------- */
  function mochi(e, A, held) {
    const c = e.c, st = e.st, f = st.face, t = st.time, [sx, sy] = e.proj(st.x, st.y);
    const bob = st.moving ? Math.abs(Math.sin(st.walk)) * 3 : Math.sin(t * 2) * 0.8, leg = st.moving ? Math.sin(st.walk) * 3 : 0;
    const k = A ? Math.min(1, A.time / A.dur) : 0, arm = A ? Math.sin(Math.min(1, k * 1.2) * Math.PI) : 0;
    c.save(); c.translate(sx, sy);
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(0, 2, 16, 6, 0, 0, 7); c.fill();
    c.translate(0, -bob);
    const spin = A && A.t === "go" ? Math.sin(k * Math.PI) * 0.35 : 0; if (spin) c.scale(1 - spin * 0.6, 1);
    c.fillStyle = "#e58fa8"; c.fillRect(-9, -6, 6, 7 + leg * .3); c.fillRect(3, -6, 6, 7 - leg * .3); c.fillStyle = "#b86a82"; c.fillRect(-9, -1, 6, 2); c.fillRect(3, -1, 6, 2);
    /* túi thư */
    c.fillStyle = "#c9803c"; e.rr(c, f > 0 ? -18 : 6, -23, 12, 13, 3); c.fill(); c.fillStyle = "#e0a05a"; c.fillRect(f > 0 ? -18 : 6, -23, 12, 4); c.fillStyle = "#ffd44d"; c.fillRect(f > 0 ? -13 : 11, -20, 3, 3);
    c.fillStyle = "#f9b9cb"; c.beginPath(); c.ellipse(0, -16, 15, 13, 0, 0, 7); c.fill();
    c.fillStyle = "#d94a3a"; c.beginPath(); c.moveTo(-9, -24); c.lineTo(9, -24); c.lineTo(7, -20); c.lineTo(-7, -20); c.closePath(); c.fill(); c.fillStyle = "#ffd44d"; c.fillRect(-1.5, -23, 3, 2);   /* khăn */
    const ew = Math.sin(t * 3 + 1) * 1.5 + (A && A.t === "look" ? -2 : 0);
    c.fillStyle = "#f4a3ba"; [[-9, -30], [9, -30]].forEach(([ex, ey], i) => { c.beginPath(); c.moveTo(ex - 5, ey + 5); c.lineTo(ex + (i ? ew : -ew), ey - 4); c.lineTo(ex + 5, ey + 5); c.fill(); });
    c.fillStyle = "#f9b9cb"; c.beginPath(); c.ellipse(0, -24, 13, 11, 0, 0, 7); c.fill();
    c.fillStyle = "#d94a3a"; c.beginPath(); c.arc(0, -29, 10.5, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillRect(f > 0 ? 0 : -12, -30, 12, 2.6); c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(f * -1, -33, 1.8, 0, 7); c.fill();   /* mũ đưa thư */
    c.fillStyle = "#e58fa8"; c.beginPath(); c.ellipse(f * 6, -21, 6, 4.5, 0, 0, 7); c.fill(); c.fillStyle = "#7a3a52"; c.fillRect(f * 6 - 3, -22, 1.8, 2.4); c.fillRect(f * 6 + 1.4, -22, 1.8, 2.4);
    const blink = (t % 4) < 0.12; c.fillStyle = "#3a2430"; if (blink) { c.fillRect(f * 1 - 2, -26, 4, 1.2); c.fillRect(f * 10 - 2, -26, 4, 1.2); } else { c.beginPath(); c.arc(f * 1, -26.5, 1.8, 0, 7); c.arc(f * 10, -26.5, 1.8, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(f * 1 - 0.2, -27.6, 0.9, 0.9); c.fillRect(f * 10 - 0.2, -27.6, 0.9, 0.9); }
    if (A && (A.t === "drink" || A.t === "eat") && k > 0.15 && k < 0.85) { c.strokeStyle = "#7a3a52"; c.lineWidth = 1.2; c.beginPath(); c.arc(f * 6, -19, 2.2, 0.2, Math.PI - 0.2); c.stroke(); }
    /* tay (móng guốc) */
    const raise = A ? arm : 0, ax = f * 11, ay = -12 - raise * 16;
    c.fillStyle = "#f4a3ba"; c.beginPath(); c.ellipse(ax, ay, 4, 4.4, 0, 0, 7); c.fill();
    if (held) { c.save(); c.translate(ax + f * 6, ay + 2); JP.worldFx.prop(c, held, 0, 0, t, 1.0); c.restore(); }
    c.restore();
  }
  function npc(e, o, L, mv, act, mk) {
    const c = e.c, t = e.st.time, [sx, sy] = e.P(o.x + .5, o.y + .5, 0), b = mv ? Math.abs(Math.sin(t * 9 + o.x)) * 2.2 : Math.sin(t * 2 + o.x) * 1, lg = mv ? Math.sin(t * 9) * 2 : 0;
    c.save(); c.translate(sx, sy); c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(0, 2, 12, 5, 0, 0, 7); c.fill(); c.translate(0, -b);
    c.fillStyle = "#3a3448"; c.fillRect(-6, -5, 4, 6 + lg * .3); c.fillRect(2, -5, 4, 6 - lg * .3);
    c.fillStyle = L.cloth; c.beginPath(); c.moveTo(-10, -3); c.lineTo(-7, -L.h * .62); c.lineTo(7, -L.h * .62); c.lineTo(10, -3); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(-7, -L.h * .62, 14, 3);
    if (L.apron) { c.fillStyle = L.apron; c.fillRect(-6, -L.h * .55, 12, L.h * .45); }
    if (L.obi) { c.fillStyle = L.obi; c.fillRect(-9, -L.h * .32, 18, 4); }
    c.fillStyle = L.skin; c.beginPath(); c.arc(0, -L.h * .8, 9, 0, 7); c.fill();
    c.fillStyle = L.hair; c.beginPath(); c.arc(0, -L.h * .86, 9.6, Math.PI, 0); c.fill(); c.fillRect(-9.6, -L.h * .86, 3, 9);
    if (L.bun) { c.beginPath(); c.arc(0, -L.h * .8 - 12, 5, 0, 7); c.fill(); c.fillStyle = "#e9a7c0"; c.fillRect(-1.5, -L.h * .8 - 8, 3, 2); }
    if (L.twin) { c.fillStyle = L.hair; c.beginPath(); c.arc(-11, -L.h * .8, 3.2, 0, 7); c.arc(11, -L.h * .8, 3.2, 0, 7); c.fill(); c.fillStyle = "#ff7a9c"; c.fillRect(-12.5, -L.h * .8 - 5, 3, 2); c.fillRect(9.5, -L.h * .8 - 5, 3, 2); }
    if (L.cap) { c.fillStyle = L.cap; c.beginPath(); c.arc(0, -L.h * .86, 9.8, Math.PI, 0); c.fill(); c.fillRect(0, -L.h * .86 - 1, 12, 3); }
    const sleepy = act === "sleepy"; c.fillStyle = "#3a2430"; if (sleepy || (t + o.x) % 5 < 0.12) { c.fillRect(-5, -L.h * .79, 3.6, 1.2); c.fillRect(1.6, -L.h * .79, 3.6, 1.2); } else { c.beginPath(); c.arc(-3.2, -L.h * .79, 1.3, 0, 7); c.arc(3.2, -L.h * .79, 1.3, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,130,130,.4)"; c.beginPath(); c.ellipse(-5.6, -L.h * .72, 2, 1.3, 0, 0, 7); c.ellipse(5.6, -L.h * .72, 2, 1.3, 0, 0, 7); c.fill();
    if (sleepy) { c.fillStyle = "#6a5aa0"; c.font = "bold 11px sans-serif"; c.textAlign = "center"; c.fillText("z", 12, -L.h - 4 - Math.sin(t * 2) * 2); c.fillText("Z", 18, -L.h - 12 - Math.sin(t * 2 + 1) * 2); }
    if (mk) { const yy = -L.h - 22 + Math.sin(t * 5) * 3; c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(0, yy, 9, 0, 7); c.fill(); c.strokeStyle = "#c99a22"; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "#5a3a40"; c.font = "bold 13px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", 0, yy + 1); }
    c.restore();
  }
  function neko(e, o) {
    const c = e.c, t = e.st.time, [sx, sy] = e.P(o.x + .5, o.y + .5, 0), tail = Math.sin(t * 4) * 5;
    c.save(); c.translate(sx, sy); c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, 2, 10, 4, 0, 0, 7); c.fill();
    c.fillStyle = "#fff6ea"; c.beginPath(); c.ellipse(0, -8, 9, 8, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -19, 7.5, 0, 7); c.fill(); c.beginPath(); c.moveTo(-7, -23); c.lineTo(-4, -30); c.lineTo(-1, -24); c.moveTo(7, -23); c.lineTo(4, -30); c.lineTo(1, -24); c.fill();
    c.fillStyle = "#f0a860"; c.beginPath(); c.arc(-3, -22, 3.6, 0, 7); c.fill(); c.fillRect(-9, -9, 7, 5); c.strokeStyle = "#f0a860"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(15, -10 + tail, 13, -18 + tail); c.stroke(); c.lineCap = "butt";
    c.fillStyle = "#3a2430"; c.beginPath(); c.arc(-3, -19.5, 1.2, 0, 7); c.arc(3, -19.5, 1.2, 0, 7); c.fill(); c.fillStyle = "#ff8aa0"; c.fillRect(-1, -17, 2, 1.4);
    c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(0, -11, 2.2, 0, 7); c.fill();
    const yy = -38 + Math.sin(t * 5) * 3; c.fillStyle = "#ff9db8"; c.beginPath(); c.arc(0, yy, 8, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "bold 11px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("♥", 0, yy + 1);
    c.restore();
  }
  /* ---------- trang trí nhà Mochi ---------- */
  function rug(e, kind) {
    const col = kind === "green" ? ["#8fcf9a", "#5fae78", "#e8f5e0"] : ["#f4b0c8", "#d9789c", "#fff0f4"], c = e.c, q = (x, y) => e.P(x, y, 0.02);
    e.poly([q(3.3, 4.3), q(6.7, 4.3), q(6.7, 6.9), q(3.3, 6.9)], col[1], "rgba(60,30,40,.3)"); e.poly([q(3.5, 4.5), q(6.5, 4.5), q(6.5, 6.7), q(3.5, 6.7)], col[0]);
    c.strokeStyle = col[2]; c.lineWidth = 1.5; c.beginPath(); [[3.8, 4.8, 6.2, 4.8], [3.8, 6.4, 6.2, 6.4], [3.8, 4.8, 3.8, 6.4], [6.2, 4.8, 6.2, 6.4]].forEach(([a1, b1, a2, b2]) => { const p1 = q(a1, b1), p2 = q(a2, b2); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); }); c.stroke();
    const m = q(5, 5.6); c.fillStyle = col[2]; c.beginPath(); c.ellipse(m[0], m[1], 9, 4.5, 0, 0, 7); c.fill();
  }
  function poster(e, o, kind) {
    const c = e.c; e.faceL(o, () => { c.save(); c.translate(5.3, 0); c.scale(1 / 32, 1);
      c.fillStyle = "#8a5a3a"; c.fillRect(-2, 74, 36, 3); c.fillRect(-2, 28, 36, 3); c.fillStyle = "#fff6e0"; c.fillRect(0, 31, 32, 43);
      if (kind === "wave") { c.fillStyle = "#6fb4e6"; c.fillRect(0, 31, 32, 16); c.strokeStyle = "#fff"; c.lineWidth = 1.4; for (let r = 0; r < 3; r++) { c.beginPath(); c.arc(8 + r * 8, 47, 6, Math.PI, 0); c.stroke(); } c.fillStyle = "#e86a5a"; c.beginPath(); c.arc(16, 62, 5, 0, 7); c.fill(); }
      else { c.fillStyle = "#7a4f33"; c.fillRect(15, 36, 3, 30); c.fillStyle = "#ffb7c9"; [[10, 62, 6], [20, 66, 6], [16, 70, 5], [8, 54, 4], [24, 56, 4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); }
      c.restore(); });
  }
  function shelfItem(e, o, kind) {
    const c = e.c, p = e.P(o.x + o.w * 0.82, o.y + o.h * 0.5, o.hgt);
    if (kind === "lantern") chochin(e, p[0], p[1] - 14, e.night); else if (kind === "plant") { c.fillStyle = "#c9803c"; c.fillRect(p[0] - 5, p[1] - 8, 10, 8); c.fillStyle = "#4faa5a"; c.beginPath(); c.ellipse(p[0], p[1] - 15, 7, 8, 0, 0, 7); c.fill(); c.fillStyle = "#ff9db8"; c.beginPath(); c.arc(p[0] + 3, p[1] - 19, 2.2, 0, 7); c.fill(); }
  }
  return {rug, poster, shelfItem, shadow, roof, bldgExtra, sakuraTree, leafTree, furnArt, mochi, npc, neko, hash, tp, chochin};
})();
