/* Đồ họa Hiragana Forest (Cozy Fantasy, pastel, khối mềm). Mọi hình được vẽ bằng Canvas rồi lưu sẵn thành tấm sprite
   trong bộ nhớ khi mở trò chơi: không tải ảnh, không thêm dung lượng. Chú heo Mochi dùng đúng nét tạo hình của linh vật. */
JP.forestArt = (() => {
  const LINE = "#A9607A", EYE = "#302A43", JPF = '"Noto Sans JP","Yu Gothic UI","Yu Gothic","Hiragino Sans",sans-serif';
  const make = (w, h, s = 1) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const g = c.getContext("2d"); g.scale(s, s); return [c, g]; };
  const lg = (g, y0, y1, ...stops) => { const x = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => x.addColorStop(i / (stops.length - 1), c)); return x; };
  const rg = (g, x, y, r, a, b) => { const k = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); k.addColorStop(0, a); k.addColorStop(1, b); return k; };
  const ell = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fillStyle = fill; g.fill(); };
  const rr = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const path = (g, d, fill, sw = 0, stroke = LINE) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (sw) { g.lineWidth = sw; g.strokeStyle = stroke; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(p); } };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ================= Mochi ================= */
  const BODY = "M120 54C173 54 204 92 204 139C204 188 170 209 120 209C70 209 36 188 36 139C36 92 67 54 120 54Z";
  const EAR = "M48 94C38 60 52 40 61 43C77 49 91 63 95 77Z", EAR_IN = "M55 80C50 62 56 52 62 53C72 57 81 66 85 74Z";
  /* Đồ đi rừng: balô nhỏ sau lưng và khăn quàng; vẫn là heo Mochi với bông hoa bên tai */
  function backpack(g) {
    g.save(); g.translate(44, 152); g.rotate(-.1);
    path(g, "M-30 -30Q-32 -44 -14 -44H10Q24 -44 24 -28V30Q24 44 8 44H-16Q-32 44 -31 28Z", lg(g, -44, 44, "#9fd3c0", "#4f9a86"), 3.4, "#356d60");
    path(g, "M-31 -22Q-4 -6 24 -22V-30Q22 -44 8 -44H-14Q-32 -44 -30 -30Z", lg(g, -44, -8, "#c2e8da", "#6fb7a2"), 3, "#356d60");
    rr(g, -20, 6, 30, 24, 8); g.fillStyle = "#e8c27a"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#356d60"; g.stroke();
    ell(g, -5, -14, 5, 5, "#ffe08a"); ell(g, -5, -48, 22, 9, "#f3ead8"); g.lineWidth = 3; g.strokeStyle = "#8f7a5c"; g.stroke();
    g.restore();
  }
  function scarf(g) {
    path(g, "M62 172Q120 196 178 172L176 187Q120 213 64 187Z", lg(g, 172, 205, "#b9a6f0", "#8670cd"), 3, "#5b47a8");
    path(g, "M150 188L178 214L158 215L142 193Z", "#9b86df", 3, "#5b47a8");
    ell(g, 152, 190, 8, 8, "#ffe08a"); g.lineWidth = 2.4; g.strokeStyle = "#a87b1f"; g.stroke();
    path(g, "M68 176Q100 190 128 189", null, 2.6, "rgba(255,255,255,.65)");
  }
  /* Trang phục đi biển (chỉ khu đảo dùng): mũ thủy thủ lệch sang bên không có hoa, cổ áo xanh viền trắng */
  function sailorCap(g) {
    g.save(); g.translate(92, 62); g.rotate(-.2);
    path(g, "M-34 8Q-40 -22 0 -24Q40 -22 34 8Q0 -2 -34 8Z", lg(g, -24, 8, "#ffffff", "#e2eff6"), 3.2, "#1f5a73");
    path(g, "M-35 6Q0 -6 35 6L33 17Q0 6 -33 17Z", "#1f7f99", 3, "#1f5a73"); ell(g, 0, -24, 7, 6, "#ff8a70"); g.lineWidth = 2.4; g.strokeStyle = "#a8432f"; g.stroke();
    ell(g, 0, 8, 5.4, 5.4, "#ffd45e"); g.restore();
  }
  function sailorCollar(g) {
    path(g, "M60 170Q120 192 180 170L172 196Q146 190 128 202L120 192L112 202Q94 190 68 196Z", lg(g, 170, 204, "#2f9db2", "#1f6f88"), 3, "#17505e");
    path(g, "M68 177Q96 186 117 199M172 177Q144 186 123 199", null, 2.6, "#ffffff");
    path(g, "M120 190L106 214L119 211L120 218L121 211L134 214Z", "#ff8a70", 2.6, "#a8432f"); ell(g, 120, 191, 7, 6, "#ffd45e"); g.lineWidth = 2; g.strokeStyle = "#a87b1f"; g.stroke();
  }
  /* Trang phục thám hiểm đền núi (chỉ Núi Kanji dùng): túi cuộn giấy sau lưng, áo khoác ngắn kiểu haori, khăn nhỏ, dây leo núi */
  function scrollBag(g) {
    g.save(); g.translate(46, 148); g.rotate(-.5);
    path(g, "M-16 -46H16V40Q16 48 8 48H-8Q-16 48 -16 40Z", lg(g, -46, 48, "#c98f5c", "#8a5a38"), 3.4, "#5f3a22"); ell(g, 0, -46, 16, 8, "#f6e9cc"); g.lineWidth = 3; g.strokeStyle = "#8f7a5c"; g.stroke(); ell(g, 0, -46, 6, 3, "#c9a45f");
    [-24, 22].forEach(y => { g.fillStyle = "#c0392f"; rr(g, -17, y, 34, 8, 3); g.fill(); }); g.restore();
  }
  function haori(g) {
    const cloth = lg(g, 160, 208, "#c8483c", "#8e2c30");
    path(g, "M52 150Q44 178 54 204Q76 214 100 211L112 178Q84 170 70 152Z", cloth, 3, "#611e24");
    path(g, "M188 150Q196 178 186 204Q164 214 140 211L128 178Q156 170 170 152Z", cloth, 3, "#611e24");
    path(g, "M70 152Q88 172 112 178L100 211M170 152Q152 172 128 178L140 211", null, 6, "#fff2d8");
    [[66, 192], [80, 202], [174, 192], [160, 202]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) ell(g, x + Math.cos(i * 1.257) * 3.4, y + Math.sin(i * 1.257) * 3.4, 2.4, 2.4, "#ffc4d3"); });
    path(g, "M92 176Q120 194 148 176L146 186Q120 204 94 186Z", lg(g, 176, 200, "#7fb0a0", "#4d8274"), 2.6, "#2f5a50");
    path(g, "M122 192L136 212L124 211L116 195Z", "#6a9e8e", 2.4, "#2f5a50");
    path(g, "M60 200Q120 222 180 200", null, 5, "#c9a45f"); ell(g, 180, 200, 7, 7, "#e8c880"); g.lineWidth = 2.4; g.strokeStyle = "#8a6a34"; g.stroke();
  }
  function mochi(g, o) {
    const [sx, sy] = o.squash || [1, 1];
    g.save(); g.translate(120, 214); g.rotate(o.tilt || 0); g.scale(sx, sy); g.translate(-120, -214);
    (o.feet || [[0, 0], [0, 0]]).forEach(([dx, dy], i) => { ell(g, [91, 149][i] + dx, 205 + dy, 18, 12, "#EFA9BD"); g.lineWidth = 3; g.strokeStyle = LINE; g.stroke(); });
    g.translate(0, o.bob || 0);
    if (o.gear) backpack(g); else if (o.mountain) scrollBag(g); else path(g, "M196 178q21 2 19-11q-2-10-10-4q-4 6 5 9", null, 4.5);
    if (o.gear) path(g, "M200 182q20 2 18-11q-2-10-10-4q-4 6 5 9", null, 4.5);
    [false, true].forEach(m => { g.save(); if (m) { g.translate(240, 0); g.scale(-1, 1); } path(g, EAR, "#F5C5D2", 3.2); path(g, EAR_IN, "#EFA9BD"); g.restore(); });
    path(g, BODY, rg(g, 106, 112, 112, "#FDE3EA", "#EDB2C4"), 3.4);
    ell(g, 120, 184, 38, 17, "rgba(253,227,234,.8)"); ell(g, 82, 86, 19, 11, "rgba(255,255,255,.55)", -.56);
    [72, 168].forEach(x => ell(g, x, 137, 12, 7.5, "rgba(238,127,159,.5)"));
    const y = 117;
    if (o.eyes === "happy") [90, 150].forEach(x => path(g, `M${x - 9} ${y + 3}Q${x} ${y - 10} ${x + 9} ${y + 3}`, null, 4.6, EYE));
    else if (o.eyes === "blink") [90, 150].forEach(x => path(g, `M${x - 9} ${y}Q${x} ${y + 7} ${x + 9} ${y}`, null, 4.2, EYE));
    else [90, 150].forEach(x => { const big = o.eyes === "wide" ? 1.18 : 1; ell(g, x, y, 6.8 * big, 8.6 * big, EYE); ell(g, x + 2.4, y - 3.4, 2.7, 3.1, "#fff"); });
    ell(g, 120, 135, 22, 14.5, "#EFA9BD"); g.lineWidth = 3; g.strokeStyle = LINE; g.stroke();
    ell(g, 112.5, 135, 3.5, 5.2, "#A9506D"); ell(g, 127.5, 135, 3.5, 5.2, "#A9506D"); ell(g, 111, 126, 7, 2.6, "rgba(255,255,255,.5)");
    if (o.mouth === "open") { path(g, "M108 154Q120 152 132 154Q130 171 120 171Q110 171 108 154Z", "#8E3F59", 2.8, EYE); ell(g, 120, 166, 6, 3.2, "#F59AB0"); }
    else if (o.mouth === "o") { ell(g, 120, 160, 4.6, 5.4, "#8E3F59"); g.lineWidth = 2; g.strokeStyle = EYE; g.stroke(); }
    else path(g, "M110 155Q120 163 130 155", null, 3.4, EYE);
    g.save(); g.translate(172, 80); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); path(g, "M0 0C-11 -6 -10 -19 -3 -18L0 -14L3 -18C10 -19 11 -6 0 0Z", "#9B89DC", 2, "#6C58B8"); g.restore(); } ell(g, 0, 0, 4.4, 4.4, "#F8E8B6"); g.restore();
    if (o.gear) { path(g, "M52 128Q62 160 58 184", null, 8, "#356d60"); scarf(g); }
    if (o.sea) { sailorCollar(g); sailorCap(g); }
    if (o.mountain) haori(g);
    (o.arms || [[-9, 25], [9, 25]]).forEach(([dx, dy], i) => { const x = i ? 190 : 50, hx = x + dx, hy = 148 + dy, d = `M${x} 148Q${(x + hx) / 2 + (hx < x ? -5 : 5)} ${(148 + hy) / 2 + 4} ${hx} ${hy}`; path(g, d, null, 24, LINE); path(g, d, null, 18.5, "#F5C5D2"); ell(g, hx, hy, 7.6, 7.2, "#EFA9BD"); });
    g.restore();
  }
  const range = n => Array.from({length: n}, (_, i) => i);
  const ANIM = {
    idle: range(6).map(i => ({bob: [0, 2, 4.5, 4.5, 2, 0][i], squash: i === 2 || i === 3 ? [1.02, .98] : [1, 1], eyes: i === 4 ? "blink" : "open"})),
    run: range(8).map(i => { const a = i / 8 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return {tilt: .09, bob: -Math.abs(s) * 7, feet: [[s * 22, -Math.max(0, c) * 17], [-s * 22, -Math.max(0, -c) * 17]], arms: [[-14 - s * 14, 18 + s * 8], [14 - s * 14, 18 - s * 8]], eyes: "open", mouth: i % 4 === 2 ? "open" : "smile"}; }),
    jump: [{squash: [.93, 1.09], feet: [[8, -12], [-8, -16]], arms: [[-28, -30], [28, -30]], eyes: "happy", mouth: "open"}],
    fall: [{squash: [.97, 1.03], feet: [[-6, -3], [6, -3]], arms: [[-32, -4], [32, -4]], eyes: "wide", mouth: "o"}],
    land: [{squash: [1.18, .82], arms: [[-24, 16], [24, 16]], eyes: "blink"}, {squash: [1.08, .92], arms: [[-18, 20], [18, 20]]}],
    collect: range(3).map(i => ({bob: [-6, -12, -6][i], arms: [[-26, -44], [26, -44]], eyes: "happy", mouth: "open"})),
    open: [{squash: [1.06, .92], tilt: .14, arms: [[10, 24], [30, 14]], eyes: "open", mouth: "o"}, {squash: [1.1, .88], tilt: .18, arms: [[14, 20], [38, 4]], eyes: "wide", mouth: "o"}, {bob: -8, arms: [[-26, -40], [28, -38]], eyes: "happy", mouth: "open"}],
    win: range(4).map(i => ({bob: [0, -20, -30, -14][i], squash: i === 0 ? [1.08, .92] : [1, 1], feet: i === 2 ? [[10, -22], [-10, -22]] : [[0, 0], [0, 0]], arms: i % 2 ? [[-30, -40], [16, 8]] : [[-16, 8], [30, -40]], eyes: "happy", mouth: "open"}))
  };
  const CELL = 112, DRAW = 76; /* ô trong tấm sprite; cỡ chú heo trong màn chơi */
  function sheet(res = 2, opt) {
    /* opt: {base: trang phục, anims: hoạt ảnh thêm}; không truyền thì đúng tấm của Rừng chữ cái */
    const all = Object.assign({}, ANIM, opt && opt.anims), base = (opt && opt.base) || {gear: true};
    const names = Object.keys(all), total = names.reduce((n, k) => n + all[k].length, 0), cols = 8, rows = Math.ceil(total / cols);
    const [img, g] = make(cols * CELL, rows * CELL, res), map = {}; let i = 0;
    names.forEach(k => { map[k] = all[k].map(f => { const x = (i % cols) * CELL, y = Math.floor(i / cols) * CELL; g.save(); g.translate(x + (CELL - DRAW) / 2, y + CELL - DRAW - 6); g.scale(DRAW / 240, DRAW / 240); mochi(g, Object.assign({}, base, f)); g.restore(); i++; return [x * res, y * res, CELL * res]; }); });
    /* chân chạm đất nằm ở y = 217 trong toạ độ linh vật */
    return {img, map, size: CELL, footX: CELL / 2, footY: CELL - DRAW - 6 + 217 * DRAW / 240};
  }

  /* ================= Cảnh rừng ================= */
  function blob(g, x, y, r, light, dark) { ell(g, x, y, r, r, rg(g, x, y, r, light, dark)); ell(g, x - r * .35, y - r * .45, r * .32, r * .18, "rgba(255,255,255,.45)", -.5); }
  function treeSprite(kind, h) {
    const [c, g] = make(150, h, 2), cx = 75;
    g.fillStyle = lg(g, h * .4, h, "#c99b80", "#9d7460"); g.beginPath(); g.moveTo(cx - 10, h * .45); g.quadraticCurveTo(cx - 8, h * .75, cx - 20, h); g.lineTo(cx + 20, h); g.quadraticCurveTo(cx + 8, h * .75, cx + 9, h * .45); g.fill();
    path(g, `M${cx} ${h * .68}Q${cx + 20} ${h * .6} ${cx + 30} ${h * .52}`, null, 7, "#a87d67");
    const pal = kind === "sakura" ? ["#ffeef3", "#eba8bd"] : kind === "mint" ? ["#e2f6e8", "#86c3a0"] : ["#f0e8ff", "#a996dc"];
    [[-38, h * .38, 30], [36, h * .36, 33], [-10, h * .22, 38], [20, h * .18, 28], [2, h * .44, 36]].forEach(([dx, y, r]) => blob(g, cx + dx, y, r, pal[0], pal[1]));
    const r = seeded(h * 7 + kind.length); for (let i = 0; i < 26; i++) ell(g, cx - 55 + r() * 110, h * .08 + r() * h * .45, 2.4, 1.6, "rgba(255,255,255,.75)", r() * 3);
    return c;
  }
  function bushSprite() { const [c, g] = make(96, 50, 2); [[24, 34, 22], [52, 26, 26], [76, 36, 18]].forEach(([x, y, r]) => blob(g, x, y, r, "#d8f2df", "#73b390")); [[30, 24], [60, 14], [74, 34]].forEach(([x, y]) => ell(g, x, y, 3.4, 3.4, "#f7a9c0")); return c; }
  function flowerSprite(color) { const [c, g] = make(22, 30, 2); path(g, "M11 30Q9 20 11 12", null, 2.2, "#5f9c78"); path(g, "M11 24Q4 22 3 17Q9 17 11 22Z", "#8cc6a0"); for (let i = 0; i < 5; i++) { const a = i * 1.2566; ell(g, 11 + Math.sin(a) * 5.4, 10 - Math.cos(a) * 5.4, 4.4, 4.4, color); } ell(g, 11, 10, 3, 3, "#ffe27a"); return c; }
  function mushroomSprite() { const [c, g] = make(70, 52, 2); g.fillStyle = lg(g, 22, 52, "#fff4e2", "#e9cfae"); rr(g, 24, 22, 22, 30, 10); g.fill(); path(g, "M4 28Q8 2 35 2Q62 2 66 28Q50 36 35 34Q20 36 4 28Z", lg(g, 2, 34, "#ffb3c1", "#e5637f"), 2, "#b84862"); [[20, 16, 5], [40, 10, 6], [52, 22, 4], [30, 26, 3]].forEach(([x, y, r]) => ell(g, x, y, r, r * .8, "#fff6f2")); return c; }
  function lanternSprite(lit) { const [c, g] = make(56, 92, 2); g.fillStyle = lg(g, 40, 92, "#b98a6f", "#8f6a55"); rr(g, 24, 38, 8, 54, 4); g.fill(); if (lit) ell(g, 28, 24, 27, 27, rg(g, 38, 36, 30, "rgba(255,226,130,.85)", "rgba(255,226,130,0)")); g.fillStyle = lg(g, 8, 42, lit ? "#fff3b0" : "#e7e0f4", lit ? "#ffb85c" : "#b8aed2"); rr(g, 14, 8, 28, 34, 10); g.fill(); g.fillStyle = "#7d639f"; rr(g, 11, 4, 34, 8, 4); g.fill(); rr(g, 16, 40, 24, 6, 3); g.fill(); path(g, "M22 12V38M34 12V38", null, 1.4, "rgba(255,255,255,.7)"); return c; }
  function coinSprite() { const [c, g] = make(28, 28, 3); ell(g, 14, 14, 12.5, 12.5, "#d99a24"); ell(g, 14, 13.4, 11, 11, rg(g, 14, 13, 12, "#fff6bd", "#f2bd33")); for (let i = 0; i < 5; i++) { g.save(); g.translate(14, 13.4); g.rotate(i * 1.2566); ell(g, 0, -3.6, 2.2, 3.4, "#fff3c4"); g.restore(); } ell(g, 14, 13.4, 1.8, 1.8, "#e8a62b"); return c; }
  function stoneSprite() { const [c, g] = make(64, 70, 3); ell(g, 32, 64, 24, 5, "rgba(48,42,67,.22)"); path(g, "M12 62C6 44 8 20 20 9C28 2 44 3 51 12C60 24 60 46 53 62Z", lg(g, 4, 64, "#e9e2ff", "#a493d6", "#7d6bb4"), 2.4, "#5f4f93"); path(g, "M17 18C24 9 40 8 47 17", null, 3, "rgba(255,255,255,.7)"); path(g, "M12 56q6-7 13-2q8-6 15 0q7-4 13 2v6H12Z", "#8ac7a2"); ell(g, 32, 34, 17, 17, rg(g, 32, 34, 18, "#ffffff", "#ddd2fb")); return c; }
  function plinthSprite() { const [c, g] = make(56, 30, 2); g.fillStyle = lg(g, 0, 30, "#d9d3e8", "#8d84a8"); rr(g, 6, 8, 44, 22, 5); g.fill(); g.fillStyle = lg(g, 0, 12, "#f2eefb", "#bdb4d6"); rr(g, 2, 2, 52, 11, 5); g.fill(); return c; }
  function altarSprite() { const [c, g] = make(90, 110, 2); g.fillStyle = lg(g, 40, 110, "#e4def3", "#8a80a8"); rr(g, 26, 46, 38, 58, 8); g.fill(); g.fillStyle = lg(g, 36, 58, "#f4f0fd", "#b9afd6"); rr(g, 16, 38, 58, 16, 7); g.fill(); rr(g, 14, 98, 62, 12, 6); g.fill(); ell(g, 45, 24, 17, 17, rg(g, 45, 24, 18, "#ffffff", "#a8d8f8")); path(g, "M37 68h16M37 78h16M45 62v26", null, 2.6, "#6c58b8"); return c; }
  function tabletSprite(set) { const [c, g] = make(150, 104, 2); g.fillStyle = lg(g, 70, 104, "#c99b80", "#8f6a55"); rr(g, 28, 72, 10, 32, 4); g.fill(); rr(g, 112, 72, 10, 32, 4); g.fill(); path(g, "M8 18Q75 -6 142 18L138 78Q75 88 12 78Z", lg(g, 0, 86, "#f3ead8", "#cdbb9c"), 2.4, "#8f7a5c"); g.font = `700 28px ${JPF}`; g.textAlign = "center"; g.textBaseline = "middle"; set.forEach((ch, i) => { g.fillStyle = "#4a3d6b"; g.fillText(ch, 40 + i * 35, 45); }); path(g, "M26 66h98", null, 2, "rgba(120,100,70,.5)"); return c; }
  function chestSprite(f) { const [c, g] = make(80, 78, 2); if (f === 2) ell(g, 40, 28, 38, 34, rg(g, 48, 40, 40, "rgba(255,236,140,.95)", "rgba(255,236,140,0)")); g.fillStyle = lg(g, 40, 76, "#d9985f", "#9c6338"); rr(g, 12, 42, 56, 34, 7); g.fill(); g.fillStyle = "#f2c94c"; rr(g, 18, 42, 7, 34, 2); g.fill(); rr(g, 55, 42, 7, 34, 2); g.fill(); const lift = [0, 12, 22][f]; if (f) { g.fillStyle = "#5a3a22"; rr(g, 16, 40, 48, 9, 3); g.fill(); } g.save(); g.translate(40, 42 - lift); g.rotate(-f * .08); path(g, "M-30 2Q-30 -22 0 -22Q30 -22 30 2Z", lg(g, -22, 2, "#ecb077", "#bd7d47"), 2.2, "#7c4d2a"); g.fillStyle = "#f2c94c"; rr(g, -31, -3, 62, 8, 3); g.fill(); g.restore(); ell(g, 40, 55, 6, 7, "#fff1b8"); ell(g, 40, 56, 2, 3, "#8a6a1c"); return c; }
  function toriiSprite() { const [c, g] = make(130, 130, 2); g.fillStyle = lg(g, 20, 130, "#f4a0b4", "#c75b78"); rr(g, 24, 26, 13, 104, 5); g.fill(); rr(g, 93, 26, 13, 104, 5); g.fill(); rr(g, 14, 40, 102, 10, 4); g.fill(); path(g, "M2 14Q65 30 128 14L125 28Q65 42 5 28Z", lg(g, 14, 40, "#ffb7c8", "#cf617f"), 2, "#9c3f64"); return c; }
  function butterflyFrames(color) { return [1, .55, .15].map(k => { const [c, g] = make(26, 20, 2); [-1, 1].forEach(s => { ell(g, 13 + s * 6 * k, 7, 6 * k + .6, 6, color, s * .5); ell(g, 13 + s * 4.5 * k, 13.5, 4 * k + .6, 4, color, -s * .4); }); rr(g, 12, 4, 2.4, 13, 1.2); g.fillStyle = "#4a3d6b"; g.fill(); return c; }); }
  /* Lớp nền lặp được theo chiều ngang */
  function layer(kind) {
    const W = 960, H = 340, [c, g] = make(W, H, 1), r = seeded(kind.length * 97 + 5);
    const wrap = f => [-W, 0, W].forEach(o => { g.save(); g.translate(o, 0); f(); g.restore(); });
    if (kind === "far") wrap(() => { path(g, "M120 330L330 110Q360 90 390 110L600 330Z", lg(g, 100, 330, "#c9c0ee", "#dfe9f6")); path(g, "M300 142L330 110Q360 90 390 110L420 142L398 134L378 150L360 136L340 152L322 138Z", "#ffffff"); path(g, "M0 260Q120 180 250 250T520 235T780 255T960 260V340H0Z", lg(g, 190, 340, "#cfe6df", "#e4f2ea")); });
    else {
      const mid = kind === "mid", items = Array.from({length: mid ? 26 : 15}, (_, i) => [i * (W / (mid ? 26 : 15)) + r() * 22, r(), r()]);
      const pals = mid ? [["#d9f0e2", "#a6d3bd"], ["#fbe3ec", "#e8bccd"], ["#e6e0fa", "#bfb3e4"]] : [["#c2e8d0", "#74b093"], ["#f9d3e0", "#d492ab"], ["#b5e0c6", "#659f85"]];
      wrap(() => items.forEach(([x, a, b]) => { const y = (mid ? 190 : 215) + a * 55, rad = (mid ? 30 : 40) + b * 18, p = pals[Math.floor(b * 2.99)]; g.fillStyle = mid ? "#c7b3a8" : "#a58472"; rr(g, x - 5, y, 10, H - y, 5); g.fill(); blob(g, x - rad * .55, y + 8, rad * .72, p[0], p[1]); blob(g, x + rad * .55, y + 4, rad * .75, p[0], p[1]); blob(g, x, y - rad * .35, rad, p[0], p[1]); }));
      g.fillStyle = lg(g, 270, H, mid ? "#c3e3d2" : "#8fc4a8", mid ? "#d3ece0" : "#a9d7bd"); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, (mid ? 292 : 305) + Math.sin(x / W * Math.PI * 12) * 9); g.lineTo(W, H); g.fill();
    }
    return c;
  }
  function soilTile() { const [c, g] = make(64, 64, 2), r = seeded(41); g.fillStyle = "#d4ab88"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) { const x = r() * 56 + 4, y = r() * 56 + 4, s = 2 + r() * 4; ell(g, x, y, s, s * .7, r() < .5 ? "#c39772" : "#e4c2a2", r()); } return c; }

  /* ----- 1.24.0: khu rừng giàu hơn ----- */
  function ancientSprite(v) {
    const [c, g] = make(300, 350, 1.5), cx = 150; g.translate(0, 20);
    g.fillStyle = lg(g, 90, 330, "#b99380", "#7d6073"); g.beginPath(); g.moveTo(cx - 34, 110); g.bezierCurveTo(cx - 22, 190, cx - 34, 262, cx - 96, 330); g.lineTo(cx - 50, 330); g.quadraticCurveTo(cx - 30, 300, cx - 14, 296); g.quadraticCurveTo(cx - 4, 312, cx + 2, 330); g.lineTo(cx + 40, 330); g.quadraticCurveTo(cx + 34, 308, cx + 52, 304); g.lineTo(cx + 98, 330); g.bezierCurveTo(cx + 34, 258, cx + 24, 180, cx + 34, 110); g.fill();
    ["M138 130Q132 210 142 270", "M162 150Q172 220 160 300", "M120 300Q132 250 128 220"].forEach(d => path(g, d, null, 3, "rgba(95,66,84,.45)"));
    ell(g, cx - 2, 214, 13, 18, "#5f4660"); ell(g, cx - 2, 218, 8, 12, v ? "#ffe9a8" : "#8d6f8a");
    path(g, "M150 150Q110 130 82 104M156 138Q200 118 224 90", null, 13, "#96746c");
    const pal = v ? [["#e4f5ea", "#7fb9a0"], ["#d9f0e6", "#6aa38f"]] : [["#efe8ff", "#9f8fd0"], ["#dff3ee", "#78b2a6"]];
    [[70, 96, 46, 0], [236, 86, 48, 0], [112, 58, 54, 1], [192, 52, 56, 0], [150, 94, 50, 1], [150, 34, 40, 0], [40, 128, 28, 1], [262, 124, 30, 1]].forEach(([x, y, r, k]) => blob(g, x, y, r, pal[k][0], pal[k][1]));
    path(g, "M62 128Q58 168 66 196M230 118Q238 160 228 182M104 108Q100 132 106 150", null, 2.6, "#6fa88c");
    [[64, 198], [58, 164], [228, 182], [235, 152], [106, 150]].forEach(([x, y], i) => ell(g, x, y, 5, 3, i % 2 ? "#a9d9bd" : "#f7b3c8", .5));
    return c;
  }
  function vineSprite() { const [c, g] = make(40, 120, 2); path(g, "M20 0Q8 30 22 56Q34 82 18 112", null, 3.2, "#6fa585"); [[14, 18, -1], [24, 40, 1], [27, 66, 1], [22, 90, -1], [17, 108, 1]].forEach(([x, y, s]) => ell(g, x + s * 7, y, 8, 4.4, s > 0 ? "#9fd3b3" : "#86c3a0", s * .6)); ell(g, 18, 114, 4, 4, "#f7b3c8"); return c; }
  function lilySprite() { const [c, g] = make(96, 34, 2); ell(g, 48, 20, 46, 12, "rgba(60,100,150,.25)"); path(g, "M4 14Q8 3 48 3Q90 3 92 14Q90 25 50 25L48 14L40 25Q6 24 4 14Z", lg(g, 3, 25, "#bfeaca", "#5fae7f"), 2, "#3f8560"); path(g, "M48 14L16 10M48 14L74 8M48 14L70 21", null, 1.2, "rgba(255,255,255,.6)"); for (let i = 0; i < 5; i++) ell(g, 76 + Math.cos(i * 1.26) * 6, 9 + Math.sin(i * 1.26) * 4, 5, 3.4, "#ffc1d4", i * 1.26); ell(g, 76, 9, 3, 2.4, "#ffe27a"); return c; }
  function leverSprite(on) { const [c, g] = make(56, 60, 2); if (on) ell(g, 28, 26, 26, 26, rg(g, 34, 34, 30, "rgba(180,255,220,.8)", "rgba(180,255,220,0)")); g.fillStyle = lg(g, 40, 60, "#d9d3e8", "#847aa2"); rr(g, 10, 42, 36, 18, 7); g.fill(); ell(g, 28, 43, 14, 5, "#6a5f8a"); g.save(); g.translate(28, 43); g.rotate(on ? .62 : -.62); g.fillStyle = "#a9754f"; rr(g, -3.5, -30, 7, 30, 3); g.fill(); ell(g, 0, -32, 9, 9, rg(g, 3, -29, 10, "#fff", on ? "#5fd3a4" : "#b79bf0")); g.restore(); ell(g, 15, 44, 7, 3.4, "#93ccab"); return c; }
  function crystalSprite() { const [c, g] = make(30, 38, 3); path(g, "M15 2L27 13L22 33L15 37L8 33L3 13Z", lg(g, 2, 37, "#eefcff", "#8fd0ef", "#8f7fd8"), 1.6, "#5d6fb0"); path(g, "M3 13H27M15 2L10 13L15 37L20 13Z", null, 1, "rgba(255,255,255,.85)"); return c; }
  function shardSprite() { const [c, g] = make(34, 36, 3); path(g, "M18 2L31 15L24 22L28 33L12 28L3 17L11 14Z", lg(g, 2, 33, "#fff7d6", "#ffc4dc", "#b9a6f0"), 1.6, "#8a6bb8"); path(g, "M18 2L15 16L24 22M15 16L3 17", null, 1, "rgba(255,255,255,.9)"); ell(g, 14, 10, 2.6, 2.6, "#fff"); return c; }
  function scrollSprite() { const [c, g] = make(38, 32, 3); g.fillStyle = lg(g, 4, 28, "#fff6e0", "#e8d3a8"); rr(g, 6, 6, 26, 20, 3); g.fill(); [4, 28].forEach(x => { g.fillStyle = lg(g, 2, 30, "#c99b80", "#8f6a55"); rr(g, x, 2, 6, 28, 3); g.fill(); }); path(g, "M13 12h12M13 16h10M13 20h12", null, 1.4, "#8a6bb8"); ell(g, 26, 24, 4, 4, "#e5637f"); return c; }
  function specialSprite(id) {
    const [c, g] = make(40, 40, 3);
    if (id === "acorn") { ell(g, 20, 25, 11, 13, rg(g, 20, 25, 14, "#fff1b0", "#e2a428")); path(g, "M7 19Q8 7 20 7Q32 7 33 19Q20 24 7 19Z", lg(g, 7, 22, "#c99b80", "#8a5f48"), 1.4, "#6d4936"); path(g, "M20 7Q20 3 24 2", null, 2.4, "#6d4936"); }
    else if (id === "feather") { path(g, "M8 34Q6 14 30 4Q36 22 14 30Z", lg(g, 4, 34, "#ffffff", "#bcd2ff"), 1.4, "#6e7fbf"); path(g, "M6 37Q16 24 28 8M15 26l-6-3M19 21l-6-4M20 24l8-2M24 18l7-3", null, 1.2, "#6e7fbf"); }
    else if (id === "clover") { path(g, "M20 22Q22 32 28 37", null, 2.4, "#4f9a6c"); for (let i = 0; i < 4; i++) { g.save(); g.translate(20, 19); g.rotate(i * Math.PI / 2 + .785); path(g, "M0 0C-12 -4 -11 -17 -4 -16L0 -12L4 -16C11 -17 12 -4 0 0Z", lg(g, -16, 0, "#c9f2d4", "#5fae7f"), 1.2, "#3f8560"); g.restore(); } }
    else { path(g, "M9 28Q9 8 20 8Q31 8 31 28Z", lg(g, 8, 28, "#fff6bd", "#e8a62b"), 1.6, "#a87b1f"); rr(g, 6, 27, 28, 5, 2); g.fillStyle = "#f2c94c"; g.fill(); ell(g, 20, 35, 3.4, 3.4, "#a87b1f"); ell(g, 20, 6, 3, 3, "#a87b1f"); ell(g, 15, 15, 3, 5, "rgba(255,255,255,.7)", .4); }
    return c;
  }
  function carrotSprite() { const [c, g] = make(30, 38, 3); path(g, "M15 12Q6 6 7 1Q13 3 15 10Q16 1 22 1Q22 7 17 11Q24 7 27 10Q22 15 16 14Z", "#7fc29c", 1, "#4f9a6c"); path(g, "M8 14Q15 9 23 14Q21 28 14 37Q9 27 8 14Z", lg(g, 10, 37, "#ffc07a", "#ea7a35"), 1.4, "#b5581f"); path(g, "M11 20h6M13 27h5", null, 1.2, "#c8642a"); return c; }
  function letterSprite() { const [c, g] = make(34, 26, 3); g.fillStyle = lg(g, 2, 24, "#fffdf6", "#f1e2c2"); rr(g, 2, 3, 30, 21, 3); g.fill(); path(g, "M3 5L17 15L31 5", null, 1.6, "#a98f62"); ell(g, 17, 15, 4.4, 4.4, "#e5637f"); return c; }
  function boardSprite() { const [c, g] = make(76, 78, 2); g.fillStyle = lg(g, 40, 78, "#c99b80", "#8f6a55"); rr(g, 33, 44, 10, 34, 4); g.fill(); g.fillStyle = lg(g, 4, 52, "#f6eddc", "#d3bf9b"); rr(g, 4, 6, 68, 44, 11); g.fill(); g.lineWidth = 2.4; g.strokeStyle = "#8f7a5c"; g.stroke(); [[13, 14], [63, 14], [13, 42], [63, 42]].forEach(([x, y]) => ell(g, x, y, 2, 2, "#8f7a5c")); ell(g, 16, 7, 11, 4.4, "#9bd2ae"); ell(g, 58, 6, 8, 3.4, "#9bd2ae"); return c; }
  function forkSprite() { const [c, g] = make(104, 104, 2); g.fillStyle = lg(g, 20, 104, "#c99b80", "#8f6a55"); rr(g, 47, 12, 9, 92, 4); g.fill(); const plank = (y, d, text, fill) => { path(g, d, fill, 2, "#8f7a5c"); g.fillStyle = "#4a3d6b"; g.font = "700 12px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 50, y); }; plank(26, "M12 16H80L96 8L90 26L82 36H12Z", "Khó, nhiều đồ", "#ffe3ec"); plank(52, "M14 42H84L98 52L84 62H14Z", "Đường dễ", "#e3f5e8"); return c; }
  function objectSprite(id) {
    const [c, g] = make(44, 44, 3);
    if (id === "w-ringo") { path(g, "M22 13Q8 4 5 20Q4 36 15 40Q19 41 22 38Q25 41 29 40Q40 36 39 20Q36 4 22 13Z", rg(g, 22, 25, 20, "#ffc0b8", "#df4c55"), 1.6, "#a83442"); path(g, "M22 13Q21 6 25 3", null, 2.4, "#7c5237"); ell(g, 30, 7, 6, 3, "#7fc29c", -.4); }
    else if (id === "w-hana") { path(g, "M22 42Q20 32 22 24", null, 3, "#4f9a6c"); ell(g, 15, 34, 7, 3.4, "#8cc6a0", .5); for (let i = 0; i < 6; i++) ell(g, 22 + Math.cos(i * 1.047) * 9, 17 + Math.sin(i * 1.047) * 9, 7.4, 7.4, "#ff9fb8"); ell(g, 22, 17, 6, 6, "#ffe27a"); }
    else if (id === "w-kasa") { path(g, "M3 21Q8 3 22 3Q36 3 41 21Q35 17 29 21Q25 17 22 21Q18 17 15 21Q9 17 3 21Z", lg(g, 3, 22, "#c9b6ff", "#7a66c4"), 1.6, "#4f3f93"); path(g, "M22 20V35Q22 41 16 40Q13 39 14 36", null, 2.8, "#7c5237"); }
    else if (id === "w-hon") { g.fillStyle = lg(g, 7, 39, "#8fd0ef", "#4f86c2"); rr(g, 8, 6, 29, 34, 4); g.fill(); g.fillStyle = "#fffdf6"; rr(g, 12, 9, 22, 28, 2); g.fill(); g.fillStyle = "#6fb0dd"; rr(g, 8, 6, 8, 34, 3); g.fill(); path(g, "M20 16h10M20 21h10M20 26h7", null, 1.4, "#8a80a8"); }
    else if (id === "w-tamago") { ell(g, 22, 24, 13, 17, rg(g, 22, 24, 18, "#ffffff", "#f0d9b8")); g.lineWidth = 1.6; g.strokeStyle = "#b99770"; g.stroke(); ell(g, 17, 15, 3, 5, "rgba(255,255,255,.9)", .4); }
    else { path(g, "M5 23Q16 6 32 19L41 11Q39 23 41 34L32 27Q16 40 5 23Z", lg(g, 8, 38, "#bfe6ff", "#4f9ac9"), 1.6, "#2f6d97"); ell(g, 13, 20, 2.4, 2.4, "#302a43"); path(g, "M20 16Q25 23 20 31", null, 1.4, "#2f6d97"); }
    return c;
  }
  /* Thỏ Momo và sóc Kuri: khung 0 đứng, khung 1 vẫy tay */
  function npcSprite(kind, f) {
    const [c, g] = make(64, 76, 3), line = kind === "momo" ? "#9a7488" : "#8a5a38", body = kind === "momo" ? ["#ffffff", "#eaddea"] : ["#f0bd8a", "#c9834f"];
    ell(g, 32, 72, 18, 4, "rgba(48,42,67,.2)");
    if (kind === "momo") [[22, -.22], [42, .22]].forEach(([x, a], i) => { ell(g, x, 18 - (f && i ? 2 : 0), 7, 18, rg(g, x, 18, 18, body[0], body[1]), a); g.lineWidth = 1.6; g.strokeStyle = line; g.stroke(); ell(g, x, 19, 3, 12, "#f7b3c8", a); });
    else { path(g, "M44 66Q66 66 61 40Q58 20 44 24Q54 32 50 42Q44 50 42 56Z", lg(g, 20, 66, "#e8a870", "#a96436"), 1.6, line); [[21, 25], [41, 25]].forEach(([x, y]) => path(g, `M${x - 5} ${y + 5}L${x} ${y - 9}L${x + 6} ${y + 4}Z`, body[1], 1.6, line)); }
    ell(g, 32, 56, 16, 15, rg(g, 32, 56, 18, body[0], body[1])); g.lineWidth = 1.6; g.strokeStyle = line; g.stroke();
    ell(g, 32, 38, 17, 15, rg(g, 32, 38, 19, body[0], body[1])); g.stroke();
    ell(g, 32, 61, 9, 8, kind === "momo" ? "#fff6fa" : "#ffe3c4");
    [25, 39].forEach(x => { if (f) path(g, `M${x - 3.4} 37Q${x} 32 ${x + 3.4} 37`, null, 2, EYE); else { ell(g, x, 36, 2.6, 3.4, EYE); ell(g, x + .9, 34.8, 1, 1.1, "#fff"); } ell(g, x + (x < 32 ? -4 : 4), 42.5, 3.4, 2.2, "rgba(238,127,159,.55)"); });
    ell(g, 32, 41, 2.2, 1.6, kind === "momo" ? "#e5637f" : "#6d4936"); path(g, "M28.5 44.5Q32 48 35.5 44.5", null, 1.4, EYE);
    ell(g, 19, 55, 4.4, 5.4, body[1]); ell(g, f ? 49 : 45, f ? 42 : 55, 4.4, 5.4, body[1]); [24, 40].forEach(x => ell(g, x, 69, 7, 4, body[1]));
    if (kind === "momo") { path(g, "M19 49Q32 56 45 49L44 54Q32 61 20 54Z", "#ff9fb8", 1.4, "#b84862"); }
    else { rr(g, 22, 49, 20, 5, 2.5); g.fillStyle = "#7fc29c"; g.fill(); g.lineWidth = 1.4; g.strokeStyle = "#3f8560"; g.stroke(); }
    return c;
  }
  function pillarSprite(h) { const [c, g] = make(46, h, 2); g.fillStyle = lg(g, 0, h, "#e3deef", "#9a91b6"); rr(g, 10, 16, 26, h - 18, 4); g.fill(); rr(g, 4, h - 12, 38, 12, 4); g.fill(); path(g, "M6 14L16 3L24 12L33 6L41 18H6Z", "#cfc8e2", 1.4, "#8a80a8"); path(g, `M17 22V${h - 16}M29 22V${h - 16}`, null, 1.6, "rgba(120,110,160,.5)"); path(g, `M12 ${h * .4}q9 5 4 13q8 6 1 15`, null, 2.4, "#7fb899"); ell(g, 12, h * .4, 5, 3, "#9bd2ae"); return c; }
  /* cổ thụ nằm sau: pha mờ và thu đúng cỡ vẽ ngay từ đầu để mỗi khung chỉ việc dán */
  const faded = src => { const [c, g] = make(264, 308, 1.5); g.globalAlpha = .78; g.drawImage(src, 0, 0, 264, 308); return c; };
  const treasures = () => ({crystal: crystalSprite(), shard: shardSprite(), scroll: scrollSprite(), special: Object.fromEntries(JP.data.forest.collection.special.map(c => [c[0], specialSprite(c[0])]))});
  function build(set) {
    const A = {pig: sheet(2), far: layer("far"), mid: layer("mid"), near: layer("near"), soil: soilTile(),
      trees: [treeSprite("sakura", 190), treeSprite("mint", 215), treeSprite("lav", 170)], bush: bushSprite(), flowers: ["#ff9fb8", "#ffffff", "#c9b6ff", "#ffd36e"].map(flowerSprite),
      mushroom: mushroomSprite(), lantern: [lanternSprite(false), lanternSprite(true)], coin: coinSprite(), stone: stoneSprite(), plinth: plinthSprite(), altar: altarSprite(), tablet: tabletSprite(set),
      chest: [0, 1, 2].map(chestSprite), torii: toriiSprite(), butterflies: ["#ffb3c8", "#bda9f5", "#ffe08a"].map(butterflyFrames), gold: butterflyFrames("#ffc93c"), jpf: JPF,
      ancient: [ancientSprite(0), ancientSprite(1)].map(faded), vine: vineSprite(), lily: lilySprite(), lever: [leverSprite(false), leverSprite(true)], carrot: carrotSprite(), letter: letterSprite(), board: boardSprite(), fork: forkSprite(),
      npc: {momo: [npcSprite("momo", 0), npcSprite("momo", 1)], kuri: [npcSprite("kuri", 0), npcSprite("kuri", 1)]}, objects: Object.fromEntries(JP.data.forest.objects.map(id => [id, objectSprite(id)])), pillars: [pillarSprite(84), pillarSprite(56)],
      ...treasures()};
    const r = seeded(977);
    A.deco = []; for (let x = 60; x < 6560; x += 108 + r() * 90) A.deco.push({x, kind: r() < .26 ? "tree" : r() < .5 ? "bush" : "flower", v: Math.floor(r() * 12), s: .75 + r() * .35});
    return A;
  }
  /* hình dùng chung cho các khu khác */
  const parts = {coin: coinSprite, chest: chestSprite, lever: leverSprite, plinth: plinthSprite, board: boardSprite, butterflies: butterflyFrames, crystal: crystalSprite, scroll: scrollSprite, letter: letterSprite, lantern: lanternSprite, shard: shardSprite};
  return {build, treasures, npcSprite, parts, mochi, ANIM, sheet, make, lg, rg, ell, rr, path, seeded, JPF};
})();
