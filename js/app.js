/* Khởi động app: định tuyến theo hash, giao diện sáng/tối, trạng thái mạng, service worker (offline). */
(() => {
  const u = JP.u, S = JP.S;
  const MOBILE = {home: "home", study: "study", path: "study", lesson: "study", kana: "study", vocab: "study", word: "study", topic: "study", coach: "home", memory: "ontap", lab: "practice", challenge: "practice", adventure: "practice", cafe: "practice", detective: "practice", bubble: "practice", town: "practice", forest: "practice", island: "practice", mountain: "practice", world: "world", map: "me", search: "study", practice: "practice", games: "practice", read: "practice", listen: "practice", talk: "practice", exam: "practice", drill: "practice", compose: "practice", shadow: "practice", ontap: "ontap", review: "ontap", mistakes: "ontap", me: "me", profile: "me", tutor: "me"};
  const NAV = {study: "path", ontap: "ontap", me: "profile", shadow: "practice", exam: "practice", drill: "practice", compose: "practice", search: "vocab", read: "practice", listen: "practice", talk: "practice", mistakes: "ontap", word: "vocab", topic: "vocab", coach: "home", memory: "ontap", lab: "practice", challenge: "practice", adventure: "practice", cafe: "practice", detective: "practice", bubble: "practice", town: "practice", forest: "practice", island: "practice", mountain: "practice", world: "world", map: "profile", home: "home", path: "path", lesson: "path", review: "ontap", kana: "path", vocab: "vocab", practice: "practice", games: "practice", tutor: "tutor", profile: "profile"};
  const TITLE = {world3d: "Thế giới 3D", study: "Học", ontap: "Ôn tập", me: "Tôi", shadow: "Shadowing", exam: "Thi thử", drill: "Chia từ", compose: "Dịch và viết", search: "Tra cứu", read: "Đọc hiểu", listen: "Luyện nghe", talk: "Hội thoại", mistakes: "Lỗi sai", word: "Chi tiết từ", topic: "Chủ đề từ vựng", coach: "Kế hoạch hôm nay", memory: "Memory Lab", lab: "Sentence Lab", challenge: "Nhiệm vụ thực tế", adventure: "Piggy Adventure", cafe: "Piggy Café", detective: "Piggy Detective", bubble: "Kana Bubble", town: "Khu phố nhỏ", forest: "Hiragana Forest", island: "Katakana Island", mountain: "Kanji Mountain", world: "Sakura-machi", map: "Bản đồ kiến thức", home: "Trang chủ", path: "Lộ trình", lesson: "Bài học", review: "Ôn tập", kana: "Bảng chữ", vocab: "Từ vựng", practice: "Luyện tập", games: "Trò chơi", tutor: "Gia sư AI", profile: "Hồ sơ"};

  /* ----- Giao diện sáng/tối ----- */
  JP.applyTheme = () => {
    const t = S.settings.theme;
    if (t === "light" || t === "dark") document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
    const dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? "#2a2640" : "#fff8ef";
    document.documentElement.dataset.motion = S.settings.motion === "off" ? "off" : "on";  };
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => JP.applyTheme());

  /* ----- Trò chơi lớn: chỉ tải mã khi mở, để không làm chậm lúc khởi động ----- */
  const LAZY = {adventure: ["js/adventure.js", "js/adventure-view.js"], cafe: ["js/piggy.js", "js/cafe.js"], detective: ["js/piggy.js", "js/detective.js"], bubble: ["js/piggy.js", "js/bubble.js"], town: ["js/piggy.js", "js/town.js"],
    forest: ["js/piggy.js", "data/forest.js", "js/platformer.js", "js/quest.js", "js/learn.js", "js/area.js", "js/forest.js", "js/forest-art.js", "js/forest-fx.js", "js/forest-audio.js", "js/area-view.js", "js/forest-view.js"],
    island: ["js/piggy.js", "data/island.js", "js/platformer.js", "js/quest.js", "js/learn.js", "js/area.js", "js/water.js", "js/kana-path.js", "js/island.js", "js/forest-art.js", "js/island-art.js", "js/forest-fx.js", "js/forest-audio.js", "js/area-view.js", "js/island-view.js"],
    mountain: ["js/piggy.js", "data/mountain.js", "js/platformer.js", "js/quest.js", "js/learn.js", "js/area.js", "js/water.js", "js/kanji-learn.js", "js/climb.js", "js/mountain.js", "js/forest-art.js", "js/mountain-art.js", "js/forest-fx.js", "js/forest-audio.js", "js/area-view.js", "js/mountain-view.js"],
    world3d: ["js/world3d-view.js"],
    world: ["js/world-data.js", "js/world-story.js", "js/world-magic.js", "js/world-fx.js", "js/world-assets.js", "js/world-env.js", "js/world-sprites.js", "js/world-char.js", "js/world-room.js", "js/world-art.js", "js/world.js", "js/world-view.js"]};
  const script = src => new Promise((resolve, reject) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = resolve; s.onerror = () => { s.remove(); reject(new Error(src)); }; document.body.appendChild(s); });
  Object.entries(LAZY).forEach(([name, files]) => {
    const loader = async (root, id) => {
      root.innerHTML = `<p class="muted">Đang tải trò chơi…</p>`;
      try { await Promise.all(files.filter(f => !document.querySelector(`script[src="${f}"]`)).map(script)); }
      catch (e) { root.innerHTML = `<div class="card"><p>Không tải được trò chơi. Hãy kiểm tra mạng rồi thử lại.</p><a class="btn" href="#games">Về trò chơi</a></div>`; return; }
      if ((location.hash.replace(/^#\/?/, "") || "world").split("/")[0] === name && JP.views[name] !== loader) JP.views[name](root, id);
    };
    JP.views[name] = loader;
  });

  /* ----- Định tuyến ----- */
  function route() {
    const view = u.$("#view");
    const [name, a, b] = (location.hash.replace(/^#\/?/, "") || "world").split("/").map(decodeURIComponent);
    const key = JP.views[name] && TITLE[name] ? name : "home";
    JP.ui.close();
    if (JP.games) JP.games.stop();
    if (window.speechSynthesis) speechSynthesis.cancel();
    u.$$(".nav a").forEach(x => x.setAttribute("aria-current", x.dataset.nav === (matchMedia("(max-width: 899px)").matches ? MOBILE[key] : NAV[key]) ? "page" : "false"));
    document.title = TITLE[key] + " · Nhugnihon World";
    try {
      if (key === "lesson") JP.views.lesson(view, a, b);
      else if (key === "practice") JP.views.practice(view, a);
      else if (key === "profile") JP.views.profile(view, a);
      else if (key === "vocab") JP.views.vocab(view, a);
      else if (key === "games") JP.views.games(view, a);
      else if (key === "word") JP.views.word(view, a);
      else if (key === "kana") JP.views.kana(view, a);
      else if (["read", "listen", "talk", "exam", "drill", "compose", "shadow", "topic", "coach", "lab", "challenge", "memory", "adventure", "cafe", "detective", "bubble", "town", "forest", "island", "mountain", "world", "world3d"].includes(key)) JP.views[key](view, a);
      else JP.views[key](view);
    } catch (e) {
      console.error(e);
      view.innerHTML = `<div class="card empty-state"><div class="result-pig">${JP.mascot ? JP.mascot.svg("retry", {size: 110}) : ""}</div><h2>Có lỗi khi mở trang này</h2><p class="muted small">${u.esc(e.message)}</p><a class="btn primary" href="#home">Về trang chủ</a></div>`;
    }
    window.scrollTo(0, 0);
    const h = view.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); }
  }
  window.addEventListener("hashchange", route);

  /* ----- Trạng thái mạng ----- */
  function netBadge(online) {
    const b = u.$("#netBadge");
    b.textContent = online ? "Online" : "Offline";
    b.className = "net-badge " + (online ? "on" : "off");
    b.title = online ? "Đang có Internet" : "Đang offline: bài học, bài tập và ôn tập vẫn dùng được. Nhận diện giọng nói và chatbot bên ngoài tạm không dùng được.";
  }
  JP.net.on(online => {
    netBadge(online);
    u.toast(online ? "Đã có Internet trở lại." : "Mất kết nối. Bạn vẫn học được offline; các tính năng cần Internet tạm tắt.");
    if (online) JP.checkUpdate(false);
    /* Vẽ lại trang để nút phụ thuộc Internet hiển thị đúng trạng thái (trừ khi đang làm bài) */
    if (!u.$(".quiz, .flash", u.$("#view"))) route();
  });

  /* ----- Service worker: tải sẵn để dùng offline, tự cập nhật khi có mạng ----- */
  let reg = null;
  function showUpdate(worker) {
    const bar = u.$("#updateBar"); bar.hidden = false;
    u.$("#updateLater").onclick = () => { bar.hidden = true; };
    u.$("#updateBtn").onclick = () => { worker.postMessage({type: "skip-waiting"}); };
  }
  JP.checkUpdate = async manual => {
    if (!reg) { if (manual) u.toast("Chế độ offline chưa hoạt động (cần chạy app qua máy chủ web)."); return; }
    if (!JP.net.online) { if (manual) u.toast("Cần Internet để kiểm tra phiên bản mới."); return; }
    try {
      await reg.update();
      if (manual) setTimeout(() => u.toast(reg.waiting ? "Có phiên bản mới." : "Bạn đang dùng phiên bản mới nhất."), 1500);
    } catch (e) { if (manual) u.toast("Không kiểm tra được bản cập nhật."); }
  };
  async function registerSW() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    try {
      reg = await navigator.serviceWorker.register("sw.js");
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) showUpdate(w); });
      });
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) return; reloading = true; location.reload(); });
      navigator.serviceWorker.addEventListener("message", e => {
        if (e.data && e.data.type === "cached") u.toast(e.data.failed ? `Đã tải ${e.data.ok} tệp, ${e.data.failed} tệp lỗi.` : `Đã tải xong ${e.data.ok} tệp để dùng offline.`);
      });
      /* Tự kiểm tra bản mới mỗi 6 giờ khi đang mở */
      setInterval(() => JP.checkUpdate(false), 6 * 3600 * 1000);
    } catch (e) { console.warn("Không đăng ký được service worker", e); }
  }

  /* ----- Khởi động ----- */
  async function boot() {
    await S.load();
    await S.snapshotOnce(); /* trước mọi thao tác học của bản mới */
    JP.applyTheme();
    JP.net.online = navigator.onLine; document.documentElement.classList.toggle("is-offline", !navigator.onLine); netBadge(navigator.onLine);
    const r = JP.validate();
    if (r.errors.length) console.error("Lỗi dữ liệu giáo trình:", r.errors); else console.info("Dữ liệu giáo trình hợp lệ:", r.stats);
    if (r.warnings.length) console.warn("Cảnh báo dữ liệu:", r.warnings);
    if (!S.storageOk) u.toast("Trình duyệt đang chặn bộ nhớ cục bộ. Tiến độ sẽ không được lưu.", 6000);
    route();
    registerSW();
    JP.sync.start();
  }
  boot();
})();
