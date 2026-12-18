/* Nhugnihon World – engine isometric nhiều cảnh (Mốc 1 + 2; bản 6.3: hoạt ảnh Phép, lịch NPC, hồi sinh, ngôn linh đồng hành).
   - Lưới ô, chiếu isometric 2:1; Mochi di chuyển liên tục, va chạm theo ô và theo khối vật thể.
   - Điều khiển: WASD / mũi tên / joystick ảo; E, Space hoặc Enter để chạm vật ở gần.
   - Camera mượt; ngày/đêm 4 trạng thái; cửa chuyển cảnh có mờ dần; lưu cảnh và vị trí.
   - Đi bộ và chạm vật KHÔNG tạo bằng chứng học. */
JP.world = (() => {
  const TW = 64, TH = 32, SPEED = 3.4, R = 0.26;
  const TOD = [
    {id: "dawn", vi: "Bình minh", tint: [255, 170, 140], a: 0.20, sky: ["#ffd9c2", "#ffeede"]},
    {id: "day", vi: "Ban ngày", tint: [255, 255, 255], a: 0, sky: ["#bfe6ff", "#eaf7ff"]},
    {id: "dusk", vi: "Hoàng hôn", tint: [255, 120, 70], a: 0.28, sky: ["#ffb98a", "#ffe1c4"]},
    {id: "night", vi: "Ban đêm", tint: [20, 28, 90], a: 0.52, sky: ["#1b2250", "#2d3470"]}
  ];
  const todOf = h => h >= 5 && h < 7 ? 0 : h >= 7 && h < 17 ? 1 : h >= 17 && h < 19 ? 2 : 3;
  const GROUND = {".": ["#a8dc8a", "#98cf7a"], "=": ["#e0cfae", "#d6c4a0"], p: ["#efe3cc", "#e6d8bd"], O: ["#d8c8e8", "#cdbbe0"], "#": ["#7cc4ee", "#6fb9e6"],
    w: ["#d9b384", "#cfa876"], m: ["#c8626e", "#c8626e"], G: ["#cdb58a", "#c2aa7e"], t: ["#f4f1ea", "#e3dfd4"], T: ["#e3dfd4", "#f4f1ea"]};
  const SOLID_GROUND = {"#": 1};
  const proj = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
  const HH = 1.1 * TH;                                              /* 1 đơn vị cao = 35 px */

  function create(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const st = {scene: null, x: 0, y: 0, face: 1, walk: 0, moving: false, time: 0, tod: opts.tod != null ? opts.tod : todOf(new Date().getHours()), auto: opts.auto !== false, fade: 0, fadeDir: 0, pending: null, paused: false, shift: 0, shiftC: 0, rev: 0, act: null, look: null, winT: 0, lampT: 0, lastTod: -1, flags: Object.assign({window: false, lamp: false}, opts.flags || {})};
    const FX = JP.worldFx, A = JP.worldArt, comp = {x: 0, y: 0, mood: "", mt: 0, id: null, say: "", st: 0};
    let tstat = {leaves: 0, bloom: 0, gold: 0}, tstatT = -99;
    let S = null, N = 0, M = 0, objs = [], solid = null, portals = [], msgFlag = null, cd = 0;
    let camX = 0, camY = 0, w = 0, h = 0, dpr = 1, raf = 0, last = 0, alive = true, zoom = 1, near = null, wantAct = false;
    const keys = {}, joy = {x: 0, y: 0}, hooks = {treeInfo: opts.treeInfo, marker: opts.marker, onNear: opts.onNear, onScene: opts.onScene, onMsg: opts.onMsg, onAct: opts.onAct, qs: opts.qstate, getComp: opts.getCompanion, onEvent: opts.onEvent, decor: opts.decor};

    function load(id, x, y) {
      S = JP.worldData.scenes[id]; st.scene = id; N = S.rows.length; M = S.rows[0].length;
      objs = S.objs.map(o => Object.assign({w: 1, h: 1, hgt: 0, solid: false}, o));
      objs.forEach(o => { if (o.k === "t") { o.hgt = o.hgt || 1.2; o.solid = true; if (!o.big) { o.w = 1; o.h = 1; } } if (o.k === "b" || o.k === "wall") o.solid = true; if (o.k === "n") { o.solid = false; o.sched = true; } if (o.k === "l") { o.solid = true; o.hgt = 2; } });
      solid = Array.from({length: N}, () => new Uint8Array(M));
      for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < M; xx++) if (S.rows[yy][xx] in SOLID_GROUND) solid[yy][xx] = 1;
      objs.forEach(o => { if (o.solid && o.k !== "l") for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) if (solid[yy] && xx < M) solid[yy][xx] = 1; });
      portals = S.portals || []; msgFlag = null; near = null; st.lastTod = -1; applySched(true); FX.clear();
      if (x == null || isBlocked(x, y)) { x = S.spawn[0]; y = S.spawn[1]; }
      st.x = x; st.y = y; const [px, py] = proj(x, y); camX = px; camY = py; resize();
      if (hooks.onScene) hooks.onScene(S);
    }
    const isSolidCell = (cx, cy) => cy < 0 || cx < 0 || cy >= N || cx >= M || solid[cy][cx] === 1;
    function isBlocked(x, y) { return isSolidCell(Math.floor(x - R), Math.floor(y - R)) || isSolidCell(Math.floor(x + R), Math.floor(y - R)) || isSolidCell(Math.floor(x - R), Math.floor(y + R)) || isSolidCell(Math.floor(x + R), Math.floor(y + R)); }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect(); w = Math.max(200, r.width); h = Math.max(200, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      zoom = (S && S.indoor ? (w < 520 ? 0.92 : 1.1) : (w < 520 ? 1.12 : Math.max(0.8, Math.min(1.4, w / 720 * 1.15)))) * (st.zoomK || 1);
    }
    function input() {
      let ix = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), iy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
      ix += joy.x; iy += joy.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } return [ix, iy];
    }
    const distTo = o => { const cx = Math.max(o.x, Math.min(st.x, o.x + o.w)), cy = Math.max(o.y, Math.min(st.y, o.y + o.h)); return Math.hypot(st.x - cx, st.y - cy); };

    /* ---- lịch sinh hoạt NPC (theo giờ trong ngày) ---- */
    const planOf = id => { const sc = JP.worldData.schedule && JP.worldData.schedule[id]; return sc ? sc[st.tod] : null; };
    function applySched(snap) {
      (objs || []).forEach(o => { if (o.k !== "n" || o.event) return; const p = planOf(o.npc); if (!p) return; o.tx = p.x; o.ty = p.y; o.actTxt = p.act; o.sleepy = !!p.sleepy; if (snap) { o.x = p.x; o.y = p.y; } });
      st.lastTod = st.tod;
    }
    const npcHit = (x, y) => objs.some(o => { if (o.k !== "n") return false; const d = Math.hypot(x - (o.x + .5), y - (o.y + .5)); return d < 0.5 && d < Math.hypot(st.x - (o.x + .5), st.y - (o.y + .5)); });
    const VEC = new Set(["Hòm thư", "Biển chỉ hướng ga", "Ghế đá", "Đèn lồng đá", "Xe đạp", "Máy bán hàng", "Cây cảnh", "Đèn"]);
    const DUR = {open: 1.5, lamp: 1.3, readBook: 3.4, readLetter: 3.6, buy: 1.7, drink: 2.4, eat: 2.4, go: 0.9, look: 1.9, point: 1.4};
    const LOOKNAME = {mise: ["Quầy tiệm", "Tiệm Mochi"], konbini: ["Konbini", "Quầy tính tiền"], uchi: ["Nhà Bà Hanae"], eki: ["Biển chỉ hướng ga"], denki: ["Đèn"], tegami: ["Bàn viết"], hon: ["Kệ sách"], ocha: ["Bàn ăn", "Kệ đồ uống"], mizu: ["Tủ lạnh"], pan: ["Giá bánh"], gohan: ["Giá cơm"]};
    let evT = 70, petalT = 0, actT = 0;
    const heldOf = a => { const k = a.time / a.dur; return a.t === "readBook" ? "hon" : a.t === "readLetter" ? "tegami" : a.t === "buy" ? (k < 0.45 ? "coin" : a.item) : (a.t === "drink" || a.t === "eat") ? a.item : null; };
    function lookAt(key) {
      if (key === "mado") return {x: 3.2, y: 0.8};
      const names = LOOKNAME[key] || []; const o = objs.find(q => names.includes(q.name)); return o ? {x: o.x + o.w / 2, y: o.y + o.h / 2} : null;
    }
    function playAnim(a) {
      if (!a || !FX.opt.fx && a.t === "look") a = a && {t: "look", target: a.target};
      if (!a) return; const [sx, sy] = proj(st.x, st.y);
      st.act = {t: a.t, item: a.item, time: 0, dur: DUR[a.t] || 1.5, e: 0};
      const burst = (k, n, o) => FX.emit(k, sx, sy - 30, n, o);
      if (a.t === "open") { FX.play("open"); const [wx, wy] = P(3.2, 1.0, 1.6); FX.emit("petal", wx, wy, 14, {col: "#ffb7c9", vx: 30, vy: 20, g: 18, max: 2.2}); }
      else if (a.t === "lamp") { FX.play("lamp"); const [lx, ly] = P(11.5, 5.5, 1.5); FX.emit("star", lx, ly, 8, {vy: -30, g: 20}); burst("star", 4); }
      else if (a.t === "readBook") { FX.play("page"); setTimeout(() => FX.play("page"), 1300); burst("note", 3, {txt: "♪", col: "#8a62c2"}); }
      else if (a.t === "readLetter") { FX.play("page"); const [x1, y1] = [sx, sy - 40]; FX.emit("petal", x1, y1, 6, {col: "#ffb7c9", vx: 10, vy: 8, g: 22, max: 3}); }
      else if (a.t === "buy") { FX.play("coin"); burst("star", 6, {vy: -50, g: 40}); }
      else if (a.t === "drink") FX.play("drink");
      else if (a.t === "eat") FX.play("eat");
      else if (a.t === "go") { FX.play("go"); burst("petal", 12, {col: "#ffb7c9", vx: 60, vy: -10, g: 30, max: 1.2}); }
      else if (a.t === "look" || a.t === "point") { FX.play("soft"); const L = lookAt(a.target); if (L) { st.look = {x: L.x, y: L.y, left: DUR.look, ring: 0}; const [lx, ly] = P(L.x, L.y, 1.3); FX.emit("star", lx, ly, 6, {vy: -30, g: 10}); } }
    }
    function extras(dt) {
      if (st.lastTod !== st.tod) applySched(false);
      objs.forEach(o => { if (o.k !== "n" || o.tx == null) return; const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy); o.mv = d > 0.05; if (o.mv) { const q = Math.min(d, 1.3 * dt); o.x += dx / d * q; o.y += dy / d * q; } });
      st.winT += ((st.flags.window ? 1 : 0) - st.winT) * Math.min(1, dt * 2.5); st.lampT += ((st.flags.lamp ? 1 : 0) - st.lampT) * Math.min(1, dt * 3);
      const a = st.act;
      if (a) {
        a.time += dt; a.e -= dt; const k = a.time / a.dur, [sx, sy] = proj(st.x, st.y);
        if (a.e <= 0) { a.e = 0.3; if (a.t === "drink" && k > .3 && k < .8) FX.emit("steam", sx + st.face * 10, sy - 38, 1, {vx: 0, vy: -18, g: 0, max: 1.2, size: 3}); else if (a.t === "eat" && k > .25 && k < .85) FX.emit("dot", sx + st.face * 8, sy - 22, 2, {col: "#e3a85c", vx: 14, vy: 6, g: 60, max: .6, size: 2}); else if (a.t === "readLetter" && k > .5 && k < .9) FX.emit("petal", sx, sy - 44, 1, {col: "#ffb7c9", vx: 8, vy: 5, g: 18, max: 2}); }
        if (k > 0.8 && !a.done && (a.t === "drink" || a.t === "eat")) { a.done = 1; FX.emit("heart", sx, sy - 40, 5, {vy: -40, g: 10}); FX.play("ok"); }
        if (k >= 1) st.act = null; else if (st.moving && a.time > 0.5 && a.t !== "go") st.act = null;
      }
      if (st.look) { st.look.left -= dt; st.look.ring += dt; if (st.look.left <= 0 || st.moving) st.look = null; }
      FX.stepParts(dt);
      if (!S.indoor && st.rev > 0 && FX.opt.fx) { petalT -= dt; if (petalT <= 0) { petalT = st.rev >= 2 ? 0.14 : 0.45; FX.emit("petal", camX + (Math.random() - .4) * w / zoom, camY - h / 2 / zoom + Math.random() * 30, 1, {vx: 14 + Math.random() * 14, vy: 16 + Math.random() * 14, g: 1, max: 5 + Math.random() * 3, col: Math.random() < .5 ? "#ffb7c9" : "#ffd3df", size: 2.6 + Math.random() * 2}); } }
      /* ngôn linh đồng hành */
      const cid = hooks.getComp ? hooks.getComp() : null; comp.id = cid;
      if (cid) { const [px2, py2] = proj(st.x, st.y), tx = px2 - st.face * 30, ty = py2 - 12; if (!comp.x || Math.hypot(comp.x - tx, comp.y - ty) > 240) { comp.x = tx; comp.y = ty; } const k2 = 1 - Math.pow(0.02, dt); comp.x += (tx - comp.x) * k2; comp.y += (ty - comp.y) * k2; if (comp.mt > 0) { comp.mt -= dt; if (comp.mt <= 0) comp.mood = ""; } }
      /* sự kiện bất ngờ: mèo may mắn ghé phố */
      const nk = objs.find(o => o.event === "neko");
      if (nk) { nk.life -= dt; if (nk.life <= 0) { objs = objs.filter(o => o !== nk); FX.emit("star", ...P(nk.x + .5, nk.y + .5, .5), 8, {}); evT = 90 + Math.random() * 90; } }
      else if (S.id === "street" && !st.fadeDir) { evT -= dt; if (evT <= 0) spawnNeko(); }
    }
    const NEKO_SPOTS = [[12, 14], [19, 17], [16, 18], [10, 15], [20, 15], [24, 10], [14, 12], [6, 12]];
    function spawnNeko(force) {
      if (S.id !== "street" || objs.some(o => o.event === "neko")) return null;
      const sp = NEKO_SPOTS.filter(([x, y]) => Math.hypot(x - st.x, y - st.y) > 3 && !isSolidCell(x, y)); if (!sp.length) return null;
      const [x, y] = sp[Math.floor(Math.random() * sp.length)];
      const o = {k: "n", npc: "neko", event: "neko", x, y, w: 1, h: 1, hgt: 0, solid: false, name: "Mèo may mắn", i: {event: "neko"}, life: 50};
      objs.push(o); FX.emit("star", ...P(x + .5, y + .5, .6), 10, {}); FX.play("soft"); evT = 120; if (hooks.onEvent) hooks.onEvent("neko-spawn", o); return o;
    }
    function removeEvent(o) { objs = objs.filter(q => q !== o); evT = 100 + Math.random() * 100; FX.emit("heart", ...P(o.x + .5, o.y + .5, .8), 6, {}); }
    function poke(cx, cy) {
      if (!comp.id) return false; const r = canvas.getBoundingClientRect(), px = (cx - r.left - w / 2) / zoom + camX, py = (cy - r.top - h / 2) / zoom + camY + 20;
      if (Math.hypot(px - comp.x, py - (comp.y - 18)) > 34) return false;
      comp.mood = "happy"; comp.mt = 1.2; comp.fl = 1.6; comp.flk = comp.id;
      if (comp.id === "ohayou") { FX.emit("star", comp.x, comp.y - 30, 10, {col: "#ffd25a", size: 6}); FX.play("coin"); }
      else if (comp.id === "konnichiwa") { for (let i = 0; i < 12; i++) FX.emit("dot", comp.x + (i - 6) * 5, comp.y - 20, 1, {col: "rgba(130,190,240,.9)", size: 3, vy: 10, vx: 0, g: 140}); FX.play("leaf"); }
      else { FX.emit("heart", comp.x, comp.y - 34, 4, {}); FX.emit("petal", comp.x, comp.y - 30, 6, {col: "#ffb7c9", size: 6}); FX.play("leaf"); } if (hooks.onEvent) hooks.onEvent("poke", comp.id); return true;
    }
    function step(dt) {
      if (st.paused) return;
      st.time += dt; if (cd > 0) cd -= dt; extras(dt);
      if (hooks.treeInfo && st.time - tstatT > 4) { tstatT = st.time; try { tstat = hooks.treeInfo() || tstat; } catch (e) {} }
      if (st.fadeDir) {
        st.fade += st.fadeDir * dt / 0.22;
        if (st.fadeDir > 0 && st.fade >= 1) { st.fade = 1; const p = st.pending; st.pending = null; load(p.to, p.tx, p.ty); st.fadeDir = -1; cd = 0.5; }
        else if (st.fadeDir < 0 && st.fade <= 0) { st.fade = 0; st.fadeDir = 0; }
        return;
      }
      const [ix, iy] = st.frozen ? [0, 0] : input();
      let vx = ix + iy, vy = iy - ix; const l = Math.hypot(vx, vy);
      st.moving = l > 0.08;
      if (st.moving) {
        const s = SPEED * Math.min(1, Math.hypot(ix, iy)) * dt, ux = vx / l * s, uy = vy / l * s;
        if (!isBlocked(st.x + ux, st.y) && !npcHit(st.x + ux, st.y)) st.x += ux;
        if (!isBlocked(st.x, st.y + uy) && !npcHit(st.x, st.y + uy)) st.y += uy;
        if (ix !== 0) st.face = ix > 0 ? 1 : -1;
        st.walk += dt * 9;
      }
      const [px, py] = st.look ? proj(st.look.x, st.look.y) : proj(st.x, st.y), k = 1 - Math.pow(0.0015, dt * (st.look ? 0.6 : 1));
      camX += (px - camX) * k; camY += (py - camY) * k;
      { const vx = w / 2 / zoom, vy = h / 2 / zoom, x0 = proj(0, N)[0], x1 = proj(M, 0)[0], y0 = proj(0, 0)[1], y1 = proj(M, N)[1], cl = (v, lo, hi) => lo < hi ? Math.max(lo, Math.min(hi, v)) : (lo + hi) / 2;
        camX = cl(camX, x0 + vx * 0.62, x1 - vx * 0.62); camY = cl(camY, y0 + vy * 0.55, y1 - vy * 0.7); }
      /* cửa và thông báo */
      const cx = Math.floor(st.x), cy = Math.floor(st.y); let onMsg = null;
      for (const p of portals) if (p.x === cx && p.y === cy) {
        if (p.to && cd <= 0) { st.pending = p; st.fadeDir = 1; return; }
        if (p.msg) onMsg = p;
      }
      if (onMsg && msgFlag !== onMsg) { msgFlag = onMsg; if (hooks.onMsg) hooks.onMsg(onMsg.msg); } else if (!onMsg) msgFlag = null;
      /* vật gần nhất có thể chạm */
      let best = null, bd = 1.05;
      for (const o of objs) if (o.i) { const d = distTo(o); if (d < bd) { bd = d; best = o; } }
      if (best !== near) { near = best; if (hooks.onNear) hooks.onNear(near); }
      if (wantAct) { wantAct = false; if (near && hooks.onAct) hooks.onAct(near); }
    }
    /* ----- Vẽ ----- */
    const P = (x, y, z) => { const [a, b] = proj(x, y); return [a, b - z * HH]; };
    function poly(pts, fill, line) { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.stroke(); } }
    function diamond(x, y, fill, line) { poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], fill, line); }
    function shade(c, f) { const n = parseInt(c.slice(1), 16); const r = Math.min(255, (n >> 16) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f); return `rgb(${r | 0},${g | 0},${b | 0})`; }
    function box(o, top, left, right) {
      const x = o.x, y = o.y, W = o.w, Hh = o.h, z = o.hgt;
      poly([P(x, y + Hh, 0), P(x + W, y + Hh, 0), P(x + W, y + Hh, z), P(x, y + Hh, z)], left);
      poly([P(x + W, y + Hh, 0), P(x + W, y, 0), P(x + W, y, z), P(x + W, y + Hh, z)], right);
      poly([P(x, y, z), P(x + W, y, z), P(x + W, y + Hh, z), P(x, y + Hh, z)], top, "rgba(0,0,0,.08)");
    }
    /* mặt trái: gốc ở đáy-trái (x, y+h), u = +x; mặt phải: gốc ở đáy (x+w, y+h), u = −y */
    function faceL(o, fn) { const [ox, oy] = P(o.x, o.y + o.h, 0); ctx.save(); ctx.transform(TW / 2, TH / 2, 0, -1, ox, oy); ctx.scale(1 / 1, 1); fn(); ctx.restore(); }
    function faceR(o, fn) { const [ox, oy] = P(o.x + o.w, o.y + o.h, 0); ctx.save(); ctx.transform(TW / 2, -TH / 2, 0, -1, ox, oy); fn(); ctx.restore(); }
    const night = () => st.tod === 3 || st.tod === 2;
    const E = {c: ctx, P, poly, shade, st, proj, glow: (...a) => glow(...a), rr: FX.rr, box: (...a) => box(...a), faceL: (...a) => faceL(...a), faceR: (...a) => faceR(...a), get night() { return night(); }, get rev() { return st.rev; }};
    function winRect(u, base, ww, hh, lit, open) {
      const ok = open === true ? 1 : +open || 0;
      if (S.indoor) {
        const tod = st.tod, g = ctx.createLinearGradient(0, base + hh, 0, base); g.addColorStop(0, ["#ffe2c8", "#d6efff", "#ffc9a0", "#222a66"][tod]); g.addColorStop(1, ["#ffd0b8", "#a9dcff", "#ff9f78", "#141a45"][tod]);
        ctx.fillStyle = "#7a5030"; ctx.fillRect(u - 0.06, base - 3, ww + 0.12, hh + 6); ctx.fillStyle = g; ctx.fillRect(u, base, ww, hh);
        if (tod === 3) { ctx.fillStyle = "#f4f1d8"; ctx.beginPath(); ctx.arc(u + ww * 0.7, base + hh * 0.68, 3.4, 0, 7); ctx.fill(); } else { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(u + ww * 0.35, base + hh * 0.7, ww * 0.18, 3.4, 0, 0, 7); ctx.fill(); }
        ctx.strokeStyle = "#7a5030"; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(u + ww / 2, base); ctx.lineTo(u + ww / 2, base + hh); ctx.moveTo(u, base + hh / 2); ctx.lineTo(u + ww, base + hh / 2); ctx.moveTo(u + ww / 4, base); ctx.lineTo(u + ww / 4, base + hh); ctx.moveTo(u + ww * 0.75, base); ctx.lineTo(u + ww * 0.75, base + hh); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(u + 0.03, base + 2, ww * 0.12, hh - 4); ctx.fillStyle = "#9a6a40"; ctx.fillRect(u - 0.1, base - 6, ww + 0.2, 3.4);
        const cw = ww * (0.2 + 0.2 * (1 - Math.min(1, ok))); ctx.fillStyle = "rgba(255,150,185,.92)"; ctx.beginPath(); ctx.moveTo(u, base + hh); ctx.lineTo(u, base - 2); ctx.lineTo(u + cw, base - 2); ctx.quadraticCurveTo(u + cw * 0.5, base + hh * 0.5, u + cw * 0.9, base + hh); ctx.fill(); ctx.beginPath(); ctx.moveTo(u + ww, base + hh); ctx.lineTo(u + ww, base - 2); ctx.lineTo(u + ww - cw, base - 2); ctx.quadraticCurveTo(u + ww - cw * 0.5, base + hh * 0.5, u + ww - cw * 0.9, base + hh); ctx.fill();
        return;
      }
      ctx.fillStyle = ok > 0.5 ? "#d8f1ff" : lit ? "#ffe9a0" : "#a9d6f2"; ctx.fillRect(u, base, ww, hh);
      if (ok > 0.02) { ctx.fillStyle = "rgba(255,160,190,.85)"; ctx.fillRect(u, base, ww * (0.06 + 0.14 * ok), hh); ctx.fillRect(u + ww * (0.94 - 0.14 * ok), base, ww * (0.06 + 0.14 * ok), hh); ctx.fillStyle = `rgba(255,255,255,${0.5 * ok})`; ctx.fillRect(u + ww * 0.3, base + hh * 0.1, ww * 0.12, hh * 0.8); }
      ctx.strokeStyle = "rgba(90,60,40,.55)"; ctx.lineWidth = 0.03; ctx.strokeRect(u, base, ww, hh);
    }
    function building(o) {
      const [t, l, r] = o.col; box(o, shade(t, 0.92), l, r);
      const wl = night() || S.indoor;
      faceL(o, () => {
        (o.wins || []).forEach(u => winRect(u, 38, 0.8, 32, wl));
        if (o.door != null) {
          ctx.fillStyle = o.doorLocked ? "#7a6a8a" : "#a8643c"; ctx.fillRect(o.door + 0.18, 0, 0.64, 40);
          ctx.fillStyle = "#ffe08a"; ctx.fillRect(o.door + 0.68, 18, 0.06, 4);
        }
        if (o.sign) {
          const sw = Math.min(o.w - 0.4, 0.5 + o.sign.length * 0.62), su = (o.door != null ? o.door + 0.5 : o.w / 2) - sw / 2;
          ctx.fillStyle = o.glow && wl ? "#fff6c8" : "#fffdf5"; ctx.fillRect(su, o.hgt * HH - 26, sw, 18);
          ctx.strokeStyle = "rgba(80,50,40,.6)"; ctx.lineWidth = 0.03; ctx.strokeRect(su, o.hgt * HH - 26, sw, 18);
          ctx.save(); ctx.translate(su + sw / 2, o.hgt * HH - 21); ctx.scale(1 / 32, -1);
          ctx.fillStyle = "#5a3a40"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText(o.sign, 0, 0); ctx.restore();
        }
      });
      faceR(o, () => (o.wins || []).filter(u => u < o.h - 0.8).forEach(u => winRect(o.h - u - 0.8, 38, 0.8, 32, wl)));
      if (night() && !S.indoor) {
        (o.wins || []).forEach(u2 => { const p = P(o.x + u2 + 0.4, o.y + o.h, 1.5); nl(p[0], p[1], 40, "255,214,120", 0.38); });
        (o.wins || []).filter(u2 => u2 < o.h - 0.8).forEach(u2 => { const p = P(o.x + o.w, o.y + o.h - u2 - 0.4, 1.5); nl(p[0], p[1], 40, "255,214,120", 0.3); });
        if (o.door != null) { const p = P(o.x + o.door + 0.5, o.y + o.h + 0.5, 0); nl(p[0], p[1], 46, "255,200,110", 0.26); }
      }
      if (o.glow && wl) glow(...P(o.x + o.door + 0.5, o.y + o.h, 0.7), 60, "255,236,160", 0.5);
      A.roof(E, o); A.bldgExtra(E, o, st.rev, wl);
    }
    const lights = []; const nl = (x, y, r, c, a) => { lights.push([x, y, r, c, a]); };
    function glow(sx, sy, rad, rgb, a) { const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2); }
    function wall(o) {
      const tone = o.tone === "kon" ? ["#eaf2f8", "#dbe8f2", "#c8d9e8"] : ["#f3e3cf", "#e8d2b6", "#d9bc9a"];
      box(o, tone[0], tone[1], tone[2]);
      const lit = night();
      if (S.id === "home" && o.y === 0 && o.w > o.h && hooks.decor && hooks.decor().wall) A.poster(E, o, hooks.decor().wall);
      if (o.w > o.h) faceL(o, () => { JP.worldRoom.wallNorth(E, o, S, st); (o.wins || []).forEach(u => winRect(u, 52, 1.2, 40, true, st.winT)); });
      else faceR(o, () => { JP.worldRoom.wallWest(E, o, S); (o.wins || []).forEach(u => winRect(o.h - u - 1.2, 52, 1.2, 40, true, st.winT)); });
      if (lit) (o.wins || []).forEach(u => { const p = o.w > o.h ? P(o.x + u + 0.6, o.y + o.h, 1.8) : P(o.x + o.w, o.y + o.h - u - 0.6, 1.8); glow(p[0], p[1], 50, "255,226,140", 0.35); });
    }
    function tree(o) {
      if (o.big) {
        const [sx, sy] = P(o.x + 1, o.y + 1, 0);
        ctx.fillStyle = "#7a4f33"; poly([[sx - 12, sy], [sx + 12, sy], [sx + 8, sy - 80], [sx - 8, sy - 80]], "#8a5a3a");
        [[0, -110, 62, "#5fbf74"], [-44, -86, 40, "#6ccb80"], [44, -86, 40, "#6ccb80"], [0, -140, 38, "#7fd790"]].forEach(([dx, dy, r, c]) => { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, 7); ctx.fillStyle = c; ctx.fill(); });
        const nbl = [12, 36, 72][st.rev] || 12;
        for (let i = 0; i < nbl; i++) { const a = (i * 2.399963 + 1) % 6.2832, rr2 = Math.sqrt(((i * 0.381) % 1)), bx = sx + Math.cos(a) * 74 * rr2, by = sy - 112 + Math.sin(a) * 58 * rr2 - 14 * rr2; ctx.fillStyle = i % 3 ? "rgba(255,183,201,.92)" : "rgba(255,214,225,.92)"; ctx.beginPath(); ctx.arc(bx, by, 5.4 - (i % 3), 0, 7); ctx.fill(); }
        const n = Math.min(70, tstat.leaves), nb = Math.min(40, tstat.bloom), ng = Math.min(8, tstat.gold);
        for (let i = 0; i < n + nb + ng; i++) {
          const a = (i * 2.399963) % 6.2832, rr = Math.sqrt(((i * 0.618) % 1)) , cx = sx + Math.cos(a) * 66 * rr, cy = sy - 112 + Math.sin(a) * 52 * rr - 10 * rr, tw = 0.6 + 0.4 * Math.sin(st.time * 2 + i);
          const kind = i < n ? 0 : i < n + nb ? 1 : 2;
          ctx.fillStyle = kind === 0 ? `rgba(230,255,200,${tw})` : kind === 1 ? `rgba(255,170,200,${0.8 + 0.2 * tw})` : `rgba(255,214,90,${tw})`;
          ctx.beginPath(); ctx.arc(cx, cy, kind === 2 ? 5 : kind === 1 ? 3.6 : 2.8, 0, 7); ctx.fill();
        }
        if (night()) glow(sx, sy - 100, 120, "255,230,170", 0.35);
        return;
      }
      return (o.x * 7 + o.y * 3) % 3 === 0 ? A.sakuraTree(E, o) : A.leafTree(E, o);
    }
    function furniture(o) {
      const [t, l, r] = o.col; if (!VEC.has(o.name) && !JP.worldRoom.SELF.has(o.name)) box(o, t, l, r);
      const qs = hooks.qs ? hooks.qs() : {};
      if (o.name === "Đèn" && st.lampT > 0.02) { const [lx, ly] = P(o.x + .5, o.y + .5, 1.5); glow(lx, ly, 160 * st.lampT, "255,225,140", 0.7 * st.lampT); }
      const fst = {letter: qs.letter, lamp: st.flags.lamp, decor: hooks.decor ? hooks.decor() : {}}; if (!(JP.worldRoom.furn(E, o, fst) || A.furnArt(E, o, fst)) && o.emoji) { const [sx, sy] = P(o.x + o.w / 2, o.y + o.h / 2, o.hgt); ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.emoji, sx, sy - 2); }
    }
    function lamp(o) {
      const [sx, sy] = P(o.x + .5, o.y + .5, 0);
      ctx.fillStyle = "#5a5560"; ctx.fillRect(sx - 2, sy - 62, 4, 64); ctx.fillStyle = night() ? "#fff1b0" : "#e8e0c0"; ctx.beginPath(); ctx.arc(sx, sy - 66, 6, 0, 7); ctx.fill();
      if (night()) nl(sx, sy - 66, 76, "255,225,140", 0.5);
    }
    function npc(o) {
      if (o.npc === "neko") return A.neko(E, o);
      const L = (JP.story && JP.story.NPC[o.npc] || {look: {hair: "#444", cloth: "#888", skin: "#fdd", h: 28}}).look;
      outl(() => JP.worldChar.npc(E, o, L, o.mv, o.sleepy ? "sleepy" : "", hooks.marker && hooks.marker(o.npc)), o.x + 0.5, o.y + 0.5);
    }
    function deco(o) { if (JP.worldRoom.deco(E, o)) return; const [sx, sy] = P(o.x + .5, o.y + .5, 0); ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.emoji, sx, sy - 4); }
    /* viền mực quanh nhân vật: vẽ vào canvas nhỏ, nhuộm tối, in lệch 4 phía rồi vẽ bản chính */
    let oc = null, tc = null;
    function outl(fn, wx, wy) {
      if (st.lowfx || S.indoor) return fn();
      const k = ctx.getTransform().a || 1, [fx, fy] = P(wx, wy, 0), W0 = 150, H0 = 175, bx = fx - W0 / 2, by = fy - H0 + 30;
      if (!oc) { oc = document.createElement("canvas"); tc = document.createElement("canvas"); }
      const pw = Math.ceil(W0 * k), ph = Math.ceil(H0 * k); if (oc.width !== pw || oc.height !== ph) { oc.width = tc.width = pw; oc.height = tc.height = ph; }
      const main = E.c, o2 = oc.getContext("2d"); o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, pw, ph); o2.setTransform(k, 0, 0, k, -bx * k, -by * k);
      E.c = o2; try { fn(); } finally { E.c = main; }
      const t2 = tc.getContext("2d"); t2.setTransform(1, 0, 0, 1, 0, 0); t2.globalCompositeOperation = "copy"; t2.drawImage(oc, 0, 0); t2.globalCompositeOperation = "source-in"; t2.fillStyle = "#3a2430"; t2.fillRect(0, 0, pw, ph); t2.globalCompositeOperation = "source-over";
      const a = ctx.globalAlpha; for (const [dx, dy] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3], [1, 1], [-1, -1], [1, -1], [-1, 1]]) ctx.drawImage(tc, 0, 0, pw, ph, bx + dx, by + dy, W0, H0);
      ctx.drawImage(oc, 0, 0, pw, ph, bx, by, W0, H0); ctx.globalAlpha = a;
    }
    function mochi() { outl(() => JP.worldChar.mochi(E, st.act, st.act ? heldOf(st.act) : null), st.x, st.y); }
    function companion() {
      if (!comp.id) return;
      if (comp.fl > 0) { comp.fl -= 1 / 60; const k = Math.max(0, comp.fl / 1.6);
        if (comp.flk === "ohayou") { glow(comp.x, comp.y - 10, 90 * (1.4 - k * 0.4), "255,214,120", 0.5 * k); ctx.save(); ctx.strokeStyle = `rgba(255,190,80,${0.7 * k})`; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + st.time; ctx.beginPath(); ctx.moveTo(comp.x + Math.cos(a) * 26, comp.y - 10 + Math.sin(a) * 26); ctx.lineTo(comp.x + Math.cos(a) * (40 + 16 * (1 - k)), comp.y - 10 + Math.sin(a) * (40 + 16 * (1 - k))); ctx.stroke(); } ctx.restore(); }
        else if (comp.flk === "konnichiwa") { glow(comp.x, comp.y - 10, 70, "170,210,245", 0.35 * k); }
        else glow(comp.x, comp.y - 10, 60, "255,170,190", 0.35 * k); }
      FX.koto(ctx, comp.id, comp.x, comp.y, st.time, 0.8, comp.mood);
    }
    /* sắp xếp độ sâu: a nằm sau b nếu a hoàn toàn ở phía trên-trái của b theo một trục */
    const rect = o => o.k === "P" ? {x: st.x - 0.22, y: st.y - 0.22, w: 0.44, h: 0.44} : {x: o.x, y: o.y, w: o.k === "l" || o.k === "d" ? 1 : o.w, h: o.k === "l" || o.k === "d" ? 1 : o.h};
    function sorted() {
      const list = objs.concat([{k: "P"}]).map(o => ({o, r: rect(o), seen: 0, out: []}));
      const behind = (a, b) => a.r.x + a.r.w <= b.r.x + 1e-6 || a.r.y + a.r.h <= b.r.y + 1e-6;
      for (const a of list) for (const b of list) if (a !== b && behind(a, b) && !behind(b, a)) b.out.push(a);   /* b cần vẽ sau a */
      const res = [];
      const visit = n => { if (n.seen) return; n.seen = 1; n.out.forEach(visit); res.push(n.o); };
      list.sort((a, b) => (a.r.x + a.r.w + a.r.y + a.r.h) - (b.r.x + b.r.w + b.r.y + b.r.h)).forEach(visit);
      return res;
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = TOD[st.tod];
      if (S.indoor) { JP.worldRoom.bg(E, w, h, S.floor); }
      else { JP.worldEnv.scenery(E, w, h, camX, camY, zoom); }
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); st.shiftC += (st.shift - st.shiftC) * 0.15; ctx.translate(-camX, -camY - 20 - st.shiftC / zoom); ctx.lineWidth = 1;
      if (S.indoor) JP.worldRoom.slab(E, N, M, S.floor);
      for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) {
        const [sx, sy] = proj(x + .5, y + .5);
        if (Math.abs(sx - camX) * zoom > w / 2 + TW * zoom || Math.abs(sy - camY) * zoom > h / 2 + 200) continue;
        const c = S.rows[y][x], col = GROUND[c] || GROUND["."];
        if (!JP.worldEnv.ground(E, x, y, c, S.rows, st.time)) diamond(x, y, col[(x + y) & 1], "rgba(0,0,0,.04)");
        if (c === "." && A.hash(x, y) < 0.24) { ctx.strokeStyle = "rgba(60,130,60,.45)"; ctx.lineWidth = 1.3; ctx.beginPath(); for (let q = -1; q <= 1; q++) { ctx.moveTo(sx + q * 3, sy + 2); ctx.lineTo(sx + q * 4, sy - 3 - (q ? 0 : 2)); } ctx.stroke(); }
        if (c === "#") { ctx.fillStyle = "rgba(255,255,255," + (0.14 + 0.1 * Math.sin(st.time * 2 + x + y)) + ")"; ctx.fillRect(sx - 8, sy - 1, 16, 2); }
        if (c === "=" && y === 10 && x % 3 === 0) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(sx - 6, sy + TH / 2 - 1, 12, 2); }
      }
      if (S.id === "home" && hooks.decor) { const d = hooks.decor(); if (d.floor) A.rug(E, d.floor); }
      if (S.indoor) JP.worldRoom.floorLight(E, S, st);
      if (!S.indoor) {
        if (st.rev < 2) { ctx.fillStyle = `rgba(150,160,180,${[0.17, 0.08][st.rev]})`; ctx.fillRect(camX - w, camY - h, w * 2, h * 2); }
        for (const o of objs) if ((o.k === "b" || o.k === "t" || (o.k === "f" && o.hgt >= 0.9)) && Math.abs(P(o.x, o.y, 0)[0] - camX) * zoom < w) A.shadow(E, o);
      }
      /* cửa: dấu mũi tên trên vỉa hè */
      portals.forEach(p => { if (p.to) { const [sx, sy] = proj(p.x + .5, p.y + .5); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(sx, sy, 7 + Math.sin(st.time * 4) * 1.2, 0, 7); ctx.fill(); } });
      let ghost = false;
      for (const o of sorted()) {
        if (o.k === "P") { mochi(); companion(); continue; }
        const r = rect(o);
        const occl = o.hgt > 1.3 && (o.k === "b" || o.k === "t" || o.k === "f") && st.x < r.x + r.w && st.y < r.y + r.h && st.x > r.x - 3 && st.y > r.y - 3;
        if (occl && o.big) ghost = true; ctx.globalAlpha = occl ? (o.big ? 1 : 0.42) : 1;
        if (o.k === "b") building(o); else if (o.k === "wall") wall(o); else if (o.k === "t") tree(o); else if (o.k === "f") furniture(o); else if (o.k === "l") lamp(o); else if (o.k === "d") deco(o); else if (o.k === "n") npc(o);
        ctx.globalAlpha = 1;
      }
      if (ghost) { ctx.globalAlpha = 0.55; mochi(); ctx.globalAlpha = 1; }
      FX.drawParts(ctx);
      if (st.look) { const [lx, ly] = P(st.look.x, st.look.y, 0), rr3 = 18 + (st.look.ring % 0.9) * 40; ctx.strokeStyle = `rgba(255,214,90,${1 - (st.look.ring % 0.9) / 0.9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lx, ly, rr3, rr3 * 0.5, 0, 0, 7); ctx.stroke(); }
      if (st.flags.window && S.id === "home") for (let i = 0; i < 8; i++) { const u = (st.time * 0.22 + i / 8) % 1, [px, py] = P(2.2 + u * 6, 1.2 + Math.sin(u * 6 + i) * 0.8 + u * 3.5, 1.7 - u * 1.4); ctx.font = "14px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🌸", px, py); }
      if (near) { const [sx, sy] = P(near.x + near.w / 2, near.y + near.h / 2, near.hgt + 0.4); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(sx, sy - 14 + Math.sin(st.time * 5) * 2, 8, 0, 7); ctx.fill(); ctx.fillStyle = "#5a3a40"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("E", sx, sy - 14 + Math.sin(st.time * 5) * 2); }
      ctx.restore();
      if (S.indoor) { const dk = ([0.06, 0, 0.12, 0.26][st.tod]) * (1 - st.lampT); if (dk > 0) { ctx.fillStyle = `rgba(20,18,50,${dk})`; ctx.fillRect(0, 0, w, h); } if (st.lampT > 0.02) { ctx.fillStyle = `rgba(255,200,120,${0.08 * st.lampT})`; ctx.fillRect(0, 0, w, h); } }
      const a = S.indoor ? t.a * 0.3 : t.a;
      if (a > 0) { ctx.fillStyle = `rgba(${t.tint[0]},${t.tint[1]},${t.tint[2]},${a})`; ctx.fillRect(0, 0, w, h); }
      if (lights.length) { ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.translate(-camX, -camY - 20 - st.shiftC / zoom); ctx.globalCompositeOperation = "lighter"; lights.forEach(l => glow(l[0], l[1], l[2], l[3], l[4])); ctx.restore(); lights.length = 0; }
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); vg.addColorStop(0, "rgba(30,20,50,0)"); vg.addColorStop(1, "rgba(30,20,50,.22)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      if (st.fade > 0) { ctx.fillStyle = `rgba(30,20,40,${Math.min(1, st.fade)})`; ctx.fillRect(0, 0, w, h); }
    }
    function frame(ts) {
      if (!alive) return;
      if (!canvas.isConnected) { stop(); return; }
      const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    }
    const KEYMAP = k => k.length === 1 ? k.toLowerCase() : k;
    const onKey = on => e => {
      const k = KEYMAP(e.key), tag = e.target && e.target.tagName;
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (k === "e" || ((k === " " || k === "Enter") && tag !== "BUTTON" && tag !== "A")) { if (on && !e.repeat) wantAct = true; e.preventDefault(); return; }
      if (!"wasd".includes(k) && !k.startsWith("Arrow")) return;
      keys[k] = on; e.preventDefault();
    };
    const kd = onKey(true), ku = onKey(false), blur = () => { for (const k in keys) keys[k] = false; joy.x = joy.y = 0; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); window.addEventListener("blur", blur); window.addEventListener("resize", resize);
    function stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("blur", blur); window.removeEventListener("resize", resize); }
    const startScene = JP.worldData.scenes[opts.scene] ? opts.scene : "street";
    load(startScene, opts.x, opts.y);
    raf = requestAnimationFrame(frame);
    return {st, joy, keys, stop, resize, setZoom: k => { st.zoomK = k; resize(); }, step, draw, load, act: () => { wantAct = true; }, go: (to, tx, ty) => { if (!st.fadeDir) { st.pending = {to, tx, ty}; st.fadeDir = 1; } }, refreshTree: () => { tstatT = -99; }, fx: playAnim, poke, spawnNeko, removeEvent, comp, setRev: n => { st.rev = Math.max(0, Math.min(2, n | 0)); }, pause: b => { st.paused = !!b; }, shift: px => { st.shift = px; }, applySched: () => applySched(true), setTod: i => { st.tod = ((i % 4) + 4) % 4; st.auto = false; }, blocked: isBlocked, scene: () => S, near: () => near, objs: () => objs};
  }
  return {create, TOD, todOf, proj, TW, TH};
})();
