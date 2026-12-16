/* Thành phần bố cục dùng chung (giao diện 1.11.0): thẻ "học tiếp", ô lớn có chữ nổi, dáng núi Phú Sĩ. */
JP.tiles = (() => {
  const u = JP.u;
  const COLORS = 6;
  /* o: {href, glyph, name, desc (HTML), pct, color, off (lý do không dùng được)} */
  function big(o, i = 0) {
    const tag = o.off ? "div" : "a";
    return `<${tag} class="bt c${(o.color === undefined ? i : o.color) % COLORS}${o.off ? " off" : ""}" ${o.off ? `aria-disabled="true"` : `href="${o.href}"`}>
      <span class="bt-g jp" lang="ja" aria-hidden="true">${o.glyph}</span><b>${u.esc(o.name)}</b>${o.desc ? `<small>${o.desc}</small>` : ""}${o.pct === undefined ? "" : `<span class="progress"><i style="width:${o.pct}%"></i></span>`}</${tag}>`;
  }
  const grid = list => `<div class="bt-grid">${list.map(big).join("")}</div>`;
  /* o: {label, title, pct, note (HTML), href, btn, id} */
  function next(o) {
    return `<section class="card nextcard"><div class="nc-row"><div><p class="eyebrow">${u.esc(o.label)}</p><h2>${u.esc(o.title)}</h2></div>${o.pct === undefined ? "" : `<span class="nc-pct num">${o.pct}%</span>`}</div>
      ${o.pct === undefined ? "" : `<div class="progress"><i style="width:${o.pct}%"></i></div>`}
      <div class="nc-row">${o.note ? `<span class="muted small">${o.note}</span>` : "<span></span>"}<a class="btn primary" href="${o.href}"${o.id ? ` id="${o.id}"` : ""}>${u.esc(o.btn)}</a></div></section>`;
  }
  const fuji = `<svg class="fuji" viewBox="0 0 230 84" aria-hidden="true"><circle cx="186" cy="22" r="13" fill="#f5c5d2"/><path d="M0 84L78 26Q96 12 114 26L230 84Z" fill="#b9aae8"/><path d="M78 26Q96 12 114 26L124 33L112 31L104 39L96 30L86 38L80 31L68 33Z" fill="#fff"/></svg>`;
  /* Bài tiếp theo trong lộ trình, dùng ở Trang chủ, Lộ trình */
  function lessonCard() {
    const ui = JP.ui, L = ui.nextLesson();
    if (!L) return next({label: "Đã hoàn tất", title: "Bạn đã học hết các bài hiện có", href: "#path", btn: "Xem lại", note: "Tiếp tục ôn tập để nhớ lâu."});
    const s = JP.C.stageOf(L.stage), p = ui.stageProgress(s), started = !!JP.S.lesson(L.id);
    return next({label: started ? "Đang học dở" : "Bài tiếp theo", title: L.title, pct: u.pct(p.done, p.total), href: "#lesson/" + L.id, btn: started ? "Học tiếp" : "Bắt đầu bài",
      note: `${u.esc(s.name)}: ${p.done}/${p.total} bài · bài này khoảng ${L.minutes} phút`});
  }
  return {big, grid, next, fuji, lessonCard};
})();
