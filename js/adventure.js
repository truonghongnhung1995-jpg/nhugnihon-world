/* Piggy Adventure (bản chơi thử): phiêu lưu 2D trên Canvas, phong cách "2D có chiều sâu nhẹ" đã duyệt.
   Phần luật chơi (world, step, nhiệm vụ) tách khỏi phần vẽ để kiểm thử được. Chạy, nhảy, rơi nước KHÔNG tạo dữ liệu học;
   chỉ ghi khi nhiệm vụ thật sự kiểm tra tiếng Nhật (ghép từ, đọc biển, hiểu lời nhờ). */
JP.adventure = (() => {
  const u = JP.u, C = JP.C, S = JP.S, D = JP.data.adventure;
  const H = 440, GROUND = 370, VIEW = 360, PW = 34, PH = 42, STEP = 1 / 60;
  const PLAY = {relax: {label: "Thư giãn", speed: 150, g: 1200, jump: 540}, normal: {label: "Bình thường", speed: 175, g: 1400, jump: 560}, hard: {label: "Thử thách", speed: 200, g: 1500, jump: 560}};
  const JA = {auto: "Tự động", learned: "Chỉ từ đã học", new: "Thử thách từ mới"};
  const byReading = r => C.vocabList.find(w => w.reading === r);
  const level = id => D.levels.find(l => l.id === id);
  const shuffle = a => u.shuffle(a);

  /* ----- Chọn từ (dùng chung bộ xếp ưu tiên của trò chơi): khoảng 60% đã học, 30% yếu hoặc đến hạn, 10% mới có hỗ trợ ----- */
  const spellable = w => w.type === "word" && w.pos === "Danh từ" && /^[ぁ-ん]{2,3}$/.test(w.reading) && !/[ゃゅょっ]/.test(w.reading);
  function pickWord(mode, rnd = Math.random()) {
    const all = C.vocabList.filter(spellable), idx = JP.GC.skillIndex(), have = all.filter(w => JP.srs.card(w.id));
    const weak = have.filter(w => JP.GC.tier(w.id, idx) <= 1), known = have.filter(w => !weak.includes(w));
    const starters = D.starters.map(byReading).filter(w => w && spellable(w));
    const fresh = starters.filter(w => !JP.srs.card(w.id)).concat(all.filter(w => !JP.srs.card(w.id) && w.set !== "kana" && w.level === "N5"));
    const one = list => list.length ? u.sample(list.slice(0, 40), 1)[0] : null;
    if (mode === "learned") { const w = one(rnd < 0.33 && weak.length ? weak : have); return w ? {word: w, isNew: false} : null; }
    if (mode === "new") { const w = one(fresh) || one(have); return {word: w, isNew: !JP.srs.card(w.id)}; }
    const order = rnd < 0.6 ? [known, weak, starters] : rnd < 0.9 ? [weak, known, starters] : [fresh, known, weak];
    const w = one(order.find(l => l.length) || starters);
    return {word: w, isNew: !JP.srs.card(w.id)};
  }

  /* Chế độ "chỉ từ đã học": hướng, màu, số cũng phải là từ đã có trong lịch ôn */
  const learnedIdx = (readings) => readings.map((r, i) => [byReading(r), i]).filter(([w]) => w && JP.srs.card(w.id)).map(x => x[1]);
  const choose = (all, allowed, rnd) => allowed.length ? allowed[Math.floor(rnd * allowed.length)] : null;

  /* ----- Thế giới ----- */
  function create(id, opts = {}) {
    const L = level(id), ja = opts.ja || "auto", rnd = opts.random || Math.random;
    const w = {id, kind: L.kind, play: PLAY[opts.play] ? opts.play : "normal", ja, len: L.len, p: {x: L.start, y: GROUND - PH, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, safe: L.start, squash: 0},
      items: [], hint: false, wrong: 0, done: false, stars: 0, time: 0, mission: null};
    if (L.kind === "word") {
      const pick = opts.word ? {word: opts.word, isNew: !JP.srs.card(opts.word.id)} : pickWord(ja, rnd()); if (!pick) return null;
      const chars = [...pick.word.reading], pool = shuffle("あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん".split("").filter(c => !chars.includes(c)));
      /* chữ đúng đặt theo chiều đi tới; chữ nhiễu ở các chỗ còn lại */
      const at = shuffle(L.spots.map((_, i) => i)).slice(0, chars.length).sort((a, b) => a - b);
      w.items = L.spots.map((s, i) => ({id: "i" + i, type: "letter", x: s[0], y: s[1], ch: at.includes(i) ? chars[at.indexOf(i)] : pool[i]}));
      w.mission = {word: pick.word.id, isNew: pick.isNew, got: 0, recorded: false};
    } else if (L.kind === "sign") {
      const dirs = D.directions.map(d => d[0]), dir = opts.dir !== undefined ? opts.dir : choose(dirs, ja === "learned" ? learnedIdx(dirs) : dirs.map((_, i) => i), rnd());
      if (dir === null) return null;
      w.items = Object.entries(L.chests).map(([key, [x, y]]) => ({id: key, type: "chest", x, y, open: false}));
      w.mission = {dir, recorded: false};
    } else {
      const names = D.colors.map(c => c[0]), all = list => list.map((_, i) => i);
      const color = opts.color !== undefined ? opts.color : choose(names, ja === "learned" ? learnedIdx(names) : all(names), rnd());
      const pickCount = opts.count || choose(D.counts, ja === "learned" ? learnedIdx(D.counts) : all(D.counts), rnd()), count = opts.count || (pickCount === null ? null : pickCount + 1);
      if (color === null || count === null) return null;
      /* luôn đủ hoa đúng màu, thêm ít nhất 3 hoa màu khác */
      const colors = shuffle(L.spots.map((_, i) => i < count + 1 ? color : (color + 1 + (i % (D.colors.length - 1))) % D.colors.length));
      w.items = L.spots.map((s, i) => ({id: "f" + i, type: "flower", x: s[0], y: s[1], color: colors[i], taken: false}));
      w.mission = {color, count, bag: [], tries: 0, recorded: false};
    }
    return w;
  }

  const surfaces = L => L.ground.map(([a, b]) => ({a, b, y: GROUND})).concat(L.plats.map(([x, y, w]) => ({a: x, b: x + w, y})));
  /* Một bước vật lý cố định. input: {left, right, jump (vừa bấm)} */
  function step(w, input, dt = STEP) {
    const ev = []; if (w.done) return ev;
    const p = w.p, cfg = PLAY[w.play], L = level(w.id);
    w.time += dt;
    p.vx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * cfg.speed;
    if (p.vx) p.face = p.vx > 0 ? 1 : -1;
    p.coyote = p.ground ? 0.1 : Math.max(0, p.coyote - dt);
    if (input.jump && (p.ground || p.coyote > 0)) { p.vy = -cfg.jump; p.ground = false; p.coyote = 0; ev.push({type: "jump"}); }
    p.vy += cfg.g * dt;
    p.x = Math.max(0, Math.min(w.len - PW, p.x + p.vx * dt));
    const before = p.y + PH; p.y += p.vy * dt; const after = p.y + PH, was = p.ground; p.ground = false;
    if (p.vy >= 0) for (const s of surfaces(L)) if (p.x + PW > s.a && p.x < s.b && before <= s.y + 0.01 && after >= s.y) { p.y = s.y - PH; p.vy = 0; p.ground = true; if (!was) { p.squash = 0.12; ev.push({type: "land"}); } if (s.y === GROUND && p.x >= s.a && p.x + PW <= s.b) p.safe = p.x; break; }
    p.squash = Math.max(0, p.squash - dt);
    if (p.y > H + 40) { p.x = p.safe; p.y = GROUND - PH; p.vy = 0; p.ground = true; ev.push({type: "splash"}); }
    if (w.kind === "word") w.items.filter(i => !i.taken && overlap(p, i, 16)).forEach(i => ev.push(...takeLetter(w, i)));
    if (w.kind === "word") { const c = L.chest; if (!w.done && w.mission.got === C.vocab[w.mission.word].reading.length && Math.abs(p.x + PW / 2 - c[0]) < 36 && p.ground) ev.push(...finishWord(w)); }
    return ev;
  }
  const overlap = (p, i, r) => i.x > p.x - r && i.x < p.x + PW + r && i.y > p.y - r && i.y < p.y + PH + r;

  /* Thao tác "Mở", "Hái", "Đưa hoa" khi đứng gần: chọn có chủ ý, đi ngang qua không tính */
  function near(w) {
    const p = w.p, cx = p.x + PW / 2, feet = p.y + PH, L = level(w.id);
    if (w.done || !p.ground) return null;
    if (w.kind === "sign") { const c = w.items.find(i => !i.open && Math.abs(i.x - cx) < 38 && Math.abs(i.y - feet) < 12); return c ? {label: "Mở rương", item: c} : null; }
    if (w.kind === "gift") {
      const f = w.items.find(i => !i.taken && Math.abs(i.x - cx) < 30 && Math.abs(i.y - feet) < 12);
      if (f) return {label: "Hái hoa", item: f};
      if (Math.abs(L.cat[0] - cx) < 56 && Math.abs(L.cat[1] - feet) < 12 && w.mission.bag.length) return {label: "Đưa hoa", item: "cat"};
    }
    return null;
  }
  function act(w) {
    const n = near(w); if (!n) return [];
    if (w.kind === "sign") return openChest(w, n.item);
    if (n.item === "cat") return give(w);
    n.item.taken = true; w.mission.bag.push(n.item.id); return [{type: "pick", item: n.item}];
  }
  function giveBack(w) { const id = w.mission.bag.pop(); const f = w.items.find(i => i.id === id); if (f) f.taken = false; return !!f; }

  /* ----- Ghi bằng chứng học: đúng một lần cho mỗi nhiệm vụ ----- */
  function record(w, ok, words, skill, m) {
    if (w.mission.recorded) return; w.mission.recorded = true;
    words.filter(Boolean).forEach(x => JP.GC.record(x.id, ok, skill, "adventure", "recog", w.hint, ok ? null : m));
  }
  const stars = w => w.wrong === 0 && !w.hint ? 3 : w.wrong <= 1 ? 2 : 1;
  function win(w) { w.done = true; w.stars = stars(w); S.log({act: "adventure", item: w.id, score: w.stars, total: 3}); return {type: "win", stars: w.stars}; }

  function takeLetter(w, i) {
    const word = C.vocab[w.mission.word], need = [...word.reading][w.mission.got];
    if (i.ch !== need) { if (i.cool > w.time) return []; i.cool = w.time + 1.2; w.wrong++; return [{type: "no", text: `“${i.ch}” chưa phải chữ tiếp theo.`}]; }
    i.taken = true; w.mission.got++;
    return [{type: "yes", text: `Được chữ “${i.ch}”.`}];
  }
  function finishWord(w) {
    const word = C.vocab[w.mission.word];
    /* Chạm nhầm một lần có thể do điều khiển: không ghi gì; từ hai lần mới tính là chưa nắm */
    if (w.wrong === 0) record(w, true, [word], "write");
    else if (w.wrong >= 2) record(w, false, [word], "write", {ask: "Ghép từ có nghĩa: " + word.vi, show: word.vi, picked: "Chọn nhầm chữ " + w.wrong + " lần", correct: word.reading, why: "", kind: "tiles"});
    return [win(w)];
  }
  function openChest(w, c) {
    const [reading, key] = D.directions[w.mission.dir], right = byReading(reading);
    c.open = true;
    if (c.id !== key) {
      w.wrong++; const other = D.directions.find(d => d[1] === c.id)[0];
      record(w, false, [right], "read", {ask: "Biển ghi: たからは " + reading + " です。", show: reading, picked: other, correct: reading, why: reading + " = " + right.vi, kind: "mc"});
      return [{type: "no", text: "Rương này trống. Đọc lại biển nhé."}];
    }
    record(w, true, [right], "read");
    return [win(w)];
  }
  function give(w) {
    const m = w.mission, picked = m.bag.map(id => w.items.find(i => i.id === id)), need = D.colors[m.color], countWord = byReading(D.counts[m.count - 1]);
    const colorOk = picked.every(f => f.color === m.color), countOk = picked.length === m.count;
    m.tries++;
    if (m.tries === 1) {
      const bad = {ask: `Mèo nhờ: ${need[0]} はなを ${D.counts[m.count - 1]} ください。`, show: need[0] + " / " + D.counts[m.count - 1], picked: picked.length + " hoa" + (colorOk ? "" : ", có hoa khác màu"), correct: m.count + " hoa " + byReading(need[0]).vi, why: "", kind: "mc"};
      if (!m.recorded) { m.recorded = true; [[byReading(need[0]), colorOk], [countWord, countOk]].forEach(([x, ok]) => x && JP.GC.record(x.id, ok, "meaning", "adventure", "recog", w.hint, ok ? null : bad)); }
    }
    if (colorOk && countOk) return [win(w)];
    w.wrong++;
    while (giveBack(w)) { /* trả hết hoa về chỗ cũ để hái lại */ }
    return [{type: "no", text: !colorOk ? "ねこ: ちがいます。 Màu chưa đúng." : "ねこ: ちがいます。 Số hoa chưa đúng."}];
  }

  /* ----- Lời nhiệm vụ ----- */
  function brief(w) {
    if (w.kind === "word") { const x = C.vocab[w.mission.word]; return {ja: "かぎの ことば： " + [...x.reading].map((c, i) => i < w.mission.got ? c : "＿").join(" "), say: w.mission.isNew ? x.reading : "", vi: `Từ có nghĩa “${x.vi}”.` + (w.mission.isNew ? ` Từ mới: ${x.reading}.` : ""), show: true}; }
    if (w.kind === "sign") { const d = D.directions[w.mission.dir][0]; const t = "たからは " + d + " です。"; return {ja: t, say: t, vi: "Kho báu ở phía " + byReading(d).vi + ".", show: false}; }
    const m = w.mission, t = `${D.colors[m.color][0]} はなを ${D.counts[m.count - 1]} ください。`;
    return {ja: t, say: t, vi: `Cho mình ${m.count} bông hoa ${byReading(D.colors[m.color][0]).vi}.`, show: false, bag: m.bag.length};
  }
  const bestStars = id => S.events.filter(e => e.act === "adventure" && e.item === id).reduce((a, e) => Math.max(a, e.score || 0), 0);
  const SAVE = "jp-adv";
  const save = w => { try { if (w && !w.done) localStorage.setItem(SAVE, JSON.stringify(w)); else localStorage.removeItem(SAVE); } catch (e) {} };
  const saved = () => { try { const w = JSON.parse(localStorage.getItem(SAVE)); const ok = w && level(w.id) && w.p && Array.isArray(w.items) && w.mission && (w.kind !== "word" || C.vocab[w.mission.word]); return ok ? w : null; } catch (e) { return null; } };

  return {PLAY, JA, H, GROUND, VIEW, PW, PH, STEP, level, create, step, near, act, giveBack, brief, pickWord, spellable, surfaces, bestStars, save, saved};
})();
