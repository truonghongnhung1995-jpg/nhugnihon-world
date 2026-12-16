/* Trò chơi: màn chọn, khung một lượt chơi, Mưa chữ, Xếp chữ thành từ, Nghe nhanh, Điền từ vào câu.
   Lật thẻ và Nghe–nhắc lại có màn riêng trong games-extra.js. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, G = JP.GC;
  const GAMES = {
    rain: {name: "Mưa chữ", glyph: "雨", desc: "Chữ rơi xuống, bạn tự gõ cách đọc hoặc nghĩa. Không có sẵn đáp án.",
      howto: "Ví dụ: thấy chữ か thì gõ ka. Thấy nghĩa “mưa” thì gõ ame, app tự đổi thành あめ."},
    build: {name: "Xếp chữ thành từ", glyph: "積", desc: "Xem nghĩa hoặc nghe, rồi xếp các ô kana thành từ đúng.",
      howto: "Ví dụ: nghĩa “mưa” thì bấm あ rồi め. Bí thì bấm Gợi ý để được chỉ ô tiếp theo."},
    listen: {name: "Nghe nhanh", glyph: "聞", desc: "Nghe rồi chọn hoặc gõ đáp án. Luyện âm dài, âm ngắt, âm đục.", voice: true, answerStyle: true,
      scopes: [["hira", "Hiragana"], ["kata", "Katakana"], ["n5", "Từ N5"], ["pairs", "Âm dễ nhầm"], ["weak", "Mục hay sai"]],
      howto: "Ví dụ ở phạm vi Âm dễ nhầm: nghe rồi phân biệt きて và きって. Người mới nghe chậm; Thử thách đọc nhanh dần."},
    fill: {name: "Điền từ vào câu", glyph: "文", desc: "Câu tiếng Nhật thiếu một từ, bạn tự nhớ và gõ vào.", stage: 3,
      scopes: [["hira", "Câu Hiragana"], ["kata", "Câu có từ Katakana"], ["n5", "Câu N5"], ["weak", "Mục hay sai"]],
      howto: "Ví dụ: ＿＿＿が ふって います (trời đang mưa) thì gõ ame."}
  };
  const SCOPES = [["hira", "Hiragana"], ["kata", "Katakana"], ["n5", "Từ N5"], ["weak", "Mục hay sai"]];
  const LENS = [[3, "Nhanh · 3 phút"], [5, "Chuẩn · 5 phút"], [10, "Sâu · 10 phút"], [0, "Tự do"]];
  const COUNT = {3: 10, 5: 18, 10: 35, 0: Infinity}; /* chế độ người mới: tính theo số câu, không bấm giờ */
  const pref = {scope: "hira", len: 3, mode: "new", answer: "choose", unit: "word"};
  let live = null; /* lượt đang chơi */

  function stop() {
    if (!live) return;
    const x = live; live = null;
    clearTimeout(x.fallT); clearInterval(x.clockT); if (x.cleanup) x.cleanup();
    /* Rời trang giữa lượt: vẫn ghi lượt dở dang (không tính kỷ lục) */
    if (!x.finished && x.partial) { const r = x.partial(); if (r && r.total > 0) G.finish(r.game, Object.assign(r, {mode: "partial"})); }
  }
  JP.games = {stop, GAMES, COUNT, setLive: x => { stop(); live = x; return x; }, isLive: x => live === x};

  /* Giai đoạn 3 (câu và nói) mở sau kiểm tra Hiragana; giai đoạn 4 (Kanji, hội thoại) mở sau kiểm tra cuối bảng chữ */
  const STAGES = {3: ["L1-15", "từ vựng và câu"], 4: ["L1-26", "Kanji và hội thoại"]};
  const gateOf = id => {
    const st = STAGES[GAMES[id].stage];
    if (!st || S.settings.mode === "free" || S.isDone(st[0])) return null;
    const L = C.lessons[st[0]];
    return {lesson: st[0], text: `Trò này thuộc giai đoạn ${st[1]}. Nó mở sau khi bạn hoàn thành “${L ? L.title : st[0]}”, hoặc khi chuyển sang chế độ Học tự do.`};
  };
  JP.games.gateOf = gateOf;

  /* ----- Nội dung riêng của từng trò ----- */
  function pairItems() {
    return (JP.data.pairs || []).map((p, i) => ({id: "pair:" + i, type: "pair", kind: p[0], members: p.slice(1).map(s => {
      const [reading, ro, vi] = s.split("|"); const w = C.vocabList.find(x => x.reading === reading);
      return {id: w ? w.id : "pair:" + reading, ref: w ? w.id : null, type: "word", reading, jp: reading, ro, vi};
    })}));
  }
  const TAIL = /^(が|は|を|に|で|の|と|も|へ|や|か|よ|ね|です|でした|だ|から|まで|。|、|！|？)*$/;
  /* Tìm đúng từ trong câu ví dụ (đứng đầu một cụm, sau nó chỉ là trợ từ hoặc です) rồi thay bằng chỗ trống */
  function blank(w) {
    /* Câu N5 có furigana: tìm đúng {từ:cách đọc} hoặc từ viết kana; động, tính từ đã chia thì bỏ qua */
    if (w.set === "n5") {
      const raw = w.ex.raw || "", mark = `{${w.jp}:${w.reading}}`;
      if (raw.includes(mark)) return raw.replace(mark, "＿＿＿");
      if (/[{}]/.test(w.jp)) return null;
    }
    const tokens = ((w.set === "n5" ? w.ex.raw : w.ex.jp) || "").split(/(\s+)/);
    for (let i = 0; i < tokens.length; i++) for (const f of [w.jp, w.reading]) {
      if (f && tokens[i].startsWith(f) && TAIL.test(tokens[i].slice(f.length))) { const t = tokens.slice(); t[i] = "＿＿＿" + tokens[i].slice(f.length); return t.join(""); }
    }
    return null;
  }
  function itemsOf(game, scope) {
    if (GAMES[game].items) return GAMES[game].items(scope);
    if (game === "build") return G.wordPool(scope);
    /* Cặp âm: chỉ đưa cặp mà cả hai từ gồm chữ đã học */
    if (game === "listen" && scope === "pairs") return pairItems().filter(p => p.members.every(m => G.readable(m.reading)));
    if (game === "fill") {
      const ok = w => w.type === "word" && !!blank(w);
      return G.padReadable(G.pool(scope).filter(w => ok(w) && G.readable(w.reading)), scope, ok);
    }
    return G.pool(scope);
  }
  JP.games.itemsOf = itemsOf; JP.games.blank = blank; JP.games.pref = pref; JP.games.pairItems = pairItems;

  /* ================= MÀN CHỌN ================= */
  JP.views.games = (root, id) => {
    stop(); JP.timer.set(null);
    if (id === "stats") return JP.games.stats(root);
    if (GAMES[id]) return setup(root, id);
    const tips = JP.games.suggest();
    const ORDER = ["rain", "build", "listen", "fill", "order", "speak", "kanji", "dialog", "reply", "flip"];
    root.innerHTML = `<nav class="crumb"><a href="#practice">Luyện tập</a> › Trò chơi</nav>
      <header class="page-head">${JP.mascot.side("cheer")}<h1>Trò chơi</h1><a class="btn small" href="#games/stats">Thống kê</a></header>
      <section class="card nextcard"><p class="eyebrow">Gợi ý hôm nay</p>${tips.length ? tips.map(t => `<div class="lvl-row"><span><b>${GAMES[t.id].name}</b><br><span class="muted small">${u.esc(t.why)}</span></span><a class="btn small primary" href="#games/${t.id}">Chơi</a></div>`).join("") + `<p class="muted small">Không bắt buộc chơi hết. Mỗi trò chỉ cần 3–5 phút.</p>` : `<p class="muted small">Hãy bắt đầu bài Hiragana đầu tiên để mở trò chơi.</p><a class="btn small" href="#path">Đến lộ trình</a>`}</section>
      <h2 class="sub-h">Piggy World · bản chơi thử</h2><div class="sk-list">${[["world", "街", "Nhugnihon World", "Thế giới sống Sakura-machi (Mốc 1: đi bộ, ngày/đêm)"], ["forest", "森", "Hiragana Forest", "Khu rừng phiêu lưu: tìm đá, thắp cầu"], ["island", "島", "Katakana Island", "Hòn đảo: bè, thủy triều, hải đăng"], ["adventure", "冒", "Piggy Adventure", "Chạy, nhảy, giải nhiệm vụ"], ["cafe", "店", "Piggy Café", "Nhận đơn, bưng món, tính tiền"], ["detective", "探", "Piggy Detective", "Tìm đồ, đọc manh mối, kết luận"], ["bubble", "泡", "Kana Bubble", "Bắn bóng ghép chữ cùng âm"], ["town", "町", "Khu phố nhỏ", "Khám phá, tìm đồ, trò chuyện"]].map(([h, g, t, d]) => `<a class="card sk-row" href="#${h}"><span class="sk-g jp" aria-hidden="true">${g}</span><span class="sk-t"><b>${t}</b><small class="muted">${d}</small></span></a>`).join("")}</div><h2 class="sub-h">Trò luyện nhanh</h2>
      <div class="bt-grid">${ORDER.map((k, i) => {
        const g = GAMES[k], b = G.best(k);
        const state = gateOf(k) ? "Chưa mở" : g.voice && !JP.speech.status().ok ? "Cần giọng đọc" : b.score && k !== "speak" ? `Kỷ lục: ${b.score} điểm` : "Chưa có kỷ lục";
        return JP.tiles.big({href: "#games/" + k, glyph: g.glyph, name: g.name, desc: `${u.esc(g.desc)}<br><i>${state}</i>`}, i);
      }).join("")}</div>
      <p class="muted small">Trò chơi lấy trước những mục đến hạn ôn và mục bạn hay sai. Đây là phần bổ sung cho bài học và ôn tập.</p>`;
  };

  function setup(root, id) {
    const g = GAMES[id], scopes = g.scopes || SCOPES;
    if (!scopes.some(s => s[0] === pref.scope)) pref.scope = scopes[0][0];
    if (pref.scope === "hira" && !G.unlocked("hira") && G.unlocked("kata")) pref.scope = "kata";
    const gate = gateOf(id);
    const open = g.noScript ? true : pref.scope === "pairs" ? G.unlocked("hira") || G.unlocked("kata") : G.unlocked(pref.scope);
    const voice = JP.speech.status();
    const n = open && !gate ? itemsOf(id, pref.scope).length : 0;
    const first = G.firstLesson(pref.scope === "kata" || pref.scope === "n5" ? pref.scope : "hira");
    const seg = (key, list) => `<div class="row wrap" role="group">${list.map(([v, l]) => `<button class="pchip g-opt" data-k="${key}" data-v="${v}" aria-pressed="${String(pref[key]) === String(v)}">${l}</button>`).join("")}</div>`;
    root.innerHTML = `<nav class="crumb"><a href="#practice">Luyện tập</a> › <a href="#games">Trò chơi</a> › ${g.name}</nav>
      <header class="page-head">${JP.mascot.side({rain: "think", build: "write", listen: "listen", fill: "write", order: "think", speak: "listen", kanji: "study", dialog: "listen", reply: "cheer", flip: "review"}[id] || "wave")}<h1>${g.name}</h1></header>
      <section class="card"><p>${g.desc}</p><p class="muted small">${g.howto}</p></section>
      <section class="card"><h2>Chế độ</h2>${seg("mode", [["new", "Người mới"], ["challenge", "Thử thách"]])}
        <p class="muted small">${pref.mode === "new" ? "Không bấm giờ, có gợi ý, sai không bị trừ điểm. Độ khó tự điều chỉnh." : "Có đồng hồ, tốc độ tăng dần, tính điểm và chuỗi đúng, không có gợi ý."}</p>
        <h2>Phạm vi</h2>${seg("scope", scopes)}
        ${g.answerStyle ? `<h2>Cách trả lời</h2>${seg("answer", [["choose", "Chọn đáp án"], ["type", "Tự gõ"]])}` : ""}
        ${g.unitStyle ? `<h2>Độ dài</h2>${seg("unit", [["word", "Từ đơn"], ["sentence", "Cả câu"]])}` : ""}
        ${g.noLen ? "" : `<h2>Thời lượng</h2>${seg("len", LENS)}`}
        ${S.settings.mode === "free" ? `<div class="callout warn"><p>Bạn đang ở chế độ Học tự do: trò chơi dùng cả chữ chưa học.</p></div>` : ""}
        ${gate ? `<div class="callout tip"><b>Chưa mở</b><p>${u.esc(gate.text)}</p><a class="btn primary small" href="#lesson/${gate.lesson}">Xem bài đó</a> <a class="btn ghost small" href="#profile/settings">Đổi chế độ học</a></div>`
          : g.voice && !voice.ok ? `<div class="callout warn"><b>Cần giọng đọc tiếng Nhật</b><p>${u.esc(voice.reason)}</p><a class="btn small" href="#profile/audio">Cách cài giọng đọc</a></div>`
          : !open ? `<div class="callout tip"><b>Chưa mở</b><p>Hãy bắt đầu bài ${pref.scope === "kata" ? "Katakana" : pref.scope === "n5" ? "N5" : "Hiragana"} đầu tiên, trò chơi sẽ mở với đúng những chữ bạn đang học.</p>${first ? `<a class="btn primary small" href="#lesson/${first.id}">Đến bài ${u.esc(first.title)}</a>` : ""}</div>`
          : (id === "build" || id === "fill") && n === 1 ? `<div class="empty">Mới có 1 từ gồm toàn chữ bạn đã học. Hãy học thêm một hàng chữ, hoặc chơi Mưa chữ trước.</div>`
          : (id === "build" || id === "fill") && !n && pref.scope !== "weak" ? `<div class="empty">Chưa có từ nào gồm toàn chữ bạn đã học. Hãy học thêm một hàng chữ, hoặc chơi Mưa chữ trước.</div>`
          : n ? `<p class="small muted">${n} mục trong phạm vi này.</p><button class="btn primary" id="gStart">Bắt đầu chơi</button>`
          : `<div class="empty">${pref.scope === "weak" ? "Chưa có mục hay sai phù hợp. Hãy chơi hoặc làm bài tập thêm." : pref.scope === "pairs" ? "Chưa có cặp âm nào gồm toàn chữ bạn đã học. Hãy học thêm vài hàng chữ." : "Chưa có mục phù hợp."}</div>`}
      </section>`;
    u.$$(".g-opt", root).forEach(b => b.onclick = () => { pref[b.dataset.k] = b.dataset.k === "len" ? +b.dataset.v : b.dataset.v; setup(root, id); });
    const go = u.$("#gStart", root); if (go) go.onclick = () => g.start ? g.start(root, pref) : play(root, id);
  }

  /* ================= MỘT LƯỢT CHƠI ================= */
  function play(root, game) {
    stop(); JP.timer.set("practice");
    const idx = G.skillIndex();
    const st = live = {game, idx, scope: pref.scope, answerStyle: pref.answer, items: itemsOf(game, pref.scope), queue: [], later: [], asked: 0, score: 0, right: 0, streak: 0, bestStreak: 0,
      level: 1, run: 0, miss: 0, wrong: new Map(), mode: pref.mode, len: pref.len, end: pref.mode === "challenge" && pref.len ? Date.now() + pref.len * 60000 : 0, q: null, done: false, last: ""};
    root.innerHTML = `<div class="quiz game"><div class="q-head"><span class="pill" id="gCount"></span><span class="muted small" id="gClock"></span><span class="muted small num" id="gScore"></span></div>
      <div class="q-card" id="gCard"></div>
      <div class="row center q-nav"><button class="btn ghost" id="gStop">Kết thúc</button><button class="btn ghost" id="gMode"></button><button class="btn primary" id="gNext" hidden>Câu tiếp</button></div></div>`;
    st.root = root;
    st.partial = () => ({game: st.game, score: st.score, total: st.asked - (st.done ? 0 : 1), streak: st.bestStreak});
    u.$("#gStop", root).onclick = () => result();
    u.$("#gNext", root).onclick = () => next();
    u.$("#gMode", root).onclick = () => {
      st.mode = pref.mode = st.mode === "new" ? "challenge" : "new";
      st.end = st.mode === "challenge" && st.len ? Date.now() + st.len * 60000 : 0;
      u.toast(st.mode === "new" ? "Chuyển sang chế độ Người mới." : "Chuyển sang chế độ Thử thách.");
      if (u.$("#gNext", root).hidden) { st.asked--; ask(st.q); } else header();
    };
    st.clockT = setInterval(() => {
      if (live !== st || !document.body.contains(root.firstElementChild)) return stop();
      header(); if (st.end && Date.now() >= st.end && !st.done) { u.toast("Hết giờ."); result(); }
    }, 1000);
    next();
  }
  function header() {
    const st = live; if (!st) return; const r = st.root;
    u.$("#gCount", r).textContent = st.mode === "new" && st.len ? `Câu ${st.asked}/${COUNT[st.len]}` : `Câu ${st.asked}`;
    const left = st.end ? Math.max(0, Math.round((st.end - Date.now()) / 1000)) : 0;
    u.$("#gClock", r).textContent = st.end ? `Còn ${Math.floor(left / 60)}:${u.pad(left % 60)}` : st.mode === "new" ? "Không bấm giờ" : "Tự do";
    u.$("#gScore", r).textContent = st.mode === "challenge" ? `${st.score} điểm · chuỗi ${st.streak}` : `Đúng ${st.right}`;
    u.$("#gMode", r).textContent = st.mode === "new" ? "Sang Thử thách" : "Sang Người mới";
  }
  function next() {
    const st = live; if (!st) return;
    if (st.mode === "new" && st.asked >= COUNT[st.len]) return result();
    /* Câu từng sai quay lại sau 3–5 câu khác */
    const due = st.later.findIndex(x => x.at <= st.asked);
    let item = due >= 0 ? st.later.splice(due, 1)[0].item : null;
    if (!item) {
      if (!st.queue.length) st.queue = G.pick(st.items, Math.min(st.items.length, 20), st.idx);
      const i = st.queue.findIndex(x => x.id !== st.last && !st.later.some(l => l.item.id === x.id));
      item = i >= 0 ? st.queue.splice(i, 1)[0] : st.later.length ? st.later.shift().item : st.queue.shift();
    }
    if (!item) return result();
    st.last = item.id;
    ask(GAMES[st.game].make ? GAMES[st.game].make(item, st) : ({rain: rainQ, build: buildQ, listen: listenQ, fill: fillQ})[st.game](item));
  }
  function listenQ(it) {
    const st = live, choose = st.answerStyle === "choose";
    let target, others, note = "";
    if (it.type === "pair") {
      target = u.sample(it.members, 1)[0]; others = it.members.filter(m => m !== target);
      note = (JP.data.pairKinds[it.kind] || "") + ": " + it.members.map(m => `${m.reading} = ${m.vi}`).join(" · ");
    } else {
      target = it;
      /* Phương án nhiễu chỉ lấy trong phạm vi và bài đã học */
      if (it.type === "word") {
        const same = G.scopeWords(st.scope).filter(w => w.id !== it.id && w.reading !== it.reading && G.scriptOfWord(w) === G.scriptOfWord(it));
        const near = u.sample(same.filter(w => Math.abs(w.reading.length - it.reading.length) <= 1), 3);
        others = near.concat(u.sample(same.filter(w => !near.includes(w)), 3 - near.length));
      } else {
        const have = G.learnedChars(it.script).map(ch => C.kana[ch]).filter(k => k && k.ro !== it.ro);
        const conf = C.confusables.find(g => g.chars.includes(it.ch));
        const near = u.sample(have.filter(k => k.row === it.row || (conf && conf.chars.includes(k.ch))), 3);
        others = near.concat(u.sample(have.filter(k => !near.includes(k)), 3 - near.length));
      }
    }
    const text = x => x.type === "word" ? x.reading : x.ch;
    const full = target.type === "word" ? `${target.reading} (${target.ro}) – ${target.vi}` : `${target.ch} = ${target.ro}`;
    const q = {item: target, recordId: it.type === "pair" ? target.ref : target.id, key: it.id, skill: "listen", say: text(target), answer: full, note,
      hint: target.type === "word" ? `Nghĩa là “${target.vi}”` : `Bắt đầu bằng “${target.ro[0]}”`};
    if (choose && others.length) return Object.assign(q, {type: "choice", ask: "Nghe rồi chọn đúng", opts: u.shuffle([target, ...others]).map(text), right: text(target)});
    return Object.assign(q, {type: target.type === "word" ? "ja" : "ro", ask: target.type === "word" ? "Nghe rồi gõ lại (romaji hoặc kana)" : "Nghe rồi gõ romaji"});
  }
  /* Câu có chữ chưa học thì người mới được xem thêm romaji (đã che từ cần điền) */
  function romajiAid(w) {
    const rest = u.yomi(blank(w) || "").replace(/[＿\s。、？！.?!]/g, "");
    if (G.readable(rest) || !w.ex.ro || !w.ro) return "";
    const i = w.ex.ro.toLowerCase().indexOf(w.ro.toLowerCase());
    return i < 0 ? "" : w.ex.ro.slice(0, i) + "___" + w.ex.ro.slice(i + w.ro.length);
  }
  function fillQ(w) {
    const st = live;
    /* Luôn hiện nghĩa câu: không có nghĩa thì nhiều từ cùng điền được. Thử thách chỉ bỏ gợi ý. */
    return {item: w, skill: "use", type: "ja", aid: st.mode === "new" ? romajiAid(w) : "", ask: "Điền từ còn thiếu (romaji hoặc kana)", sentence: blank(w), vi: w.ex.vi, say: w.ex.say || w.ex.jp, quiet: true,
      answer: `${w.ex.jp} – ${w.ex.vi.replace(/\.$/, "")}. Từ cần điền: ${w.reading} (${w.ro}), ${w.pos.toLowerCase()}, “${w.vi}”`, note: w.use || "", hint: `Từ này nghĩa là “${w.vi}”, bắt đầu bằng “${w.reading[0]}”`};
  }

  /* ----- Tạo câu ----- */
  const canHear = () => JP.speech.status().ok;
  function rainQ(it) {
    const st = live;
    if (it.type !== "word") {
      const skill = G.pickSkill(st.idx, it.id, canHear() ? ["read", "listen"] : ["read"]);
      return {item: it, skill, type: "ro", ask: skill === "listen" ? "Nghe rồi gõ romaji" : "Gõ romaji của chữ này", show: skill === "listen" ? "" : it.ch, say: it.ch, answer: `${it.ch} = ${it.ro}`, hint: `Bắt đầu bằng “${it.ro[0]}”`};
    }
    const skills = ["read", "meaning", "write"].concat(canHear() ? ["listen"] : []);
    /* Từ chưa gặp: tập đọc trước khi bắt nhớ nghĩa */
    const skill = !JP.srs.card(it.id) && st.mode === "new" ? "read" : G.pickSkill(st.idx, it.id, skills);
    const full = `${it.reading} (${it.ro}) – ${it.vi}`;
    if (skill === "meaning") return {item: it, skill, type: "vi", ask: "Từ này nghĩa là gì? Gõ tiếng Việt", show: it.reading, say: it.reading, answer: full, hint: `Nghĩa bắt đầu bằng “${it.vi[0]}”`};
    if (skill === "write") return {item: it, skill, type: "ja", synOk: true, ask: "Viết bằng tiếng Nhật (gõ romaji hoặc kana)", vi: it.vi, say: it.reading, quiet: true, answer: full, hint: `Bắt đầu bằng “${it.reading[0]}”`};
    if (skill === "listen") return {item: it, skill, type: "ja", ask: "Nghe rồi gõ lại từ bạn nghe được", show: "", say: it.reading, answer: full, hint: `Nghĩa là “${it.vi}”`};
    return {item: it, skill, type: "ja", ask: "Từ này đọc thế nào? Gõ romaji", show: it.reading, say: it.reading, noKana: true, answer: full, hint: `Nghĩa là “${it.vi}”`};
  }
  function buildQ(w) {
    const st = live;
    const skill = canHear() && JP.srs.card(w.id) ? G.pickSkill(st.idx, w.id, ["write", "listen"]) : "write";
    const parts = JP.gen.morae(w.reading);
    const sc = G.scriptOfWord(w);
    const extra = st.mode === "challenge" ? 3 + (st.level > 1 ? 1 : 0) : st.level; /* ô nhiễu */
    /* Ô nhiễu chỉ lấy trong các chữ đã học; ít chữ thì ít ô nhiễu hơn */
    const others = u.sample(G.learnedChars(sc).filter(ch => ch.length === 1 && !w.reading.includes(ch)), extra);
    return {item: w, skill, type: "tiles", ask: skill === "listen" ? "Nghe rồi xếp lại từ" : "Xếp thành từ có nghĩa", vi: skill === "listen" ? "" : w.vi, show: skill === "listen" ? "" : undefined,
      say: w.reading, quiet: skill === "write", parts, tiles: u.shuffle(parts.concat(others)), answer: `${w.reading} (${w.ro}) – ${w.vi}`};
  }

  /* ----- Hiện câu ----- */
  function ask(q) {
    const st = live; if (!st) return;
    clearTimeout(st.fallT);
    st.q = q; st.asked++; st.done = false; st.hinted = false;
    const r = st.root, card = u.$("#gCard", r), listen = q.skill === "listen", challenge = st.mode === "challenge";
    u.$("#gNext", r).hidden = true;
    const rate = () => st.mode === "new" ? 0.75 : Math.min(1.25, 0.9 + (st.level - 1) * 0.1 + Math.floor(st.streak / 5) * 0.05);
    const prompt = listen ? `<button class="speak big" id="gSay" aria-label="Nghe lại">${JP.ICON_SPK}</button>` : q.sentence ? `<span class="q-sentence jp" lang="ja">${u.ruby(q.sentence)}</span>${q.aid ? `<span class="muted small g-aid">Romaji: ${u.esc(q.aid)}</span>` : ""}${q.vi ? `<span class="muted g-vi">${u.esc(q.vi)}</span>` : ""}` : q.vi && !q.show ? `<span class="q-vi">${u.esc(q.vi)}</span>` : `<span class="${q.long ? "q-sentence" : "q-big"} jp" lang="ja">${u.esc(q.show || "")}</span>`;
    const secs = q.limit ? Math.max(6, q.limit - st.level - Math.floor(st.streak / 3)) : Math.max(5, 14 - st.level * 2 - Math.floor(st.streak / 3)) + (q.type === "ro" ? 0 : 5);
    const falling = challenge && (st.game === "rain" || !!q.limit);
    card.innerHTML = `<div class="g-askrow"><p class="q-ask">${u.esc(q.ask)}</p><span class="g-pig" id="gPig">${JP.mascot.svg(listen ? "listen" : "think", {size: 48, still: true})}</span></div>
      <div class="sky${falling ? " falling" : ""}${st.game === "rain" && !q.sentence ? "" : " flat"}"><div class="drop"${falling ? ` style="animation-duration:${secs}s"` : ""}>${prompt}</div></div>
      ${q.type === "choice" ? `<div class="opts${q.opts.some(o => o.length > 10) ? " one" : ""}">${q.opts.map((o, j) => `<button class="opt jp" data-j="${j}">${u.esc(o)}</button>`).join("")}</div>
          <div class="row center">${listen && !challenge ? `<button class="btn ghost small" id="gSlow">Nghe chậm hơn</button>` : ""}<button class="btn ghost small" id="gSkip">Chưa biết</button></div>`
        : q.type === "tiles" ? `<div class="tiles-answer jp" id="gAns" aria-label="Câu trả lời của bạn"></div><div class="tiles">${q.tiles.map((t, j) => `<button class="tile jp" data-t="${j}">${u.esc(t)}</button>`).join("")}</div>
          <div class="row center wrap"><button class="btn ghost" id="gBack">Xóa ô cuối</button>${challenge ? "" : `<button class="btn ghost" id="gHint">Gợi ý</button>`}<button class="btn primary" id="gCheck">Kiểm tra</button></div>`
        : `<form class="typein" id="gForm"><input id="gIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Đáp án của bạn" placeholder="${q.type === "vi" ? "Gõ tiếng Việt" : q.type === "ro" || q.noKana ? "Gõ romaji" : "Gõ romaji hoặc kana"}"><button class="btn primary">Trả lời</button></form>
          ${q.type === "ja" && !q.noKana ? `<div class="jp kana-live" id="gLive" aria-live="polite"></div><div class="row center"><button class="btn ghost small" id="gKb">Bàn phím kana</button></div><div class="kana-kb jp" id="gKana" hidden></div>` : ""}
          <div class="row center">${challenge ? "" : `<button class="btn ghost small" id="gHint">Gợi ý</button>`}<button class="btn ghost small" id="gSkip">Chưa biết</button></div>`}
      <p class="muted small center" id="gHintTxt"></p><p class="feedback" id="gFb" aria-live="polite"></p><div class="row center wrap" id="gSelf"></div>`;
    header();
    const sayBtn = u.$("#gSay", r); if (sayBtn) sayBtn.onclick = () => JP.speech.speak(q.say, rate());
    if (listen) setTimeout(() => { if (live === st && st.q === q) JP.speech.speak(q.say, rate()); }, 250);
    const slow = u.$("#gSlow", r); if (slow) slow.onclick = () => JP.speech.speak(q.say, 0.55);
    if (q.type === "choice") {
      u.$$(".opt", r).forEach(b => b.onclick = () => {
        if (st.done) return; const ok = q.opts[+b.dataset.j] === q.right;
        u.$$(".opt", r).forEach(x => { x.disabled = true; if (q.opts[+x.dataset.j] === q.right) x.classList.add("ok"); });
        if (!ok) b.classList.add("bad"); st.picked = q.opts[+b.dataset.j]; answer(ok);
      });
      u.$("#gSkip", r).onclick = () => { if (!st.done) answer(false); };
    } else if (q.type === "tiles") wireTiles(q, r); else wireType(q, r);
    if (falling) st.fallT = setTimeout(() => { if (live === st && st.q === q && !st.done) answer(false, "Chữ đã chạm đất."); }, secs * 1000);
  }
  function wireType(q, r) {
    const st = live, inp = u.$("#gIn", r), liveEl = u.$("#gLive", r);
    const toKana = v => { const kata = G.scriptOfWord(q.item) === "kata"; const k = /[ぁ-ヿ]/.test(v) ? v : G.romaToKana(v, kata); return kata ? u.toKata(k) : k; };
    const preview = () => { if (liveEl) liveEl.textContent = inp.value ? toKana(inp.value) : ""; };
    inp.oninput = preview; inp.focus({preventScroll: true});
    u.$("#gForm", r).onsubmit = e => {
      e.preventDefault(); if (st.done) return; const v = inp.value.trim(); if (!v) return;
      if (q.type === "ro") return answer(G.roMatch(v, q.item));
      if (q.type === "ja") {
        if (q.readings) {
          if (G.hasKanjiChar(v)) return u.toast("Câu này hỏi cách đọc: hãy gõ romaji hoặc kana, không gõ chữ Kanji.");
          return answer(G.readMatch(v, q.readings));
        }
        if (q.noKana && /[ぁ-ヿ]/.test(v)) return u.toast("Câu này hỏi cách đọc: hãy gõ bằng romaji.");
        if (!q.synOk || G.jaMatch(v, q.item)) return answer(G.jaMatch(v, q.item));
        return answer(G.meaningMatch(v, q.item), G.meaningMatch(v, q.item) ? `Từ bạn gõ cũng có nghĩa này.` : "");
      }
      const m = G.viMatch(v, q.item.vi);
      if (m) return answer(true, m === "noMarks" ? "Lưu ý dấu tiếng Việt." : "");
      selfCheck(v);
    };
    u.$("#gSkip", r).onclick = () => { if (!st.done) answer(false); };
    const h = u.$("#gHint", r); if (h) h.onclick = () => { st.hinted = true; u.$("#gHintTxt", r).textContent = q.hint; inp.focus(); };
    const kb = u.$("#gKb", r);
    if (kb) kb.onclick = () => {
      const box = u.$("#gKana", r); box.hidden = !box.hidden; if (box.hidden || box.innerHTML) return;
      const sc = G.scriptOfWord(q.item), small = sc === "kata" ? ["ッ", "ャ", "ュ", "ョ", "ー"] : ["っ", "ゃ", "ゅ", "ょ", "ー"];
      box.innerHTML = C.kanaList.filter(k => k.script === sc && ["seion", "dakuon", "handakuon"].includes(k.group)).map(k => k.ch).concat(small).map(c => `<button type="button" data-c="${c}">${c}</button>`).join("") + `<button type="button" data-c="del" aria-label="Xóa">⌫</button>`;
      box.onclick = e => { const b = e.target.closest("[data-c]"); if (!b || st.done) return; inp.value = b.dataset.c === "del" ? toKana(inp.value).slice(0, -1) : toKana(inp.value) + b.dataset.c; preview(); };
    };
  }
  /* Nghĩa tiếng Việt có nhiều cách nói: cho người học tự đối chiếu, tính là tự đánh giá */
  function selfCheck(v) {
    const st = live, r = st.root, q = st.q;
    clearTimeout(st.fallT);
    u.$("#gFb", r).textContent = `Chưa khớp. Trong bài, ${q.item.reading} nghĩa là “${q.item.vi}”. Bạn gõ “${v}”.`;
    u.$("#gSelf", r).innerHTML = `<button class="btn" id="gNo">Tính là sai</button><button class="btn ghost" id="gYes">Nghĩa của tôi cũng đúng</button>`;
    u.$("#gNo", r).onclick = () => { if (!st.done) answer(false); };
    u.$("#gYes", r).onclick = () => { if (!st.done) answer(true, "Tự đánh giá.", true); };
  }
  function wireTiles(q, r) {
    const st = live, picked = [], ans = u.$("#gAns", r);
    const draw = () => { ans.textContent = picked.map(j => q.tiles[j]).join(q.sep || "");u.$$(".tile", r).forEach(t => t.disabled = st.done || picked.includes(+t.dataset.t)); };
    u.$$(".tile", r).forEach(t => t.onclick = () => { if (st.done) return; picked.push(+t.dataset.t); draw(); });
    u.$("#gBack", r).onclick = () => { if (!st.done) { picked.pop(); draw(); } };
    u.$("#gCheck", r).onclick = () => {
      if (st.done || !picked.length) return;
      const ok = picked.map(j => q.tiles[j]).join("") === q.parts.join("");
      /* Câu tiếng Nhật có thể đảo trật tự: dùng đủ các cụm nhưng khác mẫu thì để người học đối chiếu */
      if (!ok && q.freeOrder && picked.length === q.tiles.length) {
        clearTimeout(st.fallT);
        u.$("#gFb", r).textContent = `Khác câu mẫu: ${u.plain(q.parts.join(" ")).replace(/。$/, "")}. Tiếng Nhật cho phép đảo một số cụm, nhưng động từ hoặc です vẫn đứng cuối.`;
        u.$("#gSelf", r).innerHTML = `<button class="btn" id="gNo">Tính là sai</button><button class="btn ghost" id="gYes">Câu của tôi cũng đúng</button>`;
        u.$("#gNo", r).onclick = () => { if (!st.done) { ans.classList.add("bad"); answer(false); draw(); } };
        u.$("#gYes", r).onclick = () => { if (!st.done) { answer(true, "Tự đánh giá.", true); draw(); } };
        return;
      }
      ans.classList.add(ok ? "ok" : "bad"); answer(ok); draw();
    };
    const h = u.$("#gHint", r);
    if (h) h.onclick = () => {
      if (st.done) return; st.hinted = true;
      let n = 0; while (n < picked.length && q.tiles[picked[n]] === q.parts[n]) n++;
      picked.length = n;
      const j = q.tiles.findIndex((t, i) => t === q.parts[n] && !picked.includes(i));
      if (j >= 0) picked.push(j);
      u.$("#gHintTxt", r).textContent = q.hint || `Gợi ý: ${q.item.ro}`; draw();
    };
  }

  /* ----- Chấm, giải thích, xếp lịch hỏi lại ----- */
  function answer(ok, info, self) {
    const st = live; if (!st || st.done) return;
    st.done = true; clearTimeout(st.fallT);
    const q = st.q, r = st.root, id = q.key || q.item.id;
    /* Xếp ô có sẵn các mảnh của đáp án: chỉ coi là "tự nhớ" khi có từ 3 ô nhiễu trở lên */
    const mode = self || q.type === "choice" || (q.type === "tiles" && q.tiles.length - q.parts.length < 3) ? "recog" : "recall";
    /* Từ chỉ có trong danh sách cặp âm không có thẻ ôn: ghi lịch sử nhưng không tạo thẻ */
    let detail = null;
    if (!ok) {
      const txt = x => u.plain(x == null ? "" : String(x)).trim().slice(0, 200);
      const inp = u.$("#gIn", r), built = u.$("#gAns", r), picked = st.picked || (inp ? inp.value : built ? built.textContent : "");
      detail = {ask: txt(q.ask), show: txt(q.show || q.sentence || q.vi || q.say || ""), picked: txt(picked), correct: txt(q.answer), why: txt(info), kind: txt(q.type)};
    }
    G.record(q.recordId !== undefined ? q.recordId : id, ok, q.skill, st.game, mode, st.hinted, detail);
    st.picked = "";
    if (ok) {
      st.right++; st.streak++; st.bestStreak = Math.max(st.bestStreak, st.streak); st.miss = 0;
      if (++st.run >= 3 && st.level < 3) { st.level++; st.run = 0; }
      st.score += st.hinted ? 5 : 10 + Math.min(10, st.streak);
    } else {
      st.streak = 0; st.run = 0; if (++st.miss >= 2 && st.level > 1) { st.level--; st.miss = 0; }
      const n = (st.wrong.get(id) || {n: 0}).n + 1;
      st.wrong.set(id, {n, text: q.answer});
      if (n <= 3 && !st.later.some(l => l.item.id === id)) st.later.push({item: st.items.find(x => x.id === id) || q.item, at: st.asked + 3 + Math.floor(Math.random() * 3)});
    }
    const sky = u.$(".sky", r); if (sky) sky.classList.remove("falling");
    u.$$("#gCard input, #gCard .typein button, #gHint, #gSkip, #gCheck, #gBack, #gSlow", r).forEach(x => x.disabled = true);
    u.$("#gSelf", r).innerHTML = canHear() ? `<button class="btn ghost small" id="gHear">${JP.ICON_SPK} Nghe mẫu</button>` : "";
    const hear = u.$("#gHear", r); if (hear) hear.onclick = () => JP.speech.speak(q.say);
    const pig = u.$("#gPig", r); if (pig) pig.innerHTML = JP.mascot.svg(ok ? "correct" : "retry", {size: 48, still: true});
    const fb = u.$("#gFb", r);
    fb.className = "feedback " + (ok ? "ok" : "bad");
    fb.textContent = (ok ? "Đúng. " : "Chưa đúng. ") + q.answer + (info ? ". " + info : "") + (ok ? "" : why(q)) + (q.note ? " · " + q.note : "");
    if (canHear()) JP.speech.speak(q.say);
    const nx = u.$("#gNext", r); nx.hidden = false; nx.focus({preventScroll: true});
    header();
  }
  function why(q) {
    if (q.noWhy) return "";
    const s = q.item.type === "word" ? q.item.reading : q.item.ch;
    if (q.skill === "listen" || q.type === "tiles") {
      if (/っ|ッ/.test(s)) return ". Chú ý âm ngắt っ: dừng một nhịp.";
      if (/ー|おう|えい|ああ|いい|うう|ええ|おお/.test(s)) return ". Chú ý trường âm: kéo dài đủ hai nhịp.";
      if (/[ゃゅょャュョ]/.test(s)) return ". Chú ý âm ghép: chữ nhỏ đọc gộp một nhịp.";
    }
    const g = C.confusables.find(x => x.chars.includes(s));
    return g ? ". Mẹo: " + g.tip : "";
  }

  function result() {
    const st = live; if (!st) return;
    const total = st.asked - (st.done ? 0 : 1), r = st.root, game = st.game;
    const res = {score: st.score, total, streak: st.bestStreak, mode: st.mode};
    if (total > 0) G.finish(game, res);
    const wrong = [...st.wrong.values()], right = st.right, challenge = st.mode === "challenge";
    st.finished = true; stop(); JP.timer.set(null);
    const good = total > 0 && right / total >= 0.7;
    r.innerHTML = `<div class="quiz-result card"><div class="result-pig">${JP.mascot.svg(JP.mascot.result(good, total > 0, right === total && total >= 10), {size: 140})}</div><h2>${total <= 0 ? "Chưa trả lời câu nào" : good ? "Làm tốt lắm!" : "Cố lên, ôn lại là nhớ!"}</h2><p class="eyebrow">${GAMES[game].name} · kết quả</p>
      <div class="score num">${right}/${Math.max(0, total)}<small>${u.pct(right, total)}%</small></div>
      ${challenge ? `<p>${res.score} điểm · chuỗi đúng dài nhất ${res.streak} · kỷ lục ${G.best(game).score} điểm</p>` : ""}
      ${wrong.length ? `<h3>Cần xem lại</h3><ul class="wrong-list">${wrong.map(w => `<li><span class="jp">${u.esc(w.text)}</span> <span class="muted">· sai ${w.n} lần</span></li>`).join("")}</ul><p class="muted small">Các mục sai đã được đưa vào lịch ôn sớm.</p>` : total > 0 ? "<p>Không có câu sai.</p>" : "<p>Chưa trả lời câu nào.</p>"}
      <div class="row center"><button class="btn" id="gAgain">Chơi lại</button><a class="btn primary" href="#games">Chọn trò khác</a></div></div>`;
    u.$("#gAgain", r).onclick = () => play(r, game);
  }
})();
