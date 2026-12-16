/* Piggy Café: nghe hoặc đọc đơn, tự lấy món lên khay, bưng ra, tính tiền. Thao tác trên khay không phải câu trắc nghiệm;
   chỉ lần bưng đầu tiên của mỗi đơn được ghi làm bằng chứng nghĩa từ (nhận diện). */
JP.cafe = (() => {
  const u = JP.u, C = JP.C, S = JP.S, P = JP.piggy, D = JP.data.piggy;
  const LEVELS = [{id: "C1", name: "Quán mới mở", desc: "Mỗi khách một món.", lines: 1, counts: false, pay: false},
    {id: "C2", name: "Giờ trưa", desc: "Hai món, có số lượng.", lines: 2, counts: true, pay: false},
    {id: "C3", name: "Thu ngân", desc: "Nhận đơn, bưng món rồi tính tiền.", lines: 2, counts: true, pay: true}];
  const price = id => D.menu.find(m => m[0] === id)[1];
  const countIds = () => D.counts.map(r => C.vocabList.find(w => w.reading === r).id);

  function make(levelId, o = {}) {
    const L = LEVELS.find(l => l.id === levelId), mode = o.ja || P.ja(), ids = D.menu.map(m => m[0]);
    const pool = o.pool || P.choose(ids, Math.max(3, L.lines + 2), mode); if (!pool) return null;
    let nums = [1, 2, 3];
    if (L.counts && mode === "learned") { nums = countIds().map((id, i) => JP.srs.card(id) ? i + 1 : 0).filter(Boolean); if (!nums.length) return null; }
    const orders = [0, 1, 2].map(k => ({guest: D.guests[k % 2], lines: u.sample(pool, L.lines).map(id => ({id, n: L.counts ? u.sample(nums, 1)[0] : 1}))}));
    const shelf = u.shuffle(u.uniq(pool.concat(u.shuffle(ids))).slice(0, 8));
    return {level: levelId, run: Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e6).toString(36), orders, shelf, i: 0,tray: {}, stage: "order", tried: false, wrong: 0, hint: false, coins: 0, paid: 0, done: false};
  }
  const level = st => LEVELS.find(l => l.id === st.level);
  function text(st) {
    const o = st.orders[st.i], withN = level(st).counts;
    return {ja: o.lines.map((l, i) => C.vocab[l.id].reading + "を " + (withN ? D.counts[l.n - 1] : "") + (i < o.lines.length - 1 ? "と、" : " ")).join("").replace(/\s+/g, " ") + "ください。",
      vi: "Cho tôi " + o.lines.map(l => (withN ? l.n + " " : "") + C.vocab[l.id].vi.split(/[,;(]/)[0].trim()).join(" và ") + "."};
  }
  const add = (st, id) => { if (st.stage === "order" && (st.tray[id] || 0) < 5) st.tray[id] = (st.tray[id] || 0) + 1; };
  const remove = (st, id) => { if (st.tray[id]) { st.tray[id]--; if (!st.tray[id]) delete st.tray[id]; } };
  function serve(st) {
    const o = st.orders[st.i], want = Object.fromEntries(o.lines.map(l => [l.id, l.n]));
    const ok = Object.keys(st.tray).length === o.lines.length && o.lines.every(l => st.tray[l.id] === l.n);
    if (!st.tried) {
      st.tried = true;
      const t = text(st), m = {ask: "Khách gọi: " + t.ja, show: t.ja, picked: Object.entries(st.tray).map(([id, n]) => C.vocab[id].reading + "×" + n).join(", ") || "khay trống", correct: t.vi, why: "", kind: "mc"};
      o.lines.forEach(l => { P.record("cafe", l.id, !!st.tray[l.id], "meaning", st.hint, m); if (level(st).counts && st.tray[l.id]) P.record("cafe", countIds()[l.n - 1], st.tray[l.id] === want[l.id], "meaning", st.hint, m); });
      if (ok) st.coins += 2;
    }
    if (!ok) { st.wrong++; return {ok: false}; }
    st.coins += 1;
    if (level(st).pay) { st.stage = "pay"; st.paid = 0; } else next(st);
    return {ok: true};
  }
  const total = st => st.orders[st.i].lines.reduce((n, l) => n + price(l.id) * l.n, 0);
  function pay(st) { if (st.paid !== total(st)) { st.wrong++; return false; } next(st); return true; }
  function next(st) { st.tray = {}; st.tried = false; st.stage = "order"; st.paid = 0; if (st.i + 1 >= st.orders.length) st.done = true; else st.i++; }

  /* ----- Giao diện ----- */
  const owned = () => P.wallet.owned(), coins = () => P.wallet.balance();
  function buy(key) {
    const d = D.decor.find(x => x[0] === key); if (!d || !d[3]) return false;
    return P.wallet.spend(key, d[3]);
  }
  let timer = null;
  const stop = () => { clearInterval(timer); timer = null; };
  window.addEventListener("hashchange", stop);

  function play(root, st) {
    stop(); JP.timer.set("practice");
    const L = level(st), mode = P.play(), voice = JP.speech.status().ok;
    let names = mode === "relax", shownText = !(mode === "hard" && voice), left = mode === "relax" ? 0 : mode === "hard" ? 35 : 60;
    const msg = t => { const el = u.$("#cfMsg", root); if (el) el.textContent = t; };
    const draw = (say = "") => {
      if (st.done) {
        P.save("cafe", null); stop();
        P.wallet.add("cafe-" + (st.run || (st.run = Date.now().toString(36) + Math.floor(Math.random() * 1e6))), st.coins, "cafe"); const cur = coins();
        return P.result(root, {game: "cafe", level: L.id, route: "cafe", stars: P.stars(st.wrong, st.hint), text: `Phục vụ đủ ${st.orders.length} khách, được ${st.coins} xu (đang có ${cur}).`, again: () => start(root, L.id)});
      }
      P.save("cafe", st);
      const o = st.orders[st.i], t = text(st);
      root.innerHTML = `<div class="adv-wrap pg-cafe">${P.head("cafe", L.name, `Khách ${st.i + 1}/${st.orders.length} · ${st.coins} xu`)}
        <div class="pg-counter"><div class="pg-decor">${owned().map(k => P.emoji(D.decor.find(d => d[0] === k)[2], 34)).join("")}</div>
          <div class="pg-bubble">${st.stage === "order" ? `<p class="jp pg-ja" lang="ja">${shownText ? u.esc(t.ja) : "（きいて ください）"}</p>` : `<p class="jp pg-ja" lang="ja">いくらですか。</p>`}<p class="muted small" ${st.hint ? "" : "hidden"}>${u.esc(t.vi)}</p>
            <div class="row wrap">${JP.ui.spk(st.stage === "order" ? t.ja : "いくらですか。", "Nghe khách nói")}${shownText || st.stage !== "order" ? "" : `<button class="btn small ghost" id="cfText">Xem chữ</button>`}${st.hint ? "" : `<button class="btn small ghost" id="cfHint">Xem nghĩa</button>`}</div></div>
          <div class="pg-guest">${P.pic(o.guest[1], 64)}<span class="jp small">${o.guest[0]}</span></div></div>
        ${mode === "relax" || st.stage !== "order" ? "" : `<div class="pg-patience" role="img" aria-label="Khách đang chờ"><i style="width:100%"></i></div>`}
        ${st.stage === "order" ? `<div class="pg-shelf">${st.shelf.map(id => `<button class="pg-item" data-add="${id}" aria-label="${names ? u.esc(C.vocab[id].reading) : "Món " + (st.shelf.indexOf(id) + 1)}">${P.pic(id, 40)}${names ? `<span class="jp">${u.esc(C.vocab[id].reading)}</span>` : ""}<small class="num">${price(id)}えん</small></button>`).join("")}</div>
          <div class="pg-tray" aria-label="Khay">${Object.entries(st.tray).map(([id, n]) => `<button class="pg-chip" data-del="${id}" aria-label="Bỏ bớt một món">${P.pic(id, 28)}×${n}</button>`).join("") || `<span class="muted small">Khay trống. Chạm món để lấy, chạm trên khay để bỏ.</span>`}</div>
          <div class="row center wrap">${names ? "" : `<button class="btn small ghost" id="cfNames">Xem tên món</button>`}<button class="btn primary" id="cfServe">Bưng ra</button></div>`
        : `<div class="card"><p class="small">${o.lines.map(l => `<span class="jp">${u.esc(C.vocab[l.id].reading)}</span> ${price(l.id)}えん × ${l.n}`).join("<br>")}</p><p class="jp">ぜんぶで <b class="num">${st.paid}</b> えん</p>
            <div class="row center wrap">${[100, 500].map(v => `<button class="pg-coin" data-coin="${v}">${v}えん</button>`).join("")}<button class="btn small ghost" id="cfClear">Làm lại</button></div></div>
          <div class="row center"><button class="btn primary" id="cfPay">Thu tiền</button></div>`}
        <p class="adv-msg small" id="cfMsg" aria-live="polite">${u.esc(say)}</p></div>`;
      u.$$("[data-add]", root).forEach(b => b.onclick = () => { add(st, b.dataset.add); draw(); });
      u.$$("[data-del]", root).forEach(b => b.onclick = () => { remove(st, b.dataset.del); draw(); });
      u.$$("[data-coin]", root).forEach(b => b.onclick = () => { st.paid += +b.dataset.coin; draw(); });
      const on = (sel, fn) => { const b = u.$(sel, root); if (b) b.onclick = fn; };
      on("#cfHint", () => { st.hint = true; draw(); });
      on("#cfText", () => { st.hint = true; shownText = true; draw(); });
      on("#cfNames", () => { st.hint = true; names = true; draw(); });
      on("#cfClear", () => { st.paid = 0; draw(); });
      on("#cfServe", () => {
        const first = !st.tried, r = serve(st);
        if (r.ok) { if (first && left > 0) st.coins++; left = mode === "relax" ? 0 : mode === "hard" ? 35 : 60; if (mode === "hard" && voice) shownText = false; draw(level(st).pay && st.stage === "pay" ? "おまたせしました。 Giờ tính tiền." : "おまたせしました！ Khách nhận đúng món."); if (!st.done && st.stage === "order") JP.speech.canSay("いらっしゃいませ") && JP.speech.speak(text(st).ja); }
        else draw("ちがいます。 Chưa đúng món hoặc số lượng, sửa khay rồi bưng lại.");
      });
      on("#cfPay", () => { if (pay(st)) draw("ありがとうございました！"); else msg("Số tiền chưa đúng. Cộng lại giá từng món nhé."); });
    };
    draw("いらっしゃいませ！");
    if (left) timer = setInterval(() => { if (document.visibilityState !== "visible" || st.done) return; left = Math.max(0, left - 1); const bar = u.$(".pg-patience i", root); if (bar) bar.style.width = left / (mode === "hard" ? 35 : 60) * 100 + "%"; }, 1000);
  }
  function start(root, id) { const st = make(id); if (!st) return P.needLearned(root, "cafe"); play(root, st); }
  const valid = st => LEVELS.some(l => l.id === st.level) && Array.isArray(st.orders) && st.orders.every(o => o.lines.every(l => C.vocab[l.id])) && st.tray;
  JP.views.cafe = (root, id) => {
    stop();
    const s = P.load("cafe", valid);
    if (LEVELS.some(l => l.id === id)) return s && s.level === id && !s.done ? play(root, s) : start(root, id);
    P.menu(root, {game: "cafe", route: "cafe", title: "Piggy Café", intro: "Nhận đơn, lấy món lên khay, bưng cho khách. Chế độ thư giãn không đếm giờ.", levels: LEVELS, resume: s && !s.done ? () => play(root, s) : null,
      extra: `<section class="card"><p class="eyebrow">Trang trí quán · ${coins()} xu</p><div class="row wrap">${D.decor.filter(d => d[3] || owned().includes(d[0])).map(d => owned().includes(d[0]) ? `<span class="badge ok">${P.emoji(d[2], 20)} ${d[1]} đã có</span>` : `<button class="btn small" data-buy="${d[0]}" ${coins() < d[3] ? "disabled" : ""}>${P.emoji(d[2], 20)} ${d[1]} · ${d[3]} xu</button>`).join("")}</div><p class="muted small">Xu chỉ kiếm trong trò chơi, không mua bằng tiền thật.</p></section>`});
    u.$$("[data-buy]", root).forEach(b => b.onclick = () => { if (buy(b.dataset.buy)) JP.views.cafe(root); });
  };
  return {LEVELS, make, text, add, remove, serve, pay, total, buy, coins, stop};
})();
