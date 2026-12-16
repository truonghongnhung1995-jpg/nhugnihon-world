/* Memory Lab: năng lực nhiều chiều và mức thành thạo, TÍNH TỪ lịch sử trả lời (không có kho riêng, dựng lại được bất cứ lúc nào).
   Không dùng phần trăm. Chiều chưa có bằng chứng ghi là "chưa đủ dữ liệu", khác với "đang yếu".
   Trắc nghiệm chỉ chứng minh nhận diện; "tự nhớ" cần tự gõ, tự viết hoặc tự lật thẻ, không gợi ý, đúng ở 2 ngày khác nhau. */
JP.memory = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const DIMS = {recog: "Nhận diện chữ", meaning: "Nhớ nghĩa", reading: "Nhớ cách đọc", listen: "Nghe hiểu", recall: "Tự nhớ không gợi ý", write: "Viết", speak: "Phát âm (tự đánh giá)", apply: "Vận dụng trong câu", part: "Nhận diện thành phần", order: "Nhận biết thứ tự nét"};
  const FOR = {kana: ["recog", "listen", "recall", "write", "speak"], word: ["meaning", "reading", "listen", "recall", "write", "speak", "apply"], kanji: ["recog", "meaning", "reading", "recall", "write", "apply"], grammar: ["recog", "recall", "apply"]};
  /* năng lực chỉ có bằng chứng từ trò chơi (Núi Kanji): hiện khi đã có lượt, không tính vào mức, không đặt câu ôn riêng */
  const EXTRA = {kanji: ["part", "order"]};
  const LEVELS = ["Chưa học", "Đã làm quen", "Nhận diện được", "Tự nhớ được", "Vận dụng được", "Ghi nhớ bền vững"];

  /* Tự nhớ thật: không chọn đáp án, không gợi ý, không phải tự chấm "tạm được" hay bài tự đánh giá giọng nói */
  /* Mục kana mang loại "hira" hoặc "kata" */
  const typeOf = it => it.type === "hira" || it.type === "kata" ? "kana" : it.type;
  const isRecall = e => !e.hint && e.mode !== "recog" && e.skill !== "speak" && (e.how === "recall" || e.how === "apply" || (e.q !== undefined && e.q >= 2) || (e.src === "vocab:learn" && !e.how));
  function dimsOf(e, type) {
    const out = new Set(), allow = (FOR[type] || []).concat(EXTRA[type] || []);
    if (e.dim) out.add(e.dim);
    else if (e.skill === "listen") out.add("listen");
    else if (e.skill === "speak") out.add("speak");
    else if (e.skill === "write") out.add(e.how === "apply" ? "apply" : "write");
    else if (e.skill === "vocab") out.add("meaning");
    else if (e.skill === "kanji") out.add("meaning");
    else if (e.skill === "read") out.add(type === "kana" ? "recog" : "reading");
    else if (e.skill === "recog") out.add("recog");
    else if (e.skill === "grammar") out.add(e.how === "build" ? "apply" : "recog");
    if (e.how === "apply") out.add("apply");
    if (e.how === "recall" || e.q !== undefined || e.src === "vocab:learn") out.add("recall");
    return [...out].filter(d => allow.includes(d));
  }

  /* Chỉ mục theo mục kiến thức, bổ sung dần khi lịch sử dài thêm; đổi hẳn lịch sử (nhập dữ liệu) thì dựng lại */
  let ref = null, seen = 0, byItem = new Map();
  function index() {
    if (ref !== S.events || seen > S.events.length) { ref = S.events; seen = 0; byItem = new Map(); }
    for (; seen < ref.length; seen++) {
      const e = ref[seen]; if (e.act !== "answer") continue;
      [e.item, e.use].forEach(id => { if (!id) return; let list = byItem.get(id); if (!list) byItem.set(id, list = []); list.push(e); });
    }
    return byItem;
  }
  const eventsOf = id => (index().get(id) || []).slice().sort((a, b) => a.t - b.t);

  function dimState(list, dim) {
    if (!list.length) return "none";
    if (list.slice(-3).filter(e => !e.ok).length >= 2 || (list.length === 1 && !list[0].ok)) return list.length < 2 ? "some" : "weak";
    const good = list.filter(e => e.ok && !e.hint && (dim !== "recall" || isRecall(e)));
    return new Set(good.map(e => e.day)).size >= 2 && list[list.length - 1].ok ? "ok" : "some";
  }
  const STATE = {none: "chưa đủ dữ liệu", some: "mới có ít lượt", ok: "đã chứng minh", weak: "đang yếu"};

  function item(id) {
    const it = C.item(id); if (!it) return null;
    const type = typeOf(it), ev = eventsOf(id), card = JP.srs.card(id), by = {};
    FOR[type].concat(EXTRA[type] || []).forEach(d => { by[d] = []; });
    ev.forEach(e => dimsOf(e, type).forEach(d => by[d].push(e)));
    const dims = {}; FOR[type].forEach(d => { dims[d] = dimState(by[d], d); }); (EXTRA[type] || []).forEach(d => { if (by[d].length) dims[d] = dimState(by[d], d); });
    let level = ev.length || card ? 1 : 0;
    if (["recog", "meaning", "reading", "listen"].some(d => dims[d] === "ok")) level = 2;
    if (dims.recall === "ok") level = 3;
    if (level === 3 && dims.apply === "ok") level = 4;
    if (level >= 3 && card && card.iv >= 21 && ev.length && ev[ev.length - 1].ok) level = 5;
    return {id, type, level, dims, weak: FOR[type].filter(d => dims[d] === "weak"), events: ev.length};
  }
  const studied = () => u.uniq([...index().keys(), ...JP.srs.cards().map(c => c.id)]).filter(C.item);

  /* ----- Câu hỏi cho từng chiều ----- */
  const norm = v => /[぀-ヿ一-龯]/.test(v) ? u.normJa(v) : u.normJa(JP.GC.romaToKana(String(v).trim().toLowerCase(), false));
  const typeWord = w => ({kind: "type", how: "recall", skill: "vocab", itemId: w.id, ask: "Tự nhớ: gõ từ tiếng Nhật có nghĩa", bigVi: w.vi, ph: "Gõ kana, chữ Hán hoặc romaji", norm,
    accept: u.uniq([w.jp, w.reading].concat(C.vocabList.filter(x => x.vi === w.vi).flatMap(x => [x.jp, x.reading])).map(u.normJa)), answer: w.reading + " (" + w.ro + ")", say: w.reading, sayAfter: true, explain: () => `${w.jp} (${w.reading}) – ${w.vi}`});
  function question(id, dim) {
    const it = C.item(id); if (!it) return null;
    const G = JP.gen; let q = null;
    const type = typeOf(it);
    if (type === "word") q = {meaning: () => G.wordMeaning(it), reading: () => it.script === "kanji" ? G.wordKanjiRead(it) : G.wordRead(it), listen: () => G.dictation(it), recall: () => typeWord(it), write: () => G.wordBuild(it), speak: () => G.speakQ(it), apply: () => G.fillBlank(it)}[dim];
    else if (type === "kana") q = {recog: () => G.k2r(it), listen: () => G.listen(it), recall: () => Object.assign(G.writeQ(it), {how: "recall"}), write: () => G.writeQ(it), speak: () => G.speakQ(it)}[dim];
    else if (type === "kanji") q = {recog: () => G.kanjiFromMeaning(it), meaning: () => G.kanjiMeaning(it), reading: () => G.kanjiRead(it), recall: () => Object.assign(G.writeKanji(it), {how: "recall"}), write: () => G.writeKanji(it),
      apply: () => { const w = C.vocabList.find(x => x.jp.includes(it.ch) && x.ex); return w ? Object.assign(G.fillBlank(w), {itemId: it.id}) : null; }}[dim];
    else q = () => u.sample(G.grammarQs(it), 1)[0];
    const made = q && q();
    return made ? Object.assign(made, {dim}) : null;
  }
  /* Chọn chiều nên luyện: đang yếu trước, rồi chiều chưa chứng minh theo thứ tự từ dễ đến khó */
  const nextDim = m => m.weak[0] || FOR[m.type].find(d => m.dims[d] !== "ok" && d !== "speak") || FOR[m.type][0];

  /* ----- Bộ lọc ôn ----- */
  const marked = () => u.uniq(S.favs.concat(Object.keys(S.laterLog).filter(k => S.laterLog[k].on))).filter(C.item);
  function select(kind, value) {
    if (kind === "due") return JP.srs.due();
    if (kind === "weak") return studied().filter(id => item(id).weak.length).concat(JP.srs.weak(20)).filter((x, i, a) => a.indexOf(x) === i);
    if (kind === "marked") return marked();
    if (kind === "topic") { const t = JP.topics.list.find(x => x.id === value); return t ? t.words.filter(id => S.srs[id] || index().has(id)) : []; }
    if (kind === "lesson") { const L = C.lessons[value]; if (!L) return []; const have = new Set(studied()); return C.lessonWords(L).concat(C.lessonKanji(L).map(k => k.id), C.lessonGrammar(L).map(g => g.id)).filter(id => have.has(id)); }
    if (kind === "skill") return studied().filter(id => { const m = item(id); return m.dims[value] !== undefined && m.dims[value] !== "ok"; });
    return [];
  }
  const quiz = (kind, value, n = 10) => u.shuffle(select(kind, value)).map(id => question(id, kind === "skill" ? value : nextDim(item(id)))).filter(Boolean).slice(0, n);

  /* Khối hiển thị trong trang chi tiết */
  function panel(id) {
    const m = item(id); if (!m) return "";
    return `<section class="card mem"><p class="eyebrow">Memory Lab</p><p><b>${LEVELS[m.level]}</b></p>
      <ul class="mem-dims">${Object.entries(m.dims).map(([d, s]) => `<li class="mem-${s}"><span>${DIMS[d]}</span><span class="small">${STATE[s]}</span></li>`).join("")}</ul>
      <p class="muted small">Tính từ lịch sử trả lời của bạn. Một lần đúng chưa phải thành thạo.</p></section>`;
  }

  JP.views = JP.views || {};
  JP.views.memory = (root, arg) => {
    JP.timer.set(null);
    const [from, value] = String(arg || "").split("."); /* mở thẳng một bộ ôn từ bản đồ kiến thức: memory/lesson.L2-01 */
    const all = studied().map(item), count = LEVELS.map((_, i) => all.filter(m => m.level === i).length);
    const lessons = C.lessonOrder.map(id => C.lessons[id]).filter(L => L && select("lesson", L.id).length);
    const topics = JP.topics.list.filter(t => select("topic", t.id).length);
    const opt = (v, l) => `<option value="${v}">${u.esc(l)}</option>`;
    const FILTERS = [["due", "Đến hạn"], ["weak", "Đang yếu"], ["marked", "Đã đánh dấu"]];
    root.innerHTML = `<header class="page-head">${JP.mascot.side("review")}<h1>Memory Lab</h1></header>
      ${all.length ? `<section class="card"><p class="eyebrow">${all.length} mục đã gặp</p>${LEVELS.map((l, i) => i ? `<div class="lvl-row"><span>${l}</span><b class="num">${count[i]}</b></div>` : "").join("")}
        <p class="muted small">Mức cao cần bằng chứng lặp lại ở nhiều ngày; chọn đáp án đúng chỉ tính là nhận diện.</p></section>
      <h2 class="sub-h">Ôn theo</h2><div class="row wrap">${FILTERS.map(([k, l]) => { const n = select(k).length; return `<button class="btn" data-mem="${k}" ${n ? "" : "disabled"}>${l} (${n})</button>`; }).join("")}</div>
      <div class="mem-pick"><label>Kỹ năng<select id="memSkill">${Object.entries(DIMS).filter(([k]) => !EXTRA.kanji.includes(k)).map(([k, l]) => opt(k, l)).join("")}</select></label><button class="btn" data-mem="skill" data-from="memSkill">Ôn kỹ năng này</button></div>
      ${lessons.length ? `<div class="mem-pick"><label>Bài học<select id="memLesson">${lessons.map(L => opt(L.id, L.title)).join("")}</select></label><button class="btn" data-mem="lesson" data-from="memLesson">Ôn bài này</button></div>` : ""}
      ${topics.length ? `<div class="mem-pick"><label>Chủ đề<select id="memTopic">${topics.map(t => opt(t.id, t.title)).join("")}</select></label><button class="btn" data-mem="topic" data-from="memTopic">Ôn chủ đề này</button></div>` : ""}`
      : JP.mascot.empty("think", "Chưa có dữ liệu. Học một bài rồi quay lại đây.")}<div id="memQz"></div>`;
    const start = (kind, val) => {
      const qs = quiz(kind, val);
      if (!qs.length) return u.toast("Chưa có mục nào phù hợp để ôn.");
      root.innerHTML = `<nav class="crumb"><a href="#memory" id="memBack">Memory Lab</a> › Ôn</nav><div id="memQz"></div>`;
      const back = () => JP.views.memory(root);
      u.$("#memBack", root).onclick = e => { e.preventDefault(); back(); };
      JP.quiz.run(u.$("#memQz", root), {questions: qs, title: "Memory Lab", timeKind: "review", src: "practice:memory", back, backLabel: "Về Memory Lab"});
    };
    u.$$("[data-mem]", root).forEach(b => b.onclick = () => start(b.dataset.mem, b.dataset.from ? u.$("#" + b.dataset.from, root).value : ""));
    if (value && (from === "lesson" || from === "topic")) start(from, value);
  };
  /* Trang chi tiết từ: thêm khối năng lực */
  const wordView = JP.views.word;
  JP.views.word = (root, id) => { wordView(root, id); const w = C.vocab[id]; if (w && root.querySelector(".card")) root.insertAdjacentHTML("beforeend", panel(w.id)); };

  return {DIMS, FOR, LEVELS, STATE, typeOf, dimsOf, item, panel, studied, select, quiz, question, nextDim};
})();
