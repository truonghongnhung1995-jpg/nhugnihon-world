/* Module Từ vựng, đợt 3–5: học từ mới theo ngày (tạm dừng, tiếp tục), thẻ lật theo nhóm,
   bốn dạng luyện tập, lộ trình chặng N5, thống kê và cài đặt cá nhân. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui, V = JP.vocab;
  const click = (root, sel, fn) => u.$$(sel, root).forEach(b => b.onclick = fn);
  /* Bấm tới đúng địa chỉ đang đứng thì vẫn phải vẽ lại trang */
  const go = h => { if (location.hash === h) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; };

  /* ---------- Lộ trình: chặng theo giáo trình, mở rộng được cho N4 trở đi ---------- */
  let stageList = null;
  function stages() {
    if (stageList) return stageList;
    const out = [], used = new Set();
    const course = C.stages.find(s => s.id === "s2");
    (course ? course.chapters : []).forEach(ch => {
      const groups = ch.lessons.map(id => C.lessons[id]).filter(Boolean).map(L => ({title: L.title, ids: C.lessonWords(L).filter(i => C.vocab[i] && !used.has(i) && used.add(i))})).filter(g => g.ids.length);
      if (groups.length) out.push({level: "N5", title: ch.title, groups});
    });
    const rest = f => C.vocabList.filter(w => !used.has(w.id) && f(w)).map(w => (used.add(w.id), w.id));
    const n5 = rest(w => w.level === "N5");
    if (n5.length) out.push({level: "N5", title: "Từ N5 ngoài các bài", groups: [{title: "Bổ sung", ids: n5}]});
    const other = rest(() => true);
    if (other.length) out.push({level: "khác", title: "Từ bổ trợ (ngoài N5 hoặc chưa rõ cấp độ)", groups: [{title: "Bổ trợ", ids: other}]});
    out.forEach(s => { s.ids = s.groups.flatMap(g => g.ids); });
    return (stageList = out);
  }
  const order = () => stages().flatMap(s => s.ids);
  const learned = id => !!JP.srs.card(id);
  const today = () => u.dayKey();
  const todayNew = () => new Set(S.events.filter(e => e.act === "answer" && e.new && e.day === today() && C.vocab[e.item]).map(e => e.item)).size;
  const perDay = () => Math.min(50, Math.max(1, S.settings.newPerDay || 10));
  const nextNew = (n, ids) => (ids || order()).filter(id => !learned(id)).slice(0, n);

  /* ---------- Nhóm từ dùng cho thẻ lật và luyện tập ---------- */
  function wrongIds() {
    const from = Date.now() - 30 * u.DAY, last = new Map();
    S.events.forEach(e => { if (e.act === "answer" && C.vocab[e.item] && e.t >= from) last.set(e.item, (last.get(e.item) || 0) + (e.ok ? 0 : 1)); });
    return [...last].filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  const GROUPS = {
    new: ["Từ mới tiếp theo", () => nextNew(perDay())],
    today: ["Từ mới học hôm nay", () => u.uniq(S.events.filter(e => e.act === "answer" && e.new && e.day === today() && C.vocab[e.item]).map(e => e.item))],
    due: ["Đến hạn ôn", () => JP.srs.due().filter(i => C.vocab[i])],
    wrong: ["Từng trả lời sai (30 ngày)", wrongIds],
    fav: ["Yêu thích", () => C.vocabList.filter(w => S.isFav(w.id)).map(w => w.id)],
    later: ["Cần học lại", () => C.vocabList.filter(w => S.isLater(w.id)).map(w => w.id)],
    learned: ["Tất cả từ đã học", () => C.vocabList.filter(w => learned(w.id)).map(w => w.id)],
    n5: ["Toàn bộ N5", () => C.vocabList.filter(w => w.level === "N5").map(w => w.id)]
  };
  const options = (keys, cur) => keys.map(k => `<option value="${k}" ${k === cur ? "selected" : ""}>${GROUPS[k][0]} (${GROUPS[k][1]().length})</option>`).join("");

  /* ---------- Phiên học từ mới: lưu trên máy sau mỗi thao tác ---------- */
  const SKEY = "jp-vocab-session";
  const loadSession = () => {
    try {
      const s = JSON.parse(localStorage.getItem(SKEY));
      if (!s || !Array.isArray(s.ids) || !Array.isArray(s.queue)) return null;
      s.ids = s.ids.filter(i => C.vocab[i]); s.queue = s.queue.filter(i => C.vocab[i] && !learned(i)); /* từ đã học ở nơi khác thì không học lại */
      return s.queue.length ? s : null;
    } catch (e) { return null; }
  };
  const saveSession = s => { try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) {} };
  function start(ids) {
    if (!ids.length) return u.toast("Không còn từ mới trong nhóm này.");
    saveSession({ids, queue: ids.slice(), phase: "intro", i: 0});
    go("#vocab/session");
  }
  const audioFront = () => S.settings.flashFront === "audio";
  const wordBack = (w, ro) => `${V.picture(w, 80)}<div class="flash-ans">${u.esc(w.vi)}</div>${w.jp !== w.reading ? `<div class="jp wreading">${u.esc(w.reading)}</div>` : ""}${ro ? `<div class="ro">${u.esc(w.ro)}</div>` : ""}
    <div class="ex-row">${ui.spk(w.ex.say, "Nghe câu ví dụ")}<div><div class="jp ex-jp" lang="ja">${w.ex.html}</div>${ro ? `<div class="ro">${u.esc(w.ex.ro)}</div>` : ""}<div class="ex-vi">${u.esc(w.ex.vi)}</div></div></div>`;

  function session(root, head) {
    const s = loadSession();
    if (!s) { saveSession(null); return learnPage(root, head); }
    JP.timer.set("learn");
    const ro = V.showRo();
    const bar = (done, all, label) => `<div class="q-head"><span class="pill">${label}</span><span class="muted small num">${done}/${all}</span></div><div class="progress"><i style="width:${u.pct(done, all)}%"></i></div>`;
    const foot = `<div class="row center wrap"><button class="btn ghost small" id="lRo">${ro ? "Ẩn romaji" : "Hiện romaji"}</button><button class="btn ghost small" id="lPause">Tạm dừng</button></div>`;
    const draw = () => session(root, head);
    if (s.phase === "intro") {
      const i = Math.min(s.i || 0, s.ids.length - 1), w = C.vocab[s.ids[i]];
      root.innerHTML = `<div class="quiz">${bar(i + 1, s.ids.length, "Làm quen từ mới")}
        <section class="card wmain"><div class="wjp jp" lang="ja">${u.esc(w.jp)}</div>${ui.spk(w.reading, "Nghe lại")}${wordBack(w, ro)}<p class="muted small">${u.esc(JP.speech.sourceLabel(w.reading))}</p></section>
        <div class="wnav"><button class="btn" id="lPrev" ${i ? "" : "disabled"}>‹ Từ trước</button><button class="btn primary" id="lNext">${i + 1 < s.ids.length ? "Tiếp ›" : "Tự nhớ lại ›"}</button></div>${foot}</div>`;
      u.$("#lPrev", root).onclick = () => { s.i = i - 1; saveSession(s); draw(); };
      u.$("#lNext", root).onclick = () => { if (i + 1 < s.ids.length) s.i = i + 1; else s.phase = "recall"; saveSession(s); draw(); };
      JP.speech.canSay(w.reading) && JP.speech.speak(w.reading);
    } else {
      const w = C.vocab[s.queue[0]], total = s.ids.length, done = total - s.queue.length, audio = audioFront() && JP.speech.canSay(w.reading);
      root.innerHTML = `<div class="flash-wrap">${bar(done, total, "Tự nhớ lại")}
        <div class="flash card"><p class="muted small">${audio ? "Nghe rồi tự nhớ: từ gì, nghĩa là gì?" : "Từ này đọc thế nào, nghĩa là gì? Tự trả lời trước."}</p>
          ${audio && !s.shown ? `<button class="speak big" data-speak="${u.esc(w.reading)}" aria-label="Nghe lại">${JP.ICON_SPK}</button>` : `<div class="flash-front jp" lang="ja">${u.esc(w.jp)}</div>${ui.spk(w.reading, "Nghe lại")}`}
          ${s.shown ? wordBack(w, ro) : ""}</div>
        ${s.shown ? `<div class="wnav"><button class="btn" id="lNo">Chưa nhớ</button><button class="btn primary" id="lYes">Nhớ rồi</button></div>` : `<div class="row center"><button class="btn primary wide" id="lShow">Hiện đáp án</button></div>`}${foot}</div>`;
      if (s.shown) {
        const answer = ok => {
          if (ok) { JP.srs.learn(w.id); s.queue.shift(); } else s.queue.splice(Math.min(3, s.queue.length - 1), 0, s.queue.shift());
          S.log(Object.assign({act: "answer", item: w.id, ok, skill: "vocab", src: "vocab:learn", k: "learn", new: ok}, ok ? null : {m: {ask: "Học từ mới: tự nhớ lại", show: w.jp, picked: "Chưa nhớ", correct: w.reading + " – " + w.vi, why: "", kind: "self"}}));
          s.shown = false;
          if (s.queue.length) { saveSession(s); return draw(); }
          saveSession(null); finished(root, s.ids);
        };
        u.$("#lYes", root).onclick = () => answer(true); u.$("#lNo", root).onclick = () => answer(false);
      } else {
        u.$("#lShow", root).onclick = () => { s.shown = true; saveSession(s); draw(); };
        if (audio) JP.speech.speak(w.reading);
      }
    }
    u.$("#lRo", root).onclick = () => { S.setSetting("vocabRomaji", ro ? "hide" : "show"); draw(); };
    u.$("#lPause", root).onclick = () => { saveSession(s); u.toast("Đã lưu phiên học."); go("#vocab/learn"); };
  }
  function finished(root, ids) {
    JP.timer.set(null);
    root.innerHTML = `<div class="card empty-state"><div class="result-pig">${JP.mascot.svg("done", {size: 140})}</div><h2>Học xong ${ids.length} từ</h2>
      <p>Các từ đã vào lịch ôn, hỏi lại vào ngày mai. Hôm nay bạn đã học ${todayNew()} từ mới.</p>
      <div class="row center wrap"><button class="btn primary" id="fBack">Về Học từ mới</button><button class="btn" id="fQuiz">Luyện ngay các từ này</button></div></div>`;
    u.$("#fBack", root).onclick = () => go("#vocab/learn");
    u.$("#fQuiz", root).onclick = () => runPractice(root, "meaning", ids);
  }

  /* ---------- Bốn dạng luyện tập: mỗi câu chỉ một đáp án đúng ---------- */
  const senses = w => w.vi.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;\/]/).map(x => x.trim()).filter(Boolean);
  const sameMeaning = (a, b) => { const s = senses(b); return senses(a).some(x => s.includes(x)); };
  const sound = w => u.toHira(w.reading);
  /* Từ nhiễu: khác chữ, khác âm, khác nghĩa với đáp án và với nhau; ưu tiên cùng nhóm từ loại, cùng kiểu chữ */
  function distractors(w, key, n = 3) {
    const g = V.posGroups(w)[0];
    const ok = x => x.id !== w.id && x.jp !== w.jp && sound(x) !== sound(w) && !sameMeaning(x, w);
    const near = C.vocabList.filter(x => ok(x) && V.posGroups(x)[0] === g && x.script === w.script), far = C.vocabList.filter(ok);
    const out = [], seen = new Set([key(w)]);
    for (const x of u.shuffle(near).concat(u.shuffle(far))) {
      if (seen.has(key(x)) || out.some(y => sameMeaning(x, y) || sound(x) === sound(y))) continue;
      seen.add(key(x)); out.push(x); if (out.length === n) break;
    }
    return out;
  }
  const TYPES = {
    meaning: ["Nghĩa → chọn từ", w => {
      const ds = distractors(w, x => x.jp);
      return {ask: "Chọn từ tiếng Nhật có nghĩa:", bigVi: w.vi, opts: [w, ...ds].map(x => ({val: x.id, label: x.jp, jp: true})), sayAfter: true};
    }],
    listen: ["Nghe → chọn từ", w => {
      if (!JP.speech.canSay(w.reading)) return null;
      const ds = distractors(w, x => x.jp);
      return {ask: "Nghe rồi chọn từ đúng", listenOnly: true, opts: [w, ...ds].map(x => ({val: x.id, label: x.jp, jp: true}))};
    }],
    reading: ["Từ → chọn cách đọc", w => {
      const kanji = w.script === "kanji", key = x => kanji ? sound(x) : x.ro;
      const ds = distractors(w, key);
      return {ask: kanji ? "Từ này đọc thế nào?" : "Chọn romaji đúng của từ này", big: w.jp, opts: [w, ...ds].map(x => ({val: x.id, label: kanji ? x.reading : x.ro, jp: kanji})), sayAfter: true};
    }],
    fill: ["Điền từ vào câu", w => {
      const s = JP.games.blank(w); if (!s) return null;
      const ds = distractors(w, x => x.jp);
      return {ask: "Chọn từ điền vào chỗ trống (đúng với bản dịch):", sentence: s, bigVi: w.ex.vi, say: w.ex.say, opts: [w, ...ds].map(x => ({val: x.id, label: x.jp, jp: true})), sayAfter: true};
    }]
  };
  function question(type, w) {
    const q = TYPES[type][1](w); if (!q || q.opts.length < 2) return null;
    const right = q.opts.find(o => o.val === w.id).label;
    return Object.assign({kind: "mc", skill: type === "listen" ? "listen" : type === "reading" ? "read" : "vocab", itemId: w.id, say: w.reading, answer: w.id,
      explain: v => {
        const x = v !== w.id && C.vocab[v];
        return `Đáp án: ${right}. ${w.jp}${w.jp !== w.reading ? ` (${w.reading})` : ""} nghĩa là “${w.vi}”.${type === "fill" ? ` Câu đầy đủ: ${w.ex.jp}` : ""}${x ? ` Bạn chọn ${x.jp}: “${x.vi}”.` : ""}`;
      }}, q, {opts: u.shuffle(q.opts)});
  }
  function runPractice(root, type, ids) {
    const qs = [];
    for (const id of u.shuffle(ids)) { const q = question(type, C.vocab[id]); if (q) qs.push(q); if (qs.length === 10) break; }
    if (!qs.length) return u.toast(type === "listen" ? "Nhóm này không có từ nào phát âm được. Hãy cài giọng đọc tiếng Nhật." : type === "fill" ? "Nhóm này không có câu điền được." : "Nhóm này chưa có từ.");
    JP.timer.set("practice");
    root.innerHTML = `<nav class="crumb"><a href="#vocab/learn" id="pCrumb">‹ Học từ mới</a></nav><div id="vRun"></div>`;
    u.$("#pCrumb", root).onclick = e => { e.preventDefault(); go("#vocab/learn"); };
    const opts = {questions: qs, title: TYPES[type][0], timeKind: "practice", src: "vocab:" + type, again: () => runPractice(root, type, ids), back: () => go("#vocab/learn"), backLabel: "Về Học từ mới"};
    opts.onDone = (res, el) => {
      if (!res.stopped && res.total) S.addTest({id: "vocab-" + type, name: "Từ vựng: " + TYPES[type][0], score: res.score, total: res.total, pass: res.score / res.total >= 0.8, skills: res.skills});
      JP.quiz.summary(el, res, opts);
    };
    JP.quiz.run(u.$("#vRun", root), opts);
  }

  /* ---------- Trang Học từ mới ---------- */
  const pick = {flash: "new", practice: "learned", type: "meaning"};
  function learnPage(root, head) {
    JP.timer.set(null);
    const s = loadSession(), done = todayNew(), goal = perDay(), left = Math.max(0, goal - done), next = nextNew(left || 5);
    if (!GROUPS[pick.practice][1]().length) pick.practice = "n5";
    root.innerHTML = `${head}
      <section class="card"><p class="eyebrow">Từ mới hôm nay</p><h2 class="num">${done}/${goal} từ</h2><div class="progress"><i style="width:${Math.min(100, u.pct(done, goal))}%"></i></div>
        ${s ? `<p class="muted small">Đang có phiên dở: còn ${s.queue.length}/${s.ids.length} từ.</p><div class="row wrap"><button class="btn primary" id="lResume">Học tiếp phiên dở</button><button class="btn ghost" id="lDrop">Bỏ phiên này</button></div>`
          : next.length ? `<p class="muted small">${left ? "Theo thứ tự giáo trình N5." : "Bạn đã đạt mục tiêu hôm nay."}</p><button class="btn primary" id="lStart">${left ? `Học ${next.length} từ mới` : `Học thêm ${next.length} từ`}</button>`
          : `<p class="ok-text">Bạn đã học hết ${C.vocabList.length} từ trong thư viện.</p>`}
        <p class="small"><a href="#vocab/me">Đổi mục tiêu mỗi ngày</a></p></section>
      <section class="card"><h2>Thẻ lật</h2><div class="vfilters two"><select id="fGroup" aria-label="Nhóm thẻ">${options(["new", "today", "due", "wrong", "fav", "later", "learned"], pick.flash)}</select>
        <select id="fFront" aria-label="Mặt trước"><option value="text" ${audioFront() ? "" : "selected"}>Mặt trước: chữ</option><option value="audio" ${audioFront() ? "selected" : ""}>Mặt trước: âm thanh</option></select></div>
        <div class="row"><button class="btn primary" id="fStart">Lật thẻ</button></div><p class="muted small">Chỉ lật thẻ không tính là đã nhớ. Thẻ chỉ được ghi khi bạn tự đánh giá.</p></section>
      <section class="card"><h2>Luyện tập</h2><div class="vfilters two"><select id="pType" aria-label="Dạng bài">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}" ${k === pick.type ? "selected" : ""}>${t[0]}</option>`).join("")}</select>
        <select id="pGroup" aria-label="Nhóm từ">${options(["learned", "today", "due", "wrong", "fav", "later", "n5"], pick.practice)}</select></div>
        <div class="row"><button class="btn primary" id="pStart">Làm 10 câu</button></div><p class="muted small">Đúng khi luyện tập không giãn lịch ôn; sai thì từ quay lại hàng đợi.</p></section>
      <section><h2 class="sub-h">${JP.mascot.emblem(4)}Lộ trình từ vựng</h2>${stages().map(stageCard).join("")}</section>`;
    const on = (sel, fn) => { const e = u.$(sel, root); if (e) e.onclick = fn; };
    on("#lStart", () => start(next));
    on("#lResume", () => go("#vocab/session"));
    on("#lDrop", e => { const b = e.currentTarget; if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Bấm lần nữa để bỏ"; return; } saveSession(null); learnPage(root, head); });
    u.$("#fGroup", root).onchange = e => { pick.flash = e.target.value; };
    u.$("#fFront", root).onchange = e => S.setSetting("flashFront", e.target.value);
    on("#fStart", () => { const ids = GROUPS[pick.flash][1](); if (!ids.length) return u.toast("Nhóm này chưa có từ."); JP.views.review(root, (pick.flash === "new" ? ids : u.shuffle(ids)).slice(0, 30), "Thẻ lật: " + GROUPS[pick.flash][0], {audio: audioFront(), back: "#vocab/learn"}); });
    u.$("#pType", root).onchange = e => { pick.type = e.target.value; };
    u.$("#pGroup", root).onchange = e => { pick.practice = e.target.value; };
    on("#pStart", () => runPractice(root, pick.type, GROUPS[pick.practice][1]()));
    click(root, "[data-learn]", e => { const [si, gi] = e.currentTarget.dataset.learn.split(":").map(Number); const st = stages()[si]; start(nextNew(perDay(), gi >= 0 ? st.groups[gi].ids : st.ids)); });
  }
  const count = ids => ids.filter(learned).length;
  function stageCard(s, i) {
    const n = count(s.ids), all = s.ids.length;
    return `<details class="card wsec vstage"><summary><b>Chặng ${i + 1}: ${u.esc(s.title)}</b> <span class="badge num${n === all ? " ok" : ""}">${n}/${all}</span><div class="progress"><i style="width:${u.pct(n, all)}%"></i></div></summary>
      ${s.groups.map((g, j) => `<div class="lvl-row"><span><b>${u.esc(g.title)}</b><br><span class="muted small num">${count(g.ids)}/${g.ids.length} từ · <span class="jp" lang="ja">${g.ids.slice(0, 4).map(id => u.esc(C.vocab[id].jp)).join("、")}…</span></span></span>${count(g.ids) === g.ids.length ? `<span class="badge ok">Xong</span>` : `<button class="btn small" data-learn="${i}:${j}">Học</button>`}</div>`).join("")}
      ${n < all ? `<div class="row"><button class="btn small primary" data-learn="${i}:-1">Học tiếp chặng này</button></div>` : ""}</details>`;
  }

  /* ---------- Của tôi: thống kê, danh sách cá nhân, cài đặt ---------- */
  let range = "day";
  function buckets(kind) {
    const out = [], now = new Date();
    if (kind === "month") for (let i = 5; i >= 0; i--) { const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(now.getFullYear(), now.getMonth() - i + 1, 1); out.push([`T${a.getMonth() + 1}`, +a, +b]); }
    else {
      const size = kind === "week" ? 7 : 1, n = kind === "week" ? 8 : 7, end = u.startOfDay(Date.now()) + u.DAY;
      for (let i = n - 1; i >= 0; i--) { const b = end - i * size * u.DAY, a = b - size * u.DAY, d = new Date(a + 36e5 * 12); out.push([`${d.getDate()}/${d.getMonth() + 1}`, a, b]); }
    }
    return out;
  }
  function chart(cards) {
    const data = buckets(range).map(([label, a, b]) => [label, cards.filter(c => c.seen >= a && c.seen < b).length]);
    const max = Math.max(5, ...data.map(d => d[1])), W = 340, H = 150, bw = W / data.length;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Số từ mới học theo ${range === "day" ? "ngày" : range === "week" ? "tuần" : "tháng"}: ${data.map(d => d[0] + " " + d[1]).join(", ")}">
      ${data.map(([l, v], i) => { const h = v / max * (H - 40); return `<rect x="${i * bw + bw * .2}" y="${H - 22 - h}" width="${bw * .6}" height="${h}" rx="4" class="bar hit"/><text x="${i * bw + bw / 2}" y="${H - 26 - h}" class="axis" text-anchor="middle">${v || ""}</text><text x="${i * bw + bw / 2}" y="${H - 6}" class="axis" text-anchor="middle">${l}</text>`; }).join("")}</svg>`;
  }
  function me(root, head) {
    JP.timer.set(null);
    const cards = JP.srs.cards().filter(c => C.vocab[c.id]);
    const lv = {learning: 0, known: 0, master: 0}; cards.forEach(c => lv[JP.srs.level(c.id)]++);
    const ans = S.events.filter(e => e.act === "answer" && C.vocab[e.item]), okN = ans.filter(e => e.ok).length;
    const levels = u.uniq(C.vocabList.map(w => w.level));
    const card = (v, l) => `<div class="stat-card"><b class="num">${v}</b><span>${l}</span></div>`;
    const chips = (ids, empty) => ids.length ? `<div class="row wrap">${ids.slice(0, 40).map(i => `<a class="chip jp" href="#word/${i}" data-word="${i}">${u.esc(C.vocab[i].jp)}</a>`).join("")}${ids.length > 40 ? `<span class="muted small">và ${ids.length - 40} từ nữa</span>` : ""}</div>` : `<p class="muted small">${empty}</p>`;
    const s = S.settings;
    root.innerHTML = `${head}
      <div class="stat-grid">${card(C.vocabList.length, "từ trong thư viện")}${card(C.vocabList.length - cards.length, "từ chưa học")}${card(lv.learning, "đang học")}${card(lv.known + lv.master, "đã ghi nhớ (từ 7 ngày)")}
        ${card(GROUPS.due[1]().length, "đến hạn ôn")}${card(ans.length ? u.pct(okN, ans.length) + "%" : "–", `trả lời đúng (${ans.length} lượt)`)}${card(todayNew() + "/" + perDay(), "từ mới hôm nay")}${card(S.streak(), "ngày học liên tục")}</div>
      <section class="card"><div class="row between"><h2>Từ mới đã học</h2><div class="seg small" role="group">${[["day", "Ngày"], ["week", "Tuần"], ["month", "Tháng"]].map(([k, l]) => `<button data-range="${k}" aria-pressed="${range === k}">${l}</button>`).join("")}</div></div><div class="chart-wrap" id="vChart">${chart(cards)}</div><p class="muted small">Mỗi từ chỉ tính một lần, vào ngày bắt đầu học.</p></section>
      <section class="card"><h2>Theo cấp độ</h2>${levels.map(l => { const all = C.vocabList.filter(w => w.level === l), n = all.filter(w => learned(w.id)).length; return `<div class="lvl-row"><span>${l === "Khác" ? "Ngoài danh sách" : l}</span><div class="progress"><i style="width:${u.pct(n, all.length)}%"></i></div><span class="small num">${n}/${all.length}</span></div>`; }).join("")}<p class="muted small">Cấp độ chỉ để tham khảo.</p></section>
      <section class="card"><h2>Yêu thích</h2>${chips(GROUPS.fav[1](), "Chưa có. Bấm ★ ở một từ để thêm.")}<h2>Cần học lại</h2>${chips(GROUPS.later[1](), "Chưa có. Bấm ↻ ở một từ để thêm.")}<h2>Từng trả lời sai</h2>${chips(wrongIds(), "Chưa có.")}<p class="small"><a href="#vocab/review">Xem lịch ôn và lịch sử</a></p></section>
      <section class="card form"><h2>Cài đặt</h2>
        <label for="cNew">Từ mới mỗi ngày: <b id="cNewV">${perDay()}</b></label><input id="cNew" type="range" min="5" max="50" step="5" value="${perDay()}">
        <label for="cRo">Romaji trong mục Từ vựng</label><select id="cRo">${[["auto", "Tự động (theo cài đặt chung)"], ["show", "Luôn hiện"], ["hide", "Ẩn"]].map(([v, l]) => `<option value="${v}" ${(s.vocabRomaji || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select>
        <label for="cFront">Mặt trước thẻ</label><select id="cFront"><option value="text" ${audioFront() ? "" : "selected"}>Chữ tiếng Nhật</option><option value="audio" ${audioFront() ? "selected" : ""}>Âm thanh</option></select>
        <label for="cRate">Tốc độ phát âm: <b id="cRateV">${s.rate}</b></label><input id="cRate" type="range" min="0.5" max="1.3" step="0.1" value="${s.rate}">
        <p class="small"><a href="#profile/audio">Giọng đọc và tải âm thanh offline</a> · <a href="#profile/data">Sao lưu, khôi phục, đồng bộ</a> · <a href="#profile/history">Lịch sử học</a></p></section>`;
    click(root, "[data-range]", e => { range = e.currentTarget.dataset.range; u.$$("[data-range]", root).forEach(b => b.setAttribute("aria-pressed", b.dataset.range === range)); u.$("#vChart", root).innerHTML = chart(cards); });
    const bind = (id, key, num) => { const e = u.$(id, root); e.onchange = () => S.setSetting(key, num ? +e.value : e.value); const out = u.$(id + "V", root); if (out) e.oninput = () => { out.textContent = e.value; }; };
    bind("#cNew", "newPerDay", true); bind("#cRo", "vocabRomaji"); bind("#cFront", "flashFront"); bind("#cRate", "rate", true);
  }

  Object.assign(V, {learnPage, session, me, start, stages, order, nextNew, todayNew, question, TYPES, distractors, sameMeaning, loadSession, GROUPS});
})();
