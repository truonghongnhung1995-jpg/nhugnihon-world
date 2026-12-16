/* Lộ trình chữ cho các khu phiêu lưu, bám đúng giáo trình chính: thứ tự hàng chữ và điều kiện mở
   âm đục, bán đục, âm ghép, âm ngắt, trường âm, âm mở rộng. Không có dữ liệu chữ hay từ riêng. */
JP.kanaPath = (() => {
  const C = JP.C, S = JP.S, L = JP.learn;
  /* nhóm → bài học mở nhóm đó */
  const GATES = {katakana: {long: "L1-20", dakuon: "L1-21", handakuon: "L1-21", yoon: "L1-22", sokuon: "L1-22", ext: "L1-23"}};
  const SMALL = {"ッ": "sokuon", "ー": "long"};
  const all = script => C.kanaList.filter(k => k.script === script);
  /* một nhóm đã mở khi bài tương ứng đã bắt đầu, hoặc người học đã có thẻ ôn thuộc nhóm đó */
  function open(group, script = "kata") {
    if (group === "seion") return true;
    const lesson = GATES.katakana[group];
    return !!(lesson && S.lesson(lesson)) || all(script).some(k => k.group === group && JP.srs.card(k.id));
  }
  /* các nhóm mà một từ cần đến */
  function needs(reading) {
    const out = new Set(), chars = [...reading];
    for (let i = 0; i < chars.length; i++) {
      const two = chars[i] + (chars[i + 1] || "");
      if (C.kana[two] && C.kana[two].ch.length === 2) { out.add(C.kana[two].group); i++; continue; }
      if (SMALL[chars[i]]) out.add(SMALL[chars[i]]);
      else if (C.kana[chars[i]]) out.add(C.kana[chars[i]].group);
    }
    return [...out];
  }
  /* từ được dùng: đã học, hoặc mọi nhóm âm trong từ đều đã mở */
  const wordOpen = id => !!C.vocab[id] && (!!JP.srs.card(id) || needs(C.vocab[id].reading).every(g => open(g)));
  /* chữ đơn được dùng làm mục đố: cơ bản, và âm đục, bán đục khi đã mở */
  const usable = (script = "kata") => all(script).filter(k => k.ch.length === 1 && k.group !== "ext" && k.group !== "yoon" && open(k.group, script));
  /* đã được giới thiệu: có thẻ ôn, đã trả lời hay làm quen, hoặc đã xem phần giới thiệu */
  function introduced(script = "kata") {
    const seen = new Set(S.events.filter(e => e.act === "expose").map(e => e.item));
    return usable(script).filter(k => JP.srs.card(k.id) || seen.has(k.id) || L.stage(k.id) > 0);
  }
  /* chữ chưa gặp, theo đúng thứ tự hàng trong giáo trình */
  function upcoming(script = "kata") {
    const have = new Set(introduced(script).map(k => k.id));
    const order = []; C.lessonOrder.map(id => C.lessons[id]).filter(x => x && x.script === script).forEach(x => C.lessonChars(x).forEach(ch => order.push(ch)));
    const rank = k => { const i = order.indexOf(k.ch); return i < 0 ? 999 : i; };
    return usable(script).filter(k => !have.has(k.id)).sort((a, b) => rank(a) - rank(b));
  }
  return {GATES, open, needs, wordOpen, usable, introduced, upcoming};
})();
