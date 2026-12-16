/* Knowledge Map: bản đồ phân cấp tính từ dữ liệu trên máy. Ba chỉ số tách riêng, không gộp thành một phần trăm:
   hoàn thành giáo trình (số bài đạt), mức thành thạo (Memory Lab), sẵn sàng cho JLPT (cần đủ kết quả thi thử). */
JP.map = (() => {
  const u = JP.u, C = JP.C, S = JP.S, M = JP.memory;
  const STATES = [["strong", "đã tự nhớ"], ["unsure", "chưa đủ bằng chứng"], ["due", "cần ôn"], ["weak", "đang yếu"], ["new", "chưa học"]];
  function state(id, now = Date.now()) {
    const m = M.item(id); if (!m || !m.level) return "new";
    if (m.weak.length) return "weak";
    const c = JP.srs.card(id); if (c && c.due <= now) return "due";
    return m.level >= 3 ? "strong" : "unsure";
  }
  function tally(ids) { const t = Object.fromEntries(STATES.map(s => [s[0], 0])); ids.forEach(id => { t[state(id)]++; }); return t; }
  const lessonItems = L => u.uniq(C.lessonWords(L).concat(C.lessonKanji(L).map(k => k.id), C.lessonGrammar(L).map(g => g.id), C.lessonChars(L).map(c => (C.kana[c] || {}).id))).filter(id => id && C.item(id));
  /* Mục cốt lõi N5: mọi mục trong bài và từ N5 trong chủ đề */
  const coreItems = () => u.uniq(C.lessonOrder.map(id => C.lessons[id]).filter(Boolean).flatMap(lessonItems).filter(id => !C.vocab[id] || C.vocab[id].level === "N5")
    .concat(JP.topics.list.flatMap(t => t.words.filter(id => C.vocab[id].level === "N5"))));

  function readiness() {
    const full = S.tests.filter(t => /^exam-\d$/.test(t.id) && !t.incomplete && t.total);
    const sets = new Set(full.map(t => t.id));
    if (sets.size < 3) return {enough: false, text: `Chưa đủ dữ liệu: cần làm đủ ba phần ít nhất 3 bộ đề khác nhau (đã có ${sets.size}).`, recent: full.slice(-3)};
    const recent = full.slice(-3), good = recent.filter(t => t.score / t.total >= 0.6).length;
    return {enough: true, text: `Trong 3 lần thi thử gần nhất, ${good} lần đạt từ 60% câu đúng. Đây là điểm luyện tập, không phải điểm JLPT và không bảo đảm đỗ.`, recent};
  }

  const chips = t => STATES.filter(([k]) => t[k]).map(([k, l]) => `<span class="km-chip km-${k}">${t[k]} ${l}</span>`).join("");
  function node(title, ids, links, note) {
    const t = tally(ids), studied = ids.length - t.new;
    return `<div class="km-node"><div><b>${title}</b> <span class="muted small num">${studied}/${ids.length} mục đã gặp</span>${note ? `<div class="muted small">${note}</div>` : ""}<div class="km-chips">${chips(t)}</div></div><div class="row wrap">${links}</div></div>`;
  }
  const review = (kind, id, ids) => ids.some(i => state(i) !== "new") ? `<a class="btn small" href="#memory/${kind}.${id}">Luyện</a>` : "";
  const lessonNode = L => { const ids = lessonItems(L), pre = (L.prereq || []).map(p => C.lessons[p]).filter(p => p && !S.isDone(p.id));
    return node(u.esc(L.title) + (S.isDone(L.id) ? " ✓" : ""), ids, `<a class="btn small ghost" href="#lesson/${L.id}">Mở bài</a>${review("lesson", L.id, ids)}`, pre.length ? "Nên học trước: " + pre.map(p => u.esc(p.title)).join(", ") : ""); };
  function branches() {
    const kana = ["hira", "kata"].map(s => { const ids = C.kanaList.filter(k => k.script === s).map(k => k.id); return {title: s === "hira" ? "Hiragana" : "Katakana", ids, html: () => node(s === "hira" ? "Hiragana" : "Katakana", ids, `<a class="btn small ghost" href="#kana/${s}">Mở bảng chữ</a>`)}; });
    const chapters = C.stages.flatMap(st => st.chapters.map(ch => ({st, ch}))).map(({st, ch}) => {
      const Ls = ch.lessons.map(id => C.lessons[id]).filter(Boolean), ids = u.uniq(Ls.flatMap(lessonItems));
      return {title: ch.title || ch.name || st.name, ids, lessons: Ls, html: () => Ls.map(lessonNode).join("")};
    }).filter(b => b.ids.length);
    const topics = JP.topics.list.filter(t => t.words.length);
    const all = topics.flatMap(t => t.words);
    return kana.concat(chapters, [{title: "Từ vựng theo chủ đề", ids: all, html: () => topics.map(t => node(u.esc(t.title), t.words, `<a class="btn small ghost" href="#topic/${t.id}">Mở</a>${review("topic", t.id, t.words)}`)).join("")}]);
  }
  function skills() {
    const t = {}; M.studied().forEach(id => { const m = M.item(id); Object.entries(m.dims).forEach(([d, s]) => { const x = t[d] || (t[d] = {ok: 0, weak: 0, other: 0}); x[s === "ok" ? "ok" : s === "weak" ? "weak" : "other"]++; }); });
    return t;
  }

  JP.views = JP.views || {};
  JP.views.map = root => {
    JP.timer.set(null);
    const lessons = C.lessonOrder.map(id => C.lessons[id]).filter(Boolean), done = lessons.filter(L => S.isDone(L.id)).length;
    const core = coreItems(), t = tally(core), r = readiness(), sk = skills(), bs = branches();
    root.innerHTML = `<header class="page-head">${JP.mascot.side("study")}<h1>Bản đồ kiến thức</h1></header>
      <section class="card"><p class="eyebrow">Hoàn thành giáo trình</p><p><b class="num">${done}/${lessons.length}</b> bài đạt kiểm tra</p></section>
      <section class="card"><p class="eyebrow">Mức thành thạo (mục cốt lõi N5)</p><p><b class="num">${t.strong}/${core.length}</b> mục đã tự nhớ và chưa đến hạn</p><div class="km-chips">${chips(t)}</div></section>
      <section class="card" id="kmReady"><p class="eyebrow">Sẵn sàng cho JLPT N5</p><p class="small">${u.esc(r.text)}</p>${r.recent.length ? `<p class="muted small">${r.recent.map(x => u.esc(x.name) + ": " + x.score + "/" + x.total).join(" · ")}</p>` : ""}<a class="btn small" href="#exam">Thi thử</a></section>
      ${Object.keys(sk).length ? `<section class="card"><p class="eyebrow">Kỹ năng</p>${Object.entries(sk).map(([d, x]) => `<div class="lvl-row"><span>${M.DIMS[d]}</span><span class="small num">${x.ok} đã chứng minh · ${x.weak} đang yếu · ${x.other} chưa đủ dữ liệu</span></div>`).join("")}</section>` : ""}
      <h2 class="sub-h">Nhóm kiến thức</h2>${bs.map((b, i) => `<details class="card km" data-b="${i}"><summary><b>${u.esc(b.title)}</b><span class="km-chips">${chips(tally(b.ids))}</span></summary><div class="km-body"></div></details>`).join("")}`;
    /* Chỉ dựng chi tiết khi mở nhóm */
    u.$$(".km", root).forEach(d => d.addEventListener("toggle", () => { const body = u.$(".km-body", d); if (d.open && !body.innerHTML) body.innerHTML = bs[+d.dataset.b].html(); }));
  };
  return {state, tally, readiness, coreItems, branches, lessonItems, skills};
})();
