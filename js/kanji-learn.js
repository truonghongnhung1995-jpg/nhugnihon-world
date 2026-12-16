/* Chọn nội dung Kanji cho Núi Kanji. Không có kho chữ, từ hay đánh giá riêng: chữ lấy từ kho Kanji N5 chung (JP.C),
   bậc và điểm yếu tính từ lịch sử trả lời chung (Memory Lab, sổ lỗi), lịch ôn là thẻ SRS sẵn có. */
JP.kanjiPath = (() => {
  const C = JP.C, S = JP.S, L = JP.learn, D = JP.data.mountain;
  const K = ch => C.kanji[ch], id = ch => "kanji:" + ch;
  const isKanji = c => /[一-龯]/.test(c);
  /* thứ tự giới thiệu: các nhóm dễ liên tưởng trước, rồi toàn bộ phần còn lại theo bài trong lộ trình */
  let order = null;
  function curriculum() {
    if (order) return order;
    const first = D.groups.flatMap(g => [...g[1]]).filter(K);
    const rank = k => { const i = C.lessonOrder.indexOf(k.lesson); return i < 0 ? 999 : i; };
    return order = first.concat(C.kanjiList.slice().sort((a, b) => rank(a) - rank(b) || a.line - b.line).map(k => k.ch).filter(ch => !first.includes(ch)));
  }
  /* đã được giới thiệu: có thẻ ôn, đã xem giới thiệu, hoặc đã có câu trả lời */
  function introduced() {
    const seen = new Set(S.events.filter(e => e.act === "expose").map(e => e.item));
    return curriculum().filter(ch => JP.srs.card(id(ch)) || seen.has(id(ch)) || L.stage(id(ch)) > 0).map(K);
  }
  const upcoming = () => { const have = new Set(introduced().map(k => k.ch)); return curriculum().filter(ch => !have.has(ch)).map(K); };
  /* nhóm chữ nhìn giống nhau (dữ liệu chung của app) */
  const similar = ch => { const g = (JP.data.kanjiSimilar || []).find(x => x[0].includes(ch) && x[0].filter(K).length > 1); return g ? {chars: g[0].filter(K), why: g[1]} : null; };
  /* còn nhiều chữ chưa vững thì chưa thêm chữ mới */
  const newCount = known => { if (known.length < 3) return 3 - known.length; const shaky = known.filter(k => L.stage(k.id) < 2).length; return shaky >= 6 ? 0 : shaky >= 3 ? 1 : 2; };
  /* Bộ chữ của chuyến: người mới 山 川 木; sau đó 4 chữ, ưu tiên đến hạn, hay sai, dễ nhầm; chữ mới theo thứ tự giới thiệu */
  function chooseSet(rnd = Math.random, last = []) {
    const have = introduced();
    if (!have.length) return D.starters.slice();
    const out = [], add = k => { if (k && out.length < 4 && !out.includes(k.ch)) out.push(k.ch); };
    const ranked = L.priority(have, rnd, last), next = upcoming(), fresh = newCount(have);
    /* một chỗ dành cho chữ đang hay sai, rồi tới chữ đến hạn và chưa chắc */
    add(L.priority(have.filter(k => L.struggling(k.id)), rnd, last)[0]);
    add(ranked[0]); add(ranked[1]);
    next.slice(0, fresh).forEach(add);
    ranked.slice(2).forEach(add);
    next.slice(fresh).forEach(add);
    return out;
  }

  /* ----- Từ vựng và câu chứa một chữ ----- */
  const wordCache = {};
  function wordsFor(ch) {
    if (wordCache[ch]) return wordCache[ch];
    const out = [], seen = new Set();
    C.vocabList.forEach(w => { if (w.jp.includes(ch)) { const key = w.jp + "|" + w.reading; if (!seen.has(key)) { seen.add(key); out.push({id: w.id, w: w.jp, r: w.reading, vi: w.vi}); } } });
    (K(ch).ex || []).forEach(e => { const key = e.w + "|" + e.r; if (e.w.includes(ch) && !seen.has(key)) { seen.add(key); out.push({id: id(ch), w: e.w, r: e.r, vi: e.vi}); } });
    return wordCache[ch] = out;
  }
  /* mọi cách đọc đã ghi của một cách viết: không đưa cách đọc đúng khác làm đáp án sai */
  const readings = written => new Set(C.vocabList.filter(w => w.jp === written).map(w => w.reading).concat(C.kanjiList.flatMap(k => k.ex.filter(e => e.w === written).map(e => e.r))));
  /* từ vừa sức: ưu tiên từ đã học, rồi từ mà các chữ Hán khác trong đó cũng đã gặp, rồi từ ngắn */
  function pickWord(ch, rnd = Math.random, avoid = []) {
    const known = new Set(introduced().map(k => k.ch).concat(ch));
    const score = x => (JP.srs.card(x.id) && x.id.startsWith("w-") ? -4 : 0) + [...x.w].filter(c => isKanji(c) && !known.has(c)).length * 5 + x.w.length * 0.4 + (avoid.includes(x.w) ? 6 : 0) + rnd();
    const list = wordsFor(ch).map(x => [score(x), x]).sort((a, b) => a[0] - b[0]);
    return list.length && list[0][0] < 6 ? list[0][1] : wordsFor(ch).find(x => x.w === ch) || null;
  }
  function wrongReadings(word, rnd, n = 2) {
    const ok = readings(word.w); ok.add(word.r);
    const pool = [...new Set(C.kanjiList.flatMap(k => k.ex.map(e => e.r)))].filter(r => !ok.has(r));
    return pool.map(r => [Math.abs(r.length - word.r.length) * 3 + (r[0] === word.r[0] ? -1 : 0) + rnd() * 3, r]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  }
  /* câu ví dụ có sẵn trong kho từ vựng chứa chữ này */
  function sentenceFor(ch, rnd = Math.random) {
    const list = C.vocabList.filter(w => w.ex && w.ex.jp && w.ex.vi && w.ex.jp.includes(ch) && w.ex.jp.length <= 22);
    return list.length ? list[Math.floor(rnd() * list.length)] : null;
  }
  /* điểm yếu gần đây theo năng lực, tính từ lịch sử chung */
  function weakness() {
    const out = {};
    S.events.slice(-600).forEach(e => {
      if (e.act !== "answer" || !(e.game === "mountain" || /^kanji:/.test(e.item || ""))) return;
      const key = e.m && e.m.group === "shape" ? "shape" : e.dim; if (!key) return;
      out[key] = (out[key] || 0) + (e.ok ? -0.5 : 1);
    });
    return out;
  }
  const strokes = ch => (JP.data.strokes || {})[ch] || null;
  return {curriculum, introduced, upcoming, chooseSet, newCount, similar, wordsFor, readings, pickWord, wrongReadings, sentenceFor, weakness, strokes, id, isKanji};
})();
