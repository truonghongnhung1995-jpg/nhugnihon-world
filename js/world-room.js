/* Nhugnihon World – nội thất: nền diorama, tường có trang trí, đồ vật Konbini (tủ lạnh, onigiri, bento, bánh mì, snack, quầy, mèo thần tài)
   và nhà–tiệm Mochi (futon, bàn thư, quầy, kệ sách, đèn andon, chabudai). Vẽ vector trên mặt phẳng đẳng cự; không emoji. */
JP.worldRoom = (() => {
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
  const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const ell = (c, x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const COLS = ["#7ac0ee", "#ffd44d", "#9be58a", "#ff9db8", "#a98fd0", "#ff8a5c", "#fff6e0"];
  /* vẽ trong không gian mặt đứng: x px (32/ô), y px hướng lên */
  const fl = (e, o, fn) => e.faceL(o, () => { e.c.save(); e.c.scale(1 / 32, 1); fn(o.w * 32, o.hgt * 35); e.c.restore(); });
  const txt = (c, s, x, y, col, size) => { c.save(); c.translate(x, y); c.scale(1, -1); c.fillStyle = col; c.font = `bold ${size || 8}px "Noto Sans JP",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 0, 0); c.restore(); };
  const topAt = (e, o, u, v, fn) => { const p = e.P(o.x + o.w * u, o.y + o.h * v, o.hgt); e.c.save(); e.c.translate(p[0], p[1]); fn(e.c); e.c.restore(); };
  /* ---------- nền diorama ---------- */
  function bg(e, w, h, floor) {
    const c = e.c, kon = floor === "kon", g = c.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.5, Math.max(w, h) * 0.8);
    g.addColorStop(0, kon ? "#5d7a94" : "#6d4d6a"); g.addColorStop(0.55, kon ? "#364a60" : "#43304f"); g.addColorStop(1, kon ? "#1f2c3d" : "#271b32"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const t = e.st.time; for (let i = 0; i < 22; i++) { const x = hash(i, 1) * w, y = (hash(i, 2) * h + t * (4 + hash(i, 3) * 6)) % h, r = 1.2 + hash(i, 4) * 2.4; c.fillStyle = `rgba(255,236,200,${0.05 + 0.07 * Math.abs(Math.sin(t + i))})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }
  function slab(e, N, M, floor) {
    const c = e.c, P = e.P, kon = floor === "kon", d = 20, A = P(0, N, 0), B = P(M, N, 0), C = P(M, 0, 0);
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse((A[0] + C[0]) / 2 + 10, (A[1] + C[1]) / 2 + d + 26, (M + N) * 14, (M + N) * 4.6, 0, 0, 7); c.fill();
    e.poly([A, B, [B[0], B[1] + d], [A[0], A[1] + d]], kon ? "#8da3b6" : "#8a5f3a"); e.poly([B, C, [C[0], C[1] + d], [B[0], B[1] + d]], kon ? "#6f8598" : "#6e4a2c");
    c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(A[0], A[1] + 1); c.lineTo(B[0], B[1] + 1); c.lineTo(C[0], C[1] + 1); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(A[0], A[1] + i * 6); c.lineTo(B[0], B[1] + i * 6); c.lineTo(C[0], C[1] + i * 6); c.stroke(); }
  }
  /* mảng nắng/đèn trên sàn từ cửa sổ */
  function floorLight(e, S, st) {
    const c = e.c, P = e.P, day = st.tod === 1 || st.tod === 0, wins = S.id === "home" ? [[2.2, 1.2]] : [[3, 1.2], [10, 1.2]];
    if (!day) return; c.save(); c.globalCompositeOperation = "lighter";
    wins.forEach(([u, ww]) => { const a = 0.14 * (st.winT > 0.5 ? 1.5 : 1); e.poly([P(u, 1, 0.01), P(u + ww, 1, 0.01), P(u + ww + 1.6, 3.8, 0.01), P(u + 1.6 - 0.2, 3.8, 0.01)], `rgba(255,236,190,${a})`); }); c.restore();
  }
  /* ---------- trang trí tường (mặt đứng, mặt phẳng phía bắc) ---------- */
  function wallNorth(e, o, S, st) {
    const c = e.c, kon = o.tone === "kon", W = o.w * 32, H = o.hgt * 35;
    c.save(); c.scale(1 / 32, 1);
    if (kon) {
      R(c, 0, 0, W, 16, "#b9d0e2"); R(c, 0, 14, W, 2, "#8fb0cc"); for (let i = 0; i < o.w; i++) R(c, i * 32 + 31, 0, 1, 14, "rgba(70,100,130,.25)");
      R(c, 0, 20, W, 3, "#3aa56a"); R(c, 0, 23, W, 3, "#f08a2e"); R(c, 0, 26, W, 3, "#2f7fd0");
      R(c, 5.3 * 32, 56, 3.6 * 32, 26, "#2f7fd0"); R(c, 5.3 * 32, 56, 3.6 * 32, 3, "#1f5fa8"); R(c, 5.3 * 32 + 3, 59, 3.6 * 32 - 6, 20, "#3a8ae0");
      txt(c, "コンビニ", 7.1 * 32, 71, "#fff", 10); txt(c, "24h  あさ・ひる・よる", 7.1 * 32, 62, "#cfe6ff", 5.5);
      R(c, 1 * 32, 52, 22, 28, "#fff6e0"); R(c, 1 * 32 + 2, 54, 18, 24, "#ffe9a8"); txt(c, "セール", 1 * 32 + 11, 72, "#d9344a", 6.5); txt(c, "¥100", 1 * 32 + 11, 61, "#d9344a", 7);
      R(c, 12 * 32, 54, 22, 26, "#fff"); R(c, 12 * 32 + 2, 56, 18, 3, "#d9344a"); for (let i = 0; i < 4; i++) R(c, 12 * 32 + 3, 62 + i * 4.4, 14, 1.2, "#9aa6b0");
    } else {
      R(c, 0, 0, W, 17, "#9a6a40"); R(c, 0, 17, W, 2.2, "#d9a870"); R(c, 0, 0, W, 2, "#6e4a2c"); for (let i = 0; i < o.w * 2; i++) R(c, i * 16 + 15, 2, 1, 15, "rgba(60,30,10,.3)");
      for (let i = 0; i < o.w * 3.2; i++) { const px = 8 + i * 12, py = 28 + hash(i, 3) * 40; c.fillStyle = "rgba(255,183,201,.28)"; c.beginPath(); c.ellipse(px, py, 2.2, 1.4, hash(i, 4) * 3, 0, 7); c.fill(); }
      if (S.id === "home") {
        [[4.1, 66, 22, 18, "#ffe3ec"], [4.95, 63, 14, 20, "#e3f0ff"]].forEach(([u, y0, ww, hh, col], i) => { R(c, u * 32, y0, ww, hh, "#8a5a36"); R(c, u * 32 + 2, y0 + 2, ww - 4, hh - 4, col); if (i === 0) { ell(c, u * 32 + 11, y0 + 8, 4, 3.4, "#ff9db8"); R(c, u * 32 + 8, y0 + 3, 6, 2.4, "#7a4f33"); } else { c.fillStyle = "#5fae78"; c.beginPath(); c.moveTo(u * 32 + 2, y0 + 3); c.lineTo(u * 32 + 7, y0 + 14); c.lineTo(u * 32 + 12, y0 + 3); c.fill(); } });
        const cx = 6.35 * 32, cy = 74; ell(c, cx, cy, 9, 9, "#8a5a36"); ell(c, cx, cy, 7.6, 7.6, "#fff6e0"); c.strokeStyle = "#3a2a30"; c.lineWidth = 1; c.beginPath(); const tt = st.time * 0.05; c.moveTo(cx, cy); c.lineTo(cx + Math.sin(tt) * 5, cy + Math.cos(tt) * 5); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(tt * 12) * 6.5, cy + Math.cos(tt * 12) * 6.5); c.stroke();
        R(c, 7.0 * 32, 52, 22, 32, "#c9302c"); R(c, 7.0 * 32 + 2, 54, 18, 28, "#fff6e0"); txt(c, "てがみや", 7.0 * 32 + 11, 68, "#7a2f2c", 5.4); R(c, 7.0 * 32 + 5, 58, 12, 1.4, "#c9302c"); txt(c, "ゆうびん", 7.0 * 32 + 11, 61.5, "#9a5a3c", 4.6);
        R(c, 9.6 * 32, 52, 20, 26, "#fffaf0"); R(c, 9.6 * 32, 74, 20, 4, "#d9344a"); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) R(c, 9.6 * 32 + 2 + k * 4.6, 55 + i * 6, 3.4, 4, "rgba(80,60,60,.4)");
      }
      /* dây đèn nhỏ */
      c.strokeStyle = "rgba(90,60,40,.6)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(16, 86); c.quadraticCurveTo(W / 2, 74, W - 16, 86); c.stroke(); const warm = st.flags && st.flags.lamp || e.night;
      for (let i = 1; i < 14; i++) { const u = i / 14, px = 16 + (W - 32) * u, py = 86 - Math.sin(u * Math.PI) * 10.5 * 0.99 - 0.0; c.fillStyle = warm ? `rgba(255,${210 + (i % 3) * 14},130,1)` : "#e9d9a8"; c.beginPath(); c.arc(px, py - 2, 1.8, 0, 7); c.fill(); }
    }
    c.restore();
  }
  function wallWest(e, o, S) {
    const c = e.c, kon = o.tone === "kon", H = o.hgt * 35, L = o.h; c.save();
    if (kon) { R(c, 0, 0, L, 16, "#b9d0e2"); R(c, 0, 14, L, 2, "#8fb0cc"); R(c, 0, 20, L, 3, "#3aa56a"); R(c, 0, 23, L, 3, "#f08a2e"); R(c, 0, 26, L, 3, "#2f7fd0");
      [[1.0, "#ffd44d"], [1.8, "#ff9db8"], [2.6, "#7ac0ee"]].forEach(([u, col], i) => { R(c, u, 56, 0.6, 24, "#fff"); R(c, u + 0.04, 60, 0.52, 18, col); R(c, u + 0.04, 56.5, 0.52, 3, "#3a4a5a"); });
      R(c, 5.2, 58, 1.7, 22, "#fff6e0"); R(c, 5.26, 60, 1.58, 18, "#e8f4ff"); for (let i = 0; i < 3; i++) R(c, 5.4, 63 + i * 5, 1.2, 0.2, "#8a98a4"); }
    else { R(c, 0, 0, L, 17, "#9a6a40"); R(c, 0, 17, L, 2.2, "#d9a870"); R(c, 0, 0, L, 2, "#6e4a2c");
      [[5.2, 66, 0.7, 18, "#ffe3ec"], [6.2, 62, 0.7, 22, "#e3f0ff"]].forEach(([u, y0, ww, hh, col]) => { R(c, u, y0, ww, hh, "#8a5a36"); R(c, u + 0.06, y0 + 2, ww - 0.12, hh - 4, col); ell(c, u + ww / 2, y0 + hh / 2, 0.16, 5, "#ff9db8"); });
      R(c, 7.4, 52, 0.9, 30, "#fff6e0"); c.fillStyle = "#c9302c"; c.fillRect(7.4, 76, 0.9, 6); c.fillStyle = "#8a5a36"; c.fillRect(7.36, 50, 0.98, 2); }
    c.restore();
  }
  /* ---------- Konbini ---------- */
  function fridge(e, o) {
    const c = e.c; fl(e, o, (W, H) => {
      R(c, 0, 0, W, H, "#e3edf4"); R(c, 0, H - 10, W, 10, "#2f7fd0"); txt(c, "ドリンク  つめたい", W / 2, H - 5, "#fff", 6.2);
      const n = Math.round(o.w), dw = W / n;
      for (let i = 0; i < n; i++) {
        const x0 = i * dw + 2; R(c, x0, 3, dw - 4, H - 15, "#a9c3d4"); const g = c.createLinearGradient(0, 4, 0, H - 13); g.addColorStop(0, "#f2fbff"); g.addColorStop(1, "#cde7f3"); c.fillStyle = g; c.fillRect(x0 + 1.2, 4.2, dw - 6.4, H - 17.4);
        const lv = 3, sh = (H - 17) / lv; for (let k = 0; k < lv; k++) { const y = 4.2 + k * sh; R(c, x0 + 1.2, y, dw - 6.4, 1.2, "#8fb0c4"); for (let b = 0; b < (dw - 8) / 5.2; b++) { const col = COLS[Math.floor(hash(i * 9 + b, k + 4) * COLS.length)], bx = x0 + 2.4 + b * 5.2, tall = hash(i + b, k) > 0.5; R(c, bx, y + 1.2, 3.8, tall ? 11 : 8, col); R(c, bx + 0.8, y + 1.2 + (tall ? 11 : 8), 2.2, 1.8, "#fff"); R(c, bx + 0.6, y + 4, 2.6, 2.6, "rgba(255,255,255,.55)"); } }
        R(c, x0 + dw - 7.4, H * 0.3, 1.6, H * 0.32, "#8a98a4"); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.moveTo(x0 + 3, H - 13); c.lineTo(x0 + 9, H - 13); c.lineTo(x0 + 3, 6); c.closePath(); c.fill();
      }
    });
  }
  const onigiri = (c, x, y, k) => { c.fillStyle = "#fffef8"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y); c.lineTo(x + 4.5, y + 8.6); c.closePath(); c.fill(); c.strokeStyle = "rgba(120,110,90,.35)"; c.lineWidth = 0.6; c.stroke(); R(c, x + 2.6, y, 3.8, 3.4, "#24342c"); if (k) ell(c, x + 4.5, y + 5.6, 1.2, 1.2, k === 1 ? "#e0553f" : "#f0a860"); };
  const bento = (c, x, y, k) => { R(c, x, y, 15, 7.4, "#6e4a2c"); R(c, x + 1, y + 1, 13, 5.4, "#f4ebd8"); R(c, x + 1.4, y + 1.4, 5.6, 4.6, "#fffef8"); ell(c, x + 4.2, y + 3.4, 1, 1, "#e0553f"); R(c, x + 7.6, y + 1.4, 2.6, 4.6, "#f6d35a"); R(c, x + 10.6, y + 1.4, 3, 2.2, "#5fae68"); R(c, x + 10.6, y + 3.8, 3, 2.2, k ? "#b9733a" : "#d9654a"); };
  function riceShelf(e, o) {
    const c = e.c; fl(e, o, (W, H) => {
      R(c, 0, 0, W, H * 0.42, "#e5ddcc"); R(c, 0, H * 0.42, W, H * 0.58, "#faf6ec"); R(c, 0, H * 0.42, W, 2, "#bfae8a"); R(c, 0, H - 9, W, 9, "#d9344a"); txt(c, "おにぎり・べんとう", W / 2, H - 4.6, "#fff", 6);
      for (let i = 0; i < Math.floor(W / 11) - 1; i++) onigiri(c, 4 + i * 11, H * 0.42 + 3, i % 3);
      for (let i = 0; i < 3; i++) bento(c, 4 + i * 16, 3, i % 2); for (let i = 0; i < 2; i++) { R(c, W - 30 + i * 15, 5, 13, 9, "#f3d7a8"); R(c, W - 29 + i * 15, 6, 11, 7, "#fff0d0"); } R(c, 3, H * 0.42 - 1, 20, 4, "#fff"); txt(c, "¥138", 13, H * 0.42 + 1, "#d9344a", 4.2);
    });
    topAt(e, o, 0.3, 0.5, c => { bento(c, -8, -6, 0); bento(c, -8, -12, 1); }); topAt(e, o, 0.75, 0.5, c => { ell(c, 0, -3, 7, 3, "#c9a76a"); onigiri(c, -4, -9, 1); });
  }
  const bun = (c, x, y, k) => { if (k === 0) { ell(c, x, y, 5.6, 4.4, "#e3a85c"); c.strokeStyle = "rgba(150,90,30,.5)"; c.lineWidth = 0.6; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(x + i * 2, y - 4); c.lineTo(x + i * 2 + 3, y + 4); c.moveTo(x - 5, y + i * 1.6); c.lineTo(x + 5, y + i * 1.6 + 2); } c.stroke(); } else if (k === 1) { c.strokeStyle = "#d99a4c"; c.lineWidth = 3.6; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 2, 4.4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineCap = "butt"; } else { c.fillStyle = "#e8b46a"; c.beginPath(); c.ellipse(x, y, 8, 2.8, 0, 0, 7); c.fill(); R(c, x - 5, y - 0.5, 10, 0.8, "rgba(150,90,30,.45)"); } };
  function breadShelf(e, o) {
    const c = e.c; fl(e, o, (W, H) => {
      R(c, 0, 0, W, H, "#f1dfb8"); R(c, 0, H - 9, W, 9, "#b9733a"); txt(c, "ベーカリー  パン", W / 2, H - 4.6, "#fff6e0", 6);
      for (let r = 0; r < 2; r++) { const y = 4 + r * 20; R(c, 2, y, W - 4, 1.6, "#a97c4e"); for (let i = 0; i < Math.floor(W / 13); i++) bun(c, 8 + i * 13, y + 6 + (r ? 0 : 0), (i + r) % 3); }
      R(c, W - 22, 36, 18, 4, "#fff"); txt(c, "¥120", W - 13, 38, "#d9344a", 4.2);
    });
    topAt(e, o, 0.5, 0.5, c => { ell(c, 0, -2, 14, 4.6, "#b98a52"); ell(c, 0, -4, 12.6, 3.4, "#d4a770"); c.strokeStyle = "#e3a85c"; c.lineWidth = 3.4; c.lineCap = "round"; [-8, 0, 8].forEach((x, i) => { c.beginPath(); c.moveTo(x - 3, -4); c.lineTo(x + 3, -12 - i); c.stroke(); }); c.lineCap = "butt"; });
  }
  const pack = (c, x, y, col, w, h, k) => { R(c, x, y, w, h, col); R(c, x, y + h - 1.2, w, 1.2, "rgba(0,0,0,.18)"); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); for (let i = 0; i <= w; i += 1.6) c.lineTo(x + i, y + h + (i % 3.2 < 1.6 ? 0 : 1.2)); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); ell(c, x + w / 2, y + h * 0.55, w * 0.26, w * 0.26, "rgba(255,255,255,.8)"); if (k) R(c, x + 1, y + h * 0.2, w - 2, 1.6, "rgba(255,255,255,.55)"); };
  function snackShelf(e, o) {
    const c = e.c; fl(e, o, (W, H) => {
      R(c, 0, 0, W, H, "#f3d4d4"); R(c, 0, 0, W, 5, "#b86a6a");
      for (let r = 0; r < 2; r++) { const y = 6 + r * 14; R(c, 1, y, W - 2, 1.4, "#c98a8a"); for (let i = 0; i < Math.floor(W / 8.4); i++) pack(c, 3 + i * 8.4, y + 1.4, COLS[Math.floor(hash(i + r * 7, 5) * COLS.length)], 6.6, 9 + (i % 3), (i + r) % 2); }
      for (let i = 0; i < Math.floor(W / 24); i++) { R(c, 4 + i * 24, 1, 8, 3, "#fff"); R(c, 4 + i * 24, 1, 2.4, 3, "#d9344a"); }
    });
  }
  const bottle = (c, x, y, col, tall) => { R(c, x + 0.9, y + (tall ? 10 : 7), 2, 2, "#fff"); R(c, x, y, 3.8, tall ? 10 : 7, col); R(c, x + 0.6, y + 2, 2.6, 2.8, "rgba(255,255,255,.7)"); };
  const can = (c, x, y, col) => { R(c, x, y, 4.4, 7.4, col); R(c, x, y + 6.8, 4.4, 0.9, "#cfd6dc"); R(c, x, y, 4.4, 0.9, "#cfd6dc"); R(c, x + 0.8, y + 2.4, 2.8, 2.6, "rgba(255,255,255,.6)"); };
  function drinkShelf(e, o) {
    const c = e.c; fl(e, o, (W, H) => {
      R(c, 0, 0, W, H, "#cfe3f6"); R(c, 0, 0, W, 5, "#5a8cc4");
      for (let r = 0; r < 2; r++) { const y = 6 + r * 14; R(c, 1, y, W - 2, 1.4, "#8aaed4"); for (let i = 0; i < Math.floor(W / 5.6); i++) { const col = COLS[Math.floor(hash(i + r * 11, 6) * COLS.length)]; if ((i + r) % 3) bottle(c, 3 + i * 5.6, y + 1.4, col, r === 0); else can(c, 3 + i * 5.6, y + 1.4, col); } }
    });
  }
  function register(e, o) {
    const c = e.c; fl(e, o, (W, H) => { R(c, 0, 0, W, H, "#ecdcae"); R(c, 0, 0, W, 5, "#b6a272"); R(c, 6, 9, 22, 13, "#2f7fd0"); txt(c, "レジ", 17, 15.5, "#fff", 8); R(c, W - 40, 8, 34, 14, "#fff6e0"); txt(c, "いらっしゃいませ", W - 23, 15, "#7a4f33", 4.4); });
    topAt(e, o, 0.72, 0.5, c => { R(c, -10, -12, 20, 11, "#3a4a5a"); R(c, -8, -10, 16, 5, "#9be58a"); for (let i = 0; i < 3; i++) R(c, -8 + i * 5.6, -3.6, 4.2, 2, "#d9dee4"); R(c, -4, -18, 8, 6, "#2a3340"); });
    topAt(e, o, 0.35, 0.5, c => { ell(c, 0, -3, 7, 3, "#c9a76a"); ell(c, -2, -5, 2.2, 1.1, "#ffd44d"); ell(c, 2, -4, 2.2, 1.1, "#ffd44d"); });
    topAt(e, o, 0.12, 0.5, c => { ell(c, 0, -3, 7.4, 3, "#2e3a46"); ell(c, 0, -6, 7.4, 3.4, "#d9dee4"); ell(c, 0, -7.4, 6.2, 2, "#c98a5a"); const t = e.st.time; if (Math.random() < 0.04) JP.worldFx.emit("steam", e.P(o.x + o.w * 0.12, o.y + o.h * 0.5, o.hgt)[0], e.P(o.x + o.w * 0.12, o.y + o.h * 0.5, o.hgt)[1] - 12, 1, {vx: 0, vy: -14, g: 0, max: 1.3, size: 2.2}); });
    topAt(e, o, 0.9, 0.3, c => { const t = e.st.time, w = Math.sin(t * 4) * 0.5; ell(c, 0, -6, 5.6, 6, "#fffef8"); ell(c, 0, -13, 5, 4.4, "#fffef8"); c.fillStyle = "#fffef8"; c.beginPath(); c.moveTo(-4.6, -16); c.lineTo(-3.4, -20); c.lineTo(-1.4, -17); c.moveTo(4.6, -16); c.lineTo(3.4, -20); c.lineTo(1.4, -17); c.fill(); ell(c, -2, -13.4, 0.8, 0.9, "#2b1b27"); ell(c, 2, -13.4, 0.8, 0.9, "#2b1b27"); ell(c, 0, -5, 2.4, 2.2, "#ffd44d"); c.save(); c.translate(5.6, -11); c.rotate(w - 0.6); ell(c, 0, -3, 1.8, 3.6, "#fffef8"); c.restore(); ell(c, 0, -11.4, 1.1, 0.7, "#ff8aa0"); });
  }
  /* ---------- nhà Mochi ---------- */
  function futon(e, o, st) {
    const c = e.c, tp = JP.worldArt.tp;
    e.box(Object.assign({}, o, {hgt: 0.32}), "#8a5a36", "#7a4f2e", "#6a4326"); tp(e, o, 0.03, 0.03, 0.97, 0.97, "#f2c6dc", 0.46); tp(e, o, 0.03, 0.34, 0.97, 0.97, "#e8a9c9", 0.5); tp(e, o, 0.03, 0.34, 0.97, 0.4, "#fff6e8", 0.52);
    tp(e, o, 0.12, 0.06, 0.88, 0.26, "#fffaf2", 0.58); tp(e, o, 0.16, 0.09, 0.84, 0.13, "#f6e6ee", 0.6);
    for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const p = e.P(o.x + o.w * (0.18 + i * 0.12), o.y + o.h * (0.48 + k * 0.12), 0.52); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); for (let a = 0; a < 5; a++) { const an = a * 1.2566; c.moveTo(p[0], p[1]); c.ellipse(p[0] + Math.cos(an) * 1.8, p[1] + Math.sin(an) * 0.9, 1.4, 0.8, 0, 0, 7); } c.fill(); }
    topAt(e, o, 0.8, 0.14, c => { ell(c, 0, -14, 4.6, 2.4, "#ff9db8"); ell(c, 0, -15, 3.6, 1.6, "#ffc2d4"); });
  }
  function desk(e, o, st) {
    const c = e.c, tp = JP.worldArt.tp, prop = JP.worldFx.prop;
    e.box(o, "#d9b384", "#a97c4e", "#8f6840"); tp(e, o, 0.06, 0.06, 0.94, 0.94, "#e8cba0"); for (let i = 1; i < 5; i++) tp(e, o, 0.06, 0.06 + i * 0.176, 0.94, 0.064 + i * 0.176 + 0.004, "rgba(150,100,50,.2)");
    fl(e, o, (W, H) => { R(c, 6, 4, W - 12, H * 0.5, "#8f6840"); R(c, W / 2 - 3, H * 0.28, 6, 2, "#ffd44d"); });
    topAt(e, o, 0.2, 0.2, c => { ell(c, 0, -2, 4.2, 2, "#2c3a4a"); ell(c, 0, -3.6, 3.2, 1.2, "#111"); c.strokeStyle = "#8a5a36"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(9, -3); c.lineTo(11, -13); c.moveTo(11, -3); c.lineTo(13.5, -12); c.stroke(); R(c, 7.6, -5, 6, 4, "#c9302c"); });
    topAt(e, o, 0.8, 0.28, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#fffaf0" : "#fff0d6"; c.fillRect(-7, -3 - i * 1.6, 14, 1.6); } ell(c, 0, -9.5, 2, 1.4, "#d9344a"); });
    if (!st.letter) { const p = e.P(o.x + o.w * 0.5, o.y + o.h * 0.58, o.hgt), t = e.st.time; c.save(); prop(c, "tegami", p[0], p[1] + 2, t, 1.2); c.strokeStyle = `rgba(255,214,90,${0.5 + 0.4 * Math.sin(t * 4)})`; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1] - 6, 16 + Math.sin(t * 4) * 2, 0, 7); c.stroke(); c.restore(); }
  }
  function counter(e, o) {
    const c = e.c, tp = JP.worldArt.tp, prop = JP.worldFx.prop;
    e.box(o, "#f1dcae", "#c9a76a", "#b09056"); tp(e, o, 0.03, 0.12, 0.97, 0.88, "#f8ecd0");
    fl(e, o, (W, H) => { R(c, 0, 0, W, 5, "#8f6840"); R(c, 0, H - 9, W, 9, "#c9524a"); for (let u = 4; u < W; u += 18) R(c, u, H - 9, 9, 9, "#fff6e8"); R(c, 6, 6, W - 12, H - 18, "#e3c98e"); for (let i = 0; i < 4; i++) { R(c, 12 + i * (W - 24) / 4, 8, (W - 24) / 4 - 6, H - 22, "#d4b574"); ell(c, 12 + i * (W - 24) / 4 + ((W - 24) / 4 - 6) / 2, H * 0.46, 1.5, 1.5, "#8a5a36"); } });
    topAt(e, o, 0.12, 0.5, c => { c.strokeStyle = "#8a6a30"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-6, -2); c.lineTo(0, -14); c.lineTo(6, -2); c.moveTo(-8, -14); c.lineTo(8, -14); c.stroke(); ell(c, -8, -8, 3, 1.4, "#e8c24a"); ell(c, 8, -8, 3, 1.4, "#e8c24a"); });
    topAt(e, o, 0.32, 0.5, c => { ell(c, 0, -2, 5, 2, "#c9a76a"); ell(c, 0, -5, 4.6, 3.6, "#ffd44d"); R(c, -1, -9.4, 2, 3, "#c9a76a"); });
    topAt(e, o, 0.55, 0.5, c => { for (let i = 0; i < 3; i++) { R(c, -6 + i * 0.6, -3 - i * 4, 12, 4, ["#e8c28a", "#d9a870", "#efd2a2"][i]); R(c, -6 + i * 0.6, -1.4 - i * 4, 12, 0.8, "#c9302c"); } });
    topAt(e, o, 0.8, 0.5, c => { c.save(); prop(c, "ocha", 0, 0, e.st.time, 0.8); c.restore(); prop(c, "hon", 12, 2, e.st.time, 0.7); });
  }
  function shelf(e, o, st) {
    const c = e.c; e.faceL(o, () => { c.save(); c.scale(1 / 32, 1); const W = o.w * 32, H = o.hgt * 35; R(c, 0, 0, W, H, "#a97c4e"); R(c, 0, 0, W, 3, "#7a5535"); for (let r = 0; r < 3; r++) { const y0 = 4 + r * 17; R(c, 2, y0 + 15, W - 4, 2, "#7a5535"); for (let u = 4; u < W - 6; u += 5.6) { const hh = 9 + hash(Math.floor(u * 10), r) * 6; R(c, u, y0, 4.6, hh, ["#c24f5f", "#4f7fc2", "#e0b84a", "#5fae7a", "#8a62c2", "#e07a4a", "#3aa0a0"][Math.floor(hash(Math.floor(u * 7), r + 3) * 7)]); R(c, u + 0.6, y0 + hh - 2, 3, 0.8, "rgba(255,255,255,.5)"); } } c.restore(); });
    topAt(e, o, 0.2, 0.5, c => { ell(c, 0, -3, 4, 2, "#8a5a36"); ell(c, 0, -8, 5, 5.4, "#e0553f"); ell(c, 0, -10.6, 3, 2, "#fff6e0"); ell(c, -1.4, -8.4, 0.8, 0.9, "#2b1b27"); ell(c, 1.4, -8.4, 0.8, 0.9, "#2b1b27"); });
    topAt(e, o, 0.55, 0.5, c => { for (let i = 0; i < 3; i++) R(c, -6, -3 - i * 2.8, 12 - i, 2.8, ["#e0b84a", "#4f7fc2", "#c24f5f"][i]); });
    if (st.decor && st.decor.shelf) JP.worldArt.shelfItem(e, o, st.decor.shelf);
    topAt(e, o, 0.85, 0.5, c => { R(c, -4, -6, 8, 6, "#b46a4a"); ell(c, 0, -10, 6, 4.8, "#4faa5a"); ell(c, 2, -13, 2.6, 2.2, "#ff9db8"); });
  }
  function chabudai(e, o) {
    const c = e.c, tp = JP.worldArt.tp, prop = JP.worldFx.prop;
    [[-0.9, 0.2], [o.w + 0.1, 0.8], [0.5, -0.9], [0.3, o.h + 0.2]].forEach(([dx, dy], i) => { const a = e.P(o.x + dx, o.y + dy, 0.04), b = e.P(o.x + dx + 0.85, o.y + dy, 0.04), d = e.P(o.x + dx + 0.85, o.y + dy + 0.85, 0.04), f = e.P(o.x + dx, o.y + dy + 0.85, 0.04); e.poly([a, b, d, f], i % 2 ? "#c9564a" : "#8a62c2", "rgba(40,20,40,.3)"); e.poly([e.P(o.x + dx + 0.1, o.y + dy + 0.1, 0.06), e.P(o.x + dx + 0.75, o.y + dy + 0.1, 0.06), e.P(o.x + dx + 0.75, o.y + dy + 0.75, 0.06), e.P(o.x + dx + 0.1, o.y + dy + 0.75, 0.06)], i % 2 ? "#d9786a" : "#a888d8"); });
    e.box(o, "#e8cba0", "#c09866", "#a98456"); tp(e, o, 0.05, 0.05, 0.95, 0.95, "#f0dbb2");
    topAt(e, o, 0.5, 0.42, c => { ell(c, 0, -2, 6, 2.6, "#4a6a5a"); ell(c, 0, -7, 5.4, 5, "#5f8a74"); R(c, -1.4, -13, 2.8, 2.4, "#4a6a5a"); c.strokeStyle = "#4a6a5a"; c.lineWidth = 1.6; c.beginPath(); c.arc(7, -7, 3, -1.5, 1.5); c.stroke(); if (Math.random() < 0.05) JP.worldFx.emit("steam", e.P(o.x + o.w * 0.5, o.y + o.h * 0.42, o.hgt)[0], e.P(o.x + o.w * 0.5, o.y + o.h * 0.42, o.hgt)[1] - 16, 1, {vx: 0, vy: -14, g: 0, max: 1.4, size: 2.4}); });
    [[0.2, 0.75], [0.78, 0.72]].forEach(([u, v]) => topAt(e, o, u, v, c => { ell(c, 0, -2, 3.2, 1.4, "#fff6e8"); R(c, -2.4, -5, 4.8, 3.2, "#fff6e8"); ell(c, 0, -5, 2.4, 1, "#7ac08a"); }));
    topAt(e, o, 0.28, 0.3, c => { ell(c, 0, -2, 6, 2.4, "#fff"); for (let i = 0; i < 3; i++) ell(c, -3 + i * 3, -4, 1.7, 1.7, ["#ffb7c9", "#fff", "#9be58a"][i]); });
  }
  function andon(e, o, st) {
    const c = e.c, [sx, sy] = e.P(o.x + 0.5, o.y + 0.5, 0), on = st.lamp, t = e.st.time;
    c.fillStyle = "#6a4a2c"; c.fillRect(sx - 8, sy - 4, 16, 4); c.fillStyle = "#8a5a36"; c.fillRect(sx - 9, sy - 6, 18, 3);
    c.fillStyle = on ? "#fff3c0" : "#efe3c4"; c.beginPath(); c.moveTo(sx - 9, sy - 6); c.lineTo(sx - 8, sy - 38); c.lineTo(sx + 8, sy - 38); c.lineTo(sx + 9, sy - 6); c.closePath(); c.fill();
    c.fillStyle = "#6a4a2c"; c.fillRect(sx - 9.6, sy - 40, 19.2, 3); c.fillRect(sx - 1, sy - 38, 2, 32); c.fillRect(sx - 9, sy - 22, 18, 1.6); c.fillStyle = "#8a5a36"; c.beginPath(); c.moveTo(sx - 11, sy - 40); c.lineTo(sx - 6, sy - 45); c.lineTo(sx + 6, sy - 45); c.lineTo(sx + 11, sy - 40); c.fill();
    if (on) { e.glow(sx, sy - 22, 70, "255,214,130", 0.55 * (0.92 + 0.08 * Math.sin(t * 5))); } c.fillStyle = "rgba(255,183,201,.55)"; c.beginPath(); c.arc(sx - 3, sy - 28, 2.2, 0, 7); c.arc(sx + 4, sy - 17, 2.2, 0, 7); c.fill();
  }
  function plant(e, o) {
    const c = e.c, t = e.st.time, [sx, sy] = e.P(o.x + 0.5, o.y + 0.5, 0);
    c.fillStyle = "#c9605a"; c.beginPath(); c.moveTo(sx - 9, sy - 18); c.lineTo(sx + 9, sy - 18); c.lineTo(sx + 6.5, sy); c.lineTo(sx - 6.5, sy); c.fill(); R(c, sx - 10, sy - 21, 20, 4, "#dc7a72"); R(c, sx - 8, sy - 12, 16, 1.4, "#fff6e8");
    [[0, -48, 8, 20, 0], [-10, -40, 7, 17, -0.6], [10, -42, 7, 17, 0.6], [-4, -34, 6, 14, -0.25], [5, -34, 6, 14, 0.3]].forEach(([dx, dy, rx, ry, rot], i) => { c.fillStyle = i % 2 ? "#4faa5a" : "#5fbf74"; c.beginPath(); c.ellipse(sx + dx + Math.sin(t * 1.2 + i) * 0.9, sy + dy, rx, ry, rot, 0, 7); c.fill(); c.strokeStyle = "rgba(20,80,40,.35)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(sx + dx, sy + dy - ry * 0.8); c.lineTo(sx + dx, sy + dy + ry * 0.8); c.stroke(); });
  }
  function keyRack(e, o) {
    const c = e.c; fl(e, o, (W, H) => { R(c, 3, 8, W - 6, H - 12, "#8a5a36"); R(c, 5, 10, W - 10, H - 16, "#a97c4e"); for (let i = 0; i < 3; i++) { ell(c, 9 + i * 7, H - 14, 1.2, 1.2, "#ffd44d"); R(c, 8.4 + i * 7, H - 24, 1.2, 9, "#cfd6dc"); ell(c, 9 + i * 7, H - 25, 2, 2, "#ffd44d"); } txt(c, "かぎ", W / 2, 13, "#fff6e0", 5); });
  }
  const FURN = {"Tủ lạnh": fridge, "Giá cơm": riceShelf, "Giá bánh": breadShelf, "Kệ đồ ăn vặt": snackShelf, "Kệ đồ uống": drinkShelf, "Quầy tính tiền": register, "Giường": futon, "Quầy tiệm": counter, "Kệ sách": shelf, "Bàn viết": desk, "Bàn ăn": chabudai, "Đèn": andon, "Cây cảnh": plant, "Móc chìa khóa": keyRack};
  const BODY = new Set(["Tủ lạnh", "Giá cơm", "Giá bánh", "Kệ đồ ăn vặt", "Kệ đồ uống", "Quầy tính tiền", "Quầy tiệm", "Kệ sách"]);
  /* trả về true nếu đã vẽ; body=true: world.js đã vẽ hộp cơ bản, ta chỉ vẽ mặt đứng */
  function furn(e, o, st) { const f = FURN[o.name]; if (!f) return false; f(e, o, st); return true; }
  const SELF = new Set(["Giường", "Bàn viết", "Quầy tiệm", "Bàn ăn"]);
  function deco(e, o) {
    const c = e.c, [sx, sy] = e.P(o.x + 0.5, o.y + 0.5, 0);
    if (o.emoji === "🛒") { c.strokeStyle = "#8a98a4"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx - 12, sy - 22); c.lineTo(sx - 8, sy - 22); c.lineTo(sx - 4, sy - 8); c.lineTo(sx + 11, sy - 8); c.lineTo(sx + 14, sy - 20); c.lineTo(sx - 7, sy - 20); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sx - 4 + i * 4.6, sy - 20); c.lineTo(sx - 3 + i * 4.6, sy - 8); c.stroke(); } [-2, 9].forEach(x => ell(c, sx + x, sy - 4, 2.2, 2.2, "#4a5560")); R(c, sx - 3, sy - 12, 4, 3, "#ffd44d"); return true; }
    if (o.emoji === "🧺") { ell(c, sx, sy - 6, 11, 5.2, "#c9a76a"); R(c, sx - 11, sy - 10, 22, 6, "#c9a76a"); ell(c, sx, sy - 10, 11, 4.6, "#e3c690"); c.strokeStyle = "rgba(120,80,30,.4)"; c.lineWidth = 0.8; for (let i = -9; i < 10; i += 3) { c.beginPath(); c.moveTo(sx + i, sy - 10); c.lineTo(sx + i, sy - 3); c.stroke(); } ell(c, sx - 2, sy - 12, 5.4, 2.6, "#f4b0c8"); R(c, sx + 2, sy - 16, 7, 5, "#fffaf2"); return true; }
    return false;
  }
  return {bg, slab, floorLight, wallNorth, wallWest, furn, deco, BODY, SELF};
})();
