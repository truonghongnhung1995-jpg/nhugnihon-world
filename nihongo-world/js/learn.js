/* Học thích ứng và bằng chứng học cho các trò đi cảnh. Không có kho đánh giá riêng: trình độ tính từ lịch sử
   (Memory Lab), lịch ôn là thẻ SRS sẵn có, ưu tiên theo bộ điều phối trò chơi (JP.GC).
   Bậc của một mục: 0 mới · 1 đã làm quen · 2 nhận ra được · 3 đủ vững để thử tự nhớ.
   Câu hỏi: match (thấy sẵn chữ, chỉ là làm quen) · recog (từ romaji hoặc nghĩa) · listen (chỉ nghe)
   · recall (tự gõ cách đọc) · apply (hiểu lời yêu cầu bằng tiếng Nhật). */
JP.learn = (() => {
  const u = JP.u, C = JP.C, S = JP.S;
  const LEVEL = {match: 1, recog: 2, listen: 2, recall: 3, word: 4, apply: 5};
  const answers = id => S.events.filter(e => e.act === "answer" && e.item === id).sort((a, b) => a.t - b.t);
  const matched = id => S.events.some(e => e.act === "match" && e.item === id && e.ok);

  /* Đang gặp khó: hai lượt gần nhất đều sai */
  const struggling = id => { const a = answers(id).slice(-2); return a.length === 2 && a.every(e => !e.ok); };
  function stage(id) {
    const m = JP.memory.item(id); if (!m) return 0;
    const d = m.dims, card = JP.srs.card(id);
    let s;
    if (m.level >= 2) s = d.recall !== "weak" && (d.recall === "ok" || d.recall === "some" || (d.recog === "ok" && d.listen === "ok")) ? 3 : 2;
    else s = matched(id) || answers(id).some(e => e.ok) || (card && card.right > 0) ? 1 : 0;
    return struggling(id) ? Math.max(0, s - 1) : s;
  }

  /* Ưu tiên: đến hạn → hay sai → chữ từng bị nhầm với chúng → chưa chắc → mới học → duy trì.
     Đổi nội dung giữa các lượt: chữ dùng ở lượt trước bị lùi xuống nếu còn lựa chọn khác. */
  function priority(items, rnd = Math.random, last = []) {
    const idx = JP.GC.skillIndex(), byCh = Object.fromEntries(items.map(it => [it.ch, it]));
    const confused = new Set();
    S.events.slice(-600).forEach(e => { if (e.act === "answer" && !e.ok && e.m && byCh[e.m.picked]) confused.add(byCh[e.m.picked].id); });
    return items.map(it => {
      const t = JP.GC.tier(it.id, idx);
      let score = [0, 1, 3, 4, 5][t] + (confused.has(it.id) ? -1.5 : 0) + rnd() * 0.9;
      if (t > 1 && last.includes(it.ch)) score += 3;
      return [score, it];
    }).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  /* Hình thức hỏi một mục theo bậc, chế độ người chơi chọn và khả năng phát âm thanh.
     o: {stage, voice, force: "listen" | "recall" | "", wrong, relax, bridge} */
  function ask(id, o = {}) {
    let s = o.stage !== undefined ? o.stage : stage(id);
    if (o.force === "listen") s = Math.max(s, 2);
    if (o.force === "recall" && s >= 1) s = 3;
    let kind = s === 0 ? "match" : s === 1 ? "recog" : o.voice ? "listen" : "recog";
    if (s >= 3 && o.bridge) kind = "recall";
    const wrong = o.wrong || 0, help = wrong >= 2 || (o.relax && wrong >= 1) ? 2 : wrong >= 1 ? 1 : 0;
    const k = C.kana[C.item(id).ch];
    const show = {glyph: kind === "match" || kind === "recall", ro: kind === "match" || kind === "recog", audio: kind !== "recall"};
    if (kind === "listen" && help >= 1) show.ro = true;
    if (kind !== "recall" && help >= 2) show.glyph = true;
    if (kind === "recall" && help >= 2) show.ro = true;
    return {id, ch: k.ch, say: k.ch, kind, stage: s, support: help, show};
  }

  /* Một lần chọn. Chỉ lần đầu của mỗi yêu cầu được tính là bằng chứng; quá trình sửa sai ghi vào bản tóm tắt.
     run: {run, traces} · slot: tên yêu cầu trong lượt · a: kết quả ask · o: {picked, correct, ok, game, heard, mistake, itemSkill} */
  function attempt(run, slot, a, o) {
    const src = "game:" + o.game, eid = o.game + "-" + run.run + "-" + slot;
    const tr = run.traces[slot] || (run.traces[slot] = {tries: 0, picks: [], first: null, kind: "", support: 0, recorded: false});
    tr.id = a.id; tr.tries++; tr.picks.push(o.picked); tr.support = Math.max(tr.support, a.show.glyph && a.kind !== "recall" ? 2 : a.kind === "recall" && a.show.ro ? 2 : a.support);
    if (tr.tries === 1) {
      /* chỉ hỏi bằng âm mà âm thanh chưa phát được thì không đánh giá gì */
      const blind = a.kind === "listen" ? !a.show.ro && !a.show.glyph : a.kind === "apply" && a.text === "";
      const unheard = blind && !o.heard;
      /* thấy sẵn đáp án: chỉ là làm quen, không phải nhận ra hay tự nhớ */
      const copy = a.kind === "match" || (a.show.glyph && a.kind !== "recall") || (a.kind === "recall" && a.show.ro);
      tr.first = o.ok; tr.kind = unheard ? "unheard" : copy ? "match" : a.kind === "listen" && a.show.ro ? "recog" : a.kind;
      const listened = tr.kind === "listen" || (blind && a.kind === "apply"), helped = (a.kind === "word" || a.kind === "apply") && !!o.hint;
      if (!unheard && !S.events.some(e => e.eid === eid)) {
        if (copy) S.log({act: "match", item: a.id, ok: !!o.ok, eid, src, game: o.game, level: 1});
        else {
          const recall = tr.kind === "recall";
          S.answer(a.id, o.ok, listened ? "listen" : o.itemSkill || "recog", src, Object.assign(
            {eid, mode: recall ? "recall" : "recog", how: recall ? "recall" : "recog", game: o.game, hint: helped, level: LEVEL[tr.kind] || 2, support: a.support, dim: listened ? undefined : o.dim || (o.itemSkill ? "meaning" : undefined)},
            o.ok ? null : {m: Object.assign({picked: String(o.picked), correct: String(o.correct), kind: "mc"}, o.mistake)}));
          tr.recorded = true;
        }
      }
    }
    if (o.ok) {
      const done = eid + "-t";
      if (!S.events.some(e => e.eid === done)) S.log({act: "trace", item: a.id, eid: done, ref: eid, src, game: o.game, first: !!tr.first, tries: tr.tries, picks: tr.picks.join(" "), fixed: tr.tries > 1, support: tr.support, kind: tr.kind});
    }
    return tr;
  }
  /* Giới thiệu mục mới: chỉ là tiếp xúc; mục chưa quen có thẻ ôn để quay lại */
  function expose(run, game, id) {
    const eid = game + "-" + run.run + "-x" + id;
    if (!S.events.some(e => e.eid === eid)) S.log({act: "expose", item: id, eid, src: "game:" + game});
    if (stage(id) < 2) JP.srs.introduce(id);
  }
  return {LEVEL, stage, struggling, priority, ask, attempt, expose};
})();
