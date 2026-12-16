/* Chủ đề từ vựng: trang chủ đề, phần "từ mở rộng" trong bài học, và liên kết sang Kanji, ngữ pháp, hội thoại.
   Cũng cung cấp phiên bản nội dung của từng mục (mã băm từ chính nội dung: sửa nội dung thì phiên bản đổi, mã mục không đổi). */
JP.topics = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const inLesson = new Set(C.lessonOrder.map(id => C.lessons[id]).filter(Boolean).flatMap(L => C.lessonWords(L)));
  const list = JP.data.topics.trim().split("\n").map(line => {
    const [id, title, lesson, words] = line.split("|"), want = new Set(words.trim().split(/\s+/));
    return {id, title, lesson, listed: [...want], words: C.vocabList.filter(w => !inLesson.has(w.id) && want.has(w.jp)).map(w => w.id)};
  });
  const of = {}; list.forEach(t => t.words.forEach(w => { of[w] = t.id; }));
  /* Từ chưa thuộc bài học nào và cũng chưa có chủ đề */
  const orphans = () => C.vocabList.filter(w => !inLesson.has(w.id) && !of[w.id]).map(w => w.id);
  const forLesson = id => list.filter(t => t.lesson === id && t.words.length);
  const kanjiOf = t => u.uniq(t.words.flatMap(id => [...C.vocab[id].jp])).filter(ch => C.kanji[ch]);

  /* Phân loại từ trong giáo trình. JLPT không công bố danh sách chính thức: "cốt lõi" dựa trên bài học của app và danh sách N5 tham khảo. */
  const CLASS = {core: "Cốt lõi N5 (trong bài)", topic: "Cốt lõi N5 (học theo chủ đề)", support: "Bổ trợ (học chữ, từ ngoài cấp)", beyond: "Vượt trình độ"};
  const classify = w => w.level === "N4" ? "beyond" : w.level !== "N5" ? "support" : inLesson.has(w.id) ? "core" : "topic";

  /* Phiên bản nội dung: FNV-1a trên các trường hiển thị */
  function rev(item) {
    const s = JSON.stringify(item && (item.type === "word" ? [item.jp, item.reading, item.ro, item.vi, item.pos, item.level, item.ex.raw, item.ex.vi] : item.type === "kanji" ? [item.ch, item.hv, item.vi, item.on, item.kun, item.ex] : item));
    let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  /* Mọi mục nội dung: {mã: mã băm}. Dùng để tạo và kiểm bảng phiên bản (data/content-versions.js) */
  function catalog() {
    const out = {}, put = (id, item) => { out[id] = rev(item); };
    C.vocabList.forEach(w => put(w.id, w)); C.kanjiList.forEach(k => put(k.id, k));
    C.grammarList.forEach(g => put(g.id, [g.title, g.meaning, g.form, g.explain, g.ex, g.quiz, g.note]));
    const D = JP.data;
    D.reading.forEach(r => put("read:" + r.id, [r.title, r.text, r.vi, r.qs]));
    D.listening.forEach(t => put("listen:" + t.id, [t.title, t.lines, t.qs]));
    D.talks.forEach(t => put("talk:" + t.id, [t.title, t.ctx, t.polite, t.lines, t.qs]));
    D.cloze.forEach((x, i) => put("cloze:" + i, x));
    put("lab:data", D.sentences);
    D.challenges.forEach(c => put("chal:" + c.id, c));
    put("adv:data", D.adventure); put("piggy:data", D.piggy);
    Object.entries(D.examItems).forEach(([k, list]) => list.forEach((x, i) => put("exn:" + k + "-" + i, x)));
    return out;
  }

  const quizFor = t => {
    const words = t.words.map(id => C.vocab[id]), fresh = words.filter(w => !JP.srs.card(w.id));
    const G = JP.gen, types = [G.wordMeaning, G.wordKanjiRead, G.fillBlank, G.wordFromVi, G.sentenceOrder];
    return u.sample(fresh.length >= 8 ? fresh : words, 10).map((w, i) => types[i % types.length](w));
  };
  const row = t => { const n = t.words.filter(id => JP.srs.card(id)).length; return `<a class="card sk-row" href="#topic/${t.id}"><span class="sk-g jp" aria-hidden="true">語</span><span class="sk-t"><b>${u.esc(t.title)}</b><small class="muted">${n}/${t.words.length} từ đã học</small></span></a>`; };

  JP.views.topic = (root, id) => {
    const t = list.find(x => x.id === id);
    if (!t) {
      JP.timer.set(null);
      root.innerHTML = `<header class="page-head">${JP.mascot.side("study")}<h1>Từ vựng theo chủ đề</h1></header><p class="muted small">Từ mở rộng ngoài phần từ chính của bài học. Mỗi chủ đề nối với một bài nên học trước.</p><div class="sk-list">${list.filter(x => x.words.length).map(row).join("")}</div>`;
      return;
    }
    JP.timer.set("learn");
    const L = C.lessons[t.lesson], kanji = kanjiOf(t), grams = L ? C.lessonGrammar(L) : [], talks = JP.data.talks.filter(x => x.lesson === t.lesson);
    root.innerHTML = `<nav class="crumb"><a href="#topic">Chủ đề</a> › ${u.esc(t.title)}</nav><header class="page-head"><h1>${u.esc(t.title)}</h1><span class="muted small">${t.words.length} từ</span></header>
      ${L ? `<p class="muted small">Nên học trước: <a href="#lesson/${L.id}">${u.esc(L.title)}</a>${S.isDone(L.id) ? " (đã xong)" : ""}</p>` : ""}
      <div class="row wrap"><button class="btn primary" id="tpQuiz">Học và kiểm tra 10 từ</button></div><div id="qz"></div>
      <div id="tpWords">${t.words.map(w => `<a class="card sk-row" href="#word/${w}"><span class="sk-t"><b class="jp" lang="ja">${u.esc(C.vocab[w].jp)}${C.vocab[w].jp === C.vocab[w].reading ? "" : " · " + u.esc(C.vocab[w].reading)}</b><small class="muted">${u.esc(C.vocab[w].vi)}</small></span></a>`).join("")}</div>
      ${kanji.length ? `<h2 class="sub-h">Kanji trong chủ đề</h2><div class="row wrap tp-kanji">${kanji.map(ch => JP.ui.kanjiCell(C.kanji[ch])).join("")}</div>` : ""}
      ${grams.length ? `<h2 class="sub-h">Ngữ pháp của bài liên quan</h2><p class="small">${grams.map(g => u.esc(u.plain(g.title))).join(" · ")}</p>` : ""}
      ${talks.length ? `<h2 class="sub-h">Hội thoại liên quan</h2><div class="row wrap">${talks.map(x => `<a class="btn small" href="#talk/${x.id}">${u.esc(x.title)}</a>`).join("")}</div>` : ""}`;
    u.$("#tpQuiz", root).onclick = () => {
      u.$("#tpWords", root).hidden = true; u.$("#tpQuiz", root).hidden = true;
      /* src là bài liên quan: trả lời đúng một từ mới thì từ vào lịch ôn, như bài tập trong bài học */
      JP.quiz.run(u.$("#qz", root), {questions: quizFor(t), title: t.title, timeKind: "learn", src: t.lesson, back: () => JP.views.topic(root, id), backLabel: "Về chủ đề"});
    };
  };

  const lessonView = JP.views.lesson;
  JP.views.lesson = (root, id, tab) => {
    lessonView(root, id, tab);
    const ts = forLesson(id);
    if (ts.length && root.querySelector(".lesson-head")) root.insertAdjacentHTML("beforeend", `<section class="tp-more"><h2 class="sub-h">Từ mở rộng theo chủ đề (không bắt buộc để hoàn thành bài)</h2><div class="sk-list">${ts.map(row).join("")}</div></section>`);
  };

  return {list, of, orphans, forLesson, kanjiOf, rev, catalog, classify, CLASS};
})();
