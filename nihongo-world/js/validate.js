/* Kiểm tra chất lượng dữ liệu: trùng mã, thiếu trường, liên kết sai, đáp án không hợp lệ.
   Chạy khi khởi động (ghi ra console) và trong Hồ sơ → Kiểm tra dữ liệu. */
JP.validate = function () {
  const C = JP.C, D = JP.data, u = JP.u, E = [], W = [];
  const err = m => E.push(m), warn = m => W.push(m);

  /* Kana */
  const chars = C.kanaList.map(k => k.ch);
  const dupK = chars.filter((c, i) => chars.indexOf(c) !== i); if (dupK.length) err("Kana trùng: " + dupK.join(" "));
  C.kanaList.forEach(k => {
    if (!k.ro) err(`Kana ${k.ch} thiếu romaji`);
    if (!JP.write.hasData(k.ch)) warn(`Kana ${k.ch} chưa có dữ liệu thứ tự nét`);
    if (k.ex && !C.vocab[k.ex]) err(`Kana ${k.ch} trỏ tới từ ví dụ không tồn tại: ${k.ex}`);
    if (!k.ex && k.group !== "yoon" && !(D.kana.rare || {})[k.ch]) warn(`Kana ${k.ch} chưa có từ ví dụ`);
  });
  Object.keys(D.kana.examples).forEach(ch => { if (!C.kana[ch]) err(`Ví dụ cho chữ không có trong bảng: ${ch}`); });
  C.confusables.forEach(g => g.chars.forEach(c => { if (!C.kana[c]) err(`Cặp dễ nhầm có chữ không tồn tại: ${c}`); }));

  /* Từ vựng */
  const LV = ["N5", "N4", "N3", "N2", "N1", "Khác"];
  const ids = C.vocabList.map(w => w.id);
  const dupV = ids.filter((c, i) => ids.indexOf(c) !== i); if (dupV.length) err("Mã từ trùng: " + dupV.join(", "));
  C.vocabList.forEach(w => {
    const at = `Từ ${w.id || "(dòng " + w.line + ")"}`;
    if (w.fields !== 12) err(`${at}: có ${w.fields} trường, cần 12`);
    ["id", "jp", "reading", "ro", "vi", "pos", "level", "use"].forEach(f => { if (!w[f]) err(`${at}: thiếu trường ${f}`); });
    ["jp", "ro", "vi"].forEach(f => { if (!w.ex[f]) err(`${at}: ví dụ thiếu ${f}`); });
    if (!LV.includes(w.level)) err(`${at}: cấp độ không hợp lệ "${w.level}"`);
    if (!/^[぀-ヿー]+$/.test(w.reading)) err(`${at}: cách đọc phải là kana: ${w.reading}`);
    if (/[A-Z]/.test(w.ro)) warn(`${at}: romaji có chữ hoa`);
    w.rel.forEach(r => { if (!C.vocab[r]) err(`${at}: từ liên quan không tồn tại: ${r}`); });
    if (w.verify) warn(`${at}: cấp độ cần kiểm chứng (${w.level}?)`);
  });

  /* Giáo trình */
  const lids = D.lessons.map(l => l.id);
  const dupL = lids.filter((c, i) => lids.indexOf(c) !== i); if (dupL.length) err("Mã bài trùng: " + dupL.join(", "));
  C.lessonOrder.forEach(id => { if (!C.lessons[id]) err(`Chương học trỏ tới bài không tồn tại: ${id}`); });
  lids.forEach(id => { if (!C.lessonOrder.includes(id)) err(`Bài ${id} không nằm trong chương nào`); });
  const BT = ["p", "list", "tip", "warn", "ex", "table", "dialog", "kana", "pairs", "reading", "listen"];
  D.lessons.forEach(L => {
    const at = `Bài ${L.id}`;
    ["title", "stage", "chapter", "kind"].forEach(f => { if (!L[f]) err(`${at}: thiếu ${f}`); });
    if (!L.goals || !L.goals.length) err(`${at}: thiếu mục tiêu`);
    if (!C.stageOf(L.stage)) err(`${at}: giai đoạn không tồn tại`);
    else if (!C.chapterOf(L)) err(`${at}: chương không tồn tại`);
    (L.prereq || []).forEach(p => { if (!C.lessons[p]) err(`${at}: bài tiên quyết không tồn tại: ${p}`); });
    (L.blocks || []).forEach((b, i) => { if (!BT.includes(b.t)) err(`${at}: khối ${i} có loại lạ "${b.t}"`); });
    if (!L.blocks || !L.blocks.length) err(`${at}: không có nội dung`);
    (L.words || []).forEach(w => { if (!C.vocab[w]) err(`${at}: từ không tồn tại ${w}`); });
    if ((L.kind === "kana" || L.kind === "review") && !C.lessonChars(L).length) err(`${at}: không có chữ nào để học`);
    if (L.kind === "test" && L.test && L.test.lessons) L.test.lessons.forEach(id => { if (!C.lessons[id]) err(`${at}: bài trong phạm vi kiểm tra không tồn tại: ${id}`); });
    else if (L.kind === "test" && (!L.test || !["hira", "kata", "all"].includes(L.test.scope))) err(`${at}: phạm vi kiểm tra không hợp lệ`);
    if (L.kind === "n5" && (!C.lessonWords(L).length || !C.lessonGrammar(L).length)) err(`${at}: thiếu từ vựng hoặc ngữ pháp`);
    if ((L.kind === "reading" || L.kind === "listening") && !(L.exercises || []).length) err(`${at}: thiếu bài tập`);
    if (L.kind === "intro" && !(L.exercises || []).length) err(`${at}: bài nhập môn thiếu bài tập`);
    (L.exercises || []).forEach((x, i) => {
      const q = `${at} câu ${i + 1}`;
      if (!x.q) err(`${q}: thiếu câu hỏi`);
      if (!Array.isArray(x.opts) || x.opts.length < 2) err(`${q}: cần ít nhất 2 lựa chọn`);
      else if (new Set(x.opts).size !== x.opts.length) err(`${q}: lựa chọn bị trùng`);
      if (!(Number.isInteger(x.a) && x.a >= 0 && x.opts && x.a < x.opts.length)) err(`${q}: đáp án không hợp lệ`);
      if (!x.why) err(`${q}: thiếu giải thích`);
    });
    if (L.pass !== undefined && !(L.pass > 0 && L.pass <= 1)) err(`${at}: tỉ lệ đạt không hợp lệ`);
  });

  /* Ngữ pháp, furigana, từ gắn vào bài */
  const braces = s => /[{}]/.test(u.plain(s));
  const gids = C.grammarList.map(g => g.key); gids.filter((c, i) => gids.indexOf(c) !== i).forEach(c => err("Mã ngữ pháp trùng: " + c));
  C.grammarList.forEach(g => {
    const at = "Ngữ pháp " + g.key;
    if (!C.lessons[g.lesson] || !g.title || !g.meaning || !g.explain || !g.ex.length || !(g.quiz || []).length) err(at + ": thiếu dữ liệu");
    g.ex.forEach(x => { if (!x.jp || !x.ro || !x.vi || braces(x.jp)) err(at + ": ví dụ lỗi " + x.jp); });
    (g.quiz || []).forEach((x, i) => { if (!x.q || !x.why || !(x.a >= 0 && x.a < x.opts.length) || new Set(x.opts).size !== x.opts.length || x.opts.concat(x.show || "").some(braces)) err(`${at} câu ${i + 1} không hợp lệ`); });
  });
  C.vocabList.forEach(w => { if (braces(w.ex.raw || "") || braces(w.jp)) err(`Từ ${w.id}: furigana sai cú pháp`); });
  (D.vocabN5 || []).join("\n").split("\n").filter(l => l.startsWith("#")).forEach(l => l.split(/\s+/).filter(r => r.startsWith("@")).forEach(r => { if (!C.vocab[r.slice(1)]) err("Bài N5 trỏ tới từ không tồn tại: " + r); }));
  const jps = {}; C.vocabList.forEach(w => { const k = w.jp + "|" + w.reading; if (jps[k]) warn(`Từ trùng chữ và cách đọc: ${jps[k]} và ${w.id}`); jps[k] = w.id; });

  /* Kanji và dữ liệu trò chơi */
  C.kanjiList.forEach(k => {
    if (k.fields !== 7 || !k.hv || !k.vi || !k.ex.length || k.ex.some(e => !e.w || !e.r || !e.vi)) err(`Kanji ${k.ch}: thiếu trường`);
    if (!JP.write.hasData(k.ch)) warn(`Kanji ${k.ch} chưa có dữ liệu thứ tự nét`);
  });
  (D.kanjiSimilar || []).forEach(g => g[0].forEach(c => { if (!C.kanji[c]) err(`Nhóm Kanji giống nhau có chữ không tồn tại: ${c}`); }));
  (D.dialogs || []).forEach((d, i) => { if (!d.q || !d.lines.length || new Set(d.opts).size !== d.opts.length || d.opts.length < 2) err(`Hội thoại ${i + 1} không hợp lệ`); });
  [(D.dialogs || []).map(d => d.id), (D.replies || []).map(r => r[6])].forEach(ids => { if (ids.some(x => !x) || new Set(ids).size !== ids.length) err("Hội thoại hoặc câu phản xạ thiếu mã hoặc trùng mã"); });
  (D.replies || []).forEach((r, i) => { if (r.length !== 7 || new Set([r[2], r[4], r[5]]).size !== 3) err(`Câu phản xạ ${i + 1} không hợp lệ`); });
  (D.pairs || []).forEach((p, i) => { if (p.length !== 3 || !D.pairKinds[p[0]] || p.slice(1).some(s => s.split("|").length !== 3)) err(`Cặp âm ${i + 1} không hợp lệ`); });

  /* Mốc bảo toàn: không từ nào trong 414 từ gốc được mất hoặc đổi ID */
  (D.vocabBaseline || []).forEach(id => { if (!C.vocab[id]) err(`Mất từ vựng gốc hoặc đổi ID: ${id}`); });

  /* Hình minh họa: phải trỏ tới từ có thật và tên tệp hợp lệ */
  Object.entries(D.vocabImages || {}).forEach(([id, code]) => { if (!C.vocab[id] || !/^[0-9a-f-]+$/.test(code)) err(`Hình minh họa sai: ${id} → ${code}`); });

  /* Tệp thu âm: phải có nguồn, giấy phép và khóa đúng dạng */
  Object.entries(D.audio || {}).forEach(([key, r]) => {
    const s = (D.audioSources || {})[r.source];
    if (!/^audio\/[\w./-]+\.(mp3|m4a|ogg|opus|aac|wav)$/.test(r.file || "") || r.file.includes("..")) err(`Âm thanh "${key}": đường dẫn tệp không hợp lệ`);
    if (!s || !s.name || !s.license || !s.url) err(`Âm thanh "${key}": thiếu nguồn hoặc giấy phép`);
    if (JP.speech.audioKey(key) !== key) err(`Âm thanh "${key}": khóa còn dấu câu hoặc khoảng trắng`);
  });

  /* Gia sư */
  const known = ["trinh_do", "bai_hoc"];
  D.tutor.prompts.forEach(p => {
    const keys = (p.fields || []).map(f => f.key).concat(known);
    (p.body.match(/{{(\w+)}}/g) || []).forEach(m => { const k = m.slice(2, -2); if (!keys.includes(k)) err(`Prompt ${p.id}: chỗ trống {{${k}}} không có ô nhập`); });
  });

  /* Bài đọc và hội thoại tình huống */
  const seen = new Set();
  const KANJI = /[\u4E00-\u9FFF\u3005]/, RUBY = /\{([^:{}]+):([^{}]+)\}/g;
  const furi = (at, s) => {
    if (KANJI.test(String(s).replace(RUBY, ""))) err(`${at}: có chữ Hán chưa kèm cách đọc`);
    for (const m of String(s).matchAll(RUBY)) if (!/^[\u3041-\u30FF]+$/.test(m[2])) err(`${at}: cách đọc "${m[2]}" không phải kana`);
  };
  const skill = (x, text) => {
    const at = "Nội dung " + x.id;
    if (seen.has(x.id)) err(at + ": trùng mã"); seen.add(x.id);
    if (!C.lessons[x.lesson]) err(at + ": bài liên quan không tồn tại");
    if (!x.qs || !x.qs.length) err(at + ": không có câu hỏi");
    (x.qs || []).forEach(q => {
      const opts = q.slice(1, 4);
      if (q.length !== 5 || new Set(opts).size !== 3 || opts.some(o => !o)) err(`${at}: câu "${q[0]}" cần 3 lựa chọn khác nhau và dẫn chứng`);
      else if (!u.plain(text).includes(q[4])) err(`${at}: dẫn chứng "${q[4]}" không có trong bài`);
    });
  };
  (D.reading || []).forEach(r => { skill(r, r.text); furi("Nội dung " + r.id, r.text); if (!r.vi || !r.title) err("Nội dung " + r.id + ": thiếu tiêu đề hoặc bản dịch"); });
  (D.talks || []).forEach(t => { skill(t, t.lines.map(l => l[1]).join("\n")); t.lines.forEach(l => { furi("Nội dung " + t.id, l[1]); if (!l[0] || !l[2]) err("Nội dung " + t.id + ": câu thiếu vai hoặc bản dịch"); }); if (!t.ctx || !t.polite) err("Nội dung " + t.id + ": thiếu bối cảnh hoặc ghi chú lịch sự"); });
  (D.listening || []).forEach(t => { skill(t, t.lines.map(l => l[1]).join("\n")); t.lines.forEach(l => { furi("Nội dung " + t.id, l[1]); if (!l[2]) err("Nội dung " + t.id + ": câu thiếu bản dịch"); }); });
  (D.verbs || []).forEach(v => { if (v.length !== 8 || [1, 2, 3, 4, 5].some(i => !/^[\u3041-\u3096\u30FC]+$/.test(v[i]))) err("Động từ " + v[0] + ": thiếu hoặc sai dạng"); });
  (D.adjectives || []).forEach(a => { if (a.length !== 7 || [1, 2, 3, 4].some(i => !/^[\u3041-\u3096|]+$/.test(a[i]))) err("Tính từ " + a[0] + ": thiếu hoặc sai dạng"); });
  C.vocabList.filter(w => w.id.startsWith("n5x-")).forEach(w => { if (/[\u4E00-\u9FFF\u3005]/.test(String(w.ex.raw).replace(/\{[^:{}]+:[^{}]+\}/g, ""))) err(`Từ ${w.id}: ví dụ có chữ Hán chưa kèm cách đọc`); if (/[^\x00-\x7F]/.test(w.ro + w.ex.ro)) err(`Từ ${w.id}: romaji còn ký tự chưa chuyển`); });
  if (D.radicals) C.kanjiList.forEach(k => { const n = D.radicals[k.ch]; if (!n || n < 1 || n > 214) err(`Kanji ${k.ch}: thiếu bộ thủ`); else if (!(D.radicalNames || {})[n]) err(`Bộ thủ ${n}: thiếu tên`); });
  C.grammarList.forEach(g => { if (g.form && !Array.isArray(g.form)) err("Ngữ pháp " + g.key + ": công thức phải là danh sách"); });
  (D.cloze || []).forEach((x, i) => { if (x.length !== 5 || new Set(x.slice(1)).size !== 4 || x[0].split("＿").length !== 2) err("Câu điền từ thi thử " + i + ": cần một chỗ trống và 4 lựa chọn khác nhau"); });
  if ((D.reading || D.talks) && !(D.contentReview && D.contentReview.status)) err("Thiếu trạng thái rà soát cho nội dung mới");

  return {errors: E, warnings: W, stats: {kana: C.kanaList.length, words: C.vocabList.length, kanji: C.kanjiList.length, grammar: C.grammarList.length, lessons: D.lessons.length,
    exercises: D.lessons.reduce((n, l) => n + (l.exercises || []).length, 0), prompts: D.tutor.prompts.length}};
};
