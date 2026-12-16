/* Kanji Mountain: bộ vẽ cảnh núi theo chiều dọc, camera leo núi, thẻ giải đố và phần riêng của khu.
   Khung màn chơi dùng chung ở area-view.js. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, F = JP.mountain, A = JP.forestArt, MA = JP.mountainArt, Snd = JP.forestAudio, P = JP.piggy, KP = JP.kanjiPath, D = F.D;
  const {PW, PH} = F;
  const JA = {auto: "Theo tiến độ của bạn", starter: "Chỉ 山 川 木", listen: "Thử thách: ít gợi ý", recall: "Thử thách: tự nhớ"};
  const kanji = ch => C.kanji[ch];
  const ABILITY = {recog: "Nhận diện chữ", meaning: "Nhớ nghĩa", reading: "Cách đọc qua từ", part: "Thành phần cấu tạo", order: "Thứ tự nét", apply: "Hiểu chữ trong câu", recall: "Tự nhớ", listen: "Nghe từ"};
  const itemName = it => { if (it.kind === "crystal") return "Pha lê vụn"; if (it.kind === "scroll") { const k = C.item(D.collection.scroll.find(q => q[0] === it.id)[1]); return `Cuộn thư chữ ${k.ch} – ${k.vi}`; } const c = D.collection.treasure.find(q => q[0] === it.id); return c ? c[1] : "Món đồ"; };

  /* ================= Vẽ ================= */
  /* trời theo độ cao (y thế giới của mép trên khung): [y, đỉnh, giữa, chân] */
  const SKY = [[250, "#6f8fd6", "#ffc9b4", "#fff0c4"], [850, "#5f9fdc", "#b8e2f2", "#eef8f4"], [1350, "#79aedd", "#cfe6ee", "#f6efe4"], [1900, "#9cc4e6", "#f9dcdf", "#fff1dc"], [2300, "#a8cdec", "#ffd9e2", "#fff3e2"]];
  const mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
  function skyAt(y) { let i = 0; while (i < SKY.length - 1 && y > SKY[i + 1][0]) i++; const j = Math.min(i + 1, SKY.length - 1), k = i === j ? 0 : Math.max(0, Math.min(1, (y - SKY[i][0]) / (SKY[j][0] - SKY[i][0]))); return [1, 2, 3].map(n => mix(SKY[i][n], SKY[j][n], k)); }

  function painter(ctx, art) {
    const {lg, rg, ell, rr, path, make} = A, cache = {}, glows = {}, RES = 1.5;
    const img = (c, x, y, w, h) => ctx.drawImage(c, x, y, w, h);
    const put = (c, x, bottom, s = 1, res = 1.5) => ctx.drawImage(c, x - c.width / res * s / 2, bottom - c.height / res * s, c.width / res * s, c.height / res * s);
    const text = (t, x, y, size, color = "#33273f") => { ctx.font = `700 ${size}px ${art.jpf}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(t, x, y); };
    const line = (x0, y0, x1, y1, color, w = 1.5) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    const glowSprite = color => glows[color] || (glows[color] = (() => { const [c, g] = make(64, 64); const k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, color); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return c; })());
    const glow = (x, y, r, color, alpha = 1) => { const was = ctx.globalAlpha; ctx.globalAlpha = was * Math.max(0, Math.min(1, alpha)); ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = was; };
    const block = (key, w, h, paint) => cache[key] || (cache[key] = (() => { const [c, g] = make(w, h, RES); paint(g); return c; })());
    const stamp = (c, x, y) => ctx.drawImage(c, x, y, c.width / RES, c.height / RES);
    const tileLayer = (c, x0, y, vw) => { const w = c.width; let x = -(((x0 % w) + w) % w); for (; x < vw; x += w) ctx.drawImage(c, Math.floor(x), y); };
    function terrain(s) {
      const w = Math.round(s.x1 - s.x0), def = D.plats.find(q => q[0] === s.n), kind = MA.KIND[s.n] || (def ? def[4] : "step");
      stamp(block(kind + w + s.n, w + 24, 84, g => { g.translate(12, 32); g.save(); g.shadowColor = "rgba(40,24,50,.32)"; g.shadowBlur = 7; g.shadowOffsetY = 5; MA.TERRAIN[kind](g, w, A.seeded(w * 7 + s.n.charCodeAt(0) + s.n.length * 31)); g.restore(); }), s.x0 - 12, s.y - 32);
    }
    function ladder(c, on, now) {
      const h = c.bottom - c.top;
      if (!on) { ctx.setLineDash([3, 8]); line(c.x, c.top, c.x, c.bottom, "rgba(255,255,255,.55)", 2); ctx.setLineDash([]); return; }
      if (c.kind === "ladder") { [-11, 11].forEach(dx => line(c.x + dx, c.top - 16, c.x + dx, c.bottom, "#8a5c36", 5)); for (let y = c.top + 4; y < c.bottom - 2; y += 14) line(c.x - 11, y, c.x + 11, y, "#c9945c", 4); }
      else { ctx.strokeStyle = "#4f8a52"; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(c.x, c.top - 6); for (let k = 1; k <= 8; k++) ctx.quadraticCurveTo(c.x + (k % 2 ? 9 : -9), c.top + h * (k - .5) / 8, c.x, c.top + h * k / 8); ctx.stroke(); for (let y = c.top + 8, i = 0; y < c.bottom; y += 15, i++) ell(ctx, c.x + (i % 2 ? 9 : -9), y, 8, 4, i % 3 ? "#8fc468" : "#ffc2d4", i % 2 ? .6 : -.6); }
    }
    function wind(z, active, now, calm) {
      const h = z.bottom - z.top, w = z.x1 - z.x0, mx = (z.x0 + z.x1) / 2;
      if (!active) { ell(ctx, mx, z.bottom - 3, w * .42, 5, "rgba(120,110,140,.45)"); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, z.bottom - 14, 8, 0, 4.6); ctx.stroke(); return; }
      ctx.fillStyle = lg(ctx, z.top, z.bottom, "rgba(222,250,255,.04)", "rgba(190,240,255,.34)"); rr(ctx, z.x0 + 4, z.top, w - 8, h, 28); ctx.fill();
      ell(ctx, mx, z.bottom - 3, w * .46, 6, "rgba(190,245,255,.85)");
      const n = calm ? 5 : 12;
      for (let i = 0; i < n; i++) { const k = calm ? (i + .5) / n : (now / 1500 + i / n) % 1, y = z.bottom - k * h, x = mx + Math.sin(k * 11 + i) * w * .3; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(k * Math.PI) * .95})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 7, y + 9); ctx.quadraticCurveTo(x + 8, y + 2, x - 2, y - 11); ctx.stroke(); if (i % 3 === 0) ell(ctx, x + 10, y, 3, 1.8, "#ffc2d4", k * 9); }
      glow(mx, z.bottom - 10, 38, "rgba(200,248,255,.9)", .6);
    }
    function tablet(x, y, value, now, calm, small) {
      const f = calm ? 0 : Math.sin(now / 520 + x) * 1.6;
      glow(x, y - 38 + f, 42, "rgba(190,238,255,.9)", .6);
      put(art.tablet, x, y + 3 + f, 1, 2);
      text(value, x, y - 33 + f, small ? (value.length > 4 ? 9.5 : value.length > 2 ? 11 : 14) : 27);
    }
    function scenery(w, now, calm, seen, lit) {
      const sway = (x, k = .02) => calm ? 0 : Math.sin(now / 1400 + x) * k;
      const tree = (i, x, y, s, a = 1) => { if (!seen(x - 120, x + 120, y - 260, y + 10)) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(sway(x, .012)); put(art.sakura[i], 0, 4, s); ctx.restore(); };
      const grove = (i, x, y, s, a = 1) => { if (!seen(x - 60, x + 60, y - 270, y + 10)) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(sway(x)); put(art.bamboo[i], 0, 4, s); ctx.restore(); };
      const lamp = (x, y, on) => { if (seen(x - 30, x + 30, y - 80, y)) { put(art.toro[on ? 1 : 0], x, y + 2, 1, 2); if (on && !calm) glow(x, y - 46, 30, "rgba(255,214,120,.9)", .55 + .2 * Math.sin(now / 300 + x)); } };
      /* ----- chân núi: anh đào, cổng Torii, đèn đá ----- */
      tree(2, 40, 2400, .95); tree(0, 300, 2400, .72, .8); tree(1, 640, 2400, .8, .75); tree(0, 880, 2400, .9, .85); tree(1, 790, 2200, .6, .9);
      if (seen(380, 560, 2260, 2400)) put(art.torii[0], 470, 2402);
      [128, 566, 912].forEach(x => lamp(x, 2400, lit));
      /* ----- con đường đá: rừng tre, cổng, suối và cây cổ thụ cạnh bia ----- */
      grove(1, 18, 2000, .95, .85); grove(0, 450, 2000, .8, .7); grove(0, 972, 1812, .9, .8); grove(1, 560, 1740, .75, .65); grove(0, 764, 2200, .85, .7);
      tree(2, 66, 2000, .78, .95); if (seen(250, 340, 1930, 2010)) put(art.water, 292, 2006);
      if (seen(780, 940, 2070, 2200)) put(art.torii[0], 862, 2202, .9);
      if (seen(670, 790, 1620, 1742)) put(art.torii[w.puzzles[0].got ? 1 : 0], 716, 1742, .92);
      lamp(756, 2200, w.puzzles[0].got); lamp(414, 2000, w.puzzles[0].got); lamp(756, 1740, w.puzzles[0].got);
      /* bảng cảnh gợi nghĩa cho bia đầu tiên */
      { const ch = w.puzzles[0].target, pic = art.pics[ch]; if (pic && !w.puzzles[0].got && seen(150, 300, 1860, 1930)) { line(232, 1912, 232, 1928, "#7c5236", 3); ctx.drawImage(pic, 207, 1862, 50, 50); } }
      /* ----- vách mây: đá dựng, thông gió, cầu treo ----- */
      tree(1, 892, 1380, .55, .9); tree(0, 166, 1260, .5, .9); grove(0, 620, 940, .6, .8); tree(1, 880, 780, .55, .9);
      if (seen(322, 532, 1260, 1320)) { [322, 532].forEach(x => line(x, 1300, x, 1262, "#8a272c", 5)); }
      lamp(668, 1520, true); lamp(236, 1260, true); lamp(636, 940, w.puzzles[1].got);
      /* ----- đỉnh núi: đền, đài, đèn ----- */
      if (seen(0, 420, 280, 590)) { const bright = w.gate; put(art.temple[bright ? 1 : 0], 128, 584); }
      tree(2, 430, 580, .7); lamp(316, 580, w.gate); lamp(222, 580, w.gate);
    }
    function walls(seen) {
      const W = (key, x, y) => { const c = art.walls[key]; if (seen(x, x + c.width, y, y + c.height)) ctx.drawImage(c, x, y); };
      ctx.globalAlpha = .95; W("cliff", 756, 1384); W("side", 800, 790); W("side", -60, 1262); W("peak", 360, 944); W("side", 880, 1744); W("peak", 20, 590); ctx.globalAlpha = 1;
    }
    function cloudSea(camX, vw, y, alpha, drift) { ctx.globalAlpha = alpha; tileLayer(art.clouds, camX + drift, y - 260, vw + 20); ctx.globalAlpha = 1; }
    function npcDraw(w, n, now, calm, party) {
      const y = F.groundY(n.s), want = w.quests.some(q => { const s = F.qStep(q); return s && (s.type === "talk" || s.type === "give") && s.npc === n.id; });
      const near = Math.abs(w.p.x + PW / 2 - n.x) < 90 && Math.abs(w.p.y + PH - y) < 60, cheer = party || (near && w.quests.some(q => q.st.done)), beat = Math.floor((now + n.x * 7) / 400);
      const frame = cheer ? (calm || beat % 3 ? 2 : 0) : calm ? 0 : want ? (beat % 4 < 2 ? 1 : 0) : beat % 11 === 0 ? 1 : 0, hop = calm ? 0 : cheer ? -Math.abs(Math.sin(now / 200 + n.x)) * 12 : Math.sin(now / 560 + n.x) * 1.3;
      ctx.save(); ctx.translate(n.x, y + 3 + hop); if (w.p.x + PW / 2 < n.x - 20) ctx.scale(-1, 1); img(art.npc[n.id][frame], -32, -66, 64, 69); ctx.restore();
      if (want) { const by = y - 80 + (calm ? 0 : Math.sin(now / 240) * 3); glow(n.x, by, 20, "rgba(255,225,130,.95)"); ell(ctx, n.x, by, 10, 10, "#c8403a"); ctx.fillStyle = "#fff"; rr(ctx, n.x - 1.7, by - 6.4, 3.4, 8, 1.7); ctx.fill(); ell(ctx, n.x, by + 5, 2, 2, "#fff"); }
    }
    const carried = w => { const q = w.quests.find(q => { const s = F.qStep(q); return s && s.type === "give"; }); if (!q) return null; return q.id === "deliver" ? art.bell : q.id === "tablets" ? art.shard : q.id === "parts" ? art.part : q.id === "sign" ? art.board : art.scroll; };
    /* thanh độ cao bên phải: vị trí Mochi, đèn nghỉ và ba mảnh năng lượng */
    function altitude(w, vw, vh) {
      const x = vw - 9, y0 = vh * .16, h = vh * .42, at = y => y0 + h * Math.max(0, Math.min(1, (y - 580) / (2400 - 580)));
      ctx.fillStyle = "rgba(255,248,236,.72)"; rr(ctx, x - 3.5, y0 - 8, 7, h + 16, 3.5); ctx.fill();
      D.checkpoints.forEach(([, s], i) => ell(ctx, x, at(F.groundY(s)), 2, 2, w.lit.includes(i) ? "#c8403a" : "#a59ca6"));
      [2000, 1280, 940].forEach((y, i) => ell(ctx, x - 7, at(y), 3, 3, w.puzzles[i].got ? "#4fb8ec" : "rgba(255,255,255,.85)"));
      ell(ctx, x, at(580) - 12, 4.5, 4.5, "#f2c453"); ell(ctx, x, at(w.p.y + PH), 4.6, 4.6, "#f39ab5"); ctx.strokeStyle = "#8a3f58"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    return function draw(w, v, now) {
      const {vw, vh, camX, camY, calm, fx} = v, p = w.p, t = calm ? 0 : now, done = w.gate, shine = done ? Math.min(1, v.winT / 2.5) : 0;
      let sky = skyAt(camY + vh * .5);
      if (w.weather === "lantern" && !done) sky = sky.map((c, i) => mix(c, ["#4a4a86", "#d98a86", "#ffc58a"][i], .5));
      if (w.weather === "mist" && !done) sky = sky.map(c => mix(c, "#dfe6ea", .35));
      if (done) sky = sky.map((c, i) => mix(c, ["#8f86d8", "#ffb49a", "#ffe9a6"][i], shine * .85));
      ctx.fillStyle = lg(ctx, 0, vh, sky[0], sky[1], sky[2]); ctx.fillRect(0, 0, vw, vh);
      const climbK = Math.max(0, Math.min(1, (2400 - (camY + vh * .6)) / 1850));
      const sunX = vw * .72, sunY = vh * (.3 - climbK * .08);
      glow(sunX, sunY, 110, "rgba(255,238,190,.95)", .85); ell(ctx, sunX, sunY, 23, 23, "#fff6d8");
      if (done && !calm) { ctx.fillStyle = `rgba(255,244,200,${.16 * shine})`; for (let i = 0; i < 8; i++) { const a = i * .785 + now / 5000; ctx.beginPath(); ctx.moveTo(sunX, sunY); ctx.lineTo(sunX + Math.cos(a - .09) * 700, sunY + Math.sin(a - .09) * 700); ctx.lineTo(sunX + Math.cos(a + .09) * 700, sunY + Math.sin(a + .09) * 700); ctx.fill(); } }
      /* núi xa hạ dần khi leo cao; biển mây dâng lên rồi tách ra khi đền mở */
      tileLayer(art.far, camX * .08, vh * .22 + climbK * vh * .3 - 40, vw);
      tileLayer(art.mid, camX * .2 + 300, vh * .42 + climbK * vh * .42 - 40, vw);
      ctx.fillStyle = lg(ctx, vh * .42 + climbK * vh * .42 + 290, vh, "#a4c2cc", "#c6dbe0"); const base = vh * .42 + climbK * vh * .42 + 339; if (base < vh) ctx.fillRect(0, base, vw, vh - base);
      if (climbK > .3) cloudSea(camX * .3, vw, vh * (1.18 - climbK * .34) + shine * 160, Math.min(1, (climbK - .3) * 3), t / 90);
      ctx.save(); ctx.translate(-Math.round(camX * 2) / 2, -Math.round(camY * 2) / 2);
      const seen = (x0, x1, y0, y1) => x1 > camX - 60 && x0 < camX + vw + 60 && y1 > camY - 60 && y0 < camY + vh + 60;
      /* mây trong thế giới */
      [[120, 1690, .7], [700, 1610, .55], [260, 1440, .85], [900, 1190, .6], [80, 760, .7], [820, 600, .9], [420, 420, .55], [650, 330, .5]].forEach(([x, y, a], i) => { const dx = (calm ? 0 : Math.sin(now / 5200 + i * 2) * 40) + (done ? (x < 500 ? -1 : 1) * shine * 220 : 0); if (!seen(x - 230, x + 230, y - 40, y + 50)) return; ctx.globalAlpha = a * (1 - shine * .5); [[0, 0, 62], [52, 8, 44], [-54, 10, 40], [96, 16, 26], [-96, 18, 24]].forEach(([ox, oy, r]) => ell(ctx, x + dx + ox, y + oy, r, r * .42, "#ffffff")); ctx.globalAlpha = 1; });
      walls(seen);
      if (seen(0, 380, 870, 1120)) { ctx.drawImage(art.hall, 4, 874, 360, 232); if (!calm) { glow(106, 1020, 46, "rgba(255,200,110,.85)", .35 + .18 * Math.sin(now / 640)); glow(254, 1000, 46, "rgba(255,200,110,.85)", .35 + .18 * Math.sin(now / 710)); } }
      scenery(w, now, calm, seen, true);
      D.winds.forEach(z => { if (seen(z.x0 - 20, z.x1 + 20, z.top, z.bottom)) wind(z, !z.need || F.opened(w, z.need), now, calm); });
      D.climbs.forEach(c => { if (seen(c.x - 20, c.x + 20, c.top - 20, c.bottom)) ladder(c, !c.need || F.opened(w, c.need), now); });
      D.ground.forEach(([n, x0, x1, top]) => { if (seen(x0, x1, top, top + 400)) stamp(block("ground", x1 - x0 + 24, 420, g => { g.translate(12, 8); MA.ground(g, x1 - x0, 410); }), x0 - 12, top - 8); });
      const surf = F.surfaces(w);
      surf.forEach(s => { if (s.solid || !seen(s.x0, s.x1, s.y - 30, s.y + 50)) return; if (s.n === "m2") { line(s.x0 + 10, s.y, s.x0 + 10, 1110, "rgba(201,160,95,.85)", 2); line(s.x1 - 10, s.y, s.x1 - 10, 1110, "rgba(201,160,95,.85)", 2); ell(ctx, (s.x0 + s.x1) / 2, 1108, (s.x1 - s.x0) / 2, 5, "#8a5c36"); } terrain(s); });
      D.switches.forEach(sw => { const [s, x] = sw.at, y = F.groundY(s); if (seen(x - 40, x + 40, y - 50, y)) img(art.lever[w.sw[sw.id] ? 1 : 0], x - 20, y - 40, 40, 43); });
      /* đèn nghỉ */
      D.checkpoints.forEach(([x, s], i) => { const y = F.groundY(s); if (!i || !seen(x - 30, x + 30, y - 70, y)) return; const on = w.lit.includes(i); line(x, y, x, y - 44, "#6d4634", 3.4); if (on) glow(x, y - 52, 24, "rgba(255,214,120,.95)", .8); ell(ctx, x, y - 52, 8, 10, on ? "#ff8a52" : "#c9bfc6"); ell(ctx, x, y - 52, 4, 7, on ? "#ffe9a8" : "#eee7ea"); ctx.fillStyle = "#3c2f3e"; ctx.fillRect(x - 5, y - 63, 10, 3); ctx.fillRect(x - 5, y - 43, 10, 3); });
      if (seen(D.guide[0] - 50, D.guide[0] + 50, 2300, 2400)) { if (!w.intro) glow(D.guide[0], 2360, 50, "rgba(255,230,150,.9)", .6); put(art.board, D.guide[0], 2402, 1.1, 2); w.set.slice(0, 4).forEach((c, i) => text(c, D.guide[0] - 14 + (i % 2) * 28, 2353 + Math.floor(i / 2) * 17, 16)); }
      if (seen(D.firstStone[0] - 50, D.firstStone[0] + 50, 2290, 2400)) { if (!w.intro) glow(D.firstStone[0], 2358, 54, "rgba(180,236,255,.95)", .65 + (calm ? 0 : .25 * Math.sin(now / 300))); put(art.tablet, D.firstStone[0], 2403, 1.12, 2); text(w.set[0], D.firstStone[0], 2365, 30); }
      /* bia ký ức */
      { const [x, s] = D.memory, y = F.groundY(s); if (seen(x - 60, x + 60, y - 120, y)) { const got = w.puzzles[2].got; if (!got) glow(x, y - 60, 60, "rgba(210,190,255,.9)", .55 + (calm ? 0 : .22 * Math.sin(now / 340))); put(art.memory[got ? 1 : 0], x, y + 3, 1, 2); text(got ? w.puzzles[2].target : "？", x, y - 58, 38, got ? "#2f6a8a" : "#8a7f96"); } }
      /* biển câu ở cầu mây */
      if (!w.puzzles[1].got && w.puzzles[1].type === "sentence") { const [s, x] = D.puzzles[1].spots[1], y = F.groundY(s); glow(x, y - 40, 44, "rgba(255,235,150,.9)", .7); put(art.board, x, y + 2, 1, 2); text("□", x, y - 41, 22); }
      /* bàn ghép chữ, thành phần, rương */
      { const [x, s] = D.forgeAt, y = F.groundY(s); if (seen(x - 50, x + 50, y - 90, y)) { if (!w.forge.done) glow(x, y - 30, 40, "rgba(255,225,140,.9)", .55); put(art.table, x, y + 2, 1, 2); const f = w.forge; text(f.done ? f.ch : f.parts.map((c, i) => i < f.filled ? c : "□").join(""), x, y - 58, f.done ? 30 : 15, f.done ? "#fff4c8" : "#ffe9c0"); } }
      w.forge.items.forEach(it => { if (it.got) return; const y = F.groundY(it.s) - 24 + (calm ? 0 : Math.sin(now / 360 + it.x) * 3); if (!seen(it.x - 30, it.x + 30, y - 30, y + 30)) return; img(art.part, it.x - 18, y - 18, 36, 36); text(it.part, it.x, y + 1, 18); });
      { const [x, s] = D.chest, y = F.groundY(s); if (seen(x - 44, x + 44, y - 70, y)) { const f = !w.chest ? 0 : v.chestT > .25 ? 1 : 2; if (!w.chest && w.forge.done) glow(x, y - 26, 40, "rgba(255,230,140,.9)", .6); img(art.chest[f], x - 30, y - 54, 60, 57); if (!w.forge.done) { ctx.strokeStyle = "#d9d3e0"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y - 33, 5, Math.PI, 0); ctx.stroke(); ctx.fillStyle = "#c9bfd0"; rr(ctx, x - 7, y - 33, 14, 11, 2); ctx.fill(); } } }
      /* đài đặt năng lượng và cổng Torii cuối */
      { const [x, s] = D.altar, y = F.groundY(s); if (seen(x - 50, x + 50, y - 80, y)) { if (!w.altar && F.fragments(w) === 3) glow(x, y - 30, 56, "rgba(255,230,140,.95)", .7); put(art.altar[w.altar ? 1 : 0], x, y + 2, 1, 2); for (let i = 0; i < 3; i++) if (w.altar && (w.gate || i < w.guard.i)) glow(x - 15 + i * 15, y - 46, 14, "rgba(255,225,130,.98)"); } }
      { const x = D.gate[0], y = 580; if (seen(x - 70, x + 70, y - 130, y)) { put(art.bigTorii[w.gate ? 1 : 0], x, y + 2); if (!w.gate) { ctx.fillStyle = lg(ctx, y - 74, y, "rgba(190,150,255,.62)", "rgba(120,100,200,.32)"); rr(ctx, x - 24, y - 74, 48, 74, 6); ctx.fill(); ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24, y - 52); ctx.quadraticCurveTo(x, y - 40, x + 24, y - 52); ctx.stroke(); text("封", x, y - 24, 22, "#fff8e8"); } else if (!calm) glow(x, y - 40, 60, "rgba(255,236,160,.9)", .4 + .25 * Math.sin(now / 260)); } }
      /* bia câu đố */
      w.puzzles.forEach((z, i) => { if (z.got || !z.spots.length) return; z.spots.forEach(g => { const y = F.groundY(g.s); if (seen(g.x - 40, g.x + 40, y - 80, y)) tablet(g.x, y, g.v, now, calm, z.type === "read"); }); });
      if (w.puzzles[0].got && seen(60, 400, 1900, 2010)) D.puzzles[0].spots.forEach(([s, x]) => { put(art.tablet, x, 2003, .8, 2); glow(x, 1972, 30, "rgba(255,230,160,.9)", .5); });
      const party = w.gate;
      F.npcAt(w).forEach(n => { if (seen(n.x - 44, n.x + 44, F.groundY(n.s) - 90, F.groundY(n.s))) npcDraw(w, n, now, calm, false); });
      if (party && seen(0, 460, 480, 590)) [["kitsune", 196], ["mori", 330], ["hoshi", 410]].forEach(([id, x], i) => npcDraw({quests: [], p}, {id, s: "top", x}, now + i * 130, calm, true));
      w.quests.forEach(q => { const s = F.qStep(q), def = F.questDef(q.id); if (!s) return;
        if (s.type === "collect") q.items.forEach(it => { const y = F.groundY(it.s) - 22 + (calm ? 0 : Math.sin(now / 340 + it.x) * 3); if (it.got || !seen(it.x - 30, it.x + 30, y - 30, y + 30)) return; glow(it.x, y, 26, "rgba(255,240,200,.95)"); img(def.item === "part" ? art.part : art.shard, it.x - 14, y - 15, 28, 28); if (def.item === "part") text("木", it.x, y, 13); });
        if (s.type === "pick") q.signs.forEach(g => { const y = F.groundY(g.s); if (!seen(g.x - 40, g.x + 40, y - 80, y)) return; put(art.board, g.x, y + 2, 1, 2); text(g.v, g.x, y - 42, 24); });
      });
      w.items.forEach(it => { if (it.got || (it.fly && !w.fly.there)) return; const q = surf.find(s => s.n === it.s), y = (q ? q.y - 30 : it.y) + (calm ? 0 : Math.sin(now / 380 + it.x) * 3); if (!seen(it.x - 30, it.x + 30, y - 30, y + 30)) return; glow(it.x, y, it.kind === "crystal" ? 24 : 33, it.kind === "crystal" ? "rgba(190,230,255,.95)" : "rgba(255,240,200,.95)", .85); const c = it.kind === "crystal" ? art.crystal : it.kind === "scroll" ? art.scroll : art.icons[it.id], size = it.kind === "crystal" ? [20, 25] : it.kind === "scroll" ? [31, 26] : [31, 31]; img(c, it.x - size[0] / 2, y - size[1] / 2, size[0], size[1]); });
      w.coins.forEach(c => { if (c.got || !seen(c.x - 20, c.x + 20, c.y - 20, c.y + 20)) return; const k = calm ? 1 : Math.max(.16, Math.abs(Math.cos(now / 260 + c.x / 40))); ctx.drawImage(art.coin, c.x - 11 * k, c.y - 11 + (calm ? 0 : Math.sin(now / 330 + c.x) * 2), 22 * k, 22); });
      const keycap = (x, y, kind) => { const b = calm ? 0 : Math.sin(now / 260) * 3; ctx.fillStyle = "rgba(255,250,238,.96)"; rr(ctx, x - 15, y - 15 + b, 30, 30, 9); ctx.fill(); ctx.strokeStyle = "#a8343a"; ctx.lineWidth = 2; ctx.stroke(); if (kind === "E") return text("E", x, y + b + 1, 15, "#7c2026"); const a = kind === "up" ? [-7, 4, 0, -6, 7, 4] : [-4, -7, 6, 0, -4, 7]; ctx.fillStyle = "#7c2026"; ctx.beginPath(); ctx.moveTo(x + a[0], y + b + a[1]); ctx.lineTo(x + a[2], y + b + a[3]); ctx.lineTo(x + a[4], y + b + a[5]); ctx.fill(); };
      const nr = F.near(w); if (nr && p.on) keycap(nr.x, F.groundY(p.on) - (nr.type === "tablet" ? 92 : nr.type === "card" ? 124 : 104), "E");
      /* chỉ chỗ leo: mũi tên lên ở chân thang khi đứng gần */
      D.climbs.forEach(c => { if ((c.need && !F.opened(w, c.need)) || p.climb) return; if (Math.abs(p.x + PW / 2 - c.x) < 60 && Math.abs(p.y + PH - c.bottom) < 4) keycap(c.x, c.bottom - 74, "up"); });
      /* Mochi */
      const sheet = art.pig, cx = p.x + PW / 2, feet = p.y + PH;
      const anim = w.done ? ["win", Math.floor(now / 130) % 4] : p.climb ? ["climb", p.climbing && !calm ? Math.floor(now / 170) % 2 : 0] : v.openT > 0 ? ["open", v.openT > .55 ? 0 : v.openT > .3 ? 1 : 2] : v.touchT > 0 && p.on ? ["touch", v.touchT > .45 ? 0 : 1] : p.cheer > 0 ? ["collect", Math.floor(now / 110) % 3] : !p.on ? [p.vy < 0 ? "jump" : "fall", 0] : p.land > 0 ? ["land", p.land > .08 ? 0 : 1] : Math.abs(p.vx) > 30 ? ["run", Math.floor(v.stride / 17) % 8] : ["idle", Math.floor(now / 300) % 6];
      const [sx, sy, size] = sheet.map[anim[0]][anim[1]], big = sheet.size * 1.02;
      if (p.on) ell(ctx, cx, feet + 1, 21, 4.6, "rgba(40,22,48,.28)");
      else if (!p.climb) { const under = surf.filter(s => s.x0 < cx + 8 && s.x1 > cx - 8 && s.y >= feet - 2).sort((a, b) => a.y - b.y)[0]; if (under && under.y - feet < 420) { ctx.strokeStyle = "rgba(255,250,235,.95)"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(cx, under.y + 1, Math.max(8, 20 - (under.y - feet) / 14), 4.4, 0, 0, 7); ctx.stroke(); ell(ctx, cx, under.y + 1, 9, 2.6, "rgba(40,22,48,.3)"); } }
      ctx.save(); ctx.translate(cx, feet); ctx.scale(p.climb ? 1 : p.face, 1); ctx.drawImage(sheet.img, sx, sy, size, size, -sheet.footX * 1.02, -sheet.footY * 1.02, big, big); ctx.restore();
      v.anim = anim[0];
      const hold = carried(w); if (hold && !w.done) { const hy = p.y - 32 + (calm ? 0 : Math.sin(now / 300) * 2); glow(cx, hy, 18, "rgba(255,245,210,.9)", .75); img(hold, cx - 12, hy - 12, 24, 24); }
      { const it = w.items.find(i => i.fly), pts = D.guideBird[w.fly.path].pts; if (it && !it.got) { const [gx, gy] = w.fly.there ? [it.x, it.y - 34] : pts[w.fly.i]; if (!v.gold) v.gold = {x: gx, y: gy}; v.gold.x += (gx - v.gold.x) * .045; v.gold.y += (gy - v.gold.y) * .045; const bx = v.gold.x + Math.sin(now / 560) * 13, by = v.gold.y + Math.sin(now / 320) * 6; if (seen(bx - 20, bx + 20, by - 20, by + 20)) { glow(bx, by, 24, "rgba(255,220,120,.98)"); img(art.owlet[Math.floor(now / 140) % 3], bx - 18, by - 14, 36, 28); } } }
      fx.forEach(q => { ctx.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.6)); if (q.kind === "text") text(q.text, q.x, q.y, q.text.length > 2 ? 18 : 30, "#5a1f2e"); else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.color; if (q.kind === "confetti") { ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(0, -q.r); ctx.quadraticCurveTo(0, 0, q.r, 0); ctx.quadraticCurveTo(0, 0, 0, q.r); ctx.quadraticCurveTo(0, 0, -q.r, 0); ctx.quadraticCurveTo(0, 0, 0, -q.r); ctx.fill(); } ctx.restore(); } ctx.globalAlpha = 1; });
      if (done) { for (let i = 0; i < 3; i++) { const k = (v.winT - i * .6) / 2.2; if (k > 0 && k < 1 && !calm) { ctx.strokeStyle = `rgba(255,236,160,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.arc(128, 470, 40 + k * 360, 0, 7); ctx.stroke(); } } glow(128, 470, 190, "rgba(255,230,150,.7)", shine * .7); }
      ctx.restore();
      /* sương, cánh hoa, lá tre (theo màn hình) */
      if (w.weather === "mist" && !done) { ctx.fillStyle = "rgba(235,242,246,.14)"; for (let i = 0; i < 3; i++) { const y = vh * (.3 + i * .24), x = calm ? i * 60 : ((now / (60 + i * 18) + i * 200) % (vw + 300)) - 150; ctx.beginPath(); ctx.ellipse(x, y, 150, 22, 0, 0, 7); ctx.fill(); } }
      if (!calm) { const mid = camY + vh * .6, petals = w.weather === "petals" || done ? 26 : mid > 2180 ? 13 : mid < 700 ? 8 : 4, leaf = mid > 1700 && mid < 2150;
        for (let i = 0; i < petals; i++) { const k = (now / (6200 + (i % 5) * 900) + i * .137) % 1, x = ((i * 97 - camX * .5 + Math.sin(now / 900 + i) * 22 - k * 60) % (vw + 40) + vw + 40) % (vw + 40) - 20, y = k * (vh + 40) - 20; ctx.save(); ctx.translate(x, y); ctx.rotate(now / 700 + i); ctx.fillStyle = leaf && i % 3 === 0 ? "rgba(140,190,100,.9)" : i % 2 ? "rgba(255,190,208,.95)" : "rgba(255,226,234,.95)"; ctx.beginPath(); ctx.ellipse(0, 0, leaf && i % 3 === 0 ? 6 : 4, 2.2, 0, 0, 7); ctx.fill(); ctx.restore(); }
        if (w.weather === "lantern") for (let i = 0; i < 8; i++) glow(((i * 157 - camX * .4) % (vw + 40) + vw + 40) % (vw + 40) - 20, vh * .2 + (i * 83) % (vh * .6) + Math.sin(now / 700 + i) * 12, 8 + 3 * Math.sin(now / 260 + i * 2), "rgba(255,200,110,.95)");
      }
      altitude(w, vw, vh);
    };
  }

  /* ================= Thẻ ================= */
  const strokeSvg = (ch, done, pick, size = 100, faint = false) => { const s = KP.strokes(ch) || []; return `<svg viewBox="0 0 109 109" width="${size}" height="${size}" aria-hidden="true"><path d="M54.5 6V103M6 54.5H103" stroke="#d9cfc4" stroke-width="1" stroke-dasharray="4 4" fill="none"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="7">${faint ? s.map(d => `<path d="${d}" stroke="#e4d8c8"/>`).join("") : ""}${s.slice(0, done).map(d => `<path d="${d}" stroke="#3a2f45"/>`).join("")}${pick !== null && pick !== undefined ? `<path d="${s[pick]}" stroke="#c8403a"/>` : ""}</g></svg>`; };
  const forgeSlots = f => `<div class="mt-forge ${f.layout}">${f.parts.map((c, i) => `<span class="mt-slot ${i < f.filled ? "on" : ""}">${i < f.filled ? c : ""}</span>`).join("")}</div>`;
  const spkBtn = (say, label = "Nghe") => say ? `<button class="btn small ghost" data-say="${u.esc(say)}">${label}</button>` : "";
  function wireSay(o) { o.querySelectorAll("[data-say]").forEach(b => b.onclick = () => Snd.say(b.dataset.say)); }
  /* giới thiệu chữ của chuyến: hình, chữ, nghĩa, âm Hán Việt, từ dùng chữ đó, mẹo nhớ */
  function introCard(api, title, button) {
    const w = api.world;
    const rows = w.set.map(ch => { const k = kanji(ch), word = KP.pickWord(ch, () => .5) || {w: k.ex[0].w, r: k.ex[0].r, vi: k.ex[0].vi}, pic = D.pictures.includes(ch) ? MA.picture(ch).toDataURL() : "";
      return `<div class="mt-row">${pic ? `<img src="${pic}" alt="" width="52" height="52">` : `<span class="mt-nopic">${u.esc(k.hv)}</span>`}<b class="jp mt-big" lang="ja">${ch}</b><span class="mt-info"><b>${u.esc(k.hv)}</b> · ${u.esc(k.vi)}<br><span class="small"><span class="jp" lang="ja">${u.esc(word.w)}</span>（<span class="jp" lang="ja">${u.esc(word.r)}</span>） ${u.esc(word.vi)}</span>${D.hints[ch] ? `<br><span class="small muted">Mẹo nhớ: ${u.esc(D.hints[ch])}</span>` : ""}</span>${spkBtn(word.r)}</div>`; }).join("");
    api.card(`<p class="eyebrow">${title}</p>${rows}<p class="muted small">Xem để làm quen, chưa tính là đã nhớ. Mẹo nhớ chỉ giúp liên tưởng, không phải nguồn gốc của chữ.</p><button class="btn primary" id="frGo">${button}</button>`, o => { wireSay(o); o.querySelector("#frGo").onclick = api.resume; const k = kanji(w.set[0]); Snd.say(k.say); });
  }
  function puzzleCard(api, key, note) {
    const w = api.world, voice = Snd.voiceOk(), c = F.card(w, key, voice);
    if (!c) return api.resume();
    let body = "";
    if (c.type === "order") body = `<div class="mt-stage">${strokeSvg(c.ch, c.done, null, 128, c.guided)}${c.guided ? `<span class="small muted">Làm quen: chữ đầy đủ <b class="jp">${c.ch}</b></span>` : ""}</div><p class="small">Nét thứ ${c.done + 1} (làm ${c.need}/${c.total} nét)</p><div class="mt-opts">${c.options.map(o => `<button class="mt-opt" data-v="${o.v}" aria-label="Nét mẫu">${strokeSvg(c.ch, c.done, o.stroke, 78)}${c.guided && o.v === c.answer ? '<span class="small">tiếp theo</span>' : ""}</button>`).join("")}</div>`;
    else if (c.type === "forge" || c.type === "shrine") { const f = c.type === "forge" ? Object.assign({filled: c.filled}, c.forge) : c.forge; body = `${c.hint ? `<p class="small muted">Chữ mẫu: <b class="jp mt-big">${c.hint}</b></p>` : ""}${forgeSlots(f)}${c.missing ? `<p class="small">Còn thiếu ${c.missing} viên thành phần quanh điện thờ.</p>` : `<div class="mt-opts">${c.options.map(o => `<button class="mt-opt jp" lang="ja" data-v="${o.v}">${o.v}</button>`).join("")}</div>`}`; }
    else if (c.typed) body = `<p class="mt-huge jp" lang="ja">${c.big}</p><form id="mtForm" autocomplete="off"><input id="mtIn" type="text" maxlength="24" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Câu trả lời"><button class="btn primary" type="submit">Trả lời</button></form>`;
    else body = `${c.big ? `<p class="${c.type === "sentence" ? "mt-sentence" : "mt-huge"} jp" lang="ja">${u.esc(c.big)}</p>` : ""}<div class="mt-opts">${c.options.map(o => `<button class="mt-opt ${o.jp ? "jp" : "txt"}" data-v="${u.esc(String(o.v))}">${u.esc(o.label)}${o.sub ? `<span class="small">${u.esc(o.sub)}</span>` : ""}</button>`).join("")}</div>`;
    api.card(`<p class="eyebrow">${u.esc(c.title)}</p><p>${u.esc(c.prompt)}</p>${body}${c.note ? `<p class="small muted">${u.esc(c.note)}</p>` : ""}<p class="small mt-fb" aria-live="polite">${note ? u.esc(note) : ""}</p><button class="btn small ghost" id="mtLater">Để sau</button>`, o => {
      wireSay(o); o.querySelector("#mtLater").onclick = api.resume;
      const send = value => {
        Snd.unlock(); const events = F.choose(w, key, value, voice); let again = null, over = false;
        events.forEach(e => {
          if (e.type === "card-wrong") { Snd.sfx("wrong"); again = e.text; }
          else if (e.type === "card-step") { Snd.sfx("stone"); if (e.say) Snd.say(e.say); again = ""; }
          else if (e.type === "type-help") { again = "Hãy gõ câu trả lời."; }
          else over = true;
        });
        F.save(w);
        if (over) { api.resume(); api.view.touchT = .7; api.handle(events.filter(e => !/^card-|type-help/.test(e.type))); }
        else if (again !== null) puzzleCard(api, key, again);
      };
      o.querySelectorAll("[data-v]").forEach(b => b.onclick = () => send(b.dataset.v));
      const form = o.querySelector("#mtForm"); if (form) form.onsubmit = e => { e.preventDefault(); send(o.querySelector("#mtIn").value); };
    });
    if (c.type === "guard" && c.req.audio && c.req.guided) Snd.say(c.req.say);
  }

  /* ================= Phần riêng của khu ================= */
  function start(root) {
    F.save(null);
    const ja = S.settings.mountainJa || "auto", last = S.settings.mountainLast || {};
    const w = F.create({play: P.play(), set: ja === "starter" ? D.starters.slice() : undefined, ja, voice: Snd.voiceOk(), lastSet: last.set, lastTypes: last.types, lastQuests: last.quests, lastForge: last.forge});
    S.setSetting("mountainLast", {set: w.set, types: w.puzzles.map(z => z.type), quests: w.quests.map(q => q.id), forge: w.forge.ch});
    view.play(root, w, true);
  }
  function handle(e, api) {
    const {world: w, view: v, msg, burst} = api, p = w.p, cx = p.x + PW / 2;
    if (e.type === "guide") { F.save(w); introCard(api, "Chữ của chuyến đi", "Lên đường"); }
    else if (e.type === "first") { Snd.sfx("tablet"); v.touchT = .7; burst(D.firstStone[0], 2340, 22, ["#bfeaff", "#fff", "#ffd9e2"]); F.save(w); introCard(api, "Bia đá đầu tiên", "Bắt đầu leo núi"); }
    else if (e.type === "switch") { Snd.sfx("switch"); burst(e.x, p.y, 16, ["#d8f2c4", "#fff"]); msg(e.text, 4200); F.save(w); }
    else if (e.type === "grab") { Snd.sfx(e.kind === "vine" ? "bamboo" : "grab"); }
    else if (e.type === "climbed") { Snd.sfx("step"); }
    else if (e.type === "wind-in") { if (!v.windHint) { v.windHint = true; msg("Gió nâng Mochi lên. Muốn rơi xuyên gió thì giữ nút ▼.", 4600); } Snd.sfx("windlift"); }
    else if (e.type === "puzzle") { Snd.sfx("chime"); const z = w.puzzles[e.i]; msg(e.i === 0 ? "Bia trên đường đá đã tắt: chạm đúng bia để gọi gió." : e.i === 1 ? (z.type === "sentence" ? "Biển trên cầu mây mờ mất một chữ: đến đọc biển." : "Giải biển chỉ dẫn trên mây để lấy mảnh năng lượng.") : "Bia ký ức đã mờ: đến gần rồi khôi phục.", 4600); }
    else if (e.type === "tablet") { return true; }
    else if (e.type === "wrong") { Snd.sfx("wrong"); v.fx.push({kind: "text", text: e.picked, x: cx, y: p.y - 40, vx: 0, vy: -26, g: 0, rot: 0, vr: 0, life: 1.4, max: 1.4}); msg(`Đó là “${e.picked}”${e.ro ? " (" + e.ro + ")" : ""}. Xem lại yêu cầu nhé.`, 3800); F.save(w); }
    else if (e.type === "picked") { Snd.sfx("tablet"); v.touchT = .7; burst(e.x, p.y, 18, ["#ffe27a", "#fff"]); msg(`Đúng tấm biển: ${e.name}.`); setTimeout(() => Snd.say(e.say), 350); F.save(w); }
    else if (e.type === "built") { setTimeout(() => Snd.say(e.say), 600); }
    else if (e.type === "fragment") { Snd.sfx("tablet"); v.touchT = .7; burst(cx, p.y, 28, ["#bfeaff", "#fff", "#ffd9e2"]); msg(`Được mảnh năng lượng (${e.count}/3)` + (e.count === 3 ? ". Mang lên đài trên đỉnh núi." : "."), 4400); api.dirty(); F.save(w); }
    else if (e.type === "wind") { setTimeout(() => { Snd.sfx("windlift"); msg("Bia đá sáng lên: luồng gió bên cạnh Hươu Mori đã thổi.", 4600); }, 1400); }
    else if (e.type === "secret") { Snd.sfx("secret"); msg("Hidden Kanji Shrine – điện thờ chữ bí mật! Gom thành phần rồi ghép ở bàn gỗ.", 5200); }
    else if (e.type === "part") { Snd.sfx("item"); burst(e.x, e.y, 14, ["#bfeaff", "#fff"]); msg(`Nhặt được thành phần ${e.part}.`, 2600); F.save(w); }
    else if (e.type === "card") { api.card("", null); puzzleCard(api, e.key); }
    else if (e.type === "forge") { msg(`Còn thiếu ${e.missing} viên thành phần.`); }
    else if (e.type === "forged") { Snd.sfx("gate"); burst(D.forgeAt[0], 1060, 34, ["#ffe27a", "#fff", "#bfeaff"]); setTimeout(() => msg(`Ghép thành ${e.ch} (${e.hv} – ${e.vi})${e.outside ? " · ngoài phạm vi N5" : ""}. Rương trên cao đã mở khóa.`, 6000), 50); F.save(w); }
    else if (e.type === "chest-locked") { Snd.sfx("talk"); msg("Rương khóa bằng bia ghép: ghép chữ ở bàn gỗ phía dưới trước.", 4200); }
    else if (e.type === "altar") { if (e.missing) msg(`Đài cần đủ ba mảnh năng lượng. Còn thiếu ${e.missing}.`, 4200); else if (e.inserted) { Snd.sfx("chime"); burst(D.altar[0], 520, 26, ["#ffe27a", "#fff"]); F.save(w); } }
    else if (e.type === "gate") { v.winT = 0; Snd.sfx("gate"); for (let i = 0; i < 4; i++) burst(D.gate[0] - 80 + i * 60, 470, 18, ["#ffc2d4", "#fff0f4", "#ffe27a"], "confetti", 190); msg("Cổng Torii đã mở, đèn lồng sáng lên! Đi vào đền.", 5200); if (e.say) setTimeout(() => Snd.say(e.say), 400); api.dirty(); F.save(w); }
    else if (e.type === "item") { if (e.kind === "scroll") e.say = C.item(D.collection.scroll.find(q => q[0] === e.id)[1]).say; return false; }
    else return false;
    return true;
  }
  const view = JP.areaView({
    wrapClass: "fr-mount", overlay: true, down: true, heroLook: {mountain: true},
    /* điện thoại: khung cao hết màn, thấy được bệ phía trên; máy rộng: nhìn rộng theo chiều ngang */
    frame: (w, room, wide, avail) => { if (wide) { const h = room; return {h, k: Math.max(h / 480, w / 860)}; } const h = Math.max(260, avail); return {h, k: w > h * 1.1 ? h / 420 : Math.max(w / 306, h / 700)}; },
    /* theo độ cao: đang đứng thì Mochi ở khoảng 60% khung; leo hoặc theo gió thì nhìn lên; đang rơi thì nhìn xuống chỗ đáp */
    aim: (world, v) => { const p = world.p, feet = p.y + PH, tall = v.vh > v.vw * 1.2;
      let at = tall ? .6 : .66; if (p.climb || p.wind) at = .7; else if (!p.on && p.vy > 200) at = Math.max(.4, at - (p.vy - 200) / 1400);
      let x = p.x + PW / 2 - v.vw * (p.face > 0 ? .42 : .58), y = feet - v.vh * at;
      if (world.gate && p.on === "top" && (v.winT < 3 || world.done)) { x = 200 - v.vw / 2; y = 590 - v.vh * (tall ? .66 : .78); }
      return [Math.max(0, Math.min(D.width - v.vw, x)), Math.max(120, Math.min(D.base + v.vh * (tall ? .23 : .2) - v.vh, y))]; },
    route: "mountain", name: "Kanji Mountain", F, painter, jaKey: "mountainJa", ja: JA, start,
    art: () => MA.build(), treasures: () => MA.treasures(), icon: (art, kind, id) => kind === "scroll" ? art.scroll : art.icons[id],
    shelves: {treasure: "Cổ vật của ngôi đền", scroll: "Cuộn thư Kanji", badge: "Huy hiệu"}, hidden: kind => kind === "badge" ? "Khôi phục ngôi đền lần đầu." : "Còn ẩn đâu đó trên núi.",
    aria: "Núi Kanji. Điều khiển Mochi leo núi, khôi phục bia đá và mở lại ngôi đền.", bagLabel: "Mảnh năng lượng đã có",
    bag: w => w.puzzles.map((z, i) => `<i class="${z.got ? "on" : ""}">${z.got ? i + 1 : ""}</i>`).join(""),
    quest: w => w.quests.length ? "Nhiệm vụ phụ: " + w.quests.map(q => q.st.done ? "đã xong" : JP.quest.label(F.questDef(q.id), q.st)).join(" · ") : "",
    hints: {match: "Làm quen: tìm đúng chữ mẫu.", recog: "Chạm bia có chữ đúng nghĩa.", listen: "Nghe từ rồi tìm chữ.", word: "Chạm bia ghi đúng cách đọc.", recall: "Tự nhớ.", apply: "Hiểu câu rồi chọn."},
    view: w => ({winT: w.gate ? 9 : 0, touchT: 0, section: -1, windHint: false}),
    tick: (w, v, dt) => { v.touchT = Math.max(0, v.touchT - dt); if (w.gate) v.winT += dt; if (!w.p.on) return; const i = F.section(w.p.x + PW / 2, w.p.y + PH); if (i !== v.section) { const first = v.section < 0; v.section = i; if (!first) { const el = document.querySelector("#frMsg"), n = F.sectionName(i); if (el && !el.classList.contains("on")) { el.textContent = n[1] + " · " + n[0]; el.classList.add("on"); setTimeout(() => { if (el.textContent.endsWith(n[0])) el.classList.remove("on"); }, 2600); } } } },
    ambience: w => { Snd.theme("mountain"); const y = w.p.y, windy = y < 1700 ? Math.min(1, (1700 - y) / 900 + .3) : .18; const asking = !!F.request(w, true); Snd.ambience(asking ? windy * .25 : windy, y > 1750 && y < 2150 && !asking); },
    handle, itemName, crystalMsg: "Pha lê vụn: +3 xu khi hoàn thành.", guideMsg: "Cú con đã đậu bên một món đồ.", chestMsg: "Kho báu điện thờ: 15 xu và đèn trang trí cho quán!", winMsg: "Mochi đã khôi phục ngôi đền!",
    checkpointMsg: "Đèn lồng sáng: nếu rơi xa, Mochi quay lại đây.", fallMsg: "Rơi khá xa! Về lại đèn lồng gần nhất, không mất gì.", fallSfx: "windlift",
    intro: w => ({eyebrow: `Núi Kanji · ${D.weatherName[w.weather]}`, html: `<p>Ánh hải đăng chỉ về một ngọn núi cổ. Leo lên đỉnh, khôi phục bia đá để lấy <b>ba mảnh năng lượng</b> và mở lại ngôi đền.</p><p class="small">Leo thang, dây: đứng ở chân rồi giữ nút nhảy. Leo xuống: nút ▼.</p>${w.quests.length ? `<p class="small">Nhiệm vụ phụ (không bắt buộc): <b>${w.quests.map(q => u.esc(F.questDef(q.id).name)).join(", ")}</b></p>` : ""}`}),
    results: (w, e) => { const by = {}; Object.entries(w.traces).forEach(([slot, tr]) => { const key = tr.kind === "match" || tr.kind === "unheard" ? "match" : w.abil[slot]; const r = by[key] || (by[key] = {n: 0, ok: 0}); r.n++; if (tr.first) r.ok++; });
      const rows = Object.entries(by).map(([k, r]) => `<div class="lvl-row"><span>${k === "match" ? "Làm quen (có đáp án mẫu)" : ABILITY[k] || k}</span><span class="small">đúng ngay ${r.ok}/${r.n}</span></div>`).join("");
      return {title: "Ngôi đền đã sống lại!", again: "Leo lại (núi đổi khác)", explore: `Xu nhặt ${F.collected(w)}/${w.coins.length} · Pha lê vụn ${e.crystals || 0} · Thưởng ${e.coins} xu (ví Piggy: ${P.wallet.balance()} xu)${e.first ? " · Thành tựu: Người giữ đền" : ""}${w.chest ? " · Quà: đèn đền cho quán" : ""}`, extra: `${rows ? `<p class="eyebrow">Theo từng năng lực</p>${rows}<p class="muted small">Biết nghĩa chưa có nghĩa là biết cách đọc hay biết viết. Ghép chữ và chọn nét không tính là tự viết.</p>` : ""}<p class="small">Từ sân đền, Mochi thấy một thung lũng đầy chữ dưới biển mây. Manh mối cho chuyến đi sau đã được ghi vào sổ.</p>`}; },
    resume: w => `đã có ${F.fragments(w)}/3 mảnh`,
    hero: {title: "Núi Kanji", ja: "漢字の山", text: "Leo núi theo chiều dọc, khôi phục bia đá, ghép thành phần chữ và mở lại ngôi đền trên đỉnh.", enter: "Lên núi", stars: "Sao: khôi phục ngôi đền · khám phá kho báu bí mật · làm xong nhiệm vụ phụ. Trả lời sai tiếng Nhật không bị trừ sao.", note: "Người mới bắt đầu với 山 川 木, có đủ hình, nghĩa và cách đọc qua từ. Kanji lấy từ giáo trình N5 của app; chưa được người bản ngữ rà soát."}
  });
  JP.views.mountain = view.view;
  JP.mountainView = {stop: view.stop, running: view.running, get: view.get, start, puzzleCard};
})();
