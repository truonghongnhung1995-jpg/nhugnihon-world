/* Đồ họa Kanji Mountain: Nhật Bản cổ đại, ấm và trang nhã (đỏ son, hồng anh đào, trắng kem, xám đá, xanh núi, xanh mây,
   vàng đèn). Mọi hình vẽ bằng Canvas khi mở khu, không tải ảnh. Địa hình, nhân vật, đồ vật riêng của khu này. */
JP.mountainArt = (() => {
  const A = JP.forestArt, {make, lg, rg, ell, rr, path, seeded, JPF} = A;
  const poly = (g, pts, fill, sw = 0, stroke = "#4a3a48") => { g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (sw) { g.lineWidth = sw; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
  const line = (g, x0, y0, x1, y1, color, w = 1.5) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const RED = "#c8403a", REDD = "#8a272c", CREAM = "#fff4dc", INK = "#3a2f45", GOLD = "#f2c453";

  /* ----- Địa hình: g đã đặt gốc ở mép trái mặt đứng, mặt đứng ở y = 0 ----- */
  const topLine = (g, w, color) => { g.fillStyle = color; rr(g, 1, -2, w - 2, 5, 2.5); g.fill(); };
  const moss = (g, w, r, n = 3) => { for (let i = 0; i < n; i++) { const x = 8 + r() * (w - 16); ell(g, x, 3, 9 + r() * 7, 4, "#7fb069"); ell(g, x + 4, 6, 4, 5, "#6a9a58"); } };
  const blocks = (g, w, y, h, bw, a, b, r) => { for (let x = 0, i = 0; x < w; x += bw, i++) { const wd = Math.min(bw, w - x) - 1.5; g.fillStyle = lg(g, y, y + h, i % 2 ? a : b, "#6d6672"); rr(g, x, y, wd, h, 3); g.fill(); if (r() < .5) line(g, x + wd * .3, y + h * .25, x + wd * .55, y + h * .7, "rgba(60,50,70,.35)", 1.2); } };
  const TERRAIN = {
    step(g, w, r) { blocks(g, w, 0, 15, 30, "#cfc6c4", "#bdb3b6", r); blocks(g, w - 20, 0, 0, 30, "#000", "#000", r); g.save(); g.translate(10, 15); blocks(g, w - 20, 0, 11, 34, "#a89fa6", "#99909a", r); g.restore(); topLine(g, w, "#f1e9df"); moss(g, w, r, 2); },
    terrace(g, w, r) { blocks(g, w, 0, 17, 44, "#d6ccc2", "#c3b9b4", r); blocks(g, w, 17, 14, 62, "#aaa0a4", "#9a9098", r); g.fillStyle = REDD; g.fillRect(4, 31, w - 8, 4); for (let x = 22; x < w - 14; x += 46) { g.strokeStyle = "rgba(90,70,80,.55)"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, 9, 5, 0, 5); g.stroke(); } topLine(g, w, "#fbf3e4"); moss(g, w, r, Math.round(w / 90)); },
    float(g, w, r) { const m = w / 2; ell(g, m, 38, w * .3, 8, "rgba(150,225,255,.35)"); poly(g, [[0, 2], [w, 2], [w - 9, 17], [m + 15, 25], [m + 3, 40], [m - 12, 26], [8, 18]], lg(g, 0, 40, "#c9c4d4", "#6f6886"), 1.6, "#4c4662"); g.strokeStyle = "#a8e4ff"; g.lineWidth = 2; g.beginPath(); g.arc(m, 13, 6, .3, 5.4); g.stroke(); g.beginPath(); g.arc(m + 2, 13, 2.4, 3.6, 8); g.stroke(); line(g, 10, 10, m - 14, 10, "rgba(168,228,255,.7)", 1.4); line(g, m + 16, 10, w - 12, 10, "rgba(168,228,255,.7)", 1.4); topLine(g, w, "#f4f0fb"); },
    ledge(g, w, r) { poly(g, [[0, 1], [w, 1], [w - 4, 12], [w * .72, 22], [w * .46, 17], [w * .2, 25], [3, 13]], lg(g, 0, 26, "#b8a48f", "#6f5c58"), 1.4, "#4f3f40"); line(g, 10, 10, w * .5, 12, "rgba(60,40,40,.35)", 1.5); topLine(g, w, "#dcefc0"); moss(g, w, r, 3); },
    cliff(g, w, r) { poly(g, [[0, 1], [w, 1], [w - 3, 18], [w - 16, 34], [w * .66, 27], [w * .5, 52], [w * .34, 31], [16, 40], [2, 16]], lg(g, 0, 52, "#c3ad9c", "#6a5663", "#54485e"), 1.6, "#43354a"); for (let k = 0; k < 3; k++) line(g, 6 + k * 5, 11 + k * 8, w - 10 - k * 12, 12 + k * 8, "rgba(255,232,210,.3)", 2); for (let i = 0; i < 3; i++) { const x = 18 + r() * (w - 36); path(g, `M${x} 24q-5 12 2 24`, null, 2, "#6a9a58"); } topLine(g, w, "#eaf3d2"); moss(g, w, r, Math.round(w / 52)); },
    bridge(g, w) { const sag = x => Math.sin(x / w * Math.PI) * 5; g.strokeStyle = "#b9894f"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(w / 2, 4, w, -22); g.stroke(); for (let x = 2; x < w - 8; x += 15) { g.fillStyle = lg(g, 0, 14, "#c9945c", "#8a5c36"); rr(g, x, sag(x) - 1, 13, 10, 3); g.fill(); line(g, x + 6, sag(x), x + 6, -22 + Math.sin(x / w * Math.PI) * 13, "rgba(185,137,79,.8)", 1.3); } g.strokeStyle = "#fff0d2"; g.lineWidth = 2; g.beginPath(); g.moveTo(1, -1); g.quadraticCurveTo(w / 2, 9, w - 1, -1); g.stroke(); [0, w - 7].forEach(x => { g.fillStyle = REDD; rr(g, x, -28, 7, 42, 3); g.fill(); ell(g, x + 3.5, -29, 5, 4, GOLD); }); },
    shrine(g, w) { g.fillStyle = lg(g, 0, 15, "#8e5340", "#5a3030"); rr(g, 0, 0, w, 15, 3); g.fill(); for (let x = 20; x < w - 6; x += 26) line(g, x, 2, x, 13, "rgba(30,10,14,.5)", 1.4); g.fillStyle = RED; g.fillRect(2, 15, w - 4, 6); [10, w - 16].forEach(x => { g.fillStyle = RED; rr(g, x, 20, 6, 14, 2); g.fill(); ell(g, x + 3, 35, 4, 3, GOLD); }); topLine(g, w, "#ffd98a"); },
    summit(g, w, r) { blocks(g, w, 0, 16, 40, "#f3ece0", "#e2d9d2", r); g.fillStyle = lg(g, 16, 26, RED, REDD); g.fillRect(0, 16, w, 9); for (let x = 16; x < w - 8; x += 32) ell(g, x, 20.5, 3, 3, GOLD); blocks(g, w - 24, 0, 0, 40, "#000", "#000", r); g.save(); g.translate(12, 25); blocks(g, w - 24, 0, 18, 52, "#bdb2ba", "#aaa0ae", r); g.restore(); topLine(g, w, "#fffdf6"); },
    mover(g, w, r) { blocks(g, w, 0, 15, w / 3, "#c2bfd0", "#aeabc0", r); poly(g, [[8, 15], [w - 8, 15], [w - 22, 25], [22, 25]], "#7d7690", 1.2); [w / 2 - 16, w / 2 + 16].forEach(x => ell(g, x, 7.5, 4, 4, "#a8e4ff")); topLine(g, w, "#eef7ff"); },
    lift(g, w) { g.fillStyle = lg(g, 0, 14, "#c9945c", "#7c5030"); rr(g, 0, 0, w, 13, 4); g.fill(); for (let x = 18; x < w - 6; x += 20) line(g, x, 2, x, 11, "rgba(60,30,16,.5)", 1.5); [7, w - 13].forEach(x => { g.fillStyle = REDD; rr(g, x, -5, 6, 20, 2); g.fill(); }); topLine(g, w, "#ffe6bd"); }
  };
  const KIND = {m1: "mover", m2: "lift"};

  /* chân núi: nền đất, đường đá, cỏ và cánh hoa */
  function ground(g, w, h) {
    g.fillStyle = lg(g, 0, h, "#a9825f", "#6c4c46", "#4d3844"); g.fillRect(0, 0, w, h); const r = seeded(311);
    for (let i = 0; i < 120; i++) ell(g, r() * w, 26 + r() * (h - 30), 3 + r() * 9, 2 + r() * 4, r() < .5 ? "rgba(80,56,56,.55)" : "rgba(190,150,115,.45)");
    g.fillStyle = lg(g, 0, 20, "#9ccf7c", "#5f9a5c"); g.beginPath(); g.moveTo(0, 18); for (let x = 0; x <= w; x += 24) g.quadraticCurveTo(x + 12, 14 + r() * 12, x + 24, 17); g.lineTo(w, 0); g.lineTo(0, 0); g.fill();
    for (let x = 14; x < w; x += 58) { g.fillStyle = lg(g, -2, 12, "#e9e0d6", "#b4a8aa"); rr(g, x + r() * 8, -1, 40 + r() * 12, 11, 5); g.fill(); }
    for (let i = 0; i < 150; i++) ell(g, r() * w, r() * 17, 2.6, 1.6, r() < .5 ? "#ffc9d8" : "#ffe4ec", r() * 3);
    g.fillStyle = "#fbf3e4"; g.fillRect(0, -2, w, 3);
  }

  /* ----- Cảnh nền lặp ngang ----- */
  function layer(kind) {
    const W = 960, H = 380, [c, g] = make(W, H, 1), r = seeded(kind.length * 131 + 9), wrap = f => [-W, 0, W].forEach(o => { g.save(); g.translate(o, 0); f(); g.restore(); });
    if (kind === "far") wrap(() => {
      [[140, 70, 190], [470, 24, 260], [800, 108, 170]].forEach(([x, top, half]) => { poly(g, [[x - half * 1.5, H], [x - half * .5, top + 74], [x - 22, top + 6], [x, top], [x + 26, top + 12], [x + half * .55, top + 90], [x + half * 1.5, H]], lg(g, top, H, "#8e95c4", "#b9c6e4", "#dbe6f3")); poly(g, [[x - 62, top + 52], [x - 22, top + 6], [x, top], [x + 26, top + 12], [x + 70, top + 58], [x + 40, top + 46], [x + 20, top + 66], [x - 2, top + 44], [x - 28, top + 62], [x - 40, top + 42]], "#fbf7ff"); });
    });
    else if (kind === "mid") wrap(() => {
      g.fillStyle = lg(g, 150, H, "#6f93a8", "#a4c2cc"); g.beginPath(); g.moveTo(0, H); g.lineTo(0, 262); [[90, 190], [180, 252], [300, 156], [410, 268], [540, 212], [660, 282], [760, 172], [880, 250], [960, 262]].forEach(([x, y]) => g.quadraticCurveTo(x - 40, y - 12, x, y)); g.lineTo(W, H); g.fill();
      for (let i = 0; i < 40; i++) { const x = r() * W, y = 238 + r() * 90, s = .6 + r() * .8; poly(g, [[x - 11 * s, y + 20 * s], [x, y - 20 * s], [x + 11 * s, y + 20 * s]], r() < .7 ? "#58808c" : "#e8aebd"); }
      /* tháp chùa xa */
      [[306, 150], [766, 168]].forEach(([x, y]) => { for (let k = 0; k < 3; k++) { const wd = 22 - k * 5, yy = y - k * 15; g.fillStyle = "#8a5560"; g.fillRect(x - wd / 3, yy - 8, wd / 1.5, 10); poly(g, [[x - wd, yy - 6], [x, yy - 16], [x + wd, yy - 6], [x + wd - 6, yy - 9], [x - wd + 6, yy - 9]], "#4d4a68"); } line(g, x, y - 46, x, y - 60, "#4d4a68", 2); });
    });
    else wrap(() => { for (let i = 0; i < 26; i++) { const x = i * 40 + r() * 20, y = 250 + r() * 70; [[0, 0, 40], [28, 8, 30], [-28, 10, 28]].forEach(([dx, dy, rad]) => ell(g, x + dx, y + dy, rad, rad * .66, rg(g, x + dx, y + dy - 12, rad * 1.2, "#ffffff", "#d8e2f6"))); } g.fillStyle = "#d8e2f6"; g.fillRect(0, 330, W, 50); });
    return c;
  }
  /* vách đá dựng sau các đoạn leo */
  function wall(w, h, tone) {
    const [c, g] = make(w, h, 1), r = seeded(w + h);
    const pal = tone === "dark" ? ["#8a7c96", "#675b7e"] : ["#b7a2a6", "#857692"];
    g.beginPath(); g.moveTo(20, 0); for (let y = 0; y <= h; y += 36) g.lineTo(4 + r() * 24, y); g.lineTo(w - 12, h); for (let y = h; y >= 0; y -= 36) g.lineTo(w - 4 - r() * 24, y); g.closePath(); g.fillStyle = lg(g, 0, h, pal[0], pal[1]); g.fill(); g.save(); g.clip();
    for (let i = 0; i < w * h / 2600; i++) { const x = r() * w, y = r() * h, s = 9 + r() * 24; poly(g, [[x - s, y], [x - s * .3, y - s * .6], [x + s * .8, y - s * .35], [x + s, y + s * .2], [x, y + s * .45]], r() < .5 ? "rgba(255,230,215,.11)" : "rgba(20,12,36,.18)"); }
    for (let i = 0; i < h / 60; i++) { const x = r() * w, y = r() * h; path(g, `M${x} ${y}q-7 18 3 34`, null, 2.2, "rgba(120,170,105,.75)"); ell(g, x, y, 9, 4, "rgba(130,180,110,.8)"); }
    /* ánh sáng cạnh trái, chân vách tan vào sương */
    const side = g.createLinearGradient(0, 0, w, 0); side.addColorStop(0, "rgba(255,226,205,.28)"); side.addColorStop(.45, "rgba(255,226,205,0)"); side.addColorStop(1, "rgba(40,28,66,.24)"); g.fillStyle = side; g.fillRect(0, 0, w, h);
    g.restore(); g.globalCompositeOperation = "destination-out"; g.fillStyle = lg(g, h * .52, h, "rgba(0,0,0,0)", "rgba(0,0,0,.92)"); g.fillRect(0, h * .52, w, h * .48); g.globalCompositeOperation = "source-over"; return c;
  }

  /* ----- Cây cối và công trình ----- */
  function sakura(h, v) {
    const [c, g] = make(190, h, 1.5), cx = 95, r = seeded(h * 3 + v);
    g.strokeStyle = "#5a3d46"; g.lineCap = "round"; const br = (x, y, ex, ey, wd) => { g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + (v ? 12 : -12), (y + ey) / 2, ex, ey); g.stroke(); };
    br(cx, h, cx - 6, h * .52, 17); br(cx - 5, h * .62, cx - 55, h * .34, 8); br(cx - 6, h * .56, cx + 48, h * .3, 8); br(cx - 6, h * .54, cx + 4, h * .18, 7);
    [[-55, .34, 34], [48, .3, 36], [4, .17, 40], [-26, .24, 30], [30, .17, 26], [66, .42, 22], [-70, .46, 20]].forEach(([dx, y, rad]) => { ell(g, cx + dx, h * y, rad, rad * .72, rg(g, cx + dx - 8, h * y - 10, rad * 1.3, "#ffe3ec", "#e98fae")); for (let i = 0; i < 14; i++) { const x = cx + dx + (r() - .5) * rad * 1.8, yy = h * y + (r() - .5) * rad * 1.2; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k * 1.257) * 2.8, yy + Math.sin(k * 1.257) * 2.8, 2.4, 2.4, r() < .5 ? "#fff0f5" : "#ffc2d4"); ell(g, x, yy, 1.4, 1.4, "#e56d93"); } });
    return c;
  }
  function bamboo(h) { const [c, g] = make(96, h, 1.5), r = seeded(h); [[22, 1], [46, .86], [70, .94]].forEach(([x, k], n) => { const top = h * (1 - k); g.fillStyle = lg(g, top, h, "#a9d18a", "#4f8a5e"); rr(g, x - 4.5, top, 9, h - top, 4); g.fill(); for (let y = top + 24; y < h; y += 34) { g.fillStyle = "#3f704c"; g.fillRect(x - 5.5, y, 11, 2.4); line(g, x - 2.5, y - 30, x - 2.5, y - 6, "rgba(255,255,255,.35)", 1.4); } for (let i = 0; i < 9; i++) { const y = top + r() * h * .4, s = r() < .5 ? -1 : 1; ell(g, x + s * (9 + r() * 7), y, 12, 3, r() < .5 ? "#8cc06f" : "#689f5c", s * .5); } }); return c; }
  function torii(w, h, lit) { const [c, g] = make(w + 24, h + 10, 1.5), m = (w + 24) / 2; if (lit) ell(g, m, h * .6, w * .5, h * .45, rg(g, m, h * .6, w * .55, "rgba(255,230,150,.75)", "rgba(255,230,150,0)")); [m - w * .34, m + w * .34].forEach(x => { g.fillStyle = lg(g, 20, h, "#e0554a", REDD); rr(g, x - 6, 18, 12, h - 18, 4); g.fill(); g.fillStyle = "#4a3a46"; rr(g, x - 9, h - 8, 18, 12, 3); g.fill(); line(g, x - 2, 30, x - 2, h - 16, "rgba(255,210,190,.55)", 2); }); g.fillStyle = REDD; g.fillRect(m - w * .43, 34, w * .86, 9); g.fillStyle = CREAM; rr(g, m - 10, 20, 20, 22, 3); g.fill(); g.fillStyle = INK; g.font = `700 12px ${JPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("神", m, 31); path(g, `M${m - w * .56} 4Q${m} 20 ${m + w * .56} 4L${m + w * .52} 19Q${m} 31 ${m - w * .52} 19Z`, lg(g, 4, 28, "#e8625a", "#a63034"), 2, "#6d1f26"); path(g, `M${m - w * .58} 3Q${m} 18 ${m + w * .58} 3`, null, 4, "#3c2f3e"); return c; }
  function toro(lit) { const [c, g] = make(44, 74, 2); if (lit) ell(g, 22, 26, 22, 22, rg(g, 22, 26, 24, "rgba(255,216,120,.9)", "rgba(255,216,120,0)")); const stone = lg(g, 0, 74, "#d5cfd2", "#7f7888"); g.fillStyle = stone; rr(g, 17, 36, 10, 30, 3); g.fill(); rr(g, 9, 64, 26, 9, 3); g.fill(); rr(g, 11, 34, 22, 6, 2); g.fill(); g.fillStyle = stone; rr(g, 13, 17, 18, 18, 3); g.fill(); g.fillStyle = lit ? "#ffe28a" : "#5d566c"; rr(g, 17, 20, 10, 12, 2); g.fill(); poly(g, [[3, 18], [22, 5], [41, 18], [35, 17], [9, 17]], stone, 1.2, "#5f586c"); ell(g, 22, 4, 4, 4, stone); return c; }
  function stele(w, h, done) { const [c, g] = make(w, h, 2), m = w / 2; if (done) ell(g, m, h * .45, w * .5, h * .5, rg(g, m, h * .45, w * .55, "rgba(170,235,255,.8)", "rgba(170,235,255,0)")); g.fillStyle = lg(g, h - 12, h, "#a29aa6", "#6d6676"); rr(g, w * .12, h - 12, w * .76, 12, 3); g.fill(); path(g, `M${w * .17} ${h - 11}V${h * .3}Q${w * .2} ${h * .06} ${m} ${h * .05}Q${w * .8} ${h * .06} ${w * .83} ${h * .3}V${h - 11}Z`, lg(g, 0, h, "#e7e1da", "#a59ca6"), 2, "#5f5668"); g.fillStyle = done ? "#eefaff" : CREAM; rr(g, w * .25, h * .18, w * .5, h * .6, 8); g.fill(); line(g, w * .22, h * .84, w * .42, h * .82, "#7fb069", 4); ell(g, w * .76, h * .8, 6, 3, "#7fb069"); return c; }
  function board() { const [c, g] = make(70, 74, 2); [12, 54].forEach(x => { g.fillStyle = "#6d4634"; rr(g, x, 30, 5, 44, 2); g.fill(); }); g.fillStyle = lg(g, 8, 52, "#f7ead0", "#d9bf92"); rr(g, 6, 12, 58, 40, 5); g.fill(); g.lineWidth = 2.4; g.strokeStyle = "#7c5236"; g.stroke(); poly(g, [[0, 12], [35, 0], [70, 12], [62, 13], [8, 13]], "#5a4256", 1.2, "#34253a"); return c; }
  function temple(lit) {
    const [c, g] = make(330, 270, 1.5), m = 165;
    if (lit) ell(g, m, 150, 165, 135, rg(g, m, 150, 170, "rgba(255,224,140,.85)", "rgba(255,224,140,0)"));
    g.fillStyle = lg(g, 236, 270, "#d9d0cc", "#968c9a"); rr(g, 36, 240, 258, 28, 4); g.fill(); g.fillStyle = "#fbf4e6"; rr(g, 46, 232, 238, 11, 3); g.fill();
    g.fillStyle = lg(g, 130, 234, lit ? "#fff0cf" : "#cfc4bd", lit ? "#f2d6a6" : "#a89ca0"); g.fillRect(66, 142, 198, 92);
    [70, 112, 206, 248].forEach(x => { g.fillStyle = lg(g, 140, 234, lit ? "#e0554a" : "#92505a", REDD); rr(g, x, 140, 12, 94, 3); g.fill(); });
    g.fillStyle = lit ? rg(g, m, 196, 56, "#ffffff", "#ffc65c") : "#3d2f42"; rr(g, 128, 164, 74, 70, 4); g.fill(); [147, 165, 183].forEach(x => line(g, x, 166, x, 232, lit ? "#c9873a" : "#6a566c", 2)); line(g, 130, 188, 200, 188, lit ? "#c9873a" : "#6a566c", 2);
    const roof = (y, w, h) => { path(g, `M${m - w} ${y + h}Q${m - w * .6} ${y + h * .62} ${m - w * .46} ${y}H${m + w * .46}Q${m + w * .6} ${y + h * .62} ${m + w} ${y + h}Q${m} ${y + h * .7} ${m - w} ${y + h}Z`, lg(g, y, y + h, "#6a6f8e", "#3c3b58"), 2.4, "#2a2840"); for (let k = -4; k <= 4; k++) line(g, m + k * w * .1, y + 3, m + k * w * .19, y + h * .78, "rgba(180,190,225,.35)", 1.6); line(g, m - w * .47, y, m + w * .47, y, GOLD, 5); [-1, 1].forEach(s => ell(g, m + s * w * .98, y + h * .98, 5, 5, GOLD)); };
    roof(102, 158, 46); g.fillStyle = lit ? "#f6dfb4" : "#b4a6a8"; g.fillRect(112, 68, 106, 40); [116, 160, 204].forEach(x => { g.fillStyle = REDD; g.fillRect(x, 68, 9, 40); }); roof(30, 108, 42);
    line(g, m, 30, m, 6, GOLD, 4); ell(g, m, 7, 6, 6, GOLD);
    g.fillStyle = CREAM; rr(g, m - 17, 118, 34, 22, 4); g.fill(); g.fillStyle = INK; g.font = `700 15px ${JPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("山寺", m, 130);
    [92, 238].forEach(x => { line(g, x, 142, x, 154, "#3c2f3e", 1.6); ell(g, x, 168, 11, 15, lit ? rg(g, x, 166, 16, "#fff3b0", "#ff7a4a") : "#8c5a60"); line(g, x - 10, 162, x + 10, 162, "rgba(80,20,20,.5)", 1.2); line(g, x - 10, 174, x + 10, 174, "rgba(80,20,20,.5)", 1.2); });
    return c;
  }
  /* điện thờ bí mật: vách gỗ tối, rèm dây thiêng, cuộn thư treo */
  function hall() {
    const [c, g] = make(360, 230, 1.5);
    path(g, "M6 230V60Q180 -14 354 60V230Z", lg(g, 0, 230, "#2d2036", "#4a2f40"), 6, "#8a272c");
    for (let x = 30; x < 340; x += 46) { g.fillStyle = "rgba(122,70,64,.55)"; g.fillRect(x, 48, 7, 182); }
    g.strokeStyle = "#d9bd7c"; g.lineWidth = 5; g.beginPath(); g.moveTo(24, 62); g.quadraticCurveTo(180, 104, 336, 62); g.stroke(); [78, 130, 180, 232, 284].forEach((x, i) => { const y = 62 + Math.sin((x - 24) / 312 * Math.PI) * 20; [[0, 0], [4, 8], [0, 16]].forEach(([dx, dy]) => { g.fillStyle = "#fff8e8"; rr(g, x - 5 + dx, y + dy, 8, 9, 1.5); g.fill(); }); });
    [[58, "木"], [302, "日"], [180, "文"]].forEach(([x, ch]) => { g.fillStyle = "#e9d7ae"; rr(g, x - 17, 108, 34, 78, 3); g.fill(); g.fillStyle = REDD; g.fillRect(x - 19, 104, 38, 7); g.fillRect(x - 19, 184, 38, 7); g.fillStyle = "rgba(58,47,69,.8)"; g.font = `700 22px ${JPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, x, 147); });
    [106, 254].forEach(x => ell(g, x, 150, 40, 40, rg(g, x, 150, 44, "rgba(255,198,110,.45)", "rgba(255,198,110,0)")));
    return c;
  }
  function table() { const [c, g] = make(76, 52, 2); [10, 58].forEach(x => { g.fillStyle = "#5a3030"; rr(g, x, 22, 8, 30, 2); g.fill(); }); g.fillStyle = lg(g, 14, 28, "#c9705a", "#8a3a34"); rr(g, 2, 16, 72, 13, 4); g.fill(); g.fillStyle = CREAM; rr(g, 18, 6, 40, 12, 3); g.fill(); line(g, 24, 12, 52, 12, INK, 1.4); ell(g, 38, 6, 3, 3, GOLD); return c; }
  function altar(on) { const [c, g] = make(74, 62, 2); if (on) ell(g, 37, 26, 36, 26, rg(g, 37, 26, 40, "rgba(255,230,140,.85)", "rgba(255,230,140,0)")); g.fillStyle = lg(g, 28, 62, "#ddd4d0", "#8a8090"); rr(g, 12, 34, 50, 28, 5); g.fill(); g.fillStyle = "#fbf4e6"; rr(g, 6, 28, 62, 10, 4); g.fill(); [22, 37, 52].forEach(x => { ell(g, x, 24, 7, 4, "#7d7488"); ell(g, x, 18, 6, 6, on ? rg(g, x, 16, 8, "#ffffff", "#ffb84a") : "#b7b0c4"); }); return c; }
  function box(f) { const [c, g] = make(72, 68, 2); if (f === 2) ell(g, 36, 24, 34, 30, rg(g, 36, 24, 38, "rgba(255,236,150,.95)", "rgba(255,236,150,0)")); g.fillStyle = lg(g, 36, 66, "#4b3550", "#2c1f36"); rr(g, 12, 36, 48, 30, 5); g.fill(); g.fillStyle = GOLD; g.fillRect(12, 44, 48, 4); g.fillRect(32, 36, 8, 30); const lift = [0, 10, 20][f]; if (f) { g.fillStyle = "#a8342f"; rr(g, 15, 34, 42, 8, 3); g.fill(); } g.save(); g.translate(36, 36 - lift); g.rotate(-f * .1); g.fillStyle = lg(g, -16, 2, "#d8483c", "#8a272c"); rr(g, -27, -14, 54, 17, 7); g.fill(); g.fillStyle = GOLD; g.fillRect(-4, -14, 8, 17); g.restore(); ell(g, 36, 52, 6, 6, "#fff1b8"); return c; }
  function wheelWater() { const [c, g] = make(96, 70, 1.5); ell(g, 48, 60, 46, 10, "#7cc3d8"); path(g, "M6 60q12-6 24 0t24 0t24 0t14 0", null, 2, "#eaffff"); [[20, 54, 15], [74, 52, 17], [48, 63, 10]].forEach(([x, y, r]) => ell(g, x, y, r, r * .62, rg(g, x, y - 5, r * 1.3, "#d8d1d6", "#7f7688"))); path(g, "M44 10Q56 26 46 36Q38 46 50 58", null, 9, "#9fdcef"); path(g, "M44 10Q56 26 46 36Q38 46 50 58", null, 2.4, "#ffffff"); return c; }

  /* ----- Hình gợi nghĩa cho một số chữ (vẽ, không dùng emoji) ----- */
  function picture(ch) {
    const [c, g] = make(64, 64, 3); g.fillStyle = "#e8f4fb"; rr(g, 2, 2, 60, 60, 14); g.fill();
    if (ch === "山") { poly(g, [[4, 54], [22, 26], [30, 36], [40, 12], [60, 54]], lg(g, 12, 54, "#8d8fbe", "#5f8a7a")); poly(g, [[33, 28], [40, 12], [48, 29], [43, 26], [39, 31]], "#fff"); }
    else if (ch === "川") { [18, 33, 48].forEach((x, i) => { path(g, `M${x} 6Q${x + 12} 22 ${x - 4} 36Q${x - 12} 48 ${x - 2} 60`, null, 9, i === 1 ? "#4fa9d8" : "#7cc7e4"); path(g, `M${x} 10Q${x + 10} 22 ${x - 3} 34`, null, 2, "#fff"); }); }
    else if (ch === "木") { g.fillStyle = "#8a5c40"; rr(g, 28, 32, 9, 26, 3); g.fill(); [[22, 28, 15], [42, 28, 15], [32, 17, 17]].forEach(([x, y, r]) => ell(g, x, y, r, r, rg(g, x, y - 4, r * 1.3, "#bfe6a8", "#4f9a62"))); }
    else if (ch === "水") { path(g, "M32 8Q52 34 50 43Q47 58 32 58Q17 58 14 43Q12 34 32 8Z", lg(g, 8, 58, "#c8f0ff", "#3f98cc"), 2, "#2f739c"); ell(g, 24, 40, 4, 8, "rgba(255,255,255,.8)", .4); }
    else if (ch === "火") { path(g, "M32 6Q36 20 46 26Q56 40 46 52Q40 60 30 58Q14 56 14 40Q14 30 22 24Q22 34 28 36Q22 20 32 6Z", lg(g, 6, 58, "#ffd96a", "#e8503a"), 2, "#a8362a"); path(g, "M31 32Q42 44 34 54Q24 56 24 46Q24 40 31 32Z", "#fff1a8"); }
    else if (ch === "日") { ell(g, 32, 32, 15, 15, rg(g, 32, 30, 18, "#fff7c0", "#f6a52c")); for (let i = 0; i < 8; i++) { const a = i * .785; line(g, 32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20, 32 + Math.cos(a) * 27, 32 + Math.sin(a) * 27, "#f6a52c", 3); } }
    else if (ch === "月") { g.fillStyle = "#3e4a78"; rr(g, 2, 2, 60, 60, 14); g.fill(); ell(g, 33, 32, 20, 20, rg(g, 28, 26, 26, "#fff9d8", "#f2cf62")); ell(g, 43, 25, 17, 17, "#3e4a78"); [[12, 14], [52, 50], [16, 50]].forEach(([x, y]) => ell(g, x, y, 1.8, 1.8, "#fff")); }
    else if (ch === "人") { ell(g, 32, 16, 9, 9, "#f2c4a0"); path(g, "M32 26Q30 40 20 58M32 28Q36 44 46 58", null, 8, "#5f7fb8"); path(g, "M20 38L32 30L44 40", null, 6, "#5f7fb8"); }
    else if (ch === "口") { ell(g, 32, 32, 24, 18, "#f28a9a"); ell(g, 32, 33, 17, 11, "#7a2a44"); ell(g, 32, 39, 10, 5, "#f7a8b8"); g.fillStyle = "#fff"; rr(g, 20, 23, 24, 6, 2); g.fill(); }
    else if (ch === "目") { path(g, "M6 32Q32 4 58 32Q32 60 6 32Z", "#fff", 2.6, INK); ell(g, 32, 32, 12, 12, rg(g, 32, 32, 14, "#8a6a4a", "#3a2a24")); ell(g, 36, 28, 4, 4, "#fff"); }
    else if (ch === "雨") { [[22, 22, 13], [38, 18, 15], [48, 26, 10]].forEach(([x, y, r]) => ell(g, x, y, r, r * .78, "#aab4cc")); [[16, 40], [30, 46], [44, 40], [24, 52], [50, 50]].forEach(([x, y]) => line(g, x, y, x - 3, y + 8, "#4f8fd0", 3)); }
    else { path(g, "M32 58Q30 44 32 34", null, 4, "#4f9a6c"); ell(g, 22, 48, 9, 4, "#8cc6a0", .5); for (let i = 0; i < 5; i++) ell(g, 32 + Math.cos(i * 1.257) * 12, 24 + Math.sin(i * 1.257) * 12, 10, 10, "#ff9fb8"); ell(g, 32, 24, 8, 8, "#ffd96a"); }
    return c;
  }

  /* ----- Nhân vật: cáo Kitsune, hươu Mori, cú Hoshi (khung 0 đứng, 1 ra hiệu, 2 mừng) ----- */
  function npc(kind, f) {
    const [c, g] = make(76, 82, 2), m = 38;
    ell(g, m, 78, 22, 4, "rgba(40,30,60,.22)");
    const eyes = (xs, y) => xs.forEach(x => { if (f === 2) path(g, `M${x - 4} ${y + 1}Q${x} ${y - 5} ${x + 4} ${y + 1}`, null, 2.2, INK); else { ell(g, x, y, 2.9, f ? 4 : 3.4, INK); ell(g, x + 1, y - 1.4, 1.1, 1.2, "#fff"); } ell(g, x + (x < m ? -4 : 4), y + 7, 3.4, 2.2, "rgba(240,120,140,.55)"); });
    if (kind === "kitsune") {
      path(g, `M50 66Q76 70 72 42Q70 ${f === 2 ? 20 : 28} 56 ${f ? 24 : 30}Q66 40 60 50Q54 56 48 56Z`, lg(g, 20, 70, "#ffd9a8", "#e87a38"), 1.8, "#9a4a24"); ell(g, 61, f ? 29 : 34, 6, 7, "#fff8ee", .5);
      ell(g, m, 60, 16, 16, rg(g, m, 56, 20, "#ffb36a", "#dd6c30")); ell(g, m, 64, 9, 11, "#fff8ee");
      [[-1, 22], [1, 54]].forEach(([s, x]) => { poly(g, [[x - 8, 28], [x + s * 3, 5], [x + 9, 27]], "#e87a38", 1.8, "#9a4a24"); poly(g, [[x - 3, 25], [x + s * 2, 13], [x + 5, 25]], "#fff0e0"); });
      path(g, `M${m - 21} 36Q${m - 19} 20 ${m} 20Q${m + 19} 20 ${m + 21} 36Q${m + 14} 50 ${m} 55Q${m - 14} 50 ${m - 21} 36Z`, rg(g, m, 30, 28, "#ffbe76", "#e06f32"), 1.8, "#9a4a24"); path(g, `M${m - 17} 40Q${m - 8} 34 ${m} 44Q${m + 8} 34 ${m + 17} 40Q${m + 9} 52 ${m} 54Q${m - 9} 52 ${m - 17} 40Z`, "#fff8ee");
      eyes([m - 9, m + 9], 35); ell(g, m, 46, 3, 2.4, INK); ell(g, m, 27, 2, 4, RED);
      path(g, `M${m - 13} 54Q${m} 62 ${m + 13} 54L${m + 8} 66Q${m} 72 ${m - 8} 66Z`, RED, 1.6, REDD); ell(g, m, 62, 3.4, 3.4, GOLD);
      [m - 10, m + 10].forEach(x => ell(g, x, 75, 6, 4, "#9a4a24"));
    } else if (kind === "mori") {
      ell(g, m, 60, 17, 15, rg(g, m, 54, 20, "#d9a878", "#9c6844")); [m - 12, m + 12, m - 5, m + 6].forEach((x, i) => { g.fillStyle = "#8a5a3c"; rr(g, x - 3, 66, 6, i > 1 ? 11 : 12, 3); g.fill(); }); [[28, 56], [47, 60], [35, 66]].forEach(([x, y]) => ell(g, x, y, 2.6, 2, "#fff4e2"));
      [-1, 1].forEach(s => { const x = m + s * 11; path(g, `M${x} 23Q${x + s * 4} 10 ${x + s * 14} 7M${x + s * 4} 14Q${x + s * 2} 8 ${x + s * 4} 3M${x + s * 9} 9Q${x + s * 14} 12 ${x + s * 18} 12`, null, 3.4, "#e8d3b0"); ell(g, x + s * 4, 3, 3.4, 3.4, "#9ccf7c"); ell(g, x + s * 18, 12, 3, 3, "#ffc2d4"); ell(g, m + s * 19, 29 - (f && s > 0 ? 3 : 0), 9, 5, "#b98258", s * -.5); ell(g, m + s * 19, 29 - (f && s > 0 ? 3 : 0), 5, 2.4, "#f4c9c0", s * -.5); });
      ell(g, m, 37, 17, 17, rg(g, m, 31, 22, "#e6b888", "#aa764e")); g.lineWidth = 1.8; g.strokeStyle = "#6d482e"; g.stroke(); ell(g, m, 46, 10, 8, "#fbeeda"); eyes([m - 8, m + 8], 35); ell(g, m, 43, 3.4, 2.6, "#4a3026"); if (f === 2) path(g, `M${m - 3} 48Q${m} 52 ${m + 3} 48`, null, 1.6, INK);
      path(g, `M${m - 14} 51Q${m} 60 ${m + 14} 51L${m + 12} 57Q${m} 66 ${m - 12} 57Z`, "#6a9e8e", 1.4, "#3f6a5e");
    } else {
      ell(g, m, 52, 22, 24, rg(g, m, 44, 28, "#b99a8e", "#6f5266")); g.lineWidth = 1.8; g.strokeStyle = "#47334a"; g.stroke(); ell(g, m, 62, 13, 13, "#f2e4cf"); [[33, 58], [43, 58], [38, 65], [33, 70], [43, 70]].forEach(([x, y]) => path(g, `M${x - 3} ${y}Q${x} ${y + 4} ${x + 3} ${y}`, null, 1.3, "#a98a78"));
      [-1, 1].forEach(s => { poly(g, [[m + s * 7, 31], [m + s * 21, 17], [m + s * 19, 37]], "#6f5266", 1.4, "#47334a"); const up = f === 2 ? -16 : f && s > 0 ? -10 : 0; path(g, `M${m + s * 20} 46Q${m + s * 34} ${56 + up} ${m + s * 26} ${68 + up}Q${m + s * 20} 60 ${m + s * 17} 54Z`, "#7d5e72", 1.4, "#47334a"); ell(g, m + s * 9, 40, 10, 10, "#fff4dc"); g.lineWidth = 1.6; g.strokeStyle = GOLD; g.stroke(); });
      eyes([m - 9, m + 9], 40); poly(g, [[m - 4, 47], [m + 4, 47], [m, 55]], "#f2a93c", 1.2, "#9a6420"); line(g, m - 1, 40, m + 1, 40, GOLD, 1.6);
      path(g, `M${m - 16} 27Q${m} 12 ${m + 16} 27Q${m} 23 ${m - 16} 27Z`, "#3f4f7c", 1.4, "#28304e"); ell(g, m, 17, 3.4, 3.4, GOLD); [m - 8, m + 8].forEach(x => ell(g, x, 77, 6, 3.4, "#f2a93c"));
    }
    return c;
  }
  /* cú con dẫn đường */
  function owlet() { return [-9, 0, 7].map(w => { const [c, g] = make(36, 28, 2); [-1, 1].forEach(s => poly(g, [[18 + s * 6, 14], [18 + s * 18, 14 + w], [18 + s * 9, 20]], "#f2c453", 1, "#b98a28")); ell(g, 18, 15, 8, 9, rg(g, 18, 12, 11, "#fff0b8", "#e0a62e")); [15, 21].forEach(x => { ell(g, x, 12, 3, 3, "#fff"); ell(g, x, 12, 1.5, 1.7, INK); }); poly(g, [[16.5, 15], [19.5, 15], [18, 18]], "#d9782c"); return c; }); }

  /* ----- Đồ sưu tập và đồ nhiệm vụ ----- */
  function item(kind, n = 0) {
    const [c, g] = make(40, 40, 3);
    if (kind === "brush") { line(g, 29, 6, 15, 27, "#c9945c", 5); line(g, 29, 6, 31, 4, REDD, 6); path(g, "M16 25Q9 27 8 36Q18 35 19 28Z", INK, 1, "#241c30"); ell(g, 8, 36, 2, 2, INK); }
    else if (kind === "charm") { path(g, "M11 14Q20 10 29 14L30 34Q20 38 10 34Z", lg(g, 10, 38, "#e8625a", "#a02f34"), 1.6, "#6d1f26"); g.fillStyle = CREAM; rr(g, 15, 18, 10, 14, 2); g.fill(); g.fillStyle = INK; g.font = `700 8px ${JPF}`; g.textAlign = "center"; g.fillText("守", 20, 28); path(g, "M20 12Q12 4 17 2Q22 3 20 12Q24 3 28 6", null, 2, GOLD); }
    else if (kind === "lantern") { line(g, 20, 1, 20, 8, INK, 1.6); ell(g, 20, 21, 12, 14, rg(g, 20, 18, 16, "#fff3b8", "#f0703f")); [13, 21, 29].forEach(y => line(g, 10, y, 30, y, "rgba(120,30,20,.5)", 1.2)); g.fillStyle = INK; rr(g, 13, 5, 14, 4, 2); g.fill(); rr(g, 13, 33, 14, 4, 2); g.fill(); line(g, 20, 37, 20, 39, GOLD, 2); }
    else if (kind === "bell") { line(g, 20, 2, 20, 7, INK, 1.6); path(g, "M9 24Q9 7 20 7Q31 7 31 24L34 27H6Z", lg(g, 7, 27, "#fff0b0", "#c9932a"), 1.6, "#8a6420"); ell(g, 20, 29, 3.4, 3.4, "#8a6420"); g.fillStyle = "#e9f3ff"; rr(g, 16, 31, 8, 9, 1); g.fill(); line(g, 14, 13, 15, 20, "#fff", 2); }
    else if (kind === "petal") { g.fillStyle = "#fbf1dc"; rr(g, 5, 5, 30, 30, 5); g.fill(); path(g, "M20 32C8 26 8 11 17 8L20 13L23 8C32 11 32 26 20 32Z", lg(g, 8, 32, "#ffe3ec", "#ee8fb0"), 1.4, "#b85878"); line(g, 20, 14, 20, 28, "#fff", 1.4); }
    else if (kind === "gem") { path(g, "M20 3L33 15L27 34L13 34L7 15Z", lg(g, 3, 34, "#effcff", "#7fb8e8", "#7d74cf"), 1.8, "#4d589c"); path(g, "M7 15H33M20 3L14 15L20 34L26 15Z", null, 1, "rgba(255,255,255,.9)"); }
    else if (kind === "tablet") { path(g, n ? "M7 8L30 5L34 19L25 24L31 35H8Z" : "M10 5L33 9L32 35L13 35L18 24L6 18Z", lg(g, 5, 35, "#ddd5d2", "#8f8596"), 1.8, "#544b60"); g.strokeStyle = "#5e8fa8"; g.lineWidth = 2; g.beginPath(); g.arc(20, 19, 6, n, n + 4.2); g.stroke(); }
    else if (kind === "fan") { path(g, "M20 33L3 15Q20 0 37 15Z", lg(g, 2, 33, "#fff8ea", "#f2dcb4"), 1.6, "#8a6a44"); path(g, "M10 17L18 10L22 13L27 9L33 17Z", "#7f93c4"); [8, 14, 20, 26, 32].forEach(x => line(g, 20, 33, x, x === 20 ? 6 : x === 8 || x === 32 ? 13 : 9, "rgba(138,106,68,.55)", 1)); ell(g, 20, 34, 3, 3, REDD); }
    else if (kind === "daruma") { ell(g, 20, 23, 15, 16, rg(g, 18, 16, 20, "#f0685a", "#a8252c")); ell(g, 20, 19, 10, 8, "#ffe9d2"); [16, 24].forEach(x => ell(g, x, 18, 2.4, 2.8, INK)); path(g, "M15 24Q20 27 25 24", null, 1.6, INK); path(g, "M13 31Q20 36 27 31", null, 2.4, GOLD); }
    else if (kind === "badge") { ell(g, 20, 20, 16, 16, rg(g, 20, 16, 20, "#fff3c0", "#d99a24")); ell(g, 20, 20, 11, 11, "#a8302f"); path(g, "M11 17Q20 20 29 17M14 21H26M16 18V28M24 18V28", null, 2.4, CREAM); }
    else if (kind === "shard") { path(g, "M10 8L29 6L33 22L22 34L7 25Z", lg(g, 6, 34, "#e4ded8", "#948a98"), 1.8, "#544b60"); path(g, "M14 15H27M18 12V27M22 20L28 24", null, 2, "#3f6a8a"); }
    return c;
  }
  const stonePart = () => { const [c, g] = make(40, 40, 3); ell(g, 20, 20, 19, 19, rg(g, 20, 18, 22, "rgba(180,240,255,.9)", "rgba(180,240,255,0)")); g.fillStyle = lg(g, 6, 34, "#f6f0e4", "#c7bcb0"); rr(g, 6, 6, 28, 28, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = "#6f6272"; g.stroke(); return c; };
  function treasures() {
    const D = JP.data.mountain, icons = {}; D.collection.treasure.forEach(([id, , , kind], i) => icons[id] = item(kind, id === "tablet2" ? 1 : 0));
    icons.temple = item("badge"); return {icons, scroll: A.parts.scroll(), crystal: A.parts.crystal()};
  }
  function build() {
    const D = JP.data.mountain;
    const climb = [{arms: [[-14, -52], [20, -8]], feet: [[6, -16], [-6, 0]], eyes: "open"}, {arms: [[-20, -8], [14, -52]], feet: [[6, 0], [-6, -16]], eyes: "open"}];
    const touch = [{arms: [[-10, 18], [34, -6]], tilt: .08, eyes: "wide", mouth: "o"}, {bob: -6, arms: [[-22, -34], [30, -24]], eyes: "happy", mouth: "open"}];
    return Object.assign({pig: A.sheet(2, {base: {mountain: true}, anims: {climb, touch}}), jpf: JPF, TERRAIN, KIND, ground,
      far: layer("far"), mid: layer("mid"), clouds: layer("clouds"), walls: {cliff: wall(300, 620, ""), side: wall(220, 460, ""), peak: wall(420, 330, "dark")},
      sakura: [sakura(210, 0), sakura(170, 1), sakura(240, 0)], bamboo: [bamboo(190), bamboo(250)], torii: [torii(110, 118, false), torii(110, 118, true)], bigTorii: [torii(96, 104, false), torii(96, 104, true)], toro: [toro(false), toro(true)],
      tablet: stele(60, 68, false), memory: [stele(96, 108, false), stele(96, 108, true)], board: board(), temple: [temple(false), temple(true)], hall: hall(), table: table(), altar: [altar(false), altar(true)], chest: [0, 1, 2].map(box), water: wheelWater(),
      pics: Object.fromEntries(D.pictures.map(ch => [ch, picture(ch)])), npc: Object.fromEntries(["kitsune", "mori", "hoshi"].map(k => [k, [0, 1, 2].map(f => npc(k, f))])), owlet: owlet(),
      coin: A.parts.coin(), lever: [A.parts.lever(false), A.parts.lever(true)], part: stonePart(), shard: item("shard"), bell: item("bell")}, treasures());
  }
  return {build, treasures, picture, ground, TERRAIN, KIND};
})();
