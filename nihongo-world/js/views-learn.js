/* Màn hình: Trang chủ, Lộ trình, Bài học, Ôn tập. */
JP.views = JP.views || {};
(() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;

  /* ================= TRANG CHỦ ================= */
  JP.views.home = root => {
    JP.timer.set(null);
    const h = new Date().getHours();
    const [vi, ja] = h < 11 ? ["Chào buổi sáng", "おはようございます"] : h < 18 ? ["Chào buổi chiều", "こんにちは"] : ["Chào buổi tối", "こんばんは"];
    const name = S.settings.name ? ", " + S.settings.name : "";
    const next = ui.nextLesson(); const st = next && S.lesson(next.id);
    const due = JP.srs.due().length;
    const learnedKana = C.kanaList.filter(k => JP.srs.card(k.id)).length, learnedWords = C.vocabList.filter(w => JP.srs.card(w.id)).length;
    const doneL = ui.readyLessons().filter(S.isDone).length, totalL = ui.readyLessons().length;
    const week = recentAnswers(7);
    const fresh = !S.events.length;
    const metGoal = S.dayTotal(u.dayKey()) >= (S.settings.minutes || 30) * 60, streak = S.streak();
    const pose = metGoal ? "cheer" : st && st.status === "started" ? "study" : "wave";
    const note = metGoal ? "Bạn đã đạt mục tiêu hôm nay." : due ? `Hôm nay có ${due} mục cần ôn.` : "Mỗi ngày một chút là đủ.";
    /* Tiến độ bốn mảng học chính */
    const have = list => list.filter(x => JP.srs.card(x.id)).length;
    const area = (href, glyph, name, list, unit) => ({href, glyph, name, desc: `${have(list)}/${list.length} ${unit}`, pct: u.pct(have(list), list.length)});
    const areas = [area("#kana/hira", "あ", "Hiragana", C.kanaList.filter(k => k.script === "hira"), "chữ"), area("#kana/kata", "ア", "Katakana", C.kanaList.filter(k => k.script === "kata"), "chữ"),
      area("#vocab/kanji", "字", "Kanji N5", C.kanjiList, "chữ"), area("#vocab", "語", "Từ vựng", C.vocabList, "từ")];
    const newToday = JP.vocab.todayNew(), goal = S.settings.newPerDay || 10, session = JP.vocab.loadSession();
    root.innerHTML = `
    <section class="greet card">${JP.tiles.fuji}<div class="greet-pig">${JP.mascot.svg(pose, {size: 120})}</div>
      <div class="greet-text"><p class="jp greet-ja" lang="ja">${ja}</p><h1>${vi}${u.esc(name)}</h1><p class="muted">${note}</p>
      <div class="greet-chips"><span class="badge">${u.esc(ui.levelLabel())}</span>${streak ? `<span class="badge ok">${streak} ngày liên tục</span>` : ""}</div></div></section>
    ${fresh ? `<section class="card welcome"><h2>Bắt đầu từ đâu?</h2><p>Nếu bạn chưa biết gì về tiếng Nhật, hãy bắt đầu từ bài nhập môn. Nếu đã biết một ít chữ cái, hãy làm bài kiểm tra đầu vào để app gợi ý điểm bắt đầu.</p>
      <div class="row wrap"><a class="btn primary" href="#lesson/L0-01">Học bài đầu tiên</a><a class="btn" href="#practice/placement">Kiểm tra đầu vào (20 câu)</a></div></section>` : ""}
    ${JP.tiles.lessonCard()}
    ${JP.coach.card()}
    <section><p class="eyebrow">Học gì hôm nay</p><div class="bt-grid four">${areas.map(JP.tiles.big).join("")}</div></section>
    <div class="duo">
      <section class="card"><p class="eyebrow">Cần ôn</p><b class="num">${due} mục</b>${due ? "" : `<span class="muted small">${nextDueText()}</span>`}<a class="btn small ${due ? "primary" : ""}" href="#review">${due ? "Ôn ngay" : "Xem thẻ ôn"}</a></section>
      <section class="card"><p class="eyebrow">Từ mới hôm nay</p><b class="num">${newToday}/${goal}</b>${session ? `<span class="muted small">Đang có phiên dở</span>` : ""}<a class="btn small" href="${session ? "#vocab/session" : "#vocab/learn"}">${session ? "Học tiếp" : "Học từ mới"}</a></section>
    </div>
    <section><p class="eyebrow">Lối tắt</p><div class="shortcuts four">
      ${[["#practice/write", "筆", "Luyện viết"], ["#practice/listen", "耳", "Luyện nghe"], ["#practice/speak", "話", "Luyện nói"], ["#tutor", "師", "Gia sư AI"]]
        .map(([h, g, l]) => `<a href="${h}" class="shortcut"><span class="sc-g jp" aria-hidden="true">${g}</span>${l}</a>`).join("")}</div></section>
    <section class="card stats-row">
      ${stat(S.streak(), "ngày học liên tục")}${stat(learnedKana, "chữ kana đã học")}${stat(learnedWords, "từ vựng đã học")}${stat(week.n ? u.pct(week.ok, week.n) + "%" : "–", "đúng trong 7 ngày")}
    </section>`;
  };
  const stat = (v, l) => `<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`;
  function ring(f, big, small) {
    const r = 34, c = 2 * Math.PI * r, k = Math.max(0, Math.min(1, f || 0));
    return `<div class="ring" role="img" aria-label="Đã học ${big} ${small}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="${r}" class="ring-bg"/><circle cx="40" cy="40" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - k)}" transform="rotate(-90 40 40)"/></svg><div><b class="num">${big}</b><small>${small}</small></div></div>`;
  }
  JP.views.ring = ring;
  function recentAnswers(days) {
    const from = u.dayKey(Date.now() - (days - 1) * u.DAY);
    const a = S.events.filter(e => e.act === "answer" && e.day >= from);
    return {n: a.length, ok: a.filter(e => e.ok).length};
  }
  JP.views.recentAnswers = recentAnswers;
  function nextDueText() {
    const cs = JP.srs.cards(); if (!cs.length) return "Chưa có mục nào. Học bài mới để bắt đầu danh sách ôn.";
    const t = Math.min(...cs.map(c => c.due)); const d = Math.ceil((t - Date.now()) / u.DAY);
    return d <= 1 ? "Mục tiếp theo đến hạn trong vòng 1 ngày." : `Mục tiếp theo đến hạn sau ${d} ngày.`;
  }

  /* ================= LỘ TRÌNH ================= */
  JP.views.path = root => {
    JP.timer.set(null);
    const mode = S.settings.mode, ready = ui.readyLessons(), doneN = ready.filter(S.isDone).length, next = ui.nextLesson();
    root.innerHTML = `<header class="page-head">${JP.mascot.side(next ? "wave" : "award")}<h1>Lộ trình</h1>
      <div class="seg" role="group" aria-label="Chế độ học"><button data-mode="path" aria-pressed="${mode === "path"}">Theo lộ trình</button><button data-mode="free" aria-pressed="${mode === "free"}">Học tự do</button></div></header>
      ${JP.tiles.lessonCard()}
      <p class="muted small">${doneN}/${ready.length} bài đã hoàn thành</p>
      <p class="muted">${mode === "path" ? "Học theo thứ tự. Bài sau mở khi bạn hoàn thành bài trước (đạt điều kiện kiểm tra cuối bài)." : "Mở mọi bài. App sẽ cảnh báo nếu bạn chưa học kiến thức nền cần thiết."}</p>
      <div class="row wrap"><a class="btn small" href="#practice/placement">Kiểm tra đầu vào</a>${S.placement ? `<span class="muted small">Lần trước: ${S.placement.score}/${S.placement.total}</span>` : ""}</div>
      ${C.stages.map(stageHTML).join("")}`;
    u.$$("[data-mode]", root).forEach(b => b.onclick = () => { S.setSetting("mode", b.dataset.mode); JP.views.path(root); });
  };
  function stageHTML(s, i) {
    const badge = `<span class="stage-no">${JP.mascot.emblem(i)}<b>${s.no}</b></span>`;
    if (s.status !== "ready") return `<details class="stage planned"><summary><div class="stage-head">${badge}<div><h2>${u.esc(s.name)}</h2><p class="muted small">${u.esc(s.goal)}</p></div><span class="badge">Chưa có nội dung</span></div></summary>
      <p class="small">Nội dung dự kiến: ${s.topics.map(u.esc).join(" · ")}</p><p class="muted small">Sẽ triển khai ở giai đoạn ${s.phase} của kế hoạch phát triển. Hiện chưa có bài học để mở.</p></details>`;
    const p = ui.stageProgress(s);
    const next = ui.nextLesson(), full = p.total > 0 && p.done === p.total, here = !!next && s.chapters.some(c => c.lessons.includes(next.id));
    /* Chỉ mở sẵn chặng đang học */
    return `<details class="stage${full ? " complete" : here ? " current" : ""}"${here ? " open" : ""}><summary><div class="stage-head">${badge}<div><h2>${u.esc(s.name)}</h2><p class="muted small">${u.esc(s.goal)}</p></div><span class="badge num${full ? " ok" : ""}">${full ? "Hoàn thành " : here ? "Đang học " : ""}${p.done}/${p.total}</span></div>
      <div class="progress"><i style="width:${u.pct(p.done, p.total)}%"></i></div></summary>
      ${s.chapters.map(c => `<h3 class="chapter">${u.esc(c.title)}</h3><ol class="lessons">${c.lessons.map(id => lessonRow(C.lessons[id])).join("")}</ol>`).join("")}</details>`;
  }
  function lessonRow(L) {
    const st = S.lesson(L.id), done = S.isDone(L.id), lock = ui.locked(L);
    const icon = done ? "✓" : lock ? "—" : st ? "…" : "";
    const meta = [L.kind === "test" ? "Kiểm tra" : `${L.minutes} phút`, st && st.best ? `tốt nhất ${Math.round(st.best * 100)}%` : ""].filter(Boolean).join(" · ");
    return `<li class="lesson ${done ? "done" : ""} ${lock ? "locked" : ""}">
      <span class="l-icon" aria-hidden="true">${icon}</span>
      <div class="l-main">${lock ? `<span>${u.esc(L.title)}</span>` : `<a href="#lesson/${L.id}">${u.esc(L.title)}</a>`}<small class="muted">${meta}${lock ? " · mở khi xong bài trước" : ""}</small></div>
      <span class="sr">${done ? "Đã hoàn thành" : lock ? "Chưa mở" : st ? "Đang học" : "Chưa học"}</span></li>`;
  }

  /* ================= BÀI HỌC ================= */
  JP.views.lesson = (root, id, tab) => {
    const L = C.lessons[id];
    if (!L) { root.innerHTML = JP.mascot.empty("think", `Không tìm thấy bài học "${u.esc(id)}". <a href="#path">Về lộ trình</a>`); return; }
    if (ui.locked(L)) {
      const miss = (L.prereq || []).filter(p => !S.isDone(p)).map(p => C.lessons[p]);
      root.innerHTML = `<div class="card"><div class="result-pig">${JP.mascot.svg("think", {size: 110})}</div><h1>${u.esc(L.title)}</h1><p>Bài này chưa mở ở chế độ <b>Theo lộ trình</b>. Hãy hoàn thành trước: ${miss.map(m => `<a href="#lesson/${m.id}">${u.esc(m.title)}</a>`).join(", ")}.</p>
        <p class="muted small">Muốn xem trước, bạn có thể chuyển sang <b>Học tự do</b> trong trang Lộ trình.</p><a class="btn primary" href="#lesson/${miss[0].id}">Đến bài cần học trước</a></div>`;
      return;
    }
    S.startLesson(L.id);
    JP.timer.set("learn");
    const st = S.lesson(L.id), stage = C.stageOf(L.stage);
    const chars = C.lessonChars(L).map(c => C.kana[c]), words = C.lessonWords(L).map(w => C.vocab[w]);
    const kanjis = C.lessonKanji(L), grams = C.lessonGrammar(L);
    const isTest = L.kind === "test", onlyEx = L.kind === "reading" || L.kind === "listening";
    const hasItems = chars.length || words.length || kanjis.length;
    const tabs = isTest ? [["info", "Thông tin"], ["quiz", "Làm bài kiểm tra"]] : onlyEx ? [["learn", "1. Bài " + (L.kind === "reading" ? "đọc" : "nghe")], ["quiz", "2. Trả lời câu hỏi"]] :
      [["learn", "1. Kiến thức"]].concat(hasItems ? [["items", chars.length ? "2. Học chữ" : kanjis.length ? "2. Từ vựng và Kanji" : "2. Từ trong bài"]] : [], [["practice", (hasItems ? "3" : "2") + ". Luyện tập"], ["quiz", (hasItems ? "4" : "3") + ". Kiểm tra"]]);
    tab = tab && tabs.some(t => t[0] === tab) ? tab : tabs[0][0];
    const pass = L.pass || (isTest ? 0.85 : 0.8);
    const missing = (L.prereq || []).filter(p => !S.isDone(p));
    const i = C.lessonOrder.indexOf(L.id), next = C.lessons[C.lessonOrder[i + 1]];
    root.innerHTML = `<nav class="crumb"><a href="#path">Lộ trình</a> › ${u.esc(stage.name)}</nav>
      <header class="lesson-head"><div><h1>${u.esc(L.title)}</h1>
        <p class="muted small">${S.isDone(L.id) ? `<span class="badge ok">Đã hoàn thành</span> ` : ""}Hoàn thành khi đạt từ ${Math.round(pass * 100)}% ở bài kiểm tra${st.best ? ` · tốt nhất ${Math.round(st.best * 100)}%` : ""}</p></div>${tab === "practice" || tab === "quiz" ? "" : JP.mascot.side("study", 68)}</header>
      ${missing.length ? `<div class="callout warn"><b>Kiến thức nền</b><p>Bài này cần biết trước: ${missing.map(m => `<a href="#lesson/${m}">${u.esc(C.lessons[m].title)}</a>`).join(", ")}. Bạn vẫn có thể học, nhưng có thể gặp phần chưa hiểu.</p></div>` : ""}
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<a role="tab" href="#lesson/${L.id}/${k}" aria-selected="${k === tab}">${l}</a>`).join("")}</div>
      <div id="lessonBody" class="lesson-body"></div>`;
    const body = u.$("#lessonBody", root);
    if (tab === "learn" || tab === "info") {
      body.innerHTML = `<div class="card"><p class="eyebrow">Mục tiêu</p><ul class="goals">${L.goals.map(g => `<li>${u.esc(g)}</li>`).join("")}</ul></div>
        <article class="card prose">${ui.blocks(L.blocks, L)}</article>
        ${grams.length ? `<h2 class="sub-h">Ngữ pháp trong bài (${grams.length})</h2><div class="grammar-list">${grams.map((g, i) => ui.grammarCard(g, i === 0)).join("")}</div>` : ""}
        <div class="row wrap"><a class="btn primary" href="#lesson/${L.id}/${tabs[1][0]}">Tiếp: ${u.esc(tabs[1][1].replace(/^\d\.\s/, ""))}</a><button class="btn ghost" id="copyLesson">Sao chép nội dung bài cho Gia sư AI</button></div>`;
      u.$("#copyLesson").onclick = () => u.copy(lessonText(L));
      grams.forEach(g => JP.srs.introduce(g.id));
    } else if (tab === "items") {
      body.innerHTML = (chars.length ? `<p class="muted">Chạm vào từng chữ để xem thứ tự nét, nghe, đọc to và tự viết. Chữ bạn đã mở sẽ được đưa vào lịch ôn tập.</p>
        <div class="kana-grid">${chars.map(k => `<button class="kana-cell lv-${JP.srs.level(k.id)}" data-k="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${ui.showRo() ? u.esc(k.ro) : "&nbsp;"}</small></button>`).join("")}</div>` : "")
        + (kanjis.length ? `<h2 class="sub-h">Kanji trong bài (${kanjis.length})</h2><p class="muted small">Chạm vào chữ để xem nghĩa, cách đọc, thứ tự nét và luyện viết.</p><div class="kanji-grid">${kanjis.map(ui.kanjiCell).join("")}</div>` : "")
        + (words.length ? `<h2 class="sub-h">${L.kind === "n5" ? `Từ vựng (${words.length})` : "Từ ví dụ trong bài"}</h2><div class="word-list">${words.map(ui.wordLine).join("")}</div>` : "")
        + `<div class="row"><a class="btn primary" href="#lesson/${L.id}/practice">Tiếp: Luyện tập</a></div>`;
      kanjis.forEach(k => JP.srs.introduce(k.id)); /* từ vựng chỉ vào lịch ôn khi đã trả lời hoặc tự đánh giá */
      u.$$("[data-k]", body).forEach(b => b.onclick = () => { ui.kanaDetail(C.kana[b.dataset.k]); b.className = "kana-cell lv-" + JP.srs.level(C.kana[b.dataset.k].id); });
    } else if (tab === "practice") {
      const qs = L.kind === "intro" ? JP.gen.lessonQuiz(L) : JP.gen.lessonPractice(L);
      body.innerHTML = `<p class="muted">Luyện tập không tính điểm hoàn thành bài. Câu sai sẽ được đưa vào lịch ôn.</p><div id="qz"></div>`;
      JP.quiz.run(u.$("#qz", body), {questions: qs, title: "Luyện tập", timeKind: "practice", src: L.id,
        again: () => JP.views.lesson(root, id, "practice"), back: () => { location.hash = "#lesson/" + L.id + "/quiz"; }, backLabel: "Sang bài kiểm tra"});
    } else if (tab === "quiz") {
      body.innerHTML = `<div class="card"><p>${isTest ? u.fmt(L.blocks[0].text) : `Bài kiểm tra cuối bài. Cần đạt từ <b>${Math.round(pass * 100)}%</b> để hoàn thành.`}</p><p class="muted small">Điểm ở đây là điểm luyện tập của app, không phải điểm thi JLPT.</p><button class="btn primary" id="startQ">Bắt đầu</button></div><div id="qz"></div>`;
      u.$("#startQ").onclick = () => {
        u.$("#startQ").closest(".card").hidden = true;
        JP.quiz.run(u.$("#qz", body), {questions: JP.gen.lessonQuiz(L), title: L.title, timeKind: "test", src: L.id, pass,
          onDone: (res, el) => {
            if (!res.stopped) {
              S.lessonResult(L.id, res.score, res.total, pass);
              S.addTest({id: L.id, name: L.title, score: res.score, total: res.total, pass: res.score / res.total >= pass, skills: res.skills});
            }
            JP.quiz.summary(el, res, {pass, again: () => JP.views.lesson(root, id, "quiz"),
              back: () => { location.hash = S.isDone(L.id) && next ? "#lesson/" + next.id : "#path"; },
              backLabel: S.isDone(L.id) && next ? "Bài tiếp: " + next.title : "Về lộ trình"});
          }});
      };
    }
  };
  function lessonText(L) {
    const lines = [`Bài học: ${L.title}`, "Mục tiêu: " + L.goals.join("; ")];
    L.blocks.forEach(b => {
      if (b.text) lines.push(b.text.replace(/\*\*/g, ""));
      if (b.items && b.t === "list") lines.push(...b.items.map(i => "- " + i.replace(/\*\*/g, "")));
      if (b.items && b.t === "ex") lines.push(...b.items.map(x => `${x.jp} (${x.ro}) – ${x.vi}`));
      if (b.rows) lines.push(...b.rows.map(r => r.join(" | ")));
      if (b.lines) lines.push(...b.lines.map(l => `${l.who}: ${l.jp} – ${l.vi}`));
    });
    const chars = C.lessonChars(L); if (chars.length) lines.push("Chữ trong bài: " + chars.map(c => `${c} (${C.kana[c].ro})`).join(", "));
    C.lessonGrammar(L).forEach(g => lines.push(`Ngữ pháp: ${u.plain(g.title)} – ${g.meaning}. ${g.explain.replace(/\*\*/g, "")}`));
    const ks = C.lessonKanji(L); if (ks.length) lines.push("Kanji: " + ks.map(k => `${k.ch} (${k.hv}, ${k.vi})`).join(", "));
    const ws = L.kind === "n5" ? C.lessonWords(L).map(id => C.vocab[id]) : []; if (ws.length) lines.push("Từ vựng: " + ws.map(w => `${w.jp}${w.jp !== w.reading ? " (" + w.reading + ")" : ""} – ${w.vi}`).join("; "));
    return u.plain(lines.join("\n"));
  }
  JP.views.lessonText = lessonText;

  /* ================= ÔN TẬP (lặp lại ngắt quãng + tự nhớ lại) ================= */
  JP.views.review = (root, ids, title, opts = {}) => {
    const queue = (ids || JP.srs.due()).slice();
    if (!queue.length) {
      JP.timer.set(null);
      const weak = JP.srs.weak(10);
      root.innerHTML = `<header class="page-head"><h1>Ôn tập</h1></header><div class="card empty-state"><div class="result-pig">${JP.mascot.svg("rest", {size: 130})}</div><h2>Không có mục nào đến hạn</h2><p class="muted">${nextDueText()}</p>
        <div class="row wrap center">${weak.length ? `<a class="btn primary" href="#practice/weak">Luyện ${weak.length} mục hay sai</a>` : ""}<a class="btn" href="#path">Học bài mới</a></div></div>`;
      return;
    }
    JP.timer.set("review");
    let i = 0, revealed = false, n = 0, again = 0;
    const total = queue.length;
    /* Lượt ôn toàn từ vựng thì quay về mục Từ vựng */
    const backTo = opts.back || (queue.every(id => C.vocab[id]) ? "#vocab/review" : "#home");
    const backName = backTo.startsWith("#vocab") ? "Về Từ vựng" : "Về trang chủ";
    const goBack = e => { e.preventDefault(); if (location.hash === backTo) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = backTo; };
    draw();
    function draw() {
      const id = queue[i]; if (!id) return done();
      const it = C.item(id); const c = JP.srs.card(id);
      const isW = it.type === "word", isK = it.type === "kanji", isG = it.type === "grammar";
      /* Từ có Kanji: mặt trước là chữ Kanji (tập đọc), từ thuần kana: mặt trước là kana */
      const front = isW ? (it.script === "kanji" ? it.jp : it.reading) : isG ? u.plain(it.title) : it.ch;
      const ask = isW ? (it.script === "kanji" ? "Từ này đọc thế nào? Nghĩa là gì?" : "Từ này nghĩa là gì?") : isK ? "Chữ này nghĩa là gì? Đọc thế nào?" : isG ? "Mẫu câu này nghĩa là gì? Cho một ví dụ." : "Chữ này đọc là gì?";
      const ro = isW && JP.vocab.showRo(), audio = isW && opts.audio && !revealed && JP.speech.canSay(C.say(it));
      const back = isW ? `${JP.vocab.picture(it, 64)}<div class="flash-ans">${u.esc(it.vi)}</div>${it.script === "kanji" || opts.audio ? `<div class="jp">${u.esc(it.reading)}</div>` : ""}${ro ? `<div class="muted">${u.esc(it.ro)}</div>` : ""}<div class="ex-mini"><span class="jp">${it.ex.html}</span> <span class="muted">${u.esc(it.ex.vi)}</span></div>`
        : isK ? `<div class="flash-ans">${u.esc(it.vi)}</div><div class="muted small">Âm Hán Việt (mẹo nhớ): ${u.esc(it.hv.charAt(0) + it.hv.slice(1).toLowerCase())}</div><div class="muted small jp">On: ${u.esc(it.on.join("、") || "—")} · Kun: ${u.esc(it.kun.join("、") || "—")}</div><div class="ex-mini">${it.ex.slice(0, 2).map(e => `<span class="jp">${u.esc(e.w)}（${u.esc(e.r)}）</span> <span class="muted">${u.esc(e.vi)}</span>`).join("<br>")}</div>`
        : isG ? `<div class="flash-ans">${u.esc(it.meaning)}</div>${it.ex[0] ? `<div class="ex-mini"><span class="jp">${u.ruby(it.ex[0].jp)}</span> <span class="muted">${u.esc(it.ex[0].vi)}</span></div>` : ""}`
        : `<div class="flash-ans">${u.esc(it.ro)}</div>`;
      root.innerHTML = `<header class="page-head"><h1>${u.esc(title || "Ôn tập")}</h1><span class="muted small num">${Math.min(i, total)}/${total}</span></header>
        <div class="progress"><i style="width:${i / Math.max(total, queue.length) * 100}%"></i></div>
        <div class="flash card">
          <p class="muted small">${audio ? "Nghe rồi tự nhớ: từ gì, nghĩa là gì?" : ask + " Tự trả lời trong đầu trước."}</p>
          ${audio ? `<button class="speak big" data-speak="${u.esc(C.say(it))}" aria-label="Nghe lại">${JP.ICON_SPK}</button>` : `<div class="flash-front jp${[...front].length > 4 ? " long" : ""}" lang="ja">${u.esc(front)}</div>
          ${isW && it.script !== "kanji" && it.jp !== it.reading ? `<div class="muted jp">${u.esc(it.jp)}</div>` : ""}`}
          ${revealed ? `<div class="flash-back">${ui.spk(C.say(it))}<div>${back}</div></div>
            <p class="muted small src-label">${u.esc(JP.speech.sourceLabel(C.say(it)))}</p>` : ""}
        </div>
        ${revealed ? `${JP.srs.isOfficial(id) ? "" : `<p class="net-note center">Từ này chưa đến hạn (ôn ngày ${new Date(c.due).toLocaleDateString("vi-VN")}). Đánh giá lúc này là luyện thêm, không giãn lịch; chọn Quên thì từ quay lại hàng đợi.</p>`}
          <div class="rate">${JP.srs.GRADE.map((l, q) => `<button class="r${q}" data-q="${q}">${l}<small>${JP.srs.isOfficial(id) ? ivText(JP.srs.nextIv(c, q, id), id) : q ? "giữ lịch" : "ôn ngay"}</small></button>`).join("")}</div><p class="keys muted small">Phím 1 2 3 4</p>`
          : `<div class="row center"><button class="btn primary wide" id="show">Hiện đáp án</button></div><p class="keys muted small">Phím Space</p>`}
        <div class="row center">${isW ? `<button class="btn ghost small" id="rvRo">${ro ? "Ẩn romaji" : "Hiện romaji"}</button>` : ""}<a class="btn ghost small" id="rvStop" href="${backTo}">Dừng ôn</a></div>`;
      if (revealed) { u.$$("[data-q]", root).forEach(b => b.onclick = () => rate(+b.dataset.q)); JP.speech.canSay(C.say(it)) && JP.speech.speak(C.say(it)); }
      else { u.$("#show", root).onclick = () => { revealed = true; draw(); }; if (audio) JP.speech.speak(C.say(it)); }
      u.$("#rvStop", root).onclick = goBack;
      const rb = u.$("#rvRo", root); if (rb) rb.onclick = () => { S.setSetting("vocabRomaji", ro ? "hide" : "show"); draw(); };
    }
    function rate(q) {
      const id = queue[i], isNew = !!C.vocab[id] && !JP.srs.card(id), r = JP.srs.rate(id, q); n++;
      S.log(Object.assign({act: "answer", item: id, ok: q > 0, skill: "review", src: "srs", q, k: r.official ? "review" : "practice", iv: r.card ? r.card.iv : 0, new: isNew && q > 0}, q > 0 ? null : {m: {ask: "Ôn tập: tự nhớ lại", show: C.label(C.item(id)), picked: "Quên", correct: "", why: "", kind: "self"}}));
      if (q === 0) { again++; queue.splice(Math.min(queue.length, i + 4), 0, id); }
      i++; revealed = false; draw();
    }
    function done() {
      JP.timer.set(null);
      root.innerHTML = `<div class="card empty-state"><div class="result-pig">${JP.mascot.svg("done", {size: 140})}</div><h2>Xong lượt ôn</h2><p>${n} lượt ôn, ${again} lần quên. Các mục quên sẽ quay lại sớm hơn.</p><div class="row center wrap"><a class="btn primary" id="rvBack" href="${backTo}">${backName}</a><a class="btn" href="#practice">Luyện tập thêm</a></div></div>`;
      u.$("#rvBack", root).onclick = goBack;
    }
    root.onkeydown = null;
    document.onkeydown = e => {
      if (!root.isConnected || !u.$(".flash", root) || e.target.matches("input,textarea,select")) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) { e.preventDefault(); revealed = true; draw(); }
      else if (revealed && ["1", "2", "3", "4"].includes(e.key)) rate(+e.key - 1);
    };
  };
  const ivText = (d, id) => d === 0 ? (C.vocab[id] ? "10 phút" : "< 1 phút") : d < 30 ? d + " ngày" : d < 365 ? Math.round(d / 30) + " tháng" : (d / 365).toFixed(1) + " năm";
})();
