/* Hiệu ứng môi trường dùng chung cho các khu: lá rơi, cánh hoa, mưa nhẹ có cầu vồng, đom đóm, hạt phép.
   Vẽ theo toạ độ màn hình, số hạt cố định (không tạo thêm khi chơi lâu); chế độ giảm hiệu ứng thì tắt. */
JP.forestFx = (() => {
  const LIMIT = {sun: 10, petals: 26, rain: 46, fireflies: 24};
  const NAME = {sun: "Nắng ấm", petals: "Mùa cánh hoa", rain: "Mưa bụi và cầu vồng", fireflies: "Đêm đom đóm"};
  const COLORS = {sun: ["#a9d9bd", "#cfe8b5"], petals: ["#ffc1d4", "#ffdde8", "#f7a9c0"], rain: ["rgba(235,250,255,.8)"], fireflies: ["#fff4aa"]};
  /* vị trí tính thẳng từ thời gian và số thứ tự nên không có mảng hạt phải dọn */
  const at = (i, k, span) => ((i * k) % span + span) % span;
  function sky(ctx, kind, vw, vh, lit) {
    if (kind === "rain" || lit) {
      const colors = ["rgba(255,150,160,.30)", "rgba(255,200,130,.30)", "rgba(255,240,150,.30)", "rgba(160,230,170,.30)", "rgba(150,200,250,.30)", "rgba(190,170,245,.30)"];
      ctx.lineWidth = 7; colors.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(vw * .34, vh * .72, vh * .52 - i * 7, Math.PI * 1.08, Math.PI * 1.9); ctx.stroke(); });
    }
    if (kind === "fireflies") { ctx.fillStyle = "rgba(92,76,150,.26)"; ctx.fillRect(0, 0, vw, vh); }
  }
  function front(ctx, kind, vw, vh, camX, now, glow) {
    const n = LIMIT[kind] || 0, col = COLORS[kind] || [];
    for (let i = 0; i < n; i++) {
      if (kind === "rain") { const x = at(i, 97, vw + 60) - at(Math.floor(camX), 1, 1) - 30, y = at(i * 61 + now / 3.4, 1, vh + 30) - 20; ctx.strokeStyle = col[0]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); ctx.stroke(); }
      else if (kind === "fireflies") { const x = at(i * 137 - camX * .5 + now / 40, 1, vw + 40) - 20, y = 40 + at(i * 89, 1, Math.max(60, vh - 100)) + Math.sin(now / 600 + i) * 16; glow(x, y, 7 + 3 * Math.sin(now / 240 + i * 2), "rgba(255,244,170,.95)"); }
      else { const speed = kind === "petals" ? 24 : 38, x = at(i * 149 - camX * .7 + Math.sin(now / 900 + i) * 26 + now / (kind === "petals" ? 55 : 110), 1, vw + 60) - 30, y = at(i * 83 + now / speed, 1, vh + 40) - 20; ctx.save(); ctx.translate(x, y); ctx.rotate(now / 520 + i); ctx.globalAlpha = .85; ctx.fillStyle = col[i % col.length]; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.8, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  /* Bụi cỏ lay theo gió, đặt dọc mặt đất */
  function grass(ctx, x, y, now, seed) {
    const sway = Math.sin(now / 520 + seed) * 3.2; ctx.strokeStyle = seed % 2 ? "#6fb58f" : "#8cc9a5"; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.beginPath();
    [[-5, 10], [0, 15], [5, 11]].forEach(([dx, h]) => { ctx.moveTo(x + dx, y + 2); ctx.quadraticCurveTo(x + dx, y - h * .5, x + dx * 1.7 + sway, y - h); }); ctx.stroke();
  }
  /* Vòng sáng lan ra khi cây cầu liền lại */
  function wave(ctx, x, y, k) { if (k <= 0 || k >= 1) return; ctx.strokeStyle = `rgba(255,246,190,${(1 - k) * .9})`; ctx.lineWidth = 10 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 30 + k * 520, 0, 7); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + k * 360, 0, 7); ctx.stroke(); }
  return {LIMIT, NAME, sky, front, grass, wave};
})();
