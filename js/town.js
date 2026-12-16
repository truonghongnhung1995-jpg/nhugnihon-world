/* Khu phố nhỏ (Little Japan thu gọn, kèm Immersion): chạm đồ vật để xem tên, nghe, đọc câu ví dụ; tìm đồ theo tên tiếng Nhật;
   nói chuyện với nhân vật bằng hội thoại phân nhánh chạy trên máy. Nghĩa tiếng Việt ẩn dần với từ bạn đã nhận ra được. */
JP.town = (() => {
  const u = JP.u, C = JP.C, S = JP.S, P = JP.piggy, D = JP.data.piggy;
  const get = id => D.town.find(p => p.id === id);
  /* Từ đã "nhận diện được" trong Memory Lab thì không hiện sẵn nghĩa */
  const faded = id => JP.memory.item(id).level >= 2;

  /* ----- Hội thoại phân nhánh ----- */
  const startTalk = id => ({place: id, node: "start", log: [], wrong: 0, done: false});
  function reply(t, i) {
    const tree = get(t.place).talk, node = tree[t.node], o = node && node.options[i]; if (!o) return null;
    const [say, vi, to, good] = o;
    S.answer(null, good, "talk", "game:town", Object.assign({noSrs: true, how: "recog", game: "town"}, good ? null : {m: {ask: node.npc, show: node.npc, picked: say, correct: (node.options.find(x => x[3]) || [""])[0], why: vi, kind: "mc"}}));
    if (!good) { t.wrong++; return {ok: false, why: vi}; }
    t.log.push([node.npc, say]); t.node = to; if (!tree[to].options.length) t.done = true;
    return {ok: true};
  }
  /* ----- Tìm đồ theo tên ----- */
  function startHunt(id, o = {}) {
    const ids = get(id).objects.map(x => x[0]), picked = o.ids || P.choose(ids, 3, o.ja || P.ja()); if (!picked) return null;
    return {place: id, list: picked, i: 0, tried: false, wrong: 0, done: false};
  }
  function hunt(h, wordId) {
    if (h.done) return null; const target = h.list[h.i], ok = wordId === target;
    if (!h.tried) { h.tried = true; P.record("town", target, ok, "meaning", false, {ask: "Tìm: " + C.vocab[target].reading, show: C.vocab[target].reading, picked: C.vocab[wordId].reading, correct: C.vocab[target].reading, why: C.vocab[target].vi, kind: "mc"}); }
    if (!ok) { h.wrong++; return false; }
    h.i++; h.tried = false; if (h.i >= h.list.length) h.done = true; return true;
  }

  function place(root, id) {
    const p = get(id); let mode = "look", h = null, t = null, sel = null, say = "";
    JP.timer.set("learn");
    const detail = () => {
      if (!sel) return `<p class="muted small">Chạm vào đồ vật để xem tên, nghe và đọc câu ví dụ.</p>`;
      const w = C.vocab[sel.id], hide = faded(w.id) && !sel.open;
      return `<div class="pg-paper"><p class="jp pg-ja" lang="ja">${u.esc(w.reading)}${w.jp !== w.reading ? ` <span class="muted">${u.esc(w.jp)}</span>` : ""}</p>${hide ? `<button class="btn small ghost" id="tnVi">Xem nghĩa</button>` : `<p>${u.esc(w.vi)}</p>`}
        <div class="row wrap">${JP.ui.spk(w.reading, "Nghe tên")}<a class="btn small ghost" href="#word/${w.id}">Chi tiết</a></div>${w.ex ? `<div class="ex-row">${JP.ui.spk(w.ex.say, "Nghe câu ví dụ")}<div><div class="jp" lang="ja">${w.ex.html}</div>${hide ? "" : `<div class="ex-vi">${u.esc(w.ex.vi)}</div>`}</div></div>` : ""}</div>`;
    };
    const talkView = () => {
      const node = p.talk[t.node];
      return `<div class="pg-bubble"><p class="eyebrow">${P.pic(p.npc[1], 26)} <span class="jp">${p.npc[0]}</span></p><p class="jp pg-ja" lang="ja">${u.esc(node.npc)}</p><p class="muted small" ${t.help ? "" : "hidden"}>${u.esc(node.vi)}</p><div class="row wrap">${JP.ui.spk(node.npc, "Nghe")}${t.help ? "" : `<button class="btn small ghost" id="tnHelp">Xem nghĩa</button>`}</div></div>
        ${t.done ? `<div class="row center"><button class="btn primary" id="tnFinish">Kết thúc</button></div>` : `<div class="pg-replies">${node.options.map((o, i) => `<button class="btn jp" data-say="${i}">${u.esc(o[0])}${t.help ? `<small class="muted"> ${u.esc(o[1].replace(/^\(.*\)$/, ""))}</small>` : ""}</button>`).join("")}</div>`}`;
    };
    const draw = () => {
      if ((t && t.finished) || (h && h.done)) {
        const wrong = t ? t.wrong : h.wrong;
        return P.result(root, {game: "town", level: id, route: "town", stars: P.stars(wrong, !!(t && t.help)), text: t ? "Bạn đã nói chuyện xong." : "Bạn tìm đủ các đồ vật.", again: () => place(root, id)});
      }
      root.innerHTML = `<div class="adv-wrap">${P.head("town", p.vi + " · " + p.name, mode === "look" ? "Khám phá" : mode === "hunt" ? "Tìm đồ" : "Trò chuyện")}
        <div class="row wrap" role="group" aria-label="Hoạt động">${[["look", "Khám phá"], ["hunt", "Tìm đồ"], ["talk", "Trò chuyện"]].map(([k, l]) => `<button class="chip" data-mode="${k}" aria-pressed="${mode === k}">${l}</button>`).join("")}</div>
        ${mode === "hunt" ? `<div class="pg-bubble"><p class="jp pg-ja" lang="ja">${u.esc(C.vocab[h.list[h.i]].reading)} は どれですか。</p>${JP.ui.spk(C.vocab[h.list[h.i]].reading, "Nghe")}</div>` : ""}
        ${mode === "talk" ? talkView() : `<div class="pg-room" style="background:${p.bg}">${p.objects.map(([w, x, y], k) => `<button class="pg-obj${sel && sel.id === w ? " on" : ""}" style="left:${x}%;top:${y}%" data-obj="${w}" aria-label="Đồ vật ${k + 1}">${P.pic(w, 46)}</button>`).join("")}</div>`}
        <p class="adv-msg small" aria-live="polite">${u.esc(say)}</p>${mode === "look" ? detail() : ""}</div>`;
      u.$$("[data-mode]", root).forEach(b => b.onclick = () => {
        say = ""; sel = null; t = null; h = null; mode = b.dataset.mode;
        if (mode === "talk") t = startTalk(id);
        if (mode === "hunt") { h = startHunt(id); if (!h) { mode = "look"; say = "Chưa có đủ từ đã học ở đây. Đổi sang “Tự động” ở bản đồ khu phố."; } }
        draw();
      });
      u.$$("[data-obj]", root).forEach(b => b.onclick = () => {
        const w = b.dataset.obj;
        if (mode === "hunt") say = hunt(h, w) ? "あたり！ Đúng rồi." : "ちがいます。 Thử đồ vật khác.";
        else { sel = {id: w}; if (JP.speech.canSay(C.vocab[w].reading)) JP.speech.speak(C.vocab[w].reading); }
        draw();
      });
      u.$$("[data-say]", root).forEach(b => b.onclick = e => { e.stopPropagation(); const r = reply(t, +b.dataset.say); say = r.ok ? "" : "Câu này chưa hợp. " + r.why; draw(); });
      const on = (sel2, fn) => { const b = u.$(sel2, root); if (b) b.onclick = fn; };
      on("#tnVi", () => { sel.open = true; draw(); });
      on("#tnHelp", () => { t.help = true; draw(); });
      on("#tnFinish", () => { t.finished = true; draw(); });
    };
    draw();
  }
  JP.views.town = (root, id) => {
    if (get(id)) return place(root, id);
    P.menu(root, {game: "town", route: "town", noPlay: true, title: "Khu phố nhỏ", intro: "Khám phá bốn nơi: xem tên đồ vật, tìm đồ theo tên, trò chuyện. Đây là bản thu gọn.", levels: D.town.map(p => ({id: p.id, name: p.vi + " · " + p.name, desc: p.objects.length + " đồ vật, 1 nhân vật"}))});
  };
  return {get, faded, startTalk, reply, startHunt, hunt};
})();
