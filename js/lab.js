/* Sentence Lab: đổi thành phần câu theo mẫu có quy tắc, xem câu thay đổi thế nào, rồi tự ghép, tự gõ, tự sửa.
   Chạy offline, không gọi AI. Chỉ tạo câu từ tổ hợp khai báo trong data/sentences.js. */
JP.lab = (() => {
  const u = JP.u, C = JP.C, S = JP.S, D = () => JP.data.sentences;
  const PATTERNS = {
    P1: {title: "A は B です", note: "Giới thiệu, nói ai là gì", keys: ["subj", "noun", "pol", "neg", "past"]},
    P2: {title: "… を (làm gì)", note: "Câu có tân ngữ, nơi chốn, thời gian", keys: ["time", "subj", "verb", "obj", "place", "pol", "neg", "past"]},
    P3: {title: "… へ いきます", note: "Đi, đến, về", keys: ["time", "subj", "verb", "goal", "part", "trans", "pol", "neg", "past"]},
    P4: {title: "Tính từ đuôi い", note: "Tả sự vật", keys: ["noun", "adj", "pol", "neg", "past"]},
    P5: {title: "Tính từ な", note: "Tả sự vật, con người", keys: ["noun", "adj", "pol", "neg", "past"]}
  };
  const LABEL = {subj: "Chủ đề", noun: "Danh từ", time: "Thời gian", verb: "Động từ", obj: "Tân ngữ", place: "Nơi làm", goal: "Nơi đến", part: "Trợ từ", trans: "Phương tiện", adj: "Tính từ", pol: "Mức lịch sự", neg: "Khẳng định, phủ định", past: "Thì"};
  const subjects = pat => pat === "P2" || pat === "P3" ? D().subjects.concat([["", "(lược chủ ngữ)"]]) : D().subjects;
  const motionOk = (v, g) => D().motion[v][6].includes(D().goals[g][0]);
  const verbObj = s => D().verbs[s.verb][6], places = s => [["", "(không nêu)"]].concat(D().verbs[s.verb][7]);
  const placeOk = (s, p) => { const x = places(s)[p]; return !x[2] || x[2].includes(verbObj(s)[s.obj][0]); };
  const nounList = pat => pat === "P4" ? D().iadj : D().naadj;

  function options(pat, s, key) {
    const two = (a, b) => [a, b];
    const list = {
      subj: () => subjects(pat).map(x => x[0] || x[1]), time: () => D().times.map(x => x[0] || "(không nêu)"),
      noun: () => pat === "P1" ? D().identity.map(x => x[0]) : nounList(pat).map(x => x[0]),
      verb: () => (pat === "P2" ? D().verbs : D().motion).map(x => x[0]), obj: () => verbObj(s).map(x => x[0]), place: () => places(s).map(x => x[0] ? x[0] + "で" : x[1]),
      goal: () => D().goals.map(x => x[0]), part: () => two("に", "へ"), trans: () => D().transport.map(x => x[0] || "(không nêu)"),
      adj: () => nounList(pat)[s.noun][2].map(x => x[0]), pol: () => two("Lịch sự", "Thân mật"), neg: () => two("Khẳng định", "Phủ định"), past: () => two("Không quá khứ", "Quá khứ")
    }[key]();
    return list;
  }
  const blank = pat => Object.fromEntries(PATTERNS[pat].keys.map(k => [k, 0]));
  /* Giữ cho tổ hợp luôn hợp lệ sau khi đổi một thành phần; trả về lời giải thích những gì phải đổi theo */
  function fix(pat, s, changed) {
    const notes = [];
    PATTERNS[pat].keys.forEach(k => { if (s[k] >= options(pat, s, k).length || s[k] < 0) s[k] = 0; });
    if (s.time !== undefined) {
      const rule = D().times[s.time][3], need = s.past ? "p" : "n";
      if (!rule.includes(need)) {
        if (changed === "past") { notes.push(`Bỏ “${D().times[s.time][0]}” vì không đi với ${s.past ? "quá khứ" : "thì không quá khứ"}.`); s.time = 0; }
        else { s.past = rule === "p" ? 1 : 0; notes.push(`“${D().times[s.time][0]}” đi với ${s.past ? "quá khứ" : "thì không quá khứ"}, nên động từ đổi theo.`); }
      }
    }
    if (pat === "P2" && !placeOk(s, s.place)) {
      if (changed === "place") { s.obj = verbObj(s).findIndex(o => places(s)[s.place][2].includes(o[0])); notes.push("Nơi này chỉ hợp với một số tân ngữ, nên tân ngữ đổi theo."); }
      else { s.place = 0; notes.push("Bỏ nơi chốn vì không hợp với tân ngữ mới."); }
    }
    if (pat === "P3") {
      if (!motionOk(s.verb, s.goal)) {
        if (changed === "goal") { s.verb = D().motion.findIndex((_, v) => motionOk(v, s.goal)); notes.push("Động từ đổi cho hợp nơi đến (かえる dùng khi về nơi của mình)."); }
        else { s.goal = D().goals.findIndex((_, g) => motionOk(s.verb, g)); notes.push("Nơi đến đổi cho hợp động từ."); }
      }
      if (s.trans && D().goals[s.goal][0] === "にほん") { s.trans = 0; notes.push("Bỏ phương tiện: đến Nhật Bản không đi bằng những cách này."); }
    }
    return notes;
  }

  const COPULA = [["です", "じゃありません", "でした", "じゃありませんでした"], ["だ", "じゃない", "だった", "じゃなかった"]];
  const iadjForm = (a, neg, past) => { const stem = a === "いい" ? "よ" : a.slice(0, -1); return past ? stem + (neg ? "くなかった" : "かった") : neg ? stem + "くない" : a; };
  const verbForm = (v, s) => s.pol ? v[[0, 1, 2, 3][s.past * 2 + s.neg]] : v[4] + ["ます", "ません", "ました", "ませんでした"][s.past * 2 + s.neg];
  const cap = t => t.startsWith("(") ? "(" + t.charAt(1).toUpperCase() + t.slice(2) : t.charAt(0).toUpperCase() + t.slice(1);

  /* Một câu: các phần (để tô màu và ghép), nghĩa tiếng Việt, các cụm đổi chỗ được */
  function build(pat, s) {
    const d = D(), p = (role, ja) => ({role, ja}), chunks = [], tail = [];
    const subj = s.subj !== undefined ? subjects(pat)[s.subj] : null, time = s.time !== undefined ? d.times[s.time] : null;
    if (time && time[0]) chunks.push([p("time", time[0])].concat(time[2] ? [p("part", time[2])] : []));
    if (subj && subj[0]) chunks.push([p("subj", subj[0]), p("part", "は")]);
    const subjVi = subj ? (subj[0] ? subj[1] : "(tôi)") : "";
    const future = time && time[0] === "あした", mark = (future ? "sẽ " : s.past ? "đã " : "") + (s.neg ? "không " : "");
    const lead = rest => (time && time[1] ? cap(time[1]) + ", " + rest : cap(rest)) + (s.pol ? " (thân mật)" : "") + ".";
    let vi, word = null;
    if (pat === "P1") {
      const n = d.identity[s.noun]; word = n[0];
      tail.push(p("pred", n[0]), p("verb", COPULA[s.pol][s.past * 2 + s.neg]));
      vi = lead(`${subjVi} ${s.past ? "đã " : ""}${s.neg ? "không phải là" : "là"} ${n[1]}`);
    } else if (pat === "P2") {
      const v = d.verbs[s.verb], o = v[6][s.obj], pl = places(s)[s.place]; word = o[0];
      if (pl[0]) chunks.push([p("place", pl[0]), p("part", "で")]);
      chunks.push([p("obj", o[0]), p("part", "を")]);
      tail.push(p("verb", verbForm(v, s)));
      vi = lead(`${subjVi} ${mark}${v[5]} ${o[1]}${pl[0] ? " " + pl[1] : ""}`);
    } else if (pat === "P3") {
      const v = d.motion[s.verb], g = d.goals[s.goal], tr = d.transport[s.trans]; word = g[0];
      chunks.push([p("place", g[0]), p("part", s.part ? "へ" : "に")]);
      if (tr[0]) chunks.push(tr[0] === "あるいて" ? [p("trans", "あるいて")] : [p("trans", tr[0].slice(0, -1)), p("part", "で")]);
      tail.push(p("verb", verbForm(v, s)));
      vi = lead(tr[0] === "あるいて" ? `${subjVi} ${mark}đi bộ ${v[5].replace(/^đi /, "")} ${g[1]}` : `${subjVi} ${mark}${v[5]} ${g[1]}${tr[1] ? " " + tr[1] : ""}`);
    } else {
      const n = nounList(pat)[s.noun], a = n[2][s.adj]; word = a[0];
      chunks.push([p("subj", n[0]), p("part", "は")]);
      if (pat === "P4") { tail.push(p("pred", iadjForm(a[0], s.neg, s.past))); if (!s.pol) tail.push(p("verb", "です")); }
      else tail.push(p("pred", a[0]), p("verb", COPULA[s.pol][s.past * 2 + s.neg]));
      vi = lead(`${n[1]} ${s.past ? "đã " : ""}${s.neg ? "không " : ""}${a[1]}`);
    }
    const parts = chunks.flat().concat(tail);
    return {parts, chunks, tail, vi, word, ja: parts.map(x => x.ja).join("") + "。"};
  }

  /* Mọi trật tự được chấp nhận: các cụm trước động từ đổi chỗ được; わたしは lược được */
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(r => [x, ...r]));
  function accepted(b) {
    const sets = [b.chunks];
    const noI = b.chunks.filter(c => c[0].ja !== "わたし"); if (noI.length !== b.chunks.length) sets.push(noI);
    return sets.flatMap(cs => perms(cs).map(order => order.flat().concat(b.tail)));
  }
  const PRO = {"は": "wa", "へ": "e", "を": "o"};
  const roma = parts => parts.map(x => x.role === "part" && PRO[x.ja] ? PRO[x.ja] : x.ja === "ベトナムじん" ? "betonamujin" : JP.n5x.romaji(x.ja)).join("").replace(/[^a-z]/g, "");
  const norm = v => /[぀-ヿ]/.test(v) ? u.normJa(v) : v.toLowerCase().replace(/[^a-z]/g, "").replace(/wo/g, "o");

  /* Cách viết hay sai tương ứng với câu đang chọn: [câu sai, vì sao] */
  function wrong(pat, s) {
    const b = build(pat, s), out = [], swap = (test, ja) => b.parts.map(x => test(x) ? ja : x.ja).join("") + "。";
    const head = b.chunks.flat().map(x => x.ja).join("");
    if (pat === "P1" || pat === "P5") {
      const n = b.tail[0].ja;
      if (s.neg) out.push([head + n + (s.past ? "くなかったです" : "くないです") + "。", "Danh từ và tính từ な không chia đuôi くない; dùng じゃありません hoặc じゃない."]);
      else if (s.past) out.push([head + n + "かったです。", "Danh từ và tính từ な không chia かった; quá khứ dùng でした hoặc だった."]);
      else out.push([b.parts.map(x => x.ja === "は" ? "を" : x.ja).join("") + "。", "を đánh dấu tân ngữ của động từ; câu giới thiệu, miêu tả dùng は."]);
    } else if (pat === "P2") {
      out.push([swap(x => x.ja === "を", "で"), "で chỉ nơi làm hành động hoặc phương tiện; vật được tác động dùng を."]);
      if (s.place) out.push([swap(x => x.ja === "で", "に"), "Nơi diễn ra hành động dùng で, không dùng に."]);
    } else if (pat === "P3") {
      const i = b.parts.findIndex(x => x.role === "place") + 1;
      out.push([b.parts.map((x, k) => k === i ? "で" : x.ja).join("") + "。", "Đích đến dùng に hoặc へ; で chỉ nơi diễn ra hành động."]);
      const t = b.parts.findIndex(x => x.role === "trans");
      if (t >= 0 && b.parts[t + 1] && b.parts[t + 1].ja === "で") out.push([b.parts.map((x, k) => k === t + 1 ? "に" : x.ja).join("") + "。", "Phương tiện dùng で."]);
    } else {
      const a = nounList(pat)[s.noun][2][s.adj][0], end = s.pol ? "" : "です";
      if (s.past) out.push([head + a + (s.neg ? "くないでした" : "でした") + "。", "Tính từ い tự chia quá khứ (かった, くなかった); です không đổi thành でした."]);
      else if (s.neg) out.push([head + a + "じゃないです。", "Phủ định của tính từ い là bỏ い, thêm くない."]);
      else out.push([head + a + "だ。", "Tính từ い không đi với だ; thể thân mật để nguyên tính từ."]);
      if (a === "いい" && (s.neg || s.past)) out.push([head + iadjForm("いい", s.neg, s.past).replace(/^よ/, "い") + end + "。", "いい chia theo よい: よくない, よかった."]);
    }
    return out.filter(w => w[0] !== b.ja);
  }

  const WHY = {
    neg: pat => pat === "P4" ? "Phủ định tính từ い: bỏ い, thêm くない." : pat === "P1" || pat === "P5" ? "Phủ định của danh từ, tính từ な: です → じゃありません; だ → じゃない." : "Phủ định của động từ: ます → ません; thể thường dùng thể ない.",
    past: pat => pat === "P4" ? "Quá khứ tính từ い: bỏ い, thêm かった; です giữ nguyên." : pat === "P1" || pat === "P5" ? "Quá khứ: です → でした; だ → だった." : "Quá khứ của động từ: ます → ました; thể thường dùng thể た.",
    pol: () => "Thể lịch sự (です, ます) dùng với người lạ, cấp trên; thể thân mật dùng với bạn bè, gia đình.",
    part: () => "に nhấn vào đích đến, へ nhấn vào hướng đi; trong các câu này dùng được cả hai.",
    subj: () => "Tiếng Nhật thường lược chủ ngữ khi người nghe đã hiểu.",
    verb: () => "Mỗi động từ chỉ đi với tân ngữ, nơi chốn phù hợp, nên các lựa chọn thay đổi.",
    time: () => "きのう đi với quá khứ; あした và まいにち đi với thì không quá khứ.",
    obj: () => "Tân ngữ đứng trước を.", place: () => "Nơi diễn ra hành động đứng trước で.", goal: () => "Nơi đến đứng trước に hoặc へ.", trans: () => "Phương tiện đứng trước で; あるいて (đi bộ) không cần で.",
    noun: () => "Đổi danh từ, cấu trúc câu giữ nguyên.", adj: () => "Đổi tính từ, đuôi chia theo loại tính từ."
  };

  function randomSel(pat) { const s = blank(pat); PATTERNS[pat].keys.forEach(k => { s[k] = Math.floor(Math.random() * options(pat, s, k).length); }); fix(pat, s, "verb"); fix(pat, s, "time"); return s; }
  const enc = (pat, kind, s) => `lab:${pat}:${kind}:${PATTERNS[pat].keys.map(k => s[k]).join(".")}#0`;
  function make(pat, kind, s) {
    const b = build(pat, s), ok = accepted(b), base = {skill: "grammar", itemId: null, src: enc(pat, kind, s), say: b.ja, sayAfter: true, explain: () => `Câu đúng: ${b.ja} – ${b.vi}`};
    if (kind === "build") {
      const extra = u.sample(["を", "で", "に", "は", "でした", "くない"].filter(x => !b.parts.some(p => p.ja === x)), 2);
      return Object.assign(base, {kind: "tiles", how: "build", ask: "Ghép câu theo nghĩa", bigVi: b.vi, tiles: u.shuffle(b.parts.map(x => x.ja).concat(extra)), sep: "", answer: b.parts.map(x => x.ja).join(""), accept: ok.map(o => o.map(x => x.ja).join(""))});
    }
    if (kind === "type") {
      const w = C.vocabList.find(x => x.reading === b.word);
      return Object.assign(base, {kind: "type", how: "apply", use: w ? w.id : null, ask: "Gõ cả câu theo nghĩa", bigVi: b.vi, ph: "Gõ kana hoặc romaji", norm, answer: b.ja, accept: u.uniq(ok.flatMap(o => [u.normJa(o.map(x => x.ja).join("")), roma(o)]))});
    }
    const bad = wrong(pat, s), opts = u.shuffle([[b.ja, "0"]].concat(bad.slice(0, 2).map((w, i) => [w[0], String(i + 1)])));
    return Object.assign(base, {kind: "mc", how: "recog", ask: "Câu nào viết đúng với nghĩa này?", bigVi: b.vi, opts: opts.map(([label, val]) => ({val, label, jp: true})), answer: "0", say: b.ja,
      explain: v => `Câu đúng: ${b.ja}` + (v !== "0" && bad[+v - 1] ? " " + bad[+v - 1][1] : "")});
  }
  function question(src) {
    const m = /^lab:(P\d):(build|type|fix):([\d.]+)#0$/.exec(src); if (!m || !PATTERNS[m[1]]) return null;
    const s = blank(m[1]), v = m[3].split(".").map(Number); PATTERNS[m[1]].keys.forEach((k, i) => { s[k] = v[i] || 0; });
    fix(m[1], s, "verb"); return make(m[1], m[2], s);
  }
  const quiz = (pat, kind, n = 6) => Array.from({length: n}, () => make(pat, kind, randomSel(pat)));

  const view = {pat: "P1", sel: blank("P1"), notes: []};
  JP.views = JP.views || {};
  JP.views.lab = (root, pat) => {
    JP.timer.set("practice");
    if (PATTERNS[pat] && pat !== view.pat) { view.pat = pat; view.sel = blank(pat); view.notes = []; }
    const P = view.pat, s = view.sel, b = build(P, s), bad = wrong(P, s), color = S.settings.labColor !== false;
    root.innerHTML = `<header class="page-head">${JP.mascot.side("write")}<h1>Sentence Lab</h1></header>
      <div class="row wrap" role="group" aria-label="Mẫu câu">${Object.entries(PATTERNS).map(([k, x]) => `<a class="chip" href="#lab/${k}" aria-current="${k === P}">${x.title}</a>`).join("")}</div>
      <p class="muted small">${PATTERNS[P].note}. Câu soạn theo quy tắc của app, chưa được người bản ngữ rà soát.</p>
      <section class="card lab-out"><p class="lab-ja jp${color ? " color" : ""}" lang="ja">${b.parts.map(x => `<span class="lp lp-${x.role}">${u.esc(x.ja)}</span>`).join(" ")}。</p>
        <p>${u.esc(b.vi)}</p><div class="row wrap">${JP.ui.spk(b.ja, "Nghe câu")}<button class="btn small ghost" id="labColor" aria-pressed="${color}">Tô màu thành phần</button></div>
        ${color ? `<p class="muted small lab-key">${u.uniq(b.parts.map(x => x.role)).map(r => `<span class="lp lp-${r}">${{time: "thời gian", subj: "chủ đề", part: "trợ từ", obj: "tân ngữ", place: "nơi chốn", trans: "phương tiện", pred: "vị ngữ", verb: "động từ, kết câu"}[r]}</span>`).join(" ")}</p>` : ""}
        <div aria-live="polite">${view.notes.map(n => `<p class="small callout tip">${u.esc(n)}</p>`).join("")}</div></section>
      <section class="card lab-slots">${PATTERNS[P].keys.map(k => `<label>${LABEL[k]}<select data-slot="${k}">${options(P, s, k).map((o, i) => `<option value="${i}" ${s[k] === i ? "selected" : ""}>${u.esc(o)}</option>`).join("")}</select></label>`).join("")}</section>
      ${bad.length ? `<section class="card"><p class="eyebrow">So sánh đúng và sai</p><p class="jp ok-text" lang="ja">○ ${u.esc(b.ja)}</p>${bad.map(w => `<p class="jp bad-text" lang="ja">× ${u.esc(w[0])}</p><p class="muted small">${u.esc(w[1])}</p>`).join("")}</section>` : ""}
      <h2 class="sub-h">Tự luyện mẫu này</h2><div class="row wrap"><button class="btn primary" data-lab="build">Ghép câu</button><button class="btn" data-lab="type">Gõ cả câu</button><button class="btn" data-lab="fix">Tìm câu đúng</button></div>`;
    u.$$("[data-slot]", root).forEach(el => el.onchange = () => {
      const k = el.dataset.slot; s[k] = +el.value; const forced = fix(P, s, k); view.notes = [WHY[k](P)].concat(forced); JP.views.lab(root, P);
      const again = u.$(`[data-slot="${k}"]`, root); if (again) again.focus();
    });
    u.$("#labColor", root).onclick = () => { S.setSetting("labColor", !color); JP.views.lab(root, P); };
    u.$$("[data-lab]", root).forEach(btn => btn.onclick = () => {
      root.innerHTML = `<nav class="crumb"><a href="#lab" id="labBack">Sentence Lab</a> › ${PATTERNS[P].title}</nav><div id="qz"></div>`;
      const back = () => JP.views.lab(root, P);
      u.$("#labBack", root).onclick = e => { e.preventDefault(); back(); };
      JP.quiz.run(u.$("#qz", root), {questions: quiz(P, btn.dataset.lab), title: "Sentence Lab", timeKind: "practice", src: "practice:lab", back, backLabel: "Về Sentence Lab"});
    });
  };
  const practice = JP.views.practice;
  JP.views.practice = (root, a) => { practice(root, a); if (!a) root.insertAdjacentHTML("beforeend", `<div class="sk-list"><a class="card sk-row" href="#lab"><span class="sk-g jp" aria-hidden="true">作</span><span class="sk-t"><b>Sentence Lab</b><small class="muted">Đổi thành phần câu, tự ghép, tự gõ</small></span></a></div>`); };

  return {PATTERNS, blank, fix, build, options, accepted, wrong, make, question, quiz, randomSel, norm, roma};
})();
