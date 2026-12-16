/* Nền chung cho trò chơi: kỹ năng, điều phối nội dung, mở khóa, bộ gõ kana, chấm đáp án.
   Không có kho dữ liệu riêng: trình độ từng kỹ năng được tính từ lịch sử trả lời (JP.S.events),
   lịch ôn vẫn là thẻ SRS sẵn có. */
JP.GC = (() => {
  const u = JP.u, C = JP.C, S = JP.S;

  /* ----- Các kỹ năng ----- */
  const SKILLS = {recog: "Nhận mặt chữ", read: "Nhớ cách đọc", meaning: "Nhớ nghĩa", listen: "Nghe hiểu", write: "Viết", use: "Dùng trong câu", talk: "Phản xạ giao tiếp"};
  const MAP = {recog: "recog", kanji: "recog", read: "read", vocab: "meaning", meaning: "meaning", listen: "listen", write: "write", grammar: "use", use: "use", talk: "talk"};

  /* Trạng thái kỹ năng của mọi mục: id → kỹ năng → {n, ok, wrong, lastOk, since, mastered}
     "Đã thuộc" = sau lần sai gần nhất, tự nhớ đúng (không gợi ý) ở hai thời điểm cách nhau từ 7 ngày. */
  function skillIndex() {
    const idx = {};
    S.events.filter(e => e.act === "answer" && e.item && MAP[e.skill]).sort((a, b) => a.t - b.t).forEach(e => {
      const item = idx[e.item] || (idx[e.item] = {});
      const s = item[MAP[e.skill]] || (item[MAP[e.skill]] = {n: 0, ok: 0, wrong: 0, lastOk: true, since: 0, mastered: false});
      s.n++; s.lastOk = !!e.ok;
      if (!e.ok) { s.wrong++; s.since = 0; s.mastered = false; return; }
      s.ok++;
      if (e.mode === "recall" && !e.hint) { if (!s.since) s.since = e.t; else if (e.t - s.since >= 7 * u.DAY) s.mastered = true; }
    });
    return idx;
  }
  const weakness = s => !s ? 0.6 : s.mastered ? 0 : !s.lastOk ? 1 : 1 - s.ok / (s.n + 1);
  /* Chọn kỹ năng nên luyện nhất của một mục trong số các kỹ năng trò chơi hỗ trợ */
  function pickSkill(idx, id, skills) {
    const st = idx[id] || {};
    return u.shuffle(skills).sort((a, b) => weakness(st[b]) - weakness(st[a]))[0];
  }

  /* ----- Điều phối: đến hạn → hay sai → chưa chắc → mới học → duy trì ----- */
  const TIERS = ["Đến hạn ôn", "Hay sai", "Chưa chắc", "Mới học", "Duy trì"];
  function tier(id, idx, now = Date.now()) {
    const c = JP.srs.card(id);
    if (!c) { const h = Object.values(idx[id] || {}); return !h.length ? 3 : h.some(s => !s.lastOk) ? 1 : h.every(s => s.mastered) ? 4 : 2; } /* không có thẻ ôn: xếp theo lịch sử */
    if (c.due <= now) return 0;
    if ((c.wrong >= 2 && c.wrong / (c.wrong + c.right) >= 0.3) || Object.values(idx[id] || {}).some(s => !s.lastOk)) return 1;
    if (c.iv >= 7) return 4;
    return now - (c.seen || 0) < 3 * u.DAY ? 3 : 2;
  }
  /* Trả về tối đa n mục theo thứ tự ưu tiên; trong cùng nhóm thì xáo trộn */
  function pick(items, n, idx = skillIndex()) {
    return u.shuffle(items).map(it => [tier(it.id, idx), it]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  }

  /* ----- Phạm vi và mở khóa theo bài đã học ----- */
  const scriptOfWord = w => u.isKata(w.reading) ? "kata" : "hira";
  const scriptLessons = sc => C.lessonOrder.map(id => C.lessons[id]).filter(L => L && L.script === sc);
  /* Phạm vi N5: từ của các bài N5 đã bắt đầu (Học tự do: mọi bài) */
  const n5Lessons = () => C.lessonOrder.map(id => C.lessons[id]).filter(L => L && L.stage === "s2" && L.kind === "n5");
  const n5Words = () => {
    const Ls = n5Lessons().filter(L => S.settings.mode === "free" || S.lesson(L.id));
    return [...new Set(Ls.flatMap(C.lessonWords))].map(id => C.vocab[id]).concat(C.vocabList.filter(w => w.set === "n5" && JP.srs.card(w.id))).filter((w, i, a) => a.indexOf(w) === i);
  };
  const unlocked = sc => S.settings.mode === "free" || sc === "weak" || (sc === "n5" ? n5Words().length > 0 :
    scriptLessons(sc).some(L => S.lesson(L.id)) || C.kanaList.some(k => k.script === sc && JP.srs.card(k.id)));
  const firstLesson = sc => sc === "n5" ? n5Lessons()[0] : scriptLessons(sc).find(L => C.lessonChars(L).length);
  function pool(scope) {
    if (scope === "n5") return n5Words();
    if (scope === "weak") return JP.srs.weak(30).map(C.item).filter(it => it && (it.type === "word" || (it.script && C.kana[it.ch])));
    const Ls = S.settings.mode === "free" ? scriptLessons(scope) : scriptLessons(scope).filter(L => S.lesson(L.id));
    const items = [];
    Ls.forEach(L => { C.lessonChars(L).forEach(ch => items.push(C.kana[ch])); C.lessonWords(L).forEach(id => items.push(C.vocab[id])); });
    C.kanaList.filter(k => k.script === scope && k.group !== "ext" && JP.srs.card(k.id)).forEach(k => items.push(k));
    C.vocabList.filter(w => scriptOfWord(w) === scope && JP.srs.card(w.id)).forEach(w => items.push(w));
    const L = firstLesson(scope);
    if (L && items.length < 8) { C.lessonChars(L).forEach(ch => items.push(C.kana[ch])); C.lessonWords(L).forEach(id => items.push(C.vocab[id])); }
    return [...new Map(items.filter(Boolean).map(it => [it.id, it])).values()];
  }
  /* Chữ đã học của một bảng: bài đã bắt đầu hoặc chữ đã có thẻ ôn (Học tự do: cả bảng).
     Chưa học gì thì lấy chữ của bài đầu. Dùng để chọn phương án nhiễu. */
  function learnedChars(sc) {
    if (S.settings.mode === "free") return C.kanaList.filter(k => k.script === sc).map(k => k.ch);
    const set = new Set(scriptLessons(sc).filter(L => S.lesson(L.id)).flatMap(C.lessonChars));
    C.kanaList.filter(k => k.script === sc && JP.srs.card(k.id)).forEach(k => set.add(k.ch));
    if (!set.size) { const L = firstLesson(sc); if (L) C.lessonChars(L).forEach(ch => set.add(ch)); }
    return [...set];
  }
  /* Mọi chữ trong cách đọc đã học chưa (bỏ qua âm ngắt, trường âm, chữ nhỏ) */
  const readable = reading => { const sc = u.isKata(reading) ? "kata" : "hira", have = new Set(learnedChars(sc).join("")); return [...reading].every(ch => /[っッーゃゅょャュョァィゥェォ]/.test(ch) || have.has(ch)); };
  /* Từ đã học trong phạm vi đang chơi */
  const scopeWords = scope => (scope === "weak" ? ["hira", "kata", "n5"].flatMap(s => s === "n5" || unlocked(s) ? pool(s) : []) : pool(scope)).filter(it => it.type === "word");
  /* Các cách đọc được chấp nhận của một từ Kanji (một số từ có hai cách đọc thông dụng) */
  /* Cách đọc khác cũng đúng với cùng cách viết và cùng nghĩa đang hỏi (từ ví dụ của Kanji) */
  const READ_ALT = {"何": ["なに", "なん"], "四": ["よん", "し", "よ"], "七": ["なな", "しち"], "九": ["きゅう", "く"], "十": ["じゅう", "とお"],
    "日本": ["にほん", "にっぽん"], "日本人": ["にほんじん", "にっぽんじん"], "今日": ["きょう", "こんにち"], "毎年": ["まいとし", "まいねん"]};
  const readingsOf = (written, reading) => [...new Set([reading].concat(READ_ALT[written] || []))];
  /* Câu hỏi cách đọc: nhận romaji hoặc kana; chép lại chữ Kanji không được tính */
  const hasKanjiChar = s => /[一-龯々]/.test(s);
  const readMatch = (input, readings) => !hasKanjiChar(input) && readings.some(r => jaMatch(input, {jp: "", ro: "", reading: r}));
  /* Thêm từ cho đủ 8 khi bài đang học quá ít: chỉ lấy từ gồm toàn chữ đã học, ưu tiên từ ngắn */
  function padReadable(words, scope, ok) {
    if (words.length >= 8 || scope === "weak" || scope === "n5") return words;
    const have = new Set(words.map(w => w.id));
    C.vocabList.filter(w => !have.has(w.id) && ok(w) && scriptOfWord(w) === scope && readable(w.reading))
      .sort((a, b) => a.reading.length - b.reading.length).slice(0, 8 - words.length).forEach(w => words.push(w));
    return words;
  }
  /* Từ để xếp chữ: cần ít nhất 2 nhịp và mọi chữ trong từ đã học */
  function wordPool(scope) {
    const ok = w => w.type === "word" && JP.gen.morae(w.reading).length >= 2;
    return padReadable(pool(scope).filter(w => ok(w) && readable(w.reading)), scope, ok);
  }

  /* ----- Bộ gõ: romaji → hiragana ----- */
  const R2K = {};
  C.kanaList.filter(k => k.script === "hira").forEach(k => { if (!R2K[k.ro]) R2K[k.ro] = k.ch; });
  Object.assign(R2K, {ji: "じ", zu: "ず", di: "ぢ", du: "づ", wo: "を", o: "お", si: "し", ti: "ち", tu: "つ", hu: "ふ", zi: "じ",
    sya: "しゃ", syu: "しゅ", syo: "しょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ", zya: "じゃ", zyu: "じゅ", zyo: "じょ",
    "-": "ー"});
  /* Âm mở rộng chỉ có trong Katakana (fa, ti, she…): ưu tiên khi đang gõ từ Katakana */
  const EXT = {};
  C.kanaList.filter(k => k.group === "ext").forEach(k => { if (!EXT[k.ro]) EXT[k.ro] = u.toHira(k.ch); });
  function romaToKana(input, kata) {
    const map = kata ? Object.assign({}, R2K, EXT) : R2K;
    const s = String(input).toLowerCase().normalize("NFKC");
    let out = "", i = 0;
    while (i < s.length) {
      const c = s[i], d = s[i + 1];
      if (c === "n" && d === "n") { out += "ん"; i += /[aiueoy]/.test(s[i + 2] || "") ? 1 : 2; continue; }
      if (c === "n" && d === "'") { out += "ん"; i += 2; continue; }
      if (c === d && /[bcdfghjkmpqrstvwz]/.test(c)) { out += "っ"; i++; continue; }
      if (c === "t" && s.substr(i + 1, 2) === "ch") { out += "っ"; i++; continue; }
      let hit = false;
      for (let len = 4; len >= 1; len--) { const k = s.substr(i, len); if (k.length === len && map[k]) { out += map[k]; i += len; hit = true; break; } }
      if (hit) continue;
      if (c === "n") { out += "ん"; i++; continue; }
      if (!/\s/.test(c)) out += c;
      i++;
    }
    return out;
  }
  /* Đưa kana về cùng dạng để so sánh: hiragana, dấu ー đổi thành nguyên âm trước nó */
  const VOWEL = {};
  C.kanaList.filter(k => k.script === "hira").forEach(k => { VOWEL[k.ch[k.ch.length - 1]] = k.ro[k.ro.length - 1]; });
  Object.assign(VOWEL, {ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o"});
  const VKANA = {a: "あ", i: "い", u: "う", e: "え", o: "お"};
  function canon(kana) {
    let out = "";
    for (const ch of u.normJa(kana)) out += ch === "ー" && out ? (VKANA[VOWEL[out[out.length - 1]]] || ch) : ch;
    return out;
  }
  const hasKana = s => /[ぁ-ヿ]/.test(s);
  /* Đáp án tiếng Nhật: gõ kana hoặc romaji đều được */
  function jaMatch(input, word) {
    const v = String(input).trim(); if (!v) return false;
    if (v === word.jp) return true;
    if (!hasKana(v) && u.normRo(v) === u.normRo(word.ro)) return true;
    return canon(hasKana(v) ? v : romaToKana(v, u.isKata(word.reading))) === canon(word.reading);
  }
  /* Từ cùng nghĩa trong kho: khi hỏi "nghĩa này viết thế nào", gõ từ nào cũng đúng */
  const SAME = [["n5-kissaten", "w-kafe"], ["n5-ban", "w-yoru"]];
  const synonyms = word => C.vocabList.filter(x => x.id !== word.id && (x.vi.toLowerCase() === word.vi.toLowerCase() || JP.gen.sameMeaning(x, word) || SAME.some(g => g.includes(x.id) && g.includes(word.id))));
  const meaningMatch = (input, word) => jaMatch(input, word) || synonyms(word).some(x => jaMatch(input, x));
  const ALT = {shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi", "di"], zu: ["du"], wo: ["o"], n: ["nn"],
    sha: ["sya"], shu: ["syu"], sho: ["syo"], cha: ["tya"], chu: ["tyu"], cho: ["tyo"], ja: ["jya", "zya"], ju: ["jyu", "zyu"], jo: ["jyo", "zyo"]};
  const roMatch = (input, kana) => [kana.ro].concat(ALT[kana.ro] || []).includes(u.normRo(input));
  /* Đáp án tiếng Việt: "ok" đúng, "noMarks" đúng nhưng thiếu/sai dấu, "" chưa khớp */
  const noMarks = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const clean = s => String(s).normalize("NFC").toLowerCase().replace(/\(.*?\)/g, " ").replace(/[.!?"'…]/g, " ").replace(/\s+/g, " ").trim();
  const bare = s => s.replace(/^(con|cái|quả|trái|cây|người|chiếc|việc|sự) /, "");
  function viMatch(input, meaning) {
    const v = clean(input); if (!v) return "";
    const vars = [clean(meaning)].concat(String(meaning).split(/[,;\/]| hoặc /).map(clean)).filter(Boolean);
    if (vars.some(m => m === v || bare(m) === bare(v))) return "ok";
    return vars.some(m => noMarks(m) === noMarks(v) || noMarks(bare(m)) === noMarks(bare(v))) ? "noMarks" : "";
  }

  /* ----- Ghi kết quả ----- */
  /* mode: "recall" tự nhớ ra, "recog" chọn/nhận ra. hint: có dùng gợi ý. */
  const record = (id, ok, skill, game, mode, hint, m) => S.answer(id, ok, skill, "game:" + game, Object.assign({game, mode, hint: !!hint}, m ? {m} : null, /^(dlg|rep):/.test(id || "") ? {noSrs: true} : null));
  const finish = (game, r) => S.log({act: "game", item: game, score: r.score, total: r.total, streak: r.streak, mode: r.mode});
  const best = game => S.events.filter(e => e.act === "game" && e.item === game && e.mode === "challenge").reduce((a, e) => ({score: Math.max(a.score, e.score || 0), streak: Math.max(a.streak, e.streak || 0)}), {score: 0, streak: 0});

  return {SKILLS, skillIndex, pickSkill, TIERS, tier, pick, unlocked, firstLesson, pool, wordPool, scriptOfWord, romaToKana, canon, jaMatch, padReadable, learnedChars, readable, scopeWords, readingsOf, readMatch, hasKanjiChar, synonyms, meaningMatch, roMatch, viMatch, record, finish, best};
})();
