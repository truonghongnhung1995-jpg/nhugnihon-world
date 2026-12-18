/* Nhugnihon World – nhân vật: Mochi (heo chibi đưa thư, nón lá), Mio, Bà Hanae, Kenta, chân dung hội thoại. Vector canvas, không emoji. */
JP.worldChar = (() => {
  const ell = (c, x, y, rx, ry, fill, rot) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fill(); };
  const SC = 1.32;
  /* ---------- Mochi ---------- */
  function mochiHead(c, f, t, mood, k, A) {
    const blink = (t % 4) < 0.12 || mood === "sleepy";
    /* tai (dưới vành nón) */
    c.fillStyle = "#f1a2bb"; c.beginPath(); c.moveTo(-13, -39); c.quadraticCurveTo(-22, -34, -16, -24); c.quadraticCurveTo(-11, -30, -8, -34); c.fill();
    c.beginPath(); c.moveTo(15, -40); c.quadraticCurveTo(25, -35, 21, -25); c.quadraticCurveTo(15, -30, 11, -35); c.fill(); ell(c, 18, -33, 2.2, 4.2, "#e58aa8", 0.5);
    /* đầu */
    ell(c, 1.5, -30, 15.5, 13.5, "#f9bfd0"); ell(c, -3, -36, 7, 3.4, "rgba(255,255,255,.4)", -0.2); c.strokeStyle = "rgba(150,70,100,.3)"; c.lineWidth = 1; c.beginPath(); c.ellipse(1.5, -30, 15.5, 13.5, 0, 0, 7); c.stroke();
    ell(c, -3, -25.5, 3.8, 2.3, "rgba(255,110,140,.5)"); ell(c, 15, -25, 3, 2, "rgba(255,110,140,.35)");
    /* mõm */
    ell(c, 11.5, -27, 7, 5.2, "#f08fb0"); ell(c, 10, -28.4, 3, 1.3, "rgba(255,255,255,.35)"); ell(c, 9.2, -27, 1.1, 1.6, "#8a3a58"); ell(c, 13.6, -27, 1.1, 1.6, "#8a3a58");
    /* mắt */
    if (blink) { c.strokeStyle = "#3a2030"; c.lineWidth = 1.6; c.lineCap = "round"; c.beginPath(); c.moveTo(1.5, -31); c.lineTo(7, -31); c.moveTo(11, -32); c.lineTo(16.5, -32); c.stroke(); c.lineCap = "butt"; }
    else if (mood === "happy") { c.strokeStyle = "#3a2030"; c.lineWidth = 1.8; c.lineCap = "round"; c.beginPath(); c.arc(4.3, -30, 2.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(13.7, -31, 2.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineCap = "butt"; }
    else { ell(c, 4.3, -31.5, 2.7, 3.6, "#2b1b27"); ell(c, 13.8, -32.5, 2.7, 3.6, "#2b1b27"); ell(c, 5.2, -33, 1.1, 1.2, "#fff"); ell(c, 14.7, -34, 1.1, 1.2, "#fff"); ell(c, 3.6, -29.8, 0.6, 0.6, "rgba(255,255,255,.8)"); ell(c, 13.1, -30.8, 0.6, 0.6, "rgba(255,255,255,.8)"); }
    /* miệng */
    c.strokeStyle = "#8a3a58"; c.lineWidth = 1.3; c.beginPath(); if (mood === "wow" || (A && (A.t === "drink" || A.t === "eat") && k > 0.15 && k < 0.85)) { c.fillStyle = "#8a3a58"; c.ellipse(11.5, -22.3, 2, 2.4, 0, 0, 7); c.fill(); } else { c.arc(11.5, -23.5, mood === "happy" ? 3.4 : 2.4, 0.15, Math.PI - 0.15); c.stroke(); }
    /* nón lá */
    c.fillStyle = "#ecd391"; c.beginPath(); c.moveTo(-22, -39); c.lineTo(1.5, -65); c.lineTo(25, -39); c.quadraticCurveTo(1.5, -33, -22, -39); c.fill();
    c.save(); c.clip(); c.fillStyle = "#d6b66f"; c.beginPath(); c.moveTo(1.5, -66); c.lineTo(26, -38); c.lineTo(8, -34); c.closePath(); c.fill();
    c.strokeStyle = "rgba(140,100,40,.38)"; c.lineWidth = 0.8; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(1.5, -65); c.lineTo(1.5 + i * 4.6, -37); c.stroke(); } for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(1.5, -65 + i * 7.4, 3.4 * i + 2, 1.6 * i, 0, 0, Math.PI); c.stroke(); }
    c.fillStyle = "rgba(217,65,46,.9)"; c.beginPath(); c.moveTo(-17.5, -42.5); c.quadraticCurveTo(1.5, -37.6, 20.5, -42.5); c.lineTo(21.8, -40.8); c.quadraticCurveTo(1.5, -35, -19, -40.8); c.fill(); c.restore();
    c.strokeStyle = "rgba(120,80,30,.5)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-22, -39); c.lineTo(1.5, -65); c.lineTo(25, -39); c.quadraticCurveTo(1.5, -33, -22, -39); c.stroke(); ell(c, 1.5, -65.5, 2.2, 2.2, "#c9a64f");
    c.strokeStyle = "#d9412e"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -37); c.quadraticCurveTo(-8, -20, 1.5, -19); c.quadraticCurveTo(14, -19, 20, -37); c.stroke(); ell(c, 1.5, -18.5, 2, 1.8, "#d9412e");
  }
  function mochi(e, A, held) {
    const c = e.c, st = e.st, f = st.face, t = st.time, [sx, sy] = e.proj(st.x, st.y);
    const bob = st.moving ? Math.abs(Math.sin(st.walk)) * 3 : Math.sin(t * 2) * 0.8, leg = st.moving ? Math.sin(st.walk) * 3 : 0;
    const k = A ? Math.min(1, A.time / A.dur) : 0, arm = A ? Math.sin(Math.min(1, k * 1.2) * Math.PI) : 0, mood = A ? (A.t === "drink" || A.t === "eat" ? "happy" : A.t === "go" ? "wow" : A.t === "look" ? "" : "happy") : (st.moving ? "" : (t % 9 < 0.5 ? "happy" : ""));
    c.save(); c.translate(sx, sy); c.scale(SC, SC);
    c.fillStyle = "rgba(40,20,60,.22)"; c.beginPath(); c.ellipse(0, 2, 17, 5.5, 0, 0, 7); c.fill();
    c.translate(0, -bob); const spin = A && A.t === "go" ? Math.sin(k * Math.PI) * 0.35 : 0; c.scale(f * (1 - spin * 0.6), 1);
    /* đuôi xoắn */
    c.strokeStyle = "#e58aa8"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(-11, -12); c.bezierCurveTo(-18, -14, -17, -20, -13, -18); c.bezierCurveTo(-11, -17, -12, -14, -14, -15); c.stroke(); c.lineCap = "butt";
    /* chân */
    ell(c, -3.5, -2.5 + leg * 0.3, 3.4, 4.2, "#f1a2bb"); ell(c, 4.5, -2.5 - leg * 0.3, 3.4, 4.2, "#f1a2bb"); c.fillStyle = "#7a3a52"; c.fillRect(-6.6, 0.4 + leg * 0.3, 6.2, 1.8); c.fillRect(1.4, 0.4 - leg * 0.3, 6.2, 1.8);
    /* túi thư */
    c.fillStyle = "#e9e0cf"; c.beginPath(); c.moveTo(-19, -22); c.lineTo(-13, -27); c.lineTo(-8, -22); c.closePath(); c.fill(); c.strokeStyle = "rgba(120,90,70,.4)"; c.lineWidth = 0.7; c.stroke();
    e.rr(c, -21, -22, 14, 13, 3.2); c.fillStyle = "#b9733a"; c.fill(); e.rr(c, -21, -22, 14, 5.6, 3); c.fillStyle = "#d9954f"; c.fill(); ell(c, -14, -16.5, 1.6, 1.6, "#ffd44d"); c.strokeStyle = "rgba(90,50,20,.45)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-20, -11); c.lineTo(-8, -11); c.stroke();
    /* thân: áo đưa thư đỏ */
    ell(c, 0, -13.5, 11.8, 11.2, "#e0553f"); ell(c, 4, -12, 8, 9.2, "rgba(120,20,30,.2)"); ell(c, -4, -19, 5, 3, "rgba(255,255,255,.14)");
    c.fillStyle = "#fff6e0"; c.beginPath(); c.moveTo(0, -23); c.lineTo(7, -22); c.lineTo(4.5, -17.5); c.closePath(); c.fill();
    c.strokeStyle = "#fff6e0"; c.lineWidth = 1.2; [[2.8, -14.5, 7.4, -14.5], [2.8, -12.4, 7.4, -12.4], [5, -14.5, 5, -9]].forEach(([a, b, d, g]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, g); c.stroke(); });
    ell(c, 8, -8, 1.4, 1.4, "#ffd44d"); ell(c, 8.6, -4.6, 1.2, 1.2, "#ffd44d");
    c.strokeStyle = "#7a4a24"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-3, -24); c.lineTo(-14, -12); c.stroke();
    mochiHead(c, f, t, mood, k, A);
    /* tay + vật cầm */
    const raise = A ? arm : 0, ax = 9, ay = -12 - raise * 18;
    if (raise > 0.05) { c.strokeStyle = "#e0553f"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(6, -17); c.lineTo(ax, ay + 2); c.stroke(); c.lineCap = "butt"; }
    ell(c, ax, ay, 3.7, 4.1, "#f1a2bb"); ell(c, ax, ay + 2, 3.2, 1.4, "#7a3a52");
    if (held) { c.save(); c.translate(ax + 6, ay + 2); JP.worldFx.prop(c, held, 0, 0, t, 1.0); c.restore(); }
    if (raise > 0.3) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; ell(c, ax + 6 + Math.cos(a) * 7, ay - 6 + Math.sin(a) * 6, 1.8, 1.8, "rgba(255,226,120,.9)"); } c.restore(); }
    c.restore();
  }
  /* ---------- đầu NPC / chân dung (đơn vị: bán kính mặt = 1) ---------- */
  function face(c, id, L, t, mood, ph) {
    const blink = (t + ph) % 5 < 0.12 || mood === "sleepy", eyes = (x, y, rx, ry, hl) => { if (blink) { c.strokeStyle = "#3a2430"; c.lineWidth = 0.1; c.lineCap = "round"; [x, -x].forEach(ex => { c.beginPath(); c.moveTo(ex - rx, y); c.lineTo(ex + rx, y); c.stroke(); }); c.lineCap = "butt"; } else { [x, -x].forEach(ex => { ell(c, ex, y, rx, ry, "#2b1b27"); if (hl) { ell(c, ex + rx * 0.35, y - ry * 0.35, rx * 0.38, rx * 0.38, "#fff"); ell(c, ex - rx * 0.3, y + ry * 0.3, rx * 0.2, rx * 0.2, "rgba(255,255,255,.8)"); } }); } };
    if (id === "mio") {
      [-1, 1].forEach(s => { c.save(); c.translate(s * 1.02, -0.32); c.rotate(s * 0.35); ell(c, 0, 0.3, 0.3, 0.62, L.hair); c.restore(); ell(c, s * 0.8, -0.78, 0.2, 0.13, "#d9344a"); });
      ell(c, 0, 0, 1, 1, L.skin); c.fillStyle = L.hair; c.beginPath(); c.arc(0, -0.08, 1.07, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(0.95, -0.35); c.quadraticCurveTo(0.6, -0.55, 0.3, -0.36); c.quadraticCurveTo(0, -0.58, -0.3, -0.36); c.quadraticCurveTo(-0.6, -0.55, -0.95, -0.35); c.closePath(); c.fill();
      ell(c, -0.45, -0.72, 0.26, 0.09, "rgba(255,255,255,.2)", -0.4); eyes(0.38, 0.06, 0.17, 0.25, true); ell(c, -0.62, 0.3, 0.2, 0.12, "rgba(255,110,130,.5)"); ell(c, 0.62, 0.3, 0.2, 0.12, "rgba(255,110,130,.5)");
      c.strokeStyle = "#8a3a50"; c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0.38, mood === "happy" ? 0.2 : 0.14, 0.1, Math.PI - 0.1); c.stroke();
    } else if (id === "hanae") {
      ell(c, 0, -1.12, 0.4, 0.34, "#eeeef4"); ell(c, 0.3, -1.27, 0.15, 0.15, "#ff9db8"); ell(c, 0.3, -1.27, 0.06, 0.06, "#ffe27a");
      ell(c, 0, 0.04, 0.96, 1.04, L.skin); c.fillStyle = "#eeeef4"; c.beginPath(); c.arc(0, -0.1, 1.04, Math.PI * 1.0, Math.PI * 2.0); c.quadraticCurveTo(0.7, -0.5, 0.45, -0.45); c.quadraticCurveTo(0, -0.7, -0.45, -0.45); c.quadraticCurveTo(-0.7, -0.5, -1.04, -0.1); c.fill(); c.fillStyle = "#d9dae6"; c.fillRect(-1.04, -0.12, 0.14, 0.7); c.fillRect(0.9, -0.12, 0.14, 0.7);
      c.strokeStyle = "#5a4a5e"; c.lineWidth = 0.065; [-0.42, 0.42].forEach(x => { c.beginPath(); c.arc(x, 0.02, 0.3, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(-0.12, 0.0); c.lineTo(0.12, 0.0); c.stroke();
      c.strokeStyle = "#3a2430"; c.lineWidth = 0.09; c.lineCap = "round"; [-0.42, 0.42].forEach(x => { c.beginPath(); if (blink) { c.moveTo(x - 0.13, 0.04); c.lineTo(x + 0.13, 0.04); } else c.arc(x, 0.1, 0.14, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }); c.lineCap = "butt";
      c.strokeStyle = "#cfd0dc"; c.lineWidth = 0.07; [-0.42, 0.42].forEach(x => { c.beginPath(); c.moveTo(x - 0.17, -0.3); c.lineTo(x + 0.16, -0.32); c.stroke(); }); ell(c, -0.68, 0.34, 0.2, 0.12, "rgba(255,120,130,.5)"); ell(c, 0.68, 0.34, 0.2, 0.12, "rgba(255,120,130,.5)");
      c.strokeStyle = "#8a4a5a"; c.lineWidth = 0.075; c.beginPath(); c.arc(0, 0.38, 0.24, 0.1, Math.PI - 0.1); c.stroke(); c.strokeStyle = "rgba(150,100,90,.4)"; c.lineWidth = 0.04; c.beginPath(); c.arc(-0.75, 0.28, 0.12, -1, 1); c.arc(0.75, 0.28, 0.12, Math.PI - 1, Math.PI + 1); c.stroke();
    } else if (id === "kenta") {
      ell(c, 0, 0.02, 0.97, 1.02, L.skin); ell(c, -1.0, 0.1, 0.13, 0.22, L.skin); ell(c, 1.0, 0.1, 0.13, 0.22, L.skin);
      c.fillStyle = L.hair; c.fillRect(-1.0, -0.4, 0.2, 0.6); c.fillRect(0.8, -0.4, 0.2, 0.6);
      c.fillStyle = L.cap; c.beginPath(); c.arc(0, -0.15, 1.1, Math.PI * 1.0, Math.PI * 2.0); c.lineTo(1.1, -0.25); c.lineTo(-1.1, -0.25); c.closePath(); c.fill(); ell(c, 0.05, -0.25, 1.2, 0.22, "#b83a26"); ell(c, 0.05, -0.72, 0.2, 0.2, "#fff6e0"); c.fillStyle = "#e0553f"; c.fillRect(-0.04, -0.82, 0.18, 0.2);
      ell(c, -0.3, -0.84, 0.35, 0.1, "rgba(255,255,255,.22)", -0.3); eyes(0.36, 0.1, 0.14, 0.2, true); c.strokeStyle = "#2f4a3a"; c.lineWidth = 0.08; c.beginPath(); c.moveTo(-0.56, -0.12); c.lineTo(-0.2, -0.16); c.moveTo(0.56, -0.12); c.lineTo(0.2, -0.16); c.stroke();
      ell(c, -0.62, 0.36, 0.17, 0.1, "rgba(255,120,120,.45)"); ell(c, 0.62, 0.36, 0.17, 0.1, "rgba(255,120,120,.45)"); c.fillStyle = "#7a2f3a"; c.beginPath(); c.arc(0, 0.38, 0.3, 0.05, Math.PI - 0.05); c.closePath(); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0.38, 0.28, 0.12, Math.PI - 0.12); c.lineTo(0.0, 0.4); c.closePath(); c.fill();
    }
  }
  const DIM = {mio: {s: 0.9, hy: 25, hr: 10.5}, hanae: {s: 0.95, hy: 27, hr: 9.6}, kenta: {s: 1.08, hy: 34, hr: 9.6}};
  function npc(e, o, L, mv, act, mk) {
    const id = o.npc, d = DIM[id] || {s: 1, hy: 29, hr: 9.6}, c = e.c, t = e.st.time, [sx, sy] = e.P(o.x + .5, o.y + .5, 0), b = mv ? Math.abs(Math.sin(t * 9 + o.x)) * 2.2 : Math.sin(t * 2 + o.x) * 1, lg = mv ? Math.sin(t * 9) * 2 : 0, sleepy = act === "sleepy";
    c.save(); c.translate(sx, sy); c.scale(SC * d.s, SC * d.s); c.fillStyle = "rgba(40,20,60,.22)"; c.beginPath(); c.ellipse(0, 2, 12, 4.6, 0, 0, 7); c.fill(); c.translate(0, -b);
    const hy = d.hy, hr = d.hr;
    if (id === "mio") {
      c.fillStyle = "#d9344a"; c.fillRect(-12, -hy + 8, 6, 15); c.fillRect(6, -hy + 8, 6, 15);   /* cặp sách randoseru */
      ell(c, -3.5, -3 + lg * 0.3, 3, 4, "#ffe0c8"); ell(c, 3.5, -3 - lg * 0.3, 3, 4, "#ffe0c8"); c.fillStyle = "#d9344a"; c.fillRect(-6.5, -5 + lg * 0.3, 6, 6); c.fillRect(0.5, -5 - lg * 0.3, 6, 6);
      c.fillStyle = L.cloth; c.beginPath(); c.moveTo(-10.5, -4); c.lineTo(-7, -hy + 10); c.quadraticCurveTo(0, -hy + 6, 7, -hy + 10); c.lineTo(10.5, -4); c.closePath(); c.fill(); c.fillStyle = "rgba(160,100,0,.16)"; c.fillRect(2, -hy + 10, 8, hy - 14); ell(c, 0, -hy + 9, 5.6, 2.6, "#fff0b0"); [-8, -12, -16].forEach(y => ell(c, 0, y, 1.1, 1.1, "#d9344a")); ell(c, -9, -hy + 14, 2.6, 3, "#ffe0c8"); ell(c, 9, -hy + 14, 2.6, 3, "#ffe0c8");
    } else if (id === "hanae") {
      c.fillStyle = "#6a4a30"; c.fillRect(11, -17, 1.6, 17); c.beginPath(); c.arc(11.8, -18, 2.2, Math.PI, 0); c.fill();
      ell(c, -3.5, -2, 3.2, 3, "#fff6e8"); ell(c, 3.5, -2, 3.2, 3, "#fff6e8"); c.fillStyle = "#6a4a30"; c.fillRect(-6, 0, 5, 2); c.fillRect(1, 0, 5, 2);
      c.fillStyle = L.cloth; c.beginPath(); c.moveTo(-10.5, -2); c.lineTo(-8, -hy + 9); c.quadraticCurveTo(0, -hy + 5, 8, -hy + 9); c.lineTo(10.5, -2); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 5; i++) ell(c, -6 + i * 3 + (i % 2) * 2, -6 - i * 2.4, 1.2, 1.2, "#fff");
      c.fillStyle = L.obi; c.fillRect(-9.4, -hy * 0.5, 18.8, 6); c.fillStyle = "#c9708f"; c.fillRect(-9.4, -hy * 0.5 + 2.4, 18.8, 1); c.fillStyle = "#fff6e8"; c.beginPath(); c.moveTo(0, -hy + 8); c.lineTo(5, -hy + 14); c.lineTo(0, -hy * 0.55); c.lineTo(-5, -hy + 14); c.closePath(); c.fill();
      c.fillStyle = L.cloth; c.beginPath(); c.moveTo(-8, -hy + 11); c.lineTo(-15, -hy * 0.45); c.lineTo(-9, -hy * 0.4); c.lineTo(-6, -hy + 15); c.fill(); c.beginPath(); c.moveTo(8, -hy + 11); c.lineTo(13, -hy * 0.45); c.lineTo(8, -hy * 0.4); c.lineTo(6, -hy + 15); c.fill(); ell(c, 11.8, -hy * 0.42, 2.4, 2.4, L.skin);
    } else {
      c.fillStyle = "#3a3f55"; c.fillRect(-5.5, -12, 5, 12 + lg * 0.3); c.fillRect(0.5, -12, 5, 12 - lg * 0.3); c.fillStyle = "#fff"; c.fillRect(-6, -2, 5.6, 2.4); c.fillRect(0.4, -2, 5.6, 2.4);
      c.fillStyle = L.cloth; c.beginPath(); c.moveTo(-9.5, -11); c.lineTo(-8, -hy + 9); c.quadraticCurveTo(0, -hy + 5, 8, -hy + 9); c.lineTo(9.5, -11); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 4; i++) c.fillRect(-9, -hy + 12 + i * 5.4, 18, 2.2);
      c.fillStyle = L.apron; c.fillRect(-6.5, -hy + 12, 13, hy - 20); c.fillStyle = "#e0553f"; c.fillRect(-4, -hy + 15, 8, 4); c.fillStyle = "#fff"; c.fillRect(-2.4, -hy + 16, 4.8, 1.2);
      ell(c, -11, -hy + 14, 2.8, 3.2, L.skin); ell(c, 11, -hy + 14, 2.8, 3.2, L.skin); c.fillStyle = L.cloth; c.fillRect(-12.5, -hy + 9, 5, 5); c.fillRect(7.5, -hy + 9, 5, 5);
    }
    c.save(); c.translate(0, -hy); c.scale(hr, hr); face(c, id, L, t, sleepy ? "sleepy" : mv ? "happy" : "", o.x); c.restore();
    if (sleepy) { c.fillStyle = "#6a5aa0"; c.font = "bold 11px sans-serif"; c.textAlign = "center"; c.fillText("z", 12, -hy - 14 - Math.sin(t * 2) * 2); c.fillText("Z", 18, -hy - 22 - Math.sin(t * 2 + 1) * 2); }
    if (mk) { const yy = -hy - hr - 16 + Math.sin(t * 5) * 3; c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(0, yy, 8.5, 0, 7); c.fill(); c.strokeStyle = "#c99a22"; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "#5a3a40"; c.font = "bold 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", 0, yy + 1); }
    c.restore();
  }
  /* ---------- chân dung hội thoại: vẽ lên canvas nhỏ ---------- */
  const LOOK = {mochi: {}, mio: {hair: "#3a2a3e", cloth: "#f6c453", skin: "#ffe0c8"}, hanae: {hair: "#eeeef4", cloth: "#9d7fd0", skin: "#f7d6bc"}, kenta: {hair: "#2f4a3a", cloth: "#6fcf97", skin: "#ffd9b8", cap: "#e8553c"}};
  function portrait(cv, id, mood) {
    const c = cv.getContext("2d"), w = cv.width, h = cv.height, t = performance.now() / 1000; c.clearRect(0, 0, w, h);
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, id === "kenta" ? "#d8f3e4" : id === "hanae" ? "#e6dcf5" : id === "mio" ? "#fff0c8" : "#ffe1ea"); bg.addColorStop(1, "#fff"); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * (id === "mochi" ? 0.66 : 0.6)); const s = w / 100;
    if (id === "mochi") { c.scale(s * 1.45, s * 1.45); c.translate(-1.5, 28); c.fillStyle = "#e0553f"; c.beginPath(); c.ellipse(0, 0, 21, 11, 0, Math.PI, 0); c.fill(); c.fillStyle = "#fff6e0"; c.beginPath(); c.moveTo(-6, -1); c.lineTo(8, -1); c.lineTo(1, -11); c.closePath(); c.fill(); mochiHead(c, 1, t, mood || "happy", 0, null); }
    else { const L = LOOK[id] || LOOK.mio; c.scale(s * 19, s * 19); c.fillStyle = L.cloth; c.beginPath(); c.ellipse(0, 1.5, 1.35, 0.75, 0, Math.PI, 0); c.fill(); c.fillRect(-1.35, 1.5, 2.7, 0.6); if (id === "hanae") { c.fillStyle = "#fff6e8"; c.beginPath(); c.moveTo(-0.5, 0.95); c.lineTo(0.5, 0.95); c.lineTo(0, 1.9); c.fill(); } if (id === "kenta") { c.fillStyle = "#f4fbf6"; c.fillRect(-0.7, 1.0, 1.4, 1.2); } face(c, id, L, t, mood || "happy", 0); }
    c.restore();
  }
  return {mochi, npc, portrait, face, mochiHead, SC};
})();
