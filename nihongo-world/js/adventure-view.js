/* Piggy Adventure: phần vẽ và điều khiển. Dừng vòng lặp và giải phóng khi rời trang; tạm dừng khi app chạy nền. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, A = JP.adventure, D = JP.data.adventure;
  const {H, GROUND, VIEW, PW, PH} = A;
  let run = null; /* {world, raf, off} */

  /* ----- Hình chú heo: vẽ một lần từ SVG linh vật rồi dùng như ảnh ----- */
  const pigCache = {};
  function pigImage(pose) {
    if (!pigCache[pose]) { const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(JP.mascot.svg(pose, {size: 160, still: true}).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')); pigCache[pose] = img; }
    return pigCache[pose];
  }

  /* ----- Vẽ ----- */
  function painter(ctx, calm) {
    const grad = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    const circle = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); };
    const soft = on => { ctx.shadowColor = on ? "rgba(80,55,130,.25)" : "transparent"; ctx.shadowBlur = on ? 6 : 0; ctx.shadowOffsetY = on ? 4 : 0; };
    const ball = (x, y, r, a, b) => { soft(true); circle(x, y, r, grad(y - r, y + r, a, b)); soft(false); ctx.globalAlpha = .5; ctx.beginPath(); ctx.ellipse(x - r * .3, y - r * .45, r * .35, r * .2, 0, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.globalAlpha = 1; };
    const ja = (t, x, y, size, color = "#302a43", align = "center") => { ctx.font = `600 ${size}px "Noto Sans JP","Yu Gothic UI","Yu Gothic",sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(t, x, y); };
    const hills = (cam, k, base, amp, a, b) => { ctx.fillStyle = grad(base - amp, H, a, b); ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= VIEW; x += 12) ctx.lineTo(x, base + Math.sin((x + cam * k) / 70) * amp * .6 + Math.sin((x + cam * k) / 31) * amp * .25); ctx.lineTo(VIEW, H); ctx.fill(); };
    const tree = (x, y, s) => { ctx.fillStyle = grad(y - 20 * s, y + 40 * s, "#d9b09a", "#b98a6f"); rr(x - 6 * s, y - 10 * s, 12 * s, 50 * s, 5 * s); ctx.fill(); ball(x - 18 * s, y - 18 * s, 22 * s, "#fde1ea", "#eeb4c6"); ball(x + 18 * s, y - 18 * s, 22 * s, "#fde1ea", "#eeb4c6"); ball(x, y - 36 * s, 27 * s, "#feeaf0", "#f2bccd"); };
    const cloud = (x, y) => { ctx.globalAlpha = .92; [[0, 0, 14], [18, -6, 18], [38, 0, 13]].forEach(([dx, dy, r]) => circle(x + dx, y + dy, r, "#fff")); ctx.globalAlpha = 1; };
    const chest = (x, y, open) => { soft(true); ctx.fillStyle = grad(y - 30, y, "#e8b57c", "#c0854f"); rr(x - 24, y - 30, 48, 30, 7); ctx.fill(); soft(false); ctx.fillStyle = grad(y - 46, y - 28, "#f7d877", "#d9a83a"); rr(x - 25, y - (open ? 50 : 40), 50, 14, 7); ctx.fill(); if (open) { ctx.fillStyle = "#5a4630"; rr(x - 20, y - 36, 40, 8, 3); ctx.fill(); } circle(x, y - 16, 5, "#fdf0c0"); };
    const flower = (x, y, color) => { ctx.strokeStyle = "#6fae84"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 16); ctx.stroke(); for (let i = 0; i < 5; i++) { const a = i * 1.2566; ball(x + Math.sin(a) * 8, y - 22 - Math.cos(a) * 8, 6.5, "#ffffff", color); circle(x + Math.sin(a) * 8, y - 22 - Math.cos(a) * 8, 4.6, color); } circle(x, y - 22, 4.5, color === "#f7cd4b" ? "#f09a3e" : "#f7cd4b"); };
    const cat = (x, y) => { ctx.fillStyle = grad(y - 74, y - 40, "#fdf3cf", "#ecd58f"); [-1, 1].forEach(k => { ctx.beginPath(); ctx.moveTo(x + k * 26, y - 42); ctx.lineTo(x + k * 23, y - 76); ctx.lineTo(x + k * 6, y - 58); ctx.fill(); }); ball(x, y - 30, 29, "#fff6d8", "#ecd58f"); [-11, 11].forEach(d => circle(x + d, y - 34, 3.8, "#302a43")); ctx.strokeStyle = "#302a43"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 25, 5, .2, 2.94); ctx.stroke(); };
    const sign = (x, y, t) => { ctx.fillStyle = grad(y - 70, y, "#d9b09a", "#b98a6f"); rr(x - 4, y - 52, 8, 52, 3); ctx.fill(); soft(true); ctx.fillStyle = grad(y - 108, y - 52, "#fdeedd", "#ecd0b0"); rr(x - 80, y - 108, 160, 56, 10); ctx.fill(); soft(false); ja("たからは", x, y - 92, 14); ja(t + " です。", x, y - 68, 17); };

    return function draw(w, cam, now) {
      const L = A.level(w.id), p = w.p;
      ctx.fillStyle = grad(0, H, "#c9e3fb", "#fdf1f4"); ctx.fillRect(0, 0, VIEW, H);
      const drift = calm ? 0 : now / 90;
      [[40, 56], [250, 100], [470, 44]].forEach(([x, y]) => cloud(((x - cam * .15 + drift) % 480 + 480) % 480 - 60, y));
      hills(cam, calm ? 0 : .25, 262, 34, "#dcf0e6", "#c6e6d6"); hills(cam, calm ? 0 : .55, 318, 30, "#cbe9da", "#aed8c2");
      ctx.save(); ctx.translate(-Math.round(cam), 0);
      for (let x = 130; x < w.len; x += 330) tree(x, GROUND - 36, .8 + (x % 3) * .1);
      /* nước ở chỗ hở */
      ctx.fillStyle = grad(GROUND + 18, H, "#b7ddf7", "#7fb5e2"); ctx.fillRect(cam, GROUND + 22, VIEW, H);
      L.ground.forEach(([a, b]) => { soft(true); ctx.fillStyle = grad(GROUND, H, "#e6c9ad", "#c29d7e"); rr(a, GROUND, b - a, H - GROUND + 30, 14); ctx.fill(); soft(false); ctx.fillStyle = grad(GROUND, GROUND + 22, "#cdeedb", "#97cdb0"); rr(a, GROUND, b - a, 22, 11); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.45)"; rr(a + 6, GROUND + 3, b - a - 12, 5, 3); ctx.fill(); });
      L.plats.forEach(([x, y, wd]) => { soft(true); ctx.fillStyle = grad(y, y + 18, "#cdeedb", "#8fc6a8"); rr(x, y, wd, 18, 9); ctx.fill(); soft(false); ctx.fillStyle = "rgba(255,255,255,.45)"; rr(x + 6, y + 3, wd - 12, 4, 2); ctx.fill(); });
      if (w.kind === "word") { chest(L.chest[0], L.chest[1], w.done); w.items.filter(i => !i.taken).forEach(i => { const bob = calm ? 0 : Math.sin(now / 320 + i.x) * 3; ball(i.x, i.y + bob, 18, "#fff6cf", "#eccd6a"); ja(i.ch, i.x, i.y + bob + 1, 19); }); }
      if (w.kind === "sign") { sign(L.sign, GROUND, D.directions[w.mission.dir][0]); w.items.forEach(i => chest(i.x, i.y, i.open)); }
      if (w.kind === "gift") { cat(L.cat[0], L.cat[1]); w.items.filter(i => !i.taken).forEach(i => flower(i.x, i.y, D.colors[i.color][1])); }
      /* chú heo: bóng đổ, nhún khi tiếp đất, nghiêng khi nhảy */
      const cx = p.x + PW / 2, feet = p.y + PH, img = pigImage(w.done ? "done" : "wave"), size = 70;
      if (p.ground) { ctx.globalAlpha = .16; ctx.beginPath(); ctx.ellipse(cx, feet + 1, 22, 5, 0, 0, 7); ctx.fillStyle = "#302a43"; ctx.fill(); ctx.globalAlpha = 1; }
      if (img.complete && img.naturalWidth) {
        const sq = calm ? 0 : p.squash, walk = !calm && p.ground && p.vx ? Math.abs(Math.sin(now / 90)) * 3 : 0;
        ctx.save(); ctx.translate(cx, feet - walk); ctx.rotate(calm || p.ground ? 0 : Math.max(-.18, Math.min(.18, p.vy / 3000)) * p.face); ctx.scale(p.face * (1 + sq), 1 - sq);
        ctx.drawImage(img, -size / 2, -size * .93, size, size); ctx.restore();
      } else ball(cx, p.y + PH / 2, 21, "#fde3ea", "#efa9bd");
      ctx.restore();
    };
  }

  function stop() {
    if (!run) return;
    cancelAnimationFrame(run.raf); run.off.forEach(f => f()); A.save(run.world); run = null; document.body.classList.remove("adv-playing");
  }
  /* Chỉ dừng khi rời hẳn trò chơi: các trang bên trong tự dừng trước khi vẽ lại (bộ định tuyến chạy trước bộ bắt sự kiện này) */
  window.addEventListener("hashchange", () => { if (!/^#adventure(\/|$)/.test(location.hash)) stop(); });

  function play(root, world) {
    stop(); JP.timer.set("practice"); document.body.classList.add("adv-playing");
    const L = A.level(world.id);
    root.innerHTML = `<div class="adv-wrap"><div class="adv-head"><button class="btn small" id="advPause" aria-label="Tạm dừng">❚❚</button><b>${u.esc(L.name)}</b><span class="badge">${A.PLAY[world.play].label}</span></div>
      <div class="adv-mission"><p class="adv-ja jp" lang="ja" id="advJa"></p><p class="muted small" id="advVi" hidden></p><div class="row wrap" id="advHelp"></div></div>
      <div class="adv-stage"><canvas id="advCv" role="img" aria-label="Màn chơi: ${u.esc(L.goal)}"></canvas><div class="adv-over" id="advOver" hidden></div></div>
      <p class="adv-msg small" id="advMsg" aria-live="polite">${u.esc(L.goal)}</p>
      <div class="adv-pad"><button class="adv-key" data-k="left" aria-label="Sang trái">◀</button><button class="adv-key" data-k="right" aria-label="Sang phải">▶</button><button class="adv-act btn" id="advAct" disabled>Thao tác</button><button class="adv-key jump" data-k="jump" aria-label="Nhảy">Nhảy</button></div>
      <p class="muted small">Bàn phím: ← → đi, phím cách hoặc ↑ nhảy, Enter thao tác, Esc tạm dừng.</p></div>`;
    const cv = u.$("#advCv", root), ctx = cv.getContext("2d"), calm = S.settings.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => { const wd = Math.max(240, Math.min(420, cv.parentNode.clientWidth || VIEW, (window.innerHeight - 400) * VIEW / H)), k = wd / VIEW, dpr = Math.min(2, window.devicePixelRatio || 1); cv.style.width = wd + "px"; cv.style.height = H * k + "px"; cv.width = Math.round(wd * dpr); cv.height = Math.round(H * k * dpr); ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); };
    fit();
    const draw = painter(ctx, calm), keys = {left: false, right: false, jump: false};
    let paused = false, last = 0, acc = 0, cam = 0, shown = "";
    const stats = {frames: 0, total: 0, worst: 0};
    const msg = t => { const el = u.$("#advMsg", root); if (el) el.textContent = t; };
    const mission = () => {
      const b = A.brief(world), key = b.ja + (b.bag || 0) + world.hint + world.done; if (key === shown) return; shown = key;
      u.$("#advJa", root).textContent = b.ja;
      const vi = u.$("#advVi", root); vi.textContent = b.vi; vi.hidden = !(b.show || world.hint);
      u.$("#advHelp", root).innerHTML = `${b.say ? `<button class="btn small" id="advSay">${JP.ICON_SPK} Nghe</button>` : ""}${b.show || world.hint ? "" : `<button class="btn small ghost" id="advHint">Xem nghĩa</button>`}${world.kind === "gift" ? `<span class="badge">Giỏ: ${b.bag} hoa</span>${b.bag ? `<button class="btn small ghost" id="advBack">Trả lại 1 hoa</button>` : ""}` : ""}`;
      const say = u.$("#advSay", root); if (say) say.onclick = () => JP.speech.speak(b.say, 0.85);
      const hint = u.$("#advHint", root); if (hint) hint.onclick = () => { world.hint = true; mission(); };
      const back = u.$("#advBack", root); if (back) back.onclick = () => { A.giveBack(world); mission(); };
      if (world.done) u.$("#advHelp", root).innerHTML = "";
    };
    const over = html => { const o = u.$("#advOver", root); o.hidden = !html; o.innerHTML = html || ""; return o; };
    const pause = on => {
      if (world.done) return; paused = on; keys.left = keys.right = keys.jump = false; A.save(world);
      if (!on) { over(""); last = 0; return; }
      const o = over(`<div class="card adv-card"><h2>Tạm dừng</h2><p class="muted small">Tiến độ màn này đã được lưu trên máy.</p><button class="btn primary" id="advGo">Chơi tiếp</button><a class="btn" href="#adventure">Về bản đồ</a></div>`);
      o.querySelector("#advGo").onclick = () => pause(false);
    };
    const finish = n => {
      A.save(world); mission(); msg("Hoàn thành nhiệm vụ.");
      const o = over(`<div class="card adv-card"><div class="result-pig">${JP.mascot.svg(n === 3 ? "award" : "done", {size: 96, still: true})}</div><h2>${"★".repeat(n)}${"☆".repeat(3 - n)}</h2><p>${u.esc(A.brief(world).vi)}</p><p class="muted small">Sao là thành tích trò chơi, không phải mức thành thạo tiếng Nhật.</p>
        <button class="btn primary" id="advAgain">Chơi lại</button><a class="btn" href="#adventure">Về bản đồ</a></div>`);
      o.querySelector("#advAgain").onclick = () => start(root, world.id);
    };
    const handle = events => events.forEach(e => {
      if (e.type === "yes" || e.type === "no") msg(e.text);
      else if (e.type === "pick") msg("Đã bỏ vào giỏ.");
      else if (e.type === "splash") msg("Tõm! Quay lại chỗ đứng gần nhất, không mất gì cả.");
      else if (e.type === "win") finish(e.stars);
    });
    const doAct = () => { handle(A.act(world)); mission(); };

    /* Điều khiển: giữ nút trên màn hình hoặc phím */
    const press = (k, on) => { if (k === "jump") { if (on) keys.jump = true; } else keys[k] = on; };
    u.$$("[data-k]", root).forEach(b => {
      const k = b.dataset.k;
      b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} press(k, true); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => b.addEventListener(n, () => press(k, false)));
      b.addEventListener("keydown", e => { if (e.key === "Enter") press(k, true); });
      b.addEventListener("keyup", e => { if (e.key === "Enter") press(k, false); });
      b.addEventListener("contextmenu", e => e.preventDefault());
    });
    const MAPK = {ArrowLeft: "left", ArrowRight: "right", ArrowUp: "jump", " ": "jump"};
    const onKey = e => {
      if (e.key === "Escape") { e.preventDefault(); return pause(!paused); }
      if (e.type === "keydown" && e.key === "Enter" && !e.target.closest("button, a")) return doAct();
      const k = MAPK[e.key]; if (!k || paused || world.done || (e.key === " " && e.target.closest("button, a"))) return;
      e.preventDefault(); if (!(e.type === "keydown" && e.repeat)) press(k, e.type === "keydown");
    };
    const onHide = () => { if (document.visibilityState === "hidden") pause(true); };
    document.addEventListener("keydown", onKey); document.addEventListener("keyup", onKey); document.addEventListener("visibilitychange", onHide); window.addEventListener("resize", fit);
    u.$("#advPause", root).onclick = () => pause(!paused);
    u.$("#advAct", root).onclick = doAct;

    const frame = now => {
      if (!run || !document.body.contains(cv)) return stop();
      const t0 = performance.now(), dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      if (!paused && !world.done) {
        acc += dt;
        while (acc >= A.STEP) { handle(A.step(world, keys, A.STEP)); keys.jump = false; acc -= A.STEP; }
      }
      cam += (Math.max(0, Math.min(world.len - VIEW, world.p.x - 150)) - cam) * (calm ? 1 : 0.15);
      draw(world, cam, now); mission();
      const n = A.near(world), act = u.$("#advAct", root); if (act) { act.disabled = !n || paused; const label = n ? n.label : "Thao tác"; if (act.textContent !== label) act.textContent = label; }
      const ms = performance.now() - t0; stats.frames++; stats.total += ms; stats.worst = Math.max(stats.worst, ms);
      run.raf = requestAnimationFrame(frame);
    };
    run = {world, stats, keys, off: [() => document.removeEventListener("keydown", onKey), () => document.removeEventListener("keyup", onKey), () => document.removeEventListener("visibilitychange", onHide), () => window.removeEventListener("resize", fit), () => { for (const k in pigCache) delete pigCache[k]; }]};
    A.stats = stats; A.current = () => run && run.world;
    mission(); cam = Math.max(0, Math.min(world.len - VIEW, world.p.x - 150));
    run.raf = requestAnimationFrame(frame);
    if (!S.settings.advSeen) { paused = true; const o = over(`<div class="card adv-card"><h2>Cách chơi</h2><p>Giữ <b>◀ ▶</b> để đi, bấm <b>Nhảy</b>. Khi đứng gần rương, hoa hoặc bạn Mèo, nút <b>Thao tác</b> sẽ sáng.</p><p class="muted small">Rơi xuống nước không mất gì. Bấm ❚❚ để tạm dừng bất cứ lúc nào.</p><button class="btn primary" id="advStart">Bắt đầu</button></div>`); o.querySelector("#advStart").onclick = () => { S.setSetting("advSeen", true); paused = false; last = 0; over(""); }; }
  }

  function start(root, id) {
    const w = A.create(id, {ja: S.settings.advJa || "auto", play: S.settings.advPlay || "normal"});
    if (!w) { root.innerHTML = JP.mascot.empty("think", `Chưa có đủ từ đã học cho màn này. <a href="#vocab/learn">Học vài từ</a> hoặc đổi sang “Tự động” ở <a href="#adventure">bản đồ</a>.`); return; }
    A.save(null); play(root, w);
  }

  JP.views.adventure = (root, id) => {
    stop();
    if (id === "resume" && A.saved()) return play(root, A.saved());
    if (A.level(id)) { const s = A.saved(); return s && s.id === id ? play(root, s) : start(root, id); }
    JP.timer.set(null);
    const s = A.saved(), ja = S.settings.advJa || "auto", pl = S.settings.advPlay || "normal";
    const seg = (name, opts, cur) => `<div class="row wrap" role="group" aria-label="${name}">${Object.entries(opts).map(([k, l]) => `<button class="chip" data-set="${name}" data-v="${k}" aria-pressed="${k === cur}">${l}</button>`).join("")}</div>`;
    root.innerHTML = `<nav class="crumb"><a href="#games">Trò chơi</a> › Piggy Adventure</nav><header class="page-head">${JP.mascot.side("cheer")}<h1>Piggy Adventure</h1><span class="badge">Bản chơi thử</span></header>
      ${s ? `<a class="btn primary" href="#adventure/resume">Chơi tiếp: ${u.esc(A.level(s.id).name)}</a>` : ""}
      <a class="fr-entry mountain" href="#mountain"><span class="fr-entry-t"><span class="badge">Khu vực thứ ba · chơi thử nghiệm</span><b>Kanji Mountain – Núi Kanji</b><small>Leo núi theo chiều dọc, khôi phục bia đá, ghép thành phần chữ, mở lại ngôi đền.</small></span></a><a class="fr-entry" href="#island"><span class="fr-entry-t"><span class="badge">Khu vực thứ hai · chơi thử nghiệm</span><b>Katakana Island – Hòn đảo Katakana</b><small>Đi bè qua vịnh, giải mã di tích, đổi mực nước trong hang, thắp lại ngọn hải đăng.</small></span></a><a class="fr-entry" href="#forest"><span class="fr-entry-t"><span class="badge">Khu vực thứ nhất</span><b>Hiragana Forest – Rừng chữ cái</b><small>Một khu rừng hoàn chỉnh: chạy, nhảy, tìm đá ngôn ngữ, mở kho báu, thắp lại cây cầu.</small></span></a>
      <div class="adv-map"><p class="eyebrow">Vườn anh đào</p>${D.levels.map((L, i) => { const n = A.bestStars(L.id); return `<a class="adv-node" href="#adventure/${L.id}"><span class="adv-num">${i + 1}</span><span><b>${u.esc(L.name)}</b><small>${u.esc(L.goal)}</small></span><span class="adv-stars" aria-label="${n} trên 3 sao">${"★".repeat(n)}${"☆".repeat(3 - n)}</span></a>`; }).join("")}</div>
      <section class="card"><p class="eyebrow">Độ khó tiếng Nhật</p>${seg("advJa", A.JA, ja)}<p class="eyebrow">Độ khó điều khiển</p>${seg("advPlay", Object.fromEntries(Object.entries(A.PLAY).map(([k, x]) => [k, x.label])), pl)}
        <p class="muted small">Màn 2 và 3 dùng từ chỉ hướng, màu, số; ở “Chỉ từ đã học” chỉ lấy những từ bạn đã học. Nội dung chưa được người bản ngữ rà soát.</p></section>`;
    u.$$("[data-set]", root).forEach(b => b.onclick = () => { S.setSetting(b.dataset.set, b.dataset.v); u.$$(`[data-set="${b.dataset.set}"]`, root).forEach(x => x.setAttribute("aria-pressed", x === b)); });
  };
  JP.adventure.stop = stop;
  JP.adventure.running = () => !!run;
})();
