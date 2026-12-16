/* Piggy Detective: tìm đồ vật theo lời nhắn, đọc thư, nghe lời khai, kết luận từ đúng những thông tin đã có. */
JP.detective = (() => {
  const u = JP.u, C = JP.C, S = JP.S, P = JP.piggy, D = JP.data.piggy;
  const get = id => D.cases.find(c => c.id === id);
  function make(id) { const c = get(id); return {id, i: 0, clues: [], wrong: 0, hint: false, found: false, tried: false, done: false, order: u.shuffle(c.steps.at(-1).options.map((_, k) => k))}; }
  const step = st => get(st.id).steps[st.i];
  /* Chạm đồ vật ở bước tìm: chỉ lần chạm đầu được ghi */
  function tap(st, wordId) {
    const s = step(st); if (!s || s.type !== "find") return null;
    const ok = wordId === s.target;
    if (!st.tried) { st.tried = true; P.record("detective", s.target, ok, "meaning", st.hint, {ask: "Tìm: " + s.ja, show: s.ja, picked: C.vocab[wordId].reading, correct: C.vocab[s.target].reading, why: C.vocab[s.target].vi, kind: "mc"}); }
    if (!ok) { st.wrong++; return false; }
    advance(st); return true;
  }
  function note(st) { const s = step(st); if (!s || (s.type !== "read" && s.type !== "hear")) return false; st.clues.push(s.clue); advance(st); return true; }
  function solve(st, option) {
    const s = step(st); if (!s || s.type !== "solve") return null;
    if (option !== 0) { st.wrong++; return false; }
    st.done = true; return true;
  }
  function advance(st) { st.i++; st.tried = false; }

  function play(root, st) {
    JP.timer.set("practice");
    const c = get(st.id);
    const draw = (say = "") => {
      if (st.done) { P.save("detective", null); const s = c.steps.at(-1); return P.result(root, {game: "detective", level: c.id, route: "detective", stars: P.stars(st.wrong, st.hint), text: u.esc(s.why), again: () => play(root, make(c.id))}); }
      P.save("detective", st);
      const s = step(st), jp = t => `<p class="jp pg-ja" lang="ja">${u.esc(t)}</p>`;
      const vi = t => `<p class="muted small" ${st.hint ? "" : "hidden"}>${u.esc(t)}</p>`;
      const help = t => `<div class="row wrap">${JP.ui.spk(t, "Nghe")}${st.hint ? "" : `<button class="btn small ghost" id="dtHint">Xem nghĩa</button>`}</div>`;
      let body;
      if (s.type === "find") body = `<div class="pg-bubble">${jp(s.ja)}${vi(C.vocab[s.target].reading + " = " + C.vocab[s.target].vi)}${help(s.ja)}</div>
        <div class="pg-room">${c.objects.map(([w, x, y], k) => `<button class="pg-obj" style="left:${x}%;top:${y}%" data-obj="${w}" aria-label="${st.hint ? u.esc(C.vocab[w].vi) : "Đồ vật " + (k + 1)}">${P.pic(w, 46)}</button>`).join("")}</div><p class="muted small">Chạm vào đồ vật được nhắc đến.</p>`;
      else if (s.type === "read") body = `<div class="pg-paper"><p class="eyebrow">${u.esc(s.title)}</p>${jp(s.ja)}${vi(s.vi)}${help(s.ja)}</div><div class="row center"><button class="btn primary" id="dtNote">Ghi vào sổ manh mối</button></div>`;
      else if (s.type === "hear") body = `<div class="pg-bubble"><p class="eyebrow">Lời khai của <span class="jp">${u.esc(s.who)}</span></p>${jp(s.ja)}${vi(s.vi)}${help(s.ja)}</div><div class="row center"><button class="btn primary" id="dtNote">Ghi vào sổ manh mối</button></div>`;
      else body = `<div class="pg-bubble">${jp(s.ask)}${vi(s.vi)}${help(s.ask)}</div><div class="row center wrap">${st.order.map(k => `<button class="btn pg-suspect jp" data-solve="${k}">${u.esc(s.options[k])}</button>`).join("")}</div>`;
      root.innerHTML = `<div class="adv-wrap">${P.head("detective", c.name, `Bước ${st.i + 1}/${c.steps.length}`)}${st.i === 0 ? `<p class="small">${u.esc(c.intro)}</p>` : ""}${body}<p class="adv-msg small" id="dtMsg" aria-live="polite">${u.esc(say)}</p>
        ${st.clues.length ? `<section class="card"><p class="eyebrow">Sổ manh mối</p><ul class="bullets small">${st.clues.map(x => `<li>${st.hint || s.type === "solve" ? u.esc(x) : ""}</li>`).join("")}</ul></section>` : ""}</div>`;
      /* Sổ manh mối ghi lại đúng câu tiếng Nhật đã đọc, đã nghe; nghĩa chỉ hiện khi xin gợi ý hoặc lúc kết luận */
      if (st.clues.length) { const list = c.steps.slice(0, st.i).filter(x => x.clue); u.$$("li", root).forEach((li, k) => { li.innerHTML = `<span class="jp" lang="ja">${list[k].who ? u.esc(list[k].who) + "： " : ""}${u.esc(list[k].ja)}</span>${st.hint ? `<br><span class="muted">${u.esc(list[k].clue)}</span>` : ""}`; }); }
      const on = (sel, fn) => { const b = u.$(sel, root); if (b) b.onclick = fn; };
      on("#dtHint", () => { st.hint = true; draw(); });
      on("#dtNote", () => { note(st); draw("Đã ghi vào sổ."); });
      u.$$("[data-obj]", root).forEach(b => b.onclick = () => { const ok = tap(st, b.dataset.obj); draw(ok ? "Đúng rồi, tìm thấy!" : "Không phải đồ vật đó."); });
      u.$$("[data-solve]", root).forEach(b => b.onclick = () => { if (!solve(st, +b.dataset.solve)) draw("Chưa khớp với manh mối. Đọc lại sổ nhé."); else draw(); });
    };
    draw();
  }
  const valid = st => get(st.id) && Array.isArray(st.clues) && Array.isArray(st.order) && get(st.id).steps[st.i];
  JP.views.detective = (root, id) => {
    const s = P.load("detective", valid);
    if (get(id)) return play(root, s && s.id === id ? s : make(id));
    P.menu(root, {game: "detective", route: "detective", noPlay: true, title: "Piggy Detective", intro: "Tìm đồ vật, đọc thư, nghe lời khai rồi kết luận. Mọi điều cần biết đều có trong manh mối.", levels: D.cases.map(c => ({id: c.id, name: c.name, desc: c.intro})), resume: s ? () => play(root, s) : null});
  };
  return {make, step, tap, note, solve, get};
})();
