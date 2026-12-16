/* Nhugnihon World – Phép ngôn ngữ (Language Magic), bản 6.3.
   Người chơi nói một câu tiếng Nhật đơn giản (gõ kana, romaji hoặc kanji, hoặc chạm các chip) để Mochi làm theo.
   Chạy hoàn toàn trên máy theo luật, không AI, không cần mạng.

   Mỗi câu được phân loại, KHÔNG gộp chung "sai":
     ok          câu đúng và Mochi đã làm được (done = true), hoặc đúng nhưng việc đã ở trạng thái đó (done = false)
     need        câu đúng nhưng thiếu điều kiện (chưa có vật, sai chỗ, chưa mua...): không tính là lỗi học
     odd         câu đúng ngữ pháp nhưng không hợp nghĩa (ví dụ みずを たべます): tính là lỗi về nghĩa
     grammar     sai ngữ pháp chắc chắn (sai trợ từ, thiếu trợ từ, nơi chốn đi với を...): tính là lỗi
     unsupported có thể là tiếng Nhật đúng nhưng nằm ngoài phạm vi phép (từ lạ, thể phủ định, quá khứ...): KHÔNG tính là lỗi
     empty       chưa nhập gì
   Bằng chứng học chỉ ghi cho ok / odd / grammar, và qua lớp chống lặp ở M.evidence (không tạo hệ thống chấm điểm thứ hai).
   Tiếng Nhật do Claude soạn, CHƯA được người bản ngữ xác nhận. */
JP.magic = (() => {
  const VERBS = {
    akeru: {id: "n5-akeru", dict: "あける", stem: "あけ", vi: "mở"},
    tsukeru: {id: "n5x-183", dict: "つける", stem: "つけ", vi: "bật"},
    miru: {id: "n5-miru", dict: "みる", stem: "み", vi: "nhìn"},
    yomu: {id: "n5-yomu", dict: "よむ", stem: "よみ", vi: "đọc"},
    kau: {id: "n5-kau", dict: "かう", stem: "かい", vi: "mua"},
    nomu: {id: "n5-nomu", dict: "のむ", stem: "のみ", vi: "uống"},
    taberu: {id: "n5-taberu", dict: "たべる", stem: "たべ", vi: "ăn"},
    iku: {id: "n5-iku", dict: "いく", stem: "いき", vi: "đi"}
  };
  const PAST = {akeru: "あけました", tsukeru: "つけました", miru: "みました", yomu: "よみました", kau: "かいました", nomu: "のみました", taberu: "たべました", iku: "いきました"};
  Object.keys(VERBS).forEach(k => { const v = VERBS[k]; v.masu = v.stem + "ます"; v.past = PAST[k]; });
  /* các thể động từ hiểu được nhưng phép chưa hỗ trợ (đúng tiếng Nhật, không phải lỗi) */
  const OTHER_FORMS = [["ませんでした", "thể phủ định quá khứ"], ["ましょう", "thể rủ rê (〜ましょう)"], ["ません", "thể phủ định (〜ません)"], ["ました", "thể quá khứ (〜ました)"], ["たいです", "thể muốn (〜たいです)"], ["たい", "thể muốn (〜たい)"]];

  const NOUNS = {
    mado: {id: "w-mado", ja: "まど", alt: [], vi: "cửa sổ", em: "🪟"},
    denki: {id: "n5x-196", ja: "でんき", alt: [], vi: "điện, đèn điện", em: "💡"},
    tegami: {id: "n5-tegami", ja: "てがみ", alt: [], vi: "lá thư", em: "✉"},
    hon: {id: "w-hon", ja: "ほん", alt: [], vi: "sách", em: "📚"},
    ocha: {id: "w-ocha", ja: "おちゃ", alt: ["ちゃ"], vi: "trà", em: "🍵"},
    mizu: {id: "w-mizu", ja: "みず", alt: ["おみず"], vi: "nước", em: "💧"},
    pan: {id: "w-pan", ja: "パン", alt: [], vi: "bánh mì", em: "🍞"},
    gohan: {id: "w-gohan", ja: "ごはん", alt: [], vi: "cơm", em: "🍙"}
  };
  const PLACES = {
    mise: {id: "n5-mise", ja: "みせ", alt: [], vi: "tiệm (nhà Mochi)", scene: "home"},
    konbini: {id: null, ja: "コンビニ", alt: [], vi: "cửa hàng tiện lợi", scene: "konbini"},
    uchi: {id: "n5-uchi", ja: "うち", alt: ["いえ"], vi: "nhà (bà Hanae)", msg: "Nhà bà Hanae đang đóng cửa. Hãy làm xong các bước trong nhật ký."},
    eki: {id: "w-eki", ja: "えき", alt: [], vi: "nhà ga", msg: "Nhà ga (えき) nằm ngoài thị trấn, qua cổng phía đông. Khu đó sẽ mở ở phiên bản sau."}
  };
  const SCENE_VI = {home: "trong tiệm của Mochi", konbini: "ở Konbini", street: "ngoài phố"};
  /* vật có mặt ở cảnh nào (để kiểm tra vật thật sự hiện diện) */
  const PRES = {mado: ["home"], denki: ["home"], hon: ["home"], tegami: ["home"], ocha: ["home", "konbini"], mizu: ["konbini"], pan: ["konbini"], gohan: ["konbini"]};
  const PLACE_PRES = {mise: ["home", "street"], konbini: ["street", "konbini"], uchi: ["street"], eki: ["street"]};
  const SELL = {konbini: ["ocha", "mizu", "pan", "gohan"]};
  /* vật nào đi với động từ nào hợp nghĩa; ghi chú lý do khi không hợp */
  const OK = {mado: ["akeru", "miru"], denki: ["tsukeru", "miru"], tegami: ["yomu", "miru"], hon: ["yomu", "miru", "kau"], ocha: ["nomu", "kau", "miru"], mizu: ["nomu", "kau", "miru"], pan: ["taberu", "kau", "miru"], gohan: ["taberu", "kau", "miru"]};
  const REASON = {
    akeru: "「あける」 (mở) đi với cửa, cửa sổ.", tsukeru: "「つける」 (bật) đi với đèn, điện.", yomu: "「よむ」 (đọc) đi với sách, thư.",
    nomu: "「のむ」 (uống) đi với đồ uống như おちゃ, みず.", taberu: "「たべる」 (ăn) đi với đồ ăn như パン, ごはん.", kau: "「かう」 (mua) đi với đồ có thể mua ở cửa hàng.", miru: "", iku: "「いく」 đi với nơi chốn và trợ từ 「へ」."
  };
  /* Kanji → kana cho các từ có trong kho dữ liệu (từng chữ; chỉ dùng cho từ vựng của phép) */
  const KANJI = [["手紙", "てがみ"], ["電気", "でんき"], ["窓", "まど"], ["本", "ほん"], ["水", "みず"], ["店", "みせ"], ["家", "うち"], ["駅", "えき"], ["茶", "ちゃ"], ["飯", "はん"], ["御", "ご"], ["開", "あ"], ["見", "み"], ["読", "よ"], ["買", "か"], ["飲", "の"], ["食", "た"], ["行", "い"], ["付", "つ"], ["点", "つ"]];
  const deKanji = t => KANJI.reduce((s, [k, v]) => s.split(k).join(v), String(t || ""));
  const norm = t => String(t || "").replace(/[\s　。．.、,!！?？]/g, "").replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const toKana = t => { t = String(t || "").trim().toLowerCase(); if (!/^[a-z' \-]+$/.test(t) || !JP.GC || !JP.GC.romaToKana) return t; return JP.GC.romaToKana(t.replace(/\bwa\b/g, "は").replace(/\bwo\b|\bo\b/g, "を").replace(/\be\b/g, "へ").replace(/\bni\b/g, "に").replace(/\bde\b/g, "で").replace(/\s+/g, ""), false); };
  const prep = text => norm(deKanji(toKana(text)));
  const forms = o => [o.ja].concat(o.alt || []).map(norm);
  const findNoun = s => Object.keys(NOUNS).find(k => forms(NOUNS[k]).includes(s));
  const findPlace = s => Object.keys(PLACES).find(k => forms(PLACES[k]).includes(s));
  function findVerb(vp) {
    for (const k of Object.keys(VERBS)) { const v = VERBS[k]; if (vp === norm(v.masu) || vp === norm(v.dict)) return {verb: k, form: "ok"}; }
    for (const k of Object.keys(VERBS)) { const v = VERBS[k]; for (const [suf, nm] of OTHER_FORMS) if (vp === norm(v.stem + suf)) return {verb: k, form: "other", formName: nm}; }
    return null;
  }
  const PARTS = "をへにはがもで";
  /* Hiểu câu: [nơi で] <vật> を <động từ> | <nơi> へ いきます. Trả về {noun, place, verb, form, part, np, vp, at} hoặc {error} */
  function parse(text) {
    let s = prep(text); if (!s) return null;
    let at = null;
    const mq = /^(.+?)で(.+)$/.exec(s);
    if (mq && findPlace(mq[1])) { at = findPlace(mq[1]); s = mq[2]; }
    for (let i = 1; i < s.length; i++) {
      if (!PARTS.includes(s[i])) continue;
      const np = s.slice(0, i), vp = s.slice(i + 1), noun = findNoun(np), place = findPlace(np), vb = findVerb(vp);
      if ((noun || place) && vb) return {noun, place, verb: vb.verb, form: vb.form, formName: vb.formName, part: s[i], np, vp, at};
    }
    /* thiếu trợ từ: <vật><động từ> */
    for (let i = 1; i < s.length; i++) {
      const np = s.slice(0, i), vp = s.slice(i), noun = findNoun(np), place = findPlace(np), vb = findVerb(vp);
      if ((noun || place) && vb) return {error: "noparticle", noun, place, verb: vb.verb, np, vp};
    }
    /* chỉ có động từ, hoặc chỉ có vật */
    const vOnly = findVerb(s); if (vOnly) return {error: "noobject", verb: vOnly.verb};
    const nOnly = findNoun(s), pOnly = findPlace(s); if (nOnly || pOnly) return {error: "noverb", noun: nOnly, place: pOnly};
    const m = /^(.+?)([をへにはがも])(.+)$/.exec(s);
    if (m) return {error: "unknown", np: m[1], part: m[2], vp: m[3], knownNoun: !!(findNoun(m[1]) || findPlace(m[1])), knownVerb: !!findVerb(m[3])};
    return {error: "shape"};
  }
  const sentenceOf = (tgt, part, V) => `${tgt.ja}${part} ${V.masu}`;
  const demo = (verb, key) => { const V = VERBS[verb], t = NOUNS[key] || PLACES[key]; return `「${t.ja}${PLACES[key] ? "へ" : "を"} ${V.masu}」`; };
  /* ctx: {scene, bag, letter, flags:{window,lamp}} */
  function cast(text, ctx) {
    ctx = Object.assign({scene: "street", bag: {}, letter: false, flags: {}}, ctx || {}); ctx.bag = ctx.bag || {}; ctx.flags = ctx.flags || {};
    const p = parse(text);
    if (!p) return {kind: "empty", valid: null, done: false, msg: "Hãy dựng một câu, ví dụ 「まどを あけます」."};
    const sp = {kind: "unsupported", valid: null, done: false};
    if (p.error) {
      if (p.error === "noparticle") { const T = p.noun ? NOUNS[p.noun] : PLACES[p.place], V = VERBS[p.verb], part = p.place && p.verb === "iku" ? "へ" : "を"; return {kind: "grammar", valid: false, done: false, msg: `Thiếu trợ từ giữa vật và động từ. Hãy nói 「${T.ja}${part} ${V.masu}」.`, verb: p.verb, tgt: p.noun || p.place, fix: `${T.ja}${part} ${V.masu}`, why: `Thiếu trợ từ 「${part}」.`}; }
      if (p.error === "noobject") return Object.assign(sp, {msg: `Mochi cần biết làm với cái gì. Hãy nói đủ câu, ví dụ 「${NOUNS.mado.ja}を ${VERBS[p.verb].masu}」 hoặc 「みせへ いきます」.`});
      if (p.error === "noverb") return Object.assign(sp, {msg: "Mochi cần một động từ nữa. Ví dụ: 「" + ((p.noun ? NOUNS[p.noun] : PLACES[p.place]).ja) + (p.place ? "へ いきます」" : "を みます」") + "."});
      if (p.error === "unknown") return Object.assign(sp, {msg: p.knownNoun ? `Mochi chưa biết động từ 「${p.vp}」 trong phép này, hoặc câu có chỗ lạ. Đây không bị tính là lỗi. Hãy thử: ${Object.values(VERBS).map(v => v.masu).join(", ")}.` : `Mochi chưa biết 「${p.np}」 trong thế giới này (hoặc câu nằm ngoài phạm vi của phép). Đây không bị tính là lỗi. Từ có sẵn: ${Object.values(NOUNS).concat(Object.values(PLACES)).map(n => n.ja).join(", ")}.`});
      return Object.assign(sp, {msg: "Mochi chưa hiểu cấu trúc này. Phép hiểu 「vật を động từ」 và 「nơi へ いきます」. Câu của bạn có thể vẫn đúng tiếng Nhật, chỉ là ngoài phạm vi phép."});
    }
    const V = VERBS[p.verb], T = p.noun ? NOUNS[p.noun] : PLACES[p.place], isPlace = !!p.place, key = p.noun || p.place;
    const base = {verb: p.verb, tgt: key, part: p.part};
    const bad = (kind, why, fix) => Object.assign(base, {kind, valid: false, done: false, msg: why, why, fix: fix || ""});
    if (p.form === "other") return Object.assign(sp, base, {msg: `「${T.ja}${p.part} ${p.vp}」 là ${p.formName}: đúng tiếng Nhật, nhưng phép này chỉ hiểu thể 〜ます và thể từ điển. Đây không bị tính là lỗi.`});
    if (["は", "が", "も"].includes(p.part)) return Object.assign(sp, base, {msg: `Trợ từ 「${p.part}」 đúng trong tiếng Nhật nhưng phép này chỉ hiểu 「を」 và 「へ」. Hãy thử 「${T.ja}${isPlace && p.verb === "iku" ? "へ" : "を"} ${V.masu}」. Đây không bị tính là lỗi.`});
    if (p.part === "で") return Object.assign(bad("grammar", `「で」 chỉ nơi xảy ra hành động, đặt ở đầu câu: 「コンビニで パンを かいます」. Trước 「で」 cần một nơi.`, `${T.ja}を ${V.masu}`));
    /* ---- nơi chốn ---- */
    if (isPlace) {
      const here = (PLACE_PRES[p.place] || []).includes(ctx.scene);
      if (p.verb === "iku") {
        if (p.part !== "へ" && p.part !== "に") return bad("grammar", p.part === "を" ? "Đi đến một nơi dùng trợ từ 「へ」 hoặc 「に」, không dùng 「を」." : "Đi đến một nơi dùng 「へ」 hoặc 「に」.", `${T.ja}へ ${V.masu}`);
        if (T.scene && ctx.scene === T.scene) return Object.assign(base, {kind: "ok", valid: true, done: false, say: `${T.ja}へ いきます。`, vi: `Mochi đang ở ${T.vi} rồi.`, effect: {}, anim: {t: "look", target: key}, rec: recFor(p.verb, T)});
        if (T.scene) return Object.assign(base, {kind: "ok", valid: true, done: true, say: `${T.ja}へ いきました。`, vi: `Mochi đã đi đến ${T.vi}.`, effect: {go: T.scene}, anim: {t: "go", scene: T.scene}, rec: recFor(p.verb, T)});
        return Object.assign(base, {kind: "ok", valid: true, done: false, say: `${T.ja}へ いきます。`, vi: T.msg, effect: {msg: T.msg}, anim: {t: "point", target: key}, rec: recFor(p.verb, T)});
      }
      if (p.verb === "miru") {
        if (p.part !== "を") return bad("grammar", "「みる」 (nhìn) đi với 「を」: 「" + T.ja + "を みます」.", `${T.ja}を みます`);
        if (!here) return Object.assign(base, {kind: "need", valid: true, done: false, msg: `Câu đúng! Nhưng ${T.vi} không ở ${SCENE_VI[ctx.scene] || "đây"}. Hãy đến ${(PLACE_PRES[p.place] || []).map(s => SCENE_VI[s]).join(" hoặc ")} rồi nói lại.`});
        return Object.assign(base, {kind: "ok", valid: true, done: true, say: `${T.ja}を みました。`, vi: `Mochi nhìn ${T.vi}. 「${T.ja}」 nghĩa là ${T.vi}.`, effect: {look: key}, anim: {t: "look", target: key}, rec: recFor(p.verb, T)});
      }
      return bad("odd", `Nơi chốn 「${T.ja}」 đi với 「いきます」 (đi đến) hoặc 「みます」 (nhìn). 「${V.masu}」 không hợp với một nơi.`, `${T.ja}へ いきます`);
    }
    /* ---- vật ---- */
    if (p.verb === "iku") return bad("odd", "「いく」 đi với nơi chốn: 「みせへ いきます」, 「コンビニへ いきます」.", "みせへ いきます");
    if (p.part !== "を") return bad("grammar", p.part === "へ" ? "「へ」 chỉ hướng đến nơi chốn. Với vật dùng 「を」." : p.part === "に" ? "Vật là đối tượng của hành động nên dùng 「を」, không dùng 「に」." : "Với vật làm đối tượng của hành động dùng 「を」.", `${T.ja}を ${V.masu}`);
    if (!(OK[p.noun] || []).includes(p.verb)) return bad("odd", `「${T.ja}」 (${T.vi}) không hợp với 「${V.dict}」 (${V.vi}). ${REASON[p.verb] || ""}`.trim(), `${T.ja}を ${(OK[p.noun] || ["miru"]).map(k => VERBS[k].masu)[0]}`);
    if (p.at && p.at !== ctx.scene && PLACES[p.at].scene !== ctx.scene) return Object.assign(base, {kind: "need", valid: true, done: false, msg: `Câu đúng! Nhưng ${PLACES[p.at].vi} không ở đây. Hãy 「${PLACES[p.at].ja}へ いきます」 trước.`});
    const rec = recFor(p.verb, T), at = ctx.scene, inBag = (ctx.bag[p.noun] || 0) > 0, present = (PRES[p.noun] || []).includes(at);
    const ok = (say, vi, effect, anim, extra) => Object.assign(base, {kind: "ok", valid: true, done: true, say, vi, effect: effect || {}, anim: anim || null, rec}, extra || {});
    const needMsg = msg => Object.assign(base, {kind: "need", valid: true, done: false, msg});
    const where = (PRES[p.noun] || []).map(s => SCENE_VI[s]).join(" hoặc ");
    const done = `${T.ja}を ${V.past}。`;
    switch (p.verb) {
      case "akeru":
        if (at !== "home") return needMsg(`Câu đúng! Nhưng ${T.vi} nằm ${where}. Hãy 「みせへ いきます」 trước.`);
        if (ctx.flags.window) return Object.assign(ok(`${T.ja}は もう あいて います。`, "Cửa sổ đã mở rồi.", {}, {t: "open"}), {done: false});
        return ok(done, "Mochi đã mở cửa sổ. Cánh hoa anh đào bay vào.", {flag: "window"}, {t: "open"});
      case "tsukeru":
        if (at !== "home") return needMsg(`Câu đúng! Nhưng ${T.vi} nằm ${where}. Hãy 「みせへ いきます」 trước.`);
        if (ctx.flags.lamp) return Object.assign(ok("でんきは もう ついて います。", "Đèn đã bật rồi.", {}, {t: "lamp"}), {done: false});
        return ok(done, "Mochi đã bật đèn. Căn phòng sáng lên.", {flag: "lamp"}, {t: "lamp"});
      case "yomu":
        if (p.noun === "tegami") {
          if (!ctx.letter) return needMsg(at === "home" ? "Câu đúng! Nhưng Mochi chưa cầm lá thư. Hãy đến bàn viết và chạm (nút E) để nhặt thư." : "Câu đúng! Nhưng Mochi chưa có lá thư. Hãy 「みせへ いきます」 và nhặt thư trên bàn viết.");
          return ok(done, "Trong thư viết: 「さくらの はなが さいたら、また あいましょう。」 (Khi hoa anh đào nở, hãy gặp lại nhé.)", {}, {t: "readLetter"});
        }
        if (!present) return needMsg(`Câu đúng! Nhưng ${T.vi} nằm ${where}. Hãy 「みせへ いきます」 trước.`);
        return ok(done, "Mochi lấy sách trên kệ và đọc một lúc, rồi cất lại.", {}, {t: "readBook"});
      case "miru":
        if (p.noun === "tegami" ? !(ctx.letter || (present && at === "home")) : !(present || inBag)) return needMsg(`Câu đúng! Nhưng ${T.vi} không có ở ${SCENE_VI[at] || "đây"}. Nó nằm ${where}.`);
        return ok(`${T.ja}を みました。`, `Mochi nhìn ${T.vi}.`, {look: key}, {t: "look", target: key});
      case "kau":
        if (!(SELL[at] || []).includes(p.noun)) return needMsg(at === "konbini" ? `Câu đúng! Nhưng Konbini này không bán ${T.vi} (${T.ja}).` : `Câu đúng! Nhưng chỉ mua được ở Konbini. Hãy 「コンビニへ いきます」.`);
        return ok(done, `Mochi đã mua ${T.vi}. (Có trong túi.)`, {buy: p.noun}, {t: "buy", item: p.noun});
      case "nomu": case "taberu":
        if (!inBag) return needMsg(`Câu đúng! Nhưng Mochi chưa có ${T.vi}. Hãy 「コンビニへ いきます」 rồi 「${T.ja}を かいます」 trước.`);
        return ok(done, `Mochi đã ${V.vi} ${T.vi}. Ngon quá!`, {use: p.noun}, {t: p.verb === "nomu" ? "drink" : "eat", item: p.noun});
    }
    return Object.assign(sp, {msg: "Chưa hỗ trợ."});
  }
  const recFor = (verb, T) => [[VERBS[verb].id, true], T.id ? [T.id, true] : null].filter(Boolean);

  /* ---------- Lớp ghi bằng chứng (dùng JP.S.answer có sẵn, không tạo hệ thống chấm điểm riêng) ----------
     Mức độ:  assist  ghép từ chip/gợi ý có sẵn (hint = true, không giãn lịch ôn, không tính là "tự nhớ")
              build   tự gõ cả câu nhưng bảng chip vẫn hiện (vẫn là có hỗ trợ)
              recall  tự gõ khi đã bật chế độ Tự nhớ (chip, ví dụ bị ẩn): mode "recall", hint = false
              apply   như recall và đúng nhiệm vụ được giao (vận dụng)
     Chống lặp: mỗi mục tối đa CAP_OK lần đúng và CAP_BAD lần sai được tính mỗi ngày; phần dư chỉ ghi nhật ký (act "magic"),
     không vào answer nên không làm lệch SRS, Cây Ngôn, mức thành thạo. need / unsupported không bao giờ ghi bằng chứng học. */
  const CAP_OK = 2, CAP_BAD = 3, tries = {};
  function evidence(r, o) {
    const S = JP.S; if (!S || !r) return {logged: 0, capped: 0};
    o = Object.assign({via: "typed", recall: false}, o || {});
    const kinds = {ok: true, odd: false, grammar: false};
    if (!(r.kind in kinds)) return {logged: 0, capped: 0, skipped: r.kind};
    if (r.kind === "ok" && !r.valid) return {logged: 0, capped: 0};
    const ok = r.kind === "ok", level = o.recall && o.via === "typed" ? (o.apply ? "apply" : "recall") : o.via === "typed" ? "build" : "assist", unaided = level === "recall" || level === "apply";
    const tk = `${r.verb}|${r.tgt}`; tries[tk] = (tries[tk] || 0) + 1;
    const tr = tries[tk]; if (ok) tries[tk] = 0;
    const day = JP.u.dayKey(), st = Object.assign({day, n: {}}, S.settings.worldEv || {}); if (st.day !== day) { st.day = day; st.n = {}; }
    const ids = ok ? (r.rec || []).map(x => x[0]) : [VERBS[r.verb] && VERBS[r.verb].id].filter(Boolean);
    let logged = 0, capped = 0;
    ids.forEach(id => {
      const k = id + (ok ? "+" : "-"), n = st.n[k] || 0;
      if (n >= (ok ? CAP_OK : CAP_BAD)) { capped++; S.log({act: "magic", item: id, ok, capped: true, lv: level}); return; }
      st.n[k] = n + 1; logged++;
      const m = ok ? null : {ask: r.say || r.text || "", show: r.text || "", picked: r.text || "", correct: r.fix || "", why: r.why || r.msg || "", kind: "mc"};
      S.answer(id, ok, "use", "game:world", Object.assign({game: "world", mode: unaided ? "recall" : "recog", hint: !unaided, lv: level, via: o.via, tries: tr}, m ? {m} : null));
    });
    S.setSetting("worldEv", st);
    return {logged, capped, level};
  }
  const TASKS = [["Mở cửa sổ", "mado", "akeru"], ["Bật đèn", "denki", "tsukeru"], ["Đọc thư", "tegami", "yomu"], ["Cầm sách đọc", "hon", "yomu"], ["Mua trà", "ocha", "kau"], ["Mua bánh mì", "pan", "kau"], ["Uống nước", "mizu", "nomu"], ["Ăn cơm", "gohan", "taberu"]];
  const resetTries = () => { Object.keys(tries).forEach(k => delete tries[k]); };
  return {VERBS, NOUNS, PLACES, parse, cast, evidence, TASKS, resetTries, SCENE_VI, PRES, SELL, prep, count: Object.keys(VERBS).length, CAP_OK, CAP_BAD};
})();
