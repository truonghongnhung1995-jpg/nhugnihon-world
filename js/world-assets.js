/* Khe cắm ảnh minh họa: thả WebP/PNG vào assets/world/ rồi khai báo trong manifest.json.
   Không có ảnh -> game tự dùng hình vector như cũ. */
JP.worldAssets = (() => {
  const imgs = {}; let man = {};
  const load = key => { const m = man[key]; if (!m || imgs[key]) return; const im = new Image(); im.onload = () => { m.ok = true; }; im.onerror = () => { m.bad = true; }; im.src = "assets/world/" + m.src; imgs[key] = im; };
  fetch("assets/world/manifest.json").then(r => r.ok ? r.json() : {}).then(j => { man = j || {}; Object.keys(man).forEach(load); }).catch(() => {});
  /* vẽ ảnh neo tại (x,y) màn hình; trả true nếu đã vẽ */
  const draw = (c, key, x, y, k = 1) => { const m = man[key], im = imgs[key]; if (!m || !m.ok || !im) return false; const w = (m.w || im.naturalWidth) * (m.scale || 1) * k, h = im.naturalHeight / im.naturalWidth * w; c.drawImage(im, x - w * (m.ax == null ? 0.5 : m.ax), y - h * (m.ay == null ? 1 : m.ay), w, h); return true; };
  return {draw, has: key => !!(man[key] && man[key].ok)};
})();
