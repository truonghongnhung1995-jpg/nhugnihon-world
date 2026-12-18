/* Nhugnihon World – mỹ thuật môi trường (Premium Cozy Japanese): nền biển–núi–mây, mặt đất có chất liệu, Cây Ngôn (3 trạng thái).
   Toàn bộ vẽ bằng vector canvas, không dùng emoji hay ảnh ngoài. `e` là môi trường vẽ do world.js cấp. */
JP.worldEnv = (() => {
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
  const mix = (a, b, t) => { const p = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)], A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
  /* bảng màu nền theo giờ: sea = màu biển (trùng ô nước), far/near = núi, cloud = mây, mist = sương chân trời */
  const PAL = [
    {sky: ["#ffd3b8", "#ffe9d6"], sea: "#8ec7d8", far: "#d9b8d0", near: "#c49bb4", cloud: "255,236,222", mist: "255,226,205", sun: "#fff1c4"},
    {sky: ["#a9ddff", "#e6f6ff"], sea: "#74c1ea", far: "#b8c8ee", near: "#9db3e0", cloud: "255,255,255", mist: "240,250,255", sun: "#fffbe0"},
    {sky: ["#ff9f78", "#ffd8b8"], sea: "#e29a8e", far: "#c98aa6", near: "#a8708f", cloud: "255,205,170", mist: "255,196,150", sun: "#ffd27a"},
    {sky: ["#141a45", "#2a3366"], sea: "#27386e", far: "#2c3568", near: "#222a58", cloud: "70,84,150", mist: "60,72,140", sun: "#f4f1d8"}
  ];
  const waterCol = tod => PAL[tod].sea;
  /* ---------- nền: trời, mặt trời/trăng, núi, mây, biển (không gian màn hình) ---------- */
  function scenery(e, w, h, camX, camY, zoom) {
    const c = e.c, tod = e.st.tod, t = e.st.time, P = PAL[tod], hz = h * 0.3 - camY * 0.04 * zoom;
    const g = c.createLinearGradient(0, 0, 0, hz + 30); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, hz + 30);
    if (tod === 3) { for (let i = 0; i < 46; i++) { const sx = hash(i, 3) * w, sy = hash(i, 9) * hz * 0.95, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i)); c.fillStyle = `rgba(255,250,225,${tw * 0.85})`; c.beginPath(); c.arc(sx, sy, 0.8 + hash(i, 5) * 1.1, 0, 7); c.fill(); } }
    const sx0 = tod === 3 ? w * 0.78 : tod === 0 ? w * 0.2 : tod === 2 ? w * 0.82 : w * 0.7, sy0 = tod === 1 ? hz * 0.34 : hz * 0.62, sr = tod === 3 ? 20 : 26;
    const sg = c.createRadialGradient(sx0, sy0, 2, sx0, sy0, sr * 4); sg.addColorStop(0, tod === 3 ? "rgba(235,240,255,.5)" : "rgba(255,240,200,.65)"); sg.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = sg; c.fillRect(sx0 - sr * 4, sy0 - sr * 4, sr * 8, sr * 8);
    c.fillStyle = P.sun; c.beginPath(); c.arc(sx0, sy0, sr, 0, 7); c.fill();
    if (tod === 3) { c.fillStyle = "rgba(30,40,90,.35)"; c.beginPath(); c.arc(sx0 + 7, sy0 - 3, sr * 0.9, 0, 7); c.fill(); }
    /* mây trôi */
    for (let i = 0; i < 5; i++) { const u = ((hash(i, 1) + t * (0.004 + hash(i, 2) * 0.004)) % 1.3) - 0.15, cx = u * w, cy = hz * (0.18 + hash(i, 4) * 0.5), s = 0.8 + hash(i, 6) * 0.9;
      c.fillStyle = `rgba(${P.cloud},${tod === 3 ? 0.28 : 0.82})`; [[0, 0, 26], [-24, 6, 18], [26, 6, 20], [8, -9, 17]].forEach(([dx, dy, r]) => { c.beginPath(); c.ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 0.62, 0, 0, 7); c.fill(); }); }
    /* núi Phú Sĩ xa + đồi gần có thông */
    const fx = w * 0.3 - camX * 0.03 * zoom, mount = (cx, base, wd, ht, col, snow) => { c.fillStyle = col; c.beginPath(); c.moveTo(cx - wd / 2, base); c.quadraticCurveTo(cx - wd * 0.2, base - ht * 0.5, cx - wd * 0.045, base - ht); c.lineTo(cx + wd * 0.045, base - ht); c.quadraticCurveTo(cx + wd * 0.2, base - ht * 0.5, cx + wd / 2, base); c.closePath(); c.fill();
      if (snow) { c.fillStyle = `rgba(255,255,255,${tod === 3 ? 0.35 : 0.8})`; c.beginPath(); c.moveTo(cx - wd * 0.045, base - ht); c.lineTo(cx + wd * 0.045, base - ht); c.quadraticCurveTo(cx + wd * 0.085, base - ht * 0.82, cx + wd * 0.115, base - ht * 0.74); c.lineTo(cx + wd * 0.06, base - ht * 0.78); c.lineTo(cx + wd * 0.02, base - ht * 0.7); c.lineTo(cx - wd * 0.03, base - ht * 0.8); c.lineTo(cx - wd * 0.07, base - ht * 0.72); c.quadraticCurveTo(cx - wd * 0.09, base - ht * 0.86, cx - wd * 0.045, base - ht); c.fill(); } };
    mount(fx, hz + 6, Math.max(300, w * 0.75), hz * 0.82, P.far, true);
    mount(w * 0.86 - camX * 0.05 * zoom, hz + 8, w * 0.6, hz * 0.34, P.near, false);
    c.fillStyle = P.near; c.beginPath(); c.moveTo(0, hz + 8); for (let i = 0; i <= 12; i++) c.lineTo(i * w / 12, hz - 8 - Math.sin(i * 1.7 + 1) * 8 - hash(i, 8) * 10); c.lineTo(w, hz + 8); c.fill();
    for (let i = 0; i < 16; i++) { const px = hash(i, 11) * w, py = hz - 2 - hash(i, 12) * 8; c.fillStyle = mix("#3f5a58", P.near.length === 7 ? P.near : "#9db3e0", tod === 3 ? 0.35 : 0.2); c.beginPath(); c.moveTo(px - 5, py + 6); c.lineTo(px, py - 12); c.lineTo(px + 5, py + 6); c.fill(); }
    /* biển */
    c.fillStyle = P.sea; c.fillRect(0, hz + 6, w, h - hz);
    const mg = c.createLinearGradient(0, hz - 10, 0, hz + 70); mg.addColorStop(0, `rgba(${P.mist},.85)`); mg.addColorStop(1, `rgba(${P.mist},0)`); c.fillStyle = mg; c.fillRect(0, hz - 10, w, 80);
    c.strokeStyle = `rgba(255,255,255,${tod === 3 ? 0.14 : 0.32})`; c.lineWidth = 1.4;
    for (let r = 0; r < 16; r++) { const y = hz + 22 + r * (h - hz) / 15 * 1.0, amp = 1 + r * 0.14; c.beginPath(); for (let i = 0; i < 7; i++) { const x0 = ((i * 0.17 + hash(r, i) * 0.5 + t * 0.012 * (1 + r * 0.05)) % 1.2 - 0.1) * w, ln = 26 + r * 6; c.moveTo(x0, y + Math.sin(t + i + r) * amp); c.quadraticCurveTo(x0 + ln / 2, y - 2 - amp, x0 + ln, y + Math.sin(t + i + r) * amp); } c.stroke(); }
    if (tod === 3) { const mg2 = c.createLinearGradient(sx0, hz, sx0, h); mg2.addColorStop(0, "rgba(220,230,255,.35)"); mg2.addColorStop(1, "rgba(220,230,255,0)"); c.fillStyle = mg2; c.fillRect(sx0 - 14, hz + 8, 28, h * 0.6); }
    /* hòn đảo nhỏ xa */
    [[0.12, 0.08], [0.9, 0.14]].forEach(([u, v], i) => { const ix = u * w - camX * 0.06 * zoom, iy = hz + 18 + v * (h - hz) * 0.35; c.fillStyle = tod === 3 ? "#1d2650" : mix("#7fb08c", P.sea.length === 7 ? P.sea : "#74c1ea", 0.35); c.beginPath(); c.ellipse(ix, iy, 40, 9, 0, Math.PI, 0); c.fill(); c.fillStyle = tod === 3 ? "#181f45" : "#5d9570"; c.beginPath(); c.moveTo(ix - 6, iy); c.lineTo(ix, iy - 22 - i * 4); c.lineTo(ix + 6, iy); c.fill(); });
  }
  /* ---------- mặt đất có chất liệu ---------- */
  function ground(e, x, y, ch, rows, tm) {
    const c = e.c, P = e.P, poly = e.poly, tod = e.st.tod, q = (u, v) => P(x + u, y + v, 0), h1 = hash(x, y), h2 = hash(x * 3 + 1, y * 7 + 2);
    const at = (dx, dy) => (rows[y + dy] || "")[x + dx];
    if (ch === "#") {
      const wc = waterCol(tod); poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], wc);
      const land = (dx, dy) => { const k = at(dx, dy); return k && k !== "#"; };
      c.lineWidth = 2.2; c.strokeStyle = "rgba(255,255,255,.55)"; c.lineCap = "round"; c.beginPath();
      if (land(0, -1)) { const a = q(0, 0), b = q(1, 0); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } if (land(-1, 0)) { const a = q(0, 0), b = q(0, 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      if (land(0, 1)) { const a = q(0, 1), b = q(1, 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } if (land(1, 0)) { const a = q(1, 0), b = q(1, 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
      c.fillStyle = "rgba(20,50,80,.12)"; if (land(0, -1)) poly([q(0, 0), q(1, 0), q(1, 0.25), q(0, 0.25)], c.fillStyle); if (land(-1, 0)) poly([q(0, 0), q(0.25, 0), q(0.25, 1), q(0, 1)], c.fillStyle);
      const [sx, sy] = P(x + 0.5, y + 0.5, 0), ph = tm * 1.4 + h1 * 6; c.strokeStyle = `rgba(255,255,255,${0.35 + 0.2 * Math.sin(ph)})`; c.lineWidth = 1.3; c.beginPath(); c.moveTo(sx - 9 + Math.sin(ph) * 2, sy - 1); c.quadraticCurveTo(sx - 4, sy - 4, sx + 1, sy - 1); c.quadraticCurveTo(sx + 5, sy + 2, sx + 10, sy - 1); c.stroke();
      if (h2 < 0.08) { c.fillStyle = "#6fbf7a"; c.beginPath(); c.ellipse(sx + 4, sy + 3, 6, 3, 0, 0, 7); c.fill(); c.fillStyle = "#ffb7c9"; c.beginPath(); c.arc(sx + 5, sy + 2, 2, 0, 7); c.fill(); }
      return true;
    }
    if (ch === ".") {
      const base = ["#a9dd8b", "#9fd682", "#95cd78", "#b2e293"][Math.floor(h1 * 4)]; poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], base);
      if (h2 < 0.3) { const p = q(0.2 + h1 * 0.5, 0.3 + h2), r = 11 + h1 * 6; c.fillStyle = "rgba(60,140,70,.10)"; c.beginPath(); c.ellipse(p[0], p[1], r, r * 0.5, 0, 0, 7); c.fill(); }
      if (hash(x + 9, y) < 0.1) { const p = q(0.25 + h2 * 0.5, 0.3 + h1 * 0.4); [["#fff", -3, 0], ["#ffd5e2", 2, 1], ["#fff7b0", 0, -2]].forEach(([col, dx, dy]) => { c.fillStyle = col; c.beginPath(); c.arc(p[0] + dx, p[1] + dy, 1.7, 0, 7); c.fill(); }); }
      /* viền cỏ sát đường: tối nhẹ */
      const k = at(0, 1); if (k === "=" || k === "p") { c.fillStyle = "rgba(60,120,60,.14)"; poly([q(0, 0.85), q(1, 0.85), q(1, 1), q(0, 1)], c.fillStyle); }
      return true;
    }
    if (ch === "=" || ch === "p") {
      const road = ch === "=", base = road ? "#cdb995" : "#ece0c8"; poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], road ? "#b9a47e" : "#d8cbb0");
      const rowsN = road ? 3 : 2; for (let r = 0; r < rowsN; r++) { const v0 = r / rowsN, v1 = (r + 1) / rowsN, off = ((x + r) & 1) ? 0.5 : 0, cols = road ? 2 : 1;
        for (let k = -1; k < cols; k++) { let u0 = (k + off) / cols, u1 = (k + 1 + off) / cols; if (u0 < 0) u0 = 0; if (u1 > 1) u1 = 1; if (u1 - u0 < 0.08) continue; const j = hash(x * 5 + r * 3 + k, y * 3 + r), tone = road ? mix("#d6c39e", "#e4d4b0", j) : mix("#f1e6d0", "#f8f0e0", j);
          poly([q(u0 + 0.02, v0 + 0.04), q(u1 - 0.02, v0 + 0.04), q(u1 - 0.02, v1 - 0.04), q(u0 + 0.02, v1 - 0.04)], tone); } }
      if (road && h1 < 0.12) { const p = q(0.5, 0.5); c.fillStyle = "rgba(90,70,50,.18)"; c.beginPath(); c.ellipse(p[0], p[1], 4, 2, 0, 0, 7); c.fill(); }
      return true;
    }
    if (ch === "O") {
      poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], "#8c7aa8");
      const sx = 0.35 + h1 * 0.3, sy = 0.35 + h2 * 0.3, cells = [[0, 0, sx, sy], [sx, 0, 1, sy], [0, sy, sx, 1], [sx, sy, 1, 1]];
      cells.forEach(([u0, v0, u1, v1], i) => { const j = hash(x * 4 + i, y * 6 + i), chk = (x + y + i) % 2, tone = mix(chk ? "#cdbfe0" : "#e2d7f0", chk ? "#dccfe9" : "#f0e9f8", j), A = q(u0 + 0.03, v0 + 0.04), B = q(u1 - 0.03, v0 + 0.04), C = q(u1 - 0.03, v1 - 0.04), D = q(u0 + 0.03, v1 - 0.04); poly([A, B, C, D], tone);
        c.lineWidth = 1.3; c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.moveTo(D[0], D[1]); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.strokeStyle = "rgba(90,66,120,.38)"; c.beginPath(); c.moveTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(D[0], D[1]); c.stroke(); });
      if (hash(x + 3, y + 5) < 0.28) { const p = q(h1, h2); c.fillStyle = "rgba(110,180,110,.5)"; c.beginPath(); c.ellipse(p[0], p[1], 6, 2.6, 0, 0, 7); c.fill(); }
      return true;
    }
    if (ch === "w") {
      poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], "#a97c4e");
      for (let r = 0; r < 4; r++) { const v0 = r / 4, v1 = (r + 1) / 4, tone = mix("#e2bd8c", "#d0a874", hash(x + r * 7, y * 3 + r)); poly([q(0.0, v0 + 0.012), q(1, v0 + 0.012), q(1, v1 - 0.012), q(0, v1 - 0.012)], tone); const a = q(0.2 + h1 * 0.4, v0 + 0.12), b = q(0.45 + h1 * 0.4, v0 + 0.12); c.strokeStyle = "rgba(120,80,40,.22)"; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      return true;
    }
    if (ch === "t" || ch === "T") {
      poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], ch === "t" ? "#f6f3ec" : "#e2ddd0"); poly([q(0.03, 0.03), q(0.97, 0.03), q(0.97, 0.97), q(0.03, 0.97)], ch === "t" ? "#fbf9f4" : "#e9e5da");
      c.fillStyle = "rgba(255,255,255,.55)"; poly([q(0.12, 0.1), q(0.4, 0.1), q(0.24, 0.5), q(0.0, 0.5)], c.fillStyle);
      return true;
    }
    return false;
  }
  /* ---------- Cây Ngôn: công trình biểu tượng, 3 trạng thái hồi sinh ---------- */
  const BARK = ["#8b5e3c", "#6e4630", "#4f3222"];
  function bigTree(e, o, rev, ts) {
    const c = e.c, t = e.st.time, [sx, sy] = e.P(o.x + 1, o.y + 1, 0), night = e.night, FX = JP.worldFx;
    if (JP.worldAssets && JP.worldAssets.draw(c, "tree" + rev, sx, sy + 40)) { if (rev > 0 && night) e.glow(sx, sy - 150, 190, "255,190,150", 0.25); return; }
    /* vòng đá quanh gốc + rêu */
    c.save(); c.translate(sx, sy); c.fillStyle = "rgba(60,40,70,.16)"; c.beginPath(); c.ellipse(8, 8, 104, 46, 0, 0, 7); c.fill();
    c.fillStyle = "#cfc3de"; c.beginPath(); c.ellipse(0, 4, 92, 40, 0, 0, 7); c.fill(); c.fillStyle = "#e6def0"; c.beginPath(); c.ellipse(0, 2, 84, 35, 0, 0, 7); c.fill();
    c.fillStyle = rev === 0 ? "#b7bdb5" : "#7fc98a"; c.beginPath(); c.ellipse(0, 6, 72, 30, 0, 0, 7); c.fill();
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, px = Math.cos(a) * 88, py = 4 + Math.sin(a) * 38; c.fillStyle = i % 2 ? "#d9cfe6" : "#c6b9d8"; c.beginPath(); c.ellipse(px, py, 7, 3.6, 0, 0, 7); c.fill(); }
    if (rev === 2) { c.strokeStyle = `rgba(255,214,120,${0.4 + 0.25 * Math.sin(t * 2)})`; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 6, 40 + i * 14, 17 + i * 6, 0, 0, 7); c.stroke(); } }
    c.restore();
    /* rễ */
    c.lineCap = "round"; [[-1, 0.0, 70, 16], [-0.55, 0.12, 54, 10], [0.5, 0.1, 58, 11], [1, 0.0, 72, 15], [0.1, 0.3, 36, 8]].forEach(([d, v, L, wd]) => { c.strokeStyle = BARK[1]; c.lineWidth = wd; c.beginPath(); c.moveTo(sx + d * 6, sy - 6); c.quadraticCurveTo(sx + d * L * 0.5, sy + 4 + v * 30, sx + d * L, sy + 6 + v * 26); c.stroke(); c.strokeStyle = "rgba(255,230,190,.18)"; c.lineWidth = wd * 0.3; c.beginPath(); c.moveTo(sx + d * 6, sy - 9); c.quadraticCurveTo(sx + d * L * 0.5, sy + 1 + v * 30, sx + d * L, sy + 3 + v * 26); c.stroke(); });
    /* thân */
    c.fillStyle = BARK[0]; c.beginPath(); c.moveTo(sx - 30, sy + 2); c.bezierCurveTo(sx - 24, sy - 26, sx - 14, sy - 58, sx - 18, sy - 96); c.lineTo(sx + 18, sy - 96); c.bezierCurveTo(sx + 14, sy - 58, sx + 26, sy - 26, sx + 32, sy + 2); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = BARK[1]; c.fillRect(sx + 4, sy - 100, 40, 110); c.fillStyle = "rgba(255,225,180,.14)"; c.fillRect(sx - 30, sy - 100, 12, 110);
    c.strokeStyle = "rgba(40,24,16,.35)"; c.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(sx + i * 8, sy - 94); c.bezierCurveTo(sx + i * 9 + 4, sy - 60, sx + i * 10 - 3, sy - 30, sx + i * 10, sy + 2); c.stroke(); } c.restore();
    /* hốc cây phát sáng (linh hồn Cây Ngôn) */
    const kg = rev === 0 ? 0.25 : rev === 1 ? 0.6 : 1; c.fillStyle = "#2c1c18"; c.beginPath(); c.ellipse(sx - 2, sy - 30, 8, 12, 0, 0, 7); c.fill(); e.glow(sx - 2, sy - 30, 26, "255,220,140", 0.7 * kg * (0.8 + 0.2 * Math.sin(t * 2)));
    c.fillStyle = `rgba(255,236,170,${0.8 * kg})`; c.beginPath(); c.ellipse(sx - 2, sy - 28, 4, 7, 0, 0, 7); c.fill();
    /* dây shimenawa + shide */
    c.strokeStyle = "#efe3c4"; c.lineWidth = 6; c.beginPath(); c.moveTo(sx - 25, sy - 58); c.bezierCurveTo(sx - 12, sy - 48, sx + 12, sy - 48, sx + 25, sy - 58); c.stroke(); c.strokeStyle = "#c7b48a"; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const u = i / 8, px = sx - 25 + 50 * u, py = sy - 58 + 12 * Math.sin(u * Math.PI); c.beginPath(); c.moveTo(px - 2, py - 3); c.lineTo(px + 2, py + 3); c.stroke(); }
    [[-14, 0], [0, 4], [14, 0]].forEach(([dx, dy], i) => { const px = sx + dx, py = sy - 51 + dy + Math.sin(t * 2 + i) * 0.6; c.fillStyle = "#fff"; c.strokeStyle = "rgba(80,60,60,.3)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px + 3, py); c.lineTo(px + 2, py + 6); c.lineTo(px + 4, py + 9); c.lineTo(px - 2, py + 9); c.lineTo(px - 1, py + 5); c.closePath(); c.fill(); c.stroke(); });
    /* cành xoắn có viền mực */
    const top = sy - 150, sw = Math.sin(t * 1.2) * 1.6, INK = "#2e1a14"; const KS = 1.32; c.save(); c.translate(sx, sy - 92); c.scale(KS, KS); c.translate(-sx, -(sy - 92));
    const limb = (pts, w) => { c.lineCap = "round"; c.lineJoin = "round"; [[INK, w + 5], [BARK[0], w], [BARK[1], w * 0.3]].forEach(([col, lw], k) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0] + (k === 2 ? w * 0.18 : 0), pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], mx = (p[0] + q[0]) / 2 + (i % 2 ? 9 : -9), my = (p[1] + q[1]) / 2; c.quadraticCurveTo(mx + (k === 2 ? w * 0.18 : 0), my, q[0] + (k === 2 ? w * 0.18 : 0), q[1]); } c.stroke(); }); };
    const LIMBS = [[[sx - 4, sy - 92], [sx - 36, sy - 118], [sx - 70, sy - 132], [sx - 104, sy - 160]], [[sx + 4, sy - 92], [sx + 38, sy - 112], [sx + 76, sy - 130], [sx + 108, sy - 156]], [[sx, sy - 94], [sx - 10, sy - 130], [sx + 6, sy - 160], [sx - 4, sy - 196]], [[sx - 30, sy - 116], [sx - 52, sy - 150], [sx - 60, sy - 178]], [[sx + 34, sy - 114], [sx + 58, sy - 150], [sx + 70, sy - 182]], [[sx - 4, sy - 130], [sx + 30, sy - 156], [sx + 50, sy - 200]], [[sx - 70, sy - 132], [sx - 92, sy - 128], [sx - 120, sy - 134]]];
    const pk = rev === 2 ? ["#cf5f8b", "#f58fb2", "#ffc6d8", "#9c3f68"] : rev === 1 ? ["#3c8559", "#5fb07a", "#a2e0a4", "#285f3f"] : ["#7d968f", "#9db4ac", "#c3d6ce", "#5c7a73"];
    const cl = (i, k) => ({a: hash(i, 61 + k) * 6.2832, rr: Math.sqrt(hash(i, 62 + k))});
    const NCL = [8, 34, 62][rev];
    const clusters = []; for (let i = 0; i < NCL; i++) { const {a, rr} = cl(i, 0); const x = sx + Math.cos(a) * 118 * rr, y = top - 2 + Math.sin(a) * 62 * rr - 10 * rr; clusters.push({x, y, r: (rev === 0 ? 13 : 20) + hash(i, 63) * 14, i}); }
    clusters.sort((p, q) => p.y - q.y);
    const drawCl = k => { const x = k.x + sw * 0.5, y = k.y, r = k.r; c.lineWidth = 2; c.strokeStyle = pk[3]; c.fillStyle = pk[0]; c.beginPath(); c.arc(x, y + r * 0.12, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = pk[1]; c.beginPath(); c.arc(x - r * 0.1, y - r * 0.12, r * 0.86, 0, 7); c.fill(); c.fillStyle = pk[2]; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.38, r * 0.5, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.55)"; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(x + (hash(k.i, 70 + j) - 0.7) * r * 1.2, y + (hash(k.i, 74 + j) - 0.75) * r * 1.1, 1.6, 0, 7); c.fill(); } c.strokeStyle = pk[3]; c.globalAlpha = 0.45; c.lineWidth = 1.2; for (let j = 0; j < 3; j++) { const aa = hash(k.i, 80 + j) * 6; c.beginPath(); c.arc(x + Math.cos(aa) * r * 0.45, y + Math.sin(aa) * r * 0.45, r * 0.3, aa, aa + 2); c.stroke(); } c.globalAlpha = 1; };
    const half = Math.floor(clusters.length * 0.45);
    clusters.slice(0, half).forEach(drawCl);
    LIMBS.forEach((p, i) => limb(p, i < 3 ? 14 - i * 2 : 7));
    clusters.slice(half).forEach(drawCl);
    /* hoa 5 cánh lẻ rải trên tán (rev1 ít hoa hồng, rev2 nhiều) */
    const nb = [0, 22, 64][rev]; for (let i = 0; i < nb; i++) { const a = hash(i, 41) * 6.2832, rr = Math.sqrt(hash(i, 42)), bx = sx + Math.cos(a) * 112 * rr + sw, by = top - 6 + Math.sin(a) * 62 * rr - 12 * rr, r = 7 + (i % 3);
      c.fillStyle = ["#ffb7c9", "#ffd0de", "#fff0f5"][i % 3]; c.strokeStyle = "#b4507a"; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < 5; k++) { const ang = k * 1.2566 + i; c.moveTo(bx, by); c.arc(bx + Math.cos(ang) * r * 0.55, by + Math.sin(ang) * r * 0.55, r * 0.6, 0, 7); } c.fill(); c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(bx, by, 1.6, 0, 7); c.fill(); }
    /* đèn lồng đỏ treo trên cành */
    if (rev > 0) { const LT = [[-86, -128], [-40, -150], [58, -146], [92, -126], [10, -164], [-64, -108]]; LT.slice(0, rev === 2 ? 6 : 3).forEach(([dx, dy], i) => { const lx = sx + dx, ly = sy + dy + 34 + Math.sin(t * 1.6 + i) * 1.5; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(lx, sy + dy); c.lineTo(lx, ly - 7); c.stroke(); c.fillStyle = "#e0463a"; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.roundRect(lx - 6, ly - 8, 12, 17, 5); c.fill(); c.stroke(); c.fillStyle = "#ffc94a"; c.fillRect(lx - 4, ly - 10, 8, 3); c.fillRect(lx - 4, ly + 8, 8, 3); c.fillStyle = "rgba(255,230,160,.55)"; c.fillRect(lx - 2.5, ly - 4, 2.5, 9); e.glow(lx, ly, night ? 46 : 26, "255,170,80", night ? 0.55 : 0.22); }); }
    c.restore();
    /* lá kiến thức phát sáng: lá = từ đã học, hoa = đã thành thạo, vàng = đã khắc sâu */
    const nl = Math.min(70, ts.leaves), nbl = Math.min(40, ts.bloom), ng = Math.min(8, ts.gold);
    c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < nl + nbl + ng; i++) { const a = hash(i, 51) * 6.2832, rr = Math.sqrt(hash(i, 52)), bx = sx + Math.cos(a) * 138 * rr, by = top - 22 + Math.sin(a) * 80 * rr - 8 * rr, tw = 0.55 + 0.45 * Math.sin(t * 2 + i), kind = i < nl ? 0 : i < nl + nbl ? 1 : 2, col = kind === 0 ? "170,255,190" : kind === 1 ? "255,160,200" : "255,214,90", sz = kind === 2 ? 6.2 : 4.4;
      const g = c.createRadialGradient(bx, by, 0, bx, by, sz * 3); g.addColorStop(0, `rgba(${col},${0.5 * tw})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(bx - sz * 3, by - sz * 3, sz * 6, sz * 6); }
    c.restore();
    for (let i = 0; i < nl + nbl + ng; i++) { const a = hash(i, 51) * 6.2832, rr = Math.sqrt(hash(i, 52)), bx = sx + Math.cos(a) * 138 * rr, by = top - 22 + Math.sin(a) * 80 * rr - 8 * rr, tw = 0.7 + 0.3 * Math.sin(t * 2 + i), kind = i < nl ? 0 : i < nl + nbl ? 1 : 2;
      c.save(); c.translate(bx, by); c.rotate(a + t * 0.2 * (kind === 2 ? 1 : 0)); if (kind === 1) { c.fillStyle = `rgba(255,170,205,${tw})`; for (let k = 0; k < 5; k++) { c.rotate(1.2566); c.beginPath(); c.ellipse(0, -3.4, 2, 3.4, 0, 0, 7); c.fill(); } c.fillStyle = "#fff6c0"; c.beginPath(); c.arc(0, 0, 1.6, 0, 7); c.fill(); }
      else if (kind === 2) { c.fillStyle = `rgba(255,226,110,${tw})`; c.beginPath(); for (let k = 0; k < 8; k++) { const r2 = k % 2 ? 2.6 : 6.4, an = k * Math.PI / 4; c.lineTo(Math.cos(an) * r2, Math.sin(an) * r2); } c.closePath(); c.fill(); }
      else { c.fillStyle = `rgba(220,255,205,${tw})`; c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(4.4, 0, 0, 5); c.quadraticCurveTo(-4.4, 0, 0, -5); c.fill(); c.strokeStyle = "rgba(60,140,90,.55)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 4); c.stroke(); } c.restore(); }
    /* quầng sáng, đom đóm chữ, cánh hoa rơi */
    const aura = rev === 0 ? 0.0 : rev === 1 ? 0.16 : 0.3; if (aura || night) e.glow(sx, top, 170, rev === 2 ? "255,200,230" : "190,255,210", Math.max(aura, night ? 0.22 : 0) * (0.85 + 0.15 * Math.sin(t * 1.4)));
    if (rev > 0 && Math.random() < 0.035 * rev) FX.emit("petal", sx + (Math.random() - 0.5) * 190, top + (Math.random() - 0.3) * 60, 1, {col: rev === 2 ? "#ffb7c9" : "#c9f0c0", size: 5});
    if (rev === 0) { c.strokeStyle = "rgba(120,130,150,.35)"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { const px = sx - 60 + i * 30, py = top + 30 + Math.sin(t + i) * 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 3, py + 14 + (t * 8 + i * 5) % 10); c.stroke(); } }
  }
  return {scenery, ground, bigTree, waterCol, PAL, hash, mix};
})();
