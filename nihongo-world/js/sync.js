/* Đồng bộ tiến độ học online qua Firebase (gói miễn phí).
   - Chỉ hoạt động khi đã điền js/sync-config.js, có Internet và người học đã đăng nhập Google.
   - Dữ liệu trên máy (IndexedDB) vẫn là bản chính: mất mạng vẫn học bình thường, có mạng lại thì tự gửi lên.
   - Mỗi lần đồng bộ: tải bản online (nếu máy khác vừa thay đổi) → gộp vào máy này → gửi bản đã gộp lên.
     Cách gộp giống "Nhập dữ liệu → Gộp": giữ phần tốt hơn/mới hơn, không mất câu trả lời của máy nào.
   - Trên Firestore: users/{uid} (thông tin) + users/{uid}/chunks/{i} (bản sao lưu đã nén, chia nhỏ). */
JP.sync = (() => {
  const u = JP.u, S = JP.S;
  const CDN = "https://www.gstatic.com/firebasejs/10.12.2/";
  const CHUNK = 900000;            /* byte mỗi phần (Firestore giới hạn 1 MiB/tài liệu) */
  const DELAY = 30000;             /* gửi lên sau 30 giây kể từ thao tác cuối */
  const st = {state: "off", msg: "", last: 0, user: null};
  const subs = new Set();
  let fb = null, loading = null, user = null, busy = false, again = false, dirty = false, applying = false, timer = null, retries = 0;

  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  st.last = +ls.get("jp-sync-last") || 0;
  /* Chưa từng ghi cờ (bản cũ) → coi như còn dữ liệu chưa gửi, để gửi lại một lần */
  dirty = ls.get("jp-sync-dirty") !== "0";
  function setDirty(v) { dirty = v; ls.set("jp-sync-dirty", v ? "1" : "0"); }
  const configured = () => !!(JP.syncConfig && JP.syncConfig.apiKey && JP.syncConfig.projectId);
  const emit = () => subs.forEach(f => { try { f(st); } catch (e) { console.warn(e); } });
  const set = (state, msg) => { st.state = state; st.msg = msg || ""; emit(); };

  const ERR = {
    "auth/unauthorized-domain": "Địa chỉ web này chưa được cho phép trong Firebase (Authentication → Settings → Authorized domains).",
    "auth/network-request-failed": "Lỗi mạng khi đăng nhập. Hãy thử lại.",
    "auth/operation-not-allowed": "Chưa bật đăng nhập Google trong Firebase (Authentication → Sign-in method).",
    "auth/popup-blocked": "Trình duyệt đã chặn cửa sổ đăng nhập. Hãy bấm lại một lần nữa, hoặc cho phép cửa sổ bật lên, hoặc mở app bằng Safari/Chrome.",
    "auth/operation-not-supported-in-this-environment": "Trình duyệt này không đăng nhập Google được. Hãy mở app bằng Safari (iPhone) hoặc Chrome (Android).",
    "auth/web-storage-unsupported": "Trình duyệt đang chặn bộ nhớ (ví dụ chế độ ẩn danh). Hãy mở app bằng cửa sổ thường của Safari/Chrome.",
    "permission-denied": "Firebase từ chối truy cập. Kiểm tra lại phần Rules của Firestore.",
    "unavailable": "Không kết nối được máy chủ Firebase. Sẽ thử lại khi có mạng."
  };
  const errMsg = e => ERR[e && e.code] || (e && e.message) || "Lỗi không rõ.";

  /* Tải thư viện Firebase khi cần (cần Internet) */
  function load() {
    if (fb) return Promise.resolve(fb);
    if (!loading) loading = (async () => {
      const [app, auth, fs] = await Promise.all(["firebase-app.js", "firebase-auth.js", "firebase-firestore.js"].map(f => import(CDN + f)));
      const a = app.initializeApp(JP.syncConfig);
      fb = {auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a)};
      auth.onAuthStateChanged(fb.A, x => {
        user = x;
        st.user = x ? {name: x.displayName || "", email: x.email || ""} : null;
        if (x) { set("idle"); syncNow(); } else set("signed-out");
      });
      return fb;
    })().catch(e => { loading = null; throw e; });
    return loading;
  }

  function start() {
    if (!configured()) return set("unconfigured");
    if (!JP.net.online) return set("offline");
    set("loading");
    load().catch(e => { console.warn(e); set("error", "Không tải được thư viện đồng bộ (cần Internet)."); });
  }

  /* Trình duyệt nằm trong app khác (Zalo, Facebook, Teams…): Google thường không cho đăng nhập ở đó */
  function inApp(ua = navigator.userAgent, standalone = navigator.standalone) {
    if (/FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(ua)) return true;
    return /iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua) && !standalone;
  }
  /* Chỉ dùng cửa sổ bật lên. Không dùng signInWithRedirect: app nằm ở github.io còn trang đăng nhập ở
     firebaseapp.com, trình duyệt điện thoại tách bộ nhớ hai nơi nên báo lỗi "missing initial state". */
  async function signIn() {
    if (!configured()) return;
    if (!JP.net.online) return u.toast("Cần Internet để đăng nhập.");
    try {
      if (!fb) { await load(); }
      await fb.auth.signInWithPopup(fb.A, new fb.auth.GoogleAuthProvider());
    } catch (e) {
      if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
      console.warn(e); set("error", errMsg(e));
    }
  }
  async function signOut() {
    if (!fb) return;
    if (dirty) await syncNow();
    await fb.auth.signOut(fb.A);
    u.toast("Đã đăng xuất. Dữ liệu trên máy này vẫn được giữ nguyên.");
  }

  /* Nén gzip nếu trình duyệt hỗ trợ (dữ liệu lịch sử nhỏ đi khoảng 10 lần) */
  async function pack(text) {
    if (window.CompressionStream) {
      const s = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
      return {enc: "gz", bytes: new Uint8Array(await new Response(s).arrayBuffer())};
    }
    return {enc: "plain", bytes: new TextEncoder().encode(text)};
  }
  async function unpack(bytes, enc) {
    if (enc === "gz") {
      if (!window.DecompressionStream) throw new Error("Trình duyệt này quá cũ để đọc dữ liệu đồng bộ. Hãy cập nhật trình duyệt.");
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    }
    return new TextDecoder().decode(bytes);
  }

  const conflict = () => Object.assign(new Error("Bản online vừa được máy khác thay đổi. App sẽ tải lại và gộp."), {code: "sync-conflict"});
  async function pull(meta) {
    const {fs, D} = fb, parts = [];
    for (let i = 0; i < meta.chunks; i++) {
      const s = await fs.getDoc(fs.doc(D, "users", user.uid, "chunks", String(i)));
      if (!s.exists()) throw new Error("Bản online bị thiếu một phần. Sẽ gửi lại bản trên máy này.");
      /* Nhiều phần phải cùng một lần gửi; lệch tức là đang có máy khác ghi dở: đọc lại, không ghép lẫn */
      if (meta.chunks > 1 && s.data().rev !== meta.rev) throw conflict();
      parts.push(s.data().d.toUint8Array());
    }
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let off = 0; parts.forEach(p => { all.set(p, off); off += p.length; });
    return S.parseImport(await unpack(all, meta.enc));
  }

  /* "Chữ ký" phần dữ liệu mà phép gộp làm cho giống nhau giữa các máy.
     Dùng để biết máy này có gì mới hơn bản online hay không (tránh hai máy gửi qua gửi lại mãi). */
  function signature(o) {
    const k = o.kv, sorted = a => u.uniq(a).sort();
    return JSON.stringify([
      sorted(Object.entries(k.lessons || {}).map(([id, v]) => [id, v.status, v.best || 0, v.attempts || 0].join("|"))),
      sorted(k.favs || []),
      sorted(Object.entries(k.daily || {}).map(([d, v]) => [d, v.review || 0, v.learn || 0, v.practice || 0, v.test || 0].join("|"))),
      sorted((k.tests || []).map(t => t.t + "|" + t.id)),
      sorted(o.srs.map(c => [c.id, c.last || 0, c.right || 0, c.wrong || 0, c.lapses || 0, c.iv, c.due].join("|"))),
      sorted(o.events.map(S.eventKey)),
      sorted(Object.entries(k.sessions || {}).map(([d, v]) => d + "|" + v.map(x => x.join(",")).sort().join(";"))),
      sorted(Object.entries(k.mistakeLog || {}).map(([id, v]) => id + "|" + v.hide + "|" + v.t)),
      sorted(o.notes.map(n => n.t + "|" + (n.title || ""))),
      sorted(Object.entries(k.favLog || {}).map(([id, v]) => id + "|" + v.on + "|" + v.t)),
      sorted(Object.keys(k.noteDel || {})),
      sorted(Object.entries(k.laterLog || {}).map(([id, v]) => id + "|" + v.on + "|" + v.t)),
      sorted(Object.entries(k.prefLog || {}).map(([id, v]) => id + "|" + v.v + "|" + v.t))
    ]);
  }

  /* expected: mã phiên bản online đã đọc và gộp. Chỉ ghi khi online vẫn đúng phiên bản đó. */
  async function push(expected) {
    const {fs, D} = fb;
    setDirty(false);
    try { await upload(fs, D, expected); } catch (e) { setDirty(true); throw e; }
  }
  async function upload(fs, D, expected) {
    const {enc, bytes} = await pack(S.exportData());
    /* Một giao dịch Firestore chứa khoảng 10 MiB: vượt thì dừng, giữ nguyên bản online */
    if (bytes.length > 9e6) throw new Error("Dữ liệu đồng bộ quá lớn. Hãy xuất tệp sao lưu và báo người làm app.");
    const n = Math.max(1, Math.ceil(bytes.length / CHUNK));
    const rev = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const meta = fs.doc(D, "users", user.uid);
    /* Đọc lại phiên bản và ghi mọi phần trong cùng một giao dịch: máy khác gửi chen vào thì hủy, không ghi đè */
    await fs.runTransaction(D, async tx => {
      const s = await tx.get(meta);
      if ((s.exists() ? s.data().rev : null) !== expected) throw conflict();
      for (let j = 0; j < n; j++) tx.set(fs.doc(D, "users", user.uid, "chunks", String(j)), {d: fs.Bytes.fromUint8Array(bytes.subarray(j * CHUNK, (j + 1) * CHUNK)), rev});
      tx.set(meta, {rev, chunks: n, enc, size: bytes.length, schema: 1, app: JP.VERSION, updatedAt: fs.serverTimestamp()});
    });
    ls.set("jp-sync-rev-" + user.uid, rev);
  }
  async function syncNow(manual) {
    if (!user || !fb) { if (manual) u.toast("Hãy đăng nhập trước."); return; }
    if (!JP.net.online) { set("offline"); return; }
    if (busy) { again = true; return; }
    if (otherOwner()) { set("conflict"); return; } /* chờ người học chọn, không tự gộp sang tài khoản khác */
    busy = true; clearTimeout(timer); timer = null; set("syncing");
    let merged = false, localHasMore = false;
    try {
      const {fs, D} = fb;
      const snap = await fs.getDoc(fs.doc(D, "users", user.uid));
      const meta = snap.exists() ? snap.data() : null;
      const known = ls.get("jp-sync-rev-" + user.uid);
      if (meta && meta.rev !== known) {
        let remote = null;
        /* Không đọc được bản online (lỗi mạng, định dạng…) thì dừng, tuyệt đối không ghi đè lên nó.
           Chỉ khi bản online thiếu phần mới gửi lại bản trên máy. */
        try { remote = await pull(meta); } catch (e) { if (!/thiếu một phần/.test(e.message)) throw e; console.warn(e); localHasMore = true; }
        if (remote) {
          const remoteSig = signature(remote); /* tính trước khi gộp */
          applying = true;
          try {
            await S.importData(remote, "merge");
            /* Máy mới chưa đặt tên → dùng cài đặt từ bản online (trừ giọng đọc, vì giọng khác nhau theo máy) */
            if (!S.settings.name && remote.kv.settings && remote.kv.settings.name) {
              const keep = S.settings.voice; Object.assign(S.settings, remote.kv.settings, {voice: keep}); S.save("settings"); JP.applyTheme();
            }
          } finally { applying = false; }
          merged = true;
          if (signature(S.parseImport(S.exportData())) !== remoteSig) localHasMore = true;
        }
      }
      if (dirty || !meta || localHasMore) await push(meta ? meta.rev : null);
      else if (meta.rev !== known) ls.set("jp-sync-rev-" + user.uid, meta.rev);
      st.last = Date.now(); ls.set("jp-sync-last", String(st.last));
      ls.set("jp-sync-owner", user.uid);
      retries = 0;
      set("idle");
      if (merged) refreshView();
    } catch (e) {
      console.warn("Đồng bộ lỗi", e);
      if (e.code === "sync-conflict" && retries < 3) { retries++; again = true; set("idle"); }
      else { retries = 0; set("error", errMsg(e)); }
    } finally {
      busy = false;
      if (again) { again = false; setTimeout(syncNow, 1000); }
    }
  }

  /* Chỉ chạy khi người học xác nhận: lấy dữ liệu trên máy này thay bản online (ví dụ sau khi hoàn tác một lần nhập).
     Trước đó tải bản online về thành tệp để còn đường quay lại. Không đọc được bản online thì dừng. */
  async function overwriteCloud() {
    if (!user || !fb) throw new Error("Hãy đăng nhập trước.");
    if (!JP.net.online) throw new Error("Cần Internet.");
    if (busy) throw new Error("Đang đồng bộ, hãy thử lại sau ít giây.");
    if (otherOwner()) throw new Error("Máy này đang chờ bạn chọn cách xử lý khi đổi tài khoản.");
    busy = true; clearTimeout(timer); timer = null; set("syncing");
    try {
      const snap = await fb.fs.getDoc(fb.fs.doc(fb.D, "users", user.uid)), meta = snap.exists() ? snap.data() : null;
      if (meta) u.download("nhugnihon-ban-tren-mang-truoc-khi-ghi-de-" + u.dayKey() + ".json", JSON.stringify(await pull(meta)));
      await push(meta ? meta.rev : null);
      st.last = Date.now(); ls.set("jp-sync-last", String(st.last)); ls.set("jp-sync-owner", user.uid);
      set("idle");
    } catch (e) { set("error", errMsg(e)); throw e; } finally { busy = false; }
  }

  /* ----- Đổi tài khoản trên cùng máy ----- */
  /* Tài khoản mà dữ liệu trên máy này đang thuộc về (bản cũ chưa ghi: suy ra từ lần đồng bộ trước) */
  function owner() {
    const o = ls.get("jp-sync-owner"); if (o) return o;
    try { const ks = Object.keys(localStorage).filter(k => k.startsWith("jp-sync-rev-")); return ks.length === 1 ? ks[0].slice(12) : ""; } catch (e) { return ""; }
  }
  const hasLocalData = () => S.events.length > 0 || Object.keys(S.srs).length > 0 || S.notes.length > 0;
  function otherOwner() { const o = owner(); return !!(user && o && o !== user.uid && hasLocalData()); }
  /* choice: "merge" gộp dữ liệu máy này vào tài khoản đang đăng nhập; "download" tải bản sao lưu máy này rồi chỉ dùng dữ liệu của tài khoản */
  async function resolveOwner(choice) {
    if (!user || !fb || busy) return;
    try {
      /* Quên mọi mốc đã đồng bộ: dữ liệu máy này sắp đổi chủ, nên phải đọc lại bản online trước khi gửi,
         nếu không bản online (kể cả của tài khoản từng đăng nhập) có thể bị ghi đè. */
      try { Object.keys(localStorage).filter(k => k.startsWith("jp-sync-rev-")).forEach(k => localStorage.removeItem(k)); } catch (e) {}
      if (choice === "download") {
        u.download("nhugnihon-truoc-khi-doi-tai-khoan-" + u.dayKey() + ".json", S.exportData());
        const snap = await fb.fs.getDoc(fb.fs.doc(fb.D, "users", user.uid));
        const meta = snap.exists() ? snap.data() : null;
        const remote = meta ? await pull(meta) : {kv: {settings: S.settings, lessons: {}, favs: [], daily: {}, tests: [], placement: null}, srs: [], events: [], notes: []};
        applying = true;
        try { await S.importData(remote, "replace"); } finally { applying = false; }
        setDirty(false);
        if (meta) ls.set("jp-sync-rev-" + user.uid, meta.rev);
      } else setDirty(true);
      ls.set("jp-sync-owner", user.uid);
      await syncNow();
      refreshView();
    } catch (e) { console.warn(e); set("error", errMsg(e)); }
  }

  /* Vẽ lại trang sau khi nhận dữ liệu từ máy khác (trừ khi đang làm bài) */
  function refreshView() {
    if (u.$(".quiz, .flash", u.$("#view"))) return;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  /* Đánh dấu "có thay đổi" mỗi khi app ghi dữ liệu học tập */
  function markDirty() {
    if (applying) return;
    setDirty(true); /* ghi nhớ cả khi chưa đăng nhập xong hoặc app bị đóng trước khi kịp gửi */
    schedule();
  }
  /* Không lùi hẹn giờ ở mỗi lần ghi: đang học thì cứ vài giây lại ghi, lùi mãi sẽ không bao giờ gửi */
  function schedule() { if (user && !timer) timer = setTimeout(() => { timer = null; syncNow(); }, DELAY); }
  ["put", "add", "del", "bulkPut", "clear"].forEach(k => {
    const f = JP.db[k];
    JP.db[k] = function () { const r = f.apply(this, arguments); markDirty(); return r; };
  });

  /* Rời trang → gửi ngay; quay lại trang → kiểm tra thay đổi từ máy khác */
  document.addEventListener("visibilitychange", () => {
    if (!user) return;
    if (document.visibilityState === "hidden") { if (dirty) syncNow(); }
    else if (Date.now() - st.last > 10000) syncNow();
  });
  window.addEventListener("focus", () => { if (user && Date.now() - st.last > 10000) syncNow(); });
  /* App đang mở: mỗi phút kiểm tra thay đổi từ máy khác (không làm giữa chừng bài tập) */
  setInterval(() => {
    if (user && document.visibilityState === "visible" && !busy && !u.$(".quiz, .flash", u.$("#view"))) syncNow();
  }, 60000);
  JP.net.on(online => {
    if (!configured()) return;
    if (online) { if (user) syncNow(); else if (!fb) start(); else set("signed-out"); }
    else set("offline");
  });

  return {
    start, signIn, signOut, inApp, resolveOwner, overwriteCloud, syncNow: () => syncNow(true), configured,
    /* Chỉ dùng cho tools/test.html: thay Firebase bằng bản giả trong bộ nhớ */
    useBackend: (backend, who) => { fb = backend; user = who; retries = 0; setDirty(!!backend); },
    get status() { return st; }, get pending() { return dirty; },
    on: f => { subs.add(f); return () => subs.delete(f); }
  };
})();
