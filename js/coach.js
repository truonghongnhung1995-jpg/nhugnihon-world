/* Smart Learning Coach và Learning Recovery: kế hoạch hôm nay tính từ dữ liệu trên máy, không gọi AI, chạy offline.
   Chỉ đề xuất: không đổi lịch ôn, không xóa tiến độ, người học bỏ qua hoặc đổi thời gian được. */
JP.coach = (() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;
  const PER_REVIEW = 0.2; /* phút cho một mục ôn (khoảng 12 giây) */
  const RETURN_CAP = 25;  /* trần số mục ôn trong ngày đầu quay lại */

  /* Số ngày kể từ ngày học gần nhất TRƯỚC hôm nay */
  function gap(now = Date.now()) {
    const today = u.dayKey(now); let last = 0;
    S.events.forEach(e => { if (e.day < today && e.t > last && (e.act === "answer" || e.act === "game")) last = e.t; });
    return last ? Math.round((u.startOfDay(now) - u.startOfDay(last)) / u.DAY) : 0;
  }
  const modeOf = g => g >= 60 ? "very" : g >= 14 ? "long" : g >= 4 ? "week" : g >= 2 ? "short" : "normal";
  const MODE = {
    short: "Bạn vừa nghỉ ít ngày: ưu tiên mục đến hạn.",
    week: "Bạn nghỉ khoảng một tuần: kiểm tra nhanh rồi củng cố.",
    long: "Bạn nghỉ khá lâu: kiểm tra mẫu từng nhóm kiến thức trước khi học tiếp.",
    very: "Bạn nghỉ rất lâu: phục hồi dần trong nhiều ngày. Tiến độ cũ vẫn còn nguyên."
  };

  function accuracy() {
    const a = S.events.filter(e => e.act === "answer").slice(-60);
    return a.length >= 20 ? a.filter(e => e.ok).length / a.length : null;
  }
  /* Bài tiên quyết của bài tiếp theo còn mục đang yếu */
  function weakPrereq(next) {
    if (!next) return null;
    const weak = new Set(JP.srs.weak(40));
    return (next.prereq || []).map(id => C.lessons[id]).filter(Boolean)
      .map(L => ({L, n: C.lessonWords(L).concat(C.lessonKanji(L).map(k => k.id), C.lessonGrammar(L).map(g => g.id), C.lessonChars(L).map(c => (C.kana[c] || {}).id)).filter(id => weak.has(id)).length}))
      .filter(x => x.n >= 3).sort((a, b) => b.n - a.n)[0] || null;
  }
  /* Chủ đề có từ N5 cốt lõi chưa học, thuộc bài đã học xong */
  function openTopic() {
    return JP.topics.list.filter(t => S.isDone(t.lesson)).map(t => ({t, n: t.words.filter(id => C.vocab[id].level === "N5" && !JP.srs.card(id)).length})).filter(x => x.n).sort((a, b) => a.t.lesson < b.t.lesson ? -1 : 1)[0] || null;
  }
  function applyTask(seed) {
    const done = id => S.isDone(id), pick = list => list.length ? list[seed % list.length] : null;
    const talk = pick(JP.data.talks.filter(x => done(x.lesson))), read = pick(JP.skills.readings().filter(x => done(x.lesson)));
    const options = [talk && {href: "#talk/" + talk.id, title: "Hội thoại: " + talk.title, why: "Dùng kiến thức đã học trong một tình huống."},
      read && {href: "#read/" + read.id, title: "Đọc: " + read.title, why: "Đọc đoạn văn dùng kiến thức đã học."},
      S.isDone("L2-01") && {href: "#lab", title: "Ghép câu trong Sentence Lab", why: "Tự đổi thành phần để dùng mẫu câu."},
      (() => { const c = pick(JP.data.challenges.filter(x => x.lessons.every(done))); return c && {href: "#challenge/" + c.id, title: "Nhiệm vụ: " + c.title, why: "Dùng nghe, đọc, viết trong một tình huống."}; })(),
      {href: "#games", title: "Một trò chơi ôn chữ và từ", why: "Đổi không khí mà vẫn luyện."}].filter(Boolean);
    return options[seed % options.length];
  }

  function plan(now = Date.now()) {
    const minutes = S.settings.minutes || 30, g = gap(now), mode = modeOf(g), back = mode === "week" || mode === "long" || mode === "very";
    const fresh = !S.events.some(e => e.act === "answer");
    const due = JP.srs.due(now).length, open = JP.mistakes.list().filter(x => x.status === "open" || x.status === "fixing");
    const repeated = open.filter(x => x.count >= 2 || x.again).length, acc = accuracy();
    const next = ui.nextLesson(), started = next && S.lesson(next.id), pre = weakPrereq(next), topic = openTopic();

    /* Tỷ lệ tham khảo 20 ôn, 40 học mới, 25 điểm yếu, 15 vận dụng; chỉnh theo tình hình */
    const share = {review: 0.2, learn: 0.4, weak: 0.25, apply: 0.15};
    if (due * PER_REVIEW > minutes * 0.35) { share.review = 0.35; share.learn = 0.28; share.weak = 0.22; }
    if (acc !== null && acc < 0.6) { share.learn -= 0.15; share.weak += 0.15; }
    else if (acc !== null && acc > 0.85) { share.learn += 0.1; share.weak -= 0.1; }
    if (mode === "short") { share.review += 0.1; share.learn -= 0.1; }
    if (mode === "week") Object.assign(share, {review: 0.4, learn: 0.2, weak: 0.25, apply: 0.15});
    if (mode === "long") Object.assign(share, {review: 0.4, learn: 0.1, weak: 0.35, apply: 0.15});
    if (mode === "very") Object.assign(share, {review: 0.4, learn: 0, weak: 0.4, apply: 0.2});

    const tasks = [], add = (id, kind, title, why, min, href) => { if (min >= 1) tasks.push({id, kind, title, why, minutes: min, href}); };
    const checkMin = back ? Math.max(3, Math.round(minutes * 0.2)) : 0, room = minutes - checkMin;
    let reviewMin = due ? Math.min(Math.round(room * share.review), Math.ceil(due * PER_REVIEW)) : 0;
    if (due && !reviewMin) reviewMin = 1;
    let count = Math.min(due, Math.max(0, Math.round(reviewMin / PER_REVIEW)));
    if (back) count = Math.min(count, RETURN_CAP);
    /* Ít lỗi thì không kéo dài phần sửa lỗi: khoảng gần 1 phút cho mỗi lần sai chưa khắc phục, tối thiểu 3 phút */
    const wrongs = open.reduce((n, x) => n + x.count, 0);
    let weakMin = pre ? Math.round(room * share.weak) : open.length ? Math.min(Math.round(room * share.weak), Math.max(3, Math.ceil(wrongs * 0.8))) : 0;
    let applyMin = fresh ? 0 : Math.round(room * share.apply);
    let learnMin = Math.max(0, room - reviewMin - weakMin - applyMin);
    if (mode === "very") { weakMin += learnMin; learnMin = 0; if (!pre && !open.length) { applyMin += weakMin; weakMin = 0; } }
    if (!next && !topic) { applyMin += learnMin; learnMin = 0; }

    if (back) add("check", "test", mode === "week" ? "Kiểm tra nhanh 10 câu" : "Kiểm tra mẫu từng nhóm kiến thức", "Xem phần nào còn nhớ để không phải học lại tất cả.", checkMin, "#coach/check");
    if (pre) add("pre", "practice", "Củng cố bài trước: " + pre.L.title, `${pre.n} mục của bài này đang yếu mà bài tiếp theo cần dùng.`, weakMin, "#lesson/" + pre.L.id);
    add("review", "review", `Ôn ${count} mục đến hạn`, due > count ? `Đang có ${due} mục đến hạn; phần còn lại chia cho các ngày sau, không mất tiến độ.` : "Ôn đúng lúc giúp nhớ lâu.", count ? reviewMin : 0, "#coach/review");
    if (!pre) add("weak", "practice", `Sửa ${open.length} lỗi sai`, repeated ? `${repeated} lỗi lặp lại nhiều lần.` : "Đúng ở 2 ngày khác nhau mới tính là khắc phục.", weakMin, "#mistakes");
    if (next) {
      const part = next.minutes > learnMin ? ` Bài dài khoảng ${next.minutes} phút: học một phần, hôm sau tiếp.` : "";
      const topicMin = topic && learnMin >= 10 ? Math.round(learnMin * 0.3) : 0;
      add("learn", "learn", (started ? "Học tiếp: " : "Bài mới: ") + next.title, (started ? "Bài đang học dở." : fresh ? "Bắt đầu từ bài đầu tiên của lộ trình." : "Bài tiếp theo của lộ trình.") + part, learnMin - topicMin, "#lesson/" + next.id);
      if (topicMin) add("topic", "learn", "Từ N5 theo chủ đề: " + topic.t.title, `${topic.n} từ cốt lõi N5 của chủ đề này chưa học; bài liên quan bạn đã xong.`, topicMin, "#topic/" + topic.t.id);
    } else if (topic) add("topic", "learn", "Từ N5 theo chủ đề: " + topic.t.title, `${topic.n} từ cốt lõi N5 chưa học.`, learnMin, "#topic/" + topic.t.id);
    if (applyMin) { const a = applyTask(Math.floor(u.startOfDay(now) / u.DAY)); add("apply", "practice", a.title, a.why, applyMin, a.href); }
    /* Người mới: chỉ có một việc là bài đầu tiên, không kéo dài hơn thời lượng của bài */
    if (fresh && next) tasks.forEach(t => { if (t.id === "learn") t.minutes = Math.min(t.minutes, next.minutes); });
    return {minutes, gap: g, mode, note: MODE[mode] || (fresh ? "Chưa có lịch sử: bắt đầu nhẹ nhàng từ bài đầu tiên." : acc !== null && acc < 0.6 ? "Gần đây sai khá nhiều: tăng phần củng cố." : acc !== null && acc > 0.85 ? "Bạn đang làm tốt: thêm kiến thức mới." : "Ôn trước, học mới, rồi vận dụng."),
      tasks, total: tasks.reduce((n, t) => n + t.minutes, 0), due, reviewCount: count, deferred: due - count};
  }

  /* Đã làm đủ thời lượng của loại việc đó hôm nay chưa (các việc cùng loại cộng dồn) */
  function status(p, now = Date.now()) {
    const today = S.daily[u.dayKey(now)] || {}, used = {}, skip = skipped(now);
    return p.tasks.map(t => { used[t.kind] = (used[t.kind] || 0) + t.minutes; return Object.assign({}, t, {done: (today[t.kind] || 0) >= used[t.kind] * 60, skipped: skip.includes(t.id)}); });
  }
  const skipped = (now = Date.now()) => { const s = S.settings.coachSkip; return s && s.day === u.dayKey(now) ? s.ids : []; };
  function skip(id, on = true) { const ids = skipped().filter(x => x !== id); if (on) ids.push(id); S.setSetting("coachSkip", {day: u.dayKey(), ids}); }

  /* Câu kiểm tra mẫu khi quay lại: lấy đều theo nhóm kiến thức đã học */
  function sample(mode) {
    const groups = {kana: [], word: [], kanji: [], grammar: []};
    JP.srs.cards().forEach(c => { const it = C.item(c.id), g = it && groups[JP.memory.typeOf(it)]; if (g) g.push(c.id); });
    const filled = Object.values(groups).filter(x => x.length), n = mode === "week" ? 10 : 16;
    if (!filled.length) return [];
    const per = Math.ceil(n / filled.length);
    return u.shuffle(filled.flatMap(ids => u.sample(ids, per))).slice(0, n).map(id => JP.gen.forMistake({item: id})).filter(Boolean);
  }

  function card() {
    const p = plan(), list = status(p), shown = list.filter(t => !t.skipped), nextTask = shown.find(t => !t.done);
    const today = S.daily[u.dayKey()] || {}, spent = Math.round(Object.values(today).reduce((a, b) => a + b, 0) / 60);
    return `<section class="card plan" id="coach">
      <div class="plan-head"><div><p class="eyebrow">Kế hoạch hôm nay</p><h2>Khoảng ${p.total} phút</h2><p class="muted small">${u.esc(p.note)} Đây là gợi ý, không bắt buộc.</p></div>
        ${JP.views.ring(p.minutes ? spent / p.minutes : 0, spent + "/" + p.minutes, "phút")}</div>
      ${nextTask ? `<a class="btn primary" id="coachGo" href="${nextTask.href}">Tiếp tục: ${u.esc(nextTask.title)}</a>` : `<p class="ok-text">Đã xong kế hoạch hôm nay.</p>`}
      <ol class="plan-list">${shown.map(t => `<li class="${t.done ? "done" : ""}"><span class="plan-dot" aria-hidden="true">${t.done ? "✓" : ""}</span><div><b>${u.esc(t.title)}</b><span class="muted small">${t.minutes} phút${t.done ? " · đã xong" : ""} · ${u.esc(t.why)}</span></div>
        <span class="plan-act"><a class="btn small ${t.done ? "ghost" : ""}" href="${t.href}">${t.done ? "Làm thêm" : "Bắt đầu"}</a>${t.done ? "" : `<button class="btn small ghost" data-skip="${t.id}">Bỏ qua</button>`}</span></li>`).join("")}</ol>
      ${list.length > shown.length ? `<button class="btn small ghost" id="coachUnskip">Hiện lại ${list.length - shown.length} việc đã bỏ qua</button>` : ""}
      <div class="row wrap" role="group" aria-label="Thời gian học mỗi ngày">${[15, 30, 45, 60].map(m => `<button class="chip" data-min="${m}" aria-pressed="${p.minutes === m}">${m} phút</button>`).join("")}</div>
    </section>`;
  }
  /* Một bộ bắt sự kiện chung cho khối kế hoạch */
  document.addEventListener("click", e => {
    const b = e.target.closest("#coach [data-skip], #coach [data-min], #coachUnskip"); if (!b) return;
    if (b.dataset.skip) skip(b.dataset.skip);
    else if (b.dataset.min) S.setSetting("minutes", +b.dataset.min);
    else S.setSetting("coachSkip", {day: u.dayKey(), ids: []});
    const box = document.getElementById("coach"); if (box) box.outerHTML = card();
  });

  JP.views = JP.views || {};
  JP.views.coach = (root, what) => {
    const p = plan();
    if (what === "review") {
      const ids = JP.srs.due().slice(0, p.reviewCount || 10);
      if (ids.length) return JP.views.review(root, ids, "Ôn theo kế hoạch");
    }
    if (what === "check") {
      const qs = sample(p.mode);
      if (qs.length) { root.innerHTML = `<nav class="crumb"><a href="#home">Trang chủ</a> › Kiểm tra sau khi nghỉ</nav><div id="qz"></div>`; return JP.quiz.run(u.$("#qz", root), {questions: qs, title: "Kiểm tra sau khi nghỉ", timeKind: "test", src: "practice:return", back: () => { location.hash = "#home"; }, backLabel: "Về kế hoạch"}); }
    }
    JP.timer.set(null);
    root.innerHTML = `<header class="page-head">${JP.mascot.side("wave")}<h1>Kế hoạch hôm nay</h1></header>${card()}`;
  };
  return {plan, status, gap, modeOf, sample, card, skip, RETURN_CAP, PER_REVIEW};
})();
