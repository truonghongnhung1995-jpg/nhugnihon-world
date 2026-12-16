/* Nhugnihon World – Mốc 4: Language Magic ("Phép ngôn ngữ").
   Người chơi dựng một câu tiếng Nhật đơn giản (gõ kana/romaji hoặc chạm các ô) để Mochi làm theo, ví dụ 「まどを あけます」.
   Chạy hoàn toàn trên máy theo luật (không AI, không cần mạng). 8 động từ, 8 vật, 4 nơi (khoảng 20 tổ hợp đúng nghĩa).
   Câu đúng nghĩa → ghi bằng chứng "use" cho động từ và vật; câu sai nghĩa hoặc sai trợ từ → ghi sai kèm giải thích.
   Câu "cần điều kiện" (chưa mua, chưa nhặt thư, sai chỗ) không bị tính sai. Cần người rành tiếng Nhật rà soát câu mẫu. */
JP.magic = (() => {
  const VERBS = {
    akeru: {id: "n5-akeru", dict: "あける", masu: "あけます", past: "あけました", vi: "mở"},
    tsukeru: {id: "n5x-183", dict: "つける", masu: "つけます", past: "つけました", vi: "bật"},
    miru: {id: "n5-miru", dict: "みる", masu: "みます", past: "みました", vi: "nhìn"},
    yomu: {id: "n5-yomu", dict: "よむ", masu: "よみます", past: "よみました", vi: "đọc"},
    kau: {id: "n5-kau", dict: "かう", masu: "かいます", past: "かいました", vi: "mua"},
    nomu: {id: "n5-nomu", dict: "のむ", masu: "のみます", past: "のみました", vi: "uống"},
    taberu: {id: "n5-taberu", dict: "たべる", masu: "たべます", past: "たべました", vi: "ăn"},
    iku: {id: "n5-iku", dict: "いく", masu: "いきます", past: "いきました", vi: "đi"}
  };
  const NOUNS = {
    mado: {id: "w-mado", ja: "まど", vi: "cửa sổ", em: "🪟"}, denki: {id: "n5x-196", ja: "でんき", vi: "đèn điện", em: "💡"},
    tegami: {id: "n5-tegami", ja: "てがみ", vi: "lá thư", em: "✉"}, hon: {id: "w-hon", ja: "ほん", vi: "sách", em: "📚"},
    ocha: {id: "w-ocha", ja: "おちゃ", vi: "trà", em: "🍵"}, mizu: {id: "w-mizu", ja: "みず", vi: "nước", em: "💧"},
    pan: {id: "w-pan", ja: "パン", vi: "bánh mì", em: "🍞"}, gohan: {id: "w-gohan", ja: "ごはん", vi: "cơm", em: "🍙"}
  };
  const PLACES = {
    mise: {id: "n5-mise", ja: "みせ", vi: "tiệm (nhà Mochi)", scene: "home"}, konbini: {id: null, ja: "コンビニ", vi: "cửa hàng tiện lợi", scene: "konbini"},
    uchi: {id: "n5-uchi", ja: "うち", vi: "nhà (bà Hanae)", msg: "Nhà bà Hanae đang đóng cửa. Hãy làm xong các bước trong nhật ký."},
    eki: {id: "w-eki", ja: "えき", vi: "bến xe", msg: "Bến xe ở gần cổng ra thị trấn, các khu khác sẽ mở sau."}
  };
  /* vật nào đi với động từ nào đúng nghĩa */
  const OK = {mado: ["akeru", "miru"], denki: ["tsukeru", "miru"], tegami: ["yomu", "miru"], hon: ["yomu", "miru"], ocha: ["nomu", "kau", "miru"], mizu: ["nomu", "kau", "miru"], pan: ["taberu", "kau", "miru"], gohan: ["taberu", "kau", "miru"]};
  const REASON = {
    akeru: "「あける」 (mở) đi với cửa, cửa sổ.", tsukeru: "「つける」 (bật) đi với đèn, điện.", yomu: "「よむ」 (đọc) đi với sách, thư.",
    nomu: "「のむ」 (uống) đi với đồ uống như おちゃ, みず.", taberu: "「たべる」 (ăn) đi với đồ ăn như パン, ごはん.", kau: "「かう」 (mua) đi với đồ có thể mua ở cửa hàng.", miru: "", iku: "「いく」 đi với nơi chốn và trợ từ 「へ」."
  };
  const norm = t => String(t || "").replace(/[\s　。．.、,!！?？]/g, "").replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const kata = t => String(t).replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const toKana = t => { t = String(t || "").trim().toLowerCase(); if (!/^[a-z' \-]+$/.test(t) || !JP.GC || !JP.GC.romaToKana) return t; return JP.GC.romaToKana(t.replace(/\bwa\b/g, "は").replace(/\bwo\b|\bo\b/g, "を").replace(/\be\b/g, "へ").replace(/\bni\b/g, "に").replace(/\s+/g, ""), false); };
  /* Hiểu câu: <vật> を <động từ> / <nơi> へ いきます */
  function parse(text) {
    const s = norm(toKana(text)); if (!s) return null;
    let hit = null;
    for (let i = 1; i < s.length - 1 && !hit; i++) {
      if (!"をへに".includes(s[i])) continue;
      const np = s.slice(0, i), vp = s.slice(i + 1);
      const noun = Object.keys(NOUNS).find(k => norm(NOUNS[k].ja) === np), place = Object.keys(PLACES).find(k => norm(PLACES[k].ja) === np);
      const verb = Object.keys(VERBS).find(k => norm(VERBS[k].masu) === vp || norm(VERBS[k].dict) === vp);
      if ((noun || place) && verb) hit = {noun, place, verb, part: s[i], nounText: np, verbText: vp};
    }
    if (hit) return hit;
    const m = /^(.+?)(を|へ)(.+)$/.exec(s); if (!m) return {error: "shape"};
    const [, np, part, vp] = m;
    const noun = Object.keys(NOUNS).find(k => norm(NOUNS[k].ja) === np), place = Object.keys(PLACES).find(k => norm(PLACES[k].ja) === np);
    const verb = Object.keys(VERBS).find(k => norm(VERBS[k].masu) === vp || norm(VERBS[k].dict) === vp);
    return {noun, place, verb, part, nounText: np, verbText: vp};
  }
  /* ctx: {scene, bag, letter}. Trả về {kind, msg, say, say_vi, effect, rec:[[id, ok, m]]} */
  function cast(text, ctx) {
    const p = parse(text);
    if (!p) return {kind: "empty", msg: "Hãy dựng một câu, ví dụ 「まどを あけます」."};
    if (p.error) return {kind: "shape", msg: "Câu cần dạng 「vật + を + động từ」 hoặc 「nơi + へ + いきます」."};
    if (!p.verb) return {kind: "unknown", msg: `Mình chưa hiểu động từ 「${p.verbText}」. Hãy thử: ${Object.values(VERBS).map(v => v.masu).join(", ")}.`};
    const V = VERBS[p.verb], tgt = p.noun ? NOUNS[p.noun] : p.place ? PLACES[p.place] : null;
    if (!tgt) return {kind: "unknown", msg: `Mình chưa biết 「${p.nounText}」 trong thế giới này.`};
    const miss = (ok, why) => ({kind: ok ? "ok" : "odd", msg: ok ? "" : why, rec: [[V.id, ok, {ask: `${tgt.ja}${p.part}${V.masu}`, show: `${tgt.ja}${p.part}${V.masu}`, picked: `${tgt.ja}${p.part}${V.masu}`, correct: "", why, kind: "mc"}]]});
    /* nơi chốn */
    if (p.place) {
      if (V !== VERBS.iku) return miss(false, "Nơi chốn đi với 「いきます」 (đi đến). " + (V === VERBS.miru ? "" : ""));
      if (p.part !== "へ" && p.part !== "に") return miss(false, "Đi đến một nơi dùng trợ từ 「へ」 hoặc 「に」, không dùng 「を」.");
      const pl = PLACES[p.place];
      if (pl.scene) return {kind: "ok", say: `${pl.ja}へ いきました。`, vi: `Mochi đã đi đến ${pl.vi}.`, effect: {go: pl.scene}, rec: [[VERBS.iku.id, true], pl.id ? [pl.id, true] : null].filter(Boolean)};
      return {kind: "ok", say: `${pl.ja}へ いきます。`, vi: pl.msg, effect: {msg: pl.msg}, rec: [[VERBS.iku.id, true], pl.id ? [pl.id, true] : null].filter(Boolean)};
    }
    if (V === VERBS.iku) return miss(false, "「いく」 đi với nơi chốn: 「みせへ いきます」, 「コンビニへ いきます」.");
    if (p.part !== "を") return miss(false, p.part === "へ" ? "「へ」 chỉ hướng đi đến nơi chốn. Với vật dùng 「を」." : "Với vật làm đối tượng của hành động dùng 「を」.");
    if (!(OK[p.noun] || []).includes(p.verb)) return miss(false, `${tgt.ja} ${tgt.vi}: ${REASON[p.verb] || "Nghĩa không hợp."}`);
    const rec = [[V.id, true], [tgt.id, true]], at = ctx.scene, sayDone = `${tgt.ja}を ${V.past}。`, vi = `Mochi đã ${V.vi} ${tgt.vi}.`;
    switch (p.verb) {
      case "akeru": return at === "home" ? {kind: "ok", say: sayDone, vi: "Mochi đã mở cửa sổ. Cánh hoa anh đào bay vào.", effect: {flag: "window"}, rec} : {kind: "need", msg: "Cửa sổ này nằm trong tiệm của Mochi. Hãy 「みせへ いきます」 trước."};
      case "tsukeru": return at === "home" ? {kind: "ok", say: sayDone, vi: "Mochi đã bật đèn. Căn phòng sáng lên.", effect: {flag: "lamp"}, rec} : {kind: "need", msg: "Cái đèn này nằm trong tiệm của Mochi. Hãy 「みせへ いきます」 trước."};
      case "yomu":
        if (p.noun === "tegami") return ctx.letter ? {kind: "ok", say: sayDone, vi: "Trong thư viết: 「さくらの はなが さいたら、また あいましょう。」 (Khi hoa anh đào nở, hãy gặp lại nhé.)", effect: {}, rec} : {kind: "need", msg: "Mochi chưa có lá thư. Hãy nhặt thư trên bàn viết trong tiệm."};
        return {kind: "ok", say: sayDone, vi, effect: {}, rec};
      case "miru": return {kind: "ok", say: `${tgt.ja}を ${V.past}。`, vi: `Mochi đã nhìn ${tgt.vi}.`, effect: {}, rec};
      case "kau": return at === "konbini" ? {kind: "ok", say: sayDone, vi: `Mochi đã mua ${tgt.vi}. (Có trong túi.)`, effect: {buy: p.noun}, rec} : {kind: "need", msg: "Chỉ mua được ở Konbini. Hãy 「コンビニへ いきます」."};
      case "nomu": case "taberu": return (ctx.bag[p.noun] || 0) > 0 ? {kind: "ok", say: sayDone, vi, effect: {use: p.noun, em: tgt.em}, rec} : {kind: "need", msg: `Mochi chưa có ${tgt.vi}. Hãy 「${tgt.ja}を かいます」 ở Konbini trước.`};
    }
    return {kind: "unknown", msg: "Chưa hỗ trợ."};
  }
  const KIND_HELP = {akeru: "mở", tsukeru: "bật"};
  return {VERBS, NOUNS, PLACES, parse, cast, KIND_HELP, count: Object.keys(VERBS).length};
})();
