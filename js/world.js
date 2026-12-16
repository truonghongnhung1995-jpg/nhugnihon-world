/* Nhugnihon World – engine isometric nhiều cảnh (Mốc 1 + 2).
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
    const st = {scene: null, x: 0, y: 0, face: 1, walk: 0, moving: false, time: 0, tod: opts.tod != null ? opts.tod : todOf(new Date().getHours()), auto: opts.auto !== false, fade: 0, fadeDir: 0, pending: null, flags: Object.assign({window: false, lamp: false}, opts.flags || {})};
    let tstat = {leaves: 0, bloom: 0, gold: 0}, tstatT = -99;
    let S = null, N = 0, M = 0, objs = [], solid = null, portals = [], msgFlag = null, cd = 0;
    let camX = 0, camY = 0, w = 0, h = 0, dpr = 1, raf = 0, last = 0, alive = true, zoom = 1, near = null, wantAct = false;
    const keys = {}, joy = {x: 0, y: 0}, hooks = {treeInfo: opts.treeInfo, marker: opts.marker, onNear: opts.onNear, onScene: opts.onScene, onMsg: opts.onMsg, onAct: opts.onAct};

    function load(id, x, y) {
      S = JP.worldData.scenes[id]; st.scene = id; N = S.rows.length; M = S.rows[0].length;
      objs = S.objs.map(o => Object.assign({w: 1, h: 1, hgt: 0, solid: false}, o));
      objs.forEach(o => { if (o.k === "t") { o.hgt = o.hgt || 1.2; o.solid = true; if (!o.big) { o.w = 1; o.h = 1; } } if (o.k === "b" || o.k === "wall" || o.k === "n") o.solid = true; if (o.k === "l") { o.solid = true; o.hgt = 2; } });
      solid = Array.from({length: N}, () => new Uint8Array(M));
      for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < M; xx++) if (S.rows[yy][xx] in SOLID_GROUND) solid[yy][xx] = 1;
      objs.forEach(o => { if (o.solid && o.k !== "l") for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) if (solid[yy] && xx < M) solid[yy][xx] = 1; });
      portals = S.portals || []; msgFlag = null; near = null;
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
      zoom = Math.max(0.7, Math.min(1.4, w / 720 * 1.15)) * (S && S.indoor ? 1.05 : 1);
    }
    function input() {
      let ix = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), iy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
      ix += joy.x; iy += joy.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } return [ix, iy];
    }
    const distTo = o => { const cx = Math.max(o.x, Math.min(st.x, o.x + o.w)), cy = Math.max(o.y, Math.min(st.y, o.y + o.h)); return Math.hypot(st.x - cx, st.y - cy); };
    function step(dt) {
      st.time += dt; if (cd > 0) cd -= dt;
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
        if (!isBlocked(st.x + ux, st.y)) st.x += ux;
        if (!isBlocked(st.x, st.y + uy)) st.y += uy;
        if (ix !== 0) st.face = ix > 0 ? 1 : -1;
        st.walk += dt * 9;
      }
      const [px, py] = proj(st.x, st.y), k = 1 - Math.pow(0.0015, dt);
      camX += (px - camX) * k; camY += (py - camY) * k;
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
    function winRect(u, base, ww, hh, lit, open) {
      ctx.fillStyle = open ? "#d8f1ff" : lit ? "#ffe9a0" : "#a9d6f2"; ctx.fillRect(u, base, ww, hh);
      if (open) { ctx.fillStyle = "rgba(255,160,190,.8)"; ctx.fillRect(u, base, ww * 0.18, hh); ctx.fillRect(u + ww * 0.82, base, ww * 0.18, hh); }
      ctx.strokeStyle = "rgba(90,60,40,.55)"; ctx.lineWidth = 0.03; ctx.strokeRect(u, base, ww, hh);
    }
    function building(o) {
      const [t, l, r] = o.col; box(o, t, l, r);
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
          ctx.save(); ctx.translate(su + sw / 2, o.hgt * HH - 12); ctx.scale(1 / 32, -1);
          ctx.fillStyle = "#5a3a40"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.fillText(o.sign, 0, 0); ctx.restore();
        }
      });
      faceR(o, () => (o.wins || []).filter(u => u < o.h - 0.8).forEach(u => winRect(o.h - u - 0.8, 38, 0.8, 32, wl)));
      if (o.glow && wl) glow(...P(o.x + o.door + 0.5, o.y + o.h, 0.7), 60, "255,236,160", 0.5);
    }
    function glow(sx, sy, rad, rgb, a) { const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2); }
    function wall(o) {
      const tone = o.tone === "kon" ? ["#eaf2f8", "#dbe8f2", "#c8d9e8"] : ["#f3e3cf", "#e8d2b6", "#d9bc9a"];
      box(o, tone[0], tone[1], tone[2]);
      const lit = night();
      if (o.w > o.h) faceL(o, () => { ctx.fillStyle = "rgba(120,80,50,.25)"; ctx.fillRect(0, 0, o.w, 6); (o.wins || []).forEach(u => winRect(u, 52, 1.2, 40, true, st.flags.window)); });
      else faceR(o, () => { ctx.fillStyle = "rgba(120,80,50,.25)"; ctx.fillRect(0, 0, o.h, 6); (o.wins || []).forEach(u => winRect(o.h - u - 1.2, 52, 1.2, 40, true, st.flags.window)); });
      if (lit) (o.wins || []).forEach(u => { const p = o.w > o.h ? P(o.x + u + 0.6, o.y + o.h, 1.8) : P(o.x + o.w, o.y + o.h - u - 0.6, 1.8); glow(p[0], p[1], 50, "255,226,140", 0.35); });
    }
    function tree(o) {
      if (o.big) {
        const [sx, sy] = P(o.x + 1, o.y + 1, 0);
        ctx.fillStyle = "#7a4f33"; poly([[sx - 12, sy], [sx + 12, sy], [sx + 8, sy - 80], [sx - 8, sy - 80]], "#8a5a3a");
        [[0, -110, 62, "#5fbf74"], [-44, -86, 40, "#6ccb80"], [44, -86, 40, "#6ccb80"], [0, -140, 38, "#7fd790"]].forEach(([dx, dy, r, c]) => { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, 7); ctx.fillStyle = c; ctx.fill(); });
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
      const [sx, sy] = P(o.x + .5, o.y + .5, 0);
      ctx.fillStyle = "#8a5a3a"; ctx.fillRect(sx - 4, sy - 24, 8, 26);
      [[0, -34, 20, "#4faa5a"], [-9, -26, 15, "#5cba66"], [9, -26, 15, "#5cba66"]].forEach(([dx, dy, r, c]) => { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    }
    function furniture(o) {
      const [t, l, r] = o.col; box(o, t, l, r);
      if (o.name === "Đèn" && st.flags.lamp) { const [lx, ly] = P(o.x + .5, o.y + .5, o.hgt); glow(lx, ly, 130, "255,225,140", 0.6); }
      if (o.emoji) { const [sx, sy] = P(o.x + o.w / 2, o.y + o.h / 2, o.hgt); ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.emoji, sx, sy - 2); }
    }
    function lamp(o) {
      const [sx, sy] = P(o.x + .5, o.y + .5, 0);
      ctx.fillStyle = "#5a5560"; ctx.fillRect(sx - 2, sy - 62, 4, 64); ctx.fillStyle = night() ? "#fff1b0" : "#e8e0c0"; ctx.beginPath(); ctx.arc(sx, sy - 66, 6, 0, 7); ctx.fill();
      if (night()) glow(sx, sy - 66, 72, "255,225,140", 0.55);
    }
    function npc(o) {
      const L = (JP.story && JP.story.NPC[o.npc] || {look: {hair: "#444", cloth: "#888", skin: "#fdd", h: 28}}).look;
      const [sx, sy] = P(o.x + .5, o.y + .5, 0), b = Math.sin(st.time * 2 + o.x) * 1;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(0, 2, 12, 5, 0, 0, 7); ctx.fill();
      ctx.translate(0, -b);
      ctx.fillStyle = L.cloth; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-7, -L.h * .62); ctx.lineTo(7, -L.h * .62); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(0, -L.h * .8, 9, 0, 7); ctx.fill();
      ctx.fillStyle = L.hair; ctx.beginPath(); ctx.arc(0, -L.h * .86, 9.6, Math.PI, 0); ctx.fill();
      if (L.bun) { ctx.beginPath(); ctx.arc(0, -L.h * .8 - 12, 5, 0, 7); ctx.fill(); }
      if (L.cap) { ctx.fillStyle = L.cap; ctx.beginPath(); ctx.arc(0, -L.h * .86, 9.8, Math.PI, 0); ctx.fill(); ctx.fillRect(0, -L.h * .86 - 1, 12, 3); }
      ctx.fillStyle = "#3a2430"; ctx.beginPath(); ctx.arc(-3.2, -L.h * .79, 1.3, 0, 7); ctx.arc(3.2, -L.h * .79, 1.3, 0, 7); ctx.fill();
      if (hooks.marker && hooks.marker(o.npc)) { const yy = -L.h - 22 + Math.sin(st.time * 5) * 3; ctx.fillStyle = "#ffd44d"; ctx.beginPath(); ctx.arc(0, yy, 9, 0, 7); ctx.fill(); ctx.fillStyle = "#5a3a40"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", 0, yy + 1); }
      ctx.restore();
    }
    function deco(o) { const [sx, sy] = P(o.x + .5, o.y + .5, 0); ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.emoji, sx, sy - 4); }
    function mochi() {
      const [sx, sy] = proj(st.x, st.y);
      const bob = st.moving ? Math.abs(Math.sin(st.walk)) * 3 : Math.sin(st.time * 2) * 0.8, f = st.face;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(0, 2, 15, 6, 0, 0, 7); ctx.fill();
      ctx.translate(0, -bob);
      const leg = st.moving ? Math.sin(st.walk) * 3 : 0;
      ctx.fillStyle = "#e58fa8"; ctx.fillRect(-9, -6, 6, 7 + leg * .3); ctx.fillRect(3, -6, 6, 7 - leg * .3);
      ctx.fillStyle = "#c9803c"; ctx.fillRect(f > 0 ? -16 : 8, -22, 9, 11);
      ctx.fillStyle = "#f9b9cb"; ctx.beginPath(); ctx.ellipse(0, -16, 15, 13, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#f4a3ba"; [[-9, -30], [9, -30]].forEach(([ex, ey]) => { ctx.beginPath(); ctx.moveTo(ex - 5, ey + 5); ctx.lineTo(ex, ey - 3); ctx.lineTo(ex + 5, ey + 5); ctx.fill(); });
      ctx.fillStyle = "#f9b9cb"; ctx.beginPath(); ctx.ellipse(0, -24, 13, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e58fa8"; ctx.beginPath(); ctx.ellipse(f * 6, -21, 6, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#7a3a52"; ctx.fillRect(f * 6 - 3, -22, 1.8, 2.4); ctx.fillRect(f * 6 + 1.4, -22, 1.8, 2.4);
      ctx.beginPath(); ctx.arc(f * 1, -27, 1.8, 0, 7); ctx.arc(f * 10, -27, 1.8, 0, 7); ctx.fillStyle = "#3a2430"; ctx.fill();
      ctx.restore();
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
      if (S.indoor) { ctx.fillStyle = S.floor === "kon" ? "#2e3a48" : "#3b2f3f"; ctx.fillRect(0, 0, w, h); }
      else { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.translate(-camX, -camY - 20); ctx.lineWidth = 1;
      for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) {
        const [sx, sy] = proj(x + .5, y + .5);
        if (Math.abs(sx - camX) * zoom > w / 2 + TW * zoom || Math.abs(sy - camY) * zoom > h / 2 + 200) continue;
        const c = S.rows[y][x], col = GROUND[c] || GROUND["."];
        diamond(x, y, col[(x + y) & 1], "rgba(0,0,0,.04)");
        if (c === "#") { ctx.fillStyle = "rgba(255,255,255," + (0.14 + 0.1 * Math.sin(st.time * 2 + x + y)) + ")"; ctx.fillRect(sx - 8, sy - 1, 16, 2); }
        if (c === "=" && y === 10 && x % 3 === 0) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(sx - 6, sy + TH / 2 - 1, 12, 2); }
      }
      /* cửa: dấu mũi tên trên vỉa hè */
      portals.forEach(p => { if (p.to) { const [sx, sy] = proj(p.x + .5, p.y + .5); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(sx, sy, 7 + Math.sin(st.time * 4) * 1.2, 0, 7); ctx.fill(); } });
      for (const o of sorted()) {
        if (o.k === "P") { mochi(); continue; }
        const r = rect(o);
        const occl = o.hgt > 1.3 && (o.k === "b" || o.k === "t" || o.k === "f") && st.x < r.x + r.w && st.y < r.y + r.h && st.x > r.x - 3 && st.y > r.y - 3;
        ctx.globalAlpha = occl ? 0.42 : 1;
        if (o.k === "b") building(o); else if (o.k === "wall") wall(o); else if (o.k === "t") tree(o); else if (o.k === "f") furniture(o); else if (o.k === "l") lamp(o); else if (o.k === "d") deco(o); else if (o.k === "n") npc(o);
        ctx.globalAlpha = 1;
      }
      if (st.flags.window && S.id === "home") for (let i = 0; i < 8; i++) { const u = (st.time * 0.22 + i / 8) % 1, [px, py] = P(2.2 + u * 6, 1.2 + Math.sin(u * 6 + i) * 0.8 + u * 3.5, 1.7 - u * 1.4); ctx.font = "14px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🌸", px, py); }
      if (near) { const [sx, sy] = P(near.x + near.w / 2, near.y + near.h / 2, near.hgt + 0.4); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(sx, sy - 14 + Math.sin(st.time * 5) * 2, 8, 0, 7); ctx.fill(); ctx.fillStyle = "#5a3a40"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("E", sx, sy - 14 + Math.sin(st.time * 5) * 2); }
      ctx.restore();
      const a = S.indoor ? t.a * 0.3 : t.a;
      if (a > 0) { ctx.fillStyle = `rgba(${t.tint[0]},${t.tint[1]},${t.tint[2]},${a})`; ctx.fillRect(0, 0, w, h); }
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
    return {st, joy, keys, stop, resize, step, draw, load, act: () => { wantAct = true; }, go: (to, tx, ty) => { if (!st.fadeDir) { st.pending = {to, tx, ty}; st.fadeDir = 1; } }, refreshTree: () => { tstatT = -99; }, setTod: i => { st.tod = ((i % 4) + 4) % 4; st.auto = false; }, blocked: isBlocked, scene: () => S, near: () => near, objs: () => objs};
  }
  return {create, TOD, todOf, proj, TW, TH};
})();
