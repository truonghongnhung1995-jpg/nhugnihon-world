/* Lõi luật chơi dùng chung cho các khu của Piggy Adventure: xáo ngẫu nhiên theo hạt, cách hỏi theo trình độ,
   ghi bằng chứng một lần, báo âm thanh, thưởng một lần, lưu lượt dở, nhiệm vụ nhân vật. */
JP.area = (() => {
  const u = JP.u, C = JP.C, S = JP.S, L = JP.learn, Q = JP.quest;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const kana = ch => C.kana[ch];

  /* Mức hỏi lấy theo trình độ trước lần chọn đầu và giữ nguyên trong yêu cầu đó */
  const force = w => w.ja === "listen" || w.ja === "recall" ? w.ja : "";
  function askFor(w, slot, id, wrong, voice, bridge) {
    return L.ask(id, {stage: w.base[slot], voice: !!voice && !w.mute, force: force(w), wrong, relax: w.play === "relax", bridge});
  }
  const kanaView = (a, extra) => Object.assign(a, {glyph: a.show.glyph ? a.ch : "", ro: a.show.ro ? kana(a.ch).ro : "", audio: a.show.audio}, extra);
  /* Ghi một lần chọn của yêu cầu r trong khu `game` */
  function judge(w, game, r, picked, correct, ok) {
    if (w.base[r.slot] === undefined && r.stage !== undefined) w.base[r.slot] = r.stage;
    const kind = r.kind === "word" || r.kind === "apply" || r.itemSkill ? r.kind : null;
    L.attempt(w, r.slot, r, {picked, correct, ok, game, heard: !!w.heard[r.slot], itemSkill: r.itemSkill || (kind ? "vocab" : undefined), dim: r.dim, hint: r.support > 0,
      mistake: {ask: kind === "apply" ? "Lời nhờ: " + r.say : kind === "word" ? "Chọn đúng từ: " + (r.text || r.say) : r.kind === "listen" && !r.ro ? "Nghe âm rồi tìm chữ" : "Tìm chữ đọc là " + (kana(r.ch) || {}).ro, show: r.text || r.ro || "", picked: String(picked), correct: String(correct), why: String(correct), kind: "mc", group: r.group || undefined}});
    if (!ok) w.stats.wrong++;
  }
  /* Âm không phát được thì chuyển sang romaji, không đánh giá phần nghe */
  const heard = (w, slot, ok) => { if (ok) w.heard[slot] = true; else w.mute = true; };

  /* Thưởng một lần cho mỗi lượt: mã sự kiện cố định nên tải lại, đồng bộ không cộng hai lần */
  function reward(w, area, coins, info) {
    const eid = area + "-" + w.run + "-done", first = !S.events.some(e => e.act === "play" && e.item === area + ":run");
    if (S.events.some(e => e.eid === eid)) return {coins, first: false, again: true};
    S.log(Object.assign({act: "play", item: area + ":run", eid, coins, total: 3}, info));
    JP.piggy.wallet.add(area + "-" + w.run + "-coins", coins, area);
    return {coins, first};
  }
  const best = area => S.events.filter(e => e.act === "play" && e.item === area + ":run").reduce((a, e) => Math.max(a, e.score || 0), 0);
  const store = key => ({
    save(w) { try { if (w && !w.done) localStorage.setItem(key, JSON.stringify(w)); else localStorage.removeItem(key); } catch (e) {} },
    read() { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  });
  const collected = w => w.coins.filter(c => c.got).length;
  return {seeded, shuffle, force, askFor, kanaView, judge, heard, reward, best, store, collected};
})();
