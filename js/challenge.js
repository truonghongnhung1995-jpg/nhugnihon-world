/* Real-life Challenge: nhiệm vụ nhiều kỹ năng, dùng trình bài tập chung nên kết quả vào cùng lịch sử, Memory Lab và Sổ tay lỗi sai. */
JP.challenge = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const list = () => JP.data.challenges;
  const norm = v => u.normJa(v);
  const mc = (c, i, skill, ask, opts, why, more) => Object.assign({kind: "mc", skill, itemId: null, src: "chal:" + c.id + "#" + i, ask,
    opts: u.shuffle(opts.map((o, j) => ({val: String(j), label: o, jp: /[぀-ヿ]/.test(o)}))), answer: "0", explain: v => (v === "0" ? "" : "Đáp án đúng: " + opts[0] + " ") + why}, more);
  /* Bước 0 là nghe hiểu hội thoại; các bước sau theo khai báo */
  function step(c, i) {
    if (i === 0) {
      const q = JP.skills.question("listen:" + c.talk + "#0"); if (!q) return null;
      return Object.assign(q, {src: "chal:" + c.id + "#0"});
    }
    const s = c.steps[i - 1]; if (!s) return null;
    if (s[0] === "reply") return mc(c, i, "talk", s[1], s.slice(2, 5), s[5], {});
    if (s[0] === "read") return mc(c, i, "reading", s[2], s.slice(3, 6), "Xem lại thông báo.", {sentence: s[1]});
    return {kind: "type", how: "apply", skill: "write", itemId: null, src: "chal:" + c.id + "#" + i, ask: s[1], ph: "Gõ kana, chữ Hán hoặc romaji",
      norm: v => /[぀-ヿ一-龯]/.test(v) ? norm(v) : norm(JP.GC.romaToKana(v.trim().toLowerCase().replace(/[.,!?]/g, "").replace(/\bwa\b/g, "は").replace(/\bwo\b|\bo\b/g, "を").replace(/\s+/g, ""), false)),
      accept: u.uniq(s[2].map(norm)), answer: s[2][0] + "。", explain: () => s[3] + " Có thể có cách nói khác mà app chưa nhận."};
  }
  const steps = c => Array.from({length: c.steps.length + 1}, (_, i) => step(c, i)).filter(Boolean);
  function question(src) {
    const m = /^chal:(\w+)#(\d+)$/.exec(src), c = m && list().find(x => x.id === m[1]);
    return c ? step(c, +m[2]) : null;
  }
  const best = id => S.events.filter(e => e.act === "challenge" && e.item === id).reduce((a, e) => Math.max(a, e.total ? e.score / e.total : 0), -1);
  const ready = c => c.lessons.filter(id => !S.isDone(id));
  /* Từ cần biết: từ trong kho xuất hiện ở hội thoại của nhiệm vụ */
  function support(c) {
    const t = JP.data.talks.find(x => x.id === c.talk); if (!t) return [];
    const text = t.lines.map(l => u.plain(l[1]) + u.yomi(l[1])).join(" ");
    return C.vocabList.filter(w => (w.script === "kanji" ? text.includes(w.jp) : [...w.reading].length >= 3 && text.includes(w.reading))).slice(0, 10);
  }

  function result(box, c, res, root, noListen) {
    const skills = Object.entries(res.skills).map(([k, s]) => `<div class="lvl-row"><span>${u.esc(JP.SKILL[k] || k)}</span><b class="num">${s.ok}/${s.n}</b></div>`).join("");
    const ok = res.total && res.score / res.total >= 0.8 && !res.stopped;
    if (!res.stopped) S.log({act: "challenge", item: c.id, score: res.score, total: res.total, ok: !!ok});
    const todo = c.lessons.map(id => C.lessons[id]).filter(Boolean);
    box.innerHTML = `<div class="card quiz-result"><div class="result-pig">${JP.mascot.svg(ok ? "award" : "retry", {size: 120})}</div><h2>${ok ? "Hoàn thành nhiệm vụ" : "Chưa xong nhiệm vụ"}</h2>
      <div class="score num">${res.score}/${res.total}</div>${skills}<p class="muted small">Đạt khi đúng từ 80%. Đây là kết quả luyện tập, không phải đánh giá năng lực nói.${noListen ? " Lần này bỏ qua bước nghe vì máy không có giọng Nhật." : ""}</p>
      <h3>Nên củng cố</h3><div class="row wrap">${(res.wrong.length || !ok ? todo.map(L => `<a class="btn small" href="#lesson/${L.id}">${u.esc(L.title)}</a>`).join("") : "") + `<a class="btn small" href="#talk/${c.talk}">Đóng vai hội thoại này</a>`}${res.wrong.length ? `<a class="btn small" href="#mistakes">Xem câu sai</a>` : ""}</div>
      <div class="row center"><button class="btn" id="chAgain">Làm lại</button><a class="btn primary" href="#challenge">Nhiệm vụ khác</a></div></div>`;
    u.$("#chAgain", box).onclick = () => JP.views.challenge(root, c.id);
  }

  JP.views = JP.views || {};
  JP.views.challenge = (root, id) => {
    const c = list().find(x => x.id === id);
    if (!c) {
      JP.timer.set(null);
      root.innerHTML = `<header class="page-head">${JP.mascot.side("wave")}<h1>Nhiệm vụ thực tế</h1></header><p class="muted small">Mỗi nhiệm vụ gồm nghe, đọc, chọn câu nói và viết câu ngắn. Nội dung soạn cho app, chưa được người bản ngữ rà soát.</p>
        <div class="sk-list">${list().map(x => { const b = best(x.id), miss = ready(x).length; return `<a class="card sk-row" href="#challenge/${x.id}"><span class="sk-g jp" aria-hidden="true">任</span><span class="sk-t"><b>${u.esc(x.title)}</b><small class="muted">${miss ? "Còn " + miss + " bài nên học trước" : "Đã đủ bài nên học"}</small></span>${b >= 0 ? `<span class="badge ok">tốt nhất ${Math.round(b * 100)}%</span>` : ""}</a>`; }).join("")}</div>`;
      return;
    }
    JP.timer.set("practice");
    const words = support(c);
    root.innerHTML = `<nav class="crumb"><a href="#challenge">Nhiệm vụ thực tế</a> › ${u.esc(c.title)}</nav><header class="page-head"><h1>${u.esc(c.title)}</h1></header>
      <div id="chIntro"><section class="card"><p class="eyebrow">Bối cảnh</p><p>${u.esc(c.ctx)}</p><p class="eyebrow">Mục tiêu</p><p>${u.esc(c.goal)}</p>
        <p class="eyebrow">Nên học trước</p><p class="small">${c.lessons.map(l => C.lessons[l]).filter(Boolean).map(L => `<a href="#lesson/${L.id}">${u.esc(L.title)}</a>${S.isDone(L.id) ? " ✓" : ""}`).join(" · ")}</p>
        ${words.length ? `<details ${ready(c).length ? "open" : ""}><summary class="small">Từ hỗ trợ</summary><div class="row wrap">${words.map(w => `<a class="chip jp" href="#word/${w.id}">${u.esc(w.jp)} – ${u.esc(w.vi)}</a>`).join("")}</div></details>` : ""}
        <p class="muted small">${steps(c).length} bước. Câu đầu tiên là nghe hội thoại${JP.speech.status().ok ? " (giọng máy)" : "; máy này không có giọng Nhật nên bạn sẽ bắt đầu từ bước 2"}.</p>
        <button class="btn primary" id="chGo">Bắt đầu nhiệm vụ</button></section></div><div id="qz"></div>`;
    u.$("#chGo", root).onclick = () => {
      u.$("#chIntro", root).hidden = true;
      const qs = steps(c).filter(q => !q.listenOnly || JP.speech.status().ok);
      JP.quiz.run(u.$("#qz", root), {questions: qs, title: c.title, timeKind: "practice", src: "", onDone: (res, box) => result(box, c, res, root, qs.length < steps(c).length)});
    };
  };
  const practice = JP.views.practice;
  JP.views.practice = (root, a) => { practice(root, a); if (!a) root.insertAdjacentHTML("beforeend", `<div class="sk-list"><a class="card sk-row" href="#challenge"><span class="sk-g jp" aria-hidden="true">任</span><span class="sk-t"><b>Nhiệm vụ thực tế</b><small class="muted">${list().length} tình huống nhiều kỹ năng</small></span></a></div>`); };

  return {list, steps, step, question, support, best};
})();
