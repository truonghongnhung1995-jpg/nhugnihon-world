/* Nhugnihon World – hiệu ứng: âm thanh (WebAudio tự tổng hợp, không tải file), hạt, vật phẩm vẽ bằng vector, ba ngôn linh (kotodama).
   Không dùng emoji trong canvas để hình giống nhau trên mọi máy. Tùy chọn âm thanh/hiệu ứng lưu ở setting "worldOpts". */
JP.worldFx = (() => {
  const S = JP.S;
  const opt = Object.assign({sfx: true, fx: true, vol: 0.6}, (S && S.settings && S.settings.worldOpts) || {});
  const saveOpt = () => { try { S.setSetting("worldOpts", {sfx: opt.sfx, fx: opt.fx, vol: opt.vol}); } catch (e) {} };
  /* ---------- Âm thanh ---------- */
  let ac = null;
  const A = () => { if (!opt.sfx) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === "suspended") ac.resume().catch(() => {}); return ac; };
  const tone = (a, f, t0, d, type, g, f2) => {
    const o = a.createOscillator(), v = a.createGain(), t = a.currentTime + t0;
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    const peak = (g || 0.25) * opt.vol; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v); v.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  };
  const noise = (a, t0, d, g, hp) => {
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), v = a.createGain(), f = a.createBiquadFilter(); s.buffer = b; f.type = "highpass"; f.frequency.value = hp || 1500; v.gain.value = (g || 0.2) * opt.vol;
    s.connect(f); f.connect(v); v.connect(a.destination); s.start(a.currentTime + t0);
  };
  const SFX = {
    ok: a => [523, 659, 784].forEach((f, i) => tone(a, f, i * 0.09, 0.28, "triangle", 0.22)),
    no: a => { tone(a, 220, 0, 0.18, "sine", 0.2, 180); tone(a, 196, 0.12, 0.22, "sine", 0.18, 150); },
    soft: a => tone(a, 440, 0, 0.12, "sine", 0.12),
    open: a => { tone(a, 300, 0, 0.35, "sawtooth", 0.08, 700); noise(a, 0, 0.25, 0.08, 2500); tone(a, 880, 0.3, 0.2, "sine", 0.12); },
    lamp: a => { noise(a, 0, 0.04, 0.3, 4000); tone(a, 520, 0.05, 0.4, "triangle", 0.15, 1040); },
    page: a => { noise(a, 0, 0.12, 0.2, 3000); noise(a, 0.22, 0.12, 0.2, 3500); },
    coin: a => { tone(a, 988, 0, 0.1, "square", 0.1); tone(a, 1319, 0.08, 0.35, "square", 0.1); },
    drink: a => [0, 0.12, 0.24].forEach(t => tone(a, 400 + Math.random() * 200, t, 0.1, "sine", 0.15, 800)),
    eat: a => [0, 0.14, 0.28].forEach(t => noise(a, t, 0.07, 0.3, 1200)),
    go: a => { noise(a, 0, 0.4, 0.12, 800); tone(a, 330, 0, 0.4, "sine", 0.1, 660); },
    leaf: a => [784, 988, 1175, 1568].forEach((f, i) => tone(a, f, i * 0.07, 0.3, "sine", 0.14)),
    talk: a => tone(a, 600 + Math.random() * 120, 0, 0.07, "triangle", 0.1),
    step: a => noise(a, 0, 0.04, 0.05, 2500)
  };
  const play = n => { const a = A(); if (a && SFX[n]) try { SFX[n](a); } catch (e) {} };
  /* ---------- Hạt ---------- */
  const parts = [];
  const emit = (kind, x, y, n, o) => { if (!opt.fx) n = Math.min(n, 2); for (let i = 0; i < n; i++) { if (parts.length > 160) parts.shift(); const r = Math.random; parts.push(Object.assign({kind, x: x + (r() - 0.5) * 10, y, vx: (r() - 0.5) * 40, vy: -20 - r() * 40, g: 60, life: 0, max: 0.9 + r() * 0.6, size: 3 + r() * 3, rot: r() * 6, col: "#ffd44d"}, o || {})); } };
  function stepParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 3; if (p.life >= p.max) parts.splice(i, 1); } }
  function drawParts(c) {
    parts.forEach(p => {
      const k = 1 - p.life / p.max; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.max(0, Math.min(1, k * 1.4));
      if (p.kind === "petal") { c.fillStyle = p.col; c.beginPath(); c.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, 7); c.fill(); }
      else if (p.kind === "star") { c.fillStyle = p.col; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.size * 0.45 : p.size; c.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } c.closePath(); c.fill(); }
      else if (p.kind === "heart") { c.fillStyle = "#ff7a9c"; c.beginPath(); const s = p.size * 0.55; c.moveTo(0, s); c.bezierCurveTo(-s * 2, -s * .2, -s, -s * 1.8, 0, -s * .7); c.bezierCurveTo(s, -s * 1.8, s * 2, -s * .2, 0, s); c.fill(); }
      else if (p.kind === "steam") { c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(0, 0, p.size * (1.2 - k * .4), 0, 7); c.fill(); }
      else if (p.kind === "note") { c.fillStyle = p.col; c.font = "bold " + Math.round(p.size * 4) + "px sans-serif"; c.textAlign = "center"; c.fillText(p.txt || "♪", 0, 0); }
      else { c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, p.size * 0.6, 0, 7); c.fill(); }
      c.restore();
    });
  }
  /* ---------- Vật phẩm vẽ bằng vector (gốc ở giữa-đáy vật) ---------- */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function prop(c, type, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    if (type === "ocha") { c.fillStyle = "#e8f3ea"; rr(c, -8, -12, 16, 12, 3); c.fill(); c.strokeStyle = "#7aa585"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = "#8fc27a"; c.fillRect(-6.5, -11, 13, 3); c.strokeStyle = "#7aa585"; c.beginPath(); c.arc(9, -6, 3.5, -1.5, 1.5); c.stroke(); }
    else if (type === "mizu") { c.fillStyle = "rgba(190,230,255,.9)"; rr(c, -5, -16, 10, 16, 3); c.fill(); c.strokeStyle = "#5aa0d0"; c.lineWidth = 1.4; c.stroke(); c.fillStyle = "#7ac0ee"; c.fillRect(-4, -9, 8, 8); c.fillStyle = "#fff"; c.fillRect(-3, -14, 2, 8); }
    else if (type === "pan") { c.fillStyle = "#e3a85c"; c.beginPath(); c.ellipse(0, -7, 12, 7, 0, 0, 7); c.fill(); c.strokeStyle = "#b5782f"; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = "#c98f43"; c.beginPath(); [-5, 0, 5].forEach(d => { c.moveTo(d - 1, -11); c.lineTo(d + 1, -4); }); c.stroke(); }
    else if (type === "gohan") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, -17); c.lineTo(10, -2); c.quadraticCurveTo(0, 2, -10, -2); c.closePath(); c.fill(); c.strokeStyle = "#d8d2c4"; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "#2c3a33"; c.fillRect(-5, -8, 10, 7); }
    else if (type === "hon") { c.fillStyle = "#c24f5f"; rr(c, -10, -14, 20, 14, 2); c.fill(); c.fillStyle = "#fbf3df"; c.fillRect(-8, -13, 17, 11); c.fillStyle = "#c24f5f"; c.fillRect(-1, -14, 2, 14); c.fillStyle = "#8a3340"; c.fillRect(-7, -9, 5, 1.4); c.fillRect(-7, -6, 5, 1.4); c.fillRect(3, -9, 5, 1.4); c.fillRect(3, -6, 5, 1.4); }
    else if (type === "tegami") { c.fillStyle = "#fffaf0"; rr(c, -11, -14, 22, 14, 2); c.fill(); c.strokeStyle = "#cdb98f"; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(-11, -14); c.lineTo(0, -6); c.lineTo(11, -14); c.stroke(); c.fillStyle = "#f4a3ba"; c.beginPath(); c.ellipse(0, -5, 3.2, 2, .6, 0, 7); c.fill(); }
    else if (type === "bag") { c.fillStyle = "#c9803c"; rr(c, -9, -14, 18, 14, 3); c.fill(); c.fillStyle = "#e0a05a"; c.fillRect(-9, -14, 18, 5); c.fillStyle = "#ffd44d"; c.fillRect(-1.5, -11, 3, 4); }
    else if (type === "coin") { c.fillStyle = "#ffd44d"; c.beginPath(); c.arc(0, -6, 6, 0, 7); c.fill(); c.strokeStyle = "#c9a02c"; c.lineWidth = 1.4; c.stroke(); c.fillStyle = "#c9a02c"; c.fillRect(-1, -9, 2, 6); }
    c.restore();
  }
  /* ---------- Ba ngôn linh ---------- */
  const KOTO = {
    arigatou: {ja: "ありがとう", vi: "cảm ơn", name: "Hazu", desc: "Linh hồn chiếc lá của lời cảm ơn. Ấm áp, hay đỏ mặt khi được khen.", src: "Nhận khi hoàn thành Tập 1 (đưa trà và thư cho Bà Hanae)."},
    ohayou: {ja: "おはよう", vi: "chào buổi sáng", name: "Asahi", desc: "Linh hồn của bình minh, mang vành mặt trời trên đầu. Dậy sớm nhất phố.", src: "Xuất hiện khi Cây Ngôn có từ 5 chiếc lá (5 từ bạn đã trả lời đúng trong app)."},
    konnichiwa: {ja: "こんにちは", vi: "xin chào", name: "Kumo", desc: "Linh hồn đám mây buổi trưa. Hiền, hay lơ lửng bên cạnh người quen.", src: "Xuất hiện khi Cây Ngôn có 1 đóa hoa (một từ bạn nhớ chắc) hoặc từ 15 chiếc lá."}
  };
  const KOTO_IDS = Object.keys(KOTO);
  function koto(c, id, x, y, t, s, mood) {
    s = s || 1; const bob = Math.sin(t * 2.4 + id.length) * 3 * s, hop = mood === "happy" ? -Math.abs(Math.sin(t * 9)) * 9 * s : 0;
    c.save(); c.translate(x, y + bob + hop); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(0, 20 - bob / s - hop / s, 11, 3.6, 0, 0, 7); c.fill();
    const face = (ex, ey, cheek) => { c.fillStyle = "#3a2430"; c.beginPath(); c.arc(-4 + ex, ey, 1.6, 0, 7); c.arc(4 + ex, ey, 1.6, 0, 7); c.fill(); c.fillStyle = cheek; c.beginPath(); c.ellipse(-8 + ex, ey + 4, 2.4, 1.6, 0, 0, 7); c.ellipse(8 + ex, ey + 4, 2.4, 1.6, 0, 0, 7); c.fill(); c.strokeStyle = "#3a2430"; c.lineWidth = 1.1; c.beginPath(); c.arc(ex, ey + 3, mood === "happy" ? 3 : 2, 0.15, Math.PI - 0.15); c.stroke(); };
    if (id === "arigatou") {
      c.fillStyle = "#e8b83a"; c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(16, -20, 18, 8, 0, 20); c.bezierCurveTo(-18, 8, -16, -20, 0, -30); c.fill();
      c.fillStyle = "#f7d55e"; c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(12, -17, 13, 4, 0, 15); c.bezierCurveTo(-13, 4, -12, -17, 0, -26); c.fill();
      c.strokeStyle = "#c99a22"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 16); c.stroke(); face(0, -6, "rgba(255,130,130,.6)");
      c.fillStyle = "#6fbf6a"; c.beginPath(); c.ellipse(5, -32, 7, 3, -.5, 0, 7); c.fill();
    } else if (id === "ohayou") {
      c.save(); c.translate(0, -4); c.strokeStyle = "#ffb04a"; c.lineWidth = 2.2; c.lineCap = "round"; for (let i = 0; i < 7; i++) { const a = -Math.PI + (i + .5) * Math.PI / 7 + Math.sin(t * 2 + i) * .05; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); c.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); c.stroke(); } c.restore();
      c.fillStyle = "#ff9f6e"; c.beginPath(); c.ellipse(0, -2, 19, 21, 0, 0, 7); c.fill(); c.fillStyle = "#ffc49a"; c.beginPath(); c.ellipse(0, 2, 15, 15, 0, 0, 7); c.fill();
      c.fillStyle = "#ffe27a"; c.beginPath(); c.arc(0, -16, 9, Math.PI, 0); c.fill(); face(0, -2, "rgba(255,110,110,.55)");
    } else {
      c.fillStyle = "#bfe0f7"; c.beginPath(); c.arc(-9, 2, 11, 0, 7); c.arc(9, 2, 11, 0, 7); c.arc(0, -8, 14, 0, 7); c.arc(0, 8, 12, 0, 7); c.fill();
      c.fillStyle = "#e9f6ff"; c.beginPath(); c.arc(-7, 0, 8, 0, 7); c.arc(7, 0, 8, 0, 7); c.arc(0, -8, 10, 0, 7); c.arc(0, 6, 9, 0, 7); c.fill(); face(0, -1, "rgba(255,150,170,.6)");
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(-9, -9, 2.5, 0, 7); c.fill();
    }
    c.restore();
  }
  return {opt, saveOpt, play, emit, stepParts, drawParts, parts, prop, koto, KOTO, KOTO_IDS, rr, clear: () => { parts.length = 0; }};
})();
