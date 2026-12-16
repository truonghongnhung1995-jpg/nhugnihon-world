/* Leo núi cho Piggy Adventure: thang, dây leo, luồng gió nâng, bệ lên xuống. Phần chạy nhảy vẫn là bộ điều khiển chung
   (JP.platformer); ở đây chỉ thêm leo, gió, giới hạn rơi, và dạy người chơi tự động đi qua các đoạn đó. */
JP.climb = (o) => {
  const {D, ctl, surfaces, open} = o; /* open(w, need): thang hoặc gió đó đã mở chưa */
  const {PW, PH} = ctl, SPEED = 125, LIFT = 250, GRAB = 18;
  const climbs = w => D.climbs.filter(c => !c.need || open(w, c.need));
  const winds = w => D.winds.filter(z => !z.need || open(w, z.need));
  const near = (p, c) => Math.abs(p.x + PW / 2 - c.x) < GRAB && p.y + PH >= c.top - 3 && p.y + PH <= c.bottom + 3;
  const inWind = (p, z) => { const x = p.x + PW / 2, f = p.y + PH; return x > z.x0 && x < z.x1 && f > z.top && f <= z.bottom + 4; };
  /* bệ nâng lên xuống */
  const lift = ([n, x, y, width, rise, period, phase], t, speed = 1, wide = 0) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y: y - rise * (0.5 - 0.5 * Math.cos((t * speed / period + phase) * Math.PI * 2)), kind: "mover"});

  function move(w, p, input, t, dt) {
    const ev = [], feet = () => p.y + PH;
    let c = p.climb && climbs(w).find(q => q.id === p.climb);
    if (p.climb && !c) p.climb = "";
    if (!c) {
      /* bám thang: bấm nhảy khi đứng dưới, hoặc bấm xuống khi đứng trên đỉnh */
      const up = input.jump, down = input.down;
      if (up || down) c = climbs(w).find(q => near(p, q) && (up ? feet() > q.top + 4 : feet() < q.bottom - 4));
      if (c) { p.climb = c.id; p.on = ""; p.vx = 0; p.vy = 0; p.x = c.x - PW / 2; p.buffer = 0; ev.push({type: "grab", kind: c.kind}); }
    }
    if (c) {
      const side = (input.right ? 1 : 0) - (input.left ? 1 : 0), dir = input.down ? 1 : input.held || input.up ? -1 : 0;
      if (side && !input.down && (input.jump || !dir)) { /* buông thang sang bên */
        p.climb = ""; p.vx = side * 170; p.vy = -250; p.face = side; p.airTop = p.y; return ev;
      }
      p.y += dir * SPEED * dt; p.x = c.x - PW / 2; p.vx = 0; p.vy = 0; p.airTop = p.y; p.climbing = dir !== 0;
      if (dir < 0 && feet() <= c.top) { p.y = c.top - PH; p.climb = ""; p.on = c.to; p.land = 0.08; ev.push({type: "climbed"}); }
      else if (dir > 0 && feet() >= c.bottom) { p.y = c.bottom - PH; p.climb = ""; p.on = c.from; p.land = 0.08; }
      p.land = Math.max(0, p.land - dt); p.cheer = Math.max(0, p.cheer - dt);
      return ev;
    }
    ev.push(...ctl.move(w, p, input, t, dt));
    let blown = false, inside = false;
    for (const z of winds(w)) if (inWind(p, z)) { inside = true; if (input.down) continue; /* giữ nút xuống thì không bị gió cuốn */ blown = true; if (p.on) { p.on = ""; p.y -= 2; } p.vy = Math.max(p.vy - 3600 * dt, -LIFT); p.coyote = 0; p.bounced = true; }
    if (inside && !p.wind) ev.push({type: "wind-in"});
    p.wind = inside;
    if (p.on || blown || p.airTop === undefined) p.airTop = p.y; else p.airTop = Math.min(p.airTop, p.y);
    return ev;
  }

  /* ----- Chơi tự động (kiểm thử, quay video) ----- */
  /* cạnh của đồ thị: nhảy hoặc bước (D.links), leo (hai chiều), gió (một chiều đi lên) */
  function edges(w, a) {
    const have = new Set(surfaces(w, w.t).map(s => s.n)), out = (D.links[a] || []).filter(b => have.has(b)).map(b => ({b, how: "jump"}));
    climbs(w).forEach(c => { if (c.from === a) out.push({b: c.to, how: "up", c}); if (c.to === a) out.push({b: c.from, how: "down", c}); });
    winds(w).forEach(z => { if (z.from === a) out.push({b: z.to, how: "wind", z}); });
    return out;
  }
  function route(w, from, to) {
    const seen = {[from]: null}, q = [from];
    while (q.length) { const a = q.shift(); for (const e of edges(w, a)) if (!(e.b in seen)) { seen[e.b] = {a, e}; q.push(e.b); } }
    if (!(to in seen)) return null;
    const out = []; for (let n = to; n !== from; n = seen[n].a) out.unshift(seen[n].e); return out;
  }
  /* Đi tới x trên bề mặt đích: trả về nút cần bấm ở khung này, hoặc null khi đã tới */
  /* đang trong gió mà không định đi lên thì giữ nút xuống để rơi xuyên qua */
  function travel(w, target, x) { const out = drive(w, target, x); if (out && !w.p.climb && w.p.wind && !(w.leg && w.leg.how === "wind")) out.down = true; return out; }
  function drive(w, target, x) {
    const p = w.p, none = {left: false, right: false, jump: false, held: false, down: false};
    const steer = (to, slack = 8) => { const c = p.x + PW / 2; return Object.assign({}, none, {right: to > c + slack, left: to < c - slack}); };
    if (p.climb) { const e = w.leg; return Object.assign({}, none, {held: !e || e.how !== "down", down: !!e && e.how === "down"}); }
    if (w.leg && w.leg.how === "wind" && !p.on) {
      const z = w.leg.z, s = surfaces(w, w.t).find(q => q.n === w.leg.b), mid = Math.max(s.x0 + 22, Math.min(s.x1 - 22, (s.x0 + s.x1) / 2));
      if (p.y + PH > s.y - 6) return steer((z.x0 + z.x1) / 2);
      return steer(mid, 5);
    }
    if (p.on === target) { const c = p.x + PW / 2; w.leg = null; if (Math.abs(c - x) < 12 && Math.abs(p.vx) < 60) return null; const slow = Math.abs(c - x) < 45 && Math.abs(p.vx) > 90; return Object.assign({}, none, {right: !slow && x > c + 6, left: !slow && x < c - 6}); }
    if (p.on && (!w.leg || w.legFrom !== p.on || w.legTo !== target)) { const r = route(w, p.on, target); w.leg = r && r[0] || null; w.legFrom = p.on; w.legTo = target; w.hop = null; }
    const e = w.leg; if (!e) return steer(x);
    if (e.how === "up" || e.how === "down") {
      if (!p.on) return steer(e.c.x, 4);
      const c = p.x + PW / 2;
      if (Math.abs(c - e.c.x) > 8 || Math.abs(p.vx) > 70) { const slow = Math.abs(c - e.c.x) < 40 && Math.abs(p.vx) > 90; return slow ? none : steer(e.c.x, 5); }
      return Object.assign({}, none, e.how === "up" ? {jump: true, held: true} : {down: true});
    }
    if (e.how === "wind") return steer((e.z.x0 + e.z.x1) / 2, 4);
    /* đoạn nhảy: giao cho bộ lái chung, chỉ tới bề mặt kế tiếp */
    const s = surfaces(w, w.t).find(q => q.n === e.b);
    const input = ctl.travel(w, e.b, p.on === e.b ? p.x + PW / 2 : (s.x0 + s.x1) / 2);
    return input || none;
  }
  return {move, travel, route, edges, climbs, winds, lift, near, inWind};
};
