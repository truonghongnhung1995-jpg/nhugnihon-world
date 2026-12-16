/* Nhugnihon World – Mốc 1: engine isometric (canvas).
   - Lưới ô, chiếu isometric 2:1; nhân vật Mochi di chuyển liên tục, va chạm theo ô.
   - Điều khiển: WASD / phím mũi tên / joystick ảo (cảm ứng, chuột).
   - Camera mượt bám Mochi; ngày/đêm 4 trạng thái (bình minh, ban ngày, hoàng hôn, ban đêm), theo giờ máy hoặc chọn tay.
   - Lưu vị trí vào cài đặt "world". Đi bộ không tạo bằng chứng học. Khu thật sẽ làm ở Mốc 2 (thay MAP_TEST). */
JP.world = (() => {
  const TW = 64, TH = 32, SPEED = 3.4, R = 0.28;
  const TOD = [
    {id: "dawn", vi: "Bình minh", tint: [255, 170, 140], a: 0.20, sky: ["#ffd9c2", "#ffeede"]},
    {id: "day", vi: "Ban ngày", tint: [255, 255, 255], a: 0, sky: ["#bfe6ff", "#eaf7ff"]},
    {id: "dusk", vi: "Hoàng hôn", tint: [255, 120, 70], a: 0.28, sky: ["#ffb98a", "#ffe1c4"]},
    {id: "night", vi: "Ban đêm", tint: [20, 28, 90], a: 0.52, sky: ["#1b2250", "#2d3470"]}
  ];
  /* Giờ máy → trạng thái: 5–7 bình minh, 7–17 ngày, 17–19 hoàng hôn, còn lại đêm */
  const todOf = h => h >= 5 && h < 7 ? 0 : h >= 7 && h < 17 ? 1 : h >= 17 && h < 19 ? 2 : 3;

  /* ----- Bản đồ thử (Mốc 2 sẽ thay bằng khu Sakura-machi) -----
     Ký tự: . cỏ  # nước (chặn)  = đường  H nhà (khối cao, chặn)  T cây (chặn)  O đá lát */
  const MAP_TEST = [
    "####################",
    "#..................#",
    "#..HH......TT..T...#",
    "#..HH..=====.......#",
    "#......=...........#",
    "#.T....=...OOO.....#",
    "#......=...OOO..HH.#",
    "#======+===OOO..HH.#",
    "#......=...........#",
    "#...T..=..T........#",
    "#......=.........T.#",
    "#..HH..=...........#",
    "#..HH..=.....TT....#",
    "#......=...........#",
    "#..................#",
    "####################"
  ].map(r => r.replace("+", "="));
  const SOLID = {"#": 0, H: 2.2, T: 1.2};
  const COLOR = {".": ["#a8dc8a", "#98cf7a"], "=": ["#e6d3b0", "#dcc79f"], O: ["#d8c8e8", "#cdbbe0"], "#": ["#7cc4ee", "#6fb9e6"]};

  const proj = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];

  function create(canvas, opts = {}) {
    const map = opts.map || MAP_TEST, N = map.length, M = map[0].length;
    const ctx = canvas.getContext("2d");
    const st = {x: opts.x != null ? opts.x : 3.5, y: opts.y != null ? opts.y : 4.5, face: 1, walk: 0, moving: false,
      tod: opts.tod != null ? opts.tod : todOf(new Date().getHours()), auto: opts.auto !== false, time: 0};
    let camX = 0, camY = 0, w = 0, h = 0, dpr = 1, raf = 0, last = 0, alive = true, zoom = 1;
    const keys = {}, joy = {x: 0, y: 0};
    const cell = (cx, cy) => (cy < 0 || cx < 0 || cy >= N || cx >= M) ? "#" : map[cy][cx];
    const solid = (cx, cy) => (cell(cx, cy) in SOLID);
    const blocked = (x, y) => solid(Math.floor(x - R), Math.floor(y - R)) || solid(Math.floor(x + R), Math.floor(y - R)) || solid(Math.floor(x - R), Math.floor(y + R)) || solid(Math.floor(x + R), Math.floor(y + R));

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect(); w = Math.max(200, r.width); h = Math.max(200, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      zoom = Math.max(0.7, Math.min(1.4, w / 720 * 1.15));
    }
    function input() {
      let ix = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), iy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
      ix += joy.x; iy += joy.y;
      const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
      return [ix, iy];
    }
    function step(dt) {
      st.time += dt;
      const [ix, iy] = input();
      /* màn hình → thế giới: lên = (-1,-1), phải = (+1,-1) */
      let vx = ix + iy, vy = iy - ix; const l = Math.hypot(vx, vy);
      st.moving = l > 0.08;
      if (st.moving) {
        vx /= Math.max(1, l) * 1; vy /= Math.max(1, l) * 1;
        const s = SPEED * Math.min(1, Math.hypot(ix, iy)) * dt, n = Math.hypot(vx, vy) || 1, ux = vx / n * s, uy = vy / n * s;
        if (!blocked(st.x + ux, st.y)) st.x += ux;
        if (!blocked(st.x, st.y + uy)) st.y += uy;
        if (ix !== 0) st.face = ix > 0 ? 1 : -1;
        st.walk += dt * 9;
      }
      const [px, py] = proj(st.x, st.y), k = 1 - Math.pow(0.0015, dt);
      camX += (px - camX) * k; camY += (py - camY) * k;
    }
    /* ----- Vẽ ----- */
    function diamond(sx, sy, fill, line) {
      ctx.beginPath(); ctx.moveTo(sx, sy - TH / 2); ctx.lineTo(sx + TW / 2, sy); ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx - TW / 2, sy); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.stroke(); }
    }
    function box(sx, sy, hgt, top, left, right) {
      const hh = hgt * TH * 1.1;
      ctx.beginPath(); ctx.moveTo(sx - TW / 2, sy); ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx, sy + TH / 2 - hh); ctx.lineTo(sx - TW / 2, sy - hh); ctx.closePath(); ctx.fillStyle = left; ctx.fill();
      ctx.beginPath(); ctx.moveTo(sx + TW / 2, sy); ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx, sy + TH / 2 - hh); ctx.lineTo(sx + TW / 2, sy - hh); ctx.closePath(); ctx.fillStyle = right; ctx.fill();
      diamond(sx, sy - hh, top);
    }
    function tree(sx, sy) {
      ctx.fillStyle = "#8a5a3a"; ctx.fillRect(sx - 4, sy - 24, 8, 26);
      [[0, -34, 20, "#4faa5a"], [-9, -26, 15, "#5cba66"], [9, -26, 15, "#5cba66"]].forEach(([dx, dy, r, c]) => { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    }
    function mochi(sx, sy) {
      const bob = st.moving ? Math.abs(Math.sin(st.walk)) * 3 : Math.sin(st.time * 2) * 0.8, f = st.face;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(0, 2, 15, 6, 0, 0, 7); ctx.fill();
      ctx.translate(0, -bob);
      const leg = st.moving ? Math.sin(st.walk) * 3 : 0;
      ctx.fillStyle = "#e58fa8"; ctx.fillRect(-9, -6, 6, 7 + leg * .3); ctx.fillRect(3, -6, 6, 7 - leg * .3);
      ctx.fillStyle = "#c9803c"; ctx.fillRect(f > 0 ? -16 : 8, -22, 9, 11);   /* túi thư */
      ctx.fillStyle = "#f9b9cb"; ctx.beginPath(); ctx.ellipse(0, -16, 15, 13, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#f4a3ba"; [[-9, -30], [9, -30]].forEach(([ex, ey]) => { ctx.beginPath(); ctx.moveTo(ex - 5, ey + 5); ctx.lineTo(ex, ey - 3); ctx.lineTo(ex + 5, ey + 5); ctx.fill(); });
      ctx.fillStyle = "#f9b9cb"; ctx.beginPath(); ctx.ellipse(0, -24, 13, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e58fa8"; ctx.beginPath(); ctx.ellipse(f * 6, -21, 6, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#7a3a52"; ctx.fillRect(f * 6 - 3, -22, 1.8, 2.4); ctx.fillRect(f * 6 + 1.4, -22, 1.8, 2.4);
      ctx.beginPath(); ctx.arc(f * 1, -27, 1.8, 0, 7); ctx.arc(f * 10, -27, 1.8, 0, 7); ctx.fillStyle = "#3a2430"; ctx.fill();
      ctx.restore();
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = TOD[st.tod]; const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.translate(-camX, -camY - 20);
      ctx.lineWidth = 1;
      const lights = [];
      /* chia hai lượt: nền trước, vật đứng và Mochi sắp theo độ sâu */
      for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) {
        const c = map[y][x], [sx, sy] = proj(x + .5, y + .5);
        if (Math.abs(sx - camX) * zoom > w / 2 + TW * zoom || Math.abs(sy - camY) * zoom > h / 2 + 200) continue;
        const col = COLOR[c] || COLOR["."]; diamond(sx, sy, col[(x + y) & 1], "rgba(0,0,0,.04)");
        if (c === "#") { ctx.fillStyle = "rgba(255,255,255," + (0.14 + 0.1 * Math.sin(st.time * 2 + x + y)) + ")"; ctx.fillRect(sx - 8, sy - 1, 16, 2); }
      }
      const items = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) { const c = map[y][x]; if (c === "H" || c === "T") items.push({d: x + y + 0.5, c, x, y}); }
      items.push({d: st.x + st.y, c: "P"});
      items.sort((a, b) => a.d - b.d);
      for (const it of items) {
        if (it.c === "P") { const [sx, sy] = proj(st.x, st.y); mochi(sx, sy); continue; }
        const [sx, sy] = proj(it.x + .5, it.y + .5);
        /* vật che Mochi (ở phía trước, gần) thì vẽ mờ để vẫn thấy nhân vật */
        const near = it.d > st.x + st.y && Math.abs(it.x + .5 - st.x) < 2.6 && Math.abs(it.y + .5 - st.y) < 2.6;
        ctx.globalAlpha = near ? 0.4 : 1;
        if (it.c === "T") tree(sx, sy); else { box(sx, sy, SOLID.H, "#f2a78f", "#e9c9a6", "#d9b48c"); lights.push([sx - TW / 4, sy - SOLID.H * TH * 0.55 + TH / 4]); }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      /* phủ màu ngày/đêm */
      if (t.a > 0) { ctx.fillStyle = `rgba(${t.tint[0]},${t.tint[1]},${t.tint[2]},${t.a})`; ctx.fillRect(0, 0, w, h); }
      if (st.tod === 3 || st.tod === 2) {                                /* cửa sổ nhà sáng đèn */
        ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.translate(-camX, -camY - 20);
        lights.forEach(([lx, ly]) => { const gr = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34); gr.addColorStop(0, "rgba(255,220,120,.85)"); gr.addColorStop(1, "rgba(255,220,120,0)"); ctx.fillStyle = gr; ctx.fillRect(lx - 34, ly - 34, 68, 68); });
        ctx.restore();
      }
    }
    function frame(ts) {
      if (!alive) return;
      if (!canvas.isConnected) { stop(); return; }
      const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    }
    /* ----- Sự kiện ----- */
    const KEYMAP = k => k.length === 1 ? k.toLowerCase() : k;
    const onKey = on => e => {
      const k = KEYMAP(e.key); if (!"wasd".includes(k) && !k.startsWith("Arrow")) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      keys[k] = on; e.preventDefault();
    };
    const kd = onKey(true), ku = onKey(false), blur = () => { for (const k in keys) keys[k] = false; joy.x = joy.y = 0; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); window.addEventListener("blur", blur);
    window.addEventListener("resize", resize);
    function stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("blur", blur); window.removeEventListener("resize", resize); }
    resize(); const [px, py] = proj(st.x, st.y); camX = px; camY = py;
    raf = requestAnimationFrame(frame);
    return {st, joy, keys, stop, resize, step, draw, setTod: i => { st.tod = ((i % 4) + 4) % 4; st.auto = false; }, blocked};
  }
  return {create, TOD, todOf, MAP_TEST, proj, TW, TH};
})();
