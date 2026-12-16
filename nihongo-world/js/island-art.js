/* Đồ họa Katakana Island: Tropical Ocean Adventure. Bộ mỹ thuật riêng của đảo (nền, địa hình, cảnh năm đoạn,
   nhân vật, vật phẩm), không dùng hình bệ của Rừng chữ cái. Vẽ bằng Canvas khi mở khu, không có tệp ảnh.
   Quy ước: mặt đứng được luôn có viền sáng màu kem ở trên; vật trang trí không có viền này và nhạt hơn. */
JP.islandArt = (() => {
  const A = JP.forestArt, {make, lg, rg, ell, rr, path, seeded, parts} = A;
  const INK = "#2c3a52", CREAM = "#fff6dd";
  const poly = (g, pts, fill, sw = 0, stroke = INK) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (sw) { g.lineWidth = sw; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
  const line = (g, x0, y0, x1, y1, color, w = 1.5) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  /* viền sáng đánh dấu mặt đứng được */
  const lip = (g, x, y, w) => { g.fillStyle = CREAM; rr(g, x + 3, y - 1, w - 6, 4.4, 2.2); g.fill(); };

  /* ----- Khối đá ven biển: cạnh gãy tự nhiên, lớp trầm tích ----- */
  function cliff(g, x, y, w, h, seed, tone = ["#f1c98f", "#c98a5c", "#8e5f4c"]) {
    const r = seeded(seed + 7), pts = [[x, y + 6]];
    for (let i = 1; i < 5; i++) pts.push([x - 7 + r() * 10, y + h * i / 5]);
    pts.push([x - 4, y + h], [x + w + 4, y + h]);
    for (let i = 4; i > 0; i--) pts.push([x + w - 3 + r() * 10, y + h * i / 5]);
    pts.push([x + w, y + 6], [x + w - 8, y], [x + 8, y]);
    poly(g, pts, lg(g, y, y + h, tone[0], tone[1], tone[2]));
    g.save(); g.beginPath(); pts.forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](a, b)); g.clip();
    for (let k = 14; k < h; k += 17 + r() * 9) { g.strokeStyle = "rgba(120,70,50,.28)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 8, y + k); for (let q = x; q <= x + w + 8; q += 26) g.lineTo(q, y + k + Math.sin(q / 23 + seed) * 3); g.stroke(); }
    for (let i = 0; i < w / 22; i++) ell(g, x + r() * w, y + 12 + r() * (h - 18), 2 + r() * 3.4, 1.6 + r() * 2, "rgba(255,235,200,.4)");
    g.restore();
  }
  function grassTop(g, x, y, w, seed) { const r = seeded(seed); g.fillStyle = lg(g, y - 2, y + 12, "#8fe0b4", "#2fa889"); g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x, y, x + 10, y); g.lineTo(x + w - 10, y); g.quadraticCurveTo(x + w, y, x + w, y + 8); for (let q = x + w; q > x; q -= 18) g.quadraticCurveTo(q - 9, y + 15 + r() * 6, Math.max(x, q - 18), y + 8); g.fill(); lip(g, x, y, w); }
  function shell(g, cx, cy, r, a, b, edge) { g.beginPath(); g.moveTo(cx, cy + r * .85); for (let i = 0; i <= 6; i++) { const t = Math.PI * (1 + i / 6), x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r * .95; if (!i) g.lineTo(x, y); else { const m = Math.PI * (1 + (i - .5) / 6); g.quadraticCurveTo(cx + Math.cos(m) * r * 1.16, cy + Math.sin(m) * r * 1.1, x, y); } } g.closePath(); g.fillStyle = rg(g, cx, cy - r * .3, r * 1.4, a, b); g.fill(); g.lineWidth = 1.5; g.strokeStyle = edge; g.stroke(); g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.8)"; for (let i = 1; i < 6; i++) { const t = Math.PI * (1 + i / 6); g.beginPath(); g.moveTo(cx, cy + r * .72); g.lineTo(cx + Math.cos(t) * r * .84, cy + Math.sin(t) * r * .8); g.stroke(); } }
  function plank(g, x, y, w, h) { g.fillStyle = lg(g, y, y + h, "#dda168", "#9a6238"); rr(g, x, y, w, h, 3); g.fill(); line(g, x + 5, y + h * .55, x + w - 7, y + h * .6, "rgba(90,50,25,.4)", 1); }

  /* ----- Địa hình đứng được: mỗi loại một hình dạng riêng. Vẽ tại (0,0) = mép trái, mặt trên ----- */
  const TERRAIN = {
    /* bậc gỗ cầu tàu trên cọc */
    pier(g, w) { for (let x = 0; x < w - 1; x += 15) plank(g, x, 0, 14, 13); g.fillStyle = "#7c4a2c"; rr(g, 2, 12, w - 4, 6, 2); g.fill(); lip(g, 0, 0, w); [10, w - 16].forEach(x => ell(g, x, 6, 2.2, 2.2, "#5d3620")); },
    /* thùng hàng nổi */
    crate(g, w) { g.fillStyle = lg(g, 0, 44, "#e3a567", "#9c5f34"); rr(g, 2, 0, w - 4, 42, 5); g.fill(); g.strokeStyle = "#6d3e22"; g.lineWidth = 2.4; rr(g, 6, 6, w - 12, 31, 3); g.stroke(); line(g, 9, 9, w - 9, 34, "#6d3e22", 3.4); line(g, w - 9, 9, 9, 34, "#6d3e22", 3.4); lip(g, 0, 0, w); ell(g, w * .5, 22, 7, 7, "#ffd9a8"); },
    /* thùng rượu nằm ngang buộc dây */
    barrel(g, w) { g.fillStyle = lg(g, 0, 40, "#d98f55", "#8c5230"); g.beginPath(); g.moveTo(8, 0); g.lineTo(w - 8, 0); g.quadraticCurveTo(w + 8, 20, w - 8, 40); g.lineTo(8, 40); g.quadraticCurveTo(-8, 20, 8, 0); g.fill(); for (let x = 20; x < w - 10; x += 15) line(g, x, 3, x, 37, "rgba(90,48,24,.45)", 1.2); [w * .24, w * .76].forEach(x => { g.fillStyle = "#4c7f92"; rr(g, x - 3.4, 0, 7, 40, 3); g.fill(); }); lip(g, 2, 0, w - 4); },
    /* boong tàu đắm nghiêng với lan can gãy */
    wreck(g, w) { poly(g, [[0, 0], [w, 0], [w - 8, 18], [w * .62, 30], [w * .5, 22], [w * .34, 34], [10, 22]], lg(g, 0, 34, "#b9835a", "#6b4430"), 1.6, "#4e2f20"); for (let x = 12; x < w - 8; x += 17) line(g, x, 4, x - 4, 20, "rgba(60,35,20,.55)", 1.2); lip(g, 0, 0, w); ell(g, w * .24, 17, 4.4, 4.4, "#3d5366"); ell(g, w * .72, 14, 4.4, 4.4, "#3d5366"); line(g, w - 14, 20, w - 4, 44, "#6b4430", 4); },
    /* bậc đá cổ chạm khắc */
    step(g, w) { poly(g, [[0, 0], [w, 0], [w - 3, 12], [w - 11, 12], [w - 14, 26], [14, 26], [11, 12], [3, 12]], lg(g, 0, 26, "#f6dfae", "#c99e68"), 1.4, "#8d6a44"); for (let x = 20; x < w - 16; x += 22) { g.strokeStyle = "rgba(130,92,55,.7)"; g.lineWidth = 1.6; g.strokeRect(x, 14, 9, 8); g.strokeRect(x + 3, 17, 3, 2); } lip(g, 0, 0, w); path(g, `M${w - 18} 6q8 8 3 16q8 5 2 14`, null, 2.4, "#3fae86"); ell(g, w - 17, 18, 4, 2.4, "#63c79c"); },
    /* mỏm đá hang */
    ledge(g, w) { poly(g, [[0, 2], [8, 0], [w - 8, 0], [w, 4], [w - 6, 16], [w - 20, 19], [w * .66, 31], [w * .54, 20], [w * .36, 28], [20, 17], [4, 14]], lg(g, 0, 31, "#e9b487", "#9b6a58", "#5f4a52"), 1.4, "#5a3f45"); lip(g, 0, 0, w); [[w * .3, 12], [w * .7, 10]].forEach(([x, y]) => ell(g, x, y, 5, 2.6, "rgba(130,230,220,.75)")); },
    /* rạn san hô lộ ra khi nước rút */
    reef(g, w) { poly(g, [[0, 3], [10, 0], [w - 10, 0], [w, 5], [w - 10, 20], [w * .6, 26], [w * .3, 22], [8, 17]], lg(g, 0, 26, "#8fd9cf", "#3f9aa4"), 1.4, "#2c7481"); lip(g, 0, 0, w); for (let x = 12; x < w - 8; x += 19) { ell(g, x, 15, 5.4, 4, x % 2 ? "#ff9d8d" : "#ffc07a"); ell(g, x + 7, 8, 2.6, 2.2, "#ffd9c9"); } },
    /* bờ đá hải đăng phủ cỏ */
    headledge(g, w) { cliff(g, 4, 4, w - 8, 26, w, ["#e7bd8b", "#b57f5c", "#865a4a"]); grassTop(g, 0, 0, w, w + 3); },
    /* bè gỗ nhìn nghiêng: thân gỗ tròn buộc dây */
    raft(g, w) { for (let i = 0; i < 2; i++) { g.fillStyle = lg(g, i * 11, i * 11 + 12, i ? "#c4824c" : "#e8b277", i ? "#7f4d2c" : "#a8693c"); rr(g, i * 6, i * 11, w - i * 12, 12, 6); g.fill(); } [5, w - 5].forEach(x => { ell(g, x, 6, 4.6, 6, "#f3cf9a"); g.strokeStyle = "#8a562f"; g.lineWidth = 1; g.beginPath(); g.ellipse(x, 6, 2.4, 3.4, 0, 0, 7); g.stroke(); }); [w * .26, w * .72].forEach(x => { g.fillStyle = "#fbe7bb"; rr(g, x, 0, 6, 23, 3); g.fill(); line(g, x + 3, 3, x + 3, 20, "#c9a05f", 1); }); lip(g, 8, 0, w - 16); },
    /* phao gỗ nổi theo mực nước */
    buoy(g, w) { for (let x = 0; x < w - 1; x += 14) plank(g, x, 0, 13, 11); lip(g, 0, 0, w); [12, w * .5, w - 12].forEach((x, i) => { ell(g, x, 19, 11, 10, rg(g, x, 19, 12, i % 2 ? "#fff6ee" : "#ffc4a4", i % 2 ? "#d9d0c4" : "#ee6c50")); }); }
  };
  /* nền đất liền của năm đoạn */
  const GROUND = {
    beach(g, w, h, tile) { g.save(); rr(g, 0, 5, w, h, 18); g.clip(); g.fillStyle = tile.sand; g.fillRect(0, 0, w, h); g.fillStyle = lg(g, 12, h, "rgba(255,236,190,.15)", "rgba(196,126,76,.45)"); g.fillRect(0, 0, w, h); g.restore(); g.fillStyle = lg(g, 0, 15, "#fff1c6", "#f6cf82"); g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(0, 0, 18, 0); for (let x = 18; x < w - 18; x += 60) g.quadraticCurveTo(x + 30, -2.4, Math.min(w - 18, x + 60), 0); g.quadraticCurveTo(w, 0, w, 10); for (let x = w; x > 0; x -= 46) g.quadraticCurveTo(x - 23, 20, Math.max(0, x - 46), 11); g.fill(); lip(g, 0, 0, w); const r = seeded(w); for (let i = 0; i < w / 60; i++) { const x = 20 + r() * (w - 40), y = 30 + r() * 60; if (r() < .5) shell(g, x, y, 5 + r() * 3, "#fff3e6", "#ffb59a", "#c97b62"); else ell(g, x, y, 4, 3, "#d9a468"); } },
    islet(g, w, h) { cliff(g, 2, 8, w - 4, h - 10, 31, ["#ecc08a", "#c1855a", "#7e5749"]); grassTop(g, 0, 0, w, 8); [[w * .2, 40], [w * .72, 62]].forEach(([x, y]) => { ell(g, x, y, 9, 13, "#6b4a45"); ell(g, x, y + 2, 5, 8, "#3f2f36"); }); },
    ruins(g, w, h) { g.fillStyle = lg(g, 0, h, "#e9cf9d", "#c29a68", "#7f6a55"); rr(g, 0, 4, w, h, 3); g.fill(); for (let row = 0, y = 18; y < h; y += 27, row++) for (let x = (row % 2) * -26; x < w; x += 52) { g.fillStyle = (x / 52 + row) % 3 ? "rgba(255,238,200,.28)" : "rgba(120,86,56,.18)"; rr(g, x + 2, y + 2, 48, 23, 4); g.fill(); } for (let x = 30; x < w - 40; x += 210) { path(g, `M${x} 14q10 18 -2 34q12 12 4 30`, null, 3, "#35a07f"); ell(g, x + 6, 34, 6, 3.4, "#63c79c"); ell(g, x - 2, 58, 6, 3.4, "#63c79c"); } g.fillStyle = lg(g, 0, 14, "#fdeec2", "#dcb87c"); g.fillRect(0, 0, w, 13); for (let x = 44; x < w; x += 58) line(g, x, 1, x, 13, "rgba(140,104,66,.55)", 1.4); lip(g, 0, 0, w); },
    cavefloor(g, w, h, tile) { g.fillStyle = tile.wet; rr(g, 0, 4, w, h, 3); g.fill(); g.fillStyle = lg(g, 0, h, "rgba(40,130,140,.05)", "rgba(30,70,90,.6)"); g.fillRect(0, 4, w, h); g.fillStyle = lg(g, 0, 12, "#f4dfb4", "#bfa17a"); g.fillRect(0, 0, w, 11); lip(g, 0, 0, w); const r = seeded(77); for (let i = 0; i < w / 75; i++) { const x = 30 + r() * (w - 60); ell(g, x, 8, 5 + r() * 6, 2.6, "rgba(130,230,225,.65)"); if (r() < .4) shell(g, x + 20, 30 + r() * 40, 6, "#fdeaff", "#ffc2b0", "#b96f66"); } },
    headland(g, w, h) { for (let x = 0, i = 0; x < w; x += 190, i++) cliff(g, x, 10, Math.min(196, w - x), h - 12, 101 + i * 13, i % 2 ? ["#e0b386", "#aa7757", "#6f5148"] : ["#ebc394", "#b98260", "#7a574a"]); grassTop(g, 0, 0, w, 5); }
  };
  const KIND = {n2: "wreck", p3: "pier", p4: "pier", a1: "step", a2: "step", a3: "step", a4: "step", e1: "ledge", u1: "ledge", u2: "ledge", u3: "ledge", h1: "headledge", h2: "headledge", h3: "headledge", b1: "crate", b2: "barrel", w1: "reef", w2: "reef", w3: "reef", fa: "buoy", d1: "raft", d2: "raft", d3: "raft", rs: "raft"};
  const GROUND_KIND = {b0: "beach", i1: "islet", r0: "ruins", c0: "cavefloor", l0: "headland"};

  /* ----- Cảnh vật ----- */
  function palm(h, lean) {
    const [c, g] = make(200, h + 10, 1.5), cx = 100, top = 78;
    g.lineCap = "round"; g.strokeStyle = lg(g, top, h, "#c98f5c", "#8a5c40"); g.lineWidth = 13; g.beginPath(); g.moveTo(cx - lean, h + 4); g.quadraticCurveTo(cx - lean * .1, h * .62, cx + lean, top); g.stroke();
    for (let i = 1; i < 11; i++) { const k = i / 11, x = cx - lean + 2 * lean * k * k, y = h + 4 - (h + 4 - top) * k; line(g, x - 7, y + 2, x + 7, y - 2, "rgba(105,66,44,.6)", 2); }
    [[-1.5, 74, "#1f9d79"], [-.95, 80, "#2fbd8b"], [-.35, 66, "#58d4a0"], [.35, 68, "#3cc592"], [.95, 80, "#2fbd8b"], [1.55, 70, "#1f9d79"], [-2.05, 52, "#58d4a0"], [2.1, 54, "#3cc592"]].forEach(([a, len, col]) => { g.save(); g.translate(cx + lean, top); g.rotate(a * .92); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-17, -len * .35, -11, -len * .8, Math.sin(a) * 9, -len); g.bezierCurveTo(13, -len * .72, 17, -len * .34, 0, 0); g.fillStyle = col; g.fill(); for (let q = 1; q < 6; q++) line(g, 0, -len * q / 6.5, (q % 2 ? 1 : -1) * 10, -len * q / 6.5 - 8, "rgba(255,255,255,.35)", 1.1); path(g, `M0 -3Q2 ${-len * .5} ${Math.sin(a) * 8} ${-len + 5}`, null, 1.4, "rgba(255,250,200,.7)"); g.restore(); });
    [[-10, 4], [9, 6], [0, 13]].forEach(([dx, dy]) => ell(g, cx + lean + dx, top + dy, 8.4, 8.4, rg(g, cx + lean + dx, top + dy, 10, "#e8ad6a", "#8d5a33")));
    return c;
  }
  function sailboat(hull, sail) { const [c, g] = make(90, 96, 1.5); line(g, 44, 8, 44, 74, "#8a5c40", 3); poly(g, [[48, 12], [78, 66], [48, 68]], lg(g, 12, 68, "#ffffff", sail)); poly(g, [[40, 20], [16, 66], [40, 68]], lg(g, 20, 68, "#fff8ec", "#ffd9b0")); poly(g, [[44, 4], [62, 9], [44, 15]], "#ff7f66"); poly(g, [[6, 72], [84, 72], [72, 90], [20, 90]], lg(g, 72, 90, hull, "#7c4b34"), 1.4, "#5d3626"); line(g, 10, 77, 80, 77, "#ffe9b8", 2.4); return c; }
  function umbrella() { const [c, g] = make(76, 80, 2); line(g, 38, 24, 42, 78, "#9a6a45", 3.4); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(38, 8); g.lineTo(6 + i * 10.6, 34); g.quadraticCurveTo(11 + i * 10.6, 27, 16.6 + i * 10.6, 34); g.closePath(); g.fillStyle = i % 2 ? "#fff6e4" : "#ff8a70"; g.fill(); } ell(g, 38, 8, 3, 3, "#ffd45e"); return c; }
  function starfish(a, b) { const [c, g] = make(26, 24, 3), pts = []; for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4.6 : 12; pts.push([13 + Math.cos(t) * r, 13 + Math.sin(t) * r]); } poly(g, pts, rg(g, 13, 13, 13, a, b), 1.4, b); [[13, 13], [13, 7], [8, 16], [18, 16]].forEach(([x, y]) => ell(g, x, y, 1.3, 1.3, "#fff3dd")); return c; }
  function coral(color, tip) { const [c, g] = make(46, 40, 2); g.strokeStyle = color; g.lineCap = "round"; [[23, 40, 23, 9, 6.4], [23, 28, 10, 14, 5], [23, 24, 36, 11, 5], [10, 14, 6, 4, 3.6], [36, 11, 42, 5, 3.6], [23, 17, 17, 6, 3.4]].forEach(([a, b, x, y, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + x) / 2 + 3, (b + y) / 2, x, y); g.stroke(); }); [[23, 9], [6, 4], [42, 5], [17, 6]].forEach(([x, y]) => ell(g, x, y, 2.6, 2.6, tip)); return c; }
  function weed(color) { const [c, g] = make(26, 60, 2); [[8, 52], [14, 60], [19, 42]].forEach(([x, h], i) => { g.strokeStyle = color; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 60); g.bezierCurveTo(x - 8, 60 - h * .33, x + 9, 60 - h * .66, x + (i - 1) * 3, 60 - h); g.stroke(); }); return c; }
  function fish(a, b) { const [c, g] = make(34, 22, 2); poly(g, [[22, 11], [33, 3], [30, 11], [33, 19]], b); ell(g, 14, 11, 12, 8, rg(g, 12, 9, 13, a, b)); line(g, 15, 5, 17, 17, "rgba(255,255,255,.8)", 2.4); ell(g, 7, 9, 2.2, 2.2, "#fff"); ell(g, 6.6, 9, 1.2, 1.2, INK); return c; }
  function flag(color) { const [c, g] = make(40, 70, 2); line(g, 6, 4, 6, 70, "#8a5c40", 3); ell(g, 6, 4, 3, 3, "#ffd45e"); poly(g, [[8, 8], [38, 14], [26, 20], [38, 28], [8, 28]], color); line(g, 12, 18, 24, 19, "#fff", 2.4); return c; }
  function column(h, broken) { const [c, g] = make(50, h, 2); g.fillStyle = lg(g, 0, h, "#f3dcae", "#bd9566"); rr(g, 12, 16, 26, h - 20, 4); g.fill(); rr(g, 6, h - 12, 38, 12, 4); g.fill(); if (broken) poly(g, [[10, 18], [14, 4], [22, 12], [28, 2], [34, 14], [40, 9], [40, 18]], "#e6c791"); else { rr(g, 5, 4, 40, 14, 4); g.fill(); line(g, 8, 11, 42, 11, "rgba(140,104,66,.6)", 1.6); } [19, 25, 31].forEach(x => line(g, x, 22, x, h - 16, "rgba(140,104,66,.4)", 1.4)); path(g, `M14 ${h * .3}q14 10 3 22q14 6 9 22`, null, 2.8, "#35a07f"); ell(g, 24, h * .3 + 14, 6, 3.4, "#63c79c"); ell(g, 18, h * .3 + 30, 6, 3.4, "#63c79c"); return c; }
  function arch() { const [c, g] = make(150, 150, 1.5); g.fillStyle = lg(g, 0, 150, "#eed3a2", "#b48f63"); g.beginPath(); g.moveTo(8, 150); g.lineTo(8, 62); g.bezierCurveTo(14, -8, 136, -8, 142, 62); g.lineTo(142, 150); g.lineTo(112, 150); g.lineTo(112, 70); g.bezierCurveTo(108, 28, 42, 28, 38, 70); g.lineTo(38, 150); g.closePath(); g.fill(); [[12, 100], [116, 112], [12, 66], [116, 72]].forEach(([x, y]) => line(g, x, y, x + 22, y, "rgba(130,96,60,.5)", 2)); g.fillStyle = "#7a5f48"; g.font = `700 17px ${A.JPF}`; g.textAlign = "center"; g.fillText("イ", 75, 26); path(g, "M30 30q-14 20 -2 44M118 36q14 24 -2 52", null, 3, "#35a07f"); [[24, 52], [124, 66]].forEach(([x, y]) => ell(g, x, y, 7, 4, "#63c79c")); return c; }
  function clam(open) { const [c, g] = make(52, 42, 2); shell(g, 26, 24, 22, "#ffe9ee", "#f09aa8", "#a8566a"); if (open) { g.fillStyle = "#6a2f45"; ell(g, 26, 31, 19, 6, "#6a2f45"); ell(g, 26, 29, 6.4, 6.4, rg(g, 26, 29, 8, "#ffffff", "#bfe6f2")); } shell(g, 26, 40, 14, "#fbd3da", "#d97d92", "#a8566a"); return c; }

  /* ----- Hang thủy triều: ba lớp vách (xa tối, giữa, miệng hang), giếng trời, pha lê, san hô, rong, ngọc ----- */
  function cave() {
    const [c, g] = make(840, 760, 1); g.translate(80, 340);
    const shape = () => { g.beginPath(); g.moveTo(-20, 400); g.bezierCurveTo(-40, 60, 70, -150, 210, -150); g.bezierCurveTo(350, -190, 480, -120, 550, -118); g.bezierCurveTo(690, -100, 740, 70, 710, 400); g.closePath(); };
    const pr = A.seeded ? A.seeded(77) : (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    g.save(); shape(); g.clip();
    g.fillStyle = lg(g, -170, 400, "#071c2c", "#103c50", "#2b7a7e"); g.fillRect(-40, -200, 780, 600);
    /* lớp xa: vách mờ và hai ngách tối hun hút */
    const ridge = (base, amp, step, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(-40, 400); for (let x = -40; x <= 740; x += step) g.lineTo(x, base - pr() * amp); g.lineTo(740, 400); g.fill(); };
    ridge(210, 190, 46, "rgba(28,78,96,.75)");
    /* hai ngách hang: miệng đá gồ ghề, trong tối dần, đáy hắt ánh xanh */
    const mouth = (x, y, rx, ry, k, color) => { const pts = []; for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2, s = 1 + (pr() - .5) * .42; pts.push([x + Math.cos(a) * rx * k * s, y + Math.sin(a) * ry * k * s * (Math.sin(a) > 0 ? .8 : 1)]); } poly(g, pts, color); };
    [[176, 210, 50, 78], [570, 176, 40, 66]].forEach(([x, y, rx, ry]) => { mouth(x, y, rx, ry, 1.34, "rgba(58,112,122,.85)"); mouth(x + 2, y + 3, rx, ry, 1.08, "#0d3346"); mouth(x + 6, y + 8, rx, ry, .74, "#061a28"); mouth(x + 10, y + 14, rx, ry, .4, "#020c14"); ell(g, x + 6, y + ry * .55, rx * .8, ry * .22, rg(g, x + 6, y + ry * .55, rx, "rgba(100,230,215,.5)", "rgba(100,230,215,0)")); });
    /* gờ đá ngang tầm mắt và cột đá phình hai đầu, chia không gian thành nhiều khoang */
    const ledge = (x, y, w, h) => { poly(g, [[x - w, y], [x - w * .6, y - 7], [x - w * .1, y - 3], [x + w * .5, y - 9], [x + w, y - 1], [x + w * .66, y + h * .6], [x + w * .2, y + h], [x - w * .3, y + h * .55], [x - w * .74, y + h * .75]], lg(g, y - 8, y + h, "#8d7f86", "#233c4c"), 1.2, "rgba(6,20,30,.6)"); line(g, x - w * .86, y - 2, x + w * .86, y - 5, "rgba(205,240,228,.5)", 2.2); for (let k = 0; k < 4; k++) { const dx = x - w * .6 + k * w * .4; line(g, dx, y + h * .5, dx + 1, y + h * .5 + 12 + pr() * 20, "rgba(86,178,142,.8)", 2.4); } };
    ledge(86, 112, 66, 30); ledge(316, 214, 54, 24); ledge(452, 62, 70, 28); ledge(642, 96, 58, 30); ledge(250, 52, 40, 20);
    [[352, 16], [505, 20], [30, 15], [660, 17]].forEach(([x, w]) => { g.fillStyle = lg(g, -170, 400, "#2b4654", "#6b5d68", "#2e4a56"); g.beginPath(); g.moveTo(x - w * 2.1, -175); g.bezierCurveTo(x - w * .5, -40, x - w * .45, 60, x - w * .7, 120); g.bezierCurveTo(x - w * .25, 190, x - w * .6, 300, x - w * 2.3, 402); g.lineTo(x + w * 2.3, 402); g.bezierCurveTo(x + w * .7, 300, x + w * .3, 180, x + w * .75, 112); g.bezierCurveTo(x + w * .4, 40, x + w * .6, -60, x + w * 2, -175); g.closePath(); g.globalAlpha = x === 352 || x === 505 ? .55 : .9; g.fill(); line(g, x - w * .4, -90, x - w * .5, 80, "rgba(255,222,196,.3)", 2.4); g.globalAlpha = 1; });
    ridge(318, 130, 34, "rgba(42,98,108,.9)");
    /* lớp giữa: khối đá phân tầng, mặt đón sáng ấm */
    const rock = (x, y, w, h, lit) => { poly(g, [[x - w, y], [x - w * .72, y - h * .62], [x - w * .24, y - h], [x + w * .38, y - h * .84], [x + w * .86, y - h * .4], [x + w, y]], lg(g, y - h, y, lit ? "#c9937a" : "#6f7f86", lit ? "#5d4f5c" : "#2a4652"), 1.4, "rgba(8,26,36,.55)"); for (let k = 1; k < 4; k++) line(g, x - w * (.8 - k * .1), y - h * (k / 4.4), x + w * (.82 - k * .12), y - h * (k / 4.4) + 4, "rgba(20,30,44,.35)", 2); line(g, x - w * .22, y - h + 2, x + w * .34, y - h * .84 + 2, "rgba(255,226,190,.55)", 2.4); };
    rock(40, 404, 74, 150, true); rock(268, 404, 62, 78, false); rock(470, 404, 88, 112, true); rock(668, 404, 80, 190, false);
    /* thạch nhũ treo và măng đá ở lớp giữa */
    for (let i = 0; i < 17; i++) { const x = 20 + i * 41 + pr() * 18, top = -150 + Math.abs(x - 350) * .16 - 20, h = 30 + pr() * 74, w = 7 + pr() * 11; poly(g, [[x - w, top], [x + w, top], [x + w * .2, top + h * .7], [x, top + h]], lg(g, top, top + h, "#35505e", "#8c6c6c"), 1, "rgba(8,26,36,.45)"); line(g, x - w * .35, top + 8, x - 1, top + h * .7, "rgba(255,225,195,.35)", 1.4); }
    /* giếng trời: chùm sáng rọi xuống mặt nước */
    const shaft = (x, w0, w1, a) => { const k = g.createLinearGradient(0, -170, 0, 390); k.addColorStop(0, `rgba(214,255,240,${a})`); k.addColorStop(1, "rgba(150,255,235,0)"); g.fillStyle = k; g.beginPath(); g.moveTo(x - w0, -170); g.lineTo(x + w0, -170); g.lineTo(x + w1 + 40, 390); g.lineTo(x - w1 + 40, 390); g.fill(); };
    shaft(352, 26, 104, .36); shaft(392, 9, 40, .3); shaft(300, 5, 22, .2);
    ell(g, 352, -150, 46, 20, rg(g, 352, -150, 50, "#effff8", "rgba(190,250,230,0)"));
    /* góc tối hai bên và đỉnh hang */
    [[-30, -20, 230], [720, -10, 250], [150, -190, 170], [560, -170, 190]].forEach(([x, y, r]) => { g.fillStyle = rg(g, x, y, r, "rgba(2,12,22,.82)", "rgba(2,12,22,0)"); g.fillRect(x - r, y - r, r * 2, r * 2); });
    /* pha lê phát sáng */
    const crystals = (x, y, col, s = 1, flip = 1) => { ell(g, x, y - 10 * s * flip, 40 * s, 32 * s, rg(g, x, y - 10 * s * flip, 42 * s, col.replace("1)", ".55)"), col.replace("1)", "0)"))); [[0, 30, 0, 7], [12, 20, .38, 5], [-12, 18, -.42, 5], [20, 11, .75, 3.6], [-21, 10, -.8, 3.6]].forEach(([dx, h, lean, w]) => { const bx = x + dx * s * .7, ex = bx + lean * h * s, ey = y - h * s * flip; poly(g, [[bx - w * s, y], [ex - w * s * .5, ey + 6 * s * flip], [ex, ey], [ex + w * s * .5, ey + 6 * s * flip], [bx + w * s, y]], col, 1, "rgba(255,255,255,.85)"); line(g, bx, y - 2 * flip, ex, ey + 3 * flip, "rgba(255,255,255,.65)", 1.2); }); };
    crystals(64, 258, "rgba(112,240,226,1)", 1.15); crystals(486, 296, "rgba(176,150,255,1)", .95); crystals(642, 218, "rgba(120,206,255,1)", 1.2); crystals(212, 20, "rgba(255,196,150,1)", .7); crystals(430, -112, "rgba(140,230,255,1)", .85, -1); crystals(118, -78, "rgba(130,250,215,1)", .7, -1); crystals(588, -58, "rgba(255,214,130,1)", .6, -1);
    /* san hô nhánh và san hô quạt */
    const branch = (x, y, len, ang, w, col) => { if (len < 6) { ell(g, x, y, w * .9, w * .9, "#ffe3d6"); return; } const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len; line(g, x, y, ex, ey, col, w); branch(ex, ey, len * .68, ang - .55, w * .72, col); branch(ex, ey, len * .62, ang + .5, w * .72, col); };
    branch(112, 400, 30, -1.7, 7, "#ff7e7a"); branch(96, 400, 20, -2.15, 5, "#ffa08c"); branch(412, 398, 24, -1.45, 6, "#ff9ac0"); branch(640, 400, 34, -1.65, 7.5, "#ffb060"); branch(262, 328, 16, -1.6, 4, "#c99bff");
    const fan = (x, y, r, col) => { for (let i = 0; i <= 8; i++) { const a = -2.5 + i * .23; line(g, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 2); } for (let k = 1; k < 4; k++) { g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * k / 3.4, -2.5, -.66); g.stroke(); } };
    fan(34, 256, 30, "rgba(255,132,150,.9)"); fan(690, 214, 28, "rgba(255,176,110,.9)"); fan(522, 292, 22, "rgba(130,235,205,.85)");
    /* rong biển bám vách */
    [[12, 400, 120], [30, 400, 84], [232, 400, 66], [548, 400, 96], [566, 400, 60], [694, 400, 130]].forEach(([x, y, h], i) => { g.strokeStyle = i % 2 ? "#2f9d7c" : "#46bd8e"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 16, y - h * .35, x + 18, y - h * .65, x - 4, y - h); g.stroke(); for (let k = 1; k < 5; k++) ell(g, x + (k % 2 ? 8 : -8), y - h * k / 5, 7, 3.2, "rgba(120,225,170,.85)"); });
    /* pha lê và san hô trên các gờ giữa hang */
    crystals(70, 108, "rgba(255,204,140,1)", .55); crystals(470, 56, "rgba(120,238,226,1)", .72); crystals(628, 90, "rgba(190,160,255,1)", .5); crystals(308, 208, "rgba(130,214,255,1)", .5);
    [[110, 108, "#ff8f9c"], [432, 60, "#ffa77a"], [668, 92, "#7fe0c4"], [236, 50, "#ffc27a"]].forEach(([x, y, col]) => { for (let i = 0; i < 6; i++) { const a = -2.5 + i * .34; line(g, x, y, x + Math.cos(a) * 19, y + Math.sin(a) * 19, col, 2.4); ell(g, x + Math.cos(a) * 19, y + Math.sin(a) * 19, 2.2, 2.2, "#fff0e8"); } });
    [[92, 106], [446, 56]].forEach(([x, y]) => { shell(g, x + 4, y - 4, 9, "#fff0ea", "#ff9a84", "#5d4150"); ell(g, x + 20, y - 3, 5, 5, rg(g, x + 18, y - 5, 7, "#ffffff", "#b6e2ee")); });

    /* vỏ trai ôm ngọc trên các gờ đá */
    [[58, 330], [282, 322], [452, 292], [668, 214]].forEach(([x, y], i) => { shell(g, x, y, 11, "#fff0ea", i % 2 ? "#ff9a84" : "#62cfc4", "#5d4150"); ell(g, x + 16, y + 6, 15, 12, rg(g, x + 16, y + 6, 16, "rgba(220,250,255,.75)", "rgba(220,250,255,0)")); ell(g, x + 16, y + 7, 5.4, 5.4, rg(g, x + 14, y + 5, 7, "#ffffff", "#b6e2ee")); });
    g.restore();
    /* viền trong tối rồi tới miệng hang đá sa thạch hai lớp */
    g.save(); shape(); g.clip(); g.strokeStyle = "rgba(2,14,24,.55)"; g.lineWidth = 92; shape(); g.stroke(); g.strokeStyle = "rgba(2,14,24,.35)"; g.lineWidth = 150; shape(); g.stroke(); g.restore();
    const edge = [[-20, 400], [-28, 250], [-6, 110], [48, -20], [132, -112], [210, -150], [330, -168], [450, -134], [550, -118], [640, -60], [700, 60], [716, 220], [710, 400]];
    [[0, 1, "#8d6258", "#3f3342"], [1, 0, "#e2aa7a", "#6d4a52"]].forEach(([layer, off, a, b]) => { for (let i = 0; i < edge.length - 1; i++) { const [x0, y0] = edge[i], [x1, y1] = edge[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (layer ? 36 : 30)); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * k / n + (350 - x0) * (off * .06), y = y0 + (y1 - y0) * k / n + off * 20, r = (layer ? 26 : 21) + ((i * 5 + k * 7) % 4) * 5; poly(g, [[x - r, y + 4], [x - r * .5, y - r * .8], [x + r * .45, y - r * .72], [x + r, y - 2], [x + r * .55, y + r * .74], [x - r * .45, y + r * .7]], rg(g, x - r * .2, y - r * .35, r * 1.35, (i + k) % 2 ? a : b === "#3f3342" ? "#7d5a56" : "#cf9672", b), 1.2, "rgba(30,20,34,.55)"); } } });
    /* rêu và dây leo rủ ở miệng hang */
    [[40, -6, 70], [150, -112, 50], [468, -124, 64], [612, -76, 82], [690, 60, 56]].forEach(([x, y, h], i) => { g.strokeStyle = "#3da878"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (i % 2 ? 14 : -14), y + h * .5, x + 3, y + h); g.stroke(); for (let k = 1; k < 4; k++) ell(g, x + (k % 2 ? 5 : -5), y + h * k / 4, 6, 3, "#7fd9a0"); });
    return c;
  }
  /* ----- Hải đăng trên mỏm đá ----- */
  function lighthouse(lit) {
    const [c, g] = make(230, 360, 1.5), m = 115;
    cliff(g, 36, 304, 158, 56, 211, ["#e3b78a", "#ad7a5a", "#74534a"]); grassTop(g, 32, 302, 166, 12);
    g.fillStyle = lg(g, 96, 306, "#fffdf7", "#f2e3d2"); g.beginPath(); g.moveTo(m - 38, 306); g.lineTo(m - 24, 100); g.lineTo(m + 24, 100); g.lineTo(m + 38, 306); g.fill();
    const half = y => 24 + (y - 100) * .068;
    [[128, 160], [196, 228], [264, 288]].forEach(([a, b]) => poly(g, [[m - half(a), a], [m + half(a), a], [m + half(b), b], [m - half(b), b]], lg(g, a, b, "#ff8f74", "#e4604c")));
    poly(g, [[m - half(100), 100], [m + half(100), 100], [m + half(306), 306], [m - half(306), 306]], null, 2, "#9c6a62");
    path(g, `M${m - 14} 306V278Q${m} 258 ${m + 14} 278V306Z`, lit ? "#ffe9a0" : "#4f8fa4", 2, "#7c4b45"); [114, 178, 246].forEach(y => { ell(g, m, y, 7.4, 9, lit ? "#ffe9a0" : "#8fd0e0"); g.lineWidth = 2; g.strokeStyle = "#7c4b45"; g.stroke(); });
    g.fillStyle = "#2e7f8f"; rr(g, m - 36, 90, 72, 12, 4); g.fill(); for (let x = m - 33; x <= m + 33; x += 11) line(g, x, 78, x, 90, "#2e7f8f", 2); line(g, m - 35, 78, m + 35, 78, "#2e7f8f", 2.4);
    g.fillStyle = lit ? rg(g, m, 66, 38, "#ffffff", "#ffc93c") : lg(g, 46, 90, "#d6f2f6", "#8cc6d2"); rr(g, m - 23, 46, 46, 44, 7); g.fill(); [m - 8, m + 8].forEach(x => line(g, x, 48, x, 88, "#2e7f8f", 2));
    path(g, `M${m - 33} 48Q${m} 4 ${m + 33} 48Z`, lg(g, 8, 50, "#ff9d80", "#d8533f"), 2, "#8d3c31"); line(g, m, 4, m, 18, "#8d3c31", 3); ell(g, m, 5, 5, 5, "#ffd45e"); poly(g, [[m + 2, 6], [m + 30, 12], [m + 2, 19]], "#ffd45e");
    return c;
  }

  /* ----- Cơ quan, cổng, bích họa, biển ----- */
  function machine(on) { const [c, g] = make(90, 104, 2); g.fillStyle = lg(g, 42, 104, "#f3dcae", "#b08a5e"); rr(g, 20, 52, 50, 46, 8); g.fill(); rr(g, 8, 92, 74, 12, 5); g.fill(); g.fillStyle = lg(g, 38, 58, "#fdeec6", "#d1ad77"); rr(g, 8, 42, 74, 15, 7); g.fill(); if (on) ell(g, 45, 23, 25, 25, rg(g, 45, 23, 27, "rgba(255,232,140,.95)", "rgba(255,232,140,0)")); shell(g, 45, 26, 19, "#fffdf6", on ? "#ffc93c" : "#9fdde2", "#2e7f8f"); [30, 45, 60].forEach(x => { ell(g, x, 75, 5.4, 6.4, on ? "#ffd45e" : "#5fb8c4"); g.lineWidth = 1.4; g.strokeStyle = "#8d6a44"; g.stroke(); }); return c; }
  function gate() { const [c, g] = make(56, 320, 1.5); g.fillStyle = lg(g, 0, 320, "#f0d6a4", "#a98560"); rr(g, 8, 10, 40, 310, 5); g.fill(); for (let y = 44, i = 0; y < 320; y += 36, i++) { line(g, 9, y, 47, y, "rgba(124,90,55,.6)", 1.6); line(g, i % 2 ? 22 : 34, y, i % 2 ? 22 : 34, y + 36, "rgba(124,90,55,.4)", 1.4); } g.fillStyle = "#fdeec6"; rr(g, 2, 0, 52, 18, 6); g.fill(); [[28, 226], [28, 150]].forEach(([x, y]) => shell(g, x, y, 14, "#e8fffb", "#5fb8c4", "#2e7f8f")); path(g, "M12 20q16 22 2 46q18 14 8 42", null, 3.2, "#35a07f"); [[24, 44], [18, 82]].forEach(([x, y]) => ell(g, x, y, 7, 4, "#63c79c")); return c; }
  function mural() { const [c, g] = make(124, 100, 2); g.fillStyle = lg(g, 0, 100, "#fbe8bd", "#d3ac76"); rr(g, 6, 6, 112, 82, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = "#8d6a44"; g.stroke(); g.fillStyle = "#b28c60"; rr(g, 2, 84, 120, 14, 5); g.fill(); g.fillStyle = "#33505c"; g.font = `700 21px ${A.JPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("カタカナ", 62, 34); path(g, "M24 64q9-10 19 0t19 0t19 0t19 0", null, 3, "#2f9db2"); shell(g, 22, 20, 8, "#fff", "#ff9d80", "#a8563f"); shell(g, 102, 20, 8, "#fff", "#ff9d80", "#a8563f"); return c; }
  function board() { const [c, g] = make(76, 78, 2); line(g, 38, 44, 38, 76, "#8a5c40", 8); g.fillStyle = lg(g, 4, 52, "#fff3d4", "#e9c688"); rr(g, 4, 6, 68, 44, 8); g.fill(); g.lineWidth = 3; g.strokeStyle = "#9a6238"; g.stroke(); path(g, "M10 12q8-7 16 0M50 44q8 7 16 0", null, 2.2, "#2f9db2"); [[12, 44], [64, 12]].forEach(([x, y]) => ell(g, x, y, 2.4, 2.4, "#9a6238")); return c; }
  /* Bảng vỏ sò mang chữ: nền sáng để chữ rõ; mọi đáp án cùng một màu */
  function tile() { const [c, g] = make(68, 70, 3); ell(g, 34, 64, 24, 5, "rgba(30,70,90,.24)"); shell(g, 34, 34, 29, "#ffffff", "#ffe4c8", "#d9775c"); ell(g, 34, 29, 18.5, 16.5, "#fffdf7"); g.fillStyle = "#2f9db2"; rr(g, 21, 55, 26, 7.4, 3.6); g.fill(); return c; }
  function chest(f) { const [c, g] = make(84, 80, 2); if (f === 2) ell(g, 42, 28, 40, 34, rg(g, 50, 40, 42, "rgba(255,236,140,.95)", "rgba(255,236,140,0)")); g.fillStyle = lg(g, 40, 78, "#3fa6b4", "#1f6577"); rr(g, 12, 42, 60, 36, 6); g.fill(); [18, 57].forEach(x => { g.fillStyle = "#ffcf5a"; rr(g, x, 42, 8, 36, 2); g.fill(); }); const lift = [0, 12, 23][f]; if (f) { g.fillStyle = "#123c48"; rr(g, 16, 40, 52, 9, 3); g.fill(); ell(g, 34, 42, 9, 5, "#ffd45e"); ell(g, 50, 42, 8, 4.4, "#ffe9a0"); } g.save(); g.translate(42, 42 - lift); g.rotate(-f * .09); path(g, "M-32 2Q-32 -24 0 -24Q32 -24 32 2Z", lg(g, -24, 2, "#5cc0cb", "#2a8394"), 2.2, "#17505e"); g.fillStyle = "#ffcf5a"; rr(g, -33, -3, 66, 8, 3); g.fill(); g.restore(); ell(g, 42, 58, 9, 9, "#ffe59a"); path(g, "M42 52V63M37 59Q42 66 47 59M39 55h6", null, 1.8, "#8a6216"); return c; }
  function orb() { const [c, g] = make(34, 36, 3); ell(g, 17, 18, 16, 16, rg(g, 17, 18, 17, "rgba(190,255,245,.9)", "rgba(60,200,200,0)")); poly(g, [[17, 3], [28, 14], [22, 32], [11, 31], [6, 14]], lg(g, 3, 32, "#ffffff", "#57e0d2", "#1f93a8"), 1.5, "#12687a"); line(g, 17, 5, 14, 30, "rgba(255,255,255,.85)", 1.2); line(g, 7, 14, 27, 14, "rgba(255,255,255,.85)", 1.2); return c; }
  function anchor() { const [c, g] = make(30, 34, 3); g.strokeStyle = "#2f6f86"; g.lineWidth = 3.6; g.lineCap = "round"; g.beginPath(); g.moveTo(15, 8); g.lineTo(15, 29); g.moveTo(8, 13); g.lineTo(22, 13); g.moveTo(4, 20); g.quadraticCurveTo(6, 31, 15, 30); g.quadraticCurveTo(24, 31, 26, 20); g.stroke(); g.lineWidth = 2.8; g.beginPath(); g.arc(15, 5, 3.4, 0, 7); g.stroke(); line(g, 12, 15, 12, 24, "rgba(255,255,255,.7)", 1.4); return c; }
  function bottle() { const [c, g] = make(34, 28, 3); g.save(); g.translate(17, 14); g.rotate(-.45); g.fillStyle = "rgba(150,235,225,.92)"; rr(g, -13, -8, 21, 16, 7); g.fill(); rr(g, 7, -4, 7, 8, 2); g.fill(); g.fillStyle = "#b5773f"; rr(g, 13, -3.6, 4, 7.2, 1.4); g.fill(); g.fillStyle = "#fff3d4"; rr(g, -9, -4.4, 13, 9, 2); g.fill(); line(g, -7, -1, 2, -1, "#c9604c", 1.2); line(g, -7, 2, 1, 2, "#c9604c", 1.2); g.restore(); return c; }
  function treasureIcon(kind, i) {
    const [c, g] = make(40, 40, 3), n = i % 3;
    if (kind === "shell") { const p = [["#fff0ea", "#ff9a84", "#b9553f"], ["#fff8e6", "#ffbf6a", "#b8762b"], ["#eafffb", "#62cfc4", "#237f7a"]][n]; shell(g, 20, 20, 16, p[0], p[1], p[2]); }
    else if (kind === "pearl") { const p = [["#ffffff", "#f1e0c8"], ["#f4ffff", "#8fdcea"], ["#fff7f4", "#ffab9b"]][n]; shell(g, 20, 27, 15, "#ffe9d6", "#e79a76", "#a4624a"); ell(g, 20, 18, 11.5, 11.5, rg(g, 20, 18, 13, p[0], p[1])); g.lineWidth = 1.2; g.strokeStyle = "#8a7466"; g.stroke(); ell(g, 16, 13, 3.6, 2.6, "#fff", -.6); }
    else if (kind === "map") { poly(g, [[4, 9], [15, 4], [26, 10], [36, 5], [36, 31], [26, 36], [15, 30], [4, 35]], lg(g, 4, 36, "#fff0c9", "#e0b877"), 1.5, "#8d6a44"); line(g, 15, 5, 15, 30, "rgba(140,104,66,.55)", 1); line(g, 26, 11, 26, 35, "rgba(140,104,66,.55)", 1); g.setLineDash([2.5, 2.5]); path(g, n ? "M9 27q6-14 13-6t9-9" : "M8 29q10-3 9-13t14-6", null, 1.8, "#c9503c"); g.setLineDash([]); line(g, 27, 8, 33, 15, "#c9503c", 2.2); line(g, 33, 8, 27, 15, "#c9503c", 2.2); }
    else if (kind === "compass") { ell(g, 20, 22, 16.5, 16.5, lg(g, 5, 39, "#ffe9a8", "#c58d23")); ell(g, 20, 22, 12.5, 12.5, "#f2fdfd"); [[0, -9], [9, 0], [0, 9], [-9, 0]].forEach(([x, y]) => ell(g, 20 + x, 22 + y, 1.2, 1.2, "#2f6f86")); poly(g, [[27, 15], [22, 24], [18, 20]], "#e4604c"); poly(g, [[13, 29], [22, 24], [18, 20]], "#2f6f86"); ell(g, 20, 22, 2, 2, INK); g.strokeStyle = "#c58d23"; g.lineWidth = 2.6; g.beginPath(); g.arc(20, 4.6, 3, 0, 7); g.stroke(); }
    else if (kind === "gem") { const p = n % 2 ? ["#eefff8", "#3fd0ab", "#12806e"] : ["#effaff", "#45b9ee", "#17689a"]; poly(g, [[12, 6], [28, 6], [37, 16], [20, 37], [3, 16]], lg(g, 6, 37, p[0], p[1], p[2]), 1.6, p[2]); [[3, 16, 37, 16], [12, 6, 16, 16], [16, 16, 20, 37], [24, 16, 20, 37], [28, 6, 24, 16]].forEach(([a, b, x, y]) => line(g, a, b, x, y, "rgba(255,255,255,.85)", 1)); }
    else { line(g, 12, 3, 18, 18, "#2f9db2", 5); line(g, 28, 3, 22, 18, "#2f9db2", 5); ell(g, 20, 25, 13.5, 13.5, lg(g, 11, 39, "#fff0b0", "#d68f1c")); poly(g, [[17, 33], [18.4, 22], [21.6, 22], [23, 33]], "#fffaf0"); g.fillStyle = "#e4604c"; rr(g, 16.4, 18, 7.2, 5, 1.5); g.fill(); line(g, 15, 20, 9, 18, "#fff", 1.6); line(g, 25, 20, 31, 18, "#fff", 1.6); }
    return c;
  }

  /* ----- Rùa Kai, cua Kani, hải âu Sora. Khung 0 đứng · 1 chớp mắt, ra hiệu · 2 vui mừng ----- */
  function npc(kind, f) {
    const [c, g] = make(78, 82, 3); ell(g, 39, 77, 24, 4.4, "rgba(30,70,90,.25)");
    const eyes = (x1, x2, y) => [x1, x2].forEach(x => { if (f === 2) path(g, `M${x - 3.6} ${y + 1.4}Q${x} ${y - 4.6} ${x + 3.6} ${y + 1.4}`, null, 2.2, INK); else if (f === 1) line(g, x - 3.4, y, x + 3.4, y, INK, 2.2); else { ell(g, x, y, 3, 3.9, INK); ell(g, x + 1, y - 1.3, 1.2, 1.3, "#fff"); } });
    const smile = (x, y) => { if (f === 2) path(g, `M${x - 6} ${y - 2}Q${x} ${y - 3} ${x + 6} ${y - 2}Q${x + 4} ${y + 7} ${x} ${y + 7}Q${x - 4} ${y + 7} ${x - 6} ${y - 2}Z`, "#8c3b4a", 1.4, INK); else path(g, `M${x - 5} ${y}Q${x} ${y + 4} ${x + 5} ${y}`, null, 1.8, INK); };
    if (kind === "kai") {
      /* rùa thủy thủ già: mai lục ngọc, mũ thuyền trưởng, râu trắng, tay cầm bánh lái */
      [[20, 72], [56, 72]].forEach(([x, y]) => ell(g, x, y, 10, 6, "#7fd3a4"));
      path(g, "M9 64Q8 32 38 32Q68 32 67 64Q54 75 38 75Q22 75 9 64Z", rg(g, 30, 44, 40, "#8fe0b8", "#17806a"), 2, "#0f5a4b"); path(g, "M24 40L31 51H45L52 40M31 51L25 64M45 51L51 64M31 51L38 66L45 51", null, 1.6, "rgba(255,246,221,.7)");
      path(g, "M12 62Q38 74 64 62L62 68Q38 80 14 68Z", "#f2cf8c", 1.2, "#a77c3f");
      ell(g, 38, 29, 19, 17, rg(g, 33, 24, 22, "#dcf8e4", "#7fd3a4")); g.lineWidth = 2; g.strokeStyle = "#0f5a4b"; g.stroke(); eyes(31, 45, 27); smile(38, 35);
      path(g, "M25 36Q22 48 31 45Q33 52 38 46Q43 52 45 45Q54 48 51 36Q45 41 38 39Q31 41 25 36Z", "rgba(255,255,255,.92)", 1, "#b9c8cf");
      if (f === 2) smile(38, 33);
      path(g, "M19 18Q38 -6 57 18Z", lg(g, 3, 19, "#ffffff", "#dcecf6"), 1.8, "#24516e"); g.fillStyle = "#24516e"; rr(g, 17, 15, 42, 7, 3); g.fill(); ell(g, 38, 10, 4, 4, "#ffcf5a");
      const wx = f === 2 ? 65 : 63, wy = f === 2 ? 38 : 54; g.strokeStyle = "#a4672f"; g.lineWidth = 3; g.beginPath(); g.arc(wx, wy, 9, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + (f ? .3 : 0); line(g, wx - Math.cos(a) * 12, wy - Math.sin(a) * 12, wx + Math.cos(a) * 12, wy + Math.sin(a) * 12, "#a4672f", 2); } ell(g, wx, wy, 3, 3, "#ffcf5a");
    } else if (kind === "kani") {
      /* cua giữ kho báu: khăn hải tặc chấm bi, càng giơ cầm chìa khóa vàng */
      for (let i = 0; i < 3; i++) { path(g, `M${20 - i * 3} ${60 + i * 4}q-8 2 -10 ${8 + i}`, null, 3.8, "#e4553f"); path(g, `M${58 + i * 3} ${60 + i * 4}q8 2 10 ${8 + i}`, null, 3.8, "#e4553f"); }
      [[-1, 13, f === 2 ? 22 : 40], [1, 65, f ? 20 : 38]].forEach(([s, x, y]) => { path(g, `M${39 + s * 19} 55Q${x} 52 ${x} ${y + 9}`, null, 6, "#f06a4e"); ell(g, x, y, 11, 10, rg(g, x, y, 12, "#ffb59a", "#e4553f")); poly(g, [[x - s * 1, y], [x + s * 2, y - 13], [x - s * 6, y - 8]], "#fff6ee"); });
      ell(g, 39, 58, 26, 17, rg(g, 32, 51, 30, "#ffb39a", "#e4553f")); g.lineWidth = 2; g.strokeStyle = "#9c3326"; g.stroke();
      [30, 48].forEach(x => { line(g, x, 45, x, 33, "#f06a4e", 4); ell(g, x, 31, 7, 7, "#fff"); g.lineWidth = 1.4; g.strokeStyle = "#9c3326"; g.stroke(); }); eyes(30, 48, 31); smile(39, 61); [23, 55].forEach(x => ell(g, x, 60, 3.8, 2.4, "rgba(255,255,255,.55)"));
      path(g, "M22 49Q39 38 56 49L55 53Q39 47 23 53Z", "#2f6f86", 1.4, "#17414f"); [[29, 48], [39, 46], [49, 48]].forEach(([x, y]) => ell(g, x, y, 1.7, 1.7, "#fff")); poly(g, [[55, 49], [66, 46], [62, 54]], "#2f6f86");
      if (f) { const x = 65, y = 8; g.strokeStyle = "#ffcf5a"; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); line(g, x, y + 4, x, y + 15, "#ffcf5a", 2.6); line(g, x, y + 13, x + 4, y + 13, "#ffcf5a", 2.4); }
    } else {
      /* hải âu đưa thư: mỏ cam, mũ phi công cam, túi thư, cánh vỗ khi vui */
      line(g, 31, 68, 31, 75, "#f08c3a", 3); line(g, 47, 68, 47, 75, "#f08c3a", 3); line(g, 26, 76, 36, 76, "#f08c3a", 3); line(g, 42, 76, 52, 76, "#f08c3a", 3);
      path(g, "M52 58Q70 60 72 50Q62 52 56 46Z", "#8fa9bd", 1.2, "#56738a");
      ell(g, 39, 55, 18, 17, rg(g, 33, 49, 23, "#ffffff", "#dde9f2")); g.lineWidth = 1.8; g.strokeStyle = "#56738a"; g.stroke();
      [[-1, 22], [1, 56]].forEach(([s, x]) => { g.save(); g.translate(x, 49); g.rotate(s * (f === 2 ? -1.55 : f === 1 ? -.75 : .3)); ell(g, s * 4, 7, 7.4, 16, rg(g, 0, 4, 18, "#d9e8f2", "#7f9db4")); line(g, s * 4, 14, s * 4, 21, "#43607a", 4); g.restore(); });
      line(g, 28, 44, 52, 66, "#a4672f", 3); g.fillStyle = lg(g, 56, 70, "#f0b36a", "#b9743a"); rr(g, 45, 57, 18, 14, 4); g.fill(); path(g, "M46 60L54 66L62 60", null, 1.4, "#fff3d4");
      ell(g, 39, 29, 16, 15, rg(g, 35, 25, 19, "#ffffff", "#e4eef6")); g.lineWidth = 1.8; g.strokeStyle = "#56738a"; g.stroke(); eyes(33, 45, 27);
      if (f === 2) { poly(g, [[33, 33], [46, 33], [39.5, 37]], "#ffb24a", 1.2, "#b76b17"); poly(g, [[35, 38], [44, 38], [39.5, 45]], "#f08c3a", 1.2, "#b76b17"); } else poly(g, [[33, 33], [46, 33], [39.5, 43]], "#ffb24a", 1.2, "#b76b17");
      ell(g, 27, 34, 3.4, 2.2, "rgba(255,138,112,.6)"); ell(g, 51, 34, 3.4, 2.2, "rgba(255,138,112,.6)");
      path(g, "M23 23Q24 8 39 8Q54 8 55 23Q39 15 23 23Z", "#ff8a4a", 1.6, "#a84d1c"); g.fillStyle = "#fff3d4"; rr(g, 31, 11, 16, 6, 3); g.fill(); ell(g, 35, 14, 2.4, 2, "#5fc0d0"); ell(g, 43, 14, 2.4, 2, "#5fc0d0");
    }
    return c;
  }
  const gull = k => { const [c, g] = make(34, 22, 3), dy = [-8, -2, 5][k]; path(g, `M16 13Q9 ${6 + dy} 1 ${9 + dy}Q8 ${12 + dy / 2} 13 16Z`, "#ffe07a", 1.2, "#c98f1e"); path(g, `M18 13Q25 ${6 + dy} 33 ${9 + dy}Q26 ${12 + dy / 2} 21 16Z`, "#ffe07a", 1.2, "#c98f1e"); ell(g, 17, 14, 5.4, 4.4, "#fff3bd"); ell(g, 19.5, 12.5, 1, 1, INK); poly(g, [[22, 14], [26, 15], [22, 17]], "#ff8a3a"); return c; };
  const bird = k => { const [c, g] = make(30, 16, 2), dy = [-6, -1, 4][k]; path(g, `M15 9Q9 ${3 + dy} 1 ${7 + dy}Q8 ${7 + dy / 2} 13 11Z`, "#ffffff", 1, "#7f9db4"); path(g, `M15 9Q21 ${3 + dy} 29 ${7 + dy}Q22 ${7 + dy / 2} 17 11Z`, "#ffffff", 1, "#7f9db4"); ell(g, 15, 10, 3.4, 2.6, "#fff"); return c; };

  /* ----- Lớp nền lặp theo chiều ngang. Đường chân trời ở y = 250 của mỗi lớp ----- */
  function layer(kind) {
    const W = 960, H = 340, [c, g] = make(W, H, 1), r = seeded(kind.length * 131 + 9);
    const wrap = f => [-W, 0, W].forEach(o => { g.save(); g.translate(o, 0); f(); g.restore(); });
    const hill = (x, w, h, a, b) => { g.beginPath(); g.moveTo(x, 252); g.bezierCurveTo(x + w * .18, 252 - h * .5, x + w * .26, 252 - h, x + w * .48, 252 - h * .94); g.bezierCurveTo(x + w * .66, 252 - h * .9, x + w * .72, 252 - h * .45, x + w, 252); g.fillStyle = lg(g, 252 - h, 252, a, b); g.fill(); };
    const tiny = (x, y, s) => { line(g, x, y, x + 2 * s, y - 22 * s, "#4f8a7c", 2 * s); [[-11, -3], [11, -2], [-7, -10], [8, -10]].forEach(([dx, dy]) => path(g, `M${x + 2 * s} ${y - 22 * s}q${dx * s * .5} ${(dy - 4) * s} ${dx * s} ${(dy + 5) * s}`, null, 2.4 * s, "#3faf8a")); };
    if (kind === "far") wrap(() => { hill(30, 250, 96, "#7fd3c0", "#c4efe2"); hill(190, 170, 54, "#9ee0ce", "#d6f4ea"); hill(560, 300, 124, "#6fc4c2", "#bfeadf"); hill(800, 130, 40, "#a8e4d2", "#dcf6ee"); [[95, 180, .9], [135, 163, .7], [640, 140, 1], [690, 150, .8], [610, 170, .7]].forEach(([x, y, s]) => tiny(x, y, s)); path(g, "M664 128V106M664 108l16 5-16 6", null, 2, "#e4604c"); g.fillStyle = lg(g, 250, H, "#6fd0d8", "#2fa9c4"); g.fillRect(0, 250, W, H - 250); g.fillStyle = "rgba(255,246,221,.75)"; for (let i = 0; i < 80; i++) { const x = r() * W, y = 254 + Math.pow(r(), 1.6) * 70; rr(g, x, y, 6 + (y - 250) * .35, 1.8, 1); g.fill(); } });
    else if (kind === "mid") wrap(() => { [[70, 74, 132], [430, 54, 96], [720, 118, 150]].forEach(([x, h, w], i) => { poly(g, [[x, 300], [x + w * .1, 300 - h * .55], [x + w * .24, 300 - h * .93], [x + w * .5, 300 - h], [x + w * .62, 300 - h * .76], [x + w * .82, 300 - h * .82], [x + w, 300]], lg(g, 300 - h, 300, "#f3cd96", "#d79a6e", "#b97a60")); poly(g, [[x + w * .5, 300 - h], [x + w * .62, 300 - h * .76], [x + w * .82, 300 - h * .82], [x + w, 300], [x + w * .6, 300]], "rgba(150,90,72,.28)"); g.fillStyle = "#4cc39a"; ell(g, x + w * .37, 300 - h * .95, w * .17, 8, "#4cc39a"); ell(g, x + w * .75, 300 - h * .8, w * .1, 6, "#63cfa6"); tiny(x + w * .34, 300 - h * .97, 1.1); if (i === 2) tiny(x + w * .45, 300 - h * 1.01, .85); ell(g, x + w * .5, 300, w * .66, 6, "rgba(255,255,255,.8)"); }); });
    else wrap(() => { for (let i = 0; i < 7; i++) { const x = i * 139 + r() * 40, w = 30 + r() * 44, h = 14 + r() * 26; poly(g, [[x, 322], [x + w * .2, 322 - h], [x + w * .55, 322 - h * .8], [x + w * .74, 322 - h * 1.1], [x + w, 322]], lg(g, 322 - h, 322, "#c98d72", "#7c6264")); ell(g, x + w * .5, 322, w * .75, 4, "rgba(255,255,255,.85)"); } });
    return c;
  }
  function tileFill(base, a, b, s) { const [c, g] = make(64, 64, 2), r = seeded(s); g.fillStyle = base; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 22; i++) { const x = r() * 58 + 3, y = r() * 58 + 3, k = 1.4 + r() * 3; ell(g, x, y, k, k * .7, r() < .5 ? a : b, r()); } return c; }
  const treasures = () => {
    const icons = {}, n = {}; JP.data.island.collection.treasure.concat(JP.data.island.collection.badge).forEach(c => { n[c[3]] = n[c[3]] === undefined ? 0 : n[c[3]] + 1; icons[c[0]] = treasureIcon(c[3], n[c[3]]); });
    return {icons, scroll: parts.scroll(), crystal: treasureIcon("gem", 0)};
  };
  /* Mochi nhà thám hiểm biển: mũ thủy thủ, cổ áo; thêm hoạt ảnh đi bè và chào mừng */
  const mochiSheet = () => A.sheet(2, {base: {sea: true}, anims: {
    ride: [{bob: 0, squash: [1.05, .95], feet: [[-8, 0], [8, 0]], arms: [[-34, 2], [34, -8]], eyes: "open"}, {bob: 3, squash: [1.07, .93], feet: [[-9, 0], [9, 0]], arms: [[-34, -8], [34, 2]], eyes: "happy"}, {bob: 1, squash: [1.05, .95], feet: [[-8, 0], [8, 0]], arms: [[-32, -4], [32, -4]], eyes: "open", mouth: "open"}],
    salute: [{bob: -4, arms: [[-12, 16], [-20, -52]], eyes: "happy"}, {bob: -9, arms: [[-30, -34], [-20, -52]], eyes: "happy", mouth: "open"}]
  }});
  function build() {
    const t = treasures();
    return Object.assign(t, {pig: mochiSheet(), far: layer("far"), mid: layer("mid"), near: layer("near"), jpf: A.JPF,
      sand: tileFill("#f8d795", "#eabd74", "#ffeab8", 17), wet: tileFill("#c9ad84", "#ab8f6c", "#e0c89c", 29),
      palms: [palm(236, 22), palm(204, -26), palm(176, 12)], boats: [sailboat("#e4604c", "#bfeee9"), sailboat("#2f9db2", "#ffd9a8")], umbrella: umbrella(),
      starfish: [starfish("#ffc3a0", "#e4604c"), starfish("#ffe6a0", "#e0a02a")], coral: [coral("#ff7f72", "#ffd0c4"), coral("#ffa94a", "#ffe3b4"), coral("#2fc5b4", "#bff4ec")], weed: [weed("#2fae8c"), weed("#6cc66a")],
      fish: [fish("#ffd9a0", "#ff8a3a"), fish("#ffc3bb", "#e4605a"), fish("#c8fbf2", "#1fa9b8")], flags: [flag("#ff7f66"), flag("#2f9db2"), flag("#ffc93c")], columns: [column(150, false), column(96, true), column(120, true)], arch: arch(), clam: [clam(false), clam(true)],
      cave: cave(), tile: tile(), anchor: anchor(), letter: bottle(), board: board(), fragment: orb(), coin: parts.coin(), chest: [0, 1, 2].map(chest), lever: [parts.lever(false), parts.lever(true)], plinth: parts.plinth(),
      npc: {kai: [0, 1, 2].map(f => npc("kai", f)), kani: [0, 1, 2].map(f => npc("kani", f)), sora: [0, 1, 2].map(f => npc("sora", f))}, gold: [0, 1, 2].map(gull), birds: [0, 1, 2].map(bird),
      lighthouse: [lighthouse(false), lighthouse(true)], machine: [machine(false), machine(true)], mural: mural(), door: gate()});
  }
  return {build, treasures, npc, tile, lighthouse, TERRAIN, GROUND, KIND, GROUND_KIND};
})();
