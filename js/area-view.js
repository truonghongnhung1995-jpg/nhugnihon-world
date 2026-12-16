/* Khung màn chơi dùng chung cho các khu của Piggy Adventure: thanh trên, nút chạm nhiều ngón, bàn phím,
   vòng lặp, tạm dừng, lời nhắc tiếng Nhật, ô gõ cách đọc, sự kiện chung, màn kết quả và trang bộ sưu tập.
   Mỗi khu đưa vào luật (F), bộ vẽ cảnh và phần riêng của mình. */
JP.areaView = cfg => {
  const u = JP.u, C = JP.C, S = JP.S, A = JP.forestArt, Snd = JP.forestAudio, Fx = JP.forestFx, Q = JP.quest, P = JP.piggy;
  const F = cfg.F, D = F.D, {PW, PH, STEP} = F;
  const KINDS = {match: "làm quen (có chữ mẫu)", recog: "nhận ra", listen: "nghe", recall: "tự nhớ", word: "đọc từ", apply: "hiểu lời nhờ", unheard: "chưa nghe được âm"};
  const HINT = Object.assign({match: "Tìm chữ giống chữ mẫu và nghe cách đọc.", recog: "Tìm chữ có cách đọc này.", listen: "Nghe âm rồi tìm chữ.", recall: "Đến đó rồi gõ cách đọc của chữ.", word: "Chọn đúng theo từ được hỏi.", apply: "Nghe lời nhờ rồi lấy đúng món."}, cfg.hints);
  let run = null;
  const reduced = () => S.settings.motion === "off" || !!S.settings.forestCalm || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const svg = body => `<svg class="fr-svg" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
  const tri = d => svg(`<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>`);
  const ICON = {
    left: tri("M21 7L9 16l12 9z"), right: tri("M11 7l12 9-12 9z"), jump: tri("M7 21l9-12 9 12z"), down: tri("M7 11l9 12 9-12z"),
    pause: svg(`<rect x="8" y="7" width="5.5" height="18" rx="2.5" fill="currentColor"/><rect x="18.5" y="7" width="5.5" height="18" rx="2.5" fill="currentColor"/>`),
    /* tương tác: viên đá ngôn ngữ phát sáng */
    act: svg(`<path d="M16 7c6 0 9 6 9 11 0 5-4 8-9 8s-9-3-9-8c0-5 3-11 9-11z" fill="#fffaf0" stroke="currentColor" stroke-width="2.4"/><path d="M16 12l1.8 4.2 4.2 1.8-4.2 1.8L16 24l-1.8-4.2L10 18l4.2-1.8z" fill="currentColor"/><path d="M16 1.5v3M5.5 5.5l2.2 2.2M26.5 5.5l-2.2 2.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`)
  };
  function stop() {
    if (!run) return;
    cancelAnimationFrame(run.raf); run.off.forEach(f => f()); F.save(run.world); Snd.stop(); run.art = null; run = null;
    document.body.classList.remove("forest-playing");
  }
  const mine = new RegExp("^#" + cfg.route + "(/|$)");
  window.addEventListener("hashchange", () => { if (!mine.test(location.hash)) stop(); });

  function learningRows(world) {
    const by = {}; Object.values(world.traces).forEach(tr => { const r = by[tr.id] || (by[tr.id] = {n: 0, ok: 0, kinds: new Set()}); r.n++; if (tr.first) r.ok++; r.kinds.add(KINDS[tr.kind] || tr.kind); });
    const rows = Object.entries(by).map(([id, r]) => { const it = C.item(id) || {ch: id, ro: ""}, name = C.vocab[id] ? `<b class="jp">${u.esc(C.vocab[id].reading)}</b> ${u.esc(C.vocab[id].vi)}` : `<b class="jp">${u.esc(it.ch)}</b> ${it.ro}`; return `<div class="lvl-row"><span>${name}</span><span class="small">đúng ngay ${r.ok}/${r.n} · ${[...r.kinds].join(", ")}</span></div>`; });
    return rows.join("") || `<p class="muted small">Lượt này chưa có lượt chọn nào được ghi.</p>`;
  }

  function play(root, world, fresh) {
    stop(); JP.timer.set("practice"); document.body.classList.add("forest-playing");
    root.innerHTML = `<div class="fr-wrap ${cfg.wrapClass || ""}${cfg.overlay ? " fr-full" : ""}">
      <div class="fr-hud"><button class="fr-icon" id="frPause" aria-label="Tạm dừng">${ICON.pause}</button>
        <div class="fr-ask" id="frAsk" hidden><span class="fr-label" id="frLabel"></span><span class="fr-q"><b class="jp" lang="ja" id="frGlyph"></b><b id="frRo"></b></span><button class="fr-icon" id="frSay" aria-label="Nghe lại">${JP.ICON_SPK}</button></div>
        <div class="fr-bag"><span class="fr-stones" id="frStones" aria-label="${cfg.bagLabel}"></span><span class="fr-coins num" id="frCoins"></span></div></div>
      <p class="fr-quest" id="frQuest" ${cfg.quest(world) ? "" : "hidden"}></p>
      <div class="fr-stage"><canvas id="frCv" role="img" aria-label="${cfg.aria}"></canvas><div class="fr-over" id="frOver" hidden></div><div class="fr-msg" id="frMsg" aria-live="polite"></div>
        <form class="fr-type" id="frType" hidden autocomplete="off"><label for="frIn">Cách đọc (chữ Latinh)</label><div class="row"><input id="frIn" type="text" maxlength="8" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn primary" type="submit">Đọc</button></div></form></div>
      <div class="fr-pad"><div class="fr-group"><button class="fr-key" data-k="left" aria-label="Sang trái">${ICON.left}</button><button class="fr-key" data-k="right" aria-label="Sang phải">${ICON.right}</button></div>
        <div class="fr-group"><button class="fr-key act" id="frAct" aria-label="Tương tác" disabled>${ICON.act}</button>${cfg.down ? `<button class="fr-key down" data-k="down" aria-label="Leo xuống">${ICON.down}</button>` : ""}<button class="fr-key jump" data-k="jump" aria-label="${cfg.down ? "Nhảy, leo lên" : "Nhảy"}">${ICON.jump}</button></div></div>
      <p class="muted small fr-help">A D hoặc ← → để đi · Space để nhảy${cfg.down ? " và leo lên · S hoặc ↓ để leo xuống" : ""} · E để tương tác · Esc để tạm dừng</p></div>`;
    const cv = u.$("#frCv", root), ctx = cv.getContext("2d", {alpha: false}); let art = cfg.art(world), draw = cfg.painter(ctx, art), scale = 1, checkAt = 0;
    const view = Object.assign({vw: 480, vh: 480, camX: 0, camY: 0, calm: reduced(), fx: [], bounce: 0, chestT: 0, openT: 0, stride: 0, stepAt: 0, anim: "idle", gold: null, req: null}, cfg.view(world));
    const finds = [];
    const keys = {left: false, right: false, down: false, jump: false, held: false};
    const stats = {frames: 0, drawn: 0, total: 0, worst: 0, long: 0};
    let paused = false, last = 0, acc = 0, msgTimer = 0, shown = "", askKey = "", skip = false, winAt = 0, ending = false, lastDraw = 0, maxDpr = 2, tickAt = 0, rate = {t: 0, n: 0};
    const quest = !!cfg.quest(world);
    const fit = () => {
      const wrap = cv.parentNode, wide = window.innerWidth >= 900, w = Math.min(960, wrap.clientWidth || 360), room = Math.max(300, Math.min(wide ? 560 : 700, window.innerHeight - (wide ? 190 : 170) - (quest ? 36 : 0)));
      /* khu có thể tự chọn chiều cao khung và độ phóng; mặc định giữ như Rừng chữ cái */
      const avail = Math.floor(window.innerHeight - Math.max(0, wrap.getBoundingClientRect().top + window.scrollY) - 6);
      const own = cfg.frame && cfg.frame(w, room, wide, avail), h = own ? own.h : room;
      let k = h / 480, vw = w / k; if (own) { k = own.k; vw = w / k; } else { if (vw < 350) { k = w / 350; vw = 350; } if (vw > 920) { k = w / 920; vw = 920; } }
      view.vw = vw; view.vh = h / k; const dpr = Math.min(maxDpr, window.devicePixelRatio || 1) * (view.calm ? .75 : 1);
      cv.style.width = w + "px"; cv.style.height = h + "px"; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); scale = k * dpr;
    };
    /* trình duyệt thu hồi bộ nhớ đồ họa (hay gặp khi chuyển ứng dụng) thì khung bị đặt lại và hình vẽ sẵn bị xóa trắng: vẽ lại hết */
    const rebuild = () => { if (!run || run.world !== world) return; art = run.art = cfg.art(world); draw = cfg.painter(ctx, art); stats.rebuilt = (stats.rebuilt || 0) + 1; fit(); };
    cv.addEventListener("contextrestored", rebuild);
    const aim = () => { if (cfg.aim) return cfg.aim(world, view); const p = world.p; return [Math.max(0, Math.min(D.width - view.vw, p.x - view.vw * .42 + p.face * 46)), Math.min(480 - view.vh, p.y - view.vh * .5)]; };
    const msg = (t, ms = 3200) => { const el = u.$("#frMsg", root); if (!el) return; el.textContent = t; el.classList.toggle("on", !!t); clearTimeout(msgTimer); if (t) msgTimer = setTimeout(() => { el.textContent = ""; el.classList.remove("on"); }, ms); };
    const burst = (x, y, n, colors, kind = "star", up = 120) => { if (view.calm) n = Math.ceil(n / 4); for (let i = 0; i < n && view.fx.length < 120; i++) view.fx.push({kind, x, y, vx: (Math.random() - .5) * 190, vy: -Math.random() * up - 20, g: kind === "confetti" ? 180 : 260, rot: Math.random() * 6, vr: (Math.random() - .5) * 9, r: 3 + Math.random() * 5, color: colors[i % colors.length], life: .7 + Math.random() * .6, max: 1.3}); };
    const voice = () => Snd.voiceOk() || !!JP.speech.recorded(world.set[0]); const sec = () => cfg.checkpointMsg || "Đèn sáng: nếu rơi, Mochi quay lại đây.";
    const reqNow = () => F.request(world, voice());
    /* đang ở trên không thì giữ nguyên yêu cầu, tránh đổi qua đổi lại */
    const current = () => { if (world.p.on || !view.req) view.req = reqNow(); return view.req; };
    const sayReq = r => { if (!r || !r.audio) return; Snd.say(r.say, ok => { if (!run || run.world !== world) return; if (!ok && !world.mute) msg("Chưa phát được âm thanh: chuyển sang romaji, không tính là sai.", 4200); F.heard(world, r.slot, ok); shown = ""; }); };
    const speakReq = () => sayReq(reqNow());
    function hud() {
      const r = current(), label = cfg.quest(world), bag = cfg.bag(world);
      const k2 = r ? r.slot + r.kind + r.say : ""; if (k2 !== askKey) { askKey = k2; if (r && !paused) { sayReq(r); msg(cfg.askMsg ? cfg.askMsg(r, HINT) : HINT[r.kind]); } }
      const near = F.near(world), typing = !!(near && near.recall && !paused), form = u.$("#frType", root); if (form && form.hidden === typing) { form.hidden = !typing; if (!typing) u.$("#frIn", root).blur(); }
      const key = JSON.stringify([r && [r.slot, r.glyph, r.ro, r.text, r.vi, r.label, r.kind], bag, F.collected(world), label, world.mute]);
      if (key === shown) return; shown = key;
      const box = u.$("#frAsk", root); box.hidden = !r;
      if (r) { u.$("#frLabel", root).textContent = r.label; u.$("#frGlyph", root).textContent = r.glyph || r.text || ""; u.$("#frRo", root).textContent = [r.ro, r.vi].filter(Boolean).join(" · ") || (r.glyph || r.text ? "" : "nghe âm"); u.$("#frSay", root).hidden = !r.audio; const main = r.glyph || r.text || "", side = [r.ro, r.vi].filter(Boolean).join(" · "); box.classList.toggle("long", (r.text || "").length > 5 || main.length > 4 || (main.length > 2 && side.length > 2) || main.length + side.length > 9); }
      u.$("#frStones", root).innerHTML = bag;
      u.$("#frCoins", root).textContent = F.collected(world) + " xu";
      if (label) { const q = u.$("#frQuest", root); q.textContent = label; q.title = label; }
    }
    const over = html => { const o = u.$("#frOver", root); o.hidden = !html; o.innerHTML = html || ""; return o; };
    const resume = () => { paused = false; last = 0; keys.left = keys.right = keys.down = keys.jump = keys.held = false; over(""); };
    const card = (html, wire) => { paused = true; keys.left = keys.right = keys.down = keys.jump = keys.held = false; const o = over(`<div class="card fr-card">${html}</div>`); if (wire) wire(o); const b = o.querySelector("button.primary"); if (b) b.focus({preventScroll: true}); return o; };
    function pauseMenu() {
      if (world.done) return; F.save(world); Snd.pause();
      const v = Snd.vol(), slider = (k, label) => `<label class="fr-slider">${label}<input type="range" min="0" max="100" step="5" value="${Math.round(v[k] * 100)}" data-vol="${k}"></label>`;
      card(`<h2>Tạm dừng</h2>${slider("music", "Nhạc nền")}${slider("sfx", "Hiệu ứng")}${slider("voice", "Giọng đọc")}
        <label class="fr-check"><input type="checkbox" id="frCalm" ${S.settings.forestCalm ? "checked" : ""}> Giảm hiệu ứng</label>
        <label class="fr-check"><input type="checkbox" id="frAssist" ${world.assist ? "checked" : ""}> Trợ giúp nhảy (bệ rộng hơn, bệ chạy chậm)</label>
        <button class="btn primary" id="frGo">Chơi tiếp</button><a class="btn" href="#${cfg.route}">Lưu và thoát</a>`, o => {
        o.querySelectorAll("[data-vol]").forEach(i => i.oninput = () => Snd.setVol(i.dataset.vol, i.value / 100));
        o.querySelector("#frCalm").onchange = e => { S.setSetting("forestCalm", e.target.checked); view.calm = reduced(); fit(); };
        o.querySelector("#frAssist").onchange = e => { world.assist = e.target.checked; F.save(world); };
        o.querySelector("#frGo").onclick = () => { Snd.unlock(); resume(); };
      });
    }
    /* Thẻ chữ để nghe và làm quen */
    function kanaCard(title, go) {
      const src = Snd.source(world.set[0]);
      card(`<p class="eyebrow">${title}</p><div class="fr-kana">${world.set.map(ch => `<button class="fr-k" data-k="${ch}"><b class="jp" lang="ja">${ch}</b><span>${C.kana[ch].ro}</span></button>`).join("")}</div><p class="muted small">Chạm từng chữ để nghe. ${src ? "Đang nghe: " + src + "." : "Máy này chưa có giọng tiếng Nhật nên chỉ hiện romaji."}</p><button class="btn primary" id="frGo">${go}</button>`, o => {
        o.querySelectorAll("[data-k]").forEach(b => b.onclick = () => Snd.say(b.dataset.k));
        o.querySelector("#frGo").onclick = resume; Snd.say(world.set.join("、"));
      });
    }
    function results(e) {
      const r = cfg.results(world, e, finds);
      card(`<div class="result-pig">${JP.mascot.svg("award", {size: 96, still: true})}</div><h2>${r.title}</h2><p>${P.starRow(e.stars)}</p>
        <ul class="fr-goals">${F.goals(world).map(([name, ok]) => `<li class="${ok ? "on" : ""}"><span>${name}</span><span class="small">${ok ? "đạt" : "chưa"}</span></li>`).join("")}</ul>
        <p class="eyebrow">Khám phá</p><p class="small">${r.explore}</p>
        ${finds.length ? `<p class="small">Tìm được: ${finds.map(n => u.esc(n)).join(", ")}</p>` : ""}<p class="small">Bộ sưu tập ${F.progress().have}/${F.progress().total}</p>
        <p class="eyebrow">Tiếng Nhật trong lượt này</p>${learningRows(world)}<p class="muted small">Đây là bằng chứng trong trò chơi, chưa phải mức thành thạo. Sao chỉ tính kết quả chơi.</p>${r.extra || ""}
        <button class="btn primary" id="frAgain">${r.again}</button><a class="btn" href="#${cfg.route}/collection">Xem bộ sưu tập</a><a class="btn" href="#adventure">Về Piggy Adventure</a>`, o => { o.querySelector("#frAgain").onclick = () => cfg.start(root); });
    }
    const api = {world, view, msg, burst, card, resume, handle: list => handle(list), keys, finds, root, kanaCard, speakReq, focusInput() { keys.left = keys.right = keys.down = keys.jump = keys.held = false; const i = u.$("#frIn", root); if (i) i.focus(); }, clearInput() { const i = u.$("#frIn", root); if (i) { i.value = ""; i.blur(); } }, dirty() { shown = ""; }};
    function common(e) {
      const p = world.p, cx = p.x + PW / 2;
      if (e.type === "jump") Snd.sfx("jump");
      else if (e.type === "land") { burst(cx, p.y + PH, e.hard ? 7 : 3, ["#ead9c4", "#fff"], "star", 40); if (e.hard) Snd.sfx("land"); }
      else if (e.type === "bounce") { Snd.sfx("bounce"); view.bounce = .3; burst(cx, p.y + PH, 10, ["#ffc1d4", "#fff"]); }
      else if (e.type === "coin") { Snd.sfx("coin"); burst(e.x, e.y, 6, ["#ffe27a", "#fff6c8"]); }
      else if (e.type === "checkpoint") { Snd.sfx("lantern"); F.save(world); const [x, s] = D.checkpoints[e.i]; burst(x, F.groundY(s) - 50, 14, ["#ffe9a8", "#ffb85c"]); msg(sec()); }
      else if (e.type === "respawn") { Snd.sfx(cfg.fallSfx || "splash"); msg(cfg.fallMsg || "Tõm! Về lại đèn gần nhất, không mất gì."); view.camX = aim()[0]; view.camY = aim()[1]; }
      else if (e.type === "offer-assist") card(`<h2>Đoạn này khó nhỉ?</h2><p>Bật trợ giúp: bệ rộng hơn và bệ di chuyển chậm lại.</p><button class="btn primary" id="frYes">Bật trợ giúp</button><button class="btn" id="frNo">Tự thử tiếp</button>`, o => { o.querySelector("#frYes").onclick = () => { world.assist = true; F.save(world); resume(); }; o.querySelector("#frNo").onclick = () => { world.stats.fallsHere = -99; resume(); }; });
      else if (e.type === "npc") { Snd.sfx("talk"); msg(`${D.npcNames[e.npc]}: ${e.text}`, 5200); }
      else if (e.type === "quest") { if (e.done) { Snd.sfx("quest"); burst(cx, p.y - 10, 30, ["#ffe27a", "#fff", "#c9b6ff"], "confetti", 150); } shown = ""; F.save(world); }
      else if (e.type === "quest-item") { Snd.sfx("item"); burst(e.x, e.y, 12, ["#ffc07a", "#fff"]); F.save(world); }
      else if (e.type === "picked") { Snd.sfx("stone"); burst(e.x, p.y, 18, ["#ffe27a", "#fff"]); msg(`Đúng rồi: ${e.name}.`, 3200); setTimeout(() => Snd.say(e.name), 300); F.save(world); }
      else if (e.type === "item") { const name = cfg.itemName(e); Snd.sfx(e.kind === "crystal" ? "crystal" : "item"); burst(e.x, e.y, e.kind === "crystal" ? 12 : 24, ["#e8d6ff", "#fff", "#bfe9ff"]); if (e.kind !== "crystal") { finds.push(name); msg("Tìm được: " + name, 5200); if (e.say) setTimeout(() => Snd.say(e.say), 650); } else msg(cfg.crystalMsg, 2200); F.save(world); }
      else if (e.type === "butterfly") Snd.sfx("flutter");
      else if (e.type === "butterfly-end") { Snd.sfx("secret"); msg(cfg.guideMsg, 3600); }
      else if (e.type === "wrong") { Snd.sfx("wrong"); if (e.typed) msg("Chưa đúng. Nhìn kỹ chữ rồi thử lại, không mất gì.", 3800); else { view.fx.push({kind: "text", text: e.picked, x: cx, y: world.p.y - 40, vx: 0, vy: -26, g: 0, rot: 0, vr: 0, life: 1.4, max: 1.4}); msg(`Đó là “${e.picked}”${e.ro ? " (" + e.ro + ")" : ""}. Xem lại yêu cầu nhé.`, 3800); Snd.say(e.picked); } setTimeout(() => { if (run && run.world === world && !paused) speakReq(); }, 1700); F.save(world); }
      else if (e.type === "type-help") msg("Gõ cách đọc bằng chữ Latinh, ví dụ ka.", 3200);
      else if (e.type === "chest") { Snd.sfx("open"); Snd.sfx("chest"); view.chestT = .5; view.openT = .8; burst(e.x, p.y - 10, 30, ["#ffe27a", "#fff", "#ffb3c8"]); msg(cfg.chestMsg); F.save(world); }
      else if (e.type === "win") { Snd.sfx("win"); ending = true; winAt = performance.now(); run.win = e; msg(cfg.winMsg, 3000); F.save(world); for (let i = 0; i < 4; i++) burst(world.p.x + (Math.random() - .5) * 220, world.p.y - 120, 24, ["#ffb3c8", "#bda9f5", "#ffe27a", "#a9e0c0"], "confetti", 160); }
    }
    const handle = events => events.forEach(e => { if (!cfg.handle(e, api)) common(e); });
    const interact = () => { if (paused || world.done) return; Snd.unlock(); handle(F.act(world, voice())); };
    const submit = text => { if (paused || world.done) return; Snd.unlock(); handle(F.answer(world, text, voice())); };

    /* ----- Điều khiển: mỗi nút giữ danh sách ngón đang chạm, nên bấm nhiều nút cùng lúc được ----- */
    const press = (k, on) => { Snd.unlock(); if (k === "jump") { if (on) { keys.jump = true; keys.held = true; } else keys.held = false; } else keys[k] = on; };
    u.$$("[data-k]", root).forEach(b => {
      const k = b.dataset.k, fingers = new Set();
      b.addEventListener("pointerdown", e => { e.preventDefault(); fingers.add(e.pointerId); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("on"); if (fingers.size === 1) press(k, true); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => b.addEventListener(n, e => { if (fingers.delete(e.pointerId) && !fingers.size) { b.classList.remove("on"); press(k, false); } }));
      b.addEventListener("contextmenu", e => e.preventDefault());
    });
    const MAPK = {ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "jump", ArrowUp: "jump", KeyW: "jump"}; if (cfg.down) Object.assign(MAPK, {ArrowDown: "down", KeyS: "down"});
    const onKey = e => {
      if (e.code === "Escape") { if (e.type === "keydown") { e.preventDefault(); if (paused) { Snd.unlock(); resume(); } else pauseMenu(); } return; }
      if (paused || world.done) return;
      if (e.target && e.target.tagName === "INPUT") return; /* đang gõ cách đọc */
      if ((e.code === "KeyE" || e.code === "Enter") && !(e.target.closest && e.target.closest("button, a, input"))) { if (e.type === "keydown" && !e.repeat) interact(); return; }
      const k = MAPK[e.code]; if (!k) return;
      if (e.code === "Space" && e.target.closest && e.target.closest("a, input")) return;
      e.preventDefault(); if (e.type === "keydown" && e.repeat) return; press(k, e.type === "keydown");
    };
    const onHide = () => { if (document.visibilityState === "hidden" && !paused && !world.done) pauseMenu(); };
    document.addEventListener("keydown", onKey); document.addEventListener("keyup", onKey); document.addEventListener("visibilitychange", onHide); window.addEventListener("resize", fit);
    u.$("#frPause", root).onclick = pauseMenu;
    u.$("#frAct", root).onclick = interact;
    u.$("#frType", root).onsubmit = e => { e.preventDefault(); const i = u.$("#frIn", root); submit(i.value); i.select(); };
    u.$("#frSay", root).onclick = () => { Snd.unlock(); speakReq(); };

    const frame = now => {
      if (!run || !document.body.contains(cv)) return stop();
      run.raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
      if (dt > .034 && last) stats.long++;
      last = now; const t0 = performance.now();
      if (!paused) {
        acc += dt;
        while (acc >= STEP) {
          if (!world.done) {
            const auto = run.auto && run.auto();
            const input = auto || keys; if (cfg.auto && auto) cfg.auto(world, input);
            handle(F.step(world, input, STEP)); if (!auto) keys.jump = false;
            if (world.p.on && world.p.vx) { view.stride += Math.abs(world.p.vx) * STEP; if (view.stride - view.stepAt > 62 && Math.abs(world.p.vx) > 80) { view.stepAt = view.stride; Snd.sfx("step"); if (!view.calm) burst(world.p.x + PW / 2 - world.p.face * 8, world.p.y + PH, 1, ["#ead9c4"], "star", 25); } }
          }
          acc -= STEP; if (paused) { acc = 0; break; }
        }
        view.fx = view.fx.filter(q => (q.life -= dt) > 0); view.fx.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.rot += q.vr * dt; });
        view.bounce = Math.max(0, view.bounce - dt); view.chestT = Math.max(0, view.chestT - dt); view.openT = Math.max(0, view.openT - dt);
        cfg.tick(world, view, dt);
        tickAt += dt; if (tickAt > .5) { tickAt = 0; cfg.ambience(world); }
        if (!view.calm && Math.random() < dt * 5) { const it = world.items.find(i => !i.got && !i.fly && Math.abs(i.x - world.p.x) < 300); if (it) burst(it.x, it.y, 1, ["#fff", "#e8d6ff"], "star", 30); }
        const [tx, ty] = aim(), k = Math.min(1, dt * 7); view.camX += (tx - view.camX) * k; view.camY += (ty - view.camY) * Math.min(1, dt * 5);
      }
      /* máy không vẽ kịp thì giảm dần độ phân giải khung vẽ (không bớt nội dung) */
      if (!paused && dt && maxDpr > 1 && stats.frames > 600) { /* bỏ qua khoảng 10 giây đầu còn đang dựng hình; chỉ hạ khi chậm hai đợt liền */ rate.t += dt; rate.n++; if (rate.t > 2) { rate.slow = rate.n / rate.t < 48 ? (rate.slow || 0) + 1 : 0; if (rate.slow >= 2) { rate.slow = 0; maxDpr = Math.max(1, Math.min(maxDpr, window.devicePixelRatio || 1) - .35); fit(); stats.scaled = maxDpr; } rate.t = 0; rate.n = 0; } }
      stats.frames++;
      if (now - checkAt > 700) { checkAt = now; if (ctx.getTransform && Math.abs(ctx.getTransform().a - scale) > .001) rebuild(); }
      skip = view.calm && now - lastDraw < 31; if (!skip) { lastDraw = now; draw(world, view, now); stats.drawn++; const ms = performance.now() - t0; stats.total += ms; stats.worst = Math.max(stats.worst, ms); }
      hud();
      const n = F.near(world), act = u.$("#frAct", root); if (act) { const off = !n || paused; if (act.disabled !== off) act.disabled = off; const label = n ? n.label : "Tương tác"; if (act.getAttribute("aria-label") !== label) act.setAttribute("aria-label", label); }
      if (ending && now - winAt > 3200) { ending = false; results(run.win); }
    };

    run = {world, view, stats, keys, art, raf: 0, auto: null, off: [() => document.removeEventListener("keydown", onKey), () => document.removeEventListener("keyup", onKey), () => document.removeEventListener("visibilitychange", onHide), () => window.removeEventListener("resize", fit), () => clearTimeout(msgTimer)]};
    fit(); [view.camX, view.camY] = aim(); hud();
    run.raf = requestAnimationFrame(frame);
    if (fresh) { const i = cfg.intro(world); card(`<p class="eyebrow">${i.eyebrow}</p>${i.html}<button class="btn primary" id="frGo">Bắt đầu</button>`, o => { o.querySelector("#frGo").onclick = () => { Snd.unlock(); resume(); }; }); }
  }

  /* ----- Trang bộ sưu tập ----- */
  function collection(root) {
    JP.timer.set(null);
    const art = cfg.treasures(), total = F.progress();
    const cell = (kind, c) => { const has = Q.found(F.AREA, c[0]), v = kind === "scroll" ? C.vocab[c[1]] : null;
      const text = !has ? `<b>Chưa tìm thấy</b><span class="small muted">${cfg.hidden(kind)}</span>`
        : v ? `<b class="jp" lang="ja">${u.esc(v.reading)}</b><span class="small">${u.esc(v.ro)} · ${u.esc(v.vi)}</span>${JP.ui.spk(v.reading, "Nghe")}` : `<b>${u.esc(c[1])}</b><span class="small">${u.esc(c[2])}</span>`;
      return `<li class="fr-item ${has ? "" : "off"}"><canvas width="96" height="96" data-kind="${kind}" data-id="${c[0]}" aria-hidden="true"></canvas>${text}</li>`; };
    root.innerHTML = `<nav class="crumb"><a href="#${cfg.route}">${cfg.name}</a> › Bộ sưu tập</nav><header class="page-head">${JP.mascot.side("cheer")}<h1>Bộ sưu tập</h1></header><p class="muted small">Đã tìm ${total.have}/${total.total}. Mỗi lượt chỉ xuất hiện vài món chưa có; không giới hạn thời gian.</p>
      ${Object.entries(cfg.shelves).map(([kind, name]) => `<h2 class="sub-h">${name}</h2><ul class="fr-shelf">${D.collection[kind].map(c => cell(kind, c)).join("")}</ul>`).join("")}`;
    u.$$("canvas[data-kind]", root).forEach(cv => {
      const g = cv.getContext("2d"), img = cfg.icon(art, cv.dataset.kind, cv.dataset.id), k = 72 / Math.max(img.width, img.height);
      g.drawImage(img, 48 - img.width * k / 2, 48 - img.height * k / 2, img.width * k, img.height * k);
      if (cv.parentNode.classList.contains("off")) { g.globalCompositeOperation = "source-in"; g.fillStyle = "rgba(140,130,170,.5)"; g.fillRect(0, 0, 96, 96); }
    });
  }

  /* ----- Trang vào khu ----- */
  const seg = (key, opts, cur) => `<div class="row wrap" role="group">${Object.entries(opts).map(([k, l]) => `<button class="chip" data-set="${key}" data-v="${k}" aria-pressed="${k === cur}">${l}</button>`).join("")}</div>`;
  function view(root, id) {
    stop();
    if (id === "collection") return collection(root);
    const saved = F.load();
    if (id === "play") return saved ? play(root, saved, false) : cfg.start(root);
    JP.timer.set(null);
    const ja = S.settings[cfg.jaKey] || "auto", pl = P.play(), n = F.best(), got = F.progress(), h = cfg.hero;
    root.innerHTML = `<nav class="crumb"><a href="#adventure">Piggy Adventure</a> › ${cfg.name}</nav>
      <section class="fr-hero ${cfg.route}"><canvas id="frHero" width="224" height="224" aria-hidden="true"></canvas><div><h1>${h.title}</h1><p class="jp" lang="ja">${h.ja}</p><p class="small">${h.text}</p><p>${P.starRow(n)}</p></div></section>
      <div class="row wrap">${saved ? `<button class="btn primary" id="frResume">Chơi tiếp (${cfg.resume(saved)})</button><button class="btn" id="frNew">Chơi lượt mới</button>` : `<button class="btn primary" id="frNew">${h.enter}</button>`}<a class="btn" href="#${cfg.route}/collection">Bộ sưu tập ${got.have}/${got.total}</a></div>
      <p class="muted small">${h.stars}</p>
      <section class="card"><p class="eyebrow">Độ khó tiếng Nhật</p>${seg(cfg.jaKey, cfg.ja, ja)}<p class="eyebrow">Độ khó điều khiển</p>${seg("advPlay", P.PLAY, pl)}
        <p class="muted small">${h.note} Ví xu Piggy dùng chung: ${P.wallet.balance()} xu.</p></section>${cfg.menuExtra ? cfg.menuExtra() : ""}`;
    u.$$("[data-set]", root).forEach(b => b.onclick = () => { S.setSetting(b.dataset.set, b.dataset.v); u.$$(`[data-set="${b.dataset.set}"]`, root).forEach(x => x.setAttribute("aria-pressed", x === b)); });
    u.$("#frNew", root).onclick = e => { const b = e.currentTarget; if (saved && b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Xác nhận bỏ lượt đang dở"; return; } cfg.start(root); };
    const r = u.$("#frResume", root); if (r) r.onclick = () => play(root, saved, false);
    const hero = u.$("#frHero", root).getContext("2d"); hero.scale(224 / 240, 224 / 240); A.mochi(hero, {gear: !cfg.heroLook, ...cfg.heroLook, arms: [[-26, -40], [30, -38]], eyes: "happy", mouth: "open"});
  }
  return {play, stop, view, collection, running: () => !!run, get: () => run};
};
