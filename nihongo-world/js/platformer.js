/* Bộ điều khiển nhân vật đi cảnh, dùng chung cho các khu của Piggy Adventure: vật lý chạy nhảy, đứng bệ,
   nấm bật, và người chơi tự động (kiểm thử, quay video) chỉ bấm đúng các nút như người chơi.
   Khu nào dùng thì đưa vào: dữ liệu bản đồ, bảng mức điều khiển và hàm trả về các bề mặt tại một thời điểm. */
JP.platformer = (o) => {
  const {D, PLAY, surfaces} = o;
  const PW = 30, PH = 44, STEP = 1 / 60, FALL = o.fall || 560;
  const COYOTE = 0.11, BUFFER = 0.13, ACC = 1700, FRIC = 2100, BOUNCE = 780;

  function move(w, p, input, t, dt = STEP) {
    const cfg = PLAY[w.play], ev = [];
    const now = surfaces(w, t + dt);
    if (p.on) { const before = surfaces(w, t).find(s => s.n === p.on), after = now.find(s => s.n === p.on); if (before && after && after.kind === "mover") { p.x += after.x0 - before.x0; p.y += after.y - before.y; } }
    const want = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * cfg.speed;
    if (want) { p.vx += Math.sign(want - p.vx) * Math.min(Math.abs(want - p.vx), ACC * dt); p.face = want > 0 ? 1 : -1; }
    else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), (p.on ? FRIC : FRIC * 0.45) * dt);
    p.coyote = p.on ? COYOTE : Math.max(0, p.coyote - dt);
    p.buffer = input.jump ? BUFFER : Math.max(0, p.buffer - dt);
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -cfg.jump; p.on = ""; p.coyote = 0; p.buffer = 0; p.cut = false; ev.push({type: "jump"}); }
    if (input.held === false && p.vy < -180 && !p.cut && !p.bounced) { p.vy *= 0.55; p.cut = true; } /* thả sớm thì nhảy thấp */
    p.vy = Math.min(900, p.vy + cfg.g * dt);
    let x = Math.max(0, Math.min(D.width - PW, p.x + p.vx * dt));
    /* tường: không đi xuyên sườn bậc đất cao */
    for (const s of now) if (s.solid && p.y + PH > s.y + 8 && x + PW > s.x0 && x < s.x1 && (p.x + PW <= s.x0 + 1 || p.x >= s.x1 - 1)) { x = p.x + PW <= s.x0 + 1 ? s.x0 - PW : s.x1; p.vx = 0; }
    p.x = x;
    const foot = p.y + PH; p.y += p.vy * dt; const was = p.on; p.on = "";
    if (p.vy >= 0) {
      let best = null;
      for (const s of now) { const slack = s.kind === "mover" ? 10 : 0.5; if (p.x + PW > s.x0 + 3 && p.x < s.x1 - 3 && foot <= s.y + slack && p.y + PH >= s.y - 0.01 && (!best || s.y < best.y)) best = s; }
      if (best) { p.y = best.y - PH; const hard = p.vy > 300; p.vy = 0; p.on = best.n; p.bounced = false; if (!was) { p.land = hard ? 0.16 : 0.08; ev.push({type: "land", hard}); } }
    }
    if (p.on) { const m = (D.mushrooms || []).find(([mx, my]) => Math.abs(p.x + PW / 2 - mx) < 26 && Math.abs(p.y + PH - my) < 2); if (m) { p.vy = -BOUNCE; p.on = ""; p.coyote = 0; p.bounced = true; ev.push({type: "bounce"}); } }
    p.land = Math.max(0, p.land - dt); p.cheer = Math.max(0, p.cheer - dt);
    return ev;
  }

  /* ----- Chơi tự động ----- */
  const surfaceOf = (w, n) => surfaces(w, w.t).find(s => s.n === n);
  function path(w, from, to) {
    const have = new Set(surfaces(w, w.t).map(s => s.n)), seen = {[from]: null}, q = [from];
    while (q.length) { const a = q.shift(); for (const b of D.links[a] || []) if (!(b in seen) && have.has(b)) { seen[b] = a; q.push(b); } }
    if (!(to in seen)) return null; const out = []; for (let n = to; n !== from; n = seen[n]) out.unshift(n); return out;
  }
  /* Nếu bấm (hoặc không bấm) nhảy ngay bây giờ và giữ hướng, có đáp xuống bề mặt đích không */
  function lands(w, dir, jump, goal) {
    const p = Object.assign({}, w.p); let t = w.t;
    for (let i = 0; i < 110; i++) {
      const s = surfaces(w, t).find(q => q.n === goal), mid = (s.x0 + s.x1) / 2, c = p.x + PW / 2;
      const d = dir > 0 ? (c < mid + 8 ? 1 : 0) : (c > mid - 8 ? -1 : 0);
      move(w, p, {right: d > 0, left: d < 0, jump: jump && i === 0, held: true}, t, STEP); t += STEP;
      if (p.on === goal && !(!jump && i === 0)) return i + 1;
      if (i > 3 && p.on && p.on !== goal && p.on !== w.p.on) return 0;
      if (p.y > FALL) return 0;
    }
    return 0;
  }
  function pilot(w, goal) {
    const s = surfaceOf(w, goal), p = w.p, c = p.x + PW / 2, mid = (s.x0 + s.x1) / 2, dir = mid >= c ? 1 : -1;
    const input = {left: false, right: false, jump: false, held: true};
    if (!p.on) { if (Math.abs(mid - c) > 8 && !w.dropping) input[mid > c ? "right" : "left"] = true; return input; }
    w.dropping = false;
    const under = surfaceOf(w, p.on);
    /* đích nằm ngay bên dưới: bước hẳn ra khỏi mép phía còn đất, không nhảy */
    if (s.y > under.y + 10 && s.x0 < under.x1 - 3 && s.x1 > under.x0 + 3) { const left = s.x0 < under.x0 - 8 && (s.x1 <= under.x1 + 8 || c - under.x0 < under.x1 - c); input[left ? "left" : "right"] = true; w.dropping = true; return input; }
    if (lands(w, dir, true, goal)) { input.jump = true; input[dir > 0 ? "right" : "left"] = true; return input; }
    if (lands(w, dir, false, goal)) { input[dir > 0 ? "right" : "left"] = true; return input; }
    if (lands(w, -dir, true, goal)) { input.jump = true; input[dir > 0 ? "left" : "right"] = true; return input; }
    const here = under, edge = dir > 0 ? here.x1 - 16 : here.x0 + 16;
    const stand = here.kind === "mover" ? (here.x0 + here.x1) / 2 : Math.max(here.x0 + 16, Math.min(here.x1 - 16, edge - dir * (s.y < here.y - 20 ? 30 : 0)));
    /* chưa nhảy tới được: tiến dần về mép; đứng chờ bệ di chuyển, hoặc lùi lại lấy đà */
    if (w.back > 0) { w.back--; input[dir > 0 ? "left" : "right"] = true; if (!w.back) w.charge = 40; return input; }
    if (w.charge > 0) { w.charge--; if (dir > 0 ? c < here.x1 - 16 : c > here.x0 + 16) input[dir > 0 ? "right" : "left"] = true; else w.charge = 0; return input; }
    if (Math.abs(stand - c) > 10) input[stand > c ? "right" : "left"] = true;
    else if (here.kind !== "mover" && s.kind !== "mover" && (w.wait = (w.wait || 0) + 1) > 40) { w.wait = 0; w.back = 17; }
    return input;
  }
  /* Đi tới x trên bề mặt đích; trả về nút cần bấm ở khung này, hoặc null khi đã tới */
  function travel(w, target, x) {
    const p = w.p;
    if (p.on === target) { const c = p.x + PW / 2; if (Math.abs(c - x) < 12 && Math.abs(p.vx) < 60) return null; const slow = Math.abs(c - x) < 45 && Math.abs(p.vx) > 90; return {right: !slow && x > c + 6, left: !slow && x < c - 6, jump: false, held: true}; }
    if (p.on && (!w.hop || p.on !== w.from || w.to !== target)) { const r = path(w, p.on, target); if (r && r.length) w.hop = r[0]; else if (p.on === "bridge") w.hop = target; w.from = p.on; w.to = target; }
    if (o.rush && o.rush(w, target)) return {right: true, left: false, jump: false, held: true};
    /* đang bay mà đích là nền đất ngay phía dưới: lái về đúng chỗ cần tới, không lái về giữa nền */
    if (!p.on && w.hop === target) { const s = surfaceOf(w, target), c = p.x + PW / 2; if (s && s.solid && c > s.x0 && c < s.x1) return {right: x > c + 4, left: x < c - 4, jump: false, held: true}; }
    if (!w.hop) return {right: x > p.x, left: x < p.x, jump: false, held: true};
    return pilot(w, w.hop);
  }
  return {PW, PH, STEP, FALL, move, path, lands, travel};
};
