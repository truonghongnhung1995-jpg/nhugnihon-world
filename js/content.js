/* Dựng chỉ mục nội dung từ dữ liệu thô (data/*.js). Giao diện chỉ đọc JP.C, không đọc dữ liệu thô. */
JP.C = (() => {
  const D = JP.data, u = JP.u;
  const kana = {};        /* chữ → mục kana */
  const kanaList = [];
  function addKana(ch, ro, script, group, row) {
    const it = {id: "kana:" + ch, ch, ro, script, group, row, type: script,
      strokes: [...ch].map(c => (D.strokes && D.strokes[c]) || null),
      pair: script === "hira" ? u.toKata(ch) : u.toHira(ch),
      ex: (D.kana.examples || {})[ch] || null};
    kana[ch] = it; kanaList.push(it); return it;
  }
  const groupOf = r => D.kana.seion.includes(r) ? "seion" : D.kana.dakuon.includes(r) ? "dakuon" : "handakuon";
  ["hira", "kata"].forEach(sc => {
    Object.entries(D.kana.rows).forEach(([row, cells]) => cells.forEach(c => {
      if (!c) return;
      addKana(sc === "kata" ? u.toKata(c[0]) : c[0], c[1], sc, groupOf(row), row);
    }));
    D.kana.yoon.forEach(([base, p]) => ["ゃ", "ゅ", "ょ"].forEach((s, i) => {
      const h = base + s; addKana(sc === "kata" ? u.toKata(h) : h, p + "auo"[i], sc, "yoon", "y-" + base);
    }));
  });
  D.kana.extKata.forEach(([ch, ro]) => addKana(ch, ro, "kata", "ext", "ext"));
  /* Hiragana tương ứng của âm mở rộng không tồn tại: bỏ trường pair */
  kanaList.filter(k => k.group === "ext").forEach(k => { k.pair = null; });

  /* ----- Từ vựng -----
     Mỗi dòng 12 trường phân cách bằng "|". Dòng "#L2-01 @w-a @w-b" bắt đầu nhóm từ của bài L2-01
     và gắn thêm các từ đã có (từ giai đoạn trước) vào bài đó. Câu ví dụ có thể ghi furigana {漢字:かんじ}. */
  const vocab = {}, vocabList = [], lessonVocab = {};
  const hasKanji = s => /[一-龯々]/.test(s);
  function parseVocab(text, set) {
    let cur = null, n = 0;
    (text || "").trim().split("\n").forEach(raw => {
      n++; const line = raw.trim(); if (!line) return;
      if (line.startsWith("#")) {
        const [lid, ...refs] = line.slice(1).trim().split(/\s+/); cur = lid;
        lessonVocab[cur] = (lessonVocab[cur] || []).concat(refs.filter(r => r.startsWith("@")).map(r => r.slice(1)));
        return;
      }
      const f = line.split("|");
      const [id, jp, kanaR, ro, vi, pos, lv, exJp, exRo, exVi, use, rel] = f;
      const verify = /\?$/.test(lv || "");
      const reading = u.isKata(jp) ? jp : kanaR;
      const w = {id, jp, reading, kanaR, ro, vi, pos, level: (lv || "").replace("?", ""), verify,
        ex: {raw: exJp, jp: u.plain(exJp), say: u.yomi(exJp), html: u.ruby(exJp || ""), ro: exRo, vi: exVi}, use, rel: rel ? rel.split(",").map(s => s.trim()).filter(Boolean) : [],
        script: u.isKata(jp) ? "kata" : hasKanji(jp) ? "kanji" : "hira", fields: f.length, line: n, set, lesson: cur, type: "word"};
      vocab[id] = w; vocabList.push(w);
      if (cur) (lessonVocab[cur] = lessonVocab[cur] || []).push(id);
    });
  }
  parseVocab(D.vocabKana, "kana");
  (D.vocabN5 || []).forEach(t => parseVocab(t, "n5"));

  /* ----- Kanji -----
     Dòng: chữ|ÂM HÁN VIỆT|nghĩa|âm On|âm Kun|ví dụ (từ=cách đọc=nghĩa; ...)|bài (thêm "?" nếu danh sách tham khảo chưa thống nhất) */
  const kanji = {}, kanjiList = [];
  (D.kanjiN5 || "").trim().split("\n").forEach((raw, i) => {
    const line = raw.trim(); if (!line) return;
    const f = line.split("|");
    const [ch, hv, vi, on, kun, exs, lv] = f;
    const ex = (exs || "").split(";").map(s => s.trim()).filter(Boolean).map(s => { const [w, r, m] = s.split("="); return {w, r, vi: m}; });
    const k = {id: "kanji:" + ch, ch, hv, vi, ro: hv + " – " + vi, on: (on || "").split("、").filter(x => x && x !== "—"), kun: (kun || "").split("、").filter(x => x && x !== "—"),
      ex, lesson: (lv || "").replace("?", ""), verify: /\?$/.test(lv || ""), fields: f.length, line: i + 1, type: "kanji", say: ex[0] ? ex[0].r : ch};
    const old = (D.kanjiOldLevel || {})[ch];
    k.refNote = !k.verify || old === undefined ? "" : old === 4 ? "Tham khảo: thuộc cấp 4 cũ (trước 2010) theo KANJIDIC2, thang cũ gần với N5."
      : old ? `Tham khảo: KANJIDIC2 xếp cấp ${old} cũ (trước 2010), cao hơn mức thấp nhất, nên chưa có căn cứ coi là N5.`
      : "Tham khảo: KANJIDIC2 không ghi cấp độ cho chữ này.";
    kanji[ch] = k; kanjiList.push(k);
  });

  /* ----- Ngữ pháp ----- */
  const grammar = {}, grammarList = [];
  (D.grammarN5 || []).forEach(g => { const it = Object.assign({type: "grammar", ch: g.title, ro: g.meaning, say: g.ex && g.ex[0] ? g.ex[0].jp : ""}, g, {id: "gram:" + g.id, key: g.id}); grammar[g.id] = it; grammarList.push(it); });

  /* ----- Bài học ----- */
  const lessons = {}, lessonOrder = [];
  D.lessons.forEach(L => { lessons[L.id] = L; });
  D.stages.forEach(s => s.chapters.forEach(c => c.lessons.forEach(id => lessonOrder.push(id))));

  function lessonChars(L) {
    if (!L || !L.script || L.script === "all") return [];
    const out = [];
    (L.rows || []).forEach(r => (D.kana.rows[r] || []).forEach(c => { if (c) out.push(L.script === "kata" ? u.toKata(c[0]) : c[0]); }));
    if (L.yoon) kanaList.filter(k => k.group === "yoon" && k.script === L.script).forEach(k => out.push(k.ch));
    if (L.ext) kanaList.filter(k => k.group === "ext").forEach(k => out.push(k.ch));
    return out.filter(ch => kana[ch]);
  }
  function lessonWords(L) {
    if (L.words) return L.words.filter(id => vocab[id]);
    if (lessonVocab[L.id]) return u.uniq(lessonVocab[L.id]).filter(id => vocab[id]);
    return u.uniq(lessonChars(L).map(ch => kana[ch].ex).filter(id => id && vocab[id]));
  }
  const lessonKanji = L => kanjiList.filter(k => k.lesson === L.id);
  const lessonGrammar = L => grammarList.filter(g => g.lesson === L.id);
  /* Phạm vi của bài kiểm tra tổng hợp bảng chữ */
  function scopeItems(scope) {
    const ks = kanaList.filter(k => scope === "all" || k.script === scope);
    const ws = vocabList.filter(w => w.set === "kana" && (scope === "all" || w.script === scope));
    return {kana: ks, words: ws};
  }
  /* Phạm vi theo danh sách bài (dùng cho kiểm tra chương và thi thử N5) */
  function lessonsScope(ids) {
    const Ls = ids.map(id => lessons[id]).filter(Boolean);
    return {words: u.uniq(Ls.flatMap(lessonWords)).map(id => vocab[id]), kanji: Ls.flatMap(lessonKanji), grammar: Ls.flatMap(lessonGrammar),
      exercises: Ls.flatMap(L => (L.exercises || []).map((e, i) => ({e, L, i})))};
  }
  const stageOf = id => D.stages.find(s => s.id === id);
  const chapterOf = L => { const s = stageOf(L.stage); return s && s.chapters.find(c => c.id === L.chapter); };
  const item = id => !id ? null : id.startsWith("kana:") ? kana[id.slice(5)] : id.startsWith("kanji:") ? kanji[id.slice(6)] : id.startsWith("gram:") ? grammar[id.slice(5)] : vocab[id];
  const label = it => !it ? "?" : it.type === "word" ? it.jp + (it.jp !== it.reading ? "（" + it.reading + "）" : "") : it.type === "kanji" ? it.ch + " " + it.hv : it.type === "grammar" ? u.plain(it.title) : it.ch;
  const say = it => !it ? "" : it.type === "word" ? it.reading : (it.type === "kanji" || it.type === "grammar") ? it.say : it.ch;

  return {kana, kanaList, vocab, vocabList, kanji, kanjiList, grammar, grammarList, lessons, lessonOrder, lessonChars, lessonWords, lessonKanji, lessonGrammar,
    scopeItems, lessonsScope, stageOf, chapterOf, item, label, say,
    stages: D.stages, packs: D.packs, tutor: D.tutor, confusables: D.kana.confusables};
})();
