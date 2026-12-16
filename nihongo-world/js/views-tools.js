/* Màn hình: Bảng chữ, Từ vựng, Luyện tập, Gia sư AI. */
(() => {
  const u = JP.u, C = JP.C, S = JP.S, ui = JP.ui;

  /* ================= BẢNG CHỮ ================= */
  let kanaScript = "hira";
  JP.views.kana = (root, sc) => {
    if (sc === "hira" || sc === "kata") kanaScript = sc;
    JP.timer.set("learn");
    const letters = C.kanaList.filter(k => k.script === kanaScript), known = letters.filter(k => JP.srs.card(k.id)).length;
    /* Bài đầu tiên chưa xong có chữ thuộc bảng đang xem */
    const lesson = C.lessonOrder.map(id => C.lessons[id]).find(L => L && !S.isDone(L.id) && C.lessonChars(L).some(ch => C.kana[ch] && C.kana[ch].script === kanaScript));
    const nextHere = JP.tiles.next({label: lesson ? (S.lesson(lesson.id) ? "Đang học" : "Bài tiếp theo") : "Đã xong", title: lesson ? lesson.title : "Bạn đã học hết bảng này", pct: u.pct(known, letters.length),
      note: `${known}/${letters.length} chữ đã học`, href: lesson ? "#lesson/" + lesson.id : "#practice/recog", btn: lesson ? (S.lesson(lesson.id) ? "Học tiếp" : "Bắt đầu") : "Luyện tập"});
    const conv = ch => kanaScript === "kata" ? u.toKata(ch) : ch;
    const cell = c => { if (!c) return `<span class="kt-cell empty"></span>`; const k = C.kana[conv(c[0])]; return `<button class="kt-cell lv-${JP.srs.level(k.id)}" data-k="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${u.esc(k.ro)}</small></button>`; };
    const D = JP.data.kana;
    const grid = rows => `<div class="kt">${rows.map(r => D.rows[r].map(cell).join("")).join("")}</div>`;
    const yo = C.kanaList.filter(k => k.group === "yoon" && k.script === kanaScript);
    root.innerHTML = `<header class="page-head">${JP.mascot.side("write")}<h1>Bảng chữ 五十音</h1>
      <div class="seg" role="group" aria-label="Loại chữ"><button data-sc="hira" aria-pressed="${kanaScript === "hira"}">Hiragana</button><button data-sc="kata" aria-pressed="${kanaScript === "kata"}">Katakana</button></div></header>
      <p class="muted">Chạm vào chữ để xem thứ tự nét, nghe và luyện viết. Màu ô cho biết mức ghi nhớ.</p>
      ${nextHere}
      <div class="legend"><span class="lv-none">Chưa học</span><span class="lv-learning">Đang học</span><span class="lv-known">Đã nhớ</span><span class="lv-master">Thành thạo</span></div>
      <h2 class="sub-h">Âm cơ bản</h2>${grid(D.seion)}
      <h2 class="sub-h">Âm đục và bán đục</h2>${grid(D.dakuon.concat(D.handakuon))}
      <h2 class="sub-h">Âm ghép</h2><div class="kt kt3">${yo.map(k => `<button class="kt-cell lv-${JP.srs.level(k.id)}" data-k="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${u.esc(k.ro)}</small></button>`).join("")}</div>
      ${kanaScript === "kata" ? `<h2 class="sub-h">Âm mở rộng (từ ngoại lai)</h2><div class="kt kt3">${C.kanaList.filter(k => k.group === "ext").map(k => `<button class="kt-cell lv-${JP.srs.level(k.id)}" data-k="${u.esc(k.ch)}"><span class="jp" lang="ja">${u.esc(k.ch)}</span><small>${u.esc(k.ro)}</small></button>`).join("")}</div>` : ""}`;
    u.$$("[data-sc]", root).forEach(b => b.onclick = () => { kanaScript = b.dataset.sc; JP.views.kana(root); });
    u.$$("[data-k]", root).forEach(b => b.onclick = () => ui.kanaDetail(C.kana[b.dataset.k]));
  };

  /* ================= TỪ VỰNG ================= */
  const VT = [["", "Thư viện"], ["learn", "Học từ mới"], ["review", "Ôn tập"], ["me", "Của tôi"], ["kanji", "Kanji"], ["grammar", "Ngữ pháp"]];
  const POSE = {"": "review", learn: "study", review: "cheer", me: "wave", kanji: "write", grammar: "study"};
  const vocabHead = (sub, extra) => `<header class="page-head">${JP.mascot.side(POSE[sub])}<h1>${sub === "kanji" ? "Kanji" : sub === "grammar" ? "Ngữ pháp" : "Từ vựng"}</h1>${extra || ""}</header>
    <div class="tabs vtabs" role="tablist">${VT.map(([k, l]) => `<a role="tab" href="#vocab${k ? "/" + k : ""}" aria-selected="${k === sub}">${l}</a>`).join("")}</div>`;
  const n5Lessons = () => C.lessonOrder.map(id => C.lessons[id]).filter(L => L && L.stage === "s2");
  JP.views.vocab = (root, sub) => {
    if (sub === "kanji") return kanjiPage(root);
    if (sub === "grammar") return grammarPage(root);
    if (sub === "review") return JP.vocab.review(root, vocabHead("review"));
    if (sub === "learn") return JP.vocab.learnPage(root, vocabHead("learn"));
    if (sub === "session") return JP.vocab.session(root, vocabHead("learn"));
    if (sub === "me") return JP.vocab.me(root, vocabHead("me"));
    JP.vocab.library(root, vocabHead("", `<span class="muted small">${C.vocabList.length} từ</span>`)); /* js/views-vocab.js */
  };
  /* ----- Kanji ----- */
  let kq = "";
  function kanjiPage(root) {
    JP.timer.set("learn");
    root.innerHTML = `${vocabHead("kanji", `<span class="muted small">${C.kanjiList.length} chữ</span>`)}
      <p class="muted small">Kanji N5 theo bài học. Chạm vào chữ để xem nghĩa Hán Việt, âm On, âm Kun, từ ví dụ, thứ tự nét và luyện viết. Chữ có dấu * xuất hiện ở một số danh sách N5 tham khảo nhưng chưa thống nhất.</p>
      <div class="search"><input id="kq" type="search" placeholder="Tìm theo chữ, âm Hán Việt hoặc nghĩa" value="${u.esc(kq)}" aria-label="Tìm Kanji"></div>
      <div class="row between"><div class="legend"><span class="lv-none">Chưa học</span><span class="lv-learning">Đang học</span><span class="lv-known">Đã nhớ</span><span class="lv-master">Thành thạo</span></div>
        <div class="seg small" role="group" aria-label="Kiểu hiển thị"><button data-kv="card" aria-pressed="${kanjiView() === "card"}">Thẻ</button><button data-kv="grid" aria-pressed="${kanjiView() === "grid"}">Gọn</button></div></div>
      <div id="kList"></div>
      <div class="row wrap"><a class="btn" href="#practice/kanji">Luyện Kanji</a><a class="btn" href="#practice/kanjiwrite">Luyện viết Kanji</a></div>`;
    const draw = () => {
      const q = kq.trim().toLowerCase();
      const match = k => !q || k.ch === q || k.hv.toLowerCase().includes(q) || k.vi.toLowerCase().includes(q) || k.on.concat(k.kun).some(r => u.toHira(r).includes(u.toHira(q)));
      /* Khi chưa có bài học N5, chia chữ thành các nhóm theo thứ tự bài dự kiến */
      const Ls = n5Lessons().length ? n5Lessons() : u.uniq(C.kanjiList.map(k => k.lesson)).map((id, i) => ({id, title: "Nhóm " + (i + 1)}));
      const groups = Ls.map(L => [L, C.lessonKanji(L).filter(match)]).filter(([, ks]) => ks.length);
      const cards = kanjiView() === "card";
      u.$("#kList", root).innerHTML = groups.length ? groups.map(([L, ks]) => `<h2 class="sub-h">${u.esc(L.title)} <span class="muted small num">${ks.filter(k => JP.srs.card(k.id)).length}/${ks.length} chữ</span></h2><div class="${cards ? "kj-grid" : "kanji-grid"}">${ks.map(k => cards ? kanjiBig(k) : ui.kanjiCell(k).replace("</small>", k.verify ? "*</small>" : "</small>")).join("")}</div>`).join("")
        : `<div class="empty">Không tìm thấy chữ phù hợp.</div>`;
    };
    draw();
    u.$("#kq", root).oninput = e => { kq = e.target.value; draw(); };
    u.$$("[data-kv]", root).forEach(b => b.onclick = () => { try { localStorage.setItem("jp-kanji-view", b.dataset.kv); } catch (e) {} u.$$("[data-kv]", root).forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
  }
  const kanjiView = () => { try { return localStorage.getItem("jp-kanji-view") === "grid" ? "grid" : "card"; } catch (e) { return "card"; } };
  /* Thẻ Kanji: chữ, âm On và Kun đầu tiên, nghĩa tiếng Việt; âm Hán Việt ghi nhỏ làm mẹo nhớ */
  function kanjiBig(k) {
    const read = [k.on[0], k.kun[0]].filter(Boolean).join(" · "), sample = k.ex[0];
    return `<article class="kj m-${JP.srs.level(k.id)}"><button type="button" class="kj-main" data-kanji="${u.esc(k.ch)}">
      <span class="ch jp" lang="ja">${u.esc(k.ch)}</span><span class="rd jp" lang="ja">${u.esc(read || "—")}</span><span class="vi">${u.esc(k.vi)}</span><span class="hv">Hán Việt: ${u.esc(k.hv.charAt(0) + k.hv.slice(1).toLowerCase())}${k.verify ? " *" : ""}</span></button>
      ${sample ? ui.spk(sample.r, `Nghe từ ví dụ ${sample.w}`) : ""}</article>`;
  }
  /* ----- Ngữ pháp ----- */
  function grammarPage(root) {
    JP.timer.set("learn");
    root.innerHTML = `${vocabHead("grammar", `<span class="muted small">${C.grammarList.length} mẫu</span>`)}
      <p class="muted small">Các mẫu ngữ pháp N5 theo thứ tự bài học. Chạm vào từng mẫu để xem cách dùng và ví dụ.</p>
      <div class="legend"><span class="lv-none">Chưa học</span><span class="lv-learning">Đang học</span><span class="lv-known">Đã nhớ</span><span class="lv-master">Thành thạo</span></div>
      ${n5Lessons().map(L => [L, C.lessonGrammar(L)]).filter(([, gs]) => gs.length).map(([L, gs]) => `<h2 class="sub-h"><a href="#lesson/${L.id}">${u.esc(L.title)}</a></h2><div class="grammar-list">${gs.map(g => ui.grammarCard(g, false)).join("")}</div>`).join("") || `<div class="empty">Chưa có nội dung ngữ pháp.</div>`}
      <h2 class="sub-h">Phân biệt mẫu dễ nhầm và lỗi hay mắc</h2><p class="muted small">Chưa được người bản ngữ rà soát.</p>${(JP.data.grammarTips || []).map(t => `<details class="card gtip"><summary><b>${u.esc(t[0])}</b></summary><p>${u.esc(t[1])}</p><p class="jp" lang="ja">${u.esc(t[2])}</p></details>`).join("")}
      <div class="row wrap"><a class="btn" href="#practice/grammar">Luyện ngữ pháp</a></div>`;
  }

  /* ================= LUYỆN TẬP ================= */
  const P = [
    ["recog", "Nhận diện chữ", "Nhìn chữ chọn cách đọc, nhìn cách đọc chọn chữ.", ""],
    ["confuse", "Chữ dễ nhầm", "さ/ち, シ/ツ, ソ/ン… kèm mẹo phân biệt.", ""],
    ["type", "Gõ romaji", "Nhìn chữ, tự gõ cách đọc.", ""],
    ["listen", "Luyện nghe", "Nghe chọn chữ, nghe rồi ghép lại từ.", "voice"],
    ["words", "Từ vựng", "Nghĩa, cách đọc, điền từ vào câu.", ""],
    ["picword", "Nhìn hình đoán từ", "Xem hình, chọn từ tiếng Nhật.", ""],
    ["picsound", "Nghe chọn hình", "Nghe một từ, chọn đúng hình.", "voice"],
    ["build", "Ghép chữ thành từ", "Chọn từng chữ để tạo thành từ đúng.", ""],
    ["sentence", "Câu: sắp xếp và điền từ", "Sắp xếp cụm từ thành câu, chọn từ điền chỗ trống.", ""],
    ["write", "Luyện viết", "Viết theo thứ tự nét trên khung tập viết.", ""],
    ["speak", "Luyện nói", "Nghe mẫu, đọc to rồi tự đánh giá. Khi có Internet, máy kiểm tra thêm có nghe ra đúng từ.", "voice-net"],
    ["n5words", "Từ vựng N5", "Nghĩa, cách đọc Kanji, cách viết, điền từ, sắp xếp câu.", "", "N5"],
    ["kanji", "Kanji N5", "Nghĩa của chữ, cách đọc trong từ, chọn chữ đúng.", "", "N5"],
    ["kanjiwrite", "Viết Kanji", "Viết theo thứ tự nét trên khung tập viết.", "", "N5"],
    ["grammar", "Ngữ pháp N5", "Trợ từ, chia động từ, mẫu câu của các bài đã học.", "", "N5"],
    ["mistakes", "Ôn lỗi sai", "Làm lại những câu đang cần sửa trong sổ tay.", ""],
    ["weak", "Ôn mục hay sai", "Chỉ hỏi những chữ, từ, mẫu câu bạn sai nhiều.", ""],
    ["quick", "Kiểm tra nhanh 10 câu", "Tổng hợp, ghi vào kết quả kiểm tra.", ""],
    ["placement", "Kiểm tra đầu vào", "20 câu, gợi ý nên bắt đầu từ đâu.", ""]
  ];
  const GLYPH = {recog: "あ", confuse: "シ", type: "打", listen: "耳", words: "語", build: "組", sentence: "文", write: "筆", speak: "話", n5words: "言", kanji: "字", kanjiwrite: "書", grammar: "法", weak: "再", quick: "試", placement: "始", mistakes: "直", picword: "絵", picsound: "音"};
  /* Chỉ hiện mục luyện N5 khi đã có dữ liệu tương ứng */
  const hasN5 = k => k === "grammar" ? C.grammarList.length > 0 : k === "n5words" ? n5Lessons().some(L => C.lessonWords(L).length) : C.kanjiList.length > 0;
  let scope = "all";
  JP.views.practice = (root, sub) => {
    if (sub) return runPractice(root, sub);
    JP.timer.set(null);
    const voice = JP.speech.status(), rec = JP.speech.recStatus();
    const last = loadLast();
    const tile = ([k, t, d, need], i) => {
      const off = need === "voice" && !voice.ok ? voice.reason : "";
      const tag = need === "voice-net" ? "Nghe mẫu cần giọng đọc · nhận diện cần Internet" : need === "voice" ? "Cần giọng đọc" : "Dùng offline";
      const warn = need === "voice-net" && (!voice.ok || !rec.ok) ? "<br>Vẫn luyện được: đọc to rồi tự đánh giá." : "";
      return JP.tiles.big({href: "#practice/" + k, glyph: GLYPH[k], name: t, desc: `${u.esc(d)}<br><i>${off ? u.esc(off) : tag}</i>${warn}`, off, color: i}, i);
    };
    root.innerHTML = `<header class="page-head">${JP.mascot.side("cheer")}<h1>Luyện tập</h1>
      <div class="seg" role="group" aria-label="Phạm vi"><button data-sc="hira" aria-pressed="${scope === "hira"}">Hiragana</button><button data-sc="kata" aria-pressed="${scope === "kata"}">Katakana</button><button data-sc="all" aria-pressed="${scope === "all"}">Cả hai</button></div></header>
      ${last ? JP.tiles.next({label: "Làm tiếp", title: P.find(p => p[0] === last.k)[1], pct: u.pct(last.done, last.total), note: `Đã làm ${last.done}/${last.total} câu, còn ${last.total - last.done} câu mới`, href: "#practice/" + last.k, btn: "Làm tiếp", id: "pResume"}) : ""}
      <a class="banner" href="#games"><span class="jp" aria-hidden="true">遊</span><span><b>Trò chơi</b><small>Mưa chữ, Nghe nhanh, Điền từ, Thử thách Kanji, hội thoại và nhiều trò khác. Có thống kê.</small></span></a>
      <a class="card mk-link" href="#mistakes"><span class="jp" aria-hidden="true">直</span><span><b>Sổ tay lỗi sai</b><small class="muted">${JP.mistakes.count("open")} cần sửa · ${JP.mistakes.count("fixing")} đang sửa</small></span></a>
      <h2 class="sub-h">${JP.mascot.emblem(2)}Đọc, nghe, hội thoại</h2>
      <div class="bt-grid">${[["#read", "読", "Đọc hiểu", JP.skills.readings().length + " đoạn, có câu hỏi"], ["#listen", "聞", "Luyện nghe", JP.skills.listenings().length + " hội thoại và chép chính tả"], ["#talk", "会", "Hội thoại", JP.data.talks.length + " tình huống, đóng vai"], ["#shadow", "声", "Shadowing", "Nghe, đọc theo, ghi âm"]].map(([href, glyph, name, desc], i) => JP.tiles.big({href, glyph, name, desc, color: i + 1}, i)).join("")}</div>
      <h2 class="sub-h">${JP.mascot.emblem(5)}Thi thử, ngữ pháp, viết</h2>
      <div class="bt-grid">${[["#exam", "試", "Thi thử N5", JP.exam.SETS + " bộ rút gọn, có tính giờ"], ["#drill", "活", "Chia từ", "Động từ, tính từ"], ["#compose", "訳", "Dịch và viết", "Việt – Nhật, viết đoạn ngắn"], ["#search", "索", "Tra cứu", "Từ, Kanji, ngữ pháp, Kana"]].map(([href, glyph, name, desc], i) => JP.tiles.big({href, glyph, name, desc, color: i}, i)).join("")}</div>
      <p class="muted small">Bài tập ưu tiên nội dung bạn đã học. Nếu chưa học đủ, app dùng toàn bộ nội dung có sẵn.</p>
      ${[["Bảng chữ và từ cơ bản (theo phạm vi chọn ở trên)", P.filter(p => !p[4] && !["mistakes", "weak", "quick", "placement"].includes(p[0]))], ["JLPT N5", P.filter(p => p[4] === "N5" && hasN5(p[0]))], ["Tổng hợp", P.filter(p => ["mistakes", "weak", "quick", "placement"].includes(p[0]))]].map(([h, list], i) => `<h2 class="sub-h">${JP.mascot.emblem([1, 4, 3][i])}${h}</h2>
      <div class="bt-grid">${list.map(tile).join("")}</div>`).join("")}`;
    u.$$("[data-sc]", root).forEach(b => b.onclick = () => { scope = b.dataset.sc; JP.views.practice(root); });
    const rs = u.$("#pResume", root); if (rs) rs.onclick = () => { resume = last; };
  };
  /* Bài luyện đang làm dở (chỉ nhớ loại bài và số câu, trên máy này) */
  const LAST = "jp-last-practice";
  let resume = null;
  const loadLast = () => { try { const o = JSON.parse(localStorage.getItem(LAST)); return o && P.some(p => p[0] === o.k) && o.done > 0 && o.done < o.total ? o : null; } catch (e) { return null; } };
  const saveLast = o => { try { if (o) localStorage.setItem(LAST, JSON.stringify(o)); else localStorage.removeItem(LAST); } catch (e) {} };
  function runPractice(root, k) {
    const meta = P.find(p => p[0] === k);
    if (!meta) { location.hash = "#practice"; return; }
    let qs, opts = {title: meta[1], timeKind: "practice", src: "practice:" + k, again: () => runPractice(root, k), back: () => { location.hash = "#practice"; }, backLabel: "Về Luyện tập"};
    if (k === "quick") { qs = JP.gen.scopeTest(scope, 10); opts.timeKind = "test"; opts.onDone = (res, el) => { if (!res.stopped) S.addTest({id: "quick", name: "Kiểm tra nhanh", score: res.score, total: res.total, pass: res.total ? res.score / res.total >= 0.8 : false, skills: res.skills}); JP.quiz.summary(el, res, opts); }; }
    else if (k === "placement") {
      qs = JP.gen.scopeTest("all", JP.data.placement.count); opts.timeKind = "test";
      opts.onDone = (res, el) => {
        if (!res.stopped) S.placement = {score: res.score, total: res.total, t: Date.now()}, S.save("placement");
        const r = res.total ? res.score / res.total : 0;
        const rec = r >= 0.9 ? ["L1-15", "Bạn đã nắm khá chắc bảng chữ. Gợi ý: làm thẳng bài Kiểm tra tổng hợp Hiragana, rồi Katakana. Ở chế độ Theo lộ trình, hãy chuyển sang Học tự do để mở các bài này."] :
          r >= 0.5 ? ["L1-09", "Bạn đã biết một phần. Gợi ý: xem lại bài Ôn tập Hiragana cơ bản và các chữ dễ nhầm."] : ["L0-01", "Gợi ý: bắt đầu từ bài nhập môn để có nền tảng vững."];
        JP.quiz.summary(el, res, Object.assign({}, opts, {back: () => { location.hash = "#lesson/" + rec[0]; }, backLabel: "Đến bài gợi ý"}));
        el.insertAdjacentHTML("afterbegin", `<div class="callout tip"><b>Gợi ý điểm bắt đầu</b><p>${u.esc(rec[1])}</p><p class="small muted">${u.esc(JP.data.placement.note)}</p></div>`);
      };
    }
    else qs = k === "mistakes" ? JP.mistakes.questions(10) : JP.gen.practice(k, scope, 10);
    if (k !== "quick" && k !== "placement" && k !== "mistakes") {
      /* Làm tiếp: chỉ sinh số câu còn lại, tiến độ cộng dồn */
      const from = resume && resume.k === k ? resume : null; resume = null;
      const done0 = from ? from.done : 0;
      if (from) {
        const need = from.total - from.done;
        /* Khi mới học ít chữ, một lượt sinh có thể ít câu hơn số còn lại: sinh thêm cho đủ */
        for (let n = 0; n < 5 && qs.length && qs.length < need; n++) qs = qs.concat(JP.gen.practice(k, scope, 10));
        qs = qs.slice(0, need);
      }
      const total = done0 + qs.length;
      opts.onProgress = n => saveLast(done0 + n < total ? {k, done: done0 + n, total} : null);
    }
    root.innerHTML = `<nav class="crumb"><a href="#practice">Luyện tập</a> › ${u.esc(meta[1])}</nav><div id="qz"></div>`;
    if (!qs.length) { u.$("#qz", root).innerHTML = JP.mascot.empty(k === "weak" || k === "mistakes" ? "cheer" : "think", k === "weak" ? "Chưa có mục hay sai. Hãy làm thêm bài tập, app sẽ tự ghi nhận." : k === "mistakes" ? "Không còn lỗi nào cần luyện lại. Giỏi lắm!" : "Chưa có câu hỏi phù hợp."); return; }
    JP.quiz.run(u.$("#qz", root), Object.assign({questions: qs}, opts));
  }

  /* ================= GIA SƯ AI ================= */
  let tutorSel = "grammar";
  JP.views.tutor = root => {
    JP.timer.set(null);
    const T = C.tutor; const p = T.prompts.find(x => x.id === tutorSel) || T.prompts[0];
    const next = ui.nextLesson();
    const auto = {trinh_do: ui.levelLabel() + " (người Việt, học từ con số 0)", bai_hoc: next ? next.title : "đã học xong các bài hiện có",
      hay_sai: JP.mistakes.list().filter(x => x.status === "open" || x.status === "fixing").slice(0, 10).map(x => (x.item && C.item(x.item) ? C.label(C.item(x.item)) : (x.m && x.m.ask) || "") + (x.m && x.m.picked ? ` (tôi trả lời ${x.m.picked}, đúng là ${x.m.correct})` : "")).filter(Boolean).join("; ") || JP.srs.weak(15).map(id => C.label(C.item(id))).join(", ") || "(chưa có dữ liệu – hãy làm bài tập trước)"};
    const online = JP.net.online;
    root.innerHTML = `<header class="page-head">${JP.mascot.side("think")}<h1>Gia sư AI</h1></header>
      <div class="callout warn"><b>App không có AI tích hợp</b><p>App chuẩn bị sẵn câu lệnh (prompt) để bạn dùng với chatbot AI miễn phí bên ngoài như ChatGPT. Phần sao chép và lưu câu trả lời dùng được offline; trò chuyện với chatbot <b>cần Internet</b> và tài khoản của dịch vụ đó.</p></div>
      <details class="card"><summary><b>Cách dùng</b></summary><ol class="steps">${T.guide.map(g => `<li>${u.esc(g)}</li>`).join("")}</ol></details>
      <div class="prompt-picker">${T.prompts.map(x => `<button class="pchip" data-p="${x.id}" aria-pressed="${x.id === p.id}"><b>${u.esc(x.title)}</b><small>${u.esc(x.desc)}</small></button>`).join("")}</div>
      <section class="card">
        <h2>${u.esc(p.title)}</h2>
        <form id="pForm" class="form">${p.fields.map(f => `<label for="f_${f.key}">${u.esc(f.label)}</label>${f.long ? `<textarea id="f_${f.key}" rows="3" placeholder="${u.esc(f.ph)}">${f.auto ? u.esc(auto[f.key]) : ""}</textarea>` : `<input id="f_${f.key}" placeholder="${u.esc(f.ph)}" value="${f.auto === "weak" ? u.esc(auto.hay_sai) : ""}">`}`).join("")}
          <label for="f_lv">Trình độ (tự điền)</label><input id="f_lv" value="${u.esc(auto.trinh_do)}">
          <label for="f_bh">Bài đang học (tự điền)</label><input id="f_bh" value="${u.esc(auto.bai_hoc)}"></form>
        <p class="eyebrow">Prompt hoàn chỉnh</p><pre id="pOut" class="prompt-out" tabindex="0"></pre>
        <div class="row wrap"><button class="btn primary" id="pCopy">Sao chép prompt</button><button class="btn" id="lCopy">Sao chép nội dung bài đang học</button>
          ${T.links.map(l => online ? `<a class="btn ghost" href="${l.url}" target="_blank" rel="noopener">Mở ${u.esc(l.name)} ↗</a>` : `<span class="btn ghost disabled" aria-disabled="true">${u.esc(l.name)} (cần Internet)</span>`).join("")}</div>
      </section>
      <section class="card"><h2>Lưu câu trả lời</h2><p class="muted small">Dán phần trả lời hữu ích từ chatbot để xem lại sau, kể cả khi offline.</p>
        <form id="nForm" class="form"><label for="nTitle">Tiêu đề</label><input id="nTitle" placeholder="Ví dụ: Giải thích trợ từ は và が">
          <label for="nBody">Nội dung</label><textarea id="nBody" rows="5" placeholder="Dán câu trả lời ở đây"></textarea>
          <div class="row"><button class="btn primary">Lưu</button></div></form>
        <div id="notes"></div></section>
      <details class="card"><summary><b>Về mô hình AI chạy trên máy (tính năng mở rộng)</b></summary>
        <p class="small">Có thể chạy mô hình AI mã nguồn mở ngay trong trình duyệt (ví dụ qua WebGPU), không tốn phí. Tuy nhiên cần tải mô hình 1–4 GB, máy cần GPU tương đối mạnh, và chất lượng tiếng Việt, tiếng Nhật của mô hình nhỏ còn hạn chế, dễ giải thích sai. Vì yêu cầu kiến thức chính xác, phiên bản này chưa tích hợp. Có thể đánh giá lại khi có mô hình nhỏ đủ tốt.</p></details>`;
    const fill = () => {
      const val = k => { const el = u.$("#f_" + k, root); return el ? el.value.trim() : ""; };
      const vals = Object.assign({}, auto, {trinh_do: u.$("#f_lv", root).value, bai_hoc: u.$("#f_bh", root).value});
      p.fields.forEach(f => { vals[f.key] = val(f.key) || "[" + f.label.toLowerCase() + "]"; });
      const rep = s => s.replace(/{{(\w+)}}/g, (m, k) => vals[k] || m);
      return rep(T.role) + "\n\n" + rep(p.body);
    };
    const out = u.$("#pOut", root); const upd = () => { out.textContent = fill(); }; upd();
    u.$("#pForm", root).oninput = upd;
    u.$$("[data-p]", root).forEach(b => b.onclick = () => { tutorSel = b.dataset.p; JP.views.tutor(root); });
    u.$("#pCopy", root).onclick = () => u.copy(fill());
    u.$("#lCopy", root).onclick = () => next ? u.copy(JP.views.lessonText(next)) : u.toast("Không còn bài đang học. Bạn đã hoàn thành các bài hiện có.");
    u.$("#nForm", root).onsubmit = async e => {
      e.preventDefault(); const t = u.$("#nTitle", root).value.trim(), b = u.$("#nBody", root).value.trim();
      if (!b) return u.toast("Hãy dán nội dung trước khi lưu.");
      await S.addNote({title: t || "Câu trả lời " + new Date().toLocaleDateString("vi-VN"), body: b, prompt: p.id});
      u.toast("Đã lưu."); drawNotes();
      u.$("#nTitle", root).value = ""; u.$("#nBody", root).value = "";
    };
    function drawNotes() {
      const el = u.$("#notes", root);
      const ns = S.notes.slice().sort((a, b) => b.t - a.t);
      el.innerHTML = ns.length ? ns.map(n => `<details class="note"><summary>${u.esc(n.title)} <span class="muted small">${new Date(n.t).toLocaleDateString("vi-VN")}</span></summary><pre class="note-body">${u.esc(n.body)}</pre>
        <div class="row"><button class="btn small" data-copy="${n.id}">Sao chép</button><button class="btn small ghost" data-del="${n.id}">Xóa</button></div></details>`).join("") : `<p class="muted small">Chưa lưu câu trả lời nào.</p>`;
      u.$$("[data-copy]", el).forEach(b => b.onclick = () => { const n = S.notes.find(x => x.id === +b.dataset.copy); n && u.copy(n.body); });
      u.$$("[data-del]", el).forEach(b => b.onclick = async () => {
        if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "Bấm lần nữa để xóa hẳn"; b.classList.add("danger"); return; }
        await S.delNote(+b.dataset.del); u.toast("Đã xóa ghi chú."); drawNotes();
      });
    }
    drawNotes();
  };
})();
