/* Kana Bubble: ngắm, bắn, ghép từ 3 bóng cùng âm. Bắn trượt hay ghép bóng giống hệt không phải bằng chứng học;
   chỉ khi nối được Hiragana với Katakana (màn "cross") mới ghi nhận diện cho chữ đã bắn, mỗi âm một lần trong một màn. */
JP.bubble = (() => {
  const u = JP.u, C = JP.C, S = JP.S, P = JP.piggy, D = JP.data.piggy;
  const COLS = 8, R = 20, ROW = 35, W = COLS * 2 * R, H = 470, GUN = {x: W / 2, y: 442}, LIMIT = 10;
  const COLORS = ["#f5c5d2", "#c6e0f7", "#bfe3cf", "#f8e8b6", "#d9cff5", "#fbd9bf"];
  const level = id => D.bubble.find(l => l.id === id);
  const cols = r => r % 2 ? COLS - 1 : COLS;
  const pos = (r, c) => ({x: c * 2 * R + R + (r % 2 ? R : 0), y: r * ROW + R});
  const kata = ch => C.kana[ch].pair || ch;
  const make1 = (L, ch, rnd) => { const k = C.kana[ch], cross = L.mode === "cross" && rnd() < 0.5; return {ro: k.ro, ch: cross ? kata(ch) : ch, base: ch}; };

  function make(id, o = {}) {
    const L = level(id), rnd = o.random || Math.random, grid = {};
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < cols(r); c++) {
      /* xếp theo cụm để luôn có chỗ ghép */
      const ch = L.chars[Math.floor((c + (r % 4 < 2 ? 0 : 1)) / 2 + Math.floor(r / 2) * 2) % L.chars.length];
      grid[r + "," + c] = make1(L, ch, rnd);
    }
    const st = {level: id, play: o.play || P.play(), grid, next: null, shots: 0, dry: 0, combo: 0, score: 0, misses: 0, seen: [], done: false, lost: false};
    st.next = draw(st, rnd); return st;
  }
  const cells = st => Object.keys(st.grid).map(k => k.split(",").map(Number));
  function draw(st, rnd = Math.random) {
    const L = level(st.level), present = u.uniq(Object.values(st.grid).map(b => b.base));
    return make1(L, present.length ? present[Math.floor(rnd() * present.length)] : L.chars[0], rnd);
  }
  const neighbors = (r, c) => { const s = r % 2; return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + s], [r - 1, c + s], [r + 1, c - 1 + s], [r + 1, c + s]].filter(([y, x]) => y >= 0 && x >= 0 && x < cols(y)); };
  /* Đường bay: đi thẳng, dội tường, dừng khi chạm bóng hoặc trần; trả về ô trống gần nhất */
  function trace(st, angle) {
    const a = Math.max(0.17, Math.min(Math.PI - 0.17, angle));
    let x = GUN.x, y = GUN.y, dx = Math.cos(a) * 4, dy = -Math.sin(a) * 4; const path = [[x, y]];
    for (let i = 0; i < 600; i++) {
      x += dx; y += dy;
      if (x < R || x > W - R) { x = x < R ? 2 * R - x : 2 * (W - R) - x; dx = -dx; path.push([x, y]); }
      if (y <= R || cells(st).some(([r, c]) => { const p = pos(r, c); return (p.x - x) ** 2 + (p.y - y) ** 2 < (R * 1.7) ** 2; })) break;
    }
    let best = null, d = 1e9;
    for (let r = 0; r <= LIMIT + 1; r++) for (let c = 0; c < cols(r); c++) {
      if (st.grid[r + "," + c] || !(r === 0 || neighbors(r, c).some(([y2, x2]) => st.grid[y2 + "," + x2]))) continue;
      const p = pos(r, c), dd = (p.x - x) ** 2 + (p.y - y) ** 2; if (dd < d) { d = dd; best = [r, c]; }
    }
    path.push([x, y]);
    return {cell: best, path};
  }
  function cluster(st, r, c, same) {
    const seen = new Set([r + "," + c]), queue = [[r, c]];
    while (queue.length) { const [y, x] = queue.pop(); neighbors(y, x).forEach(([a, b]) => { const k = a + "," + b; if (!seen.has(k) && st.grid[k] && same(st.grid[k])) { seen.add(k); queue.push([a, b]); } }); }
    return [...seen];
  }
  function floating(st) {
    const held = new Set(), queue = cells(st).filter(([r]) => r === 0); queue.forEach(([r, c]) => held.add(r + "," + c));
    while (queue.length) { const [r, c] = queue.pop(); neighbors(r, c).forEach(([a, b]) => { const k = a + "," + b; if (st.grid[k] && !held.has(k)) { held.add(k); queue.push([a, b]); } }); }
    return Object.keys(st.grid).filter(k => !held.has(k));
  }
  function addRow(st, rnd) {
    const L = level(st.level), moved = {};
    cells(st).forEach(([r, c]) => { const nr = r + 2; moved[nr + "," + c] = st.grid[r + "," + c]; });
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols(r); c++) moved[r + "," + c] = make1(L, u.sample(L.chars, 1)[0], rnd);
    st.grid = moved;
  }
  function shoot(st, angle, rnd = Math.random) {
    if (st.done || st.lost) return null;
    const t = trace(st, angle); if (!t.cell) return null;
    const [r, c] = t.cell, shot = st.next;
    if (shot.rainbow) { const near = neighbors(r, c).map(([a, b]) => st.grid[a + "," + b]).filter(Boolean); if (near.length) { shot.ro = near[0].ro; shot.base = near[0].base; shot.ch = near[0].ch; } delete shot.rainbow; }
    st.grid[r + "," + c] = {ro: shot.ro, ch: shot.ch, base: shot.base}; st.shots++;
    const group = cluster(st, r, c, b => b.ro === shot.ro);
    let popped = 0, fell = 0, evidence = null;
    if (group.length >= 3) {
      const mixed = new Set(group.map(k => st.grid[k].ch)).size > 1;
      group.forEach(k => delete st.grid[k]); popped = group.length;
      floating(st).forEach(k => { delete st.grid[k]; fell++; });
      st.combo++; st.dry = 0; st.score += popped * 10 + fell * 15 + (st.combo - 1) * 5;
      if (level(st.level).mode === "cross" && mixed && !st.seen.includes(shot.ro)) { st.seen.push(shot.ro); evidence = C.kana[shot.base].id; P.record("bubble", evidence, true, "recog", false); }
    } else {
      st.combo = 0; st.dry++; st.misses++;
      const every = st.play === "hard" ? 5 : st.play === "normal" ? 8 : 0;
      if (every && st.dry >= every) { addRow(st, rnd); st.dry = 0; }
    }
    if (!Object.keys(st.grid).length) st.done = true;
    else if (cells(st).some(([y]) => y > LIMIT)) st.lost = true;
    st.next = draw(st, rnd);
    if (popped && st.combo && st.combo % 3 === 0) st.next.rainbow = true;
    return {popped, fell, path: t.path, cell: t.cell, evidence};
  }
  const stars = st => st.misses <= 3 ? 3 : st.misses <= 8 ? 2 : 1;

  /* ----- Giao diện ----- */
  const ball = (x, y, b, extra = "") => { const i = Math.max(0, level(b.level || "B1").chars.indexOf(b.base)); return `<g ${extra} transform="translate(${x} ${y})"><circle r="${R - 1}" fill="${b.rainbow ? "url(#rb)" : COLORS[i % COLORS.length]}"/><ellipse cx="-6" cy="-9" rx="7" ry="4" fill="#fff" opacity=".6"/><text y="7" text-anchor="middle" font-size="20" font-weight="600" fill="#302a43" font-family="'Noto Sans JP','Yu Gothic',sans-serif">${b.rainbow ? "★" : b.ch}</text></g>`; };
  let raf = 0;
  function play(root, st) {
    cancelAnimationFrame(raf); JP.timer.set("practice");
    const L = level(st.level), calm = S.settings.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = Math.PI / 2, busy = false;
    const paint = (say = "", flying = null) => {
      const t = trace(st, angle);
      root.querySelector("#kbSvg").innerHTML = `<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5c5d2"/><stop offset=".5" stop-color="#f8e8b6"/><stop offset="1" stop-color="#c6e0f7"/></linearGradient></defs>
        <line x1="0" y1="${(LIMIT + 1) * ROW + 6}" x2="${W}" y2="${(LIMIT + 1) * ROW + 6}" stroke="#d9769b" stroke-dasharray="6 6"/>
        ${cells(st).map(([r, c]) => { const p = pos(r, c); return ball(p.x, p.y, Object.assign({level: st.level}, st.grid[r + "," + c])); }).join("")}
        ${flying ? ball(flying[0], flying[1], Object.assign({level: st.level}, flying[2])) : `<polyline points="${t.path.map(p => p.join(",")).join(" ")}" fill="none" stroke="#6c58b8" stroke-width="2" stroke-dasharray="3 8" opacity=".7"/>${ball(GUN.x, GUN.y, Object.assign({level: st.level}, st.next))}`}`;
      root.querySelector("#kbInfo").textContent = `Điểm ${st.score} · combo ${st.combo}`;
      if (say !== null) root.querySelector("#kbMsg").textContent = say;
    };
    const finish = () => {
      P.save("bubble", null);
      if (st.done) return P.result(root, {game: "bubble", level: st.level, route: "bubble", stars: stars(st), text: `Dọn sạch bóng sau ${st.shots} phát, ${st.score} điểm.`, again: () => play(root, make(st.level))});
      root.innerHTML = `<div class="card quiz-result"><div class="result-pig">${JP.mascot.svg("retry", {size: 120})}</div><h2>Bóng xuống quá vạch</h2><p>Không mất gì cả, thử lại nhé.</p><div class="row center"><button class="btn primary" id="kbAgain">Chơi lại</button><a class="btn" href="#bubble">Chọn màn</a></div></div>`;
      u.$("#kbAgain", root).onclick = () => play(root, make(st.level));
    };
    const fire = () => {
      if (busy || st.done || st.lost) return;
      const shot = Object.assign({}, st.next), r = shoot(st, angle); if (!r) return;
      const done = () => { busy = false; if (st.done || st.lost) return finish(); P.save("bubble", st); JP.speech.canSay(shot.ch) && r.popped && JP.speech.speak(shot.base); paint(r.popped ? `Nổ ${r.popped} bóng “${shot.ro}”${r.fell ? `, rơi thêm ${r.fell}` : ""}.` : "Chưa đủ 3 bóng cùng âm."); };
      if (calm) return done();
      busy = true; let k = 0;
      const pts = []; for (let i = 1; i < r.path.length; i++) { const [a, b] = r.path[i - 1], [c, d] = r.path[i], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 28)); for (let j = 1; j <= n; j++) pts.push([a + (c - a) * j / n, b + (d - b) * j / n]); }
      const save = st.grid[r.cell.join(",")]; const hide = !r.popped; if (hide) delete st.grid[r.cell.join(",")];
      const tick = () => { if (!root.querySelector("#kbSvg")) return; if (k >= pts.length) { if (hide) st.grid[r.cell.join(",")] = save; return done(); } paint(null, [pts[k][0], pts[k][1], shot]); k++; raf = requestAnimationFrame(tick); };
      tick();
    };
    root.innerHTML = `<div class="adv-wrap">${P.head("bubble", L.name, P.PLAY[st.play])}<p class="small">Bắn để ghép từ 3 bóng <b>cùng âm</b>${L.mode === "cross" ? " (Hiragana và Katakana cùng âm tính là một)" : ""}.</p><p class="muted small num" id="kbInfo"></p>
      <svg id="kbSvg" class="pg-board" viewBox="0 0 ${W} ${H}" role="application" tabindex="0" aria-label="Bàn bóng. Phím trái phải để ngắm, phím cách để bắn."></svg>
      <p class="adv-msg small" id="kbMsg" aria-live="polite"></p><div class="row center"><button class="adv-key" id="kbL" aria-label="Ngắm sang trái">◀</button><button class="adv-key jump" id="kbF">Bắn</button><button class="adv-key" id="kbR" aria-label="Ngắm sang phải">▶</button></div></div>`;
    const svg = u.$("#kbSvg", root), turn = d => { angle = Math.max(0.17, Math.min(Math.PI - 0.17, angle + d)); paint(null); };
    const point = e => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; angle = Math.atan2(Math.max(8, GUN.y - y), x - GUN.x); };
    svg.addEventListener("pointermove", e => { if (!busy) { point(e); paint(null); } });
    svg.addEventListener("pointerup", e => { if (!busy) { point(e); fire(); } });
    svg.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); turn(0.07); } else if (e.key === "ArrowRight") { e.preventDefault(); turn(-0.07); } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); fire(); } });
    u.$("#kbL", root).onclick = () => turn(0.07); u.$("#kbR", root).onclick = () => turn(-0.07); u.$("#kbF", root).onclick = fire;
    paint("");
  }
  window.addEventListener("hashchange", () => cancelAnimationFrame(raf));
  const valid = st => level(st.level) && st.grid && st.next && Object.values(st.grid).every(b => C.kana[b.base]);
  JP.views.bubble = (root, id) => {
    cancelAnimationFrame(raf);
    const s = P.load("bubble", valid);
    if (level(id)) return play(root, s && s.level === id ? s : make(id));
    P.menu(root, {game: "bubble", route: "bubble", title: "Kana Bubble", intro: "Bắn bóng chữ, ghép từ ba bóng cùng âm.", levels: D.bubble.map(l => ({id: l.id, name: l.name, desc: l.mode === "cross" ? "Hai bảng chữ" : "Cùng một chữ"})), resume: s ? () => play(root, s) : null});
  };
  return {COLS, R, W, LIMIT, make, trace, shoot, cluster, floating, neighbors, cols, pos, level, stars};
})();
