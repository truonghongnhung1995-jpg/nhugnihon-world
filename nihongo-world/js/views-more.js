/* Chia động từ, tính từ; dịch Việt–Nhật; đề viết; tra cứu chung; gợi ý hôm nay và phân tích học tập. */
JP.more = (() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui, D = JP.data;

  /* ----- Chia động từ, tính từ ----- */
  const VF = {masu: ["thể ます", 2], te: ["thể て", 3], nai: ["thể ない", 4], ta: ["thể た (quá khứ)", 5]};
  const AF = {neg: ["phủ định", 2], past: ["quá khứ", 3], pneg: ["phủ định quá khứ", 4]};
  const typed = v => u.normJa(/[぀-ヿ一-龯]/.test(v) ? v : JP.GC.romaToKana(v.trim().toLowerCase(), false));
  function drillQ(kind, word, form) {
    const list = kind === "v" ? D.verbs : D.adjectives, F = (kind === "v" ? VF : AF)[form], x = list.find(i => i[0] === word);
    if (!x || !F) return null;
    const forms = x[F[1]].split("|");
    return {kind: "type", skill: "grammar", itemId: null, src: "drill:" + kind + ":" + word + ":" + form + "#0", ask: `Chia sang ${F[0]}: ${x[1]} (${kind === "v" ? x[6] + ", động từ nhóm " + x[7] : x[5] + ", tính từ đuôi " + x[6]})`,
      big: x[0] === x[1] ? x[0] : `{${x[0]}:${x[1]}}`, ph: "Gõ kana hoặc romaji", norm: typed, accept: forms.map(f => u.normJa(f)), answer: forms.join(" hoặc "),
      explain: () => `${x[1]} → ${forms.join(" / ")}`};
  }
  function drill(kind, form, n = 10) {
    const list = kind === "v" ? D.verbs : D.adjectives, forms = Object.keys(kind === "v" ? VF : AF);
    return u.sample(list, n).map(x => drillQ(kind, x[0], form || u.sample(forms, 1)[0]));
  }
  function question(src) {
    let m = /^drill:([va]):([^:]+):(\w+)#0$/.exec(src); if (m) return drillQ(m[1], m[2], m[3]);
    m = /^translate:([^#]+)#0$/.exec(src); const w = m && C.vocab[m[1]]; if (!w) return null;
    return {kind: "type", how: "apply", skill: "write", itemId: null, src, ask: "Dịch sang tiếng Nhật (đúng theo câu mẫu đã học)", bigVi: w.ex.vi, ph: "Gõ kana hoặc romaji",
      norm: v => isJa(v) ? clean(v) : roKey(v),
      accept: accepted(w).ja.concat(accepted(w).ro), answer: u.plain(w.ex.raw || w.ex.jp) + " (" + w.ex.ro + ")", explain: () => `Câu mẫu: ${u.plain(w.ex.raw || w.ex.jp)} – ${w.ex.ro}`};
  }
  JP.views.drill = (root, id) => {
    const [kind, form] = (id || "").split("-");
    if (kind === "v" || kind === "a") {
      root.innerHTML = `<nav class="crumb"><a href="#drill">Chia từ</a> › ${kind === "v" ? "Động từ" : "Tính từ"}</nav><div id="qz"></div>`;
      return JP.quiz.run(u.$("#qz", root), {questions: drill(kind, form), title: "Chia từ", timeKind: "practice", src: "drill", again: () => JP.views.drill(root, id), back: () => { location.hash = "#drill"; }, backLabel: "Chọn dạng khác"});
    }
    JP.timer.set(null);
    const group = (k, F, title) => `<h2 class="sub-h">${title}</h2><div class="row wrap">${Object.entries(F).map(([f, [l]]) => `<a class="btn" href="#drill/${k}-${f}">${l}</a>`).join("")}<a class="btn primary" href="#drill/${k}">Trộn</a></div>`;
    root.innerHTML = `<header class="page-head">${JP.mascot.side("write")}<h1>Chia động từ, tính từ</h1></header><p class="muted small">Tự gõ dạng đã chia. ${D.verbs.length} động từ, ${D.adjectives.length} tính từ.</p>
      ${group("v", VF, "Động từ")}${group("a", AF, "Tính từ")}
      <details class="card"><summary><b>Bảng động từ</b></summary><div class="table-wrap"><table><thead><tr><th>Từ điển</th><th>ます</th><th>て</th><th>ない</th><th>た</th></tr></thead><tbody>${D.verbs.map(v => `<tr><td class="jp">${u.esc(v[0])}<br><small class="muted">${u.esc(v[6])}</small></td>${[2, 3, 4, 5].map(i => `<td class="jp">${v[i]}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
  };

  /* ----- Dịch và viết ----- */
  const clean = s => u.normJa(s);
  const pool = () => C.vocabList.filter(w => w.ex && w.ex.vi && w.ex.ro && [...clean(u.yomi(w.ex.say || w.ex.raw || w.ex.jp))].length <= 14);
  /* Cách viết tương đương được chấp nhận: bỏ chủ ngữ (わたしは, ぼくは), じゃ = では, ないです = ありません, あまり = あんまり,
     mỗi từ viết bằng chữ Hán hoặc kana tùy ý, romaji "wa/ha", "o/wo". Cách nói khác nữa thì người học tự đối chiếu. */
  const roKey = s => u.normRo(s).replace(/[.,!?。、]/g, "").replace(/wo/g, "o");
  /* Mọi cách trộn chữ Hán và kana theo từng đoạn furigana (tối đa 64 cách) */
  function mixed(raw) {
    let out = [""];
    String(raw).split(/(\{[^{}:]+:[^{}]+\})/).forEach(p => {
      const m = /^\{([^{}:]+):([^{}]+)\}$/.exec(p), opts = m ? [m[2], m[1]] : [p];
      out = out.length * opts.length > 64 ? out.map(s => s + opts[0]) : out.flatMap(s => opts.map(o => s + o));
    });
    return out;
  }
  function accepted(w) {
    const raw = w.ex.raw || w.ex.jp;
    const ja = u.uniq([clean(u.yomi(w.ex.say || raw)), clean(u.plain(raw))].concat(mixed(raw).map(clean))), ro = [roKey(w.ex.ro)];
    const grow = (list, rules) => { rules.forEach(f => list.slice().forEach(s => { const t = f(s); if (t && !list.includes(t)) list.push(t); })); return list; };
    return {ja: grow(ja, [s => s.replace(/^(わたしは|私は|ぼくは|僕は)/, ""), s => s.replace(/では(?=ありません|ない)/, "じゃ"), s => s.replace(/じゃ(?=ありません|ない)/, "では"),
        s => s.replace(/(じゃ|では|く)ありません/, "$1ないです"), s => s.replace(/(じゃ|では|く)ないです/, "$1ありません"), s => s.replace(/あまり/, "あんまり")]),
      ro: grow(ro, [s => s.replace(/^(watashi|boku)(wa|ha)/, ""), s => s.replace(/dewa(?=arimasen|nai)/, "ja"), s => s.replace(/ja(?=arimasen|nai)/, "dewa"),
        s => s.replace(/(ja|dewa|ku)arimasen/, "$1naidesu"), s => s.replace(/(ja|dewa|ku)naidesu/, "$1arimasen"), s => s.replace(/amari/, "anmari")])};
  }
  const isJa = v => /[぀-ヿ一-龯]/.test(v);
  const matches = (v, w) => { const a = accepted(w); return isJa(v) ? a.ja.includes(clean(v)) : a.ro.includes(roKey(v)); };
  JP.views.compose = (root, id) => {
    if (id === "translate") return translate(root);
    const p = D.compose.find(x => x[0] === id);
    if (p) {
      JP.timer.set("practice");
      root.innerHTML = `<nav class="crumb"><a href="#compose">Dịch và viết</a> › ${u.esc(p[1])}</nav><header class="page-head"><h1>${u.esc(p[1])}</h1></header><p>${u.esc(p[2])}</p>
        <textarea id="cpText" class="jp" lang="ja" rows="5" aria-label="Bài viết của bạn" placeholder="Viết bằng tiếng Nhật"></textarea>
        <div class="row wrap"><button class="btn primary" id="cpShow">Xem bài mẫu để đối chiếu</button><button class="btn" id="cpSave">Lưu bài viết</button></div>
        <section class="card" id="cpModel" hidden><h2>Bài mẫu</h2><p class="sk-text jp" lang="ja">${u.ruby(p[3])}</p><p class="muted">${u.esc(p[4])}</p><p class="small">Có nhiều cách viết đúng. App không chấm điểm bài tự viết; chưa được người bản ngữ rà soát.</p></section>`;
      u.$("#cpShow", root).onclick = () => { u.$("#cpModel", root).hidden = false; };
      u.$("#cpSave", root).onclick = async () => { const t = u.$("#cpText", root).value.trim(); if (!t) return u.toast("Chưa có nội dung."); await S.addNote({title: "Bài viết: " + p[1], body: t, prompt: "compose:" + p[0]}); S.log({act: "compose", item: p[0], ok: true}); u.toast("Đã lưu. Xem lại trong Gia sư AI → câu trả lời đã lưu."); };
      return;
    }
    JP.timer.set(null);
    root.innerHTML = `<header class="page-head">${JP.mascot.side("write")}<h1>Dịch và viết</h1></header>
      <div class="sk-list"><a class="card sk-row" href="#compose/translate"><span class="sk-g jp">訳</span><span class="sk-t"><b>Dịch Việt – Nhật</b><small class="muted">Gõ câu tiếng Nhật, đối chiếu với câu mẫu</small></span></a>
      ${D.compose.map(x => `<a class="card sk-row" href="#compose/${x[0]}"><span class="sk-g jp">書</span><span class="sk-t"><b>${u.esc(x[1])}</b><small class="muted">${u.esc(x[2])}</small></span></a>`).join("")}</div>`;
  };
  function translate(root) {
    JP.timer.set("practice");
    const known = pool().filter(w => JP.srs.card(w.id)), list = u.sample(known.length >= 8 ? known : pool(), 8);
    let i = 0, good = 0;
    const step = () => {
      const w = list[i];
      if (!w) { root.innerHTML = `<div class="card quiz-result"><div class="result-pig">${JP.mascot.svg("done", {size: 120})}</div><h2>Xong ${list.length} câu</h2><p>Khớp hoặc tự đánh giá đúng: ${good}/${list.length}</p><a class="btn primary" href="#compose">Về Dịch và viết</a></div>`; return; }
      root.innerHTML = `<nav class="crumb"><a href="#compose">Dịch và viết</a> › Câu ${i + 1}/${list.length}</nav><div class="q-card"><p class="q-ask">Dịch sang tiếng Nhật</p><div class="q-vi">${u.esc(w.ex.vi)}</div>
        <form class="typein" id="trForm"><input id="trIn" class="jp" autocomplete="off" aria-label="Câu tiếng Nhật của bạn" placeholder="Gõ kana hoặc romaji"><button class="btn primary">Kiểm tra</button></form><div id="trFb" aria-live="polite"></div></div>`;
      const inp = u.$("#trIn", root); inp.focus();
      u.$("#trForm", root).onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim(); if (!v || inp.disabled) return; inp.disabled = true;
        const exact = matches(v, w), box = u.$("#trFb", root);
        const done = ok => {
          if (ok) good++;
          S.answer(null, ok, "write", "translate:" + w.id + "#0", Object.assign({noSrs: true, how: "apply"}, exact ? null : {mode: "recog"}, ok ? null : {m: {ask: "Dịch: " + w.ex.vi, show: w.ex.vi, picked: v.slice(0, 200), correct: u.plain(w.ex.raw || w.ex.jp), why: w.ex.ro, kind: "self"}}));
          i++; step();
        };
        box.innerHTML = `<p class="${exact ? "ok-text" : ""}">${exact ? "Khớp câu mẫu." : "Khác câu mẫu. Tiếng Nhật có thể có nhiều cách nói; hãy tự đối chiếu."}</p><p class="sk-text jp" lang="ja">${u.ruby(w.ex.raw || w.ex.jp)}</p><p class="muted small">${u.esc(w.ex.ro)}</p>
          <div class="row wrap">${exact ? `<button class="btn primary" id="trOk">Câu tiếp</button>` : `<button class="btn primary" id="trOk">Câu của tôi cũng đúng</button><button class="btn" id="trNo">Tôi viết sai</button>`}</div>`;
        u.$("#trOk", box).onclick = () => done(true); const no = u.$("#trNo", box); if (no) no.onclick = () => done(false);
      };
    };
    step();
  }

  /* ----- Shadowing: nghe mẫu từng câu, đọc theo, ghi âm và nghe lại. Bản ghi chỉ nằm trong trang, không gửi đi, không chấm điểm. ----- */
  let rec = null, stream = null, mineUrl = "";
  function stopRec() { try { if (rec && rec.state !== "inactive") rec.stop(); } catch (e) {} if (stream) stream.getTracks().forEach(t => t.stop()); rec = null; stream = null; }
  const dropAudio = () => { if (mineUrl) URL.revokeObjectURL(mineUrl); mineUrl = ""; };
  window.addEventListener("hashchange", () => { stopRec(); dropAudio(); });
  JP.views.shadow = (root, id) => {
    stopRec(); dropAudio();
    const list = JP.skills.listenings().filter(x => x.group === "Tình huống" || x.group === "Hội thoại trong bài học");
    const x = list.find(y => y.id === id);
    if (!x) {
      JP.timer.set(null);
      root.innerHTML = `<header class="page-head">${JP.mascot.side("listen")}<h1>Shadowing</h1></header><p class="muted small">Nghe một câu rồi đọc đuổi theo, ghi âm và so với mẫu. App không chấm điểm phát âm. Câu hội thoại đọc bằng giọng máy.</p>
        <div class="sk-list">${list.map(y => `<a class="card sk-row" href="#shadow/${y.id}"><span class="sk-g jp">声</span><span class="sk-t"><b>${u.esc(y.title)}</b><small class="muted">${y.lines.length} câu</small></span></a>`).join("")}</div>`;
      return;
    }
    JP.timer.set("practice");
    const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    let i = 0;
    const draw = () => {
      stopRec(); dropAudio();
      const l = x.lines[i];
      root.innerHTML = `<nav class="crumb"><a href="#shadow">Shadowing</a> › ${u.esc(x.title)}</nav>
        <section class="card"><p class="eyebrow">Câu ${i + 1}/${x.lines.length}</p><p class="sk-text jp" lang="ja">${u.ruby(l[1])}</p><p class="muted">${u.esc(l[2])}</p>
          <div class="row wrap"><button class="btn primary" id="shPlay">${JP.ICON_SPK} Nghe mẫu</button><button class="btn" id="shSlow">Nghe chậm</button></div>
          <div class="row wrap">${canRec ? `<button class="btn" id="shRec">● Ghi âm</button>` : ""}<button class="btn ghost" id="shMine" disabled>Nghe giọng tôi</button></div>
          <p class="muted small" id="shMsg" aria-live="polite">${canRec ? "" : "Trình duyệt này không ghi âm được. Bạn vẫn nghe mẫu và đọc theo được."}</p>
          <div class="row wrap"><button class="btn ghost" id="shPrev" ${i ? "" : "disabled"}>Câu trước</button><button class="btn primary" id="shNext">${i + 1 < x.lines.length ? "Câu tiếp" : "Xong"}</button></div></section>`;
      const msg = t => { const p = u.$("#shMsg", root); if (p) p.textContent = t; };
      u.$("#shPlay", root).onclick = () => JP.speech.speak(l[1], 0.9);
      u.$("#shSlow", root).onclick = () => JP.speech.speak(l[1], 0.65);
      const b = u.$("#shRec", root);
      if (b) b.onclick = async () => {
        if (rec && rec.state === "recording") { rec.stop(); return; }
        try { stream = await navigator.mediaDevices.getUserMedia({audio: true}); } catch (e) { msg("Không dùng được micro (chưa được cho phép hoặc không có). Bạn vẫn đọc theo mẫu được."); return; }
        const chunks = []; rec = new MediaRecorder(stream);
        rec.ondataavailable = e => chunks.push(e.data);
        rec.onstop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); if (!document.body.contains(b)) return; dropAudio(); mineUrl = URL.createObjectURL(new Blob(chunks, {type: chunks[0] ? chunks[0].type : "audio/webm"})); u.$("#shMine", root).disabled = false; b.textContent = "● Ghi lại"; msg("Đã ghi. Nghe lại rồi so với mẫu."); };
        rec.start(); b.textContent = "■ Dừng ghi"; msg("Đang ghi âm…");
      };
      u.$("#shMine", root).onclick = () => { if (mineUrl) new Audio(mineUrl).play(); };
      u.$("#shPrev", root).onclick = () => { i--; draw(); };
      u.$("#shNext", root).onclick = () => { if (i + 1 < x.lines.length) { i++; draw(); } else { S.log({act: "speak", item: "shadow:" + x.id, ok: true, unit: "shadow"}); location.hash = "#shadow"; } };
    };
    draw();
  };

  /* ----- Tra cứu chung (chỉ trong dữ liệu của app) ----- */
  const fold = s => u.toHira(String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").replace(/đ/g, "d"));
  const rank = (q, fields) => { let best = 0; fields.forEach(f => { const t = fold(f); if (!t) return; if (t === q) best = Math.max(best, 3); else if (t.startsWith(q)) best = Math.max(best, 2); else if (t.includes(q)) best = Math.max(best, 1); }); return best; };
  function search(text) {
    const q = fold(text.trim()); if (!q) return null;
    const top = (list, fields) => list.map(x => [rank(q, fields(x)), x]).filter(r => r[0]).sort((a, b) => b[0] - a[0]).slice(0, 20).map(r => r[1]);
    return {words: top(C.vocabList, w => [w.jp, w.reading, w.ro, ...String(w.vi).split(/[,;()]/).map(s => s.trim())]),
      kanji: top(C.kanjiList, k => [k.ch, k.vi, k.hv, ...k.on, ...k.kun]),
      grammar: top(C.grammarList, g => [u.plain(g.title), g.meaning, g.ro]),
      kana: top(C.kanaList, k => [k.ch, k.ro])};
  }
  let last = "";
  JP.views.search = root => {
    JP.timer.set(null);
    root.innerHTML = `<header class="page-head">${JP.mascot.side("study")}<h1>Tra cứu</h1></header><div class="search"><input id="sq" type="search" value="${u.esc(last)}" placeholder="Chữ Nhật, romaji hoặc tiếng Việt" aria-label="Tra cứu"></div>
      <p class="muted small">Chỉ tìm trong dữ liệu của app (không phải từ điển đầy đủ). Dùng được offline. Xem kết quả không tạo thẻ ôn.</p><div id="sRes"></div>`;
    const item = (attr, glyph, title, sub) => `<${attr.startsWith("href") ? "a" : "button type='button'"} class="card sk-row" ${attr}><span class="sk-g jp" lang="ja">${u.esc(glyph)}</span><span class="sk-t"><b>${u.esc(title)}</b><small class="muted">${u.esc(sub)}</small></span></${attr.startsWith("href") ? "a" : "button"}>`;
    const draw = () => {
      const box = u.$("#sRes", root), r = search(last);
      if (!r) { box.innerHTML = ""; return; }
      const part = (h, a) => a.length ? `<h2 class="sub-h">${h}</h2><div class="sk-list">${a.join("")}</div>` : "";
      box.innerHTML = part("Từ vựng", r.words.map(w => item(`href="#word/${w.id}"`, [...w.jp][0], w.jp + " · " + w.reading, w.vi)))
        + part("Kanji", r.kanji.map(k => item(`data-skj="${u.esc(k.ch)}"`, k.ch, k.vi, "Hán Việt: " + k.hv)))
        + part("Ngữ pháp", r.grammar.map(g => item(`href="#lesson/${g.lesson}"`, "法", u.plain(g.title), g.meaning)))
        + part("Kana", r.kana.map(k => item(`data-skn="${u.esc(k.ch)}"`, k.ch, k.ro, k.script === "hira" ? "Hiragana" : "Katakana")))
        || JP.mascot.empty("think", "Không tìm thấy trong dữ liệu của app.");
      u.$$("[data-skj]", box).forEach(b => b.onclick = () => ui.kanjiDetail(C.kanji[b.dataset.skj]));
      u.$$("[data-skn]", box).forEach(b => b.onclick = () => ui.kanaDetail(C.kana[b.dataset.skn]));
    };
    u.$("#sq", root).oninput = e => { last = e.target.value; draw(); };
    draw();
  };

  /* ----- Trang gom nhóm cho thanh điều hướng ----- */
  const hubRow = ([href, g, title, sub]) => `<a class="card sk-row" href="${href}"><span class="sk-g jp" aria-hidden="true">${g}</span><span class="sk-t"><b>${u.esc(title)}</b><small class="muted">${u.esc(sub)}</small></span></a>`;
  const hubHead = (pose, title) => `<header class="page-head">${JP.mascot.side(pose)}<h1>${title}</h1></header>`;
  JP.views.study = root => {
    JP.timer.set(null);
    const next = ui.nextLesson();
    root.innerHTML = `${hubHead("study", "Học")}<div class="sk-list">${hubRow(["#path", "道", "Lộ trình", next ? "Bài tiếp theo: " + next.title : "Các chặng học"])}</div><h2 class="sub-h">Thư viện kiến thức</h2>
      <div class="bt-grid">${[["#kana", "あ", "Bảng chữ", "Hiragana, Katakana"], ["#vocab/kanji", "字", "Kanji", C.kanjiList.length + " chữ"], ["#vocab", "語", "Từ vựng", C.vocabList.length + " từ"], ["#vocab/grammar", "法", "Ngữ pháp", C.grammarList.length + " mẫu"], ["#search", "索", "Tra cứu", "Trong dữ liệu app"], ["#talk", "会", "Hội thoại", D.talks.length + " tình huống"]].map(([href, glyph, name, desc], i) => JP.tiles.big({href, glyph, name, desc, color: i}, i)).join("")}</div><div class="sk-list">${hubRow(["#topic", "題", "Từ vựng theo chủ đề", "Từ mở rộng, nối với bài học"])}</div>`;
  };
  JP.views.ontap = root => {
    JP.timer.set(null);
    const due = JP.srs.due().length;
    root.innerHTML = `${hubHead("review", "Ôn tập")}<div class="sk-list">${[["#review", "再", "Cần ôn hôm nay", due ? due + " mục đến hạn" : "Chưa có mục đến hạn"], ["#memory", "忆", "Memory Lab", "Năng lực nhiều chiều, ôn theo bộ lọc"], ["#mistakes", "直", "Sổ tay lỗi sai", JP.mistakes.count("open") + " cần sửa · " + JP.mistakes.count("fixing") + " đang sửa"], ["#practice/weak", "弱", "Mục hay sai", "Luyện riêng"], ["#vocab/review", "語", "Ôn từ vựng", "Lịch ôn và flashcard"], ["#drill", "活", "Chia động từ, tính từ", "Tự gõ dạng đã chia"], ["#profile", "統", "Thống kê và lịch ôn", "Tiến độ, 7 ngày tới"]].map(hubRow).join("")}</div>`;
  };
  JP.views.me = root => {
    JP.timer.set(null);
    root.innerHTML = `${hubHead("wave", "Tôi")}<div class="sk-list">${[["#profile", "私", "Hồ sơ", "Thống kê, tiến độ"], ["#map", "図", "Bản đồ kiến thức", "Giáo trình, mức thành thạo, sẵn sàng thi"], ["#profile/settings", "設", "Cài đặt", "Giao diện, giọng đọc, mục tiêu"], ["#profile/data", "雲", "Đồng bộ và dữ liệu", "Sao lưu, khôi phục, offline"], ["#profile/audio", "音", "Âm thanh", "Giọng đọc, tải để nghe offline"], ["#tutor", "師", "Gia sư AI", "Prompt cho chatbot bên ngoài"], ["#profile/about", "解", "Giới thiệu", "Phiên bản, nguồn, giấy phép"]].map(hubRow).join("")}</div>`;
  };

  /* ----- Gợi ý hôm nay ----- */
  const GO = {listen: "#listen", reading: "#read", grammar: "#practice/grammar", kanji: "#practice/kanji", vocab: "#vocab/learn", recog: "#practice/recog", read: "#practice/recog", write: "#practice/write", speak: "#talk"};
  function weakest() {
    const by = {};
    S.events.filter(e => e.act === "answer" && e.skill && GO[e.skill]).slice(-300).forEach(e => { const s = by[e.skill] || (by[e.skill] = [0, 0]); s[1]++; if (e.ok) s[0]++; });
    const r = Object.entries(by).filter(([, s]) => s[1] >= 10).map(([k, s]) => ({k, p: s[0] / s[1], n: s[1]})).sort((a, b) => a.p - b.p)[0];
    return r && r.p < 0.85 ? r : null;
  }
  function advice() {
    const out = [], due = JP.srs.due().length, open = JP.mistakes.count("open"), w = weakest();
    if (due) out.push({href: "#review", g: "再", t: `Ôn ${due} mục đến hạn`, s: due > 30 ? "Đang tồn nhiều: nên ôn trước, giảm học mới hôm nay" : "Ôn trước khi học mới"});
    if (open) out.push({href: "#mistakes", g: "直", t: `Sửa ${open} lỗi sai`, s: "Đúng ở 2 ngày khác nhau mới tính là khắc phục"});
    if (w) out.push({href: GO[w.k], g: "弱", t: `Luyện kỹ năng yếu: ${JP.SKILL[w.k] || w.k}`, s: `${Math.round(w.p * 100)}% đúng trong ${w.n} câu gần đây`});
    return out;
  }
  /* Dạng trả lời của một lượt: nhận diện (chọn đáp án), tự nhớ (tự gõ, tự viết), ghép, vận dụng (dịch, đặt câu), tự đánh giá, có gợi ý */
  const HOW = [["recog", "Nhận diện (chọn đáp án)"], ["build", "Ghép chữ, ghép câu"], ["recall", "Tự nhớ (tự gõ, tự viết)"], ["apply", "Vận dụng (dịch câu)"], ["self", "Tự đánh giá"], ["hint", "Có gợi ý"]];
  const howOf = e => e.hint ? "hint" : e.how || (e.mode === "recog" ? "recog" : e.mode === "recall" ? "recall" : e.q !== undefined ? "self" : "");
  function byHow(list) {
    const by = {}; list.slice(-500).forEach(e => { const k = howOf(e); if (!k) return; const s = by[k] || (by[k] = {ok: 0, n: 0}); s.n++; if (e.ok) s.ok++; });
    return HOW.filter(([k]) => by[k]).map(([k, label]) => ({k, label, n: by[k].n, p: u.pct(by[k].ok, by[k].n)}));
  }

  /* ----- Phân tích ----- */
  function analysis(now = Date.now()) {
    const ans = S.events.filter(e => e.act === "answer");
    const weeks = [3, 2, 1, 0].map(w => { const to = u.startOfDay(now) + u.DAY - w * 7 * u.DAY, a = ans.filter(e => e.t < to && e.t >= to - 7 * u.DAY); return {n: a.length, p: a.length >= 5 ? u.pct(a.filter(e => e.ok).length, a.length) : null}; });
    const rv = ans.filter(e => e.k === "review").slice(-200);
    const forecast = Array.from({length: 7}, () => 0), start = u.startOfDay(now);
    JP.srs.cards().forEach(c => { const d = Math.max(0, Math.floor((c.due - start) / u.DAY)); if (d < 7) forecast[d]++; });
    return {weeks, retention: rv.length >= 10 ? {p: u.pct(rv.filter(e => e.ok).length, rv.length), n: rv.length} : null, forecast, how: byHow(ans)};
  }
  function analysisHTML() {
    const a = analysis(), max = Math.max(1, ...a.forecast);
    const bars = (vals, labels, texts) => `<div class="an-bars">${vals.map((v, i) => `<div><span class="num small">${texts[i]}</span><i style="height:${Math.round(v * 70)}px"></i><small class="muted">${labels[i]}</small></div>`).join("")}</div>`;
    return `<section class="card"><h2>Tỉ lệ đúng 4 tuần gần đây</h2>${a.weeks.some(w => w.p !== null) ? bars(a.weeks.map(w => (w.p || 0) / 100), ["3 tuần trước", "2 tuần trước", "Tuần trước", "7 ngày này"], a.weeks.map(w => w.p === null ? "–" : w.p + "%")) : `<p class="muted small">Chưa đủ dữ liệu (cần ít nhất 5 câu trong một tuần).</p>`}</section>
      <section class="card"><h2>Nhớ được khi ôn</h2>${a.retention ? `<p><b class="num">${a.retention.p}%</b> <span class="muted small">trên ${a.retention.n} lượt ôn chính thức gần nhất</span></p>` : `<p class="muted small">Chưa đủ dữ liệu (cần 10 lượt ôn chính thức).</p>`}</section>
      <section class="card"><h2>Theo cách trả lời</h2>${a.how.length ? a.how.map(h => `<div class="lvl-row"><span>${h.label}</span><div class="progress"><i style="width:${h.p}%"></i></div><span class="small num">${h.p}% · ${h.n} câu</span></div>`).join("") + `<p class="muted small">Chọn đúng đáp án chưa có nghĩa là tự nhớ được. Tính trên 500 lượt gần nhất.</p>` : `<p class="muted small">Chưa có dữ liệu.</p>`}</section>
      <section class="card"><h2>Mục đến hạn 7 ngày tới</h2>${bars(a.forecast.map(n => n / max), ["Nay", "+1", "+2", "+3", "+4", "+5", "+6"], a.forecast)}<p class="muted small">Hôm nay gồm cả mục quá hạn.</p></section>`;
  }

  const home = JP.views.home;
  /* Gợi ý trong ngày đã gộp vào Kế hoạch hôm nay (js/coach.js); trang chủ chỉ thêm ô tra cứu */
  const searchRow = `<section class="adv"><a class="card sk-row" href="#search"><span class="sk-g jp">索</span><span class="sk-t"><b>Tra cứu</b><small class="muted">Từ, Kanji, ngữ pháp, Kana</small></span></a></section>`;
  JP.views.home = (root, ...rest) => { home(root, ...rest); const at = root.querySelector("#coach"); if (at) at.insertAdjacentHTML("afterend", searchRow); else root.insertAdjacentHTML("beforeend", searchRow); };
  const profile = JP.views.profile;
  JP.views.profile = (root, tab) => {
    profile(root, tab);
    if (tab && tab !== "overview") return;
    const b = root.querySelector("#pBody"); if (!b) return;
    const add = () => { if (!b.querySelector(".an-bars, .an-wrap")) b.insertAdjacentHTML("beforeend", `<div class="an-wrap">${analysisHTML()}</div>`); };
    add();
    b.addEventListener("click", e => { if (e.target.closest("[data-r]")) setTimeout(add); });
  };

  return {drill, drillQ, question, search, advice, analysis, byHow, matches, accepted, pool};
})();
