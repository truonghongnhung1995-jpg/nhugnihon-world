/* Kanji Mountain: luật chơi. Dùng lại bộ điều khiển nhân vật, lõi luật khu (JP.area), học và bằng chứng (JP.learn),
   nhiệm vụ, bộ sưu tập, ví xu. Phần mới: leo núi và gió (JP.climb), bia đá, ghép thành phần, thứ tự nét, thử thách đền. */
JP.mountain = (() => {
  const u = JP.u, C = JP.C, S = JP.S, D = JP.data.mountain, L = JP.learn, Q = JP.quest, W = JP.piggy.wallet, K = JP.area, Water = JP.water, KP = JP.kanjiPath;
  const AREA = "mountain", store = K.store("jp-mountain");
  const PLAY = {relax: {label: "Thư giãn", speed: 200, g: 1350, jump: 545, move: 0.72}, normal: {label: "Bình thường", speed: 215, g: 1500, jump: 565, move: 1}, hard: {label: "Thử thách", speed: 235, g: 1600, jump: 580, move: 1.15}};
  const {seeded, shuffle, collected} = K;
  const kanji = ch => C.kanji[ch], kid = KP.id;
  const FALL_LIMIT = 340;

  /* ----- Bề mặt ----- */
  function surfaces(w, t = w.t) {
    const wide = w.assist ? 26 : 0, speed = PLAY[w.play].move * (w.assist ? 0.75 : 1);
    return D.ground.map(([n, x0, x1, y]) => ({n, x0, x1, y, solid: true, kind: "ground"}))
      .concat(D.plats.map(([n, x, y, width, kind]) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y, kind})))
      .concat(D.drift.map(d => Water.drift(d, t, speed, wide)))
      .concat(D.lifts.map(d => climber.lift(d, t, speed, wide)));
  }
  const opened = (w, need) => need === "stone" ? !!(w.puzzles[0] && w.puzzles[0].got) : !!(w.sw || {})[need];
  const base = JP.platformer({D, PLAY, surfaces, fall: 2640});
  const climber = JP.climb({D, ctl: base, surfaces, open: opened});
  const {PW, PH, STEP} = base;
  const groundY = name => { const g = D.ground.find(q => q[0] === name); if (g) return g[3]; const p = D.plats.find(q => q[0] === name) || D.drift.find(q => q[0] === name) || D.lifts.find(q => q[0] === name); return p ? p[2] : D.base; };
  const section = (x, y) => { const s = D.shrineArea; if (x < s.x1 && y > s.y0 && y < s.y1) return 4; return D.sections.findIndex(q => y > q[0]); };
  const sectionName = i => i === 4 ? [D.shrineArea.name, D.shrineArea.vi] : i < 0 ? ["", ""] : [D.sections[i][1], D.sections[i][2]];

  /* ----- Ba câu đố lấy mảnh năng lượng ----- */
  const forgeSpec = (ch, rnd) => {
    const f = D.forge[ch]; if (!f) return null;
    const extra = shuffle(D.distractParts.filter(c => !f.parts.includes(c) && c !== ch), rnd).slice(0, 2);
    return {ch, parts: f.parts.slice(), layout: f.layout, note: f.note || "", pieces: shuffle(f.parts.concat(extra), rnd)};
  };
  const strokeOk = ch => { const s = KP.strokes(ch); return !!s && s.length >= 2 && s.length <= 8; };
  const otherKanji = (ch, set, rnd, n = 2) => {
    const out = shuffle(set.filter(c => c !== ch), rnd);
    shuffle(KP.introduced().map(k => k.ch).concat(D.starters, KP.curriculum().slice(0, 12)), rnd).forEach(c => { if (c !== ch && !out.includes(c)) out.push(c); });
    return out.filter(c => kanji(c).vi !== kanji(ch).vi).slice(0, n);
  };
  function makePuzzle(def, type, rnd, set, target) {
    const spots = shuffle(def.spots, rnd), place = values => shuffle(values, rnd).map((v, i) => ({s: spots[i][0], x: spots[i][1], v, used: false}));
    const p = {id: def.id, type, target, got: false, wrong: 0, seen: false, pos: 0, spots: []};
    if (type === "similar") {
      const g = KP.similar(target); if (!g) return makePuzzle(def, "meaning", rnd, set, target);
      const options = [target].concat(shuffle(g.chars.filter(c => c !== target), rnd)).slice(0, 3);
      otherKanji(target, set, rnd, 3).forEach(c => { if (options.length < 3 && !options.includes(c)) options.push(c); });
      p.why = g.why; p.spots = place(options);
    } else if (type === "meaning") p.spots = place([target].concat(otherKanji(target, set, rnd)));
    else if (type === "listen" || type === "read") {
      const word = type === "listen" ? KP.wordsFor(target).find(x => x.w === target) : KP.pickWord(target, rnd);
      if (!word) return makePuzzle(def, "meaning", rnd, set, target);
      p.word = word;
      p.spots = type === "listen" ? place([target].concat(otherKanji(target, set, rnd))) : place([word.r].concat(KP.wrongReadings(word, rnd)));
    } else if (type === "sentence") {
      const w = KP.sentenceFor(target, rnd); if (!w) return makePuzzle(def, "meaning", rnd, set, target);
      p.word = {id: w.id, w: w.ex.jp, r: w.ex.say, vi: w.ex.vi, html: w.ex.raw}; p.options = shuffle([target].concat(otherKanji(target, set, rnd)), rnd);
    } else if (type === "forge") {
      const f = forgeSpec(target, rnd); if (!f) return makePuzzle(def, "order", rnd, set, target);
      Object.assign(p, {forge: f});
    } else if (type === "order") {
      if (!strokeOk(target)) { const alt = set.concat(D.starters).find(strokeOk); return makePuzzle(def, "order", rnd, set, alt); }
      p.total = KP.strokes(target).length; p.opts = null;
    } else if (type === "recall") { p.ask = rnd() < 0.5 ? "meaning" : "reading"; const word = KP.wordsFor(target).find(x => x.w === target); if (p.ask === "reading" && !word) p.ask = "meaning"; p.word = word || null; }
    return p;
  }
  /* chọn kiểu đố theo bậc của chữ và năng lực đang yếu; lượt trước được lùi xuống */
  function chooseTypes(rnd, set, o) {
    const weak = KP.weakness(), recent = [].concat(o.lastTypes || []), stage = ch => L.stage(kid(ch));
    const pickBy = list => list.map(([type, ch, score]) => [score - (recent.includes(type) ? 1.2 : 0) + rnd() * 1.4, type, ch]).sort((a, b) => b[0] - a[0])[0];
    const order = shuffle(set, rnd), used = [];
    const take = choice => { used.push(choice[2]); return {type: choice[1], target: choice[2]}; };
    const free = filter => { const list = order.filter(c => !used.includes(c) && filter(c)); return list.length ? list : order.filter(filter); };
    const first = [];
    free(() => true).slice(0, 3).forEach(c => { first.push(["meaning", c, 2]); if (o.voice !== false && stage(c) >= 1 && KP.wordsFor(c).some(x => x.w === c)) first.push(["listen", c, 1.6]); });
    free(c => stage(c) >= 2 && KP.similar(c)).slice(0, 2).forEach(c => first.push(["similar", c, 2.4 + (weak.shape || 0)]));
    const a = take(pickBy(first));
    const second = [];
    free(() => true).slice(0, 3).forEach(c => { second.push(["meaning", c, stage(c) === 0 ? 2.6 : 1.2 + (weak.meaning || 0)]); if (KP.pickWord(c, rnd)) second.push(["read", c, stage(c) >= 1 ? 2.4 + (weak.reading || 0) : 1]); if (stage(c) >= 2 && KP.sentenceFor(c, rnd)) second.push(["sentence", c, 2.2 + (weak.apply || 0)]); });
    const b = take(pickBy(second));
    const third = [];
    free(c => D.forge[c]).slice(0, 2).forEach(c => third.push(["forge", c, 2.6 + (weak.part || 0)]));
    free(strokeOk).slice(0, 2).forEach(c => third.push(["order", c, 2 + (weak.order || 0)]));
    free(c => stage(c) >= 3).slice(0, 2).forEach(c => third.push(["recall", c, 2.8 + (weak.recall || 0)]));
    const c = third.length ? take(pickBy(third)) : {type: "order", target: set[0]};
    return [a, b, c];
  }

  /* ----- Nhiệm vụ phụ ----- */
  const questDef = id => D.quests.find(q => q.id === id);
  const questOk = q => q.pick !== "kanji" || KP.introduced().length >= 3;
  const clash = (a, b) => a.giver === b.giver || (a.pick && b.pick) || (a.item && b.item) || Object.entries(a.npcs).some(([n, at]) => b.npcs[n] && String(b.npcs[n]) !== String(at));
  function makeQuests(rnd, set, o) {
    let defs;
    if (o.quests) defs = o.quests.map(questDef);
    else {
      const pool = shuffle(D.quests.filter(questOk), rnd).sort((a, b) => ((o.lastQuests || []).includes(a.id) ? 1 : 0) - ((o.lastQuests || []).includes(b.id) ? 1 : 0));
      defs = [pool[0]]; if (KP.introduced().length >= 3) { const second = pool.find(q => q !== pool[0] && !clash(pool[0], q)); if (second) defs.push(second); }
    }
    return defs.map(def => {
      const q = {id: def.id, st: Q.create(def), items: [], signs: [], target: "", wrong: 0};
      if (def.items) q.items = shuffle(def.items, rnd).slice(0, 3).map(([s, x]) => ({s, x, got: false}));
      if (def.pick) { q.target = set[Math.floor(rnd() * set.length)]; const values = shuffle([q.target].concat(otherKanji(q.target, set, rnd)), rnd); q.signs = shuffle(def.signs, rnd).slice(0, 3).map(([s, x], i) => ({s, x, v: values[i]})); }
      return q;
    });
  }
  function makeItems(rnd, guide) {
    const missing = kind => shuffle(D.collection[kind].filter(c => !Q.found(AREA, c[0])), rnd);
    const used = [], take = spots => { const free = shuffle(spots, rnd).find(p => !used.some(q => q[0] === p[0] && Math.abs(q[1] - p[1]) < 34)) || spots[0]; used.push(free); return free; };
    const place = (id, kind, [s, x], extra) => Object.assign({id, kind, s, x, y: groundY(s) - 30, got: false}, extra);
    const gifts = missing("treasure"), end = D.guideBird[guide].end;
    const out = gifts.slice(0, 2).map(c => place(c[0], "treasure", take(D.shardSpots)));
    missing("scroll").slice(0, 1).forEach(c => out.push(place(c[0], "scroll", take(D.scrollSpots))));
    for (let i = 0; i < 3; i++) out.push(place("x" + i, "crystal", take(D.crystalSpots)));
    out.push(place(gifts[2] ? gifts[2][0] : "x9", gifts[2] ? "treasure" : "crystal", end, {fly: true}));
    return out;
  }
  /* ghép chữ ở điện thờ: một công thức mỗi lượt; chữ ngoài N5 chỉ để khám phá, chữ N5 đã gặp thì ghi nhận thành phần */
  function makeForge(rnd, o) {
    const known = new Set(KP.introduced().map(k => k.ch));
    const pool = D.shrineForge.concat(Object.keys(D.forge).filter(c => known.has(c)).map(ch => ({ch, parts: D.forge[ch].parts, layout: D.forge[ch].layout, hv: kanji(ch).hv, vi: kanji(ch).vi, outside: false})));
    const r = o.forge ? pool.concat(Object.keys(D.forge).map(ch => ({ch, parts: D.forge[ch].parts, layout: D.forge[ch].layout, hv: kanji(ch).hv, vi: kanji(ch).vi, outside: false}))).find(x => x.ch === o.forge) : shuffle(pool, rnd).find(x => x.ch !== o.lastForge) || pool[0];
    const spots = [["sh", 76], ["sh2", 78], ["sh3", 184]];
    const extra = shuffle(D.distractParts.filter(c => !r.parts.includes(c) && c !== r.ch), rnd).slice(0, 4 - Math.min(r.parts.length, 3));
    return {ch: r.ch, parts: r.parts.slice(), layout: r.layout, hv: r.hv, vi: r.vi, outside: !!r.outside, filled: 0, wrong: 0, done: false, pieces: shuffle(r.parts.concat(extra), rnd), items: r.parts.map((part, i) => ({s: spots[i][0], x: spots[i][1], part, got: false}))};
  }

  function create(o = {}) {
    const seed = o.seed || 1 + Math.floor(Math.random() * 2147483000), rnd = seeded(seed); for (let i = 0; i < 4; i++) rnd();
    const set = o.set || KP.chooseSet(rnd, o.lastSet), play = PLAY[o.play] ? o.play : "normal";
    const types = o.types ? o.types.map((t, i) => ({type: t, target: (o.targets || [])[i] || set[i % set.length]})) : chooseTypes(rnd, set, o);
    const puzzles = D.puzzles.map((def, i) => makePuzzle(def, types[i].type, rnd, set, types[i].target));
    const coins = D.coins.flat().concat(D.coinsAlt.flatMap(a => a[Math.floor(rnd() * a.length)])).map(([x, y]) => ({x, y, got: false}));
    const guide = o.guide !== undefined ? o.guide : Math.floor(rnd() * D.guideBird.length), cp = D.checkpoints[0];
    return {v: 1, run: "m" + seed.toString(36) + "-" + (o.stamp || Date.now().toString(36)), seed, set, play, ja: o.ja || "auto", assist: play === "relax",
      weather: o.weather || D.weather[Math.floor(rnd() * D.weather.length)], sw: {}, puzzles, coins, forge: makeForge(rnd, o), chest: false, shrine: false, memory: false, intro: false, altar: false, gate: false,
      guard: {list: null, i: 0}, cp: 0, lit: [0], items: makeItems(rnd, guide), fly: {path: guide, i: 0, there: false}, quests: makeQuests(rnd, set, o),
      traces: {}, base: {}, heard: {}, abil: {}, mute: false, stats: {falls: 0, fallsHere: 0, wrong: 0, time: 0}, t: 0, done: false,
      p: {x: cp[0], y: groundY(cp[1]) - PH, vx: 0, vy: 0, face: 1, on: cp[1], coyote: 0, buffer: 0, land: 0, cheer: 0, climb: "", wind: false}};
  }

  const fragments = w => w.puzzles.filter(p => p.got).length;
  const qStep = q => Q.current(questDef(q.id), q.st);
  const npcAt = w => { const at = Object.assign({}, D.npcHome); w.quests.forEach(q => Object.assign(at, questDef(q.id).npcs)); return Object.entries(at).map(([id, [s, x]]) => ({id, s, x})); };
  function questEvent(w, q, ev) {
    const def = questDef(q.id), r = Q.event(def, q.st, ev); if (!r) return [];
    const out = [{type: "quest", advanced: r.advanced, done: !!r.done, id: q.id}];
    const next = qStep(q); if (next && next.type === "flag" && w[next.flag]) out.push(...questEvent(w, q, {type: "flag", flag: next.flag}));
    return out;
  }
  const flag = (w, name) => w.quests.flatMap(q => questEvent(w, q, {type: "flag", flag: name}));

  /* ----- Bước thời gian ----- */
  function step(w, input, dt = STEP) {
    if (w.done) return [];
    const p = w.p, ev = climber.move(w, p, input, w.t, dt); w.t += dt; w.stats.time += dt;
    /* cổng Torii trên đỉnh còn đóng thì không vào được đền */
    if (!w.gate && p.y + PH < D.plats.find(q => q[0] === "top")[2] + 8 && p.x < D.gate[0] + 14 && p.x > 40) { p.x = D.gate[0] + 14; p.vx = 0; }
    const cx = p.x + PW / 2, cy = p.y + PH / 2;
    w.coins.forEach(c => { if (!c.got && Math.abs(c.x - cx) < 26 && Math.abs(c.y - cy) < 32) { c.got = true; ev.push({type: "coin", x: c.x, y: c.y}); } });
    w.items.forEach(it => {
      if (it.got || (it.fly && !w.fly.there) || Math.abs(it.x - cx) > 28 || Math.abs(it.y - cy) > 40) return;
      it.got = true; p.cheer = 0.5;
      const isNew = it.kind !== "crystal" && Q.find(AREA, it.id);
      if (it.kind === "scroll") L.expose(w, AREA, D.collection.scroll.find(c => c[0] === it.id)[1]);
      ev.push({type: "item", kind: it.kind, id: it.id, x: it.x, y: it.y, isNew});
    });
    w.forge.items.forEach(it => { if (!it.got && Math.abs(it.x - cx) < 24 && Math.abs(groundY(it.s) - 24 - cy) < 36) { it.got = true; p.cheer = 0.4; ev.push({type: "part", part: it.part, x: it.x, y: groundY(it.s) - 24}); } });
    if (!w.fly.there) { const pts = D.guideBird[w.fly.path].pts, [bx, by] = pts[w.fly.i]; if (Math.abs(bx - cx) < 110 && Math.abs(by - cy) < 150) { w.fly.i++; if (w.fly.i >= pts.length) { w.fly.i = pts.length - 1; w.fly.there = true; ev.push({type: "butterfly-end"}); } else ev.push({type: "butterfly"}); } }
    w.quests.forEach(q => { const s = qStep(q); if (!s || s.type !== "collect") return; q.items.forEach(it => { if (!it.got && Math.abs(it.x - cx) < 26 && Math.abs(groundY(it.s) - 22 - cy) < 36) { it.got = true; p.cheer = 0.4; ev.push({type: "quest-item", x: it.x, y: groundY(it.s) - 22}, ...questEvent(w, q, {type: "collect", item: s.item})); } }); });
    D.checkpoints.forEach(([x, name], i) => { if (p.on !== name || Math.abs(cx - x) > 40 || w.cp === i) return; const first = !w.lit.includes(i); if (first) w.lit.push(i); w.cp = i; w.stats.fallsHere = 0; if (first) ev.push({type: "checkpoint", i}); });
    w.puzzles.forEach((z, i) => { const b = D.puzzles[i].box, f = p.y + PH; if (!z.seen && !z.got && p.on && cx >= b[0] && cx <= b[1] && f >= b[2] && f <= b[3]) { z.seen = true; ev.push({type: "puzzle", i}); } });
    if (!w.shrine && /^sh/.test(p.on)) { w.shrine = true; ev.push({type: "secret"}, ...flag(w, "shrine")); }
    if ((!p.on && !p.climb && !p.wind && p.y - p.airTop > FALL_LIMIT) || p.y > D.height) {
      const [x, name] = D.checkpoints[w.cp]; Object.assign(p, {x: x - PW / 2, y: groundY(name) - PH, vx: 0, vy: 0, on: name, climb: "", airTop: undefined}); w.leg = null; w.hop = null;
      w.stats.falls++; w.stats.fallsHere++; ev.push({type: "respawn"});
      if (w.stats.fallsHere >= 3 && !w.assist) ev.push({type: "offer-assist"});
    }
    if (w.gate && p.on === "top" && cx < D.goal[0] + 14) ev.push(...finish(w));
    return ev;
  }

  /* ----- Yêu cầu tiếng Nhật ----- */
  /* o: {slot, id, kind, wrong, voice, say, dim, skill, group} ; chữ chưa quen thì kèm đáp án mẫu: chỉ là làm quen */
  function request0(w, o) {
    const stage = w.base[o.slot] !== undefined ? w.base[o.slot] : L.stage(o.id), relax = w.play === "relax";
    const support = o.wrong >= 2 || (relax && o.wrong >= 1) ? 2 : o.wrong ? 1 : 0, force = w.ja === "recall" && stage >= 1;
    const guided = (stage < 1 && !force) || support >= 2, audio = !!o.voice && !w.mute && !!o.say;
    const kind = guided ? "match" : o.kind;
    return {slot: o.slot, id: o.id, stage, support, kind, say: o.say || "", audio, dim: o.dim, itemSkill: o.skill, group: o.group,
      show: {glyph: guided, ro: false, audio}, guided, text: "x"};
  }
  function puzzleRequest(w, i, voice) {
    const z = w.puzzles[i], slot = "p" + i, k = kanji(z.target);
    const label = ["Bia đá trên đường", "Biển chỉ dẫn trên mây", "Bia ký ức"][i];
    if (z.type === "meaning" || z.type === "similar") {
      const a = request0(w, {slot, id: k.id, kind: "recog", wrong: z.wrong, voice, say: k.say, dim: "recog", skill: "kanji", group: z.type === "similar" ? "shape" : undefined});
      return Object.assign(a, {label: z.type === "similar" ? "Chữ nhìn giống nhau" : label, text: "", glyph: a.guided ? z.target : "", ro: k.vi, vi: a.support >= 1 ? k.hv : "", puzzle: i});
    }
    if (z.type === "listen") {
      const a = request0(w, {slot, id: z.word.id, kind: voice && !w.mute ? "listen" : "recog", wrong: z.wrong, voice, say: z.word.r, dim: undefined, skill: "read"});
      const heardOnly = a.kind === "listen" && !a.support;
      return Object.assign(a, {label: "Nghe rồi tìm chữ", text: "", glyph: a.guided ? z.target : "", ro: heardOnly ? "" : z.word.r, vi: a.support >= 1 ? z.word.vi : "", puzzle: i});
    }
    if (z.type === "read") {
      const a = request0(w, {slot, id: z.word.id, kind: "word", wrong: z.wrong, voice: false, say: z.word.r, dim: "reading", skill: "read", group: "kread"});
      return Object.assign(a, {label: "Đọc từ này", text: "", glyph: z.word.w, ro: a.guided ? z.word.r : "", vi: a.guided || a.support >= 1 ? z.word.vi : "", audio: a.guided && !!voice && !w.mute, puzzle: i});
    }
    return null;
  }
  function questRequest(w, q, voice) {
    const k = kanji(q.target), a = request0(w, {slot: "q-" + q.id, id: k.id, kind: "recog", wrong: q.wrong, voice, say: k.say, dim: "recog", skill: "kanji"});
    return Object.assign(a, {label: "Tấm biển cần tìm", text: "", glyph: a.guided ? q.target : "", ro: k.vi, vi: a.support >= 1 ? k.hv : "", quest: q.id});
  }
  function request(w, voice) {
    const p = w.p, cx = p.x + PW / 2, f = p.y + PH;
    const q = w.quests.find(q => { const s = qStep(q); return s && s.type === "pick" && q.signs.some(g => g.s === p.on && Math.abs(g.x - cx) < 100); });
    if (q) return questRequest(w, q, voice);
    const i = D.puzzles.findIndex(d => cx >= d.box[0] - 20 && cx <= d.box[1] + 20 && f >= d.box[2] - 70 && f <= d.box[3]);
    return i >= 0 && !w.puzzles[i].got && w.puzzles[i].seen && w.puzzles[i].spots.length ? puzzleRequest(w, i, voice) : null;
  }
  /* Ghi một lần chọn: chỉ lần đầu của mỗi yêu cầu được tính; mỗi năng lực ghi riêng */
  function judge(w, r, picked, correct, ok, info = {}) {
    if (w.base[r.slot] === undefined) w.base[r.slot] = r.stage;
    L.attempt(w, r.slot, r, {picked, correct, ok, game: AREA, heard: !!w.heard[r.slot], itemSkill: r.itemSkill, dim: r.dim, hint: r.support > 0,
      mistake: {ask: info.ask || r.label, show: info.show || r.glyph || r.ro || "", picked: String(picked), correct: String(correct), why: info.why || String(correct), kind: "mc", group: r.group || undefined}});
    w.abil[r.slot] = r.dim === "reading" && r.itemSkill === "read" ? "reading" : r.kind === "listen" ? "listen" : info.ability || r.dim || "listen";
    if (!ok) w.stats.wrong++;
  }

  /* ----- Gần chỗ nào ----- */
  function near(w) {
    const p = w.p; if (w.done || !p.on) return null;
    const cx = p.x + PW / 2, at = ([x, s], r = 34) => p.on === s && Math.abs(cx - x) < r;
    if (at(D.guide)) return {type: "guide", label: "Xem chữ của chuyến đi", x: D.guide[0]};
    if (at(D.firstStone)) return {type: "first", label: "Chạm bia đá đầu tiên", x: D.firstStone[0]};
    for (const s of D.switches) if (at([s.at[1], s.at[0]], 28)) return {type: "switch", label: s.label, id: s.id, x: s.at[1]};
    for (const n of npcAt(w)) if (at([n.x, n.s])) return {type: "npc", label: "Nói chuyện với " + D.npcNames[n.id], npc: n.id, x: n.x};
    for (const q of w.quests) { const s = qStep(q); if (s && s.type === "pick") { const k = q.signs.findIndex(g => at([g.x, g.s], 30)); if (k >= 0) return {type: "sign", label: "Chọn tấm này", quest: q.id, k, x: q.signs[k].x}; } }
    for (let i = 0; i < 2; i++) { const z = w.puzzles[i]; if (z.got) continue; const k = z.spots.findIndex(g => at([g.x, g.s], 32)); if (k >= 0) return {type: "tablet", label: "Chạm bia này", puzzle: i, k, x: z.spots[k].x}; }
    if (!w.puzzles[1].got && w.puzzles[1].type === "sentence" && at([D.puzzles[1].spots[1][1], D.puzzles[1].spots[1][0]])) return {type: "card", label: "Đọc biển chỉ dẫn", card: "p1", x: D.puzzles[1].spots[1][1]};
    if (!w.puzzles[2].got && at(D.memory, 36)) return {type: "card", label: "Khôi phục bia ký ức", card: "p2", x: D.memory[0]};
    if (!w.forge.done && at(D.forgeAt, 36)) return {type: "forge", label: "Bàn ghép chữ", x: D.forgeAt[0]};
    if (!w.chest && at(D.chest, 32)) return {type: "chest", label: "Mở rương điện thờ", x: D.chest[0]};
    if (!w.gate && at(D.altar, 40)) return {type: "altar", label: w.altar ? "Tiếp tục thử thách" : "Đặt năng lượng", x: D.altar[0]};
    return null;
  }

  /* ----- Thẻ giải đố (không tính giờ, không phải vừa trả lời vừa vượt chướng ngại) ----- */
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  /* chấp nhận mọi nghĩa đã ghi (cách nhau bởi , ; ) và âm Hán Việt */
  const meanings = k => k.vi.replace(/\(.*?\)/g, "").split(/[,;\/]/).concat(k.vi, k.hv).map(norm).filter(Boolean);
  function guardList(w) {
    const rnd = seeded((w.seed % 100000) + 17); for (let i = 0; i < 4; i++) rnd();
    const order = shuffle(w.set, rnd), out = [];
    const kinds = shuffle(["meaning", "kanji", "read"], rnd);
    kinds.forEach((kind, i) => {
      let ch = order[i % order.length], word = null;
      if (kind === "read") { word = KP.pickWord(ch, rnd, [w.puzzles[1].word && w.puzzles[1].word.w]); if (!word) kind = "meaning"; }
      const others = otherKanji(ch, w.set, rnd);
      const options = kind === "meaning" ? shuffle([ch].concat(others), rnd) : kind === "kanji" ? shuffle([ch].concat(others), rnd) : shuffle([word.r].concat(KP.wrongReadings(word, rnd)), rnd);
      out.push({kind, ch, word, options, wrong: 0});
    });
    return out;
  }
  /* Nội dung thẻ: {key, type, title, prompt, big, options: [{v, label, jp}], answer, typed, note} */
  function card(w, key, voice) {
    if (key === "p1" || key === "p2") {
      const i = +key[1], z = w.puzzles[i]; if (z.got) return null; const k = kanji(z.target);
      if (z.type === "sentence") {
        const a = request0(w, {slot: key, id: z.word.id, kind: "apply", wrong: z.wrong, voice, say: z.word.r, dim: "apply", skill: "read"});
        return {key, type: "sentence", req: a, title: "Biển chỉ dẫn bị mờ một chữ", prompt: z.word.vi, big: z.word.w.split(z.target).join("□"), options: z.options.map(c => ({v: c, label: c, jp: true, sub: a.guided && c === z.target ? kanji(c).vi : ""})), answer: z.target, note: "Chọn chữ còn thiếu để câu đúng nghĩa."};
      }
      if (z.type === "forge") {
        const a = request0(w, {slot: key, id: k.id, kind: "recog", wrong: z.wrong, voice, say: k.say, dim: "part", skill: "kanji"});
        return {key, type: "forge", req: a, title: "Ghép thành phần", prompt: `${k.hv} – ${k.vi}`, forge: z.forge, filled: z.pos, options: z.forge.pieces.map(c => ({v: c, label: c, jp: true})), answer: z.forge.parts[z.pos], hint: a.guided ? z.target : "", note: z.forge.note};
      }
      if (z.type === "order") {
        const a = request0(w, {slot: key, id: k.id, kind: "recog", wrong: z.wrong, voice, say: k.say, dim: "order", skill: "kanji"});
        const need = Math.min(4, z.total);
        if (!z.opts || z.opts.at !== z.pos) { const rnd = seeded((w.seed % 90000) + 31 + z.pos); for (let n = 0; n < 4; n++) rnd(); const later = Array.from({length: z.total - z.pos - 1}, (_, n) => z.pos + 1 + n); const wrong = shuffle(later, rnd).slice(0, 2); z.opts = {at: z.pos, list: shuffle([z.pos].concat(wrong), rnd)}; }
        return {key, type: "order", req: a, title: "Khôi phục bia: nét nào viết tiếp?", prompt: `${k.hv} – ${k.vi}`, ch: z.target, done: z.pos, need, total: z.total, options: z.opts.list.map(n => ({v: String(n), stroke: n})), answer: String(z.pos), guided: a.guided, note: "Chọn nét đúng thứ tự. Đây là nhận biết thứ tự nét, chưa phải tự viết."};
      }
      if (z.type === "recall") {
        const reading = z.ask === "reading";
        const a = request0(w, {slot: key, id: reading ? z.word.id : k.id, kind: "recall", wrong: z.wrong, voice: false, say: k.say, dim: reading ? "reading" : "meaning", skill: reading ? "read" : "kanji", group: reading ? "kread" : undefined});
        const guided = a.support >= 2; a.kind = "recall"; a.guided = guided; a.show = {glyph: true, ro: guided, audio: false};
        return {key, type: "recall", req: a, typed: true, title: reading ? "Tự nhớ cách đọc" : "Tự nhớ nghĩa", prompt: reading ? `Từ “${z.word.w}” (${z.word.vi}) đọc thế nào? Gõ bằng chữ Latinh hoặc kana.` : "Chữ này nghĩa là gì? Gõ tiếng Việt (không cần dấu) hoặc âm Hán Việt.", big: z.target, answer: reading ? z.word.r : k.vi, note: guided ? "Gợi ý: " + (reading ? z.word.r : `${k.hv} – ${k.vi}`) : ""};
      }
      return null;
    }
    if (key === "guard") {
      if (w.gate || !w.guard.list) return null; const g = w.guard.list[w.guard.i], k = kanji(g.ch), slot = "g" + w.guard.i;
      const a = request0(w, {slot, id: g.kind === "read" ? g.word.id : k.id, kind: g.kind === "read" ? "word" : "recog", wrong: g.wrong, voice, say: g.kind === "read" ? g.word.r : k.say, dim: g.kind === "meaning" ? "meaning" : g.kind === "kanji" ? "recog" : "reading", skill: g.kind === "read" ? "read" : "kanji", group: g.kind === "read" ? "kread" : undefined});
      const base = {key, type: "guard", req: a, title: `Thử thách của ngôi đền (${w.guard.i + 1}/3)`, answer: g.kind === "read" ? g.word.r : g.ch};
      if (g.kind === "meaning") return Object.assign(base, {prompt: "Chữ này nghĩa là gì?", big: g.ch, options: g.options.map(c => ({v: c, label: kanji(c).vi})), note: a.guided ? `Làm quen: ${g.ch} là “${k.vi}”.` : ""});
      if (g.kind === "kanji") return Object.assign(base, {prompt: `Tìm chữ: ${k.vi}`, big: a.guided ? g.ch : "", options: g.options.map(c => ({v: c, label: c, jp: true})), note: a.guided ? "Làm quen: tìm chữ giống chữ mẫu." : ""});
      return Object.assign(base, {prompt: `Từ này đọc thế nào? ${a.guided || a.support ? "(" + g.word.vi + ")" : ""}`, big: g.word.w, options: g.options.map(r => ({v: r, label: r, jp: true})), note: a.guided ? "Làm quen: cách đọc là " + g.word.r : ""});
    }
    if (key === "shrine") {
      const f = w.forge; if (f.done) return null;
      const missing = f.items.filter(i => !i.got).length;
      return {key, type: "shrine", title: "Bàn ghép chữ của điện thờ", prompt: `${f.hv} – ${f.vi}`, forge: f, filled: f.filled, missing, options: f.pieces.map(c => ({v: c, label: c, jp: true})), answer: f.parts[f.filled], hint: f.wrong >= 2 ? f.ch : "",
        note: f.outside ? "Chữ này nằm ngoài phạm vi N5: chỉ để khám phá cấu tạo, không tính vào tiến độ." : "Ghép các thành phần nhìn thấy trong chữ."};
    }
    return null;
  }
  function solve(w, i, x) {
    const z = w.puzzles[i]; z.got = true; w.p.cheer = 0.9;
    const out = [{type: "fragment", i, count: fragments(w), x}];
    if (i === 0) out.push({type: "wind"});
    if (i === 2) { w.memory = true; out.push(...flag(w, "memory")); }
    return out;
  }
  /* Một lựa chọn trên thẻ */
  function choose(w, key, value, voice) {
    const c = card(w, key, voice); if (!c) return [];
    if (key === "shrine") {
      const f = w.forge; if (c.missing) return [{type: "forge", missing: c.missing}];
      if (value !== c.answer) { f.wrong++; return [{type: "card-wrong", text: "Thành phần này chưa đúng chỗ."}]; }
      f.filled++;
      if (f.filled < f.parts.length) return [{type: "card-step"}];
      f.done = true; w.p.cheer = 1;
      if (!f.outside) { const k = kanji(f.ch), a = request0(w, {slot: "forge", id: k.id, kind: "recog", wrong: f.wrong, voice, say: k.say, dim: "part", skill: "kanji"}); a.guided = true; a.kind = "match"; a.show.glyph = true; judge(w, a, f.ch, f.ch, true, {ability: "part"}); }
      return [{type: "forged", ch: f.ch, hv: f.hv, vi: f.vi, outside: f.outside}];
    }
    if (key === "guard") {
      const g = w.guard.list[w.guard.i], ok = value === c.answer, name = v => g.kind === "meaning" ? kanji(v).vi : v;
      judge(w, c.req, name(value), name(c.answer), ok, {ask: c.prompt, show: c.big});
      if (!ok) { g.wrong++; return [{type: "card-wrong", text: `Đó là “${name(value)}”. Xem lại nhé, không mất gì.`}]; }
      w.guard.i++;
      if (w.guard.i < 3) return [{type: "card-step", say: c.req.say}];
      w.gate = true; w.p.cheer = 1.2; return [{type: "gate", say: c.req.say}];
    }
    const i = +key[1], z = w.puzzles[i];
    if (z.type === "recall") {
      const t = String(value || "").trim(); if (!t) return [{type: "type-help"}];
      const k = kanji(z.target), roma = z.word && (t.toLowerCase() === (C.vocab[z.word.id] || {}).ro || JP.GC.romaToKana(t.toLowerCase(), false) === z.word.r || u.normJa(t) === u.normJa(z.word.r));
      const ok = z.ask === "reading" ? !!roma : meanings(k).includes(norm(t));
      judge(w, c.req, t, c.answer, ok, {ask: c.title + ": đọc, nghĩa của " + (z.word && z.ask === "reading" ? z.word.w : z.target), show: z.target, ability: "recall"});
      if (!ok) { z.wrong++; return [{type: "card-wrong", text: "Chưa đúng. Nghĩ thêm rồi thử lại, không mất gì."}]; }
      return solve(w, i, w.p.x);
    }
    const ok = String(value) === String(c.answer);
    if (z.type === "order") {
      if (!ok) { judge(w, c.req, "nét " + (+value + 1), "nét " + (z.pos + 1), false, {ask: "Thứ tự nét của " + z.target, show: z.target}); z.wrong++; return [{type: "card-wrong", text: "Nét đó viết sau. Chọn lại nhé."}]; }
      z.pos++;
      if (z.pos < c.need) return [{type: "card-step"}];
      judge(w, c.req, z.target, z.target, true, {ask: "Thứ tự nét của " + z.target}); return solve(w, i, w.p.x);
    }
    if (z.type === "forge") {
      if (!ok) { judge(w, c.req, value, c.answer, false, {ask: "Thành phần của " + z.target, show: z.target}); z.wrong++; return [{type: "card-wrong", text: "Thành phần này chưa đúng chỗ."}]; }
      z.pos++;
      if (z.pos < z.forge.parts.length) return [{type: "card-step"}];
      judge(w, c.req, z.target, z.target, true, {ask: "Thành phần của " + z.target}); return solve(w, i, w.p.x);
    }
    if (z.type === "sentence") {
      judge(w, c.req, value, c.answer, ok, {ask: "Điền chữ vào câu: " + z.word.vi, show: c.big});
      if (!ok) { z.wrong++; return [{type: "card-wrong", text: `“${value}” nghĩa là ${kanji(value).vi}. Đọc lại câu nhé.`}]; }
      return solve(w, i, w.p.x);
    }
    return [];
  }

  function expose(w) { w.set.forEach(ch => L.expose(w, AREA, kid(ch))); }
  function act(w, voice) {
    const n = near(w); if (!n) return [];
    if (n.type === "guide" || n.type === "first") { if (n.type === "first") w.intro = true; expose(w); return [{type: n.type}]; }
    if (n.type === "switch") { const on = Water.toggle(w, n.id), s = D.switches.find(q => q.id === n.id); w.p.cheer = 0.4; return [{type: "switch", id: n.id, on, text: on ? s.on : s.off, x: n.x}]; }
    if (n.type === "npc") {
      const q = w.quests.find(q => { const s = qStep(q); return s && (s.type === "talk" || s.type === "give") && s.npc === n.npc; });
      const waiting = w.quests.find(q => { const s = qStep(q); return s && s.npc && s.npc !== n.npc; });
      const idle = {kitsune: "Đền trên đỉnh cần ba mảnh năng lượng: bia trên đường đá, biển trên mây và bia ký ức.", mori: "Chữ Hán giống cái cây: nhìn kỹ từng cành.", hoshi: "Gạt cần đá bên cạnh ta, một lối lên điện thờ sẽ hiện ra."};
      const text = q ? qStep(q).say : waiting ? `${D.npcNames[qStep(waiting).npc]} đang cần con đấy.` : idle[n.npc];
      return [{type: "npc", npc: n.npc, text, mine: !!q, x: n.x}, ...(q ? questEvent(w, q, {type: "talk", npc: n.npc}) : [])];
    }
    if (n.type === "sign") {
      const q = w.quests.find(x => x.id === n.quest), r = questRequest(w, q, voice), g = q.signs[n.k], ok = g.v === q.target;
      judge(w, r, g.v, q.target, ok, {ask: "Tìm tấm biển: " + kanji(q.target).vi});
      if (!ok) { q.wrong++; return [{type: "wrong", picked: g.v, ro: kanji(g.v).vi}]; }
      q.signs = []; w.p.cheer = 0.8; return [{type: "picked", name: g.v, say: kanji(g.v).say, x: n.x}, ...questEvent(w, q, {type: "pick"})];
    }
    if (n.type === "tablet") {
      const z = w.puzzles[n.puzzle], g = z.spots[n.k]; z.seen = true;
      const r = puzzleRequest(w, n.puzzle, voice), read = z.type === "read", target = read ? z.word.r : z.target, ok = g.v === target;
      judge(w, r, g.v, target, ok, {ask: read ? "Đọc từ " + z.word.w : "Tìm chữ: " + (z.type === "listen" ? z.word.r : kanji(z.target).vi), why: read ? z.word.vi : kanji(z.target).vi});
      if (!ok) { z.wrong++; return [{type: "wrong", picked: g.v, ro: read ? "" : kanji(g.v).vi}]; }
      return solve(w, n.puzzle, n.x).concat([{type: "built", say: read ? z.word.r : kanji(z.target).say}]);
    }
    if (n.type === "card") return [{type: "card", key: n.card}];
    if (n.type === "forge") return [{type: "card", key: "shrine"}];
    if (n.type === "chest") { if (!w.forge.done) return [{type: "chest-locked"}]; w.chest = true; w.p.cheer = 1; return [{type: "chest", x: n.x}]; }
    if (n.type === "altar") {
      if (!w.altar) { if (fragments(w) < 3) return [{type: "altar", missing: 3 - fragments(w)}]; w.altar = true; w.guard = {list: guardList(w), i: 0}; return [{type: "altar", inserted: true}, {type: "card", key: "guard"}]; }
      return [{type: "card", key: "guard"}];
    }
    return [];
  }
  const answer = () => [];
  const heard = K.heard;

  /* ----- Sao là kết quả chơi; trả lời sai không trừ ----- */
  const questDone = w => w.quests.some(q => q.st.done);
  const goals = w => [["Khôi phục ngôi đền", w.gate && w.done], ["Khám phá kho báu bí mật", w.chest], ["Hoàn thành nhiệm vụ phụ", questDone(w)]];
  const stars = w => goals(w).filter(g => g[1]).length;
  function reward(w) {
    const crystals = w.items.filter(i => i.kind === "crystal" && i.got).length, done = w.quests.filter(q => q.st.done).length;
    const coins = collected(w) + 12 + (w.chest ? 15 : 0) + done * 10 + crystals * 3 + (w.forge.done ? 5 : 0);
    const r = K.reward(w, AREA, coins, {score: stars(w), chest: w.chest, quest: done});
    if (!r.again) { Q.find(AREA, "temple"); if (w.chest) W.grant("mlantern", AREA); }
    return Object.assign(r, {crystals});
  }
  function finish(w) { if (w.done) return []; w.done = true; return [Object.assign({type: "win", stars: goals(w).filter(g => g[1]).length}, reward(w))]; }
  const catalog = () => ["treasure", "scroll", "badge"].flatMap(kind => D.collection[kind].map(c => ({id: c[0], kind, c})));
  const progress = () => Q.progress(AREA, catalog());
  function load() {
    try {
      const w = store.read();
      if (!w || w.v !== 1 || !PLAY[w.play] || !Array.isArray(w.puzzles) || w.puzzles.length !== 3 || !w.set.every(kanji) || !D.checkpoints[w.cp] || !w.quests.every(q => questDef(q.id))) return null;
      const [x, s] = D.checkpoints[w.cp]; Object.assign(w.p, {x: x - PW / 2, y: groundY(s) - PH, vx: 0, vy: 0, on: s, buffer: 0, coyote: 0, climb: "", wind: false, airTop: undefined});
      w.heard = {}; w.mute = false; w.leg = null; w.hop = null;
      return w;
    } catch (e) { return null; }
  }
  const best = () => K.best(AREA);

  /* ----- Chơi tự động (kiểm thử, quay video): chỉ dùng đúng các nút như người chơi -----
     o: {wrongFirst, secret, quests, items} (mặc định làm hết, trừ khi đặt false) */
  function plan(w, o = {}) {
    const list = [], go = (s, x, a = "") => list.push([s, x, a]);
    const npcStep = (q, s) => { const [on, x] = questDef(q.id).npcs[s.npc]; go(on, x, "act"); };
    /* các việc của nhiệm vụ, chia theo chặng */
    const quests = o.quests === false ? [] : w.quests;
    const legs = [[], [], [], [], []]; /* chân núi · đường đá · vách mây · điện thờ · đỉnh */
    const legOf = s => /^(g0|a)/.test(s) ? 0 : /^sh/.test(s) ? 3 : /^(top|s7|s8)/.test(s) ? 4 : /^(t[123]|s[1-4]|v[123]|m1)/.test(s) ? 1 : 2;
    quests.forEach(q => {
      const def = questDef(q.id); let last = 0;
      def.steps.forEach((s, i) => {
        if (i < q.st.step) return;
        if (s.type === "talk" || s.type === "give") { const [on, x] = def.npcs[s.npc]; let leg = Math.max(last, legOf(on)); if (s.type === "give" && def.id === "secret") leg = 3; legs[leg].push([on, x, "act", 2 + i]); last = leg; }
        if (s.type === "collect") { const items = q.items.slice().sort((a, b) => groundY(b.s) - groundY(a.s)); items.forEach(it => { const leg = Math.max(last, legOf(it.s)); legs[leg].push([it.s, it.x, "", 2 + i]); last = leg; }); }
        if (s.type === "pick") { const good = q.signs.find(g => g.v === q.target), bad = q.signs.find(g => g.v !== q.target); const leg = Math.max(last, legOf(good.s)); if (o.wrongFirst) legs[leg].push([bad.s, bad.x, "act", 2 + i]); legs[leg].push([good.s, good.x, "act", 2 + i]); last = leg; }
        if (s.type === "flag") { last = Math.max(last, s.flag === "shrine" ? 3 : 4); }
      });
    });
    const wanted = o.items === false ? [] : w.items.filter(it => !it.got);
    const secret = o.secret !== false || wanted.some(it => /^sh/.test(it.s)) || quests.some(q => q.id === "secret");
    const doQuests = leg => legs[leg].sort((a, b) => a[3] - b[3]).forEach(s => go(s[0], s[1], s[2]));
    const doItems = filter => wanted.filter(it => filter(it.s)).forEach(it => go(it.s, it.fly ? D.guideBird[w.fly.path].end[1] : it.x, ""));
    /* chân núi */
    go("g0", D.guide[0], "act"); go("g0", D.firstStone[0], "act"); doItems(s => s === "g0"); doQuests(0);
    /* đường đá */
    doItems(s => /^(t1|s[1-4]|t2)$/.test(s));
    const z0 = w.puzzles[0];
    const tablet = (z, i) => { const target = z.type === "read" ? z.word.r : z.target, good = z.spots.find(s => s.v === target), bad = z.spots.find(s => s.v !== target); if (o.wrongFirst) go(bad.s, bad.x, "act"); go(good.s, good.x, "act"); };
    if (!z0.got) tablet(z0, 0);
    if (wanted.some(it => it.s === "v1" || it.s === "v2" || it.s === "v3")) { go("t2", 100, ""); go("v1", 100, ""); doItems(s => /^v/.test(s)); }
    doQuests(1);
    doItems(s => s === "t3");
    /* vách mây */
    go("c1", 720, ""); go("c2", 800, "");
    const challenge = wanted.filter(it => /^h/.test(it.s));
    if (challenge.length || o.challenge) { go("h1", 800, ""); doItems(s => s === "h1"); go("h2", 646, ""); doItems(s => s === "h2"); }
    doItems(s => s === "c2" || s === "br");
    const z1 = w.puzzles[1];
    if (!z1.got) { if (z1.type === "sentence") go("br", D.puzzles[1].spots[1][1], "card:p1"); else tablet(z1, 1); }
    go("c4", 190, ""); doQuests(2);
    if (secret) {
      if (!w.sw.vine) go("c4", 276, "act");
      go("sh", 120, "");
      w.forge.items.forEach(it => go(it.s, it.x, ""));
      doItems(s => /^sh/.test(s));
      if (o.secret !== false) { go("sh", D.forgeAt[0], "card:shrine"); go("sh3", D.chest[0], "act"); }
      go("sh", 250, "");
    }
    doQuests(3);
    go("c6", 470, ""); go("p1", 480, "");
    if (!w.puzzles[2].got) go("p1", D.memory[0], "card:p2");
    go("p2", 800, ""); doItems(s => s === "p2"); go("s8", 524, ""); go("top", 420, "");
    doQuests(4);
    /* nhiệm vụ còn việc ở tầng thấp thì quay xuống làm */
    go("top", D.altar[0], "card:guard"); go("top", D.goal[0] - 20, "");
    return list;
  }
  /* đáp án đúng của một thẻ, và một đáp án sai (kiểm thử, chơi tự động) */
  function solution(w, key) { const c = card(w, key, false); if (!c) return null; if (c.typed) { const z = w.puzzles[+key[1]]; return z.ask === "reading" ? {right: z.word.r, wrong: "zzz"} : {right: C.kanji[z.target].hv, wrong: "khong biet"}; } return {right: c.answer, wrong: (c.options.find(o => String(o.v) !== String(c.answer)) || {}).v}; }
  function pilot(w, o = {}) {
    const steps = plan(w, o); let i = 0, tried = false;
    const next = () => {
      if (i >= steps.length) return {input: {left: true, held: false}};
      const [s, x, a] = steps[i];
      if (a.startsWith("card:")) { const key = a.slice(5), open = key === "shrine" ? !w.forge.done : key === "guard" ? !w.gate : !w.puzzles[+key[1]].got; if (!open) { i++; return next(); } }
      const input = climber.travel(w, s, x);
      if (input) return {input};
      w.leg = null; w.hop = null;
      if (a.startsWith("card:")) {
        const key = a.slice(5);
        if (key === "guard" && !w.altar) return {do: "act", at: [s, x]};
        const sol = solution(w, key); if (!sol) { i++; return next(); }
        const value = o.wrongFirst && !tried && sol.wrong !== undefined && !(key === "shrine" && w.forge.items.some(it => !it.got)) ? sol.wrong : sol.right; tried = true;
        return {do: "card", key, value, at: [s, x]};
      }
      i++; tried = false;
      return a === "act" ? {do: "act", at: [s, x]} : next();
    };
    return {next, at: () => i, length: steps.length, steps};
  }

  return {PW, PH, STEP, PLAY, D, AREA, create, makePuzzle, chooseTypes, surfaces, move: climber.move, travel: climber.travel, climber, step, request, puzzleRequest, questRequest, card, choose, solution, heard, near, act, answer, collected, stars, goals, reward, save: store.save, load, best, plan, pilot, groundY,
    npcAt, qStep, questDef, fragments, section, sectionName, catalog, progress, opened, guardList, meanings, norm};
})();
