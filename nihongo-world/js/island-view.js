/* Katakana Island: bộ vẽ cảnh biển đảo và phần riêng của khu. Khung màn chơi dùng chung ở area-view.js. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, F = JP.island, A = JP.forestArt, IA = JP.islandArt, Snd = JP.forestAudio, Fx = JP.forestFx, P = JP.piggy, Water = JP.water, D = F.D;
  const {PW, PH} = F;
  const JA = {auto: "Theo tiến độ của bạn", starter: "Chỉ カ メ ラ", listen: "Thử thách: chỉ nghe", recall: "Thử thách: tự nhớ"};
  const itemName = it => { if (it.kind === "crystal") return "Ngọc vụn"; if (it.kind === "scroll") { const c = D.collection.scroll.find(q => q[0] === it.id), v = C.vocab[c[1]]; return `Cuộn giấy ${v.reading} (${v.ro}) – ${v.vi}`; } const c = D.collection.treasure.find(q => q[0] === it.id); return c ? c[1] : "Món đồ"; };

  /* ================= Vẽ ================= */
  /* trời của từng đoạn: [đỉnh, giữa, chân trời]; chuyển dần theo vị trí */
  const SKY = [["#46c1ea", "#b3ecef", "#ffc487"], ["#2fb2ee", "#9fe8f4", "#fff0c2"], ["#58c4de", "#d3efd8", "#ffd98c"], ["#3b9ab4", "#8ed2cc", "#ffe3b2"], ["#4f9fe6", "#ffd0a8", "#ff9a68"]];
  const SKY_X = [450, 1660, 3100, 4340, 5740], SKY_LIT = ["#3a78cf", "#ffae86", "#ffe79a"];
  const mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
  function skyAt(x) { let i = 0; while (i < SKY_X.length - 1 && x > SKY_X[i + 1]) i++; const j = Math.min(i + 1, SKY_X.length - 1), k = i === j ? 0 : Math.max(0, Math.min(1, (x - SKY_X[i]) / (SKY_X[j] - SKY_X[i]))); return SKY[i].map((c, n) => mix(c, SKY[j][n], k)); }
  const SHORES = [900, 1500, 1640, 2420, 4800, 4880];

  function painter(screen, art) {
    let ctx = screen;
    const {lg, rg, ell, rr, path, make} = A, blocks = {}, glows = {}, RES = 1.5;
    const tiles = {sand: ctx.createPattern(art.sand, "repeat"), wet: ctx.createPattern(art.wet, "repeat")};
    const img = (c, x, y, w, h) => ctx.drawImage(c, x, y, w, h);
    const text = (t, x, y, size, color = "#33405c") => { ctx.font = `700 ${size}px ${art.jpf}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(t, x, y); };
    const line = (x0, y0, x1, y1, color, w = 1.5) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    const glowSprite = color => glows[color] || (glows[color] = (() => { const [c, g] = make(64, 64); const k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, color); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return c; })());
    const glow = (x, y, r, color, alpha = 1) => { const was = ctx.globalAlpha; ctx.globalAlpha = was * Math.max(0, Math.min(1, alpha)); ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = was; };
    const block = (key, w, h, paint) => blocks[key] || (blocks[key] = (() => { const [c, g] = make(w, h, RES); paint(g); return c; })());
    const stamp = (c, x, y) => ctx.drawImage(c, x, y, c.width / RES, c.height / RES);
    const tileLayer = (c, camX, k, y, vw) => { const w = 960; let x = -((camX * k) % w); if (x > 0) x -= w; for (; x < vw; x += w) ctx.drawImage(c, Math.floor(x), y, w + 1, 340); };
    const cloud = block("cloud", 130, 66, g => { [[34, 40, 24], [62, 28, 27], [92, 40, 22], [62, 46, 24], [14, 48, 13], [114, 49, 12]].forEach(([x, y, r]) => ell(g, x, y, r, r * .82, rg(g, x, y - 6, r * 1.3, "#ffffff", "#e6f7fb"))); g.fillStyle = "rgba(255,214,176,.55)"; rr(g, 16, 54, 96, 6, 3); g.fill(); });
    const tile = {sand: null, wet: null};
    function terrain(s) {
      const w = Math.round(s.x1 - s.x0), kind = IA.KIND[s.n] || "pier";
      stamp(block(kind + w, w + 24, 66, g => { g.translate(12, 10); g.save(); g.shadowColor = "rgba(20,70,95,.3)"; g.shadowBlur = 7; g.shadowOffsetY = 5; IA.TERRAIN[kind](g, w); g.restore(); }), s.x0 - 12, s.y - 10);
    }
    function ground(name, x0, x1, top) {
      const w = x1 - x0, kind = IA.GROUND_KIND[name];
      stamp(block("g" + name, w + 24, 190, g => { g.translate(12, 16); const t = {sand: g.createPattern(art.sand, "repeat"), wet: g.createPattern(art.wet, "repeat")}; IA.GROUND[kind](g, w, 168, t); }), x0 - 12, top - 16);
    }
    function sea(x0, x1, y, bottom, now, tone) {
      const c = tone === "front" ? ["rgba(70,205,214,.62)", "rgba(24,126,178,.92)"] : tone === "pool" ? ["rgba(120,236,224,.72)", "rgba(36,142,160,.78)"] : ["rgba(112,222,226,.92)", "rgba(46,166,198,.95)"];
      ctx.fillStyle = lg(ctx, y, y + 80, c[0], c[1]); ctx.beginPath(); ctx.moveTo(x0, bottom); for (let x = x0; x <= x1 + 12; x += 12) ctx.lineTo(Math.min(x, x1), y + Math.sin(x / 29 + now / 380) * 3 + Math.sin(x / 71 - now / 620) * 2); ctx.lineTo(x1, bottom); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const yy = y + Math.sin(x / 29 + now / 380) * 3 + Math.sin(x / 71 - now / 620) * 2; ctx[x === x0 ? "moveTo" : "lineTo"](x, yy); } ctx.stroke();
      ctx.fillStyle = "rgba(255,246,221,.7)"; for (let x = Math.floor(x0 / 64) * 64; x < x1; x += 64) { const k = (now / 30) % 64, n = Math.abs(x / 64) % 3; if (x + k > x0 && x + k < x1 - 16) { rr(ctx, x + k, y + 12 + n * 9, 16 - n * 3, 2.2, 1.1); ctx.fill(); } }
    }
    function foam(x, now, calm) { for (let i = 0; i < 5; i++) { const k = calm ? .5 : (now / 900 + i * .21) % 1; ell(ctx, x + (i - 2) * 8, 441 + Math.sin(now / 240 + i) * 2.4, 5 + k * 5, 2.6 + k * 2, `rgba(255,255,255,${.85 - k * .5})`); } if (!calm) for (let i = 0; i < 3; i++) { const k = (now / 700 + i / 3) % 1; ell(ctx, x - 12 + i * 12, 438 - Math.sin(k * Math.PI) * 17, 2, 2, "rgba(255,255,255,.9)"); } }
    function current(x, y, dir, now) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; for (let i = 0; i < 3; i++) { const k = (now / 900 + i / 3) % 1, px = x + dir * (k * 62 - 31); ctx.globalAlpha = Math.sin(k * Math.PI) * .9; ctx.beginPath(); ctx.moveTo(px - dir * 5, y - 5); ctx.lineTo(px + dir * 3, y); ctx.lineTo(px - dir * 5, y + 5); ctx.stroke(); } ctx.globalAlpha = 1; }
    function symbol(x, y, value, now, calm, isWord) {
      const f = calm ? 0 : Math.sin(now / 430 + x) * 2.6;
      glow(x, y - 33 + f, 40, "rgba(255,244,210,.95)", .6); img(art.tile, x - 29, y - 60 + f, 58, 60);
      text(value, x, y - 34 + f, isWord ? (value.length > 3 ? 12 : 15) : 26);
    }
    /* cảnh vật trang trí theo đoạn: vẽ nhạt hơn, không có viền sáng của mặt đứng được */
    function scenery(w, now, calm, seen) {
      const sway = (x, k = .022) => calm ? 0 : Math.sin(now / 1250 + x) * k;
      const palm = (x, y, i, s = 1) => { if (!seen(x - 110, x + 110)) return; const c = art.palms[i], wd = c.width / 1.5 * s, ht = c.height / 1.5 * s; ctx.save(); ctx.translate(x, y + 5); ctx.rotate(sway(x)); img(c, -wd / 2, -ht, wd, ht); ctx.restore(); };
      const put = (c, x, y, wd, ht, alpha = 1, tilt = 0) => { if (!seen(x - wd, x + wd)) return; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(tilt); img(c, -wd / 2, -ht, wd, ht); ctx.restore(); };
      /* thuyền buồm ngoài khơi */
      [[1080, 0, .85], [2080, 1, 1], [650, 1, .55], [5580, 0, .75], [4760, 1, .55]].forEach(([x, i, s]) => put(art.boats[i], x, 434 + (calm ? 0 : Math.sin(now / 700 + x) * 3), 90 * s, 96 * s, .88, sway(x, .05)));
      /* bãi biển */
      palm(48, 400, 0); palm(150, 400, 2, .8); palm(452, 400, 1); palm(612, 400, 2, .9);
      put(art.umbrella, 372, 403, 76, 80, .92); put(art.starfish[0], 118, 405, 22, 20); put(art.starfish[1], 418, 407, 18, 17); put(art.coral[1], 300, 404, 30, 26, .9);
      if (seen(620, 900)) { for (let x = 668; x <= 884; x += 72) { line(x, 400, x, 356, "#8a5c40", 5); ell(ctx, x, 354, 5, 5, "#ffd9a0"); if (!calm) glow(x, 354, 16, "rgba(255,214,140,.9)", .7); if (x < 884) { ctx.strokeStyle = "#c9a05f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 366); ctx.quadraticCurveTo(x + 36, 380 + sway(x, 3), x + 72, 366); ctx.stroke(); } } }
      /* vịnh: thùng, phao trôi xa */
      [[1060, 0], [1330, 1], [2020, 0], [2300, 1]].forEach(([x, i]) => { if (!seen(x - 30, x + 30)) return; const y = 436 + (calm ? 0 : Math.sin(now / 540 + x) * 3); ctx.globalAlpha = .8; if (i) { line(x, y, x, y - 30, "#8a5c40", 3); ctx.fillStyle = "#ff8a70"; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 18, y - 24); ctx.lineTo(x, y - 18); ctx.fill(); ell(ctx, x, y, 11, 8, "#fff3d4"); ell(ctx, x, y - 2, 11, 3, "#e4604c"); } else { ctx.save(); ctx.translate(x, y - 6); ctx.rotate(sway(x, .14)); ctx.fillStyle = "#c98a55"; rr(ctx, -13, -13, 26, 24, 3); ctx.fill(); line(-9, -9, 9, 7, "#7c4a2c", 2.4); line(9, -9, -9, 7, "#7c4a2c", 2.4); ctx.restore(); } ctx.globalAlpha = 1; });
      /* xác tàu đắm: cột buồm gãy, buồm rách */
      if (seen(1450, 2380)) { line(1512, 306, 1496, 214, "#7c5238", 7); line(1470, 234, 1540, 228, "#7c5238", 4); ctx.fillStyle = "rgba(255,246,226,.82)"; ctx.beginPath(); ctx.moveTo(1476, 237); ctx.lineTo(1536, 232); ctx.lineTo(1526, 270 + sway(1500, 4)); ctx.lineTo(1514, 258); ctx.lineTo(1500, 278); ctx.lineTo(1490, 260); ctx.closePath(); ctx.fill(); [[2148, 180, 2162, 424], [2294, 280, 2286, 424], [2128, 180, 2110, 424]].forEach(([a, b, c, d]) => line(a, b + 8, c, d, "rgba(110,72,48,.8)", 6)); line(2122, 240, 2300, 340, "rgba(201,160,95,.75)", 2); }
      /* di tích */
      put(art.arch, 2536, 404, 150, 150, .8); put(art.arch, 3480, 404, 118, 118, .68);
      [[2465, 0, 150], [2905, 1, 96], [3112, 2, 120], [3235, 1, 96], [3712, 0, 150]].forEach(([x, i, h]) => put(art.columns[i], x, 403, 50, h, .86));
      palm(2432, 400, 1, .72); palm(3772, 400, 2, .75);
      [[2650, 320, 400], [2832, 250, 400], [3446, 320, 400], [3598, 250, 400]].forEach(([x, a, b]) => { if (seen(x - 30, x + 30)) { ctx.globalAlpha = .5; ctx.fillStyle = "#c49a6a"; rr(ctx, x - 9, a + 22, 18, b - a - 20, 3); ctx.fill(); ctx.globalAlpha = 1; } });
      [[2560, 2], [2745, 0], [3030, 1], [3660, 2]].forEach(([x, i]) => put(art.coral[i], x, 404, 34, 30, .85));
      /* mỏm đá hải đăng: lan can dây, cờ thủy thủ */
      if (seen(4880, 6260)) { for (let x = 4920; x <= 6200; x += 84) { line(x, 400, x, 372, "rgba(138,92,64,.85)", 4); if (x < 6180) { ctx.strokeStyle = "rgba(201,160,95,.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 376); ctx.quadraticCurveTo(x + 42, 388, x + 84, 376); ctx.stroke(); } } }
      [[4952, 0], [5748, 1], [5900, 2], [6098, 0], [6540, 1]].forEach(([x, i]) => put(art.flags[i], x, 402, 40, 70, 1, sway(x, .08)));
      palm(5790, 400, 2, .78); palm(6548, 400, 0, .8);
    }
    function npcDraw(w, n, now, calm) {
      const y = F.groundY(n.s), want = w.quests.some(q => { const s = F.qStep(q); return s && (s.type === "talk" || s.type === "give") && s.npc === n.id; }), party = w.lamp.placed === 3;
      const near = Math.abs(w.p.x + PW / 2 - n.x) < 90, cheer = party || (near && w.quests.some(q => q.st.done)), beat = Math.floor((now + n.x * 7) / 380);
      const frame = cheer ? (calm || beat % 3 ? 2 : 0) : calm ? 0 : want ? (beat % 4 < 2 ? 1 : 0) : beat % 11 === 0 ? 1 : 0, hop = calm ? 0 : cheer ? -Math.abs(Math.sin(now / 190 + n.x)) * 13 : Math.sin(now / 520 + n.x) * 1.4;
      ctx.save(); ctx.translate(n.x, y + 3 + hop); if (w.p.x + PW / 2 < n.x - 20 && n.id !== "kai") ctx.scale(-1, 1); img(art.npc[n.id][frame], -33, -68, 66, 69); ctx.restore();
      if (want) { const by = y - 80 + (calm ? 0 : Math.sin(now / 240) * 3); glow(n.x, by, 20, "rgba(255,235,120,.95)"); ell(ctx, n.x, by, 10, 10, "#ff8a4a"); ctx.fillStyle = "#fff"; rr(ctx, n.x - 1.7, by - 6.4, 3.4, 8, 1.7); ctx.fill(); ell(ctx, n.x, by + 5, 2, 2, "#fff"); }
    }
    const carried = w => { const q = w.quests.find(q => { const s = F.qStep(q); return s && s.type === "give"; }); if (!q) return null; return q.id === "find" ? art.anchor : q.id === "deliver" ? art.letter : q.id === "treasure" ? art.icons.pearl1 : art.board; };

    return function draw(w, v, now) {
      const {vw, vh, camX, camY, calm, fx} = v, p = w.p, lit = w.lamp.placed === 3, t = calm ? 0 : now, shine = lit ? Math.min(1, v.winT / 2.5) : 0;
      const tall = vh > vw * 1.2, groundOn = 400 - camY, hy = tall ? Math.max(vh * .2, Math.min(vh * .5, vh * .33 + (groundOn - vh * .66) * .45)) : Math.max(vh * .26, Math.min(vh * .72, vh * .47 + (groundOn - vh * .67) * .45));
      let sky = skyAt(camX + vw / 2); if (lit) sky = sky.map((c, i) => mix(c, SKY_LIT[i], shine * .85));
      if (w.weather === "fireflies" && !lit) sky = sky.map((c, i) => mix(c, ["#2f6f9e", "#ff9d78", "#ffc27a"][i], .55));
      ctx.fillStyle = lg(ctx, 0, hy, sky[0], sky[1], sky[2]); ctx.fillRect(0, 0, vw, hy + 2);
      const sunX = vw * .74, sunY = hy - (w.weather === "fireflies" || lit ? 28 : 78);
      glow(sunX, sunY, 105, "rgba(255,236,170,.95)", .9); ell(ctx, sunX, sunY, 27, 27, "#fff3c4");
      if (!calm) { ctx.fillStyle = "rgba(255,250,220,.13)"; for (let i = 0; i < 4; i++) { const a = .5 + i * .52 + Math.sin(now / 3000 + i) * .05; ctx.beginPath(); ctx.moveTo(sunX, sunY); ctx.lineTo(sunX + Math.cos(a) * 520 - 26, sunY + Math.sin(a) * 520); ctx.lineTo(sunX + Math.cos(a) * 520 + 26, sunY + Math.sin(a) * 520); ctx.fill(); } }
      if (w.weather === "rain" || lit) Fx.sky(ctx, "rain", vw, vh, false);
      for (let i = 0; i < 6; i++) { const s = .55 + (i % 3) * .24, x = ((i * 217 - camX * (.04 + (i % 3) * .03) + (calm ? 0 : now / (110 + i * 20))) % (vw + 260) + vw + 260) % (vw + 260) - 130, y = hy - 215 + (i * 67) % 150; ctx.globalAlpha = .95; img(cloud, x, y, 130 * s, 66 * s); ctx.globalAlpha = 1; }
      /* biển xa, đảo, vách đá: ba lớp trượt khác nhau */
      tileLayer(art.far, camX, .07, hy - 250, vw);
      ctx.fillStyle = lg(ctx, hy + 88, vh, "#2fa9c4", "#1f87ac"); ctx.fillRect(0, hy + 88, vw, Math.max(0, vh - hy - 88));
      if (!calm) for (let i = 0; i < 14; i++) { const x = ((i * 91 - camX * .1) % vw + vw) % vw, y = hy + 4 + (i * 23) % 60; ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(now / 420 + i * 1.7)); ctx.fillStyle = "#fffbe6"; rr(ctx, x, y, 3 + i % 5 * 2, 1.8, 1); ctx.fill(); ctx.globalAlpha = 1; }
      tileLayer(art.mid, camX, .2, hy + 40 - 300, vw);
      for (let k = 0; k < 2; k++) { const y = hy + 62 + k * 34; ctx.fillStyle = k ? "rgba(34,148,184,.85)" : "rgba(86,198,214,.8)"; ctx.beginPath(); ctx.moveTo(0, vh); for (let x = 0; x <= vw + 16; x += 16) ctx.lineTo(x, y + Math.sin((x + camX * (.28 + k * .14)) / (38 + k * 12) + t / (560 - k * 90)) * (4 + k * 2)); ctx.lineTo(vw, vh); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 7; i++) { const x = ((i * 173 - camX * (.28 + k * .14) + t / (40 - k * 12)) % (vw + 60) + vw + 60) % (vw + 60) - 30; rr(ctx, x, y + 9 + (i % 3) * 5, 22, 2, 1); ctx.fill(); } }
      /* khung dọc: thêm một dãy đảo gần hơn, thuyền và sóng lấp khoảng giữa chân trời và mặt đất */
      if (tall) { ctx.globalAlpha = .93; tileLayer(art.mid, camX + 1450, .33, groundOn - 372, vw); ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const x = ((i * 171 + 60 - camX * .3 + (calm ? 0 : now / (210 + i * 40))) % (vw + 120) + vw + 120) % (vw + 120) - 60, y = hy + 70 + i * 31 + (calm ? 0 : Math.sin(now / 640 + i) * 2); if (y < groundOn - 40) ctx.drawImage(art.boats[i % 2], x, y - 40, 34 + i * 6, 36 + i * 7); }
        for (let k = 0; k < 3; k++) { const y = groundOn - 92 + k * 24; if (y < hy + 80) continue; ctx.fillStyle = `rgba(${40 + k * 14},${154 + k * 16},${188 + k * 10},.8)`; ctx.beginPath(); ctx.moveTo(0, vh); for (let x = 0; x <= vw + 14; x += 14) ctx.lineTo(x, y + Math.sin((x + camX * (.4 + k * .1)) / (30 + k * 9) + t / (500 - k * 70)) * (4 + k)); ctx.lineTo(vw, vh); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 5; i++) { const x = ((i * 131 + k * 47 - camX * (.4 + k * .1) + t / (38 - k * 8)) % (vw + 60) + vw + 60) % (vw + 60) - 30; rr(ctx, x, y + 9 + (i % 2) * 6, 19, 1.8, 1); ctx.fill(); } } }
      ctx.globalAlpha = .75; tileLayer(art.near, camX, .46, tall ? Math.max(hy + 126 - 322, groundOn - 292) : hy + 126 - 322, vw); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(-Math.round(camX * 2) / 2, -Math.round(camY * 2) / 2);
      const seen = (x0, x1) => x1 > camX - 160 && x0 < camX + vw + 160, bottom = camY + vh + 12;
      sea(camX - 20, camX + vw + 20, 428, bottom, t, "back");
      if (seen(3800, 4720)) {
        ctx.drawImage(art.cave, 3820, -340, 840, 760);
        const [x0, x1] = D.tide.pool, py = Water.poolY(w, D.tide, w.t);
        /* vệt ướt trên vách ghi lại mực nước cao nhất */
        { const [, , low, high] = D.tide.pool; if (py > high + 6) { ctx.fillStyle = lg(ctx, high, py, "rgba(10,40,52,.05)", "rgba(10,40,52,.34)"); ctx.fillRect(x0 + 8, high, x1 - x0 - 16, py - high); ctx.strokeStyle = "rgba(190,245,235,.38)"; ctx.lineWidth = 1.5; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(x0 + 10, high); ctx.lineTo(x1 - 10, high); ctx.stroke(); ctx.setLineDash([]); } }
        sea(x0, x1, py, 398, t, "pool");
        /* ánh nước hắt lên vách: các mắt lưới sáng đổi dần */
        if (!calm) { ctx.strokeStyle = "rgba(150,255,232,.9)"; ctx.lineWidth = 1.3; for (let i = 0; i < 22; i++) { const x = x0 + 22 + (i * 83) % (x1 - x0 - 70), y = py - 18 - (i * 37) % 120, q = Math.sin(now / 610 + i * 1.3); ctx.globalAlpha = Math.max(0, q) * .42 * (1 - (py - y) / 170); const r = 8 + 4 * Math.sin(now / 480 + i); ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - 3, y - r * .7, x + r * .6, y - 2); ctx.quadraticCurveTo(x + r, y + r * .55, x - 2, y + r * .45); ctx.quadraticCurveTo(x - r * .8, y + 3, x - r, y); ctx.stroke(); } ctx.globalAlpha = 1;
          /* giọt rơi từ thạch nhũ và gợn nơi giọt chạm nước */
          [[3905, 40], [4108, -150], [4262, -170], [4392, -118], [4528, -70]].forEach(([x, y0], i) => { const k = (now / (1900 + i * 230) + i * .37) % 1; if (k < .62) { const y = y0 + (py - y0) * (k / .62) * (k / .62); ell(ctx, x, y, 1.7, 3.4, "rgba(206,252,246,.95)"); } else { const r = (k - .62) / .38; ctx.strokeStyle = `rgba(230,255,250,${.8 * (1 - r)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, py + 1, 3 + r * 22, 1.2 + r * 4, 0, 0, 7); ctx.stroke(); } });
          /* bụi sáng trong giếng trời */
          for (let i = 0; i < 14; i++) { const k = (now / 7000 + i * .173) % 1, x = 4172 + Math.sin(i * 12.9) * 60 + k * 44 + Math.sin(now / 900 + i) * 6, y = -190 + k * 500; if (y < py - 6) glow(x, y, 4.5, "rgba(224,255,240,.95)", Math.sin(k * Math.PI) * .75); }
          /* pha lê thở sáng */
          [[3964, 246, "rgba(112,240,226,.9)"], [4386, 286, "rgba(176,150,255,.9)"], [4542, 208, "rgba(120,206,255,.9)"], [4112, 8, "rgba(255,196,150,.9)"]].forEach(([x, y, col], i) => glow(x, y, 30, col, .28 + .24 * Math.sin(now / 720 + i * 2))); }
        if (v.tideT > 0) { const a = Math.min(1, v.tideT / .5); [3922, 4572].forEach((x, i) => { ctx.fillStyle = lg(ctx, 150, py, `rgba(220,255,250,${.75 * a})`, `rgba(110,220,225,${.55 * a})`); ctx.beginPath(); ctx.moveTo(x - 4, 150 + i * 30); ctx.quadraticCurveTo(x + (i ? -22 : 22), 170 + i * 30, x + (i ? -24 : 24), py); ctx.lineTo(x + (i ? -10 : 10), py); ctx.quadraticCurveTo(x + (i ? -8 : 8), 178 + i * 30, x + 4, 150 + i * 30); ctx.fill(); if (!calm) for (let k = 0; k < 6; k++) { const q = (now / 520 + k / 6) % 1; ell(ctx, x + (i ? -17 : 17) + Math.sin(k * 9 + now / 90) * 16 * q, py - Math.sin(q * Math.PI) * 16, 2.2, 2.2, `rgba(255,255,255,${a * (1 - q)})`); } }); }
        if (!w.chest) { const [cx2] = D.chest; glow(cx2, 112, 70, "rgba(255,220,130,.85)", .34 + (calm ? 0 : .16 * Math.sin(now / 520))); }
        /* ánh sáng phản chiếu lung linh trên vách và mặt nước */
        if (!calm) { ctx.strokeStyle = "rgba(220,255,246,.55)"; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = x0 + 16 + (i * 71) % (x1 - x0 - 50), y = (i % 2 ? py + 14 + (i * 13) % Math.max(8, 380 - py) : py - 28 - (i * 29) % 150), q = Math.sin(now / 430 + i * 2.1); ctx.globalAlpha = Math.max(0, q) * .85; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 6, x + 18, y); ctx.quadraticCurveTo(x + 27, y + 6, x + 36, y); ctx.stroke(); } ctx.globalAlpha = 1;
          for (let i = 0; i < 9; i++) { const k = (now / 2300 + i * .31) % 1, x = x0 + 30 + (i * 67) % (x1 - x0 - 60); if (392 - k * (392 - py) > py) { ctx.strokeStyle = "rgba(235,255,252,.9)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x + Math.sin(now / 300 + i) * 4, 392 - k * (392 - py), 2 + i % 3, 0, 7); ctx.stroke(); } } }
        if (v.tideT > 0) { const k = 1 - v.tideT / 1.6; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 3; [0, 160, 330].forEach(dx => { ctx.beginPath(); ctx.ellipse(x0 + 120 + dx, py, 20 + k * 120, 4 + k * 13, 0, 0, 7); ctx.stroke(); }); }
        img(art.clam[1], 4060, 368, 44, 36);
        { const x = D.clam[0], ready = !w.clam && F.clamOpen(w); if (ready) glow(x, 384, 34, "rgba(255,255,220,.95)", .6 + (calm ? 0 : .35 * Math.sin(now / 230))); img(art.clam[w.clam ? 1 : 0], x - 30, 356, 60, 49); if (w.clam && !calm) glow(x, 384, 22, "rgba(220,250,255,.95)", .5 + .4 * Math.sin(now / 380)); }
      }
      scenery(w, t || 0, calm, seen);
      if (seen(6150, 6600)) { img(art.lighthouse[lit ? 1 : 0], 6220, 404 - 360, 230, 360); if (lit) { const cx = 6335, cy = 404 - 360 + 66; glow(cx, cy, 150, "rgba(255,240,160,.98)", shine); if (!calm) { ctx.save(); ctx.translate(cx, cy); const a = now / 950; for (const d of [0, Math.PI]) { ctx.save(); ctx.rotate(a + d); const g = ctx.createLinearGradient(0, 0, 620, 0); g.addColorStop(0, `rgba(255,248,190,${.72 * shine})`); g.addColorStop(1, "rgba(255,248,190,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(620, -76); ctx.lineTo(620, 76); ctx.lineTo(0, 6); ctx.fill(); ctx.restore(); } ctx.restore();
            if (v.winT < 5) for (let f = 0; f < 3; f++) { const k = (v.winT * .75 + f / 3) % 1, fx0 = 6050 + f * 190, fy = 70 + f * 44, col = ["255,214,90", "255,138,112", "150,245,230"][f]; for (let i = 0; i < 12; i++) { const a2 = i * Math.PI / 6; ell(ctx, fx0 + Math.cos(a2) * k * 66, fy + Math.sin(a2) * k * 66 + k * k * 18, 3.4 * (1 - k) + .6, 3.4 * (1 - k) + .6, `rgba(${col},${1 - k})`); } } } } }
      D.ground.forEach(([n, x0, x1, top]) => { if (seen(x0, x1)) ground(n, x0, x1, top); });
      if (F.buriedReady(w) && seen(D.buried[0] - 30, D.buried[0] + 30)) { const x = D.buried[0]; glow(x, 396, 34, "rgba(255,226,120,.95)", .7 + (calm ? 0 : .3 * Math.sin(now / 240))); line(x - 11, 392, x + 11, 408, "#e4604c", 5); line(x + 11, 392, x - 11, 408, "#e4604c", 5); }
      if (!w.sw.vine && seen(3640, 3900)) { ctx.globalAlpha = .34; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.setLineDash([4, 7]); D.vine.forEach(([, x, y, wd]) => { rr(ctx, x, y, wd, 12, 6); ctx.stroke(); }); ctx.setLineDash([]); ctx.globalAlpha = 1; for (let i = 0; i < 4; i++) { const k = calm ? (i + 1) / 5 : (now / 2200 + i / 4) % 1; glow(3668 + k * 70, 362 - k * 180 - Math.sin(k * Math.PI) * 24, 7, "rgba(190,255,220,.95)", Math.sin(k * Math.PI)); } }
      /* cầu tàu cuối bãi: mặt gỗ phủ trên cát */
      if (seen(650, 900)) { for (let x = 652; x < 898; x += 17) { ctx.fillStyle = lg(ctx, 400, 413, "#dda168", "#9a6238"); rr(ctx, x, 399, 16, 14, 3); ctx.fill(); } ctx.fillStyle = "#fff6dd"; rr(ctx, 654, 399, 242, 3.6, 2); ctx.fill(); [700, 790, 886].forEach(x => line(x, 412, x, 470, "#7c4a2c", 8)); }
      const surf = F.surfaces(w);
      surf.forEach(s => {
        if (s.solid || !seen(s.x0, s.x1)) return; const mx = (s.x0 + s.x1) / 2;
        if (s.n === "rs") { if (s.y < 380) { line(s.x0 + 14, s.y + 20, s.x0 + 14, 430, "rgba(124,74,44,.7)", 6); line(s.x1 - 14, s.y + 20, s.x1 - 14, 430, "rgba(124,74,44,.7)", 6); line(s.x0 + 14, s.y + 22, s.x1 - 14, 420, "rgba(201,160,95,.6)", 2); } ctx.globalAlpha = .9; line(s.x1 - 22, s.y, s.x1 - 22, s.y - 48, "#7c4a2c", 3.4); ctx.fillStyle = "#fff6e4"; ctx.beginPath(); ctx.moveTo(s.x1 - 24, s.y - 48); ctx.quadraticCurveTo(s.x1 - 56, s.y - 34, s.x1 - 24, s.y - 14); ctx.fill(); ctx.fillStyle = "#ff8a70"; ctx.fillRect(s.x1 - 40, s.y - 34, 16, 5); ctx.globalAlpha = 1; }
        else if (s.n[0] === "d") { line(s.x0 + 18, s.y, s.x0 + 18, s.y - 26, "#7c4a2c", 2.4); ctx.fillStyle = s.n === "d2" ? "#ffc93c" : "#ff8a70"; ctx.beginPath(); ctx.moveTo(s.x0 + 19, s.y - 26); ctx.lineTo(s.x0 + 34, s.y - 21 + (calm ? 0 : Math.sin(now / 200 + mx) * 2)); ctx.lineTo(s.x0 + 19, s.y - 16); ctx.fill(); }
        else if (s.n[0] === "h") { ctx.globalAlpha = .55; line(s.x0 + 14, s.y + 24, s.x0 + 30, 404, "#a4724f", 5); ctx.globalAlpha = 1; }
        terrain(s);
        if (s.n[0] === "d" && !calm) current(mx, 452, s.flow || 1, now);
        if (!calm && s.kind === "mover" && s.y > 370) { ell(ctx, s.x0 + 2, 446, 7, 2.6, "rgba(255,255,255,.8)"); ell(ctx, s.x1 - 2, 446, 7, 2.6, "rgba(255,255,255,.8)"); }
      });
      if (Water.level(w, "tide") >= .5 && seen(4000, 4560)) { ctx.globalAlpha = .34; D.tide.low.forEach(([n, x, y, wd]) => terrain({n, x0: x, x1: x + wd, y})); ctx.globalAlpha = 1; }
      D.switches.forEach(sw => { const [s, x] = sw.at, q = surf.find(z => z.n === s); if (!q || !seen(x - 40, x + 40)) return; img(art.lever[w.sw[sw.id] ? 1 : 0], x - 20, q.y - 40, 40, 43); });
      if (seen(D.door[0] - 40, D.door[0] + 70)) { const drop = w.door ? Math.min(1, v.doorT) : 0; ctx.save(); ctx.beginPath(); ctx.rect(D.door[0] - 22, -220, 74, 622); ctx.clip(); img(art.door, D.door[0] - 13, 90 + drop * 310, 56, 312); ctx.restore(); }
      if (seen(D.caveSign[0] - 40, D.caveSign[0] + 40)) { const [x] = D.caveSign; img(art.board, x - 34, 400 - 70, 68, 70); text(JP.kanaPath.wordOpen(D.caveSign[2]) ? D.caveSign[3] : "↑", x, 356, 15); }
      if (seen(D.guide[0] - 50, D.guide[0] + 50)) { if (!w.guide) glow(D.guide[0], 360, 55, "rgba(255,235,150,.9)", .6 + Math.sin(now / 260) * .25); img(art.board, D.guide[0] - 42, 400 - 82, 84, 84); w.set.forEach((c, i) => text(c, D.guide[0] - 21 + i * 21, 350, c.length > 1 ? 12 : 17)); }
      if (seen(D.mural[0] - 60, D.mural[0] + 60)) { if (!w.mural) glow(D.mural[0], 350, 68, "rgba(255,235,150,.9)", .6 + Math.sin(now / 260) * .25); img(art.mural, D.mural[0] - 56, 400 - 86, 112, 90); }
      D.checkpoints.forEach(([x, s], i) => { if (!i || !seen(x - 30, x + 30)) return; const on = w.lit.includes(i), gy = F.groundY(s); line(x, gy, x, gy - 40, "#8a5c40", 4); ctx.fillStyle = on ? "#ffc93c" : "#dfeef0"; ctx.beginPath(); const fl = calm ? 0 : Math.sin(now / 210 + x) * 3; ctx.moveTo(x + 2, gy - 40); ctx.lineTo(x + 25, gy - 33 + fl); ctx.lineTo(x + 2, gy - 26); ctx.fill(); ell(ctx, x, gy - 41, 3.4, 3.4, "#ff8a70"); if (on) glow(x, gy - 32, 24, "rgba(255,230,150,.85)"); });
      if (seen(D.machine[0] - 60, D.lamps[2][0] + 60)) {
        if (!w.machine && F.fragments(w) === 3) glow(D.machine[0], 330, 62, "rgba(190,255,240,.95)", .6 + Math.sin(now / 240) * .25);
        img(art.machine[w.machine ? 1 : 0], D.machine[0] - 36, 400 - 82, 72, 83);
        D.lamps.forEach(([x], k) => { img(art.plinth, x - 24, 375, 48, 26); const c = w.set[w.lamp.pedestals[k]]; if (w.machine && !lit && !w.lamp.order.slice(0, w.lamp.placed).includes(c)) symbol(x, 378, c, now, calm); });
        for (let i = 0; i < 3; i++) { const x = D.machine[0] - 15 + i * 15, on = i < w.lamp.placed; if (on) glow(x, 304, 15, "rgba(255,236,140,.98)"); ell(ctx, x, 304, 4.4, 4.4, on ? "#ffc93c" : "rgba(255,255,255,.7)"); }
        if (w.lamp.placed) { ctx.strokeStyle = `rgba(255,240,160,${.4 + (calm ? 0 : .18 * Math.sin(now / 200))})`; ctx.lineWidth = 2.4 * w.lamp.placed; ctx.beginPath(); ctx.moveTo(D.machine[0], 296); ctx.quadraticCurveTo(5920, 30, 6335, 110); ctx.stroke(); }
      }
      w.puzzles.forEach(z => { if (z.got) return; z.spots.forEach(g => { if (g.used || !seen(g.x - 40, g.x + 40)) return; const q = surf.find(s => s.n === g.s); if (!q) return; const isWord = z.type === "sign" || z.type === "long"; symbol(g.x, q.y, z.type === "sign" ? C.vocab[g.v].reading : g.v, now, calm, isWord); }); });
      F.npcAt(w).forEach(n => { if (seen(n.x - 44, n.x + 44)) npcDraw(w, n, now, calm); });
      w.quests.forEach(q => { const s = F.qStep(q), def = F.questDef(q.id); if (!s) return;
        if (s.type === "collect") q.items.forEach(it => { if (it.got || !seen(it.x - 30, it.x + 30)) return; const y = F.groundY(it.s) - 22 + (calm ? 0 : Math.sin(now / 340 + it.x) * 3); glow(it.x, y, 26, "rgba(255,240,190,.95)"); img(art.anchor, it.x - 12, y - 14, 24, 27); });
        if (s.type === "pick") q.signs.forEach(g => { if (!seen(g.x - 40, g.x + 40)) return; const y = F.groundY(g.s); img(art.board, g.x - 35, y - 72, 70, 72); const value = def.pick === "kana" ? g.v : C.vocab[g.v].reading; text(value, g.x, y - 45, def.pick === "kana" ? 25 : value.length > 3 ? 12 : 16); });
      });
      { const [x, s] = D.chest; if (seen(x - 44, x + 44)) { const f = !w.chest ? 0 : v.chestT > .25 ? 1 : 2, y = F.groundY(s); if (!w.chest) glow(x, y - 26, 42, "rgba(255,230,140,.9)", .5 + (calm ? 0 : .3 * Math.sin(now / 320))); img(art.chest[f], x - 32, y - 58, 64, 61); } }
      w.items.forEach(it => { if (it.got || (it.fly && !w.fly.there) || !seen(it.x - 30, it.x + 30)) return; const q = surf.find(s => s.n === it.s); if (!q) ctx.globalAlpha = .45; const y = (q ? q.y - 30 : it.y) + (calm ? 0 : Math.sin(now / 380 + it.x) * 3); glow(it.x, y, it.kind === "crystal" ? 24 : 33, it.kind === "crystal" ? "rgba(180,245,255,.95)" : "rgba(255,244,200,.95)", .85); const c = it.kind === "crystal" ? art.crystal : it.kind === "scroll" ? art.scroll : art.icons[it.id], size = it.kind === "crystal" ? [22, 22] : it.kind === "scroll" ? [31, 26] : [31, 31]; img(c, it.x - size[0] / 2, y - size[1] / 2, size[0], size[1]); ctx.globalAlpha = 1; });
      w.coins.forEach(c => { if (c.got || !seen(c.x - 20, c.x + 20)) return; const k = calm ? 1 : Math.max(.16, Math.abs(Math.cos(now / 260 + c.x / 40))); ctx.drawImage(art.coin, c.x - 11 * k, c.y - 11 + (calm ? 0 : Math.sin(now / 330 + c.x) * 2), 22 * k, 22); });
      const keycap = (x, y, kind) => { const b = calm ? 0 : Math.sin(now / 260) * 3; ctx.fillStyle = "rgba(255,255,255,.95)"; rr(ctx, x - 15, y - 15 + b, 30, 30, 9); ctx.fill(); ctx.strokeStyle = "#2f9db2"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#17505e"; if (kind === "E") return text("E", x, y + b + 1, 15, "#17505e"); const a = kind === "up" ? [-7, 4, 0, -6, 7, 4] : [-4, -7, 6, 0, -4, 7]; ctx.beginPath(); ctx.moveTo(x + a[0], y + b + a[1]); ctx.lineTo(x + a[2], y + b + a[3]); ctx.lineTo(x + a[4], y + b + a[5]); ctx.fill(); };
      if (p.x < 190) keycap(120, 296, "right"); if (p.x > 820 && p.x < 900) keycap(878, 300, "up");
      const nr = F.near(w); if (nr) { const q = surf.find(s => s.n === p.on); if (q) keycap(nr.x, q.y - (nr.type === "symbol" || nr.type === "lamp" ? 94 : 108), "E"); }
      /* Mochi */
      const sheet = art.pig, onWater = p.on && (p.on[0] === "d" || p.on === "rs" || p.on === "fa" || p.on === "b1" || p.on === "b2");
      const anim = w.done ? (Math.floor(now / 700) % 2 ? ["salute", Math.floor(now / 180) % 2] : ["win", Math.floor(now / 130) % 4]) : v.openT > 0 ? ["open", v.openT > .55 ? 0 : v.openT > .3 ? 1 : 2] : v.saluteT > 0 && p.on ? ["salute", Math.floor(now / 170) % 2] : p.cheer > 0 ? ["collect", Math.floor(now / 110) % 3] : !p.on ? [p.vy < 0 ? "jump" : "fall", 0] : p.land > 0 ? ["land", p.land > .08 ? 0 : 1] : Math.abs(p.vx) > 30 ? ["run", Math.floor(v.stride / 17) % 8] : onWater ? ["ride", Math.floor(now / 260) % 3] : ["idle", Math.floor(now / 300) % 6];
      const [sx, sy, size] = sheet.map[anim[0]][anim[1]], cx = p.x + PW / 2, feet = p.y + PH, big = sheet.size * 1.06, lean = onWater && !calm ? Math.sin(now / 420) * .05 : 0;
      if (p.on) ell(ctx, cx, feet + 1, 22, 4.8, "rgba(20,60,80,.26)");
      else { const under = surf.filter(s => s.x0 < cx + 8 && s.x1 > cx - 8 && s.y >= feet - 2).sort((a, b) => a.y - b.y)[0]; if (under) { ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(cx, under.y + 1, Math.max(8, 20 - (under.y - feet) / 14), 4.4, 0, 0, 7); ctx.stroke(); ell(ctx, cx, under.y + 1, 9, 2.6, "rgba(20,60,80,.28)"); } }
      ctx.save(); ctx.translate(cx, feet); ctx.rotate(lean); ctx.scale(p.face, 1); ctx.drawImage(sheet.img, sx, sy, size, size, -sheet.footX * 1.06, -sheet.footY * 1.06, big, big); ctx.restore();
      v.anim = anim[0];
      const hold = carried(w); if (hold && !w.done) { const hy2 = p.y - 30 + (calm ? 0 : Math.sin(now / 300) * 2); glow(cx, hy2, 18, "rgba(255,245,200,.9)", .75); img(hold, cx - 12, hy2 - 12, 24, 24); }
      { const it = w.items.find(i => i.fly), pts = D.butterfly[w.fly.path].pts; if (it && !it.got) { const [gx, gy] = w.fly.there ? [it.x, it.y - 34] : pts[w.fly.i]; if (!v.gold) v.gold = {x: gx, y: gy}; v.gold.x += (gx - v.gold.x) * .045; v.gold.y += (gy - v.gold.y) * .045; const bx = v.gold.x + Math.sin(now / 520) * 14, by = v.gold.y + Math.sin(now / 300) * 6; if (seen(bx - 20, bx + 20)) { glow(bx, by, 24, "rgba(255,220,100,.98)"); img(art.gold[Math.floor(now / 120) % 3], bx - 17, by - 11, 34, 22); } } }
      /* mặt nước phía trước, bọt sóng vỗ bờ, sinh vật dưới nước */
      sea(camX - 20, camX + vw + 20, 454, bottom, t + 700, "front");
      SHORES.forEach(x => { if (seen(x - 30, x + 30)) foam(x, now, calm); });
      for (let x = Math.floor((camX - 60) / 130) * 130; x < camX + vw + 60; x += 130) { const n = Math.abs(Math.round(x / 130)); img(art.weed[n % 2], x + 18, 482 + (n % 3) * 9, 22, 52); if (n % 2) img(art.coral[n % 3], x + 62, 500 + (n % 3) * 7, 36, 31); else img(art.starfish[n % 2], x + 80, 512, 17, 16);
        if (!calm) { const dir = n % 2 ? 1 : -1, k = (now / (5200 + n % 5 * 600) + n * .37) % 1, fx2 = x + (dir > 0 ? k * 150 : 150 - k * 150), fy = 476 + (n % 4) * 11 + Math.sin(now / 340 + n) * 4; ctx.save(); ctx.translate(fx2, fy); ctx.scale(-dir, 1); ctx.globalAlpha = Math.sin(k * Math.PI); img(art.fish[n % 3], -11, -7, 22, 14); ctx.restore(); ctx.globalAlpha = 1;
          const b = (now / 1900 + n * .23) % 1; ctx.strokeStyle = `rgba(235,255,252,${.85 * (1 - b)})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x + 44 + Math.sin(now / 280 + n) * 4, 524 - b * 62, 1.6 + n % 3, 0, 7); ctx.stroke(); } }
      if (!calm) { const k = (now / 4700) % 1; if (k < .28) { const n = Math.floor(now / 4700), x = camX + ((n * 137) % Math.max(60, vw - 60)) + k * 150, y = 456 - Math.sin(k / .28 * Math.PI) * 46; if (!D.ground.some(g => x > g[1] - 20 && x < g[2] + 20)) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.rotate(-.8 + k * 6); img(art.fish[n % 3], -13, -8, 26, 17); ctx.restore(); } } }
      if (v.special && !calm) { const k = (now / 5600) % 1; if (k < .4) { const x = camX + vw * (1.1 - k * 1.4), y = 452 - Math.sin(Math.min(1, k * 2.5) * Math.PI) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate(-.9 + k * 4.4); ell(ctx, 0, 0, 25, 9.6, "#4fa9d8"); ell(ctx, -2, 4, 17, 4, "#e6faff"); path(ctx, "M-21 0L-36 -10L-31 1L-36 11Z", "#3b8fc0"); path(ctx, "M-2 -8L7 -18L11 -7Z", "#3b8fc0"); ell(ctx, 14, -2, 1.9, 1.9, "#12324a"); ctx.restore(); } }
      if (!calm) [[380, 150], [1180, 110], [1900, 140], [3000, 90], [4980, 110], [5700, 60], [6150, 130], [6480, 40]].forEach(([x, y], i) => { if (!seen(x - 120, x + 120)) return; const bx = x + Math.sin(now / 1500 + i * 2) * 90, by = y + Math.sin(now / 520 + i) * 14, s = .8 + (i % 3) * .22; img(art.birds[Math.floor(now / 170 + i) % 3], bx - 15 * s, by - 8 * s, 30 * s, 16 * s); });
      fx.forEach(q => { ctx.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.6)); if (q.kind === "text") text(q.text, q.x, q.y, q.text.length > 2 ? 20 : 30, "#17505e"); else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.color; if (q.kind === "confetti") ctx.fillRect(-3, -5, 6, 10); else { ctx.beginPath(); ctx.moveTo(0, -q.r); ctx.quadraticCurveTo(0, 0, q.r, 0); ctx.quadraticCurveTo(0, 0, 0, q.r); ctx.quadraticCurveTo(0, 0, -q.r, 0); ctx.quadraticCurveTo(0, 0, 0, -q.r); ctx.fill(); } ctx.restore(); } ctx.globalAlpha = 1; });
      if (lit && !calm) { Fx.wave(ctx, 6335, 110, v.winT / 2.2); Fx.wave(ctx, 6335, 110, (v.winT - .7) / 2.4); for (let i = 0; i < 18; i++) { const x = camX + ((i * 137 + now / 30) % (vw + 40)) - 20, y = camY + 40 + ((i * 89) % (vh - 90)) + Math.sin(now / 500 + i) * 14; glow(x, y, 8, "rgba(255,244,160,.98)"); } for (let i = 0; i < 12; i++) { ctx.globalAlpha = shine * Math.abs(Math.sin(now / 260 + i * 1.9)); ctx.fillStyle = "#fff2a8"; rr(ctx, 6250 + (i * 31) % 190, 444 + (i * 17) % 60, 14 + i % 4 * 5, 2.6, 1.3); ctx.fill(); } ctx.globalAlpha = 1; }
      ctx.restore();
      if (!calm) {
        if (w.weather === "rain") Fx.front(ctx, "rain", vw, vh, camX, now, glow);
        else { ctx.lineCap = "round"; for (let i = 0; i < 6; i++) { const k = (now / (2600 + i * 240) + i * .19) % 1, x = vw * (1.15 - k * 1.35), y = 60 + (i * 97) % Math.max(60, vh - 190) + Math.sin(now / 400 + i) * 7; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(k * Math.PI) * (w.weather === "petals" ? .8 : .38)})`; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 16, y - 7, x + 30, y + 7, x + 52, y); ctx.stroke(); } }
        if (w.weather === "fireflies") for (let i = 0; i < 12; i++) glow(((i * 137 - camX * .5 + now / 40) % (vw + 40) + vw + 40) % (vw + 40) - 20, vh * .3 + (i * 61) % (vh * .55) + Math.sin(now / 600 + i) * 14, 7 + 3 * Math.sin(now / 240 + i * 2), "rgba(255,226,130,.95)");
      }
    };
  }

  /* ================= Phần riêng của khu đảo ================= */
  function start(root) {
    F.save(null);
    const ja = S.settings.islandJa || "auto", last = S.settings.islandLast || {};
    const w = F.create({play: P.play(), set: ja === "starter" ? D.starters.slice() : undefined, word: ja === "starter" ? D.starterWord : undefined, ja, lastSet: last.set, lastWord: last.words, lastQuests: last.quests, lastAdv: last.adv});
    const adv = D.advanced[w.puzzles[2].type] ? w.puzzles[2] : null;
    S.setSetting("islandLast", {set: w.set, words: [adv ? adv.word : w.word].concat(last.words || []).slice(0, 4), quests: w.quests.map(q => q.id), adv: (adv ? [adv.type] : [""]).concat(last.adv || []).slice(0, 2)});
    view.play(root, w, true);
  }
  function muralCard(api, ids) {
    api.card(`<p class="eyebrow">Bích họa của di tích</p>${ids.map(id => { const v = C.vocab[id]; return `<div class="lvl-row"><span><b class="jp" lang="ja">${u.esc(v.reading)}</b> <span class="small">${u.esc(v.ro)}</span></span><span class="small">${u.esc(v.vi)}</span><button class="btn small ghost" data-say="${u.esc(v.reading)}">Nghe</button></div>`; }).join("")}<p class="muted small">Xem kỹ rồi giải cơ quan bên phải. Đọc ở đây chỉ tính là được giới thiệu.</p><button class="btn primary" id="frGo">Đã xem</button>`, o => {
      o.querySelectorAll("[data-say]").forEach(b => b.onclick = () => Snd.say(b.dataset.say)); o.querySelector("#frGo").onclick = api.resume; Snd.say(ids.map(id => C.vocab[id].reading).join("、"));
    });
  }
  function handle(e, api) {
    const {world: w, view: v, msg, burst} = api, p = w.p, cx = p.x + PW / 2;
    if (e.type === "secret") { msg("Một hang động! Công tắc đổi được mực nước."); Snd.sfx("secret"); }
    else if (e.type === "quest") { if (e.done) v.saluteT = 1.6; return false; }
    else if (e.type === "switch") { if (e.id === "tide") v.tideT = 1.6; Snd.sfx(e.id === "tide" ? "tide" : "switch"); burst(e.x, p.y, 16, ["#cdf6ff", "#fff", "#ffe9a8"]); msg(e.text, 3400); F.save(w); }
    else if (e.type === "clam") { if (!e.open) { Snd.sfx("talk"); msg(`Con trai ngọc khép chặt. Nó chỉ mở khi ${[e.tide && "nước rút", e.cur && "dòng nước chảy về bến cao"].filter(Boolean).join(" và ")}.`, 5200); } else { Snd.sfx("chest"); burst(e.x, p.y, 26, ["#ffffff", "#bff4ec", "#ffd0c4"]); msg("Con trai ngọc mở ra: +8 xu khi hoàn thành.", 3600); F.save(w); } }
    else if (e.type === "dig") { Snd.sfx("open"); Snd.sfx("chest"); v.openT = .8; burst(e.x, p.y, 34, ["#ffe27a", "#fff", "#ffb59a"], "confetti", 180); msg("Đào được kho báu chôn của thủy thủ: +30 xu!", 4600); F.save(w); }
    else if (e.type === "cavesign") { const v2 = e.id && C.vocab[e.id]; Snd.sfx("talk"); if (v2) setTimeout(() => Snd.say(v2.reading), 300); msg(v2 ? `Biển ghi ${v2.reading} (${v2.ro}) – ${v2.vi}, mũi tên chỉ lên: lối lên kho báu.` : "Mũi tên chỉ lên: lối lên kho báu khi nước dâng.", 5200); F.save(w); }
    else if (e.type === "guide") { F.save(w); api.kanaCard("Bảng chữ của chuyến đi", "Lên đường"); }
    else if (e.type === "mural") { F.save(w); muralCard(api, e.words); }
    else if (e.type === "puzzle") { Snd.sfx("lantern"); msg(["Mảnh năng lượng đầu tiên ở vịnh bè.", "Cổng di tích khép kín: chọn đúng ký hiệu để mở.", "Đọc bích họa rồi giải cơ quan chữ."][e.i], 4200); }
    else if (e.type === "built") { setTimeout(() => Snd.say(e.ch), 700); return true; }
    else if (e.type === "letter") { Snd.sfx("stone"); burst(e.x, p.y, 10, ["#ffe9a8", "#fff"]); setTimeout(() => Snd.say(e.ch), 250); msg(`Đúng chữ ${e.ch}. Chọn chữ tiếp theo.`, 2600); F.save(w); }
    else if (e.type === "fragment") { Snd.sfx("ruins"); burst(e.x, p.y, 26, ["#fff3b0", "#fff", "#c9b6ff"]); msg(`Được mảnh năng lượng (${e.count}/3)` + (e.count === 3 ? ". Mang đến cơ quan hải đăng." : "."), 4200); api.dirty(); F.save(w); }
    else if (e.type === "door") { v.doorT = 0; setTimeout(() => Snd.sfx("door"), 350); }
    else if (e.type === "machine") { if (e.missing) msg(`Cơ quan cần đủ ba mảnh năng lượng. Còn thiếu ${e.missing}.`, 4200); else if (e.inserted) { Snd.sfx("ruins"); burst(D.machine[0], 320, 26, ["#fff3b0", "#fff"]); msg("Năng lượng đã vào cơ quan. Giờ thắp đèn bằng chữ Katakana.", 4200); F.save(w); } else if (e.recall) api.focusInput(); else api.speakReq(); }
    else if (e.type === "lamp") { Snd.sfx("bridge"); api.clearInput(); burst(D.machine[0], 300, 30, ["#fff3b0", "#fff", "#ffc1d4"], "star", 210); if (e.part === 3) { v.winT = 0; Snd.sfx("lighthouse"); } msg(e.part === 3 ? "Ngọn hải đăng đã sáng! Đi đến cửa tháp." : `Một nấc đèn sáng lên (${e.part}/3).`); F.save(w); }
    else if (e.type === "item") { if (e.kind === "scroll") e.say = C.vocab[D.collection.scroll.find(q => q[0] === e.id)[1]].reading; return false; }
    else return false;
    return true;
  }
  const view = JP.areaView({
    wrapClass: "fr-sea", overlay: true,
    /* điện thoại: khung dùng hết chiều cao còn lại, nút chạm nằm đè lên dải biển phía dưới; máy rộng: nhìn xa hơn */
    frame: (w, room, wide, avail) => { if (wide) { const h = room; return {h, k: Math.max(h / 430, w / 820)}; } const h = Math.max(260, avail); return {h, k: w > h * 1.1 ? h / 420 : Math.max(w / 270, h / 640)}; },
    /* nhìn xa về phía trước; mặt đất ở khoảng hai phần ba khung; đang rơi thì hạ camera để thấy điểm đáp */
    aim: (world, v) => { const p = world.p, tall = v.vh > v.vw * 1.2, ahead = p.face > 0 ? (tall ? .3 : .34) : (tall ? .66 : .62), fall = !p.on && p.vy > 120 ? Math.min(70, (p.vy - 120) * .16) : 0, line = tall ? .66 : .72;
      let x = p.x + PW / 2 - v.vw * ahead, y = Math.min(400 + v.vh * (tall ? .36 : .3) - v.vh, 400 + (p.y + PH - 400) * .82 - v.vh * line + fall);
      /* vừa thắp đèn: lia sang hải đăng một lúc; đến gần tháp thì nâng khung để thấy cả đỉnh */
      if (world.lamp.placed === 3) { const tower = p.x > 5980; if (tower || v.winT < 2.8) { y = Math.min(y, tall ? 400 - v.vh * .68 : 18); if (!tower) x = 6335 - v.vw / 2; } }
      return [Math.max(0, Math.min(D.width - v.vw, x)), y]; },    route: "island", name: "Katakana Island", F, painter, jaKey: "islandJa", ja: JA, start,
    art: () => IA.build(), treasures: () => IA.treasures(), icon: (art, kind, id) => kind === "scroll" ? art.scroll : art.icons[id],
    shelves: {treasure: "Kho báu của biển", scroll: "Cuộn giấy Katakana", badge: "Huy hiệu"}, hidden: kind => kind === "badge" ? "Thắp ngọn hải đăng lần đầu." : "Còn ẩn đâu đó trên đảo. Đủ ba mảnh bản đồ thì tìm dấu X trên bãi cát.",
    aria: "Hòn đảo Katakana. Điều khiển Mochi tìm ba mảnh năng lượng và thắp lại ngọn hải đăng.", bagLabel: "Mảnh năng lượng đã có",
    bag: w => w.puzzles.map((z, i) => `<i class="${z.got ? "on" : ""}">${z.got ? i + 1 : ""}</i>`).join(""),
    quest: w => w.quests.length ? "Nhiệm vụ phụ: " + w.quests.map(q => q.st.done ? "đã xong" : JP.quest.label(F.questDef(q.id), q.st)).join(" · ") : "",
    hints: {match: "Làm quen: tìm đúng chữ đang hiện và nghe cách đọc.", recog: "Tìm ký hiệu phù hợp.", listen: "Nghe âm rồi tìm ký hiệu.", recall: "Đến cơ quan rồi gõ cách đọc của chữ.", word: "Dùng từ trong bích họa để giải.", apply: "Nghe rồi làm theo."},
    view: w => ({winT: w.lamp.placed === 3 ? 9 : 0, doorT: w.door ? 9 : 0, section: -1, special: w.seed % 3 === 0, tideT: 0, saluteT: 0, raftAt: 0}),
    tick: (w, v, dt) => { v.tideT = Math.max(0, v.tideT - dt); v.saluteT = Math.max(0, v.saluteT - dt); v.raftAt += dt; if (v.raftAt > 1.9 && w.p.on && (w.p.on[0] === "d" || w.p.on === "rs")) { v.raftAt = 0; Snd.sfx("raft"); } v.doorT += dt * .8; if (w.lamp.placed === 3) v.winT += dt; const i = F.section(w.p.x + PW / 2); if (i !== v.section) { const first = v.section < 0; v.section = i; if (!first) { const el = document.querySelector("#frMsg"); if (el) { el.textContent = D.sections[i][2] + " · " + D.sections[i][1]; el.classList.add("on"); setTimeout(() => { if (el.textContent.endsWith(D.sections[i][1])) el.classList.remove("on"); }, 2600); } } } },
    ambience: w => { Snd.theme("sea"); const x = w.p.x, near = x < 700 ? .5 : x < 2500 ? 1 : x < 3700 ? .35 : x < 4700 ? .75 : .55; /* lúc đang hỏi bằng âm thì sóng nhỏ lại để nghe rõ */ const asking = !!F.request(w, true); Snd.ambience(asking ? near * .25 : near, w.weather === "rain" && !asking); },
    handle, itemName, crystalMsg: "Ngọc vụn: +3 xu khi hoàn thành.", guideMsg: "Hải âu vàng đã đậu bên một món đồ.", chestMsg: "Kho báu trong hang: 15 xu và vỏ sò trang trí!", winMsg: "Mochi đã thắp lại ngọn hải đăng!",
    intro: w => ({eyebrow: `Hòn đảo Katakana · ${D.weatherName[w.weather]}`, html: `<p>Bão phép thuật làm ngọn hải đăng tắt và các ký hiệu Katakana thất lạc. Tìm <b>ba mảnh năng lượng</b> để thắp lại.</p>${w.quests.length ? `<p class="small">Nhiệm vụ phụ (không bắt buộc): <b>${w.quests.map(q => u.esc(F.questDef(q.id).name)).join(", ")}</b></p>` : ""}`}),
    results: (w, e) => ({title: "Hải đăng đã sáng!", again: "Chơi lại (đảo đổi khác)", explore: `Xu nhặt ${F.collected(w)}/${w.coins.length} · Ngọc vụn ${e.crystals || 0} · Thưởng ${e.coins} xu (ví Piggy: ${P.wallet.balance()} xu)${e.first ? " · Thành tựu: Người giữ đèn" : ""}${w.chest ? " · Quà: Vỏ sò cho quán" : ""}`, extra: `<p class="small">Trên đỉnh tháp, Mochi thấy một dãy núi mây phía xa. Manh mối cho chuyến đi sau đã được ghi vào sổ.</p>`}),
    resume: w => `đã có ${F.fragments(w)}/3 mảnh`,
    hero: {title: "Hòn đảo Katakana", ja: "カタカナ アイランド", text: "Đi bè qua vịnh, giải mã di tích, đổi mực nước trong hang và thắp lại ngọn hải đăng.", enter: "Ra đảo", stars: "Sao: thắp lại hải đăng · khám phá kho báu bí mật · làm xong nhiệm vụ phụ. Trả lời sai tiếng Nhật không bị trừ sao.", note: "Người mới bắt đầu với カ メ ラ. Từ vựng được giới thiệu ở bích họa trước khi dùng. Tiếng Nhật trong trò chưa được người bản ngữ rà soát."}
  });
  JP.views.island = view.view;
  JP.islandView = {stop: view.stop, running: view.running, get: view.get, start};
})();
