/* Hai trò có màn riêng: Lật thẻ ghi nhớ và Nghe – nhắc lại.
   Cả hai không làm thay đổi lịch ôn: lật thẻ chỉ là trò bổ trợ, còn phát âm là tự đánh giá. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, G = JP.GC, H = JP.games;
  Object.assign(H.GAMES, {
    speak: {name: "Nghe và nhắc lại", glyph: "話", desc: "Nghe mẫu, đọc theo, ghi âm và tự so sánh.", stage: 3, voice: true, unitStyle: true,
      scopes: [["hira", "Hiragana"], ["kata", "Katakana"], ["n5", "Từ N5"], ["weak", "Mục hay sai"]],
      howto: "Giọng mẫu là giọng máy. App không chấm điểm phát âm: bạn nghe lại giọng mình rồi tự đánh giá. Bản ghi không được lưu và không gửi đi đâu.", start: speakGame},
    flip: {name: "Lật thẻ ghi nhớ", glyph: "札", desc: "Ghép chữ với cách đọc hoặc nghĩa. Trò thư giãn, không thay cho ôn tập.",
      howto: "Lật hai thẻ: ghép chữ か với ka, hoặc từ với nghĩa. Trò này không làm thay đổi lịch ôn.", start: flipGame, noLen: true}
  });

  function result(root, game, head, lines, again, pose) {
    root.innerHTML = `<div class="quiz-result card"><div class="result-pig">${JP.mascot.svg(pose, {size: 140})}</div><p class="eyebrow">${H.GAMES[game].name} · kết quả</p><div class="score num">${head}</div>${lines}
      <div class="row center"><button class="btn" id="gAgain">Chơi lại</button><a class="btn primary" href="#games">Chọn trò khác</a></div></div>`;
    u.$("#gAgain", root).onclick = again;
  }

  /* ================= LẬT THẺ ================= */
  function flipGame(root, pref) {
    const challenge = pref.mode === "challenge", size = challenge ? 8 : 4;
    const seen = new Set(), pairs = [];
    G.pick(G.pool(pref.scope), 60).forEach(it => {
      if (pairs.length >= size) return;
      const front = it.type === "word" ? it.reading : it.ch, back = it.type === "word" ? it.vi : it.ro;
      if (seen.has(front) || seen.has(back)) return;
      seen.add(front); seen.add(back); pairs.push({front, back, say: front});
    });
    if (pairs.length < 2) {
      H.stop(); JP.timer.set(null);
      root.innerHTML = `<div class="card empty-state"><div class="result-pig">${JP.mascot.svg("think", {size: 110})}</div><h2>Chưa đủ thẻ để chơi</h2><p class="muted small">Cần ít nhất 2 cặp khác nhau, phạm vi này mới có ${pairs.length}. Hãy học thêm hoặc chọn phạm vi khác.</p><a class="btn primary" href="#games">Chọn trò khác</a> <button class="btn ghost" id="fBack">Đổi phạm vi</button></div>`;
      u.$("#fBack", root).onclick = () => JP.views.games(root, "flip");
      return;
    }
    const cards = u.shuffle(pairs.flatMap((p, i) => [{i, text: p.front, jp: true, say: p.say}, {i, text: p.back, jp: false}]));
    const st = H.setLive({open: [], found: 0, moves: 0, t0: Date.now(), lock: false});
    JP.timer.set("practice");
    root.innerHTML = `<div class="quiz game"><div class="q-head"><span class="pill" id="fPairs"></span><span class="muted small" id="fClock">${challenge ? "0 giây" : "Không bấm giờ"}</span><span class="muted small num" id="fMoves"></span></div>
      <div class="flip-grid">${cards.map((c, j) => `<button class="flip${c.jp ? " jp" : ""}" data-j="${j}" aria-label="Thẻ ${j + 1}, đang úp"><span>?</span></button>`).join("")}</div>
      <p class="muted small center" id="fMsg"></p><div class="row center"><a class="btn ghost" href="#games">Thoát</a></div></div>`;
    const els = u.$$(".flip", root);
    const show = (j, on) => { const e = els[j]; e.classList.toggle("up", on); e.firstChild.textContent = on ? cards[j].text : "?"; e.setAttribute("aria-label", on ? cards[j].text : `Thẻ ${j + 1}, đang úp`); };
    const head = () => { u.$("#fPairs", root).textContent = `Cặp ${st.found}/${pairs.length}`; u.$("#fMoves", root).textContent = `${st.moves} lượt lật`; };
    head();
    if (pairs.length < size) u.$("#fPairs", root).title = `Phạm vi này chỉ đủ ${pairs.length} cặp`;
    if (!challenge) { /* người mới được xem trước các thẻ */
      st.lock = true; cards.forEach((c, j) => show(j, true)); u.$("#fMsg", root).textContent = "Ghi nhớ vị trí trong vài giây…";
      st.fallT = setTimeout(() => { if (!H.isLive(st)) return; cards.forEach((c, j) => show(j, false)); st.lock = false; u.$("#fMsg", root).textContent = ""; }, 4000);
    } else st.clockT = setInterval(() => { if (H.isLive(st)) u.$("#fClock", root).textContent = Math.round((Date.now() - st.t0) / 1000) + " giây"; }, 1000);
    els.forEach(e => e.onclick = () => {
      const j = +e.dataset.j;
      if (st.lock || e.classList.contains("up")) return;
      show(j, true); st.open.push(j);
      if (cards[j].jp && JP.speech.canSay(cards[j].say)) JP.speech.speak(cards[j].say);
      if (st.open.length < 2) return;
      st.moves++; const [a, b] = st.open; st.open = [];
      if (cards[a].i === cards[b].i) {
        els[a].classList.add("ok"); els[b].classList.add("ok"); st.found++;
        if (st.found === pairs.length) {
          const secs = Math.round((Date.now() - st.t0) / 1000), score = Math.max(10, pairs.length * 20 - (st.moves - pairs.length) * 5);
          G.finish("flip", {score, total: pairs.length, streak: 0, mode: pref.mode});
          st.fallT = setTimeout(() => { if (!H.isLive(st)) return; H.stop(); JP.timer.set(null); result(root, "flip", `${pairs.length}/${pairs.length}`, `<p>${st.moves} lượt lật${challenge ? ` · ${secs} giây · ${score} điểm` : ""}</p>`, () => flipGame(root, pref), "done"); }, 700);
        }
      } else { st.lock = true; st.fallT = setTimeout(() => { if (!H.isLive(st)) return; show(a, false); show(b, false); st.lock = false; }, 1100); }
      head();
    });
  }

  /* ================= NGHE VÀ NHẮC LẠI ================= */
  function speakGame(root, pref) {
    const words = H.itemsOf("speak", pref.scope).filter(it => it.type === "word" && (pref.unit === "word" || it.ex.jp));
    const total = H.COUNT[pref.len] === Infinity ? Infinity : H.COUNT[pref.len];
    const st = H.setLive({queue: [], later: [], asked: 0, good: 0, bad: new Set(), rec: null, url: "", last: ""});
    const release = () => {
      if (st.rec && st.rec.state !== "inactive") { st.rec.onstop = null; st.rec.stop(); }
      if (st.stream) st.stream.getTracks().forEach(t => t.stop());
      if (st.url) URL.revokeObjectURL(st.url);
      st.rec = st.stream = null; st.url = ""; clearTimeout(st.recT);
    };
    st.cleanup = release;
    st.partial = () => ({game: "speak", score: st.good, total: st.answered || 0, streak: 0});
    st.end = pref.mode === "challenge" && pref.len ? Date.now() + pref.len * 60000 : 0;
    const clockText = () => {
      if (!st.end) return pref.mode === "new" ? "Không bấm giờ" : "Tự do";
      const left = Math.max(0, Math.round((st.end - Date.now()) / 1000)); return `Còn ${Math.floor(left / 60)}:${u.pad(left % 60)}`;
    };
    if (!words.length) { H.stop(); root.innerHTML = `${JP.mascot.empty("think", `Chưa có ${pref.unit === "sentence" ? "câu" : "từ"} phù hợp trong phạm vi này.`)}<div class="row center"><a class="btn" href="#games">Chọn trò khác</a></div>`; return; }
    JP.timer.set("practice");
    next();
    /* Đồng hồ: hết giờ thì tự kết thúc, kể cả khi đang đọc hoặc đang ghi âm */
    if (H.isLive(st)) st.clockT = setInterval(() => {
      if (!H.isLive(st)) return;
      const c = u.$("#sClock", root); if (c) c.textContent = clockText();
      if (st.end && Date.now() >= st.end) { u.toast("Hết giờ."); done(); }
    }, 500);

    function done() {
      const asked = st.answered || 0;
      st.finished = true; H.stop(); JP.timer.set(null);
      if (asked) G.finish("speak", {score: st.good, total: asked, streak: 0, mode: pref.mode});
      result(root, "speak", `${st.good}/${asked}`, `<p class="muted small">Số lần bạn tự đánh giá “giống mẫu”. Đây không phải điểm phát âm.</p>${st.bad.size ? `<h3>Nên luyện thêm</h3><p class="jp">${[...st.bad].map(u.esc).join("、")}</p>` : ""}`, () => speakGame(root, pref), asked ? "cheer" : "rest");
    }
    function next() {
      if (!H.isLive(st)) return;
      release();
      if ((!st.end && st.asked >= total) || (st.end && Date.now() >= st.end)) return done();
      /* Không lặp lại từ vừa đọc khi còn nội dung khác */
      const fresh = x => words.length < 2 || x.id !== st.last;
      const k = st.later.findIndex(x => x.at <= st.asked && fresh(x.item));
      let w = k >= 0 ? st.later.splice(k, 1)[0].item : null;
      if (!w) {
        if (!st.queue.some(fresh)) st.queue = st.queue.concat(G.pick(words.filter(fresh), 20));
        const i = st.queue.findIndex(fresh); w = i >= 0 ? st.queue.splice(i, 1)[0] : null;
      }
      if (!w) return done();
      st.last = w.id; st.asked++; show(w);
    }
    function show(w) {
      const sentence = pref.unit === "sentence";
      const text = sentence ? w.ex.jp : w.reading, say = sentence ? (w.ex.say || w.ex.jp) : w.reading, ro = sentence ? w.ex.ro : w.ro, vi = sentence ? w.ex.vi : w.vi;
      const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
      const rs = JP.speech.recStatus();
      root.innerHTML = `<div class="quiz game"><div class="q-head"><span class="pill">Lượt ${st.asked}${!st.end && total !== Infinity ? "/" + total : ""}</span><span class="muted small num" id="sClock">${clockText()}</span><span class="badge">${JP.speech.recorded(say) ? "Người bản xứ" : "Giọng máy"}</span><span class="muted small num">Giống mẫu ${st.good}</span></div>
        <div class="q-card"><p class="q-ask">Nghe mẫu rồi đọc theo</p>
          <div class="${sentence ? "q-sentence" : "q-big"} jp" lang="ja">${sentence ? u.ruby(w.ex.raw || text) : u.esc(text)}</div>
          ${pref.mode === "new" ? `<div class="muted small center">${u.esc(ro)}</div><div class="q-vi">${u.esc(vi)}</div>` : ""}
          <div class="row center wrap"><button class="btn" id="sSay">${JP.ICON_SPK} Nghe mẫu</button><button class="btn ghost" id="sSlow">Nghe chậm</button></div>
          <div class="row center wrap"><button class="btn primary" id="sRec" ${canRec ? "" : "disabled"}>Ghi âm</button><button class="btn" id="sPlay" disabled>Nghe lại giọng mình</button>
            ${rs.ok ? `<button class="btn ghost" id="sAsr">Máy nghe thử (cần Internet)</button>` : ""}</div>
          <p class="muted small center" id="sMsg">${canRec ? "" : "Trình duyệt này không ghi âm được. Bạn vẫn đọc theo mẫu rồi tự đánh giá."}</p>
          <p class="center">Bạn thấy mình đọc thế nào?</p>
          <div class="row center wrap"><button class="btn" id="sGood">Giống mẫu</button><button class="btn ghost" id="sBad">Chưa giống</button></div></div>
        <div class="row center q-nav"><button class="btn ghost" id="sStop">Kết thúc</button></div></div>`;
      const msg = t => { const m = u.$("#sMsg", root); if (m) m.textContent = t; };
      u.$("#sSay", root).onclick = () => JP.speech.speak(say, pref.mode === "new" ? 0.8 : 1);
      u.$("#sSlow", root).onclick = () => JP.speech.speak(say, 0.55);
      setTimeout(() => { if (H.isLive(st) && st.last === w.id) JP.speech.speak(say, pref.mode === "new" ? 0.8 : 1); }, 250);
      const rec = u.$("#sRec", root);
      rec.onclick = async () => {
        if (st.rec && st.rec.state === "recording") return st.rec.stop();
        try {
          if (window.speechSynthesis) speechSynthesis.cancel();
          release();
          const stream = await navigator.mediaDevices.getUserMedia({audio: true});
          if (!H.isLive(st) || !rec.isConnected) return stream.getTracks().forEach(t => t.stop());
          st.stream = stream;
          const chunks = [], r = st.rec = new MediaRecorder(stream);
          r.ondataavailable = e => chunks.push(e.data);
          r.onstop = () => {
            clearTimeout(st.recT); stream.getTracks().forEach(t => t.stop());
            st.url = URL.createObjectURL(new Blob(chunks, {type: r.mimeType}));
            rec.textContent = "Ghi lại"; u.$("#sPlay", root).disabled = false; msg("Đã ghi. Nghe lại giọng mình rồi nghe mẫu để so sánh.");
          };
          r.start(); rec.textContent = "Dừng ghi"; msg("Đang ghi âm…");
          st.recT = setTimeout(() => { if (r.state === "recording") r.stop(); }, 10000);
        } catch (e) { msg(e && e.name === "NotAllowedError" ? "Bạn chưa cho phép dùng micro. Hãy cho phép trong cài đặt trình duyệt, hoặc đọc theo rồi tự đánh giá." : "Không mở được micro. Bạn vẫn đọc theo rồi tự đánh giá."); }
      };
      u.$("#sPlay", root).onclick = () => { if (st.url) new Audio(st.url).play().catch(() => msg("Không phát được bản ghi.")); };
      const asr = u.$("#sAsr", root);
      if (asr) asr.onclick = async () => {
        release(); asr.disabled = true; msg("Đang nghe… hãy đọc to.");
        try {
          const alts = await JP.speech.listen();
          const hit = alts.some(a => [u.normJa(say), u.normJa(text), u.normJa(w.jp)].includes(u.normJa(a)));
          msg(alts.length ? `Máy nghe được: ${alts[0]}${hit ? " (trùng với mẫu)" : ""}. Đây không phải điểm phát âm.` : "Máy không nghe ra từ nào.");
        } catch (e) { msg(e.message); }
        asr.disabled = false;
      };
      const rate = ok => {
        st.answered = (st.answered || 0) + 1;
        S.log({act: "speak", item: w.id, ok, unit: pref.unit});
        if (ok) st.good++; else { st.bad.add(text); if (!st.later.some(l => l.item.id === w.id)) st.later.push({item: w, at: st.asked + 3}); }
        next();
      };
      u.$("#sGood", root).onclick = () => rate(true);
      u.$("#sBad", root).onclick = () => rate(false);
      u.$("#sStop", root).onclick = done;
    }
  }
})();
