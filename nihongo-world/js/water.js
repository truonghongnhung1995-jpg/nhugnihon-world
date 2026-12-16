/* Hệ thống mặt nước dùng chung: bè trôi theo dòng, bệ dập dềnh, bè đổi bến theo công tắc và thủy triều.
   Mọi vị trí tính thẳng từ thời gian và trạng thái công tắc nên lưu, tải và dự đoán đều cho cùng kết quả. */
JP.water = (() => {
  const EASE = 1.3; /* giây để bè đổi bến hoặc nước lên xuống */
  const smooth = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
  /* Mức chuyển của một công tắc: 0 = tắt, 1 = bật, ở giữa khi đang chuyển */
  function level(w, id, t = w.t) {
    const on = !!(w.sw || {})[id], at = (w.swT || {})[id];
    if (at === undefined) return on ? 1 : 0;
    const k = smooth((t - at) / EASE); return on ? k : 1 - k;
  }
  function toggle(w, id) { w.sw[id] = !w.sw[id]; (w.swT || (w.swT = {}))[id] = w.t; return w.sw[id]; }
  const surf = (n, x, y, width, wide) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y, kind: "mover"});
  /* speed < 1 cho bè chậm lại; wide làm bè rộng hơn khi bật trợ giúp */
  function drift(d, t, speed, wide) {
    const [n, x, y, width, range, T, phase] = d, k = (t * speed / T + phase) % 1, pos = k < 0.64 ? smooth(k / 0.64) : 1 - smooth((k - 0.64) / 0.36);
    return Object.assign(surf(n, x + range * pos, y, width, wide), {flow: k < 0.64 ? 1 : -1, raft: true});
  }
  const bob = (b, t, speed, wide) => { const [n, x, y, width, amp, T, phase] = b; return Object.assign(surf(n, x, y + amp * Math.sin(2 * Math.PI * (t * speed / T + phase)), width, wide), {bob: true}); };
  function shift(w, s, t, wide) { const [n, width, a, b, id] = s, k = level(w, id, t); return Object.assign(surf(n, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, width, wide), {raft: true}); }
  /* Thủy triều: bệ phao đi theo mực nước; bệ thấp chỉ đứng được khi nước còn dưới nửa */
  function tide(w, T, t, wide) {
    const k = level(w, "tide", t);
    return T.floats.map(([n, x, width, low, high]) => Object.assign(surf(n, x, low + (high - low) * k, width, wide), {float: true}))
      .concat(k < 0.5 ? T.low.map(([n, x, y, width, kind]) => ({n, x0: x - wide / 2, x1: x + width + wide / 2, y, kind})) : []);
  }
  const poolY = (w, T, t) => { const [, , low, high] = T.pool; return low + (high - low) * level(w, "tide", t); };
  return {EASE, level, toggle, drift, bob, shift, tide, poolY};
})();
