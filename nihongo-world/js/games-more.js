/* Thử thách Kanji, Sắp xếp câu, Nghe hội thoại, Phản xạ trả lời; trang thống kê và gợi ý hằng ngày. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, G = JP.GC, H = JP.games;
  const canHear = () => JP.speech.status().ok;

  /* ================= NỘI DUNG ================= */
  const weakOf = type => JP.srs.weak(40).map(C.item).filter(it => it && it.type === type);
  /* Kanji đang học cộng thêm 8 chữ mới tiếp theo trong thứ tự bài */
  function kanjiItems(scope) {
    if (scope === "weak") return weakOf("kanji");
    if (scope === "similar") return u.uniq((JP.data.kanjiSimilar || []).flatMap(g => g[0])).map(ch => C.kanji[ch]).filter(Boolean);
    const learned = C.kanjiList.filter(k => JP.srs.card(k.id));
    return learned.concat(C.kanjiList.filter(k => !JP.srs.card(k.id)).slice(0, 8));
  }
  const tokens = w => (w.ex.jp || "").trim().split(/\s+/);
  const sentences = scope => (scope === "weak" ? weakOf("word") : scope === "n5" ? G.pool("n5") : C.vocabList.filter(w => w.set === "kana" && G.scriptOfWord(w) === scope)).filter(w => tokens(w).length >= 3);
  /* Mã cố định theo nội dung (không theo thứ tự), để lịch sử không lệch khi thêm bớt dữ liệu */
  const dialogs = () => (JP.data.dialogs || []).map(d => Object.assign({}, d, {id: "dlg:" + d.id, type: "dialog"}));
  const replies = () => (JP.data.replies || []).map(r => ({id: "rep:" + r[6], type: "reply", r}));
  const talkLabel = id => { const d = dialogs().find(x => x.id === id); if (d) return "Hội thoại: " + d.lines[0][1]; const r = replies().find(x => x.id === id); return r ? "Phản xạ: " + r.r[0] : null; };

  function kanjiQ(k, st) {
    const group = (JP.data.kanjiSimilar || []).find(g => g[0].includes(k.ch));
    const ex = u.sample(k.ex, 1)[0];
    const info = `${k.ch} (${k.hv}) – ${k.vi}. On: ${k.on.join("、") || "—"}; Kun: ${k.kun.join("、") || "—"}. Ví dụ: ${k.ex.slice(0, 2).map(e => `${e.w} (${e.r}) ${e.vi}`).join("; ")}${k.verify ? ". Cấp độ N5 của chữ này cần kiểm chứng. " + k.refNote.replace(/\.$/, "") : ""}`;
    const base = {item: k, answer: info, noWhy: true, quiet: true};
    const others = n => u.sample(C.kanjiList.filter(x => x.ch !== k.ch), n);
    if (st.scope === "similar" && group) return Object.assign(base, {skill: "recog", type: "choice", ask: "Chọn đúng chữ có nghĩa này", vi: `${k.hv} – ${k.vi}`, opts: u.shuffle(group[0]), right: k.ch, note: group[1], say: ex ? ex.r : ""});
    const skills = ["recog", "meaning", "read"].concat(canHear() ? ["listen"] : []);
    const skill = !JP.srs.card(k.id) && st.mode === "new" ? "recog" : G.pickSkill(st.idx, k.id, skills);
    if (skill === "read" && ex) {
      const word = {id: k.id, type: "word", jp: ex.w, reading: ex.r, ro: "", vi: ex.vi};
      return Object.assign(base, {item: word, key: k.id, skill, type: "ja", readings: G.readingsOf(ex.w, ex.r), quiet: false, ask: `Từ này đọc thế nào? Gõ romaji hoặc kana (nghĩa: ${ex.vi})`, show: ex.w, say: ex.r, hint: `Bắt đầu bằng “${ex.r[0]}”`});
    }
    if (skill === "listen" && ex) {
      const wrong = u.sample(C.kanjiList.flatMap(x => x.ex).filter(e => e.r !== ex.r && !e.w.includes(k.ch)), 3);
      return Object.assign(base, {skill, type: "choice", ask: "Nghe rồi chọn từ bạn nghe được", opts: u.shuffle([ex, ...wrong]).map(e => e.w), right: ex.w, say: ex.r});
    }
    if (skill === "meaning") {
      /* Phương án là nghĩa tiếng Việt, không lặp nhau */
      const meanings = u.sample(u.uniq(C.kanjiList.map(x => x.vi).filter(v => v !== k.vi)), 3);
      return Object.assign(base, {skill, type: "choice", ask: "Chữ này nghĩa là gì?", show: k.ch, opts: u.shuffle([k.vi, ...meanings]), right: k.vi, say: ex ? ex.r : ""});
    }
    const near = group ? group[0].filter(c => c !== k.ch).map(c => C.kanji[c]).filter(Boolean) : [];
    const ds = near.concat(others(4).filter(x => !near.includes(x))).slice(0, 3);
    return Object.assign(base, {skill: "recog", type: "choice", ask: "Chọn chữ Kanji có nghĩa", vi: `${k.hv} – ${k.vi}`, opts: u.shuffle([k, ...ds]).map(x => x.ch), right: k.ch, say: ex ? ex.r : ""});
  }
  function orderQ(w) {
    const parts = tokens(w);
    let mix = u.shuffle(parts); if (mix.join() === parts.join()) mix = parts.slice().reverse();
    return {item: w, skill: "use", type: "tiles", sep: " ", noWhy: true, freeOrder: true, ask: "Xếp các cụm thành câu", vi: w.ex.vi, parts, tiles: mix, say: w.ex.say || w.ex.jp, quiet: true,
      answer: `${w.ex.jp} – ${w.ex.vi.replace(/\.$/, "")}`, note: "Đáp án theo thứ tự của câu mẫu. " + (w.use || ""), hint: "Động từ hoặc です thường đứng cuối câu."};
  }
  function dialogQ(d) {
    return {item: d, recordId: d.id, skill: "listen", type: "choice", ask: d.q, say: d.lines.map(l => l[1]).join(" "), opts: u.shuffle(d.opts), right: d.opts[0], noWhy: true,
      answer: "Đáp án: " + d.opts[0], note: d.lines.map(l => `${l[0]}: ${l[1]} (${l[2]})`).join("  ")};
  }
  function replyQ(it) {
    const [q, qvi, ok, okvi, w1, w2] = it.r;
    return {item: it, recordId: it.id, skill: "talk", type: "choice", ask: "Chọn câu đáp phù hợp", show: q, long: true, say: q, quiet: false, opts: u.shuffle([ok, w1, w2]), right: ok, noWhy: true, limit: 12,
      answer: `${q} (${qvi}) → ${ok} (${okvi})`};
  }

  Object.assign(H.GAMES, {
    kanji: {name: "Thử thách Kanji", glyph: "漢", desc: "Nhận mặt chữ, nghĩa, cách đọc trong từ thật, phân biệt chữ giống nhau.", stage: 4, noScript: true,
      scopes: [["learn", "Đang học + 8 chữ mới"], ["similar", "Chữ giống nhau"], ["weak", "Mục hay sai"]],
      howto: "105 chữ Kanji trong bộ N5. Âm On, Kun được học qua từ ví dụ.", items: kanjiItems, make: kanjiQ},
    order: {name: "Sắp xếp câu", glyph: "並", desc: "Xếp các cụm từ thành câu đúng theo nghĩa tiếng Việt.", stage: 3,
      scopes: [["hira", "Câu Hiragana"], ["kata", "Câu có từ Katakana"], ["n5", "Câu N5"], ["weak", "Mục hay sai"]],
      howto: "Ví dụ: “Trời đang mưa” → あめが ／ ふって ／ います。", items: sentences, make: orderQ},
    dialog: {name: "Nghe hội thoại", glyph: "会", desc: "Nghe đoạn hội thoại ngắn rồi trả lời câu hỏi.", stage: 4, noScript: true, voice: true,
      scopes: [["all", "Hội thoại nhập môn"]], howto: "Giọng máy đọc cả hai vai. Lời thoại và bản dịch hiện sau khi trả lời.", items: dialogs, make: dialogQ},
    reply: {name: "Phản xạ trả lời", glyph: "答", desc: "Đọc hoặc nghe một câu, chọn ngay câu đáp phù hợp.", stage: 4, noScript: true,
      scopes: [["all", "Câu giao tiếp"]], howto: "Ví dụ: ただいま → おかえりなさい. Chế độ Thử thách giới hạn thời gian mỗi câu.", items: replies, make: replyQ}
  });

  /* ================= GỢI Ý HẰNG NGÀY ================= */
  const TRAINS = {rain: ["read", "meaning", "write"], build: ["write"], listen: ["listen"], fill: ["use"], order: ["use"], kanji: ["recog", "meaning"], dialog: ["listen"], reply: ["talk"]};
  function skillStats(idx) {
    const out = {}; Object.keys(G.SKILLS).forEach(k => out[k] = {n: 0, ok: 0, items: 0, mastered: 0});
    Object.values(idx).forEach(item => Object.entries(item).forEach(([k, s]) => { const o = out[k]; o.n += s.n; o.ok += s.ok; o.items++; if (s.mastered) o.mastered++; }));
    return out;
  }
  function suggest() {
    const sk = skillStats(G.skillIndex()), due = JP.srs.due().length;
    const weak = k => sk[k].n ? 1 - sk[k].ok / (sk[k].n + 1) : 0.6;
    const open = id => {
      const g = H.GAMES[id];
      if (H.gateOf(id) || (g.voice && !canHear())) return false;
      const scope = g.noScript ? g.scopes[0][0] : G.unlocked("hira") ? "hira" : G.unlocked("kata") ? "kata" : "";
      return !!scope && H.itemsOf(id, scope).length > 0;
    };
    const ranked = Object.keys(TRAINS).filter(open).map(id => {
      const best = TRAINS[id].slice().sort((a, b) => weak(b) - weak(a))[0];
      return {id, skill: best, score: weak(best) + (id === "rain" && due ? 1 : 0)};
    }).sort((a, b) => b.score - a.score);
    const picked = [];
    ranked.forEach(r => { if (picked.length < 3 && !picked.some(p => p.skill === r.skill)) picked.push(r); });
    return picked.map(r => ({id: r.id, why: r.id === "rain" && due ? `${due} mục đến hạn ôn` : sk[r.skill].n ? `Kỹ năng “${G.SKILLS[r.skill]}” đang đúng ${u.pct(sk[r.skill].ok, sk[r.skill].n)}%` : `Chưa luyện kỹ năng “${G.SKILLS[r.skill]}”`}));
  }

  /* ================= THỐNG KÊ ================= */
  /* "Đã thuộc": mọi kỹ năng đã luyện đều không sai ở lần gần nhất và các kỹ năng cốt lõi đạt chuẩn tự nhớ cách 7 ngày */
  function isMastered(it, s) {
    if (!it || !s || Object.values(s).some(x => !x.lastOk)) return false;
    const m = k => !!(s[k] && s[k].mastered);
    if (it.type === "word") return m("read") && m("meaning") && (m("write") || m("listen") || m("use"));
    if (it.type === "kanji") return m("meaning") && m("read");
    if (it.type === "grammar") return m("use");
    return (m("read") || m("recog")) && (m("listen") || m("write"));
  }
  function retention(answers, days) {
    const last = {}; let n = 0, ok = 0;
    answers.forEach(e => { if (!e.item) return; if (last[e.item] && e.t - last[e.item] >= days * u.DAY) { n++; if (e.ok) ok++; } last[e.item] = e.t; });
    return {n, ok};
  }
  function talkSection(answers) {
    const list = answers.filter(e => e.item && talkLabel(e.item));
    const total = dialogs().length + replies().length, seen = u.uniq(list.map(e => e.item)).length, ok = list.filter(e => e.ok).length;
    const wrong = {}; list.forEach(e => { if (!e.ok) wrong[e.item] = (wrong[e.item] || 0) + 1; });
    const top = Object.entries(wrong).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return `<section class="card" id="talkStats"><h2>Hội thoại và phản xạ</h2><p class="small">${seen}/${total} tình huống đã luyện · ${list.length ? `đúng ${u.pct(ok, list.length)}% trong ${list.length} lượt` : "chưa có lượt nào"}</p>
      ${top.map(([id, n]) => `<div class="lvl-row"><span class="jp">${u.esc(talkLabel(id))}</span><b class="num">sai ${n} lần</b></div>`).join("")}</section>`;
  }
  function stats(root) {
    JP.timer.set(null);
    const answers = S.events.filter(e => e.act === "answer").sort((a, b) => a.t - b.t);
    const idx = G.skillIndex(), sk = skillStats(idx), okN = answers.filter(e => e.ok).length;
    const ids = u.uniq(answers.map(e => e.item).filter(id => id && C.item(id)));
    const words = ids.filter(id => C.item(id).type === "word").length;
    const mastered = ids.filter(id => isMastered(C.item(id), idx[id]));
    const wrong = {}; answers.forEach(e => { if (!e.ok && e.item && C.item(e.item)) wrong[e.item] = (wrong[e.item] || 0) + 1; });
    const top = Object.entries(wrong).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const card = (v, l) => `<div class="stat-card"><b class="num">${v}</b><span>${l}</span></div>`;
    const keep = d => { const r = retention(answers, d); return card(r.n ? u.pct(r.ok, r.n) + "%" : "–", `đúng khi ôn lại sau ${d} ngày trở lên${r.n ? ` (${r.n} lượt)` : " – chưa đủ dữ liệu"}`); };
    const level = (name, list) => { const p = list.filter(x => ids.includes(x.id)).length, m = list.filter(x => mastered.includes(x.id)).length;
      return `<div class="lvl-row"><span>${name}</span><div class="progress"><i style="width:${u.pct(p, list.length)}%"></i></div><span class="small num">${p}/${list.length} đã luyện · ${m} đã thuộc</span></div>`; };
    const names = list => list.length ? `<div class="row wrap">${list.slice(0, 40).map(id => `<span class="chip jp">${u.esc(C.label(C.item(id)))}</span>`).join("")}</div>` : `<p class="muted small">Chưa có.</p>`;
    root.innerHTML = `<nav class="crumb"><a href="#practice">Luyện tập</a> › <a href="#games">Trò chơi</a> › Thống kê</nav>
      <header class="page-head">${JP.mascot.side("study")}<h1>Thống kê luyện tập</h1></header>
      <p class="muted small">Tính từ mọi câu trả lời trong trò chơi, bài tập và ôn tập. Tốc độ và điểm số không được dùng để xác định đã thuộc.</p>
      <div class="stat-grid">${card(words, "từ đã luyện")}${card(ids.length, "mục đã luyện (chữ, từ, Kanji, mẫu câu)")}${card(answers.length ? u.pct(okN, answers.length) + "%" : "–", "tỉ lệ trả lời đúng")}${card(answers.length - okN, "lần trả lời sai")}${keep(7)}${keep(30)}</div>
      <section class="card"><h2>Kỹ năng</h2>${Object.entries(G.SKILLS).map(([k, l]) => { const s = sk[k], p = u.pct(s.ok, s.n);
        const tag = s.n < 10 ? "chưa đủ dữ liệu" : p >= 80 ? "mạnh" : p < 60 ? "yếu" : "trung bình";
        return `<div class="lvl-row"><span>${l}</span><div class="progress"><i style="width:${p}%"></i></div><span class="small num">${s.n ? `${p}% · ${s.n} câu · ` : ""}${tag}</span></div>`; }).join("")}</section>
      ${talkSection(answers)}
      <section class="card"><h2>Nội dung thường sai</h2>${top.length ? top.map(([id, n]) => `<div class="lvl-row"><span class="jp">${u.esc(C.label(C.item(id)))}</span><b class="num">${n} lần</b></div>`).join("") : `<p class="muted small">Chưa có.</p>`}</section>
      <section class="card"><h2>Đã thuộc (${mastered.length})</h2><p class="muted small">Phải tự nhớ đúng, không gợi ý, ở hai lần cách nhau từ 7 ngày, ở nhiều kỹ năng. Nhớ nghĩa thôi chưa tính.</p>${names(mastered)}
        <h2>Chưa thuộc (${ids.length - mastered.length})</h2>${names(ids.filter(id => !mastered.includes(id)))}</section>
      <section class="card"><h2>Tiến độ theo cấp độ</h2>${level("Bảng chữ", C.kanaList)}${level("Từ vựng N5", C.vocabList.filter(w => w.level === "N5"))}${level("Kanji N5", C.kanjiList)}${level("Từ vựng N4", C.vocabList.filter(w => w.level === "N4"))}
        ${level("Ngữ pháp N5", C.grammarList)}<p class="muted small">Nội dung N3–N1 chưa có. Danh sách cấp độ chỉ để tham khảo.</p></section>`;
  }
  H.stats = stats; H.suggest = suggest; H.isMastered = isMastered; H.retention = retention;
})();
