/* Sổ tay lỗi sai. Không có kho riêng: mọi lỗi được tính ra từ lịch sử trả lời, nên không thể lệch với dữ liệu gốc.
   Chỉ lựa chọn "ẩn / hiện lại" của người học được lưu (S.mistakeLog, đồng bộ theo thời điểm mới nhất từng mục).
   Trạng thái: cần sửa (lần gần nhất sai) → đang sửa (đã đúng ở 1 ngày) → đã khắc phục (đúng ở 2 ngày khác nhau, không gợi ý,
   không phải chỉ chọn trong trò chơi). Sai lại thì quay về cần sửa. Xem lời giải không đổi trạng thái. */
JP.mistakes = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const keyOf = e => e.item || (e.src && /#\d+$/.test(e.src) ? e.src : (e.src || "") + "|" + ((e.m && (e.m.show || e.m.ask)) || ""));
  /* Câu trả lời đúng có đủ để coi là tự làm được không */
  const proves = e => !e.hint && e.mode !== "recog" && !(e.q !== undefined && e.q < 2);

  /* ----- Nhóm lỗi: suy ra từ câu trả lời và đáp án đã ghi. Chỉ mô tả dạng sai, không đoán nguyên nhân. ----- */
  const GROUPS = {script: "Nhầm Hiragana, Katakana", shape: "Chữ có hình tương tự", long: "Âm dài, âm ngắn", sokuon: "Âm ngắt っ", youon: "Âm ghép ゃゅょ", daku: "Âm đục, bán đục", particle: "Trợ từ", order: "Trật tự câu", verb: "Chia động từ", adj: "Chia tính từ", kread: "Cách đọc chữ Hán", near: "Từ có nghĩa gần nhau", express: "Diễn đạt (tự đánh giá)", other: "Chưa phân loại"};
  const PARTICLES = new Set("は が を に で へ と も の から まで や か より".split(" "));
  const isKana = s => /^[ぁ-ヿ]+$/.test(s);
  const unlong = s => s.replace(/ー/g, "").replace(/([おこそとのほもよろをごぞどぼぽょ])[うお]/g, "$1").replace(/([えけせてねへめれげぜでべぺ])[いえ]/g, "$1").replace(/([あかさたなはまやらわがざだばぱゃ])あ/g, "$1").replace(/([いきしちにひみりぎじぢびぴ])い/g, "$1").replace(/([うくすつぬふむゆるぐずづぶぷゅ])う/g, "$1").replace(/([aiueo])\1/g, "$1").replace(/ou/g, "o");
  const unsoku = s => s.replace(/[っッ]/g, "").replace(/([kstpgzdbcfhj])\1/g, "$1");
  const bigY = s => s.replace(/[ゃャ]/g, "や").replace(/[ゅュ]/g, "ゆ").replace(/[ょョ]/g, "よ");
  const words = s => String(s).toLowerCase().split(/[\s,;/()]+/).filter(w => w.length >= 3 && !["con", "cái", "người", "việc", "chiếc", "một", "của"].includes(w));
  function classify(x) {
    const m = x.m || {}, src = x.src || "", it = x.item && C.item(x.item), p = String(m.picked || "").trim(), c = String(m.correct || "").trim();
    if (m.group && GROUPS[m.group]) return m.group;
    if (src.startsWith("drill:v")) return "verb";
    if (src.startsWith("drill:a")) return "adj";
    if (src.startsWith("exn:order")) return "order";
    if (src.startsWith("translate:")) return "express";
    if (!p || !c || p === c) return "other";
    if (it && C.kana[it.ch] && C.kana[p]) {
      if (C.kana[p].script !== it.script && C.kana[p].ro === it.ro) return "script";
      if (C.confusables.some(g => g.chars.includes(p) && g.chars.includes(it.ch))) return "shape";
      if (C.kana[p].script !== it.script) return "script";
    }
    if ((JP.data.kanjiSimilar || []).some(g => [...p].some(a => g[0].includes(a) && [...c].some(b => b !== a && g[0].includes(b))))) return "shape";
    if (PARTICLES.has(p) && PARTICLES.has(c)) return "particle";
    const a = p.replace(/\s/g, ""), b = c.replace(/\s/g, "");
    if (a !== b) {
      if (unsoku(a) === unsoku(b)) return "sokuon";
      if (bigY(a) === bigY(b)) return "youon";
      if (unlong(a) === unlong(b)) return "long";
      if (isKana(a) && isKana(b) && a.length === b.length && a.normalize("NFD").replace(/[\u3099\u309a]/g, "") === b.normalize("NFD").replace(/[\u3099\u309a]/g, "")) return "daku";
      if (/\s/.test(c) && [...a].sort().join("") === [...b].sort().join("")) return "order";
    }
    if (isKana(a) && isKana(b) && a.slice(0, 2) === b.slice(0, 2)) {
      if (/(くない|かった|くなかった)(です)?。?$/.test(b)) return "adj";
      if (/(ます|ません|ました|ませんでした|ない|なかった|[てで]|[ただ])。?$/.test(b) && it && it.type === "grammar") return "verb";
    }
    if (it && (it.type === "kanji" || (it.type === "word" && it.script === "kanji")) && /đọc/i.test(m.ask || "") && isKana(a)) return "kread";
    if (it && it.type === "word" && !isKana(a) && words(p).some(w => words(c).includes(w))) return "near";
    return "other";
  }

  function list() {
    const map = new Map();
    S.events.filter(e => e.act === "answer").sort((a, b) => a.t - b.t).forEach(e => {
      const k = keyOf(e); let x = map.get(k);
      if (!e.ok) {
        if (!x) map.set(k, x = {key: k, item: e.item || "", count: 0, tries: []});
        if (x.days && x.days.size >= 2) x.again = true; /* đã khắc phục rồi lại sai */
        x.count++; x.last = e; x.src = e.src || ""; x.skill = e.skill || ""; x.t = e.t; x.days = new Set();
        if (e.m) x.m = e.m;
        x.tries.push(e);
      } else if (x) { if (proves(e)) x.days.add(e.day); x.tries.push(e); }
    });
    return [...map.values()].map(x => {
      const log = S.mistakeLog[x.key];
      x.status = log && log.hide && log.t >= x.t ? "hidden" : x.days.size >= 2 ? "fixed" : x.days.size === 1 ? "fixing" : "open";
      const it = x.item && C.item(x.item);
      x.type = it ? (it.type === "hira" || it.type === "kata" ? "kana" : it.type) : "other";
      x.group = classify(x);
      return x;
    }).sort((a, b) => b.t - a.t);
  }
  const count = status => list().filter(x => x.status === status).length;
  function setHidden(key, hide) { S.mistakeLog[key] = {hide, t: Date.now()}; S.save("mistakeLog"); }
  function questions(n = 10, from) {
    const pool = (from || list().filter(x => x.status === "open" || x.status === "fixing"));
    return pool.map(x => JP.gen.forMistake(x)).filter(Boolean).slice(0, n);
  }

  const STATUS = [["open", "Cần sửa"], ["fixing", "Đang sửa"], ["fixed", "Đã khắc phục"], ["hidden", "Đã ẩn"]];
  const TYPES = [["", "Tất cả loại"], ["kana", "Kana"], ["word", "Từ vựng"], ["kanji", "Kanji"], ["grammar", "Ngữ pháp"], ["other", "Bài học, hội thoại"]];
  const SOURCES = [["", "Mọi nguồn"],  ["lesson", "Bài học"], ["practice", "Luyện tập"], ["game", "Trò chơi"], ["review", "Ôn tập"], ["skill", "Kỹ năng, thi thử"]];
  const sourceOf = s => /^(read|listen|drill|translate|gram|exam|cloze|exn|lab|chal):/.test(s) ? "skill" : s.startsWith("game:") ? "game" : s.startsWith("practice:") ? "practice" : s === "srs" || s === "review" ? "review" : "lesson";
  function sourceName(s) {
    if (s.startsWith("read:")) return "Bài đọc";
    if (s.startsWith("drill:")) return "Chia từ";
    if (s.startsWith("translate:")) return "Dịch";
    if (s.startsWith("gram:")) return "Ngữ pháp";
    if (s.startsWith("exam:") || s.startsWith("cloze:") || s.startsWith("exn:")) return "Thi thử";
    if (s.startsWith("lab:")) return "Sentence Lab";
    if (s.startsWith("chal:")) return "Nhiệm vụ thực tế";
    if (s.startsWith("listen:")) return "Bài nghe";
    if (s.startsWith("game:")) return "Trò chơi";
    if (s.startsWith("practice:")) return "Luyện tập";
    if (s === "srs" || s === "review") return "Ôn tập";
    if (s === "vocab:learn") return "Học từ mới";
    if (s === "self") return "Tự viết";
    const L = C.lessons[s.split("#")[0]];
    return L ? L.title : "Bài học";
  }
  const filter = {status: "open", type: "", source: "", group: "", sort: "new"};
  /* Luyện đúng một nhóm lỗi: câu đã sai trong nhóm, thêm câu cùng dạng nếu còn ít */
  function groupQuiz(group, n = 10) {
    const qs = questions(n, list().filter(x => x.group === group && (x.status === "open" || x.status === "fixing")));
    const extra = {particle: () => C.grammarList.flatMap(JP.gen.grammarQs).filter(q => q.opts.every(o => PARTICLES.has(u.plain(o.label)))),
      shape: () => C.confusables.flatMap(g => g.chars).map(c => C.kana[c]).filter(Boolean).map(JP.gen.confuse), verb: () => JP.more.drill("v"), adj: () => JP.more.drill("a"),
      order: () => JP.data.examItems.order.map((x, i) => JP.exam.question("exn:order-" + i + "#0"))}[group];
    return extra && qs.length < n ? qs.concat(u.sample(extra(), n - qs.length)) : qs;
  }
  const label = x => { const it = x.item && C.item(x.item); return it ? C.label(it) : (x.m && (x.m.show || x.m.ask)) || "Câu hỏi trong bài"; };

  function card(x) {
    const m = x.m, skill = JP.SKILL[x.skill] || "";
    const line = m && (m.picked || m.correct) ? `${m.picked ? `Bạn trả lời: <b>${u.esc(m.picked)}</b>` : "Bạn chưa trả lời"}${m.correct ? ` · Đáp án: <b>${u.esc(m.correct)}</b>` : ""}` : "Lỗi cũ hoặc tự viết: không có đáp án đã chọn.";
    return `<article class="card mk" data-key="${u.esc(x.key)}">
      <div class="mk-top"><b class="mk-name jp" lang="ja">${u.esc(label(x))}</b><span class="badge${x.status === "fixed" ? " ok" : x.status === "open" ? " verify" : ""}">${STATUS.find(s => s[0] === x.status)[1]}</span>${x.again && x.status === "open" ? `<span class="badge verify">Tái xuất hiện</span>` : ""}</div>
      <p class="small">${line}</p>
      <p class="muted small">${u.esc([x.group === "other" ? "" : GROUPS[x.group], skill, sourceName(x.src), "sai " + x.count + " lần", new Date(x.t).toLocaleDateString("vi-VN")].filter(Boolean).join(" · "))}</p>
      ${m && (m.ask || m.why) ? `<details><summary class="small">Câu hỏi và giải thích</summary><p class="small">${u.esc(m.ask)}</p>${m.why ? `<p class="small">${u.esc(m.why)}</p>` : ""}</details>` : ""}
      <div class="row wrap">${JP.gen.forMistake(x) ? `<button class="btn small" data-do="one">Luyện lại</button>` : `<span class="muted small">Luyện lại trong ${x.src.startsWith("game:") ? "trò chơi" : "bài học"} đã sai.</span>`}
      <button class="btn small ghost" data-do="${x.status === "hidden" ? "show" : "hide"}">${x.status === "hidden" ? "Hiện lại" : "Ẩn"}</button></div></article>`;
  }

  JP.views.mistakes = root => {
    JP.timer.set(null);
    const all = list();
    const match = x => x.status === filter.status && (!filter.type || x.type === filter.type) && (!filter.source || sourceOf(x.src) === filter.source) && (!filter.group || x.group === filter.group);
    const live = all.filter(x => (x.status === "open" || x.status === "fixing") && x.group !== "other"), tally = {};
    live.forEach(x => { tally[x.group] = (tally[x.group] || 0) + 1; });
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    const shown = all.filter(match).sort((a, b) => filter.sort === "count" ? b.count - a.count || b.t - a.t : b.t - a.t), can = questions(10, shown.filter(x => x.status !== "hidden"));
    const sel = (id, opts, val, name) => `<select id="${id}" aria-label="${name}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    root.innerHTML = `<header class="page-head">${JP.mascot.side("retry")}<h1>Sổ tay lỗi sai</h1></header>
      <p class="muted small">Một lỗi được tính là đã khắc phục khi bạn tự trả lời đúng ở 2 ngày khác nhau (không dùng gợi ý). Chỉ xem lời giải thì chưa tính.</p>
      <div class="row wrap mk-status" role="group" aria-label="Trạng thái">${STATUS.map(([k, l]) => `<button class="chip" data-st="${k}" aria-pressed="${filter.status === k}">${l} ${all.filter(x => x.status === k).length}</button>`).join("")}</div>
      ${top.length ? `<section class="card"><p class="eyebrow">Nhóm lỗi đang mở</p>${top.map(([g, n]) => `<div class="lvl-row"><span>${GROUPS[g]} <span class="muted small num">${n} mục</span></span>${n >= 3 ? `<button class="btn small" data-group="${g}">Luyện nhóm này</button>` : `<span class="muted small">chưa đủ 3 mục để gọi là xu hướng</span>`}</div>`).join("")}</section>` : ""}
      <div class="mk-filters">${sel("mkType", TYPES, filter.type, "Loại kiến thức")}${sel("mkSrc", SOURCES, filter.source, "Nguồn")}${sel("mkGroup", [["", "Mọi dạng lỗi"]].concat(Object.entries(GROUPS)), filter.group, "Dạng lỗi")}${sel("mkSort", [["new", "Mới nhất"], ["count", "Sai nhiều nhất"]], filter.sort, "Sắp xếp")}</div>
      ${can.length ? `<button class="btn primary mk-go" id="mkGo">Luyện lại ${can.length} câu</button>` : ""}
      <div id="mkList">${shown.length ? shown.slice(0, 100).map(card).join("") + (shown.length > 100 ? `<p class="muted small">Đang hiện 100 mục mới nhất trên tổng ${shown.length}.</p>` : "")
        : JP.mascot.empty("cheer", all.length ? "Không có mục nào khớp bộ lọc." : "Chưa ghi nhận lỗi nào. Hãy làm bài tập, app sẽ tự lưu những câu sai.")}</div><div id="mkQuiz"></div>`;
    u.$$("[data-st]", root).forEach(b => b.onclick = () => { filter.status = b.dataset.st; JP.views.mistakes(root); });
    u.$("#mkType", root).onchange = e => { filter.type = e.target.value; JP.views.mistakes(root); };
    u.$("#mkSrc", root).onchange = e => { filter.source = e.target.value; JP.views.mistakes(root); };
    u.$("#mkGroup", root).onchange = e => { filter.group = e.target.value; JP.views.mistakes(root); };
    u.$("#mkSort", root).onchange = e => { filter.sort = e.target.value; JP.views.mistakes(root); };
    u.$$("[data-group]", root).forEach(b => b.onclick = () => run(groupQuiz(b.dataset.group)));
    const run = qs => {
      root.innerHTML = `<nav class="crumb"><a href="#mistakes" id="mkBack">Sổ tay lỗi sai</a> › Luyện lại</nav><div id="qz"></div>`;
      const back = () => JP.views.mistakes(root);
      u.$("#mkBack", root).onclick = e => { e.preventDefault(); back(); };
      JP.quiz.run(u.$("#qz", root), {questions: qs, title: "Luyện lại lỗi sai", timeKind: "practice", src: "practice:mistakes", back, backLabel: "Về sổ tay"});
    };
    const go = u.$("#mkGo", root); if (go) go.onclick = () => run(can);
    u.$$(".mk [data-do]", root).forEach(b => b.onclick = () => {
      const key = b.closest(".mk").dataset.key;
      if (b.dataset.do === "one") return run(questions(1, all.filter(x => x.key === key)));
      setHidden(key, b.dataset.do === "hide"); JP.views.mistakes(root);
    });
  };
  return {list, count, questions, setHidden, classify, groupQuiz, GROUPS};
})();
