/* Katakana Island: luật chơi. Dùng lại bộ điều khiển nhân vật, lõi luật khu (JP.area), học thích ứng, nhiệm vụ,
   bộ sưu tập, ví xu. Phần mới: bè và thủy triều (JP.water), giải đố di tích, cơ quan hải đăng. */
JP.island = (() => {
  const u = JP.u, C = JP.C, S = JP.S, D = JP.data.island, L = JP.learn, Q = JP.quest, W = JP.piggy.wallet, K = JP.area, Water = JP.water;
  const AREA = "island", store = K.store("jp-island");
  const PLAY = {relax: {label: "Thư giãn", speed: 200, g: 1350, jump: 545, move: 0.72}, normal: {label: "Bình thường", speed: 215, g: 1500, jump: 565, move: 1}, hard: {label: "Thử thách", speed: 235, g: 1600, jump: 580, move: 1.15}};
  const {seeded, shuffle, askFor, kanaView, heard, collected} = K;
  const kana = ch => C.kana[ch], word = id => C.vocab[id];

  /* ----- Bề mặt ----- */
  function surfaces(w, t = w.t) {
    const wide = w.assist ? 26 : 0, speed = PLAY[w.play].move * (w.assist ? 0.75 : 1);
    const list = D.ground.map(([n, x0, x1, y]) => ({n, x0, x1, y, solid: true, kind: "ground"}))
      .concat(D.plats.map(([n, x, y, width, kind]) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y, kind})))
      .concat(D.drift.map(d => Water.drift(d, t + (w.raft || 0), speed, wide)))
      .concat(D.bob.map(b => Water.bob(b, t, speed, wide)))
      .concat(D.shift.map(s => Water.shift(w, s, t, wide)))
      .concat(Water.tide(w, D.tide, t, wide))
      .concat((w.sw || {}).vine ? D.vine.map(([n, x, y, width, kind]) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y, kind})) : []);
    if (!w.door) list.push({n: "door", x0: D.door[0], x1: D.door[0] + D.door[1], y: D.door[2], solid: true, kind: "door"});
    return list;
  }
  const groundY = name => { const g = D.ground.find(q => q[0] === name); if (g) return g[3]; const p = D.plats.concat(D.vine).find(q => q[0] === name) || D.drift.find(q => q[0] === name) || D.bob.find(q => q[0] === name); if (p) return p[2]; const low = D.tide.low.find(q => q[0] === name); return low ? low[2] : D.base; };
  const ctl = JP.platformer({D, PLAY, surfaces});
  const {PW, PH, STEP} = ctl;

  /* ----- Chọn nội dung theo lộ trình giáo trình -----
     Chuyến đầu tiên: カ メ ラ. Từ chuyến sau: ưu tiên chữ đến hạn, hay sai, dễ nhầm; còn nhiều chữ chưa vững thì
     chưa thêm chữ mới, vững dần thì mở thêm một, hai chữ tiếp theo trong giáo trình. Lượt trước được lùi xuống. */
  const Path = JP.kanaPath;
  const pals = ch => D.confusables.filter(g => g.includes(ch)).flat().filter(c => c !== ch);
  const newCount = known => { if (known.length < 3) return 3 - known.length; const shaky = known.filter(k => L.stage(k.id) < 2).length; return shaky >= 6 ? 0 : shaky >= 1 ? 1 : 2; };
  function chooseSet(rnd = Math.random, last = []) {
    const have = Path.introduced();
    if (!have.length) return D.starters.slice();
    const out = [];
    const add = k => { if (k && out.length < 3 && !out.some(c => c === k.ch || kana(c).ro === k.ro)) out.push(k.ch); };
    const ranked = L.priority(have, rnd, last), next = Path.upcoming(), fresh = newCount(have);
    add(ranked[0]);
    add(pals((ranked[0] || {}).ch).map(kana).find(k => have.includes(k)));
    next.slice(0, fresh).forEach(add);
    ranked.slice(1).forEach(add);
    next.slice(fresh).forEach(add);
    return out.length === 3 ? out : D.starters.slice();
  }
  const openWords = () => D.words.filter(Path.wordOpen);
  const learnedWords = () => D.words.filter(id => word(id) && JP.srs.card(id));
  const seenWords = () => new Set(S.events.filter(e => e.act === "expose" || e.act === "match").map(e => e.item));
  /* Từ của chuyến đi: từ đã học đến hạn trước; chưa có thì lấy từ đã mở, ưu tiên từ chưa gặp và gần với chữ của chuyến */
  function chooseWord(rnd, o) {
    if (o.word) return o.word;
    const recent = [].concat(o.lastWord || []), pool = openWords(), seen = seenWords(), reach = new Set(Path.introduced().map(k => k.ch).concat(o.set));
    if (!seen.size && !learnedWords().length && o.set.join() === D.starters.join()) return D.starterWord;
    const idx = JP.GC.skillIndex();
    const score = id => (recent.includes(id) ? 20 : 0) + (JP.srs.card(id) ? JP.GC.tier(id, idx) * 2 : seen.has(id) ? 5 : 3) + [...word(id).reading].filter(c => !reach.has(c)).length * 1.5 + rnd() * 2;
    return pool.map(id => [score(id), id]).sort((a, b) => a[0] - b[0]).map(x => x[1])[0] || D.starterWord;
  }
  /* ----- Câu đố theo nhóm âm: âm ghép, ツ/ッ, âm dài, âm đục ----- */
  const GROUP_KEY = {yoon: "youon", tsu: "sokuon", long: "long", daku: "daku"};
  const SMALL_Y = ["ャ", "ュ", "ョ"];
  const bare = ch => ch.normalize("NFD").replace(/[\u3099\u309a]/g, "");
  const advWords = type => D.advanced[type].words.filter(id => word(id) && Path.wordOpen(id) && D.advanced[type].groups.some(g => Path.open(g) || JP.srs.card(id)));
  const advTypes = () => Object.keys(D.advanced).filter(t => advWords(t).length);
  /* số lần chọn sai gần đây của từng nhóm âm, tính từ lịch sử chung */
  function weakness() {
    const out = {};
    S.events.slice(-500).forEach(e => { if (e.act !== "answer") return; const g = e.m && e.m.group, t = Object.keys(GROUP_KEY).find(k => GROUP_KEY[k] === g || (e.item && e.q === undefined && D.advanced[k].words.includes(e.item))); if (!t) return; out[t] = (out[t] || 0) + (e.ok ? -0.5 : 1); });
    return out;
  }
  function chooseAdvanced(rnd, o) {
    const types = advTypes(); if (!types.length) return null;
    const weak = weakness(), recent = [].concat(o.lastAdv || []);
    const type = types.map(t => [-(Math.max(0, weak[t] || 0)) * 2 + (recent.includes(t) ? 3 + (recent[0] === t ? 2 : 0) : 0) + rnd() * 1.5, t]).sort((a, b) => a[0] - b[0])[0][1];
    /* còn một phần tư số chuyến dành cho câu đố từ vựng thường, trừ khi nhóm này đang yếu */
    if (rnd() < .25 && !(weak[type] > 0)) return null;
    const idx = JP.GC.skillIndex(), lastW = [].concat(o.lastWord || []);
    const id = shuffle(advWords(type), rnd).sort((a, b) => (lastW.includes(a) - lastW.includes(b)) || (JP.srs.card(b) ? 1 : 0) - (JP.srs.card(a) ? 1 : 0) || JP.GC.tier(a, idx) - JP.GC.tier(b, idx))[0];
    return {type, word: id};
  }
  /* dựng câu đố nhóm âm cho một từ: đáp án đúng và các chữ, cách viết gây nhầm */
  function advancedSpec(type, id, rnd) {
    const letters = [...word(id).reading];
    if (type === "yoon") {
      const i = letters.findIndex(c => SMALL_Y.includes(c)); if (i < 1) return null;
      const base = letters[i - 1], small = letters[i], other = shuffle(SMALL_Y.filter(c => c !== small), rnd)[0];
      return {parts: [base, small], at: i - 1, options: [base, small, other]};
    }
    if (type === "tsu") { const i = letters.indexOf("ッ"); if (i < 0) return null; return {hole: i, target: "ッ", options: ["ッ", "ツ", "シ"]}; }
    if (type === "daku") {
      const i = letters.findIndex(c => bare(c) !== c); if (i < 0) return null;
      const ch = letters[i], root = bare(ch), semi = (root + "\u309a").normalize("NFC"), voiced = (root + "\u3099").normalize("NFC");
      const others = [root, ch === voiced ? semi : voiced].filter(c => c !== ch && kana(c));
      ["タ", "カ", "サ"].forEach(c => { if (others.length < 2 && c !== ch && c !== root) others.push(c); });
      return {hole: i, target: ch, options: [ch].concat(others.slice(0, 2))};
    }
    const reading = word(id).reading; if (!reading.includes("ー")) return null;
    const short = reading.replace(/ー/, ""), plain = reading.replace(/ー/g, ""), moved = plain.slice(0, 1) + (reading.indexOf("ー") === 1 ? plain.slice(1) + "ー" : "ー" + plain.slice(1));
    const options = [...new Set([reading, short, moved, plain, plain + "ー"])].slice(0, 3);
    return {target: reading, options};
  }

  /* ----- Ba câu đố lấy mảnh năng lượng ----- */
  const hira = ch => { const k = kana(ch); return C.kanaList.find(q => q.script === "hira" && q.ro === k.ro && q.ch.length === 1); };
  function makePuzzle(def, type, rnd, set, target) {
    const spots = shuffle(def.spots, rnd), place = values => spots.slice(0, 3).map(([s, x], i) => ({s, x, v: values[i], used: false}));
    const p = {id: def.id, type, got: false, wrong: 0, seen: false, pos: 0};
    if (D.advanced[type]) {
      const s = word(target) && advancedSpec(type, target, rnd); if (!s) return makePuzzle(def, "missing", rnd, set, D.starterWord);
      Object.assign(p, {word: target, parts: s.parts, at: s.at, hole: s.hole, target: s.target}); p.spots = place(shuffle(s.options, rnd));
      return p;
    }
    if (type === "sound" || type === "pair") { p.target = set[Math.floor(rnd() * set.length)]; if (type === "pair" && !hira(p.target)) p.type = "sound"; p.spots = place(shuffle(set, rnd)); }
    else if (type === "confuse") {
      const groups = shuffle(D.confusables.filter(g => g.some(c => L.stage(kana(c).id) > 0 || JP.srs.card(kana(c).id))), rnd);
      if (!groups.length) return makePuzzle(def, "sound", rnd, set, target);
      const g = groups[0], seen = g.filter(c => L.stage(kana(c).id) > 0 || JP.srs.card(kana(c).id));
      p.target = seen[Math.floor(rnd() * seen.length)];
      const opts = g.slice(0, 3); set.forEach(c => { if (opts.length < 3 && !opts.includes(c)) opts.push(c); }); Path.usable().forEach(k => { if (opts.length < 3 && !opts.includes(k.ch)) opts.push(k.ch); });
      p.spots = place(shuffle(opts, rnd));
    } else {
      p.word = target; const letters = [...word(target).reading];
      const extra = shuffle(D.confusables.flat().concat(set).filter((c, i, a) => a.indexOf(c) === i && !letters.includes(c)), rnd), others = openWords().filter(id => id !== target);
      if (type === "sign") { if (others.length < 2) return makePuzzle(def, "missing", rnd, set, target); p.spots = place(shuffle([target].concat(shuffle(others, rnd).slice(0, 2)), rnd)); }
      else if (type === "missing") { p.hole = Math.floor(rnd() * letters.length); const gap = letters[p.hole], near = pals(gap).filter(c => !letters.includes(c)); p.spots = place(shuffle([gap].concat(near.concat(extra).filter((c, i, a) => a.indexOf(c) === i).slice(0, 2)), rnd)); }
      else p.spots = place(shuffle(letters.slice(0, 3).concat(extra).slice(0, 3), rnd));
      if (type === "word" && letters.length > 3) return makePuzzle(def, "missing", rnd, set, target);
    }
    return p;
  }

  /* ----- Nhiệm vụ phụ: một hoặc hai, không trùng chỗ đứng của nhân vật ----- */
  const questDef = id => D.quests.find(q => q.id === id);
  const questOk = q => q.pick !== "word" || learnedWords().length >= 3;
  const known = () => Path.introduced();
  const clash = (a, b) => a.giver === b.giver || (a.pick && b.pick) || Object.entries(a.npcs).some(([n, at]) => b.npcs[n] && String(b.npcs[n]) !== String(at));
  function makeQuests(rnd, set, o) {
    let defs;
    if (o.quests) defs = o.quests.map(questDef);
    else {
      const pool = shuffle(D.quests.filter(questOk), rnd).sort((a, b) => ((o.lastQuests || []).includes(a.id) ? 1 : 0) - ((o.lastQuests || []).includes(b.id) ? 1 : 0));
      defs = [pool[0]]; if (known().length >= 3) { const second = pool.find(q => q !== pool[0] && !clash(pool[0], q)); if (second) defs.push(second); }
    }
    return defs.map(def => {
      const q = {id: def.id, st: Q.create(def), items: [], signs: [], target: "", wrong: 0};
      if (def.items) q.items = shuffle(def.items, rnd).slice(0, 3).map(([s, x]) => ({s, x, got: false}));
      if (def.pick) {
        let values = def.pick === "kana" ? shuffle(set, rnd) : shuffle(learnedWords(), rnd).slice(0, 3);
        q.target = values[Math.floor(rnd() * values.length)]; values = shuffle(values, rnd);
        q.signs = shuffle(def.signs, rnd).slice(0, 3).map(([s, x], i) => ({s, x, v: values[i]}));
      }
      return q;
    });
  }
  function makeItems(rnd, fly) {
    const missing = kind => shuffle(D.collection[kind].filter(c => !Q.found(AREA, c[0])), rnd);
    const used = [], take = spots => { const free = shuffle(spots, rnd).find(p => !used.some(q => q[0] === p[0] && Math.abs(q[1] - p[1]) < 34)) || spots[0]; used.push(free); return free; };
    const place = (id, kind, [s, x], extra) => Object.assign({id, kind, s, x, y: groundY(s) - 30, got: false}, extra);
    const gifts = missing("treasure").filter(c => c[0] !== "map3"), end = D.butterfly[fly].end;
    const out = gifts.slice(0, 2).map(c => place(c[0], "treasure", take(D.shardSpots)));
    missing("scroll").slice(0, 1).forEach(c => out.push(place(c[0], "scroll", take(D.scrollSpots))));
    /* mảnh bản đồ phía nam luôn nằm ở lối bí mật cho tới khi được tìm thấy */
    if (!Q.found(AREA, "map3")) out.push(place("map3", "treasure", ["s2", 3842]));
    for (let i = 0; i < 3; i++) out.push(place("x" + i, "crystal", take(D.crystalSpots)));
    out.push(place(gifts[2] ? gifts[2][0] : "x9", gifts[2] ? "treasure" : "crystal", end, {fly: true}));
    return out;
  }

  function create(o = {}) {
    const seed = o.seed || 1 + Math.floor(Math.random() * 2147483000), rnd = seeded(seed); for (let i = 0; i < 4; i++) rnd();
    const set = o.set || chooseSet(rnd, o.lastSet), play = PLAY[o.play] ? o.play : "normal", target = chooseWord(rnd, Object.assign({}, o, {set}));
    const adv = o.ja === "starter" || (o.types || [])[2] || o.word ? null : chooseAdvanced(rnd, o);
    const puzzles = D.puzzles.map((def, i) => {
      const types = def.types.filter(t => t !== "sign" || learnedWords().length >= 1), want = (o.types || [])[i];
      if (i === 2 && adv) return makePuzzle(def, adv.type, rnd, set, adv.word);
      if (i === 2 && D.advanced[want]) return makePuzzle(def, want, rnd, set, o.word || (advWords(want)[0] || D.advanced[want].words[0]));
      return makePuzzle(def, want || types[Math.floor(rnd() * types.length)], rnd, set, target);
    });
    const coins = D.coins.flat().concat(D.coinsAlt.flatMap(a => a[Math.floor(rnd() * a.length)])).map(([x, y]) => ({x, y, got: false}));
    const fly = o.butterfly !== undefined ? o.butterfly : Math.floor(rnd() * D.butterfly.length), cp = D.checkpoints[0];
    return {v: 1, run: "i" + seed.toString(36) + "-" + (o.stamp || Date.now().toString(36)), seed, set, word: target, play, ja: o.ja || "auto", assist: play === "relax",
      weather: o.weather || D.weather[Math.floor(rnd() * D.weather.length)], raft: o.raft !== undefined ? o.raft : Math.floor(rnd() * 60) / 10, sw: {tide: o.tide !== undefined ? !!o.tide : rnd() < 0.5}, swT: {},
      puzzles, coins, chest: false, secret: false, door: false, machine: false, clam: false, dug: false, mural: false, guide: false, cp: 0, lit: [0],
      items: makeItems(rnd, fly), fly: {path: fly, i: 0, there: false}, quests: makeQuests(rnd, set, o),
      lamp: {order: shuffle(set, rnd), pedestals: shuffle([0, 1, 2], rnd), placed: 0, wrong: 0},
      traces: {}, base: {}, heard: {}, mute: false, stats: {falls: 0, fallsHere: 0, wrong: 0, time: 0}, t: 0, done: false,
      p: {x: cp[0], y: groundY(cp[1]) - PH, vx: 0, vy: 0, face: 1, on: cp[1], coyote: 0, buffer: 0, land: 0, cheer: 0}};
  }

  const fragments = w => w.puzzles.filter(p => p.got).length;
  const qStep = q => Q.current(questDef(q.id), q.st);
  const active = (w, type) => w.quests.find(q => { const s = qStep(q); return s && s.type === type; });
  const npcAt = w => { const at = Object.assign({}, D.npcHome); w.quests.forEach(q => Object.assign(at, questDef(q.id).npcs)); return Object.entries(at).map(([id, [s, x]]) => ({id, s, x})); };
  function questEvent(w, q, ev) {
    const def = questDef(q.id), r = Q.event(def, q.st, ev); if (!r) return [];
    const out = [{type: "quest", advanced: r.advanced, done: !!r.done, id: q.id}];
    const next = qStep(q); if (next && next.type === "flag" && w[next.flag]) out.push(...questEvent(w, q, {type: "flag", flag: next.flag}));
    return out;
  }
  const flag = (w, name) => w.quests.flatMap(q => questEvent(w, q, {type: "flag", flag: name}));
  const questLabel = w => w.quests.map(q => Q.label(questDef(q.id), q.st)).join(" · ");
  const section = x => D.sections.reduce((a, s, i) => x >= s[0] ? i : a, 0);

  function step(w, input, dt = STEP) {
    if (w.done) return [];
    const p = w.p, ev = ctl.move(w, p, input, w.t, dt); w.t += dt; w.stats.time += dt;
    const cx = p.x + PW / 2, cy = p.y + PH / 2;
    w.coins.forEach(c => { if (!c.got && Math.abs(c.x - cx) < 26 && Math.abs(c.y - cy) < 32) { c.got = true; ev.push({type: "coin", x: c.x, y: c.y}); } });
    w.items.forEach(it => {
      if (it.got || (it.fly && !w.fly.there) || Math.abs(it.x - cx) > 28 || Math.abs(it.y - cy) > 40) return;
      it.got = true; p.cheer = 0.5;
      const isNew = it.kind !== "crystal" && Q.find(AREA, it.id);
      if (it.kind === "scroll") L.expose(w, AREA, D.collection.scroll.find(c => c[0] === it.id)[1]);
      ev.push({type: "item", kind: it.kind, id: it.id, x: it.x, y: it.y, isNew});
    });
    if (!w.fly.there) { const pts = D.butterfly[w.fly.path].pts, [bx, by] = pts[w.fly.i]; if (Math.abs(bx - cx) < 105 && Math.abs(by - cy) < 180) { w.fly.i++; if (w.fly.i >= pts.length) { w.fly.i = pts.length - 1; w.fly.there = true; ev.push({type: "butterfly-end"}); } else ev.push({type: "butterfly"}); } }
    w.quests.forEach(q => { const s = qStep(q); if (!s || s.type !== "collect") return; q.items.forEach(it => { if (!it.got && Math.abs(it.x - cx) < 26 && Math.abs(groundY(it.s) - 22 - cy) < 36) { it.got = true; p.cheer = 0.4; ev.push({type: "quest-item", x: it.x, y: groundY(it.s) - 22}, ...questEvent(w, q, {type: "collect", item: s.item})); } }); });
    D.checkpoints.forEach(([x, name], i) => { if (!w.lit.includes(i) && p.on === name && cx > x - 20) { w.lit.push(i); if (i > w.cp) w.cp = i; w.stats.fallsHere = 0; ev.push({type: "checkpoint", i}); } });
    w.puzzles.forEach((z, i) => { if (!z.seen && !z.got && cx > D.puzzles[i].from && cx < D.puzzles[i].to) { z.seen = true; ev.push({type: "puzzle", i}); } });
    if (!w.secret && /^(u[123]|w[123]|fa)$/.test(p.on)) { w.secret = true; ev.push({type: "secret"}); }
    if (p.y > ctl.FALL) {
      const [x, name] = D.checkpoints[w.cp]; Object.assign(p, {x, y: groundY(name) - PH, vx: 0, vy: 0, on: name});
      w.stats.falls++; w.stats.fallsHere++; ev.push({type: "respawn"});
      if (w.stats.fallsHere >= 3 && !w.assist) ev.push({type: "offer-assist"});
    }
    if (w.lamp.placed === 3 && p.on === D.goal[1] && cx > D.goal[0] - 20) ev.push(...finish(w));
    return ev;
  }

  /* ----- Yêu cầu tiếng Nhật ----- */
  function wordAsk(w, slot, id, wrong, voice) {
    const v = word(id), relax = w.play === "relax", help = wrong >= 2 || (relax && wrong >= 1) ? 2 : wrong ? 1 : 0;
    const stage = w.base[slot] !== undefined ? w.base[slot] : L.stage(id), guided = stage < 1 || help >= 2;
    return {slot, id, stage, say: v.reading, kind: "word", support: help, show: {glyph: guided}, audio: !!voice && !w.mute, text: v.vi, glyph: guided ? v.reading : "", ro: help >= 1 || stage < 1 ? v.ro : ""};
  }
  function puzzleRequest(w, i, voice) {
    const p = w.puzzles[i], slot = "p" + i;
    if (p.type === "sound") return kanaView(askFor(w, slot, kana(p.target).id, p.wrong, voice), {slot, label: i === 0 ? "Mảnh năng lượng 1" : "Cổng di tích", puzzle: i});
    if (p.type === "pair" || p.type === "confuse") {
      const a = askFor(w, slot, kana(p.target).id, p.wrong, false);
      const guided = a.stage === 0 || a.support >= 2, k = kana(p.target);
      Object.assign(a, {slot, puzzle: i, kind: guided ? "match" : "recog", audio: false, show: {glyph: guided, ro: p.type === "confuse" || a.support >= 1 || guided, audio: false}});
      if (p.type === "pair") return Object.assign(a, {label: "Ghép cùng âm", text: "", glyph: hira(p.target).ch + (guided ? " → " + p.target : ""), ro: a.show.ro ? k.ro : ""});
      return Object.assign(a, {label: "Chữ dễ nhầm", text: "", glyph: guided ? p.target : "", ro: k.ro});
    }
    if (p.type === "yoon") {
      const ch = p.parts.join(""), k = kana(ch), v = word(p.word), letters = [...v.reading];
      const a = askFor(w, slot, k.id, p.wrong, false), guided = a.stage === 0 || a.support >= 2;
      return Object.assign(a, {slot, puzzle: i, label: "Ghép âm ghép", kind: guided ? "match" : "recog", audio: !!voice && !w.mute, say: v.reading, show: {glyph: guided, ro: true, audio: !!voice && !w.mute}, group: "youon",
        glyph: letters.map((c, j) => (j === p.at || j === p.at + 1) && !guided ? (j - p.at < p.pos ? c : "＿") : c).join(""), ro: k.ro, vi: v.vi, text: ""});
    }
    const a = wordAsk(w, slot, p.word, p.wrong, voice), v = word(p.word), letters = [...v.reading];
    a.puzzle = i;
    if (D.advanced[p.type]) {
      const guided = a.show.glyph, label = D.advanced[p.type].name;
      Object.assign(a, {label, group: GROUP_KEY[p.type], itemSkill: "read", dim: "reading", text: "", vi: v.vi, ro: v.ro});
      if (p.type === "long") return Object.assign(a, {glyph: guided ? v.reading : "", text: guided ? "" : v.vi, vi: guided ? v.vi : ""});
      return Object.assign(a, {glyph: letters.map((c, j) => j === p.hole && !guided ? "＿" : c).join("")});
    }
    if (p.type === "word") return Object.assign(a, {label: "Ghép từ", glyph: a.show.glyph ? v.reading : letters.map((c, j) => j < p.pos ? c : "＿").join(""), text: "", vi: v.vi});
    if (p.type === "missing") return Object.assign(a, {label: "Chữ còn thiếu", glyph: letters.map((c, j) => j === p.hole && !a.show.glyph ? "＿" : c).join(""), text: "", vi: v.vi});
    return Object.assign(a, {label: "Biển chỉ dẫn", glyph: "", text: v.vi, ro: a.show.glyph ? v.reading + " (" + v.ro + ")" : a.ro});
  }
  function questRequest(w, q, voice) {
    const def = questDef(q.id), n = q.wrong, slot = "q-" + q.id;
    if (def.pick === "kana") { const a = askFor(w, slot, kana(q.target).id, n, voice); if (def.listen && voice && !w.mute && a.stage >= 1 && !a.support) Object.assign(a, {kind: "listen", show: {glyph: false, ro: false, audio: true}}); return kanaView(a, {slot, label: def.listen ? "Rùa Kai gọi" : "Ký hiệu cần tìm", quest: q.id}); }
    const a = wordAsk(w, slot, q.target, n, voice); return Object.assign(a, {label: "Mật mã", quest: q.id, glyph: "", ro: a.show.glyph ? word(q.target).reading : a.ro});
  }
  const lampOpen = w => w.machine && w.lamp.placed < 3;
  function request(w, voice) {
    const cx = w.p.x + PW / 2;
    const q = w.quests.find(q => { const s = qStep(q); return s && s.type === "pick" && q.signs.some(g => g.s === w.p.on && Math.abs(g.x - cx) < 100); });
    if (q) return questRequest(w, q, voice);
    if (lampOpen(w) && cx > D.machine[0] - 120) {
      const slot = "b" + w.lamp.placed, ch = w.lamp.order[w.lamp.placed], a = askFor(w, slot, kana(ch).id, w.lamp.wrong, voice, true);
      return kanaView(a, {slot, lamp: true, label: a.kind === "recall" ? "Đọc chữ này" : "Đèn hải đăng"});
    }
    const i = D.puzzles.findIndex(d => cx >= d.from - 10 && cx < d.to);
    return i >= 0 && !w.puzzles[i].got && w.puzzles[i].seen ? puzzleRequest(w, i, voice) : null;
  }

  function near(w) {
    const p = w.p; if (w.done || !p.on) return null;
    const cx = p.x + PW / 2, at = (x, s, r = 36) => p.on === s && Math.abs(cx - x) < r;
    if (at(D.guide[0], D.guide[1])) return {type: "guide", label: "Xem bảng chữ của chuyến đi", x: D.guide[0]};
    if (at(D.mural[0], D.mural[1])) return {type: "mural", label: "Đọc bích họa", x: D.mural[0]};
    if (!w.clam && at(D.clam[0], D.clam[1], 28)) return {type: "clam", label: "Xem con trai ngọc", x: D.clam[0]};
    if (buriedReady(w) && at(D.buried[0], D.buried[1], 30)) return {type: "dig", label: "Đào kho báu", x: D.buried[0]};
    if (at(D.caveSign[0], D.caveSign[1], 30)) return {type: "cavesign", label: "Đọc biển chỉ đường", x: D.caveSign[0]};
    for (const s of D.switches) if (at(s.at[1], s.at[0], 28)) return {type: "switch", label: s.label, id: s.id, x: s.at[1], s: s.at[0]};
    for (const n of npcAt(w)) if (at(n.x, n.s, 34)) return {type: "npc", label: "Nói chuyện với " + D.npcNames[n.id], npc: n.id, x: n.x};
    for (const q of w.quests) { const s = qStep(q); if (s && s.type === "pick") { const k = q.signs.findIndex(g => at(g.x, g.s, 30)); if (k >= 0) return {type: "sign", label: "Chọn cái này", quest: q.id, k, x: q.signs[k].x}; } }
    for (let i = 0; i < w.puzzles.length; i++) { const z = w.puzzles[i]; if (z.got) continue; const k = z.spots.findIndex(g => !g.used && at(g.x, g.s, 34)); if (k >= 0) return {type: "symbol", label: "Chọn ký hiệu này", puzzle: i, k, x: z.spots[k].x}; }
    if (!w.chest && at(D.chest[0], D.chest[1], 34)) return {type: "chest", label: "Mở rương", x: D.chest[0]};
    if (lampOpen(w)) {
      const r = request(w, false), recall = !!(r && r.lamp && r.kind === "recall");
      if (!recall) { const k = D.lamps.findIndex(([x, s]) => at(x, s, 30)); if (k >= 0 && !w.lamp.order.slice(0, w.lamp.placed).includes(w.set[w.lamp.pedestals[k]])) return {type: "lamp", label: "Đưa chữ này vào đèn", k, x: D.lamps[k][0]}; }
      if (at(D.machine[0], D.machine[1])) return {type: "machine", label: recall ? "Đọc chữ trên cơ quan" : "Nghe cơ quan", x: D.machine[0], recall};
    }
    if (!w.machine && at(D.machine[0], D.machine[1])) return {type: "machine", label: "Đặt năng lượng", x: D.machine[0]};
    return null;
  }
  const buriedReady = w => !w.dug && !Q.found(AREA, "buried") && D.maps.every(id => Q.found(AREA, id));
  const clamOpen = w => Water.level(w, "tide") < 0.5 && !!w.sw.cur;
  const judge = (w, r, picked, correct, ok) => K.judge(w, AREA, r, picked, correct, ok);
  function expose(w) { w.set.forEach(ch => L.expose(w, AREA, kana(ch).id)); }
  /* Bích họa giới thiệu đầy đủ các từ của câu đố trước khi yêu cầu dùng */
  const muralWords = w => { const p = w.puzzles[2]; return p.type === "sign" ? p.spots.map(s => s.v) : [p.word]; };
  function solve(w, i, x) {
    const p = w.puzzles[i]; p.got = true; w.p.cheer = 0.9;
    const out = [{type: "fragment", i, count: fragments(w), x}];
    if (p.id === "gate") { w.door = true; out.push({type: "door"}); }
    return out;
  }
  function pickSymbol(w, n, voice) {
    const p = w.puzzles[n.puzzle], g = p.spots[n.k]; p.seen = true;
    const r = puzzleRequest(w, n.puzzle, voice);
    if (p.type === "word" || p.type === "yoon") {
      const yoon = p.type === "yoon", letters = yoon ? p.parts : [...word(p.word).reading], ok = g.v === letters[p.pos], full = letters.join("");
      if (!ok) { judge(w, r, yoon ? letters.slice(0, p.pos).join("") + g.v : g.v, yoon ? full : letters[p.pos], false); p.wrong++; return [{type: "wrong", picked: g.v, ro: (kana(g.v) || {}).ro}]; }
      g.used = true; p.pos++;
      if (p.pos < Math.min(3, letters.length)) return [{type: "letter", ch: g.v, x: n.x}];
      judge(w, r, yoon ? full : word(p.word).reading, yoon ? full : word(p.word).reading, true); return solve(w, n.puzzle, n.x).concat(yoon ? [{type: "built", ch: full}] : []);
    }
    if (D.advanced[p.type]) {
      const reading = word(p.word).reading, fill = v => p.type === "long" ? v : [...reading].map((c, j) => j === p.hole ? v : c).join(""), ok = g.v === p.target;
      judge(w, r, fill(g.v), reading, ok);
      if (!ok) { p.wrong++; return [{type: "wrong", picked: fill(g.v), ro: ""}]; }
      return solve(w, n.puzzle, n.x).concat([{type: "built", ch: reading}]);
    }
    const target = p.type === "missing" ? [...word(p.word).reading][p.hole] : p.type === "sign" ? p.word : p.target;
    const name = v => p.type === "sign" ? word(v).reading : v, ok = g.v === target;
    judge(w, r, name(g.v), name(target), ok);
    if (!ok) { p.wrong++; return [{type: "wrong", picked: name(g.v), ro: p.type === "sign" ? word(g.v).vi : kana(g.v).ro}]; }
    return solve(w, n.puzzle, n.x);
  }
  function light(w, ch) { const b = w.lamp; b.placed++; b.wrong = 0; w.p.cheer = 0.7; return [{type: "lamp", part: b.placed, ch}]; }
  function act(w, voice) {
    const n = near(w); if (!n) return [];
    if (n.type === "guide") { w.guide = true; expose(w); return [{type: "guide"}]; }
    if (n.type === "mural") { w.mural = true; muralWords(w).forEach(id => L.expose(w, AREA, id)); return [{type: "mural", words: muralWords(w)}]; }
    if (n.type === "clam") { if (!clamOpen(w)) return [{type: "clam", open: false, tide: Water.level(w, "tide") >= 0.5, cur: !w.sw.cur}]; w.clam = true; w.p.cheer = 0.9; return [{type: "clam", open: true, x: n.x}]; }
    if (n.type === "dig") { w.dug = true; w.p.cheer = 1; Q.find(AREA, "buried"); W.add("island-buried", 30, AREA); return [{type: "dig", x: n.x}]; }
    if (n.type === "cavesign") { const id = Path.wordOpen(D.caveSign[2]) ? D.caveSign[2] : null; if (id) L.expose(w, AREA, id); return [{type: "cavesign", id}]; }
    if (n.type === "switch") { const on = Water.toggle(w, n.id), s = D.switches.find(q => q.id === n.id); w.p.cheer = 0.4; return [{type: "switch", id: n.id, on, text: on ? s.on : s.off, x: n.x}]; }
    if (n.type === "npc") {
      const q = w.quests.find(q => { const s = qStep(q); return s && (s.type === "talk" || s.type === "give") && s.npc === n.npc; });
      const waiting = w.quests.find(q => { const s = qStep(q); return s && s.npc && s.npc !== n.npc; });
      const text = q ? qStep(q).say : n.npc === "kai" && fragments(w) < 3 ? "Hải đăng cần ba mảnh năng lượng: ở vịnh bè và trong di tích." : waiting ? `${D.npcNames[qStep(waiting).npc]} đang cần bạn đấy.` : "Chúc bạn thuận gió!";
      return [{type: "npc", npc: n.npc, text, mine: !!q, x: n.x}, ...(q ? questEvent(w, q, {type: "talk", npc: n.npc}) : [])];
    }
    if (n.type === "sign") {
      const q = w.quests.find(x => x.id === n.quest), def = questDef(q.id), r = questRequest(w, q, voice), g = q.signs[n.k], ok = g.v === q.target;
      const name = v => def.pick === "kana" ? v : word(v).reading;
      judge(w, r, name(g.v), name(q.target), ok);
      if (!ok) { q.wrong++; return [{type: "wrong", picked: name(g.v), ro: def.pick === "kana" ? kana(g.v).ro : word(g.v).vi}]; }
      q.signs = []; w.p.cheer = 0.8; return [{type: "picked", name: name(g.v), x: n.x}, ...questEvent(w, q, {type: "pick"})];
    }
    if (n.type === "symbol") return pickSymbol(w, n, voice);
    if (n.type === "chest") { w.chest = true; w.p.cheer = 1; return [{type: "chest", x: n.x}, ...flag(w, "chest")]; }
    if (n.type === "machine") {
      if (!w.machine) { if (fragments(w) < 3) return [{type: "machine", missing: 3 - fragments(w)}]; w.machine = true; return [{type: "machine", inserted: true}]; }
      return [{type: "machine", recall: !!n.recall}];
    }
    const b = w.lamp, target = b.order[b.placed], pick = w.set[b.pedestals[n.k]], ok = pick === target, slot = "b" + b.placed;
    const r = kanaView(askFor(w, slot, kana(target).id, b.wrong, voice, true), {slot});
    judge(w, r, pick, target, ok);
    if (!ok) { b.wrong++; return [{type: "wrong", picked: pick, ro: kana(pick).ro}]; }
    return light(w, pick);
  }
  function answer(w, text, voice) {
    const r = request(w, voice); if (!r || r.kind !== "recall" || w.p.x + PW / 2 < D.machine[0] - 60) return [];
    const t = String(text || "").trim().toLowerCase(); if (!/^[a-z]+$/.test(t)) return [{type: "type-help"}];
    const ok = t === kana(r.ch).ro || JP.GC.romaToKana(t, true) === r.ch;
    judge(w, r, t, kana(r.ch).ro, ok);
    if (!ok) { w.lamp.wrong++; return [{type: "wrong", picked: t, typed: true}]; }
    return light(w, r.ch);
  }

  /* ----- Sao là kết quả chơi; trả lời sai không trừ ----- */
  const questDone = w => w.quests.some(q => q.st.done);
  const goals = w => [["Thắp lại ngọn hải đăng", w.lamp.placed === 3], ["Khám phá kho báu bí mật", w.chest], ["Hoàn thành nhiệm vụ phụ", questDone(w)]];
  const stars = w => goals(w).filter(g => g[1]).length;
  function reward(w) {
    const crystals = w.items.filter(i => i.kind === "crystal" && i.got).length, done = w.quests.filter(q => q.st.done).length;
    const coins = collected(w) + 10 + (w.chest ? 15 : 0) + done * 10 + crystals * 3 + (w.clam ? 8 : 0);
    const r = K.reward(w, AREA, coins, {score: stars(w), chest: w.chest, quest: done});
    if (!r.again) { Q.find(AREA, "lamp"); if (w.chest) W.grant("shell", AREA); }
    return Object.assign(r, {crystals});
  }
  function finish(w) { if (w.done) return []; w.done = true; return [Object.assign({type: "win", stars: stars(w)}, reward(w))]; }
  const catalog = () => ["treasure", "scroll", "badge"].flatMap(kind => D.collection[kind].map(c => ({id: c[0], kind, c})));
  const progress = () => Q.progress(AREA, catalog());
  const save = store.save;
  function load() {
    try {
      const w = store.read();
      if (!w || w.v !== 1 || !PLAY[w.play] || !Array.isArray(w.puzzles) || w.puzzles.length !== 3 || !w.set.every(kana) || !word(w.word) || !D.checkpoints[w.cp] || !w.quests.every(q => questDef(q.id))) return null;
      const [x, s] = D.checkpoints[w.cp]; Object.assign(w.p, {x, y: groundY(s) - PH, vx: 0, vy: 0, on: s, buffer: 0, coyote: 0});
      /* công tắc dòng nước và bè về trạng thái ổn định */
      w.heard = {}; w.mute = false; w.swT = {};
      return w;
    } catch (e) { return null; }
  }
  const best = () => K.best(AREA);

  /* ----- Chơi tự động (kiểm thử, quay video): chỉ dùng đúng các nút như người chơi -----
     o: {wrongFirst, secret, quests, switches, items} (mặc định làm hết, trừ khi đặt false) */
  function plan(w, o = {}) {
    const steps = [], add = (x, list) => steps.push([x, list]);
    add(D.guide[0], [["b0", D.guide[0], "act"]]);
    if (o.switches !== false && !w.sw.cur) add(1594, [["i1", 1594, "act"]]);
    if (o.switches !== false && !w.sw.vine) add(3668, [["r0", 3668, "act"]]);
    w.puzzles.forEach((z, i) => {
      if (z.got) return; const list = [];
      if (i === 2) list.push(["r0", D.mural[0], "act"]);
      if (z.type === "word" || z.type === "yoon") { const letters = z.type === "yoon" ? z.parts : [...word(z.word).reading].slice(0, 3); if (o.wrongFirst) { const bad = z.spots.find(s => s.v !== letters[0]); list.push([bad.s, bad.x, "act"]); } letters.slice(z.pos).forEach(c => { const s = z.spots.find(q => q.v === c && !q.used); list.push([s.s, s.x, "act"]); }); }
      else { const target = z.type === "missing" ? [...word(z.word).reading][z.hole] : z.type === "sign" ? z.word : z.target, good = z.spots.find(s => s.v === target); if (o.wrongFirst) { const bad = z.spots.find(s => s.v !== target); list.push([bad.s, bad.x, "act"]); } list.push([good.s, good.x, "act"]); }
      add([1700, 2900, 3500][i], list);
    });
    const cave = [], isLow = s => D.tide.low.some(q => q[0] === s), isHigh = s => /^u[23]$/.test(s), pearl = o.switches !== false && !w.clam;
    const wantItems = o.items === false ? [] : w.items.filter(it => !it.got);
    const low = wantItems.filter(it => isLow(it.s)), high = wantItems.filter(it => isHigh(it.s) || it.s === "u1");
    if (low.length || pearl) { if (w.sw.tide) cave.push(["e1", 3945, "act"]); if (low.length) { low.sort((a, b) => a.x - b.x).forEach(it => cave.push([it.s, it.x, ""])); cave.push(["w3", 4545, ""]); } if (pearl) cave.push(["c0", D.clam[0], "act"]); cave.push(["c0", 4700, ""]); }
    if (o.secret !== false || high.length) { const raised = low.length || pearl ? false : w.sw.tide; if (!raised) cave.push(["e1", 3945, "act"]); cave.push(["u2", 4330, ""]); high.sort((a, b) => a.x - b.x).forEach(it => cave.push([it.s, it.x, ""])); if (o.secret !== false) cave.push(["u3", D.chest[0], "act"]); cave.push(["c0", 4720, ""]); }
    if (cave.length) add(4000, cave);
    wantItems.filter(it => !isLow(it.s) && !isHigh(it.s) && it.s !== "u1" && (o.switches !== false || (it.s !== "p3" && it.s !== "s2"))).forEach(it => add(it.fly ? D.butterfly[w.fly.path].end[1] + 1 : it.x, [[it.s, it.x, ""]]));
    if (o.quests !== false) w.quests.forEach(q => {
      const def = questDef(q.id), npc = id => def.npcs[id];
      def.steps.forEach((s, i) => {
        if (i < q.st.step) return;
        if (s.type === "talk") add(npc(s.npc)[1], [[npc(s.npc)[0], npc(s.npc)[1], "act"]]);
        if (s.type === "collect") q.items.forEach(it => add(it.x, [[it.s, it.x, ""]]));
        if (s.type === "pick") { const good = q.signs.find(g => g.v === q.target), bad = q.signs.find(g => g.v !== q.target), x = o.wrongFirst ? Math.max(bad.x, good.x) : good.x; add(x, (o.wrongFirst ? [[bad.s, bad.x, "act"]] : []).concat([[good.s, good.x, "act"]])); }
        if (s.type === "give") add(def.id === "treasure" ? 4730 : npc(s.npc)[1] + 2, [[npc(s.npc)[0], npc(s.npc)[1], "act"]]);
      });
    });
    const out = steps.sort((a, b) => a[0] - b[0]).flatMap(s => s[1]);
    out.push(["l0", D.machine[0], "act"]);
    [0, 1, 2].forEach(i => out.push(["l0", i, "lamp"]));
    out.push(["l0", D.goal[0] + 30, ""]);
    return out;
  }
  function pilot(w, o = {}) {
    const steps = plan(w, o); let i = 0;
    const next = () => {
      if (i >= steps.length) return {input: {right: true, held: true}};
      let [s, x, a] = steps[i], typed = false;
      if (a === "lamp") {
        if (w.lamp.placed > x) { i++; w.hop = null; return next(); }
        const probe = Object.assign({}, w, {p: Object.assign({}, w.p, {x: D.machine[0] - PW / 2})}), r = request(probe, !!o.voice);
        if (r && r.kind === "recall") { typed = true; x = D.machine[0]; } else x = D.lamps[w.lamp.pedestals.findIndex(k => w.set[k] === w.lamp.order[w.lamp.placed])][0];
        a = "act";
      }
      const input = ctl.travel(w, s, x);
      if (input) return {input};
      w.hop = null;
      if (steps[i][2] !== "lamp") i++;
      if (typed) return {do: "type", text: kana(w.lamp.order[w.lamp.placed]).ro, at: [s, x]};
      return a === "act" ? {do: "act", at: [s, x]} : next();
    };
    return {next, at: () => i, length: steps.length, steps};
  }

  return {PW, PH, STEP, PLAY, D, AREA, create, chooseAdvanced, advancedSpec, advTypes, weakness, chooseSet, chooseWord, openWords, newCount, makePuzzle, surfaces, move: ctl.move, travel: ctl.travel, step, request, puzzleRequest, heard, near, act, answer, collected, stars, goals, reward, save, load, best, plan, pilot, groundY,
    npcAt, qStep, questDef, questLabel, questRequest, learnedWords, fragments, section, catalog, progress, muralWords, hira, buriedReady, clamOpen};
})();
