/* Sinh câu hỏi từ dữ liệu (mọi câu đều có đáp án và giải thích) + trình chạy bài tập. */
JP.gen = (() => {
  const u = JP.u, C = JP.C;
  const canListen = () => JP.speech.status().ok;
  const sameScript = k => C.kanaList.filter(x => x.script === k.script && x.ch !== k.ch);
  function confGroup(ch) { return C.confusables.find(g => g.chars.includes(ch)); }
  /* Chọn n mục khác nhau theo khóa, ưu tiên danh sách "gần" trước */
  function distinct(near, far, n, key, exclude) {
    const seen = new Set([key(exclude)]), out = [];
    for (const x of u.shuffle(near).concat(u.shuffle(far))) { const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); if (out.length >= n) break; } }
    return out;
  }
  /* Hai từ dùng chung một nghĩa thì không được làm đáp án nhiễu của nhau */
  const senses = w => String(w.vi).toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;\/]/).map(x => x.trim()).filter(Boolean);
  const sameMeaning = (a, b) => senses(a).some(x => senses(b).includes(x));
  function kanaDistractors(k, n = 3) {
    const g = confGroup(k.ch);
    const near = (g ? g.chars.filter(c => c !== k.ch).map(c => C.kana[c]).filter(Boolean) : [])
      .concat(sameScript(k).filter(x => x.row === k.row || x.group === k.group));
    return distinct(near, sameScript(k), n, x => x.ro, k);
  }
  const kanaOf = (ro, script) => C.kanaList.find(x => x.ro === ro && x.script === script);
  const romajiShown = () => { const m = JP.S.settings.romaji; return m === "always" || (m === "auto" && !JP.S.isDone("L1-15")); };

  /* ----- Kana ----- */
  function k2r(k) {
    const ds = kanaDistractors(k);
    return {kind: "mc", skill: "recog", itemId: k.id, ask: "Chữ này đọc là gì?", big: k.ch, say: k.ch, sayAfter: true,
      opts: u.shuffle([k, ...ds]).map(x => ({val: x.ro, label: x.ro})), answer: k.ro,
      explain: v => v === k.ro ? `${k.ch} đọc là ${k.ro}.` : `${k.ch} đọc là ${k.ro}. Bạn chọn ${v}: đó là cách đọc của ${(kanaOf(v, k.script) || {}).ch || "chữ khác"}.` + tipFor(k.ch)};
  }
  function r2k(k) {
    const ds = kanaDistractors(k);
    return {kind: "mc", skill: "read", itemId: k.id, ask: "Chọn chữ " + (k.script === "hira" ? "Hiragana" : "Katakana") + " đọc là:", bigLatin: k.ro, say: k.ch, sayAfter: true,
      opts: u.shuffle([k, ...ds]).map(x => ({val: x.ch, label: x.ch, jp: true})), answer: k.ch,
      explain: v => v === k.ch ? `Đúng, ${k.ro} là ${k.ch}.` : `${k.ro} là ${k.ch}. Chữ bạn chọn, ${v}, đọc là ${(C.kana[v] || {}).ro}.` + tipFor(k.ch)};
  }
  function listen(k) {
    if (!canListen()) return r2k(k);
    const q = r2k(k); q.skill = "listen"; q.ask = "Nghe và chọn chữ đúng"; delete q.bigLatin; q.listenOnly = true; q.sayAfter = false;
    return q;
  }
  function confuse(k) {
    const g = confGroup(k.ch); if (!g) return k2r(k);
    const opts = g.chars.map(c => C.kana[c]).filter(Boolean);
    const more = distinct(sameScript(k), [], Math.max(0, 4 - opts.length), x => x.ch, k).filter(x => !g.chars.includes(x.ch));
    return {kind: "mc", skill: "recog", itemId: k.id, ask: "Chữ nào đọc là " + k.ro + "? (chú ý các chữ giống nhau)", bigLatin: k.ro, say: k.ch, sayAfter: true,
      opts: u.shuffle(opts.concat(more)).slice(0, 4).map(x => ({val: x.ch, label: x.ch, jp: true})), answer: k.ch,
      explain: v => (v === k.ch ? "Chính xác. " : `Đáp án là ${k.ch}. `) + g.tip};
  }
  function tipFor(ch) { const g = confGroup(ch); return g ? " Mẹo phân biệt: " + g.tip : ""; }

  /* ----- Từ vựng ----- */
  const wordsOfScript = w => C.vocabList.filter(x => x.id !== w.id && (x.script === w.script));
  function wordRead(w) {
    const ds = distinct(wordsOfScript(w), C.vocabList, 3, x => x.ro, w);
    return {kind: "mc", dim: "reading", skill: "read", itemId: w.id, ask: "Đọc từ này thế nào?", big: w.reading, say: w.reading, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.ro, label: x.ro})), answer: w.ro,
      explain: v => `${w.reading} đọc là ${w.ro}, nghĩa là "${w.vi}".`};
  }
  function wordMeaning(w) {
    const other = x => !sameMeaning(x, w);
    const ds = distinct(wordsOfScript(w).filter(other), C.vocabList.filter(other), 3, x => x.vi, w);
    return {kind: "mc", skill: "vocab", itemId: w.id, ask: "Từ này nghĩa là gì?", big: w.reading, sub: w.jp !== w.reading ? w.jp : "", say: w.reading, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.vi, label: x.vi})), answer: w.vi,
      explain: v => v === w.vi ? `${w.reading} = ${w.vi}.` : `${w.reading} nghĩa là "${w.vi}". "${v}" là nghĩa của ${(C.vocabList.find(x => x.vi === v) || {}).reading || "từ khác"}.`};
  }
  function wordFromVi(w) {
    const other = x => !sameMeaning(x, w) && x.reading !== w.reading; /* không đưa từ cùng nghĩa vào làm đáp án sai */
    const ds = distinct(wordsOfScript(w).filter(other), C.vocabList.filter(other), 3, x => x.reading, w);
    return {kind: "mc", skill: "vocab", itemId: w.id, ask: "Chọn từ tiếng Nhật có nghĩa:", bigVi: w.vi, say: w.reading, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.reading, label: x.reading, jp: true})), answer: w.reading,
      explain: v => `"${w.vi}" là ${w.reading}` + (v !== w.reading ? `. ${v} nghĩa là "${(C.vocabList.find(x => x.reading === v) || {}).vi}".` : ".")};
  }
  const morae = s => s.match(/.[ゃゅょャュョァィゥェォ]?/g) || [];
  function tileDistractors(w, n) {
    const sc = w.script === "kata" ? "kata" : "hira";
    const pool = C.kanaList.filter(k => k.script === sc && k.group !== "ext" && !w.reading.includes(k.ch)).map(k => k.ch);
    return u.sample(pool, n);
  }
  function wordBuild(w) {
    const parts = morae(w.reading);
    return {kind: "tiles", skill: "write", itemId: w.id, ask: "Ghép chữ thành từ có nghĩa:", bigVi: w.vi, hintRo: romajiShown() ? w.ro : "", say: w.reading,
      tiles: u.shuffle(parts.concat(tileDistractors(w, 2))), answer: parts.join(""), sep: "",
      explain: v => `Đáp án: ${w.reading} (${w.ro}) – ${w.vi}.`};
  }
  function dictation(w) {
    if (!canListen()) return wordBuild(w);
    const q = wordBuild(w); q.skill = "listen"; q.ask = "Nghe rồi ghép lại từ bạn nghe được"; q.bigVi = ""; q.hintRo = ""; q.listenOnly = true;
    return q;
  }
  function sentenceOrder(w) {
    const body = (w.ex.raw || w.ex.jp).replace(/。$/, ""); const parts = body.split(/\s+/);
    if (parts.length < 2) return wordMeaning(w);
    return {kind: "tiles", skill: "grammar", itemId: w.id, ask: "Sắp xếp thành câu đúng:", bigVi: w.ex.vi, say: w.ex.say || w.ex.jp, sayAfter: true,
      tiles: u.shuffle(parts), answer: parts.join(" "), sep: " ", jpTiles: true,
      explain: v => `Câu đúng: ${w.ex.jp} (${w.ex.vi}). Trong tiếng Nhật, động từ hoặc です đứng cuối câu.`};
  }
  /* Thay từ trong câu ví dụ bằng chỗ trống; giữ nguyên furigana của phần còn lại */
  function blankOut(raw, w) {
    const tok = "{" + w.jp + ":"; const i = raw.indexOf(tok);
    if (i >= 0) { const j = raw.indexOf("}", i); return raw.slice(0, i) + "＿＿＿" + raw.slice(j + 1); }
    const parts = raw.split(/(\{[^{}]*\})/); let done = false;
    const out = parts.map(p => { if (done || p.startsWith("{")) return p; for (const key of [w.jp, w.reading]) { if (key && p.includes(key)) { done = true; return p.replace(key, "＿＿＿"); } } return p; });
    return done ? out.join("") : null;
  }
  function fillBlank(w) {
    const raw = w.ex.raw || w.ex.jp; const s = blankOut(raw, w);
    if (!s) return wordMeaning(w);
    const other = x => !sameMeaning(x, w);
    const ds = distinct(wordsOfScript(w).filter(other), C.vocabList.filter(other), 3, x => x.jp, w);
    return {kind: "mc", skill: "vocab", itemId: w.id, ask: "Chọn từ điền vào chỗ trống:", sentence: s, bigVi: w.ex.vi, say: w.ex.say || raw, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.id, label: x.jp === x.reading ? x.reading : `{${x.jp}:${x.reading}}`, jp: true})), answer: w.id,
      explain: v => `Câu đầy đủ: ${w.ex.jp} – ${w.ex.vi}`};
  }
  /* Từ có Kanji: đọc và viết */
  const kanjiWords = w => C.vocabList.filter(x => x.id !== w.id && x.script === "kanji");
  function wordKanjiRead(w) {
    if (w.script !== "kanji") return wordMeaning(w);
    const pool = kanjiWords(w).filter(x => x.jp !== w.jp); const ds = distinct(pool.filter(x => Math.abs(x.reading.length - w.reading.length) <= 1), pool, 3, x => x.reading, w);
    return {kind: "mc", dim: "reading", skill: "kanji", itemId: w.id, ask: "Cách đọc đúng của từ này là gì?", big: w.jp, say: w.reading, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.reading, label: x.reading, jp: true})), answer: w.reading,
      explain: v => `${w.jp} đọc là ${w.reading}, nghĩa là "${w.vi}".` + (v !== w.reading ? ` ${v} là cách đọc của ${(C.vocabList.find(x => x.reading === v) || {}).jp || "từ khác"}.` : "")};
  }
  function wordKanjiWrite(w) {
    if (w.script !== "kanji") return wordFromVi(w);
    const pool = kanjiWords(w).filter(x => x.reading !== w.reading && !sameMeaning(x, w)); const ds = distinct(pool.filter(x => x.jp.length === w.jp.length), pool, 3, x => x.jp, w);
    return {kind: "mc", dim: "meaning", skill: "kanji", itemId: w.id, ask: "Từ này viết bằng Kanji thế nào?", big: w.reading, sub: w.vi, say: w.reading, sayAfter: true,
      opts: u.shuffle([w, ...ds]).map(x => ({val: x.jp, label: x.jp, jp: true})), answer: w.jp,
      explain: v => `${w.reading} (${w.vi}) viết là ${w.jp}.` + (v !== w.jp ? ` ${v} đọc là ${(C.vocabList.find(x => x.jp === v) || {}).reading || "?"}.` : "")};
  }

  /* ----- Kanji ----- */
  const kOthers = k => C.kanjiList.filter(x => x.ch !== k.ch);
  const exText = k => k.ex.slice(0, 2).map(e => `${e.w} (${e.r}) – ${e.vi}`).join("; ");
  /* Nghĩa tiếng Việt là chính; âm Hán Việt chỉ là mẹo nhớ, ghi tách riêng */
  const hvName = k => k.hv.charAt(0) + k.hv.slice(1).toLowerCase();
  const kanjiSays = k => `Chữ ${k.ch} nghĩa là “${k.vi}” (âm Hán Việt để dễ nhớ: ${hvName(k)}).`;
  function kanjiMeaning(k) {
    const ds = distinct(kOthers(k).filter(x => x.lesson === k.lesson), kOthers(k), 3, x => x.vi, k);
    return {kind: "mc", skill: "kanji", itemId: k.id, ask: "Chữ Kanji này nghĩa là gì?", big: k.ch,
      opts: u.shuffle([k, ...ds]).map(x => ({val: x.vi, label: x.vi})), answer: k.vi,
      explain: v => {
        const o = v !== k.vi && C.kanjiList.find(x => x.vi === v);
        return `${kanjiSays(k)} Gặp trong từ: ${exText(k)}.` + (o ? ` Còn “${v}” là nghĩa của chữ ${o.ch}.` : "");
      }};
  }
  function kanjiFromMeaning(k) {
    const other = x => x.vi !== k.vi; /* chữ cùng nghĩa không được làm đáp án sai */
    const ds = distinct(kOthers(k).filter(x => other(x) && x.lesson === k.lesson), kOthers(k).filter(other), 3, x => x.ch, k);
    return {kind: "mc", dim: "recog", skill: "kanji", itemId: k.id, ask: "Chọn chữ Kanji có nghĩa:", bigVi: k.vi,
      opts: u.shuffle([k, ...ds]).map(x => ({val: x.ch, label: x.ch, jp: true})), answer: k.ch,
      explain: v => `${kanjiSays(k)} Gặp trong từ: ${exText(k)}.` + (v !== k.ch && C.kanji[v] ? ` Còn chữ ${v} nghĩa là “${C.kanji[v].vi}”.` : "")};
  }
  function kanjiRead(k) {
    const e = u.sample(k.ex, 1)[0]; if (!e) return kanjiMeaning(k);
    const pool = C.kanjiList.flatMap(x => x.ex).filter(x => x.r !== e.r);
    const ds = distinct(pool.filter(x => Math.abs(x.r.length - e.r.length) <= 1), pool, 3, x => x.r, e);
    return {kind: "mc", dim: "reading", skill: "kanji", itemId: k.id, ask: "Từ này đọc thế nào?", big: e.w, say: e.r, sayAfter: true,
      opts: u.shuffle([e, ...ds]).map(x => ({val: x.r, label: x.r, jp: true})), answer: e.r,
      explain: v => `${e.w} đọc là ${e.r} (${e.vi}). Chữ ${k.ch}: âm On ${k.on.join("、") || "—"}, âm Kun ${k.kun.join("、") || "—"}.`};
  }
  const writeKanji = k => ({kind: "write", skill: "write", itemId: k.id, ch: k.ch, ro: k.hv, ask: `Viết chữ Kanji có nghĩa “${k.vi}” (âm Hán Việt: ${hvName(k)}) theo đúng thứ tự nét`});

  /* ----- Ngữ pháp: câu hỏi soạn sẵn của từng điểm ngữ pháp ----- */
  const grammarQs = g => (g.quiz || []).map((x, i) => Object.assign(authored(x, g.key, i), {skill: "grammar", itemId: g.id, src: "gram:" + g.key + "#" + i}));
  const oneGrammarQ = g => u.sample(grammarQs(g), 1)[0];
  /* ----- Viết, nói ----- */
  const writeQ = k => ({kind: "write", skill: "write", itemId: k.id, ch: k.ch, ro: k.ro, ask: "Viết chữ " + k.ro + " theo đúng thứ tự nét"});
  const speakQ = it => ({kind: "speak", skill: "speak", itemId: it.id, target: it.type === "word" ? it.reading : it.ch, alt: it.type === "word" ? it.jp : it.ch,
    vi: it.type === "word" ? it.vi : "", ro: it.ro, ask: "Nghe mẫu rồi đọc to"});
  /* ----- Bài tập soạn sẵn ----- */
  function authored(ex, lessonId, i) {
    const show = ex.show || ""; const long = u.plain(show).length > 5 || /\s/.test(show);
    return {kind: "mc", skill: ex.skill || "lesson", itemId: null, src: lessonId + "#" + i, ask: ex.q, big: long ? "" : show, sentence: long ? show : "",
      say: ex.say || "", listenOnly: !!ex.listen, sayAfter: ex.listen ? false : undefined,
      opts: (ex.keep ? ex.opts.map((o, j) => [o, j]) : u.shuffle(ex.opts.map((o, j) => [o, j]))).map(([o, j]) => ({val: String(j), label: o, jp: /[぀-ヿ]/.test(o) && u.plain(o).length < 14})), answer: String(ex.a),
      explain: v => (v === String(ex.a) ? "" : `Đáp án đúng: ${u.plain(ex.opts[ex.a])}. `) + ex.why};
  }

  /* ----- Bộ câu hỏi ----- */
  function mixKana(ks, n, types) {
    const qs = [];
    for (let i = 0; i < n; i++) { const k = ks[i % ks.length]; const t = types[i % types.length]; qs.push(t(k)); }
    return u.shuffle(qs);
  }
  /* ----- Bài N5: từ vựng + Kanji + ngữ pháp của bài ----- */
  const n5Parts = L => ({ws: C.lessonWords(L).map(id => C.vocab[id]), ks: C.lessonKanji(L), gs: C.lessonGrammar(L)});
  function n5Practice(L) {
    const {ws, ks, gs} = n5Parts(L); const qs = [];
    ws.forEach((w, i) => qs.push([wordMeaning, wordKanjiRead, fillBlank, wordFromVi, sentenceOrder][i % 5](w)));
    ks.forEach(k => { qs.push(kanjiMeaning(k)); qs.push(kanjiRead(k)); });
    gs.forEach(g => qs.push(...grammarQs(g)));
    return u.shuffle(qs).slice(0, 25);
  }
  function n5Quiz(L) {
    const {ws, ks, gs} = n5Parts(L);
    const qs = u.sample(ws, 8).map((w, i) => [wordMeaning, wordKanjiRead, fillBlank, wordKanjiWrite][i % 4](w))
      .concat(u.sample(ks, 4).map((k, i) => [kanjiRead, kanjiMeaning][i % 2](k)))
      .concat(gs.map(oneGrammarQ).filter(Boolean))
      .concat((L.exercises || []).map((e, i) => authored(e, L.id, i)));
    return u.shuffle(qs);
  }
  /* Kiểm tra chương / thi thử: chia theo phần giống đề JLPT (chữ, từ vựng, ngữ pháp, đọc–nghe) */
  function n5Test(T) {
    const sc = C.lessonsScope(T.lessons); const n = T.count || 30;
    const ex = sc.exercises.filter(x => !T.exKinds || T.exKinds.includes(x.L.kind));
    let nk = Math.round(n * 0.2), nw = Math.round(n * 0.3), ng = Math.round(n * 0.3), ne = n - nk - nw - ng;
    if (ex.length < ne) { nw += ne - ex.length; ne = ex.length; }
    const sec = (name, arr) => arr.filter(Boolean).map(q => Object.assign(q, {section: name}));
    const parts = [
      sec("Chữ Hán", u.sample(sc.kanji, nk).map((k, i) => [kanjiRead, wordKanjiWriteFromKanji, kanjiRead, kanjiMeaning][i % 4](k))),
      sec("Từ vựng", u.sample(sc.words, nw).map((w, i) => [fillBlank, wordKanjiRead, wordMeaning, wordKanjiWrite][i % 4](w))),
      sec("Ngữ pháp", u.sample(sc.grammar.flatMap(grammarQs), ng)),
      sec("Đọc – nghe", u.sample(ex, ne).map(({e, L, i}) => authored(e, L.id, i)))];
    return T.mock ? parts.flat() : u.shuffle(parts.flat());
  }
  /* Viết từ bằng Kanji: lấy một từ ví dụ của chữ Kanji có trong kho từ vựng */
  function wordKanjiWriteFromKanji(k) {
    const w = C.vocabList.find(x => x.script === "kanji" && k.ex.some(e => e.w === x.jp));
    return w ? wordKanjiWrite(w) : kanjiFromMeaning(k);
  }

  function lessonPractice(L) {
    if (L.kind === "n5") return n5Practice(L);
    const chars = C.lessonChars(L).map(c => C.kana[c]); const words = C.lessonWords(L).map(id => C.vocab[id]);
    const qs = [];
    chars.forEach(k => { qs.push(k2r(k)); qs.push(r2k(k)); });
    words.slice(0, 6).forEach(w => qs.push(u.shuffle([wordRead, wordMeaning, wordBuild])[0](w)));
    return u.shuffle(qs).slice(0, 20);
  }
  function lessonQuiz(L) {
    const extra = (L.exercises || []).map((e, i) => authored(e, L.id, i));
    if (L.kind === "intro" || L.kind === "reading" || L.kind === "listening") return u.shuffle(extra);
    if (L.kind === "n5") return n5Quiz(L);
    if (L.kind === "test") return L.test.lessons ? n5Test(L.test) : scopeTest(L.test.scope, L.test.count);
    const chars = C.lessonChars(L).map(c => C.kana[c]); const words = C.lessonWords(L).map(id => C.vocab[id]);
    let qs = [];
    if (chars.length) {
      const types = L.focusPairs ? [k2r, r2k, confuse, listen] : [k2r, r2k, listen];
      qs = mixKana(u.shuffle(chars), Math.min(L.focusPairs ? 20 : 15, Math.max(10, chars.length * 2)), types);
    }
    words.slice(0, L.kind === "rule" ? 6 : 3).forEach(w => qs.push(u.shuffle([wordRead, wordMeaning, wordFromVi])[0](w)));
    return u.shuffle(qs.concat(extra));
  }
  function scopeTest(scope, n) {
    const {kana, words} = C.scopeItems(scope);
    const base = kana.filter(k => k.group !== "ext");
    const nk = Math.round(n * 0.7), nw = n - nk;
    const ks = u.sample(base, nk); const ws = u.sample(words, nw);
    const kt = [k2r, r2k, listen, k2r, confuse]; const wt = [wordRead, wordMeaning, wordFromVi, dictation];
    return u.shuffle(ks.map((k, i) => kt[i % kt.length](k)).concat(ws.map((w, i) => wt[i % wt.length](w))));
  }
  /* ----- Hình và âm: chỉ dùng từ đã gắn hình rõ nghĩa ----- */
  const picOf = w => (JP.data.vocabImages || {})[w.id];
  const picWords = () => C.vocabList.filter(picOf);
  const picOthers = w => { const seen = new Set([picOf(w)]), out = []; for (const x of u.shuffle(picWords())) { if (x.vi !== w.vi && x.reading !== w.reading && !seen.has(picOf(x))) { seen.add(picOf(x)); out.push(x); } if (out.length === 3) break; } return out; };
  const picSrc = w => "images/tw/" + picOf(w) + ".svg";
  const picWord = w => ({kind: "mc", skill: "vocab", itemId: w.id, ask: "Hình này là từ nào?", img: picSrc(w), say: w.reading, sayAfter: true,
    opts: u.shuffle([w, ...picOthers(w)]).map(x => ({val: x.id, label: x.reading, jp: true})), answer: w.id, explain: () => `Đây là ${w.reading} (${w.vi}).`});
  const picSound = w => ({kind: "mc", skill: "listen", itemId: w.id, ask: "Nghe rồi chọn đúng hình", listenOnly: true, say: w.reading, sayAfter: false,
    opts: u.shuffle([w, ...picOthers(w)]).map(x => ({val: x.id, label: x.vi, img: picSrc(x)})), answer: w.id, explain: () => `Bạn vừa nghe ${w.reading} (${w.vi}).`});
  function picSet(make, n) { const all = picWords(), known = all.filter(w => JP.srs.card(w.id)); return u.sample(known.length >= n ? known : all, n).map(make); }
  /* Luyện tập tự do theo kỹ năng, chỉ dùng nội dung đã học (hoặc toàn bộ nếu chưa học gì) */
  function practice(skill, scope, n = 10) {
    const learned = id => !!JP.srs.card(id);
    let ks = C.kanaList.filter(k => (scope === "all" || k.script === scope) && k.group !== "ext");
    let ws = C.vocabList.filter(w => w.set === "kana" && (scope === "all" || w.script === scope));
    const lk = ks.filter(k => learned(k.id)), lw = ws.filter(w => learned(w.id));
    if (lk.length >= 4) ks = lk; if (lw.length >= 4) ws = lw;
    const pickK = () => u.sample(ks, n), pickW = () => u.sample(ws, n);
    switch (skill) {
      case "recog": return pickK().map((k, i) => [k2r, r2k][i % 2](k));
      case "listen": return pickK().slice(0, 6).map(listen).concat(pickW().slice(0, 4).map(dictation));
      case "confuse": {
        const cs = u.uniq(C.confusables.flatMap(g => g.chars)).map(c => C.kana[c]).filter(k => k && (scope === "all" || k.script === scope));
        return u.sample(cs, n).map(confuse);
      }
      case "words": return pickW().map((w, i) => [wordRead, wordMeaning, wordFromVi, fillBlank][i % 4](w));
      case "build": return pickW().map(wordBuild);
      case "picword": return picSet(picWord, n);
      case "picsound": return picSet(picSound, n);
      case "sentence": return pickW().map((w, i) => i % 2 ? sentenceOrder(w) : fillBlank(w));
      case "write": return u.sample(ks.filter(k => k.group !== "yoon"), Math.min(n, 6)).map(writeQ);
      case "speak": return pickW().slice(0, 6).map(speakQ);
      case "type": return pickK().map(k => ({kind: "type", skill: "recog", itemId: k.id, ask: "Gõ romaji của chữ này", big: k.ch, say: k.ch,
        accept: [k.ro].concat(ALT[k.ro] || []), answer: k.ro, explain: v => `${k.ch} = ${k.ro}.`}));
      case "weak": {
        const ids = JP.srs.weak(n); const items = ids.map(C.item).filter(Boolean);
        return items.map(it => it.type === "word" ? (it.script === "kanji" ? wordKanjiRead(it) : wordMeaning(it)) : it.type === "kanji" ? kanjiMeaning(it) : it.type === "grammar" ? oneGrammarQ(it) : k2r(it)).filter(Boolean);
      }
      /* ----- N5: ưu tiên nội dung của các bài đã mở ----- */
      case "n5words": {
        const inN5 = new Set(C.lessonOrder.filter(id => C.lessons[id] && C.lessons[id].stage === "s2").flatMap(id => C.lessonWords(C.lessons[id])));
        let pool = C.vocabList.filter(w => inN5.has(w.id));
        const lp = pool.filter(w => learned(w.id)); if (lp.length >= 4) pool = lp;
        return u.sample(pool, n).map((w, i) => [wordMeaning, wordKanjiRead, fillBlank, wordKanjiWrite, sentenceOrder][i % 5](w));
      }
      case "kanji": {
        let ks = C.kanjiList; const lk2 = ks.filter(k => learned(k.id)); if (lk2.length >= 4) ks = lk2;
        return u.sample(ks, n).map((k, i) => [kanjiMeaning, kanjiRead, kanjiFromMeaning][i % 3](k));
      }
      case "kanjiwrite": {
        let ks = C.kanjiList.filter(k => JP.write.hasData(k.ch)); const lk2 = ks.filter(k => learned(k.id)); if (lk2.length >= 4) ks = lk2;
        return u.sample(ks, Math.min(n, 6)).map(writeKanji);
      }
      case "grammar": {
        let gs = C.grammarList.filter(g => JP.S.lesson(g.lesson)); if (gs.length < 2) gs = C.grammarList;
        return u.sample(gs.flatMap(grammarQs), n);
      }
      default: return [];
    }
  }
  /* Câu luyện lại cho một lỗi: theo mục kiến thức, hoặc đúng câu soạn sẵn của bài */
  function forMistake(x) {
    const it = x.item && C.item(x.item);
    if (it) return it.type === "word" ? (it.script === "kanji" ? wordKanjiRead(it) : wordMeaning(it)) : it.type === "kanji" ? kanjiMeaning(it) : it.type === "grammar" ? oneGrammarQ(it) : k2r(it);
    if (/^(read|listen):/.test(x.src || "")) return JP.skills.question(x.src);
    if (/^(drill|translate):/.test(x.src || "")) return JP.more.question(x.src);
    if (/^(cloze|exn):/.test(x.src || "")) return JP.exam.question(x.src);
    if (/^lab:/.test(x.src || "")) return JP.lab.question(x.src);
    if (/^chal:/.test(x.src || "")) return JP.challenge.question(x.src);
    const m = /^([^#]+)#(\d+)$/.exec(x.src || ""), L = m && C.lessons[m[1]], ex = L && (L.exercises || [])[+m[2]];
    return ex ? authored(ex, L.id, +m[2]) : null;
  }
  /* Cách gõ romaji khác vẫn chấp nhận */
  const ALT = {shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi", "di"], zu: ["du"], wo: ["o"], n: ["nn"],
    sha: ["sya"], shu: ["syu"], sho: ["syo"], cha: ["tya", "cya"], chu: ["tyu", "cyu"], cho: ["tyo", "cyo"], ja: ["jya", "zya"], ju: ["jyu", "zyu"], jo: ["jyo", "zyo"]};
  /* Gợi ý ôn: đổi thẻ đến hạn thành câu hỏi tự nhớ lại */
  return {k2r, r2k, listen, confuse, wordRead, wordMeaning, wordFromVi, wordBuild, dictation, sentenceOrder, fillBlank, writeQ, speakQ, authored,
    wordKanjiRead, wordKanjiWrite, kanjiMeaning, kanjiFromMeaning, kanjiRead, writeKanji, grammarQs,
    lessonPractice, lessonQuiz, scopeTest, n5Test, practice, forMistake, sameMeaning, grammarQs, wordKanjiRead, wordKanjiWrite, fillBlank, morae, romajiShown};
})();

/* ---------- Trình chạy bài tập ---------- */
JP.quiz = (() => {
  const u = JP.u;
  const SPK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  JP.ICON_SPK = SPK;
  const SKILL = {recog: "Nhận diện chữ", read: "Đọc", listen: "Nghe", write: "Viết", speak: "Nói", vocab: "Từ vựng", grammar: "Ngữ pháp, câu", kanji: "Kanji", lesson: "Kiến thức bài", reading: "Đọc hiểu", meaning: "Nhớ nghĩa", use: "Dùng trong câu", talk: "Phản xạ giao tiếp"};
  JP.SKILL = SKILL;

  /* Chèn ô vào trước phần đầu tiên nằm sau điểm thả (theo dòng, rồi theo chiều ngang) */
  function insertTile(picked, j, boxes, x, y) {
    if (picked.includes(j)) return picked;
    let at = boxes.findIndex(b => y < b.top || (y <= b.bottom && x < b.left + b.width / 2));
    picked.splice(at < 0 ? picked.length : at, 0, j); return picked;
  }
  function run(root, opts) {
    const qs = opts.questions.filter(Boolean);
    const st = {i: 0, score: 0, wrong: [], skills: {}, answered: false};
    if (!qs.length) { root.innerHTML = JP.mascot.empty("think", "Chưa có câu hỏi phù hợp. Hãy học thêm bài trước."); return; }
    JP.timer.set(opts.timeKind || "practice");
    render();

    function record(q, ok, v, info) {
      if (q.selfOnly && ok === null) return;
      st.answered = true;
      if (opts.onProgress) opts.onProgress(st.i + 1);
      if (ok) st.score++; else st.wrong.push(q);
      const s = st.skills[q.skill] || (st.skills[q.skill] = {ok: 0, n: 0}); s.n++; if (ok) s.ok++;
      const how = q.how || ({mc: "recog", tiles: "build", type: "recall", write: "recall", speak: "self"})[q.kind] || "recog";
      const extra = Object.assign({how}, q.dim ? {dim: q.dim} : null, ok && q.use ? {use: q.use} : null, /* use: từ đã dùng đúng trong câu tự gõ */ ok ? null : {m: mistakeDetail(q, v, info)}, opts.hinted && opts.hinted() ? {hint: true} : null);
      JP.S.answer(q.itemId, ok, q.skill, q.src || opts.src || "", extra);
    }
    function head() {
      return `<div class="q-head"><span class="pill">Câu ${st.i + 1}/${qs.length}</span>${opts.title ? `<span class="muted small">${u.esc(opts.title)}</span>` : ""}<span class="muted small num">Đúng ${st.score}</span><span class="q-pig" id="qPig">${qPig(qs[st.i])}</span></div>
        <div class="progress"><i style="width:${st.i / qs.length * 100}%"></i></div>`;
    }
    /* Một chú heo nhỏ ở góc: tư thế theo dạng câu khi chưa trả lời, đổi theo kết quả sau khi trả lời */
    function qPig(q, pose) { return JP.mascot.svg(pose || (q.listenOnly ? "listen" : q.kind === "write" ? "write" : "think"), {size: 56, still: true}); }
    function promptHTML(q) {
      let h = (q.section ? `<p class="eyebrow">${u.esc(q.section)}</p>` : "") + `<p class="q-ask">${u.esc(q.ask)}</p>`;
      if (q.listenOnly) h += `<button class="speak big" data-say aria-label="Nghe lại">${SPK}</button>`;
      if (q.img) h += `<img class="q-img" src="${u.esc(q.img)}" alt="Hình cần đoán" width="120" height="120">`;
      if (q.big) { const n = [...u.plain(q.big)].length; h += `<div class="q-big jp${n > 6 ? " xlong" : n > 3 ? " long" : ""}" lang="ja">${u.ruby(q.big)}</div>`; }
      if (q.sub) h += `<div class="muted jp">${u.esc(q.sub)}</div>`;
      if (q.bigLatin) h += `<div class="q-latin">${u.esc(q.bigLatin)}</div>`;
      if (q.sentence) h += `<div class="q-sentence jp" lang="ja">${u.ruby(q.sentence)}</div>`;
      if (q.bigVi) h += `<div class="q-vi">${u.esc(q.bigVi)}</div>`;
      if (q.hintRo) h += `<div class="muted small">Gợi ý romaji: ${u.esc(q.hintRo)}</div>`;
      if (q.say && !q.listenOnly && !q.sayAfter) h += `<button class="speak" data-say aria-label="Nghe">${SPK}</button>`;
      return h;
    }
    function render() {
      const q = qs[st.i];
      if (!q) return finish();
      st.answered = false;
      let body = "";
      if (q.kind === "mc") { const longOpt = q.opts.some(o => u.plain(o.label).length > 16); body = `<div class="opts${longOpt ? " one" : ""}">${q.opts.map((o, j) => `<button class="opt${o.jp ? " jp" : ""}" data-j="${j}">${o.img ? `<img class="opt-img" src="${u.esc(o.img)}" alt="Hình ${j + 1}" width="72" height="72">` : u.ruby(o.label)}</button>`).join("")}</div>`; }
      else if (q.kind === "tiles") body = `<div class="tiles-answer jp" id="tAns" aria-label="Câu trả lời của bạn"></div><div class="tiles">${q.tiles.map((t, j) => `<button class="tile jp" data-t="${j}">${u.ruby(t)}</button>`).join("")}</div><div class="row center"><button class="btn ghost" id="tClear">Xóa</button><button class="btn primary" id="tCheck">Kiểm tra</button></div>`;
      else if (q.kind === "type") body = `<form class="typein" id="tForm"><input id="tIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${u.esc(q.ph || "Gõ romaji")}" placeholder="${u.esc(q.ph || "Gõ romaji")}"><button class="btn primary">Kiểm tra</button></form>`;
      else if (q.kind === "write") body = `<div id="wpad"></div>`;
      else if (q.kind === "speak") body = speakBody(q);
      root.innerHTML = `<div class="quiz">${head()}<div class="q-card">${promptHTML(q)}${body}<p class="feedback" id="fb" aria-live="polite"></p></div>
        <div class="row center q-nav"><button class="btn ghost" id="qStop">Dừng</button><button class="btn primary" id="qNext" hidden>${st.i + 1 < qs.length ? "Câu tiếp" : "Xem kết quả"}</button></div></div>`;
      u.$$("[data-say]", root).forEach(b => b.onclick = () => JP.speech.speak(q.say || q.target));
      u.$("#qStop", root).onclick = () => opts.onStop ? opts.onStop() : finish(true);
      u.$("#qNext", root).onclick = () => { st.i++; render(); };
      if (q.listenOnly) setTimeout(() => JP.speech.speak(q.say), 250);
      if (q.kind === "mc") u.$$(".opt", root).forEach(b => b.onclick = () => {
        if (st.answered) return;
        const v = q.opts[+b.dataset.j].val, ok = v === q.answer;
        u.$$(".opt", root).forEach(x => { x.disabled = true; if (q.opts[+x.dataset.j].val === q.answer) x.classList.add("ok"); });
        if (!ok) b.classList.add("bad");
        feedback(q, ok, v);
      });
      if (q.kind === "tiles") {
        const picked = [];
        const ans = u.$("#tAns", root);
        const draw = () => { ans.innerHTML = picked.map(j => `<span class="ans-part">${u.ruby(q.tiles[j])}</span>`).join(q.sep === " " ? " " : ""); u.$$(".tile", root).forEach(t => t.disabled = picked.includes(+t.dataset.t) || st.answered); };
        u.$$(".tile", root).forEach(t => t.onclick = () => { if (t.dataset.dragged) { delete t.dataset.dragged; return; } picked.push(+t.dataset.t); draw(); });
        dragTiles(root, ans, picked, () => st.answered, draw);
        u.$("#tClear", root).onclick = () => { if (!st.answered) { picked.length = 0; draw(); } };
        u.$("#tCheck", root).onclick = () => {
          if (st.answered || !picked.length) return;
          const v = picked.map(j => q.tiles[j]).join(q.sep); const ok = v === q.answer || !!(q.accept && q.accept.includes(v));
          ans.classList.add(ok ? "ok" : "bad"); feedback(q, ok, v); draw();
        };
      }
      if (q.kind === "type") {
        const inp = u.$("#tIn", root); inp.focus();
        u.$("#tForm", root).onsubmit = e => { e.preventDefault(); if (st.answered) return; const v = (q.norm || u.normRo)(inp.value); if (!v) return; inp.disabled = true; feedback(q, q.accept.includes(v), v); };
      }
      if (q.kind === "write") JP.write.pad(u.$("#wpad", root), q.ch, (ok, info) => { if (!st.answered) feedback(q, ok, "", info); });
      if (q.kind === "speak") speakWire(q);
    }
    /* Kéo ô chữ thả vào dòng trả lời, đúng vị trí muốn chèn. Chuột, cảm ứng đều dùng được; chạm vẫn thêm vào cuối. */
    function dragTiles(root, ans, picked, locked, draw) {
      u.$$(".tile", root).forEach(tile => {
        tile.style.touchAction = "none";
        tile.addEventListener("pointerdown", e => {
          if (locked() || tile.disabled) return;
          const start = [e.clientX, e.clientY]; let ghost = null;
          const move = ev => {
            if (!ghost && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 8) return;
            if (!ghost) { ghost = tile.cloneNode(true); ghost.className += " tile-ghost"; document.body.appendChild(ghost); }
            ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
          };
          const up = ev => {
            window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
            if (!ghost) return;
            ghost.remove(); tile.dataset.dragged = "1"; setTimeout(() => delete tile.dataset.dragged, 50);
            const box = ans.getBoundingClientRect();
            if (ev.type !== "pointerup" || ev.clientX < box.left || ev.clientX > box.right || ev.clientY < box.top - 12 || ev.clientY > box.bottom + 12) return;
            insertTile(picked, +tile.dataset.t, [...ans.querySelectorAll(".ans-part")].map(p => p.getBoundingClientRect()), ev.clientX, ev.clientY);
            draw();
          };
          window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
        });
      });
    }
    function feedback(q, ok, v, info) {
      record(q, ok, v, info);
      const pig = u.$("#qPig", root); if (pig) pig.innerHTML = qPig(q, ok ? "correct" : "retry");
      const fb = u.$("#fb", root);
      fb.className = "feedback " + (ok ? "ok" : "bad");
      fb.textContent = (ok ? "Đúng. " : "Chưa đúng. ") + u.plain(info || (q.explain ? q.explain(v) : ""));
      if (q.say && q.kind !== "speak" && q.sayAfter !== false) JP.speech.canSay(q.say) && JP.speech.speak(q.say);
      const n = u.$("#qNext", root); n.hidden = false; n.focus();
    }
    function speakBody(q) {
      const rs = JP.speech.recStatus();
      return `<div class="q-big jp" lang="ja">${u.esc(q.target)}</div>${q.vi ? `<div class="q-vi">${u.esc(q.vi)}</div>` : ""}
        <div class="row center"><button class="btn" data-say>${SPK} Nghe mẫu</button>
        <button class="btn primary" id="rec" ${rs.ok ? "" : "disabled"}>Bấm rồi đọc to</button></div>
        <p class="net-note">${rs.ok ? "Nhận diện giọng nói cần Internet. Máy chỉ kiểm tra có nghe ra đúng từ hay không, <b>không chấm điểm phát âm</b>." : u.esc(rs.reason)}</p>
        <div id="heard" class="heard"></div>
        <div class="row center"><span class="muted small">Hoặc tự đánh giá sau khi đọc theo mẫu:</span><button class="btn ghost" id="selfOk">Tôi đọc giống mẫu</button><button class="btn ghost" id="selfBad">Chưa giống</button></div>`;
    }
    function speakWire(q) {
      const rec = u.$("#rec", root), heard = u.$("#heard", root);
      if (rec) rec.onclick = async () => {
        if (st.answered) return;
        rec.disabled = true; rec.textContent = "Đang nghe…";
        try {
          const alts = await JP.speech.listen();
          const tgt = [u.normJa(q.target), u.normJa(q.alt)];
          const ok = alts.some(a => tgt.includes(u.normJa(a)));
          heard.innerHTML = alts.length ? `Máy nghe được: <span class="jp">${u.esc(alts[0])}</span>` : "Máy không nghe ra từ nào.";
          feedback(q, ok, "", ok ? "Máy nhận ra đúng từ bạn đọc. (Đây là kết quả nhận diện, không phải điểm phát âm.)" :
            `Máy chưa nhận ra từ ${q.target}. Hãy nghe lại mẫu, chú ý độ dài từng nhịp, rồi thử lại ở câu sau.`);
        } catch (e) { heard.textContent = e.message; rec.disabled = false; rec.textContent = "Thử lại"; }
      };
      u.$("#selfOk", root).onclick = () => { if (!st.answered) feedback(q, true, "", "Tự đánh giá: đọc giống mẫu."); };
      u.$("#selfBad", root).onclick = () => { if (!st.answered) feedback(q, false, "", "Tự đánh giá: cần luyện thêm. Nghe lại mẫu và đọc chậm từng nhịp."); };
    }
    function finish(stopped) {
      const done = st.i + (st.answered ? 1 : 0);
      const total = stopped ? done : qs.length;
      const res = {score: st.score, total, wrong: st.wrong, skills: st.skills, stopped: !!stopped};
      JP.timer.set(null);
      if (opts.onDone) opts.onDone(res, root); else summary(root, res, opts);
    }
  }
  function summary(root, res, opts) {
    const p = u.pct(res.score, res.total);
    const passTxt = opts.pass ? (res.total && res.score / res.total >= opts.pass ? `<p class="ok-text">Đạt yêu cầu (từ ${Math.round(opts.pass * 100)}%).</p>` : `<p class="bad-text">Chưa đạt. Cần từ ${Math.round(opts.pass * 100)}% để hoàn thành.</p>`) : "";
    const good = opts.pass ? res.total && res.score / res.total >= opts.pass : p >= 70;
    const pose = !res.total ? "rest" : !good ? "retry" : p === 100 && res.total >= 10 ? "award" : "done";
    const cheer = !res.total ? "Chưa trả lời câu nào" : !good ? "Cố lên, ôn lại là nhớ!" : p === 100 ? "Tuyệt vời, đúng hết!" : "Làm tốt lắm!";
    root.innerHTML = `<div class="quiz-result card">
      <div class="result-pig">${JP.mascot.svg(pose, {size: 150})}</div><h2>${cheer}</h2>
      <p class="eyebrow">Kết quả${res.stopped ? " (đã dừng giữa chừng)" : ""}</p>
      <div class="score num">${res.score}/${res.total}<small>${p}%</small></div>${passTxt}
      ${res.total ? `<div class="result-chips"><span class="badge ok">Đúng ${res.score} câu</span>${res.total - res.score ? `<span class="badge verify">Cần ôn ${res.total - res.score} câu</span>` : ""}</div>` : ""}
      ${res.wrong.length ? `<h3>Câu cần xem lại</h3><ul class="wrong-list">${res.wrong.map(q => `<li><b>${u.esc(q.ask)}</b> <span class="jp">${u.ruby(q.big || q.bigLatin || q.bigVi || q.target || q.sentence || "")}</span> <span class="muted">→ ${u.ruby(answerText(q))}</span></li>`).join("")}</ul><p class="muted small">Các mục sai đã được đưa vào danh sách ôn tập sớm.</p>` : (res.total ? `<p>Không có câu sai.</p>` : "")}
      <div class="row center">${opts.again ? `<button class="btn" id="rAgain">Làm lại</button>` : ""}<button class="btn primary" id="rBack">${u.esc(opts.backLabel || "Xong")}</button></div></div>`;
    const chip = document.getElementById("voiceChip"); if (chip) chip.hidden = true; /* không che chú heo ở màn kết quả */
    const a = u.$("#rAgain", root); if (a) a.onclick = opts.again;
    u.$("#rBack", root).onclick = opts.back || (() => history.back());
  }
  /* Chi tiết một câu sai để xem lại trong Sổ tay lỗi sai (chữ thuần, đã bỏ ký hiệu furigana) */
  function mistakeDetail(q, v, info) {
    const text = x => u.plain(x == null ? "" : String(x)).slice(0, 200);
    const chosen = q.kind === "mc" ? (q.opts.find(o => o.val === v) || {}).label : v;
    return {ask: text(q.ask), show: text(q.big || q.bigLatin || q.bigVi || q.target || q.sentence || q.say || ""),
      picked: text(chosen), correct: text(answerText(q)), why: text(info || (q.explain ? q.explain(v) : "")), kind: String(q.kind || "")};
  }
  function answerText(q) {
    if (q.kind === "mc") { const o = q.opts.find(o => o.val === q.answer); return o ? o.label : q.answer; }
    if (q.kind === "write" || q.kind === "speak") return q.ch || q.target;
    return q.answer;
  }
  return {run, summary, insertTile};
})();
