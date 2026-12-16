/* Nhiệm vụ phụ và bộ sưu tập dùng chung cho các khu của Piggy Adventure. Nội dung nằm trong dữ liệu của khu.
   Nhiệm vụ: {id, name, giver, steps: [{type, npc, item, n, flag, text}]}
   type: talk (nói chuyện) · collect (nhặt đủ đồ) · flag (khám phá một nơi) · pick (chọn đúng vật) · give (đưa cho nhân vật).
   Bộ sưu tập: mỗi món tìm được ghi một sự kiện có mã cố định, nên tải lại hay đồng bộ không nhân đôi. */
JP.quest = (() => {
  const S = JP.S;
  const create = def => ({id: def.id, step: 0, count: 0, done: false});
  const current = (def, st) => st.done ? null : def.steps[st.step] || null;
  function advance(def, st) { st.step++; st.count = 0; if (st.step >= def.steps.length) st.done = true; return {advanced: true, done: st.done, step: current(def, st)}; }
  /* Một việc vừa xảy ra. Trả về null nếu không liên quan tới bước hiện tại */
  function event(def, st, ev) {
    const s = current(def, st); if (!s) return null;
    if (ev.type === "talk" && (s.type === "talk" || s.type === "give") && s.npc === ev.npc) return advance(def, st);
    if (ev.type === "collect" && s.type === "collect" && s.item === ev.item) { st.count++; return st.count >= s.n ? advance(def, st) : {advanced: false, count: st.count, n: s.n}; }
    if (ev.type === "flag" && s.type === "flag" && s.flag === ev.flag) return advance(def, st);
    if (ev.type === "pick" && s.type === "pick") return advance(def, st);
    return null;
  }
  const label = (def, st) => { if (st.done) return "Nhiệm vụ phụ đã xong"; const s = current(def, st); return s.text + (s.type === "collect" ? ` (${st.count}/${s.n})` : ""); };

  /* ----- Bộ sưu tập ----- */
  const key = (area, id) => area + ":" + id;
  const found = (area, id) => S.events.some(e => e.act === "find" && e.item === key(area, id));
  function find(area, id) { if (found(area, id)) return false; S.log({act: "find", item: key(area, id), eid: "find-" + key(area, id), src: "game:" + area}); return true; }
  const progress = (area, catalog) => { const have = catalog.filter(c => found(area, c.id)); return {have: have.length, total: catalog.length}; };
  return {create, current, event, label, found, find, progress};
})();
