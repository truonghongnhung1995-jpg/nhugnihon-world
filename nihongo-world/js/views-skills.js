/* Đọc, Nghe, Hội thoại. Câu hỏi chạy bằng trình bài tập chung, nên kết quả vào cùng lịch sử và Sổ tay lỗi sai.
   Mở bản dịch hoặc lời thoại trước khi trả lời được ghi là "có gợi ý". */
JP.skills = (() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;
  const REVIEW = () => `<span class="badge verify">${u.esc(JP.data.contentReview.label)}</span>`;
  const lessonDone = id => S.isDone(id);
  const needs = id => { const L = C.lessons[id]; return L ? `<p class="muted small">Nên học: <a href="#lesson/${L.id}">${u.esc(L.title)}</a>${lessonDone(id) ? " (đã xong)" : " (chưa xong, vẫn xem được)"}</p>` : ""; };
  const done = prefix => S.events.some(e => e.act === "answer" && String(e.src || "").startsWith(prefix + "#"));

  /* ----- Dữ liệu dùng chung ----- */
  function readings() {
    const old = [], L = C.lessons["L2-24"];
    if (L) (L.blocks || []).filter(b => b.t === "reading").forEach((b, n) => old.push({id: "L" + (n + 1), lesson: "L2-24", topic: "Bài trong lộ trình", title: b.title.replace(/^Bài \d+:\s*/, ""), text: b.text, vi: b.vi,
      qs: (L.exercises || []).filter(e => e.q.startsWith("Bài " + (n + 1) + ":")).map(e => [e.q.replace(/^Bài \d+:\s*/, ""), e.opts[e.a], ...e.opts.filter((o, j) => j !== e.a), e.why]), reviewed: false}));
    return old.concat(JP.data.reading);
  }
  const plainWho = w => w;
  function listenings() {
    const talks = JP.data.talks.map(t => ({id: t.id, group: "Tình huống", title: t.title, lines: t.lines, qs: t.qs, lesson: t.lesson}));
    const games = JP.data.dialogs.map(d => ({id: "g-" + d.id, group: "Hội thoại ngắn", title: d.q, lines: d.lines, qs: [[d.q, d.opts[0], d.opts[1], d.opts[2], u.plain(d.lines.map(l => l[1]).join(" "))]]}));
    const lessons = [];
    C.lessonOrder.map(id => C.lessons[id]).filter(L => L && L.stage === "s2").forEach(L => (L.blocks || []).filter(b => b.t === "listen" && b.lines).forEach((b, n) =>
      lessons.push({id: "l-" + L.id + "-" + n, group: "Hội thoại trong bài học", title: L.title, lines: b.lines.map(l => [plainWho(l.who), l.jp, l.vi]), qs: [], lesson: L.id})));
    const extra = (JP.data.listening || []).map(t => ({id: t.id, group: "Nghe hiểu", title: t.title, lines: t.lines, qs: t.qs, lesson: t.lesson}));
    return talks.concat(extra, games, lessons);
  }
  const fullText = x => x.lines.map(l => u.yomi(l[1])).join(" ");
  function mc(kind, item, i) {
    const q = item.qs[i]; if (!q) return null;
    const [ask, right, w1, w2, proof] = q, opts = [right, w1, w2].filter(o => o !== undefined);
    return {kind: "mc", skill: kind === "read" ? "reading" : "listen", itemId: null, src: kind + ":" + item.id + "#" + i, ask,
      opts: u.shuffle(opts.map((o, j) => ({val: String(j), label: o}))), answer: "0",
      explain: v => `${v === "0" ? "" : "Đáp án đúng: " + right + ". "}Dẫn chứng trong bài: ${u.plain(proof)}`};
  }
  /* Câu luyện lại từ Sổ tay lỗi sai: kèm đoạn đọc hoặc âm thanh của bài */
  function question(src) {
    let m = /^read:([^#]+)#(\d+)$/.exec(src);
    if (m) { const r = readings().find(x => x.id === m[1]), q = r && mc("read", r, +m[2]); if (q) q.sentence = r.text.replace(/\n/g, " "); return q || null; }
    m = /^listen:dict-([^#]+)#0$/.exec(src);
    if (m) return C.vocab[m[1]] ? dictQ(C.vocab[m[1]]) : null;
    m = /^listen:([^#]+)#(\d+)$/.exec(src);
    if (m) { const x = listenings().find(y => y.id === m[1]), q = x && mc("listen", x, +m[2]); if (q) { q.listenOnly = true; q.say = fullText(x); q.sayAfter = false; } return q || null; }
    return null;
  }

  /* ----- Chép chính tả: câu ví dụ của từ vựng ----- */
  const bare = s => u.normJa(s);
  const bareRo = s => u.normRo(s).replace(/[.,!?。、]/g, "");
  const dictPool = () => C.vocabList.filter(w => w.ex && w.ex.jp && w.ex.ro && [...bare(u.yomi(w.ex.say || w.ex.raw || w.ex.jp))].length <= 14);
  function dictQ(w) {
    const say = u.yomi(w.ex.say || w.ex.raw || w.ex.jp), ro = bareRo(w.ex.ro), ja = bare(say), written = bare(u.plain(w.ex.raw || w.ex.jp));
    return {kind: "type", skill: "listen", itemId: null, src: "listen:dict-" + w.id + "#0", ask: "Nghe rồi chép lại câu bạn nghe được", listenOnly: true, say, sayAfter: false,
      ph: "Gõ kana hoặc romaji", norm: v => { const r = bareRo(v); return /[぀-ヿ一-龯]/.test(v) ? bare(v) : r; }, accept: [ro, ja, written], answer: u.plain(w.ex.raw || w.ex.jp) + " (" + w.ex.ro + ")",
      explain: () => `Câu đúng: ${u.plain(w.ex.raw || w.ex.jp)} – ${w.ex.ro} – ${w.ex.vi}`};
  }
  function dictation(n = 8) {
    const pool = dictPool(), known = pool.filter(w => JP.srs.card(w.id));
    return u.sample(known.length >= n ? known : pool, n).map(dictQ);
  }

  /* ----- Phần dùng chung của trang ----- */
  const speeds = rate => `<div class="seg small" role="group" aria-label="Tốc độ">${[0.7, 0.9, 1].map(r => `<button data-rate="${r}" aria-pressed="${r === rate}">${r}×</button>`).join("")}</div>`;
  let rate = 0.9;
  const wireSpeeds = root => u.$$("[data-rate]", root).forEach(b => b.onclick = () => { rate = +b.dataset.rate; u.$$("[data-rate]", root).forEach(x => x.setAttribute("aria-pressed", x === b)); });
  const voiceNote = () => { const st = JP.speech.status(); return st.ok ? `<p class="muted small">Câu và hội thoại đọc bằng giọng máy, không phải người thật.</p>` : `<div class="callout warn"><p>${u.esc(st.reason)} Bạn vẫn xem được lời thoại.</p></div>`; };
  function words(text) {
    const plain = u.plain(text);
    const found = C.vocabList.filter(w => (w.script === "kanji" || [...w.jp].length >= 3) && plain.includes(w.jp)).slice(0, 14);
    return found.length ? `<p class="muted small">Từ có trong kho (chạm để xem nghĩa):</p><div class="row wrap sk-words">${found.map(w => `<a class="chip jp" lang="ja" href="#word/${w.id}">${u.esc(w.jp)}</a>`).join("")}</div>` : "";
  }
  const crumb = (hash, name, title) => `<nav class="crumb"><a href="#${hash}">${name}</a> › ${u.esc(title)}</nav>`;
  const row = (href, glyph, title, sub, state) => `<a class="card sk-row" href="${href}"><span class="sk-g jp" aria-hidden="true">${glyph}</span><span class="sk-t"><b>${u.esc(title)}</b><small class="muted">${u.esc(sub)}</small></span>${state ? `<span class="badge ok">${state}</span>` : ""}</a>`;
  const missing = (root, hash, name) => { root.innerHTML = JP.mascot.empty("think", `Không tìm thấy bài này. <a href="#${hash}">Về danh sách ${name}</a>`); };
  const quiz = (el, qs, title, hash, hinted) => JP.quiz.run(el, {questions: qs, title, timeKind: "practice", src: "", hinted, back: () => { location.hash = "#" + hash; }, backLabel: "Về danh sách"});

  /* Ghép câu tiếng Nhật với câu dịch khi hai bên có cùng số câu; không khớp thì chỉ có bản dịch cả đoạn */
  function pairs(r) {
    const ja = r.text.split("\n").flatMap(p => p.split(/(?<=[。？！])/)).map(x => x.trim()).filter(Boolean);
    const vi = String(r.vi || "").split("\n").flatMap(p => p.split(/(?<=[.?!])\s+/)).map(x => x.trim()).filter(Boolean);
    return ja.length > 1 && ja.length === vi.length ? ja.map((x, i) => [x, vi[i]]) : [];
  }

  /* ----- Đọc ----- */
  JP.views.read = (root, id) => {
    const list = readings();
    if (!id) {
      JP.timer.set(null);
      root.innerHTML = `<header class="page-head">${JP.mascot.side("study")}<h1>Đọc hiểu</h1></header>
        <p class="muted small">${list.length} đoạn trình độ N5. Đọc trước, trả lời rồi mới xem bản dịch. ${REVIEW()}</p>
        <div class="sk-list">${list.map(r => row("#read/" + r.id, "読", r.title, r.topic, done("read:" + r.id) ? "Đã làm" : "")).join("")}</div>`;
      return;
    }
    const r = list.find(x => x.id === id); if (!r) return missing(root, "read", "bài đọc");
    JP.timer.set("learn");
    let hinted = false;
    root.innerHTML = `${crumb("read", "Đọc hiểu", r.title)}<header class="page-head"><h1>${u.esc(r.title)}</h1></header>
      <p class="muted small">${u.esc(r.topic)} · ${REVIEW()}</p>${needs(r.lesson)}
      <section class="card"><p class="sk-text jp" lang="ja" id="skText">${u.ruby(r.text).replace(/\n/g, "<br>")}</p>
        <div class="row wrap"><button class="btn small" id="skFuri" aria-pressed="true">Ẩn furigana</button><button class="btn small" id="skPlay">${JP.ICON_SPK} Nghe đoạn</button><button class="btn small ghost" id="skVi">Xem bản dịch</button>${speeds(rate)}</div>
        <p id="skViText" class="sk-vi" hidden>${u.esc(r.vi)}</p>
        ${pairs(r).length ? `<details class="sk-pairs"><summary class="small">Dịch từng câu</summary>${pairs(r).map((x, i) => `<div class="sk-pair"><span class="jp" lang="ja">${u.ruby(x[0])}</span><button class="btn small ghost" data-pair="${i}">Hiện nghĩa</button><small class="muted" hidden>${u.esc(x[1])}</small></div>`).join("")}</details>` : ""}</section>
      ${words(r.text)}<div id="qz"></div>`;
    wireSpeeds(root);
    u.$$("[data-pair]", root).forEach(b => b.onclick = () => { b.nextElementSibling.hidden = false; b.hidden = true; hinted = true; });
    u.$("#skFuri", root).onclick = e => { const off = u.$("#skText", root).classList.toggle("no-furi"); e.currentTarget.textContent = off ? "Hiện furigana" : "Ẩn furigana"; e.currentTarget.setAttribute("aria-pressed", !off); };
    u.$("#skPlay", root).onclick = () => JP.speech.speak(u.yomi(r.text).replace(/\n/g, " "), rate);
    u.$("#skVi", root).onclick = e => { const p = u.$("#skViText", root); p.hidden = !p.hidden; if (!p.hidden) hinted = true; e.currentTarget.textContent = p.hidden ? "Xem bản dịch" : "Ẩn bản dịch"; };
    quiz(u.$("#qz", root), r.qs.map((q, i) => mc("read", r, i)), "Hiểu bài đọc", "read", () => hinted);
  };

  /* ----- Nghe ----- */
  JP.views.listen = (root, id) => {
    const list = listenings();
    if (!id) {
      JP.timer.set(null);
      const groups = u.uniq(list.map(x => x.group));
      root.innerHTML = `<header class="page-head">${JP.mascot.side("listen")}<h1>Luyện nghe</h1></header>${voiceNote()}
        ${row("#listen/dictation", "書", "Chép chính tả", "Nghe câu ví dụ rồi gõ lại bằng kana hoặc romaji", "")}
        ${groups.map(g => `<h2 class="sub-h">${g}</h2><div class="sk-list">${list.filter(x => x.group === g).map(x => row("#listen/" + x.id, "耳", x.group === "Hội thoại ngắn" ? "Hội thoại: " + u.plain(x.lines[0][1]) : x.title, x.lines.length + " câu" + (x.qs.length ? " · có câu hỏi" : " · nghe và đối chiếu"), done("listen:" + x.id) ? "Đã làm" : "")).join("")}</div>`).join("")}`;
      if (JP.data.talks.length) root.insertAdjacentHTML("beforeend", `<p class="muted small">Hội thoại tình huống và hội thoại ngắn: ${REVIEW()}</p>`);
      return;
    }
    if (id === "dictation") {
      JP.timer.set("practice");
      root.innerHTML = `${crumb("listen", "Luyện nghe", "Chép chính tả")}${voiceNote()}<div id="qz"></div>`;
      if (!JP.speech.status().ok) return;
      return quiz(u.$("#qz", root), dictation(8), "Chép chính tả", "listen");
    }
    const x = list.find(y => y.id === id); if (!x) return missing(root, "listen", "bài nghe");
    JP.timer.set("learn");
    let hinted = false;
    const title = x.group === "Hội thoại ngắn" ? "Hội thoại ngắn" : x.title;
    root.innerHTML = `${crumb("listen", "Luyện nghe", title)}<header class="page-head">${JP.mascot.side("listen", 56)}<h1>${u.esc(title)}</h1></header>${voiceNote()}${x.lesson ? needs(x.lesson) : ""}
      <section class="card"><div class="row wrap"><button class="btn primary" id="skAll">${JP.ICON_SPK} Nghe cả bài</button>${speeds(rate)}</div>
        <div class="row wrap sk-lines">${x.lines.map((l, i) => `<button class="btn small" data-line="${i}">Câu ${i + 1} (${u.esc(l[0])})</button>`).join("")}</div>
        <button class="btn small ghost" id="skShow">Xem lời thoại và bản dịch</button>
        <div class="row wrap sk-peek">${x.lines.map((l, i) => `<button class="btn small ghost" data-peek="${i}">Hiện chữ câu ${i + 1}</button>`).join("")}</div><div id="skOne" aria-live="polite"></div>
        <div id="skScript" hidden>${x.lines.map(l => `<div class="sk-line"><b>${u.esc(l[0])}</b><span><span class="jp" lang="ja">${u.ruby(l[1])}</span><small class="muted">${u.esc(l[2])}</small></span></div>`).join("")}</div></section>
      <div id="qz"></div>`;
    wireSpeeds(root);
    u.$("#skAll", root).onclick = () => JP.speech.speak(fullText(x), rate);
    u.$$("[data-line]", root).forEach(b => b.onclick = () => JP.speech.speak(x.lines[+b.dataset.line][1], rate));
    u.$$("[data-peek]", root).forEach(b => b.onclick = () => { const l = x.lines[+b.dataset.peek]; hinted = true; u.$("#skOne", root).innerHTML = `<div class="sk-line"><b>${u.esc(l[0])}</b><span><span class="jp" lang="ja">${u.ruby(l[1])}</span><small class="muted">${u.esc(l[2])}</small></span></div>`; });
    u.$("#skShow", root).onclick = e => { const p = u.$("#skScript", root); p.hidden = !p.hidden; if (!p.hidden) hinted = true; e.currentTarget.textContent = p.hidden ? "Xem lời thoại và bản dịch" : "Ẩn lời thoại"; };
    if (x.qs.length) quiz(u.$("#qz", root), x.qs.map((q, i) => mc("listen", x, i)), "Nghe hiểu", "listen", () => hinted);
  };

  /* ----- Hội thoại theo tình huống, đóng vai ----- */
  JP.views.talk = (root, id) => {
    const talks = JP.data.talks;
    if (!id) {
      JP.timer.set(null);
      root.innerHTML = `<header class="page-head">${JP.mascot.side("wave")}<h1>Hội thoại</h1></header><p class="muted small">${talks.length} tình huống. ${REVIEW()}</p>
        <div class="sk-list">${talks.map(t => row("#talk/" + t.id, "会", t.title, t.ctx, S.events.some(e => e.act === "speak" && e.item === "talk:" + t.id) ? "Đã đóng vai" : "")).join("")}</div>`;
      return;
    }
    const t = talks.find(x => x.id === id); if (!t) return missing(root, "talk", "hội thoại");
    JP.timer.set("learn");
    const L = C.lessons[t.lesson], grams = L ? C.lessonGrammar(L) : [], roles = u.uniq(t.lines.map(l => l[0]));
    const text = t.lines.map(l => l[1]).join(" ");
    root.innerHTML = `${crumb("talk", "Hội thoại", t.title)}<header class="page-head"><h1>${u.esc(t.title)}</h1></header>
      <p class="muted small">${u.esc(t.ctx)} · ${REVIEW()}</p>${needs(t.lesson)}${voiceNote()}
      <section class="card">${t.lines.map((l, i) => `<div class="sk-line"><b>${u.esc(l[0])}</b><span><span class="jp" lang="ja">${u.ruby(l[1])}</span><small class="muted">${u.esc(l[2])}</small></span><button class="speak" data-line="${i}" aria-label="Nghe câu ${i + 1}">${JP.ICON_SPK}</button></div>`).join("")}</section>
      <div class="callout tip"><b>Cách dùng và độ lịch sự</b><p>${u.esc(t.polite)}</p></div>
      ${words(text)}${grams.length ? `<p class="muted small">Ngữ pháp của bài liên quan: ${grams.map(g => u.esc(u.plain(g.title))).join(" · ")}</p>` : ""}
      <section class="card" id="skRole"><h2>Đóng vai</h2><p class="muted small">Chọn vai của bạn. Máy đọc vai kia; đến lượt bạn, hãy nói trước rồi mới xem câu mẫu.</p>
        <div class="row wrap">${roles.map(r => `<button class="btn" data-role="${u.esc(r)}">Tôi là ${u.esc(r)}</button>`).join("")}<a class="btn ghost" href="#listen/${t.id}">Nghe hiểu bài này</a></div></section>`;
    u.$$("[data-line]", root).forEach(b => b.onclick = () => JP.speech.speak(t.lines[+b.dataset.line][1], rate));
    const box = u.$("#skRole", root);
    u.$$("[data-role]", root).forEach(b => b.onclick = () => play(b.dataset.role));
    function play(role) {
      let i = 0, good = 0, mine = 0;
      const step = () => {
        const l = t.lines[i];
        if (!l) {
          S.log({act: "speak", item: "talk:" + t.id, ok: mine > 0 && good === mine, unit: "talk"});
          box.innerHTML = `<h2>Xong vai ${u.esc(role)}</h2><p>Bạn tự đánh giá nói được ${good}/${mine} câu.</p><div class="row wrap"><button class="btn primary" id="skAgain">Đóng vai lại</button></div>`;
          u.$("#skAgain", box).onclick = () => JP.views.talk(root, id);
          return;
        }
        const me = l[0] === role;
        box.innerHTML = `<p class="eyebrow">Câu ${i + 1}/${t.lines.length} · ${me ? "Lượt của bạn" : "Vai " + u.esc(l[0])}</p>
          ${me ? `<p class="sk-say">Hãy nói: <b>${u.esc(l[2])}</b></p><div id="skModel" hidden><p class="jp sk-text" lang="ja">${u.ruby(l[1])}</p></div>
            <div class="row wrap"><button class="btn" id="skReveal">Xem và nghe câu mẫu</button></div><div class="row wrap" id="skRate" hidden><button class="btn primary" id="skOk">Tôi nói được</button><button class="btn" id="skNo">Chưa được</button></div>`
          : `<p class="jp sk-text" lang="ja">${u.ruby(l[1])}</p><p class="muted">${u.esc(l[2])}</p><div class="row wrap"><button class="btn" id="skHear">${JP.ICON_SPK} Nghe lại</button><button class="btn primary" id="skNext">Tiếp</button></div>`}`;
        if (me) {
          u.$("#skReveal", box).onclick = () => { u.$("#skModel", box).hidden = false; u.$("#skRate", box).hidden = false; JP.speech.canSay(l[1]) && JP.speech.speak(l[1], rate); };
          const go = ok => { mine++; if (ok) good++; i++; step(); };
          u.$("#skOk", box).onclick = () => go(true); u.$("#skNo", box).onclick = () => go(false);
        } else {
          JP.speech.canSay(l[1]) && JP.speech.speak(l[1], rate);
          u.$("#skHear", box).onclick = () => JP.speech.speak(l[1], rate);
          u.$("#skNext", box).onclick = () => { i++; step(); };
        }
      };
      step();
    }
  };

  return {readings, listenings, question, dictation, dictPool, pairs};
})();
