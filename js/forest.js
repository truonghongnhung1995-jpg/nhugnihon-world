/* Hiragana Forest: luật chơi tách khỏi phần vẽ. Chạy, nhảy, nhặt đồ không tạo bằng chứng học.
   Bằng chứng học chỉ ghi ở lần chọn đầu của mỗi yêu cầu (đá, cầu, nhiệm vụ phụ), mang mã sự kiện cố định theo lượt
   chơi nên không ghi trùng. Điều khiển nhân vật, cách học, nhiệm vụ và ví xu là phần dùng chung. */
JP.forest = (() => {
  const u = JP.u, C = JP.C, S = JP.S, D = JP.data.forest, L = JP.learn, Q = JP.quest, W = JP.piggy.wallet;
  const SAVE = "jp-forest", AREA = "forest";
  const PLAY = {relax: {label: "Thư giãn", speed: 200, g: 1350, jump: 545, move: 0.75}, normal: {label: "Bình thường", speed: 215, g: 1500, jump: 565, move: 1}, hard: {label: "Thử thách", speed: 235, g: 1600, jump: 580, move: 1.15}};
  const kana = ch => C.kana[ch];
  const {seeded, shuffle, kanaView, heard} = JP.area, store = JP.area.store(SAVE);
  /* ----- Bề mặt tại một thời điểm ----- */
  const wide = w => (w.assist ? 26 : 0);
  function moverAt(w, m, t) {
    const [name, x, y, width, dx, dy, T0, phase0] = m, over = (D.variants[w.variant || 0] || {})[name], T = over ? over[0] : T0, phase = over ? over[1] : phase0;
    const period = T / (PLAY[w.play].move * (w.assist ? 0.75 : 1)), k = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / period + phase));
    return {n: name, x0: x + dx * k - wide(w) / 2, x1: x + dx * k + width + wide(w) / 2, y: y + dy * k, kind: "mover"};
  }
  const flat = (w, n, x, y, width, kind, hidden) => ({n, x0: x - wide(w) / 2, x1: x + width + wide(w) / 2, y, kind, hidden: !!hidden});
  function surfaces(w, t = w.t) {
    const list = D.ground.map(([n, x0, x1, y]) => ({n, x0, x1, y, solid: true, kind: "ground"}))
      .concat(D.plats.map(([n, x, y, width, kind, hidden]) => flat(w, n, x, y, width, kind, hidden)))
      .concat(D.gated.filter(g => (w.sw || {})[g[5]]).map(([n, x, y, width, kind]) => flat(w, n, x, y, width, kind)))
      .concat(D.movers.map(m => moverAt(w, m, t)));
    if (w.bridge.placed) { const b = D.bridge, len = (b.x1 - b.x0) / b.parts; list.push({n: "bridge", x0: b.x0 - 6, x1: b.x0 + len * w.bridge.placed + (w.bridge.placed === b.parts ? 6 : 0), y: D.base, solid: false, kind: "light"}); }
    return list;
  }
  const groundY = name => { const g = D.ground.find(q => q[0] === name); if (g) return g[3]; const p = D.plats.concat(D.gated).find(q => q[0] === name); if (p) return p[2]; const m = D.movers.find(q => q[0] === name); return m ? m[2] : D.base; };
  const ctl = JP.platformer({D, PLAY, surfaces, rush: (w, target) => w.bridge.placed === D.bridge.parts && (target === D.goal[1] || w.p.on === "bridge")});
  const {PW, PH, STEP} = ctl;

  /* ----- Chọn ba chữ: người mới dùng あ い う; người đã học ưu tiên chữ đến hạn, hay sai, dễ nhầm, và đổi giữa các lượt ----- */
  const basicKana = () => C.kanaList.filter(k => k.script === "hira" && k.group !== "ext" && k.group !== "yoon" && k.ch.length === 1);
  function chooseSet(rnd = Math.random, last = []) {
    const have = basicKana().filter(k => JP.srs.card(k.id) || L.stage(k.id) > 0);
    if (have.length < 3) return D.starters.slice();
    const ranked = L.priority(have, rnd, last);
    const pals = ranked.slice(0, 2).flatMap(k => C.confusables.filter(g => g.chars.includes(k.ch)).flatMap(g => g.chars)).map(kana).filter(k => k && have.includes(k));
    const out = [];
    ranked.slice(0, 2).concat(pals, ranked).forEach(k => { if (out.length < 3 && !out.some(x => kana(x).ro === k.ro)) out.push(k.ch); });
    return out.length === 3 ? out : D.starters.slice();
  }

  /* ----- Nội dung nhiệm vụ phụ theo trình độ: đọc từ và hiểu lời nhờ chỉ mở khi đã học đủ từ ----- */
  const learnedWords = () => C.vocabList.filter(v => /^[ぁ-ん]{2,3}$/.test(v.reading) && JP.srs.card(v.id));
  const learnedObjects = () => D.objects.filter(id => C.vocab[id] && JP.srs.card(id));
  const questOk = q => q.pick === "word" ? learnedWords().length >= 3 : q.pick === "object" ? learnedObjects().length >= 3 : true;
  const questDef = id => D.quests.find(q => q.id === id);
  function makeQuest(rnd, set, o) {
    const pool = D.quests.filter(questOk);
    let def = o.quest ? questDef(o.quest) : null;
    if (!def) { const fresh = pool.filter(q => q.id !== o.lastQuest); def = shuffle(fresh.length ? fresh : pool, rnd)[0]; }
    const q = {id: def.id, st: Q.create(def), items: [], signs: [], target: "", wrong: 0};
    if (def.items) q.items = shuffle(def.items, rnd).slice(0, 3).map(([s, x]) => ({s, x, got: false}));
    if (def.pick) {
      let values;
      if (def.pick === "kana") values = shuffle(set, rnd);
      else if (def.pick === "word") { const idx = JP.GC.skillIndex(); values = shuffle(learnedWords(), rnd).sort((a, b) => JP.GC.tier(a.id, idx) - JP.GC.tier(b.id, idx)).slice(0, 3).map(v => v.id); }
      else values = shuffle(learnedObjects(), rnd).slice(0, 3);
      q.target = values[Math.floor(rnd() * values.length)];
      const spots = shuffle(def.signs, rnd).slice(0, 3); values = shuffle(values, rnd);
      q.signs = spots.map(([s, x], i) => ({s, x, v: values[i]}));
    }
    return q;
  }
  /* ----- Đồ ẩn trong rừng: ưu tiên món chưa có; đủ bộ rồi thì chỉ còn xu và pha lê ----- */
  function makeItems(rnd, butterfly) {
    const missing = kind => shuffle(D.collection[kind].filter(c => !Q.found(AREA, c[0])), rnd);
    const place = (id, kind, [s, x], extra) => Object.assign({id, kind, s, x, y: groundY(s) - 30, got: false}, extra);
    const used = [], take = spots => { const free = shuffle(spots, rnd).find(p => !used.some(q => q[0] === p[0] && Math.abs(q[1] - p[1]) < 30)); used.push(free); return free; };
    const out = missing("shard").slice(0, 2).map(c => place(c[0], "shard", take(D.shardSpots)));
    missing("scroll").slice(0, 1).forEach(c => out.push(place(c[0], "scroll", take(D.scrollSpots))));
    for (let i = 0; i < 3; i++) out.push(place("x" + i, "crystal", take(D.crystalSpots)));
    const end = D.butterfly[butterfly].end, sp = missing("special")[0];
    out.push(place(sp ? sp[0] : "x9", sp ? "special" : "crystal", end, {fly: true}));
    return out;
  }

  /* ----- Tạo lượt chơi ----- */
  function create(o = {}) {
    const seed = o.seed || 1 + Math.floor(Math.random() * 2147483000), rnd = seeded(seed); for (let i = 0; i < 4; i++) rnd();
    const set = o.set || chooseSet(rnd, o.lastSet), targets = shuffle(set, rnd), play = PLAY[o.play] ? o.play : "normal";
    const zones = D.zones.map((z, i) => {
      const spots = shuffle(z.spots, rnd).slice(0, 3), chars = shuffle(set, rnd);
      return {id: z.id, target: targets[i], stones: spots.map(([s, x], k) => ({s, x, ch: chars[k]})), got: false, wrong: 0, seen: false};
    });
    const coins = D.coins.flat().concat(D.coinsAlt.flatMap(a => a[Math.floor(rnd() * a.length)])).map(([x, y]) => ({x, y, got: false}));
    const run = "f" + seed.toString(36) + "-" + (o.stamp || Date.now().toString(36));
    const cp = D.checkpoints[0], butterfly = o.butterfly !== undefined ? o.butterfly : Math.floor(rnd() * D.butterfly.length);
    const variant = o.variant !== undefined ? o.variant : Math.floor(rnd() * D.variants.length), weather = o.weather || D.weather[Math.floor(rnd() * D.weather.length)];
    return {v: 2, run, seed, set, play, ja: o.ja || "auto", assist: play === "relax", variant, weather, zones, coins, chest: false, secret: false, cp: 0, lit: [0], sw: {},
      items: makeItems(rnd, butterfly), fly: {path: butterfly, i: 0, there: false}, quest: makeQuest(rnd, set, o),
      bridge: {order: shuffle(set, rnd), plinths: shuffle([0, 1, 2], rnd), placed: 0, wrong: 0}, tablet: false,
      traces: {}, base: {}, heard: {}, mute: false,
      stats: {falls: 0, fallsHere: 0, wrong: 0, time: 0}, t: 0, done: false, rewarded: false,
      p: {x: cp[0], y: groundY(cp[1]) - PH, vx: 0, vy: 0, face: 1, on: cp[1], coyote: 0, buffer: 0, land: 0, cheer: 0}};
  }

  const npcAt = w => w.quest ? Object.entries(questDef(w.quest.id).npcs).map(([id, [s, x]]) => ({id, s, x})) : [{id: "momo", s: "g0", x: 520}, {id: "kuri", s: "g4", x: 4230}];
  const qStep = w => w.quest ? Q.current(questDef(w.quest.id), w.quest.st) : null;
  const questLabel = w => w.quest ? Q.label(questDef(w.quest.id), w.quest.st) : "";
  function questEvent(w, ev) {
    if (!w.quest) return [];
    const def = questDef(w.quest.id), r = Q.event(def, w.quest.st, ev); if (!r) return [];
    const out = [{type: "quest", advanced: r.advanced, done: !!r.done, label: questLabel(w), count: r.count, n: r.n}];
    /* nơi cần khám phá đã tới từ trước thì tính luôn */
    const next = qStep(w);
    if (next && next.type === "flag" && w[next.flag]) out.push(...questEvent(w, {type: "flag", flag: next.flag}));
    return out;
  }

  /* ----- Một bước thời gian ----- */
  function step(w, input, dt = STEP) {
    if (w.done) return [];
    const p = w.p, ev = ctl.move(w, p, input, w.t, dt); w.t += dt; w.stats.time += dt;
    const cx = p.x + PW / 2, cy = p.y + PH / 2;
    w.coins.forEach(c => { if (!c.got && Math.abs(c.x - cx) < 26 && Math.abs(c.y - cy) < 32) { c.got = true; ev.push({type: "coin", x: c.x, y: c.y}); } });
    w.items.forEach(it => {
      if (it.got || (it.fly && !w.fly.there) || Math.abs(it.x - cx) > 28 || Math.abs(it.y - cy) > 40) return;
      it.got = true; p.cheer = 0.5;
      const isNew = it.kind !== "crystal" && Q.find(AREA, it.id);
      if (it.kind === "scroll") { const c = D.collection.scroll.find(q => q[0] === it.id); L.expose(w, AREA, c[1]); }
      ev.push({type: "item", kind: it.kind, id: it.id, x: it.x, y: it.y, isNew});
    });
    /* bướm vàng bay trước, đậu đợi; không có đồng hồ */
    if (!w.fly.there) { const pts = D.butterfly[w.fly.path].pts, [bx, by] = pts[w.fly.i]; if (Math.abs(bx - cx) < 105 && Math.abs(by - cy) < 170) { w.fly.i++; if (w.fly.i >= pts.length) { w.fly.i = pts.length - 1; w.fly.there = true; ev.push({type: "butterfly-end"}); } else ev.push({type: "butterfly"}); } }
    const s = qStep(w);
    if (s && s.type === "collect") w.quest.items.forEach(it => { if (!it.got && Math.abs(it.x - cx) < 26 && Math.abs(groundY(it.s) - 22 - cy) < 36) { it.got = true; p.cheer = 0.4; ev.push({type: "quest-item", x: it.x, y: groundY(it.s) - 22}, ...questEvent(w, {type: "collect", item: s.item})); } });
    D.checkpoints.forEach(([x, name], i) => { if (i !== 1 && !w.lit.includes(i) && p.on === name && cx > x - 20) { w.lit.push(i); w.cp = i; w.stats.fallsHere = 0; ev.push({type: "checkpoint", i}); } });
    w.zones.forEach((z, i) => { if (!z.seen && !z.got && cx > D.zones[i].from && cx < D.zones[i].from + 700) { z.seen = true; ev.push({type: "zone", i}); } });
    const [wx0, wx1] = D.waterfall; if (!w.secret && ((cx > wx0 && cx < wx1 && p.y + PH < 395) || /^s\d/.test(p.on))) { w.secret = true; ev.push({type: "secret"}, ...questEvent(w, {type: "flag", flag: "secret"})); }
    if (p.y > ctl.FALL) {
      const [x, name] = D.checkpoints[w.cp]; Object.assign(p, {x, y: groundY(name) - PH, vx: 0, vy: 0, on: name});
      w.stats.falls++; w.stats.fallsHere++; ev.push({type: "respawn"});
      if (w.stats.fallsHere >= 3 && !w.assist) ev.push({type: "offer-assist"});
    }
    if (w.bridge.placed === D.bridge.parts && p.on === D.goal[1] && cx > D.goal[0] - 20) ev.push(...finish(w));
    return ev;
  }

  /* ----- Yêu cầu tiếng Nhật hiện tại. Mức hỏi lấy theo trình độ trước lần chọn đầu và giữ nguyên trong yêu cầu đó ----- */
  const askFor = JP.area.askFor, force = JP.area.force;  function questRequest(w, voice) {
    const s = qStep(w); if (!s || s.type !== "pick") return null;
    const def = questDef(w.quest.id), n = w.quest.wrong;
    if (def.pick === "kana") { const a = askFor(w, "q", kana(w.quest.target).id, n, voice); return kanaView(a, {slot: "q", label: "Tấm ký hiệu"}); }
    const v = C.vocab[w.quest.target], relax = w.play === "relax", help = n >= 2 || (relax && n >= 1) ? 2 : n ? 1 : 0, can = !!voice && !w.mute;
    if (def.pick === "word") return {slot: "q", id: v.id, say: v.reading, kind: "word", support: help, show: {glyph: help >= 2}, label: "Tìm biển ghi", text: v.vi, glyph: help >= 2 ? v.reading : "", ro: help >= 1 ? v.ro : "", audio: can};
    const ja = v.reading + "を ください。";
    return {slot: "q", id: v.id, say: ja, kind: "apply", support: help, show: {glyph: false}, label: "Momo nhờ", text: can && !help && L.stage(v.id) >= 2 && force(w) === "listen" ? "" : ja, glyph: "", ro: help >= 1 ? v.ro + " o kudasai" : "", vi: help >= 2 ? "Cho mình xin " + v.vi : "", audio: can};
  }
  function request(w, voice) {
    const cx = w.p.x + PW / 2;
    const s = qStep(w);
    if (s && s.type === "pick" && w.quest.signs.some(q => q.s === w.p.on && Math.abs(q.x - cx) < 110)) return questRequest(w, voice);
    if (cx > D.altar[0] - 260 && w.zones.every(z => z.got) && w.bridge.placed < 3) {
      const slot = "b" + w.bridge.placed, ch = w.bridge.order[w.bridge.placed], a = askFor(w, slot, kana(ch).id, w.bridge.wrong, voice, true);
      return kanaView(a, {slot, bridge: true, label: a.kind === "recall" ? "Đọc chữ này" : "Cầu ánh sáng"});
    }
    const here = D.zones.reduce((acc, z, i) => cx >= z.from - 20 ? i : acc, -1), z = here >= 0 && !w.zones[here].got ? w.zones[here] : null;
    if (!z || !z.seen) return null;
    return kanaView(askFor(w, "z" + here, kana(z.target).id, z.wrong, voice), {slot: "z" + here, zone: here, label: "Đá ngôn ngữ " + (here + 1)});
  }
  /* ----- Tương tác: chỉ khi đứng gần và chủ động bấm ----- */
  function near(w) {
    const p = w.p; if (w.done || !p.on) return null;
    const cx = p.x + PW / 2, at = (x, s, r = 38) => p.on === s && Math.abs(cx - x) < r;
    if (at(D.tablet[0], D.tablet[1])) return {type: "tablet", label: "Đọc bia đá", x: D.tablet[0]};
    if (!w.lit.includes(1) && at(D.checkpoints[1][0], D.checkpoints[1][1])) return {type: "lantern", label: "Thắp đèn", x: D.checkpoints[1][0]};
    for (const sw of D.switches) if (!w.sw[sw.id] && at(sw.at[1], sw.at[0], 30)) return {type: "switch", label: "Gạt công tắc", id: sw.id, x: sw.at[1]};
    for (const n of npcAt(w)) if (at(n.x, n.s, 36)) return {type: "npc", label: "Nói chuyện với " + D.npcNames[n.id], npc: n.id, x: n.x};
    const s = qStep(w);
    if (s && s.type === "pick") { const k = w.quest.signs.findIndex(q => at(q.x, q.s, 32)); if (k >= 0) return {type: "sign", label: "Chọn cái này", k, x: w.quest.signs[k].x}; }
    for (let i = 0; i < w.zones.length; i++) { const z = w.zones[i]; if (z.got) continue; const k = z.stones.findIndex(q => at(q.x, q.s, 34)); if (k >= 0) return {type: "stone", label: "Chọn viên đá", zone: i, k, x: z.stones[k].x}; }
    if (!w.chest && at(D.chest[0], D.chest[1])) return {type: "chest", label: "Mở rương", x: D.chest[0]};
    if (w.bridge.placed < 3 && w.zones.every(z => z.got)) {
      const r = request(w, false), recall = r && r.bridge && r.kind === "recall";
      if (!recall) { const k = D.plinths.findIndex(([x, q]) => at(x, q, 30)); if (k >= 0 && !w.bridge.order.slice(0, w.bridge.placed).includes(w.set[w.bridge.plinths[k]])) return {type: "plinth", label: "Đặt viên đá này", k, x: D.plinths[k][0]}; }
      if (at(D.altar[0], D.altar[1])) return {type: "altar", label: recall ? "Đọc chữ trên bàn đá" : "Nghe bàn đá", x: D.altar[0], recall};
    }
    if (w.bridge.placed < 3 && at(D.altar[0], D.altar[1])) return {type: "altar", label: "Nghe bàn đá", x: D.altar[0]};
    return null;
  }
  const judge = (w, r, picked, correct, ok) => JP.area.judge(w, AREA, r, picked, correct, ok);  function expose(w) { w.set.forEach(ch => L.expose(w, AREA, kana(ch).id)); }
  function placeBridge(w, pick) { const b = w.bridge; b.placed++; b.wrong = 0; w.p.cheer = 0.7; return [{type: "bridge", part: b.placed, ch: pick}]; }
  function act(w, voice) {
    const n = near(w); if (!n) return [];
    if (n.type === "tablet") { w.tablet = true; expose(w); return [{type: "tablet"}]; }
    if (n.type === "lantern") { w.lit.push(1); w.cp = 1; return [{type: "checkpoint", i: 1}]; }
    if (n.type === "switch") { w.sw[n.id] = true; w.p.cheer = 0.6; return [{type: "switch", id: n.id, x: n.x, text: D.switches.find(s => s.id === n.id).say}]; }
    if (n.type === "npc") {
      const s = qStep(w), mine = s && (s.type === "talk" || s.type === "give") && s.npc === n.npc;
      const text = mine ? s.say : s && s.npc ? `${D.npcNames[s.npc]} đang cần bạn đấy.` : w.quest && w.quest.st.done ? "Cảm ơn bạn đã giúp!" : "Chúc bạn đi rừng vui vẻ!";
      return [{type: "npc", npc: n.npc, text, mine: !!mine, x: n.x}, ...(mine ? questEvent(w, {type: "talk", npc: n.npc}) : [])];
    }
    if (n.type === "sign") {
      const r = questRequest(w, voice), s = w.quest.signs[n.k], ok = s.v === w.quest.target, def = questDef(w.quest.id);
      const name = v => def.pick === "kana" ? v : C.vocab[v].reading;
      judge(w, r, name(s.v), name(w.quest.target), ok);
      if (!ok) { w.quest.wrong++; return [{type: "wrong", picked: name(s.v), quest: true, ro: def.pick === "kana" ? kana(s.v).ro : C.vocab[s.v].vi}]; }
      w.quest.signs = []; w.p.cheer = 0.8; return [{type: "picked", name: name(s.v), x: n.x}, ...questEvent(w, {type: "pick"})];
    }
    if (n.type === "stone") {
      const z = w.zones[n.zone], pick = z.stones[n.k].ch, ok = pick === z.target;
      z.seen = true; const r = kanaView(askFor(w, "z" + n.zone, kana(z.target).id, z.wrong, voice), {slot: "z" + n.zone});
      judge(w, r, pick, z.target, ok);
      if (!ok) { z.wrong++; return [{type: "wrong", picked: pick, target: z.target, ro: kana(pick).ro}]; }
      z.got = true; w.p.cheer = 0.9; return [{type: "stone", ch: pick, zone: n.zone, x: n.x, count: w.zones.filter(q => q.got).length}];
    }
    if (n.type === "chest") { w.chest = true; w.p.cheer = 1; return [{type: "chest", x: n.x}]; }
    if (n.type === "altar") return [{type: "altar", recall: !!n.recall, missing: w.zones.filter(z => !z.got).length}];
    const b = w.bridge, target = b.order[b.placed], pick = w.set[b.plinths[n.k]], ok = pick === target, slot = "b" + b.placed;
    const r = kanaView(askFor(w, slot, kana(target).id, b.wrong, voice, true), {slot});
    judge(w, r, pick, target, ok);
    if (!ok) { b.wrong++; return [{type: "wrong", picked: pick, target, ro: kana(pick).ro}]; }
    return placeBridge(w, pick);
  }
  /* Tự nhớ: gõ cách đọc bằng chữ Latinh (gõ lại kana đang hiện không được tính) */
  function answer(w, text, voice) {
    const r = request(w, voice); if (!r || r.kind !== "recall" || !w.bridge || w.p.x + PW / 2 < D.altar[0] - 60) return [];
    const t = String(text || "").trim().toLowerCase(); if (!/^[a-z]+$/.test(t)) return [{type: "type-help"}];
    const ok = t === kana(r.ch).ro || JP.GC.romaToKana(t, false) === r.ch;
    judge(w, r, t, kana(r.ch).ro, ok);
    if (!ok) { w.bridge.wrong++; return [{type: "wrong", picked: t, target: r.ch, typed: true}]; }
    return placeBridge(w, r.ch);
  }

  /* ----- Hoàn thành và phần thưởng. Sao là kết quả chơi: không trừ vì trả lời sai tiếng Nhật ----- */
  const collected = JP.area.collected;  const questDone = w => !!(w.quest && w.quest.st.done);
  const goals = w => [["Thắp lại cây cầu", w.bridge.placed === 3], ["Tìm kho báu bí mật", w.chest], ["Làm xong nhiệm vụ phụ", questDone(w)]];
  const stars = w => goals(w).filter(g => g[1]).length;
  function reward(w) {
    const crystals = w.items.filter(i => i.kind === "crystal" && i.got).length;
    const coins = collected(w) + 10 + (w.chest ? 15 : 0) + (questDone(w) ? 10 : 0) + crystals * 3;
    const r = JP.area.reward(w, AREA, coins, {score: stars(w), chest: w.chest, quest: questDone(w)});
    if (!r.again && w.chest) W.grant("bloom", AREA);
    return Object.assign(r, {crystals});
  }  function finish(w) { if (w.done) return []; w.done = true; const r = reward(w); w.rewarded = true; return [Object.assign({type: "win", stars: stars(w)}, r)]; }
  const catalog = () => ["shard", "scroll", "special"].flatMap(kind => D.collection[kind].map(c => ({id: c[0], kind, c})));
  const progress = () => Q.progress(AREA, catalog());

  /* ----- Lưu: giữ điểm hồi sinh, đồ đã nhặt, rương, cầu, nhiệm vụ. Vào lại đứng ở điểm hồi sinh gần nhất ----- */
  const save = store.save;
  /* Lượt lưu dở từ bản 1.23.0: giữ nguyên đá, xu, rương, cầu; lượt đó không thêm nhiệm vụ phụ */
  function upgrade(w) {
    Object.assign(w, {v: 2, ja: w.ja || "auto", variant: 0, weather: "sun", sw: {}, items: [], fly: {path: 0, i: 0, there: false}, quest: null, traces: {}, base: {}, heard: {}, mute: false});
    w.bridge.wrong = w.bridge.wrong || 0;
    return w;
  }
  function load() {
    try {
      let w = store.read();
      if (!w || (w.v !== 1 && w.v !== 2) || !PLAY[w.play] || !Array.isArray(w.zones) || w.zones.length !== 3 || !w.set.every(kana) || !D.checkpoints[w.cp] || !Array.isArray(w.coins)) return null;
      if (w.v === 1) w = upgrade(w);
      if (w.quest && !questDef(w.quest.id)) w.quest = null;
      const [x, s] = D.checkpoints[w.cp]; Object.assign(w.p, {x, y: groundY(s) - PH, vx: 0, vy: 0, on: s, buffer: 0, coyote: 0});
      w.heard = {}; w.mute = false;
      return w;
    } catch (e) { return null; }
  }
  const best = () => JP.area.best(AREA);

  /* ----- Chơi tự động (kiểm thử, quay video): chỉ dùng đúng các nút như người chơi -----
     o: {wrongFirst, secret, quest, switches, items} (mặc định làm hết, trừ khi đặt false) */
  function plan(w, o = {}) {
    const steps = [], add = (x, list) => steps.push([x, list]);
    add(D.tablet[0], [["g0", D.tablet[0], "act"]]);
    if (!w.lit.includes(1)) add(D.checkpoints[1][0], [["g1", D.checkpoints[1][0], "act"]]);
    if (o.switches !== false) D.switches.filter(s => !w.sw[s.id]).forEach(s => add(s.at[1], [[s.at[0], s.at[1], "act"]]));
    w.zones.forEach((z, i) => { if (z.got) return; const good = z.stones.find(s => s.ch === z.target), bad = z.stones.find(s => s.ch !== z.target); add(good.x, (o.wrongFirst && i === 0 ? [[bad.s, bad.x, "act"]] : []).concat([[good.s, good.x, "act"]])); });
    if (o.secret !== false && !w.chest) add(D.chest[0], [["s4", D.chest[0], "act"], ["g3", 3860, ""]]);
    const gated = s => D.gated.some(g => g[0] === s);
    if (o.items !== false) w.items.filter(it => o.switches !== false || !gated(it.s)).forEach(it => add(it.fly ? D.butterfly[w.fly.path].end[1] + 1 : it.x, [[it.s, it.x, ""]]));
    if (w.quest && o.quest !== false) {
      const def = questDef(w.quest.id), npc = id => def.npcs[id];
      def.steps.forEach((s, i) => {
        if (s.type === "talk") add(npc(s.npc)[1], [[npc(s.npc)[0], npc(s.npc)[1], "act"]]);
        if (s.type === "collect") w.quest.items.forEach(it => add(it.x, [[it.s, it.x, ""]]));
        if (s.type === "pick") { const good = w.quest.signs.find(q => q.v === w.quest.target), bad = w.quest.signs.find(q => q.v !== w.quest.target), x = Math.max(...w.quest.signs.map(q => q.x)); add(x, (o.wrongFirst ? [[bad.s, bad.x, "act"]] : []).concat([[good.s, good.x, "act"]])); }
        if (s.type === "give") add(npc(s.npc)[1] + 2, [[npc(s.npc)[0], npc(s.npc)[1], "act"]]);
      });
    }
    /* đường trên cao chỉ lên được bằng nấm từ phía trái: lùi về trước nấm rồi mới leo */
    const high = ["c2", "h1", "h3", "mh"], up = list => high.includes(list[0][0]) ? [["g6", D.checkpoints[5][0] + 15, ""]].concat(list) : list;
    const out = steps.sort((a, b) => a[0] - b[0]).flatMap(s => up(s[1]));
    [0, 1, 2].forEach(i => out.push(["g6", i, "bridge"]));
    out.push(["g7", D.goal[0] + 30, ""]);
    return out;
  }
  /* Trình chơi tự động: mỗi lần gọi trả về {input} hoặc {do: "act"} hoặc {do: "type", text}; hết kế hoạch thì đi phải */
  function pilot(w, o = {}) {
    const steps = plan(w, o); let i = 0;
    const next = () => {
      if (i >= steps.length) return {input: {right: true, held: true}};
      let [s, x, a] = steps[i], typed = false;
      if (a === "bridge") {
        if (w.bridge.placed > x) { i++; w.hop = null; return next(); }
        const probe = Object.assign({}, w, {p: Object.assign({}, w.p, {x: D.altar[0] - PW / 2})}), r = request(probe, !!o.voice);
        if (r && r.kind === "recall") { typed = true; x = D.altar[0]; } else x = D.plinths[w.bridge.plinths.findIndex(k => w.set[k] === w.bridge.order[w.bridge.placed])][0];
        a = "act";
      }
      const input = ctl.travel(w, s, x);
      if (input) return {input};
      w.hop = null;
      if (steps[i][2] !== "bridge") i++;
      if (typed) return {do: "type", text: kana(w.bridge.order[w.bridge.placed]).ro, at: [s, x]};
      return a === "act" ? {do: "act", at: [s, x]} : next();
    };
    return {next, at: () => i, length: steps.length, steps};
  }

  return {PW, PH, STEP, PLAY, D, AREA, create, chooseSet, surfaces, moverAt, move: ctl.move, travel: ctl.travel, step, request, heard, near, act, answer, collected, stars, goals, reward, save, load, best, plan, pilot, groundY,
    npcAt, qStep, questDef, questLabel, questRequest, learnedWords, learnedObjects, catalog, progress};
})();
