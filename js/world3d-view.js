/* Thế giới 3D (thử nghiệm): mở trang riêng proto3d/index.html (Three.js ~870 KB) để không làm nặng app chính.
   Trang 3D có nút quay lại thế giới 2D. */
JP.views.world3d = (root) => {
  root.innerHTML = `<div class="card empty-state"><h2>Đang mở quảng trường 3D…</h2><p class="muted small">Nếu không tự mở, bấm nút bên dưới.</p><a class="btn primary" href="proto3d/index.html">Mở Quảng trường Cây Ngôn 3D</a> <a class="btn" href="#world">Về thế giới 2D</a></div>`;
  setTimeout(() => { if (location.hash.replace(/^#\/?/, "").split("/")[0] === "world3d") location.href = "proto3d/index.html"; }, 400);
};
