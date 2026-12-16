/* Hiragana Forest: bộ vẽ cảnh và phần riêng của khu. Khung màn chơi (điều khiển, vòng lặp, lời nhắc) ở area-view.js. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, F = JP.forest, A = JP.forestArt, Snd = JP.forestAudio, Fx = JP.forestFx, P = JP.piggy, D = F.D;
  const {PW, PH} = F;
  const JA = {auto: "Theo tiến độ của bạn", starter: "Chỉ あ い う", listen: "Thử thách: chỉ nghe", recall: "Thử thách: tự nhớ"};
  const ANCIENT = [[120, "g0"], [760, "g1"], [1330, "g1"], [1640, "g2"], [2880, "g3"], [3350, "g3"], [4090, "g4"], [4560, "g5"], [6380, "g7"]];
  const itemName = it => { const c = (D.collection[it.kind] || []).find(q => q[0] === it.id); if (!c) return "Pha lê"; if (it.kind === "scroll") { const v = C.vocab[c[1]]; return `Cuộn giấy ${v.reading} (${v.ro}) – ${v.vi}`; } return c[1]; };
  /* ================= Vẽ ================= */
  function painter(screen, art) {
    let ctx = screen, camBottom = 0;
    const {lg, rg, ell, rr, path, seeded} = A;
    const soil = ctx.createPattern(art.soil, "repeat");
    const img = (c, x, y, scale = 0.5, w, h) => ctx.drawImage(c, x, y, w || c.width * scale, h || c.height * scale);
    const kana = (t, x, y, size, color = "#4a3d6b") => { ctx.font = `700 ${size}px ${art.jpf}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(t, x, y); };
    const glows = {}, blocks = {}, RES = 1.5;
    const glowSprite = color => glows[color] || (glows[color] = (() => { const [c, g] = A.make(64, 64); const k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, color); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return c; })());
    const glow = (x, y, r, color, alpha = 1) => { const was = ctx.globalAlpha; ctx.globalAlpha = was * Math.max(0, Math.min(1, alpha)); ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = was; };
    /* khối đất, bục: vẽ một lần (kể cả bóng đổ) rồi dùng lại như ảnh */
    const cached = (key, w, h, paint) => blocks[key] || (blocks[key] = (() => { const [c, g] = A.make(w, h, RES); const keep = ctx; ctx = g; paint(); ctx = keep; return c; })());
    const tile = (c, camX, k, y, vw) => { const w = 960; let x = -((camX * k) % w); if (x > 0) x -= w; for (; x < vw; x += w) ctx.drawImage(c, Math.floor(x), y, w + 1, 340); };

    function ground(name, x0, x1, top) {
      const w = x1 - x0, c = cached("g" + name, w + 24, 200, () => { ctx.translate(12 - x0, 16 - top); soilBlock(x0, x1, top, top + 150); });
      ctx.drawImage(c, x0 - 12, top - 16, c.width / RES, c.height / RES);
      if (camBottom > top + 160) { ctx.fillStyle = "#8a6355"; ctx.fillRect(x0 + 6, top + 158, w - 12, camBottom - top - 150); }
    }
    /* mép vực: đá lởm chởm và rễ cây (chỉ trang trí, không đổi va chạm) */
    function ravine(x, top, dir) {
      [[6, 26, 11], [2, 56, 14], [8, 92, 10], [3, 120, 12]].forEach(([dx, dy, r]) => { ell(ctx, x - dir * dx, top + dy, r, r * .72, "#b9937a"); ell(ctx, x - dir * (dx + 2), top + dy - 3, r * .55, r * .3, "rgba(255,235,215,.55)"); });
      ctx.strokeStyle = "#8f6a55"; ctx.lineCap = "round"; [[14, 3.4], [38, 2.4], [70, 2]].forEach(([dy, w2], i) => { ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(x - dir * 12, top + dy); ctx.bezierCurveTo(x + dir * 9, top + dy + 8, x - dir * 3, top + dy + 28, x + dir * (5 - i), top + dy + 40 + i * 8); ctx.stroke(); });
      ell(ctx, x + dir * 4, top + 54, 4.4, 2.8, "#8cc6a0");
    }
    function soilBlock(x0, x1, top, bottom) {
      ctx.save(); ctx.shadowColor = "rgba(70,50,110,.22)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = "#cfa583"; rr(ctx, x0, top + 4, x1 - x0, bottom - top + 30, 16); ctx.fill(); ctx.restore();
      ctx.save(); rr(ctx, x0, top + 4, x1 - x0, bottom - top + 30, 16); ctx.clip(); ctx.fillStyle = soil; ctx.fillRect(x0, top, x1 - x0, bottom - top + 30);
      ctx.fillStyle = lg(ctx, top, top + 120, "rgba(255,230,200,.25)", "rgba(80,45,40,.38)"); ctx.fillRect(x0, top, x1 - x0, bottom - top + 30); ctx.restore();
      ctx.fillStyle = lg(ctx, top - 2, top + 22, "#c9efd3", "#6fb58f"); ctx.beginPath(); ctx.moveTo(x0, top + 12); ctx.quadraticCurveTo(x0, top, x0 + 14, top); ctx.lineTo(x1 - 14, top); ctx.quadraticCurveTo(x1, top, x1, top + 12);
      for (let x = x1; x > x0; x -= 22) ctx.quadraticCurveTo(x - 11, top + 28, Math.max(x0, x - 22), top + 13);
      ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.55)"; rr(ctx, x0 + 12, top + 2, x1 - x0 - 24, 3.4, 2); ctx.fill();
      if (x0 > 0 && !D.ground.some(g => g[2] === x0)) ravine(x0, top, -1); if (x1 < D.width && !D.ground.some(g => g[1] === x1)) ravine(x1, top, 1);
      const r = seeded(Math.floor(x0) + 11); ctx.strokeStyle = "#7fc29c"; ctx.lineWidth = 2; ctx.lineCap = "round";
      for (let x = x0 + 18; x < x1 - 12; x += 26 + r() * 30) { ctx.beginPath(); ctx.moveTo(x, top + 1); ctx.lineTo(x - 3, top - 6 - r() * 4); ctx.moveTo(x + 3, top + 1); ctx.lineTo(x + 5, top - 5 - r() * 5); ctx.stroke(); }
    }
    function platform(s, alpha) {
      if (s.kind === "light") return;
      const w = Math.round(s.x1 - s.x0), c = cached(s.kind + w, w + 24, 48, () => { ctx.translate(12, 10); woodStone({x0: 0, x1: w, y: 0, kind: s.kind}); });
      const was = ctx.globalAlpha; ctx.globalAlpha = was * alpha; ctx.drawImage(c, s.x0 - 12, s.y - 10, c.width / RES, c.height / RES); ctx.globalAlpha = was;
    }
    function woodStone(s) {
      const w = s.x1 - s.x0; ctx.save(); ctx.shadowColor = "rgba(70,50,110,.28)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5;
      if (s.kind === "stone") { ctx.fillStyle = lg(ctx, s.y, s.y + 24, "#e6e0f4", "#9a90bd"); rr(ctx, s.x0, s.y, w, 22, 10); ctx.fill(); ctx.restore(); ctx.strokeStyle = "rgba(110,98,150,.55)"; ctx.lineWidth = 1.5; for (let x = s.x0 + 28; x < s.x1 - 10; x += 30) { ctx.beginPath(); ctx.moveTo(x, s.y + 6); ctx.lineTo(x - 4, s.y + 20); ctx.stroke(); }
        ctx.fillStyle = "#93ccab"; rr(ctx, s.x0 + 5, s.y - 2, w * .46, 8, 4); ctx.fill(); rr(ctx, s.x0 + w * .64, s.y - 2, w * .27, 7, 4); ctx.fill(); for (let x = s.x0 + 14; x < s.x0 + w * .46; x += 15) ell(ctx, x, s.y + 6, 4, 3 + (x % 5), "#93ccab"); ell(ctx, s.x0 + w * .2, s.y - 1, 9, 2, "#c4ecd2"); }
      else if (s.kind === "light") { ctx.restore(); }
      else { ctx.fillStyle = lg(ctx, s.y, s.y + 20, "#e3b78f", "#a97451"); rr(ctx, s.x0, s.y, w, 19, 8); ctx.fill(); ctx.restore(); ctx.strokeStyle = "rgba(120,74,48,.55)"; ctx.lineWidth = 1.4; for (let x = s.x0 + 26; x < s.x1 - 8; x += 28) { ctx.beginPath(); ctx.moveTo(x, s.y + 2); ctx.lineTo(x, s.y + 17); ctx.stroke(); }
        ctx.strokeStyle = "rgba(140,90,58,.55)"; ctx.lineWidth = 1; for (let x = s.x0 + 6; x < s.x1 - 20; x += 34) { ctx.beginPath(); ctx.moveTo(x, s.y + 8); ctx.quadraticCurveTo(x + 9, s.y + 5, x + 18, s.y + 9); ctx.moveTo(x + 8, s.y + 14); ctx.quadraticCurveTo(x + 16, s.y + 12, x + 24, s.y + 15); ctx.stroke(); } ell(ctx, s.x0 + w * .55, s.y + 11, 3.4, 2.2, "rgba(120,74,48,.6)"); ctx.fillStyle = "rgba(255,240,220,.6)"; rr(ctx, s.x0 + 6, s.y + 2, w - 12, 3, 2); ctx.fill(); [s.x0 + 9, s.x1 - 9].forEach(x => ell(ctx, x, s.y + 11, 2.4, 2.4, "#7c5237")); ell(ctx, s.x0 + 18, s.y - 1, 12, 5, "#9bd2ae"); ell(ctx, s.x1 - 22, s.y - 1, 9, 4, "#9bd2ae"); }
    }
    function water(x0, x1, y, bottom, now) {
      ctx.fillStyle = lg(ctx, y, bottom, "rgba(170,220,248,.95)", "rgba(96,150,215,.98)"); ctx.beginPath(); ctx.moveTo(x0, bottom); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, y + Math.sin((x + now / 6) / 24) * 3); ctx.lineTo(x1, bottom); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.75)"; for (let x = x0 + 14; x < x1 - 10; x += 56) { const k = (x + now / 22) % 40; rr(ctx, x + k - 20, y + 14 + (x % 3) * 9, 16, 2.4, 1.2); ctx.fill(); }
    }
    function waterfall(now, alpha, bottom, rocks = true) {
      const [x0, x1] = D.waterfall, top = -150;
      const rock = (x, y, r, k) => { const pt = i => { const an = (i % 7) / 7 * Math.PI * 2, rr2 = r * (1 + .12 * Math.sin((i % 7) * 2.3 + k)); return [x + Math.cos(an) * rr2, y + Math.sin(an) * rr2 * .85]; }, mid = i => { const a = pt(i), b = pt(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; ctx.beginPath(); ctx.moveTo(...mid(0)); for (let i = 1; i <= 7; i++) ctx.quadraticCurveTo(...pt(i), ...mid(i)); ctx.closePath(); ctx.fillStyle = rg(ctx, x, y, r, "#cfc7e4", "#776d98"); ctx.fill(); ctx.strokeStyle = "rgba(90,80,125,.45)"; ctx.lineWidth = 1.5; ctx.stroke(); };
      if (rocks) {
        const pad = 70, c = cached("falls", x1 - x0 + pad * 2, 640, () => { ctx.translate(pad - x0, 200); paintRocks(); });
        ctx.drawImage(c, x0 - pad, -200, c.width / RES, c.height / RES);
      }
      function paintRocks() {
        for (let y = top, k = 0; y < 430; y += 34, k++) { rock(x0 - 16 - (k % 3) * 6, y, 28 + (k % 4) * 4, k); rock(x1 + 16 + ((k + 1) % 3) * 6, y + 17, 27 + ((k + 2) % 4) * 4, k + 3); if (k % 3 === 1) { ell(ctx, x0 - 6, y - 20, 22, 7, "#8fc6a4"); ell(ctx, x1 + 8, y - 4, 18, 6, "#8fc6a4"); } }
        for (let x = x0 - 20, k = 0; x < x1 + 30; x += 40, k++) rock(x, top - 6 + (k % 2) * 8, 30 + (k % 3) * 4, k + 7);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = lg(ctx, top, 400, "rgba(214,240,255,.92)", "rgba(128,188,235,.88)"); ctx.fillRect(x0, top, x1 - x0, 400 - top);
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let i = 0; i < 26; i++) { const x = x0 + 8 + (i * 37) % (x1 - x0 - 14), y = top + ((now / 3.2 + i * 83) % (400 - top - 30)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22 + (i % 4) * 8); ctx.stroke(); }
      ctx.globalAlpha = Math.min(1, alpha + .2); for (let x = x0; x <= x1; x += 24) ell(ctx, x, 398 + Math.sin(now / 130 + x) * 3, 18, 9, "rgba(255,255,255,.85)"); ctx.globalAlpha = 1;
    }
    function stone(x, y, ch, now, o = {}) {
      const float = o.still ? 0 : Math.sin(now / 420 + x) * 3;
      glow(x, y - 34 + float, o.ready ? 56 : 40, o.done ? "rgba(255,225,130,.9)" : "rgba(190,170,255,.85)", .55 + Math.sin(now / 300 + x) * .18);
      img(art.stone, x - 26, y - 57 + float, 1, 52, 57); kana(ch, x, y - 29 + float, 23);
    }

    function vinePlat(src) {
      const wd = Math.round(src.x1 - src.x0), c = cached("vine" + wd, wd + 24, 64, () => { ctx.translate(12, 8); vinePaint({x0: 0, x1: wd, y: 0}); });
      ctx.drawImage(c, src.x0 - 12, src.y - 8, c.width / RES, c.height / RES);
    }
    function vinePaint(s) {
      const wd = s.x1 - s.x0; ctx.strokeStyle = "#5f9c78"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.x0 + 4, s.y + 8); for (let x = s.x0 + 4; x <= s.x1 - 4; x += 8) ctx.lineTo(x, s.y + 8 + Math.sin(x / 9) * 3); ctx.stroke();
      ctx.fillStyle = lg(ctx, s.y, s.y + 12, "#cbefd6", "#69b08b"); rr(ctx, s.x0, s.y, wd, 11, 6); ctx.fill();
      for (let x = s.x0 + 8; x < s.x1 - 4; x += 15) ell(ctx, x, s.y + 11 + (x % 4), 7, 4, x % 2 ? "#8fcba8" : "#a9dcbe", .5);
      [s.x0 + 12, s.x1 - 14].forEach((x, i) => img(art.vine, x - 7, s.y + 6, 1, 14, 38 + i * 8));
    }
    /* đường còn khuất: nét mờ và đốm sáng dẫn từ công tắc tới, để người chơi tự nhận ra */
    function hiddenPath(sw, list, now, calm) {
      ctx.globalAlpha = .3; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.setLineDash([4, 7]); list.forEach(([, x, y, wd]) => { rr(ctx, x, y, wd, 11, 6); ctx.stroke(); }); ctx.setLineDash([]); ctx.globalAlpha = 1;
      const [s, x] = sw.at, y0 = F.groundY(s) - 36, [tx, ty] = sw.toward;
      for (let i = 0; i < 5; i++) { const k = calm ? (i + 1) / 6 : (now / 2200 + i / 5) % 1; glow(x + (tx - x) * k, y0 + (ty - y0) * k - Math.sin(k * Math.PI) * 28, 8, "rgba(210,255,225,.95)", Math.sin(k * Math.PI)); }
    }
    function npcDraw(w, n, now, calm) {
      const y = F.groundY(n.s), s = F.qStep(w), want = s && (s.type === "talk" || s.type === "give") && s.npc === n.id, frame = !calm && (want ? Math.floor(now / 420) % 2 : now % 3200 < 260 ? 1 : 0);
      const near = Math.abs(w.p.x + PW / 2 - n.x) < 90;
      img(art.npc[n.id][near && w.quest && w.quest.st.done ? 1 : frame ? 1 : 0], n.x - 26, y - 60 + (calm ? 0 : Math.sin(now / 520 + n.x) * 1.2), 1, 52, 62);
      if (want) { const by = y - 76 + (calm ? 0 : Math.sin(now / 240) * 3); glow(n.x, by, 20, "rgba(255,235,120,.95)"); ell(ctx, n.x, by, 9, 9, "#ffd45e"); ctx.fillStyle = "#6b4a10"; rr(ctx, n.x - 1.6, by - 6, 3.2, 7.4, 1.6); ctx.fill(); ell(ctx, n.x, by + 4.6, 1.9, 1.9, "#6b4a10"); }
    }
    function signDraw(w, q, now) {
      const y = F.groundY(q.s), def = F.questDef(w.quest.id);
      if (def.pick === "object") { glow(q.x, y - 30, 34, "rgba(255,240,190,.9)", .7); img(art.plinth, q.x - 22, y - 20, 1, 44, 21); img(art.objects[q.v], q.x - 20, y - 56 + Math.sin(now / 400 + q.x) * 2, 1, 40, 40); return; }
      img(art.board, q.x - 36, y - 72, 1, 72, 74); const text = def.pick === "kana" ? q.v : C.vocab[q.v].reading; kana(text, q.x, y - 45, def.pick === "kana" ? 25 : text.length > 2 ? 16 : 20);
    }
    function treasure(it, now, calm) {
      const y = it.y + (calm ? 0 : Math.sin(now / 380 + it.x) * 3), c = it.kind === "special" ? art.special[it.id] : art[it.kind];
      glow(it.x, y, it.kind === "crystal" ? 24 : 32, it.kind === "crystal" ? "rgba(170,225,255,.95)" : it.kind === "special" ? "rgba(255,225,130,.95)" : "rgba(240,200,255,.95)", .75 + Math.sin(now / 260 + it.x) * .2);
      const size = it.kind === "crystal" ? [20, 25] : it.kind === "scroll" ? [30, 25] : [28, 29]; img(c, it.x - size[0] / 2, y - size[1] / 2, 1, size[0], size[1]);
      if (!calm && Math.floor(now / 170 + it.x) % 7 === 0) { ctx.fillStyle = "#fff"; ctx.fillRect(it.x + 12, y - 14, 3, 3); }
    }
    function carried(w) {
      const s = F.qStep(w); if (!s || s.type !== "give") return null; const def = F.questDef(w.quest.id);
      if (w.quest.id === "carrot") return art.carrot; if (w.quest.id === "letter") return art.letter;
      return def.pick === "object" ? art.objects[w.quest.target] : def.pick ? art.board : null;
    }

    return function draw(w, v, now) {
      const {vw, vh, camX, camY, calm, fx} = v, p = w.p, lit = w.bridge.placed === 3, t = calm ? 0 : now;
      ctx.fillStyle = lg(ctx, 0, vh, lit ? "#8f86d6" : "#bfe0fb", lit ? "#f3c6dc" : "#e6f3f6", lit ? "#ffeccd" : "#fdf0f3"); ctx.fillRect(0, 0, vw, vh);
      glow(vw * .78, 70, 90, lit ? "rgba(255,236,170,1)" : "rgba(255,246,200,.95)");
      const lift = (480 - vh) - camY;
      if (!calm) { ctx.fillStyle = "rgba(255,255,255,.13)"; for (let i = 0; i < 3; i++) { const x = vw * (.25 + i * .28) + Math.sin(now / 2600 + i) * 18; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x - 70, vh); ctx.lineTo(x - 150, vh); ctx.fill(); } }
      for (let i = 0; i < 6; i++) { const cx2 = ((i * 263 - camX * .06 + (calm ? 0 : now / 120)) % (vw + 220) + vw + 220) % (vw + 220) - 110, cy2 = 46 + (i * 71) % Math.max(60, vh - 380); ctx.globalAlpha = lit ? .35 : .85; [[0, 0, 20], [26, -9, 26], [55, 1, 19], [28, 7, 23]].forEach(([dx, dy, r]) => ell(ctx, cx2 + dx, cy2 + dy, r, r * .72, "#ffffff")); ctx.globalAlpha = 1; }
      Fx.sky(ctx, calm ? "sun" : w.weather, vw, vh, lit && !calm);
      tile(art.far, camX, .1, vh - 408 + lift * .15, vw); ctx.globalAlpha = .62; tile(art.mid, camX, .28, vh - 352 + lift * .35, vw); ctx.globalAlpha = .8; tile(art.near, camX, .52, vh - 300 + lift * .6, vw); ctx.globalAlpha = 1;
      ctx.fillStyle = lg(ctx, vh - 190, vh, "rgba(222,242,235,0)", "rgba(222,242,235,.55)"); ctx.fillRect(0, vh - 190, vw, 190);
      ctx.save(); ctx.translate(-Math.round(camX * 2) / 2, -Math.round(camY * 2) / 2);
      const seen = (x0, x1) => x1 > camX - 160 && x0 < camX + vw + 160, bottom = camY + vh; camBottom = bottom;
      const surf = F.surfaces(w);
      ANCIENT.forEach(([x, s], i) => { if (x + 132 > camX && x - 132 < camX + vw) img(art.ancient[i % 2], x - 132, F.groundY(s) - 300, 1, 264, 308); }); ctx.globalAlpha = .8;
      [[4790, "g6", 0], [5080, "g6", 1], [5300, "g6", 0], [4400, "g5", 1]].forEach(([x, s, k]) => { if (seen(x - 30, x + 30)) { const h = k ? 56 : 84; img(art.pillars[k], x - 23, F.groundY(s) - h + 2, 1, 46, h); } }); ctx.globalAlpha = 1;
      art.deco.forEach(d => { if (!seen(d.x, d.x)) return; const g = D.ground.find(q => d.x > q[1] + 30 && d.x < q[2] - 30); if (!g || (d.x > D.waterfall[0] - 70 && d.x < D.waterfall[1] + 70)) return; const y = g[3] + 4;
        if (d.kind === "tree") { const c = art.trees[d.v % 3], sway = calm ? 0 : Math.sin(now / 1400 + d.x) * .012, wd = c.width / 2 * .82 * d.s, ht = c.height / 2 * .82 * d.s; ctx.save(); ctx.translate(d.x, y); ctx.rotate(sway); img(c, -wd / 2, -ht, 1, wd, ht); ctx.restore(); }
        else if (d.kind === "bush") img(art.bush, d.x - 24 * d.s, y - 22 * d.s, 1, 48 * d.s, 25 * d.s);
        else { ctx.save(); ctx.translate(d.x, y); ctx.rotate(calm ? 0 : Math.sin(now / 600 + d.x) * .09); img(art.flowers[d.v % 4], -6, -16, 1, 11, 15); img(art.flowers[(d.v + 1) % 4], 6, -12, 1, 9, 12); ctx.restore(); } });
      if (seen(D.waterfall[0] - 40, D.waterfall[1] + 40)) waterfall(t, w.secret ? .5 : 1, bottom);
      /* khe nước và vực dưới cầu */
      for (let i = 0; i < D.ground.length - 1; i++) { const a = D.ground[i][2], b = D.ground[i + 1][1]; if (b > a && seen(a, b)) water(a - 16, b + 16, 442, bottom + 20, t); }
      D.ground.forEach(([n, x0, x1, top]) => { if (!seen(x0, x1)) return; ground(n, x0, x1, top); for (let x = x0 + 40, i = 0; x < x1 - 20; x += 87, i++) if (seen(x, x)) Fx.grass(ctx, x + (i * 31) % 29, top, t, i + Math.floor(x0 / 7)); });
      D.switches.forEach(sw => { const list = D.gated.filter(g => g[5] === sw.id); if (!w.sw[sw.id] && seen(Math.min(sw.at[1], sw.toward[0]) - 60, Math.max(sw.at[1], sw.toward[0]) + 60)) hiddenPath(sw, list, now, calm); if (seen(sw.at[1] - 40, sw.at[1] + 40)) img(art.lever[w.sw[sw.id] ? 1 : 0], sw.at[1] - 24, F.groundY(sw.at[0]) - 48, 1, 48, 51); });
      D.forks.forEach(([x, s]) => { if (seen(x - 60, x + 60)) img(art.fork, x - 52, F.groundY(s) - 100, 1, 104, 102); });
      surf.forEach(s => { if (s.solid || s.kind === "light" || !seen(s.x0, s.x1)) return; if (s.kind === "lily") { const bob = calm ? 0 : Math.sin(now / 600 + s.x0) * 1.4; img(art.lily, s.x0 - 7, s.y - 6 + bob, 1, s.x1 - s.x0 + 14, 28); return; } if (s.kind === "vine") return vinePlat(s); if (s.kind === "mover") { ctx.strokeStyle = "rgba(110,160,130,.55)"; ctx.lineWidth = 2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(s.x0 + 16, s.y - 4); ctx.lineTo(s.x0 + 16, s.y - 46); ctx.moveTo(s.x1 - 16, s.y - 4); ctx.lineTo(s.x1 - 16, s.y - 46); ctx.stroke(); ctx.setLineDash([]); glow((s.x0 + s.x1) / 2, s.y + 18, 52, "rgba(150,230,255,.65)"); platform({x0: s.x0, x1: s.x1, y: s.y, kind: "wood"}, 1); } else platform(s, s.hidden && !w.secret ? .28 : 1); });
      D.mushrooms.forEach(([x, y]) => { if (!seen(x - 40, x + 40)) return; const k = v.bounce > 0 ? 1 - v.bounce * .9 : 1; img(art.mushroom, x - 35, y - 46 * k, 1, 70, 50 * k); glow(x, y - 44, 34, "rgba(255,190,210,.6)", .6); });
      /* bia đá, đèn, bàn đá, bệ, cầu, cổng */
      if (seen(D.tablet[0] - 80, D.tablet[0] + 80)) { if (!w.tablet) glow(D.tablet[0], 350, 66, "rgba(255,235,150,.85)", .6 + Math.sin(now / 260) * .25); img(art.tablet, D.tablet[0] - 52, F.groundY(D.tablet[1]) - 72, 1, 104, 72); }
      D.checkpoints.forEach(([x, s], i) => { if (i === 0 || !seen(x - 40, x + 40)) return; img(art.lantern[w.lit.includes(i) ? 1 : 0], x - 20, F.groundY(s) - 66, 1, 40, 66); });
      F.npcAt(w).forEach(n => { if (seen(n.x - 40, n.x + 40)) npcDraw(w, n, now, calm); });
      const qs = F.qStep(w);
      if (qs && qs.type === "collect") w.quest.items.forEach(it => { if (it.got || !seen(it.x - 30, it.x + 30)) return; const y = F.groundY(it.s) - 22 + (calm ? 0 : Math.sin(now / 340 + it.x) * 3); glow(it.x, y, 26, "rgba(255,205,140,.95)"); img(art.carrot, it.x - 11, y - 14, 1, 22, 28); });
      if (qs && qs.type === "pick") w.quest.signs.forEach(q => { if (seen(q.x - 40, q.x + 40)) signDraw(w, q, now); });
      w.items.forEach(it => { if (it.got || (it.fly && !w.fly.there) || !seen(it.x - 30, it.x + 30)) return; if (D.gated.some(g => g[0] === it.s && !w.sw[g[5]])) ctx.globalAlpha = .45; treasure(it, now, calm); ctx.globalAlpha = 1; });
      if (lit) { const k = Math.min(1, v.winT / 2.4); for (let i = 0; i < 26; i++) { const x = D.altar[0] - 160 + i * 31 + (i % 3) * 7, g = D.ground.find(q => x > q[1] + 8 && x < q[2] - 8); if (g && seen(x, x)) { const sz = Math.max(0, Math.min(1, k * 2 - i / 26)); img(art.flowers[i % 4], x - 6 * sz, g[3] - 15 * sz + 3, 1, 12 * sz, 16 * sz); } } if (!calm) Fx.wave(ctx, D.altar[0] + 40, D.base - 40, v.winT / 1.8); }
      w.zones.forEach(z => { if (z.got) return; z.stones.forEach(s => { if (seen(s.x - 40, s.x + 40)) stone(s.x, F.surfaces(w).find(q => q.n === s.s).y, s.ch, t); }); });
      const ch = D.chest; if (seen(ch[0] - 50, ch[0] + 50)) { ctx.globalAlpha = w.secret ? 1 : .35; const f = !w.chest ? 0 : v.chestT > .25 ? 1 : 2; img(art.chest[f], ch[0] - 32, F.groundY(ch[1]) - 60, 1, 64, 62); ctx.globalAlpha = 1; }
      if (seen(D.altar[0] - 60, D.bridge.x1 + 400)) {
        const all = w.zones.every(z => z.got), gy = D.base;
        if (all && !lit) glow(D.altar[0], gy - 76, 62, "rgba(170,225,255,.95)", .6 + Math.sin(now / 240) * .25);
        img(art.altar, D.altar[0] - 34, gy - 84, 1, 68, 84);
        D.plinths.forEach(([x], k) => { img(art.plinth, x - 24, gy - 25, 1, 48, 26); if (all && w.bridge.placed < 3) { const c = w.set[w.bridge.plinths[k]]; if (!w.bridge.order.slice(0, w.bridge.placed).includes(c)) stone(x, gy - 22, c, t); } });
        const b = D.bridge, len = (b.x1 - b.x0) / b.parts;
        for (let i = 0; i < b.parts; i++) {
          const x = b.x0 + i * len;
          if (i >= w.bridge.placed) { ctx.globalAlpha = .35; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.setLineDash([7, 9]); rr(ctx, x + 5, gy + 1, len - 10, 14, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; continue; }
          const k = i === w.bridge.placed - 1 ? 1 - Math.max(0, v.bridgeT) : 1, wdt = len * Math.min(1, k * 1.15);
          glow(x + len / 2, gy + 6, len * .8, "rgba(255,240,170,.9)", .8);
          ctx.fillStyle = lg(ctx, gy, gy + 20, "#fffdf0", "#ffe38f", "#f2b9d4"); rr(ctx, x, gy, wdt, 18, 6); ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, gy - 22); ctx.quadraticCurveTo(x + wdt / 2, gy - 36, x + wdt, gy - 22); ctx.stroke();
          for (let q = x + 12; q < x + wdt - 4; q += 26) { ctx.beginPath(); ctx.moveTo(q, gy); ctx.lineTo(q, gy - 26 - Math.sin((q - x) / len * Math.PI) * 4); ctx.stroke(); }
        }
        img(art.torii, D.goal[0] - 52, gy - 112, 1, 108, 112); if (lit) glow(D.goal[0], gy - 60, 90, "rgba(255,230,150,.75)");
      }
      w.coins.forEach(c => { if (c.got || !seen(c.x - 20, c.x + 20)) return; const k = calm ? 1 : Math.max(.16, Math.abs(Math.cos(now / 260 + c.x / 40))); ctx.drawImage(art.coin, c.x - 11 * k, c.y - 11 + (calm ? 0 : Math.sin(now / 330 + c.x) * 2), 22 * k, 22); });
      /* chỉ dẫn bằng hình, không có bảng chữ dài */
      const keycap = (x, y, t2) => { const b = calm ? 0 : Math.sin(now / 260) * 3; ctx.fillStyle = "rgba(255,255,255,.93)"; rr(ctx, x - 15, y - 15 + b, 30, 30, 9); ctx.fill(); ctx.strokeStyle = "#9b89dc"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#4a3d6b"; const a = {left: [4, -7, -6, 0, 4, 7], right: [-4, -7, 6, 0, -4, 7], up: [-7, 4, 0, -6, 7, 4]}[t2]; if (a) { ctx.beginPath(); ctx.moveTo(x + a[0], y + b + a[1]); ctx.lineTo(x + a[2], y + b + a[3]); ctx.lineTo(x + a[4], y + b + a[5]); ctx.closePath(); ctx.fill(); return; } ctx.font = "700 16px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t2, x, y + b + 1); };
      if (p.x < 200) { keycap(78, 296, "left"); keycap(116, 296, "right"); }
      if (p.x > 200 && p.x < 345) keycap(330, 250, "up");
      const n = F.near(w); if (n) { const s = surf.find(q => q.n === p.on); if (s) keycap(n.x, s.y - (n.type === "stone" || n.type === "plinth" ? 92 : 104), "E"); }
      /* Mochi */
      const sheet = art.pig, anim = w.done ? ["win", Math.floor(now / 130) % 4] : v.openT > 0 ? ["open", v.openT > .55 ? 0 : v.openT > .3 ? 1 : 2] : p.cheer > 0 ? ["collect", Math.floor(now / 110) % 3] : !p.on ? [p.vy < 0 ? "jump" : "fall", 0] : p.land > 0 ? ["land", p.land > .08 ? 0 : 1] : Math.abs(p.vx) > 30 ? ["run", Math.floor(v.stride / 17) % 8] : ["idle", Math.floor(now / 300) % 6];
      const [sx, sy, size] = sheet.map[anim[0]][anim[1]], cx = p.x + PW / 2, feet = p.y + PH;
      if (p.on) ell(ctx, cx, feet + 1, 21, 4.6, "rgba(48,42,67,.2)");
      ctx.save(); ctx.translate(cx, feet); ctx.scale(p.face, 1); ctx.drawImage(sheet.img, sx, sy, size, size, -sheet.footX, -sheet.footY, sheet.size, sheet.size); ctx.restore();
      v.anim = anim[0];
      const hold = carried(w); if (hold && !w.done) { const hy = p.y - 24 + (calm ? 0 : Math.sin(now / 300) * 2); glow(cx, hy, 18, "rgba(255,245,200,.9)", .7); img(hold, cx - 11, hy - 11, 1, 22, 22); }
      { const it = w.items.find(i => i.fly), pts = D.butterfly[w.fly.path].pts; if (it && !it.got) { const [gx, gy2] = w.fly.there ? [it.x, it.y - 30] : pts[w.fly.i]; if (!v.gold) v.gold = {x: gx, y: gy2}; v.gold.x += (gx - v.gold.x) * .045; v.gold.y += (gy2 - v.gold.y) * .045; const bx = v.gold.x + Math.sin(now / 420) * 13, by = v.gold.y + Math.sin(now / 250) * 7; if (seen(bx - 20, bx + 20)) { glow(bx, by, 22, "rgba(255,220,110,.95)"); img(art.gold[Math.floor(now / 85) % 3], bx - 12, by - 9, 1, 24, 18); if (!calm) for (let k = 1; k < 4; k++) glow(bx - k * 9 * Math.cos(now / 420), by + k * 4, 6 - k, "rgba(255,230,140,.9)", 1 - k * .25); } } }
      if (seen(D.waterfall[0], D.waterfall[1]) && !w.secret) { ctx.globalAlpha = .28; waterfall(t + 400, .28, 400, false); ctx.globalAlpha = 1; }
      if (!calm) [[420, 250, 0], [1560, 210, 1], [2950, 200, 2], [4060, 270, 0], [5050, 150, 1], [6300, 260, 2]].forEach(([x, y, c], i) => { if (!seen(x - 80, x + 80)) return; const bx = x + Math.sin(now / 900 + i * 2) * 46, by = y + Math.sin(now / 430 + i) * 16; const fr = art.butterflies[c][Math.floor(now / 90 + i) % 3]; img(fr, bx - 9, by - 7, 1, 18, 14); });
      fx.forEach(q => { ctx.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.6)); if (q.kind === "text") kana(q.text, q.x, q.y, 30, "#6c58b8"); else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.color; if (q.kind === "confetti") ctx.fillRect(-3, -5, 6, 10); else { ctx.beginPath(); ctx.moveTo(0, -q.r); ctx.quadraticCurveTo(0, 0, q.r, 0); ctx.quadraticCurveTo(0, 0, 0, q.r); ctx.quadraticCurveTo(0, 0, -q.r, 0); ctx.quadraticCurveTo(0, 0, 0, -q.r); ctx.fill(); } ctx.restore(); } ctx.globalAlpha = 1; });
      if (lit && !calm) for (let i = 0; i < 22; i++) { const x = camX + ((i * 137 + now / 28) % (vw + 40)) - 20, y = camY + 60 + ((i * 89) % (vh - 120)) + Math.sin(now / 500 + i) * 14; glow(x, y, 9, "rgba(255,244,170,.95)"); }
      ctx.restore();
      if (!calm) Fx.front(ctx, w.weather, vw, vh, camX, now, glow);
      if (!calm) for (let i = 0; i < 6; i++) { const x = ((i * 530 - camX * 1.3) % 3180 + 3180) % 3180 - 60; if (x < vw + 40) img(art.vine, x, -14 - (i % 3) * 20, 1, 30, 90); }
      if (!calm) { const k = 1.18; for (let i = 0; i < 9; i++) { const x = ((i * 410 - camX * k) % 3690 + 3690) % 3690 - 120; if (x > vw + 80) continue; ctx.globalAlpha = .93; [[0, 0, 46], [34, 14, 32], [-30, 18, 28]].forEach(([dx, dy, r]) => ell(ctx, x + dx, -14 + dy + Math.sin(now / 1500 + i) * 3, r, r * .62, "#6aa98a")); ell(ctx, x + 6, -4, 22, 12, "#85c0a2"); ctx.globalAlpha = 1; } }
    };
  }

  /* ================= Phần riêng của khu rừng ================= */
  function start(root) {
    F.save(null);
    const ja = S.settings.forestJa || "auto", last = S.settings.forestLast || {};
    const w = F.create({play: P.play(), set: ja === "starter" ? D.starters.slice() : undefined, ja, lastSet: last.set, lastQuest: last.quest});
    S.setSetting("forestLast", {set: w.set, quest: w.quest.id});
    view.play(root, w, true);
  }
  function handle(e, api) {
    const {world, view: v, msg, burst} = api, p = world.p, cx = p.x + PW / 2;
    if (e.type === "secret") { msg("Có lối bí mật sau thác nước!"); Snd.sfx("secret"); }
    else if (e.type === "switch") { Snd.sfx("switch"); burst(e.x, p.y, 20, ["#c9ffdd", "#fff", "#ffe9a8"]); D.gated.filter(g => g[5] === e.id).forEach(g => burst(g[1] + g[3] / 2, g[2], 10, ["#c9ffdd", "#fff"])); msg(e.text, 4200); F.save(world); }
    else if (e.type === "tablet") { F.save(world); api.kanaCard("Bia đá của khu rừng", "Vào rừng"); }
    else if (e.type === "stone") { Snd.sfx("stone"); burst(e.x, p.y, 22, ["#d9ccff", "#fff", "#ffe27a"]); msg(`Được viên đá ${e.ch}! (${e.count}/3)` + (e.count === 3 ? " Đến cây cầu cuối rừng." : "")); setTimeout(() => Snd.say(e.ch), 350); F.save(world); }
    else if (e.type === "altar") { if (e.missing) msg(`Bàn đá cần đủ ba viên đá. Còn thiếu ${e.missing}. Quay lại phía trái để tìm.`, 4200); else if (e.recall) api.focusInput(); else api.speakReq(); }
    else if (e.type === "bridge") { Snd.sfx("bridge"); v.bridgeT = 1; api.clearInput(); const b = D.bridge, len = (b.x1 - b.x0) / b.parts; burst(b.x0 + len * (e.part - .5), D.base, 34, ["#fff3b0", "#fff", "#ffc1d4", "#cdeeff"], "star", 220); if (e.part === 3) v.winT = 0; msg(e.part === 3 ? "Cây cầu đã nối liền! Đi qua cầu đến cổng bên kia." : `Một đoạn cầu hiện ra (${e.part}/3).`); F.save(world); }
    else if (e.type === "item") { if (e.kind === "scroll") { const c = D.collection.scroll.find(q => q[0] === e.id); e.say = C.vocab[c[1]].reading; } return false; }
    else return false;
    return true;
  }
  const view = JP.areaView({
    route: "forest", name: "Hiragana Forest", F, painter, jaKey: "forestJa", ja: JA, start,
    art: w => A.build(w.set), treasures: () => A.treasures(), icon: (art, kind, id) => kind === "special" ? art.special[id] : art[kind],
    shelves: {shard: "Mảnh ký ức", scroll: "Cuộn giấy tiếng Nhật", special: "Vật phẩm của khu rừng"}, hidden: kind => kind === "special" ? "Thử đi theo bướm vàng." : "Ẩn đâu đó trong rừng.",
    aria: "Rừng chữ cái. Điều khiển Mochi tìm ba viên đá ngôn ngữ và khôi phục cây cầu.", bagLabel: "Đá đã tìm được",
    bag: w => w.zones.map(z => `<i class="${z.got ? "on" : ""} jp">${z.got ? u.esc(z.target) : ""}</i>`).join(""),
    quest: w => w.quest ? (w.quest.st.done ? "Nhiệm vụ phụ: đã xong" : "Nhiệm vụ phụ: " + F.questLabel(w)) : "",
    hints: {recall: "Đến bàn đá rồi gõ cách đọc của chữ.", word: "Tìm biển ghi đúng từ.", apply: "Nghe lời Momo nhờ rồi lấy đúng món."},
    askMsg: (r, HINT) => (r.bridge && r.kind !== "recall" ? "Đặt viên đá đúng lên bệ. " : "") + HINT[r.kind],
    view: w => ({bridgeT: 0, winT: w.bridge.placed === 3 ? 9 : 0}),
    tick: (w, v, dt) => { v.bridgeT = Math.max(0, v.bridgeT - dt * 1.4); if (w.bridge.placed === 3) v.winT += dt; },
    ambience: w => { Snd.theme("forest"); const cx = w.p.x + PW / 2, near = D.ground.slice(1).reduce((a, g, i) => g[1] > D.ground[i][2] ? Math.min(a, Math.max(0, D.ground[i][2] - cx, cx - g[1])) : a, 999); Snd.ambience(1 - Math.min(1, Math.min(near, Math.abs(cx - 3555)) / 420), w.weather === "rain"); },
    handle, itemName, crystalMsg: "Pha lê: +3 xu khi hoàn thành.", guideMsg: "Bướm vàng đã đậu bên một món đồ.", chestMsg: "Kho báu bí mật: 15 xu và bó hoa rừng!", winMsg: "Mochi đã khôi phục khu rừng!",
    intro: w => ({eyebrow: `Rừng chữ cái · ${Fx.NAME[w.weather]}`, html: `<p>Cây cầu cuối rừng đã mất ánh sáng. Mochi cần tìm <b>ba viên đá ngôn ngữ</b> để thắp lại.</p>${w.quest ? `<p class="small">Nhiệm vụ phụ (không bắt buộc): <b>${u.esc(F.questDef(w.quest.id).name)}</b></p>` : ""}`}),
    results: (w, e) => ({title: "Cây cầu đã sáng!", again: "Chơi lại (rừng đổi khác)", explore: `Xu nhặt ${F.collected(w)}/${w.coins.length} · Pha lê ${e.crystals || 0} · Thưởng ${e.coins} xu (ví Piggy: ${P.wallet.balance()} xu)${e.first ? " · Thành tựu: Người khôi phục cầu" : ""}${w.chest ? " · Quà: Hoa rừng cho quán" : ""}`}),
    resume: w => `đã có ${w.zones.filter(z => z.got).length}/3 đá`,
    hero: {title: "Rừng chữ cái", ja: "ひらがなの もり", text: "Khám phá rừng, tìm ba viên đá, thắp lại cây cầu ánh sáng.", enter: "Vào rừng", stars: "Sao: thắp lại cầu · tìm kho báu bí mật · làm xong nhiệm vụ phụ. Trả lời sai tiếng Nhật không bị trừ sao.", note: "Người mới bắt đầu với あ い う. Đọc từ vựng và lời nhờ tiếng Nhật chỉ xuất hiện khi bạn đã học đủ từ. Tiếng Nhật trong trò chưa được người bản ngữ rà soát."}
  });
  JP.views.forest = view.view;
  JP.forestView = {stop: view.stop, running: view.running, get: view.get, start};
})();
