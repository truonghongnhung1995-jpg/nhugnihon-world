/* Lưu trữ cục bộ (IndexedDB) + trạng thái học tập + lặp lại ngắt quãng (SRS).
   Dữ liệu chỉ nằm trên thiết bị. App không bao giờ tự xóa dữ liệu người học. */
JP.db = (() => {
  const NAME = "nihongo-world", LEGACY = "nihongo-app", VER = 1;
  let dbp = null, ok = true;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) { ok = false; return reject(new Error("no-idb")); }
      const r = indexedDB.open(NAME, VER);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains("kv")) d.createObjectStore("kv");
        if (!d.objectStoreNames.contains("srs")) d.createObjectStore("srs", {keyPath: "id"});
        if (!d.objectStoreNames.contains("events")) d.createObjectStore("events", {keyPath: "id", autoIncrement: true});
        if (!d.objectStoreNames.contains("notes")) d.createObjectStore("notes", {keyPath: "id", autoIncrement: true});
      };
      r.onsuccess = () => { importLegacy(r.result).then(() => resolve(r.result), () => resolve(r.result)); };
      r.onerror = () => { ok = false; reject(r.error); };
    });
    return dbp;
  }
  /* Nhập một lần từ kho của bản cũ ("nihongo-app"), chỉ đọc; không tạo kho cũ nếu nó chưa tồn tại. */
  async function importLegacy(d) {
    const flag = "__world_import";
    const done = await new Promise(res => { try { const q = d.transaction("kv").objectStore("kv").get(flag); q.onsuccess = () => res(!!q.result); q.onerror = () => res(false); } catch (e) { res(false); } });
    if (done) return;
    const old = await new Promise(res => {
      try { const q = indexedDB.open(LEGACY); q.onupgradeneeded = () => { try { q.transaction.abort(); } catch (e) {} }; q.onsuccess = () => res(q.result); q.onerror = () => res(null); q.onblocked = () => res(null); } catch (e) { res(null); }
    });
    if (old && old.objectStoreNames.length) {
      for (const st of ["kv", "srs", "events", "notes"]) {
        if (!old.objectStoreNames.contains(st)) continue;
        const rows = await new Promise(res => { const s = old.transaction(st).objectStore(st); const v = s.getAll(); v.onsuccess = () => { if (st === "kv") { const k = s.getAllKeys(); k.onsuccess = () => res({vals: v.result, keys: k.result}); k.onerror = () => res(null); } else res({vals: v.result}); }; v.onerror = () => res(null); });
        if (!rows) continue;
        await new Promise(res => { const t = d.transaction(st, "readwrite"), s = t.objectStore(st); rows.vals.forEach((v, i) => { if (st === "kv") s.put(v, rows.keys[i]); else s.put(v); }); t.oncomplete = () => res(); t.onerror = () => res(); t.onabort = () => res(); });
      }
      old.close();
    }
    await new Promise(res => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(Date.now(), flag); t.oncomplete = () => res(); t.onerror = () => res(); t.onabort = () => res(); });
  }
  async function tx(store, mode, fn) {
    const d = await open();
    return new Promise((resolve, reject) => {
      const t = d.transaction(store, mode); const s = t.objectStore(store);
      let res; const out = fn(s); if (out) out.onsuccess = () => { res = out.result; };
      t.oncomplete = () => resolve(res); t.onerror = () => reject(t.error); t.onabort = () => reject(t.error);
    });
  }
  return {
    open, get available() { return ok; },
    get: (st, k) => tx(st, "readonly", s => s.get(k)),
    all: st => tx(st, "readonly", s => s.getAll()),
    keys: st => tx(st, "readonly", s => s.getAllKeys()),
    put: (st, v, k) => tx(st, "readwrite", s => k === undefined ? s.put(v) : s.put(v, k)),
    add: (st, v) => tx(st, "readwrite", s => s.add(v)),
    del: (st, k) => tx(st, "readwrite", s => s.delete(k)),
    clear: st => tx(st, "readwrite", s => s.clear()),
    bulkPut: (st, arr) => tx(st, "readwrite", s => { arr.forEach(v => s.put(v)); return null; })
  };
})();

JP.S = (() => {
  const u = JP.u;
  const S = {
    settings: {name: "", minutes: 30, romaji: "auto", mode: "path", theme: "system", rate: 0.9, voice: "", motion: "on"},
    lessons: {},   /* id → {status:"started"|"done", best, attempts, doneAt, startedAt} */
    favs: [],      /* mã mục yêu thích */
    favLog: {},    /* mã mục → {on, t}: lần bấm yêu thích gần nhất, để việc bỏ yêu thích không bị hồi lại khi gộp */
    noteDel: {},   /* khóa ghi chú đã xóa → thời điểm xóa */
    prefLog: {},   /* cài đặt được đồng bộ → {v, t} */
    sessions: {},  /* ngày → [[loại, bắt đầu, kết thúc]]: khoảng thời gian học, để gộp hai máy không đếm trùng */
    mistakeLog: {},/* khóa lỗi sai → {hide, t}: mục người học tự ẩn hoặc mở lại */
    laterLog: {},  /* mã mục → {on, t}: danh sách "cần học lại" do người học tự đánh dấu */
    daily: {},     /* ngày → {review, learn, practice, test} (giây) */
    tests: [],     /* kết quả kiểm tra */
    placement: null,
    srs: {},       /* mã mục → thẻ */
    events: [],    /* lịch sử trả lời */
    notes: [],
    persistent: false, storageOk: true, loaded: false
  };
  const KV = ["settings", "lessons", "favs", "daily", "tests", "placement", "favLog", "noteDel", "laterLog", "prefLog", "sessions", "mistakeLog"];
  const LOGS = ["favLog", "noteDel", "laterLog", "prefLog", "sessions", "mistakeLog"]; /* tệp cũ không có thì coi là rỗng */
  const noteKey = n => n.t + "|" + (n.title || "");

  S.load = async function () {
    try {
      await JP.db.open();
      for (const k of KV) { const v = await JP.db.get("kv", k); if (v !== undefined) S[k] = k === "settings" ? Object.assign(S.settings, v) : v; }
      (await JP.db.all("srs")).forEach(c => { S.srs[c.id] = c; });
      S.events = await JP.db.all("events");
      S.notes = await JP.db.all("notes");
    } catch (e) { S.storageOk = false; console.warn("Không mở được bộ nhớ cục bộ", e); }
    S.loaded = true;
  };
  const saveKV = k => { if (S.storageOk) JP.db.put("kv", S[k], k).catch(e => console.warn(e)); };
  S.save = saveKV;
  S.requestPersist = async () => {
    try { if (navigator.storage && navigator.storage.persist) S.persistent = await navigator.storage.persist(); } catch (e) {}
  };

  /* Cài đặt học từ vựng được đồng bộ: ghi thời điểm từng mục, máy nào đổi sau thì được giữ */
  const SYNC_PREFS = ["newPerDay", "vocabRomaji", "flashFront", "rate"];
  S.setSetting = (k, v) => { S.settings[k] = v; saveKV("settings"); if (SYNC_PREFS.includes(k)) { S.prefLog[k] = {v, t: Date.now()}; saveKV("prefLog"); } };

  /* ----- Bài học ----- */
  S.lesson = id => S.lessons[id] || null;
  S.isDone = id => !!(S.lessons[id] && S.lessons[id].status === "done");
  S.startLesson = id => {
    if (!S.lessons[id]) { S.lessons[id] = {status: "started", startedAt: Date.now(), attempts: 0, best: 0}; saveKV("lessons"); S.log({act: "lesson-start", item: id}); }
  };
  S.lessonResult = (id, score, total, pass) => {
    const L = S.lessons[id] || (S.lessons[id] = {status: "started", startedAt: Date.now(), attempts: 0, best: 0});
    const r = total ? score / total : 0;
    L.attempts++; L.best = Math.max(L.best || 0, r); L.last = r;
    if (r >= pass && L.status !== "done") { L.status = "done"; L.doneAt = Date.now(); }
    saveKV("lessons");
  };

  /* ----- Sự kiện học tập ----- */
  const newId = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  const SESSION = newId();
  S.log = ev => {
    ev.t = Date.now(); ev.day = u.dayKey(ev.t);
    if (!ev.sid) ev.sid = SESSION; /* mã phiên: các sự kiện của một lần mở app */
    const V = JP.data && JP.data.contentVersions, key = ev.item || String(ev.src || "").split("#")[0];
    if (V && V[key] && !ev.v) ev.v = V[key][0]; /* phiên bản nội dung lúc trả lời */
    if (!ev.eid) ev.eid = newId(); /* mã riêng của sự kiện: gộp hay đồng bộ nhiều lần không ghi trùng */
    S.events.push(ev);
    if (S.storageOk) JP.db.add("events", ev).then(id => { ev.id = id; }).catch(e => console.warn(e));
    S.requestPersistOnce();
  };
  let askedPersist = false;
  S.requestPersistOnce = () => { if (!askedPersist) { askedPersist = true; S.requestPersist(); } };
  /* skill: recog | read | listen | write | speak | vocab | grammar | test */
  S.answer = (itemId, ok, skill, src, extra) => {
    const learning = !!(src && JP.C.lessons[src]); /* bài tập, kiểm tra của một bài học */
    S.log(Object.assign({act: "answer", item: itemId, ok: !!ok, skill, src, k: learning ? "learn" : "practice"}, extra));
    /* Đúng nhờ chọn đáp án hoặc có gợi ý (trong trò chơi): chưa chứng tỏ tự nhớ được nên không giãn lịch ôn */
    /* noSrs: nội dung chỉ ghi lịch sử (hội thoại, phản xạ), không có thẻ ôn */
    if (itemId && !(extra && extra.noSrs)) JP.srs.fromAnswer(itemId, ok, !!(extra && (extra.hint || extra.mode === "recog")), learning);
  };
  S.addTest = rec => { rec.t = Date.now(); rec.day = u.dayKey(rec.t); S.tests.push(rec); saveKV("tests"); S.log({act: "test", item: rec.id, ok: rec.pass, score: rec.score, total: rec.total}); };

  /* ----- Thời gian học ----- */
  S.addTime = (kind, sec) => {
    const d = u.dayKey(); const o = S.daily[d] || (S.daily[d] = {review: 0, learn: 0, practice: 0, test: 0});
    o[kind] = (o[kind] || 0) + sec;
    const list = S.sessions[d] || (S.sessions[d] = []), now = Date.now();
    const last = [...list].reverse().find(x => x[0] === kind);
    if (last && now - sec * 1000 - last[2] <= 1500) last[2] += sec * 1000; else list.push([kind, now - sec * 1000, now]);
    clearTimeout(S._dt); S._dt = setTimeout(() => { saveKV("daily"); saveKV("sessions"); }, 3000);
  };
  S.dayTotal = d => { const o = S.daily[d]; return o ? (o.review || 0) + (o.learn || 0) + (o.practice || 0) + (o.test || 0) : 0; };
  /* Một ngày được tính là "có học" khi có ít nhất 1 câu trả lời hoặc 2 phút học */
  S.studied = d => S.dayTotal(d) >= 120 || S.events.some(e => e.day === d && e.act === "answer");
  S.streak = () => {
    let n = 0, t = Date.now();
    const days = new Set(); S.events.forEach(e => { if (e.act === "answer") days.add(e.day); }); /* quét lịch sử một lần */
    const studied = d => days.has(d) || S.dayTotal(d) >= 120;
    if (!studied(u.dayKey(t))) t -= u.DAY; /* Hôm nay chưa học vẫn giữ chuỗi đến hết ngày */
    while (studied(u.dayKey(t))) { n++; t -= u.DAY; }
    return n;
  };

  /* ----- Yêu thích, ghi chú ----- */
  S.isFav = id => S.favs.includes(id);
  S.toggleFav = id => { S.favs = S.isFav(id) ? S.favs.filter(x => x !== id) : S.favs.concat(id); S.favLog[id] = {on: S.isFav(id), t: Date.now()}; saveKV("favs"); saveKV("favLog"); return S.isFav(id); };
  S.isLater = id => !!(S.laterLog[id] && S.laterLog[id].on);
  S.toggleLater = id => { S.laterLog[id] = {on: !S.isLater(id), t: Date.now()}; saveKV("laterLog"); return S.isLater(id); };
  S.addNote = async n => { n.t = Date.now(); if (S.storageOk) n.id = await JP.db.add("notes", n); else n.id = Date.now(); S.notes.push(n); };
  S.delNote = async id => {
    const n = S.notes.find(x => x.id === id); if (n) { S.noteDel[noteKey(n)] = Date.now(); saveKV("noteDel"); }
    S.notes = S.notes.filter(n => n.id !== id); if (S.storageOk) await JP.db.del("notes", id);
  };

  /* ----- Ảnh chụp dữ liệu học trước khi đổi cách tính (chỉ lưu trên máy, tạo một lần) ----- */
  const SNAP = "snapshot-truoc-1.6.1";
  S.snapshotOnce = async () => {
    if (!S.storageOk) return;
    try {
      if (await JP.db.get("kv", SNAP) !== undefined) return;
      const has = Object.keys(S.srs).length || S.events.length || S.notes.length;
      await JP.db.put("kv", has ? S.exportData() : "", SNAP);
    } catch (e) { console.warn("Không lưu được ảnh chụp dữ liệu", e); }
  };
  S.getSnapshot = async () => { try { return S.storageOk ? (await JP.db.get("kv", SNAP)) || "" : ""; } catch (e) { return ""; } };

  /* ----- Gộp dữ liệu hai nơi (nhập tệp, đồng bộ). Gộp lại nhiều lần cho cùng một kết quả. ----- */
  /* Thẻ ôn: lịch lấy theo thẻ được đụng tới sau cùng, số lần đúng/sai lấy lớn nhất.
     Nếu thẻ cũ hơn lại có lần quên mà thẻ mới không biết (hai máy học riêng) thì chọn lịch ôn sớm hơn. */
  S.mergeCard = (a, b) => {
    if (!a) return b; if (!b) return a;
    const w = (b.last || 0) > (a.last || 0) ? b : a, l = w === a ? b : a;
    const m = Object.assign({}, w);
    ["right", "wrong", "reps", "lapses"].forEach(k => { m[k] = Math.max(w[k] || 0, l[k] || 0); });
    if (w.seen && l.seen) m.seen = Math.min(w.seen, l.seen);
    if (l.last && ((l.lapses || 0) > (w.lapses || 0) || (l.wrong || 0) > (w.wrong || 0))) {
      m.due = Math.min(w.due, l.due); m.iv = Math.min(w.iv, l.iv); m.ease = Math.min(w.ease, l.ease);
      if (l.relearn) { m.relearn = true; m.prevIv = l.prevIv; }
    }
    return m;
  };
  /* Sau khi gộp lịch sử: số lần đúng, sai, quên của thẻ không được ít hơn số lượt có trong lịch sử.
     Hai máy học riêng cùng một thẻ thì lịch sử có đủ lượt của cả hai. Chỉ cộng thêm, không giảm. */
  S.recount = () => {
    const n = {};
    S.events.forEach(e => {
      if (e.act !== "answer" || !e.item || e.noSrs || !S.srs[e.item]) return;
      const x = n[e.item] || (n[e.item] = {right: 0, wrong: 0, lapses: 0});
      if (e.ok) x.right++; else x.wrong++;
      if (e.q === 0 && e.k === "review") x.lapses++;
    });
    Object.entries(n).forEach(([id, x]) => {
      const c = S.srs[id];
      if (["right", "wrong", "lapses"].some(k => x[k] > (c[k] || 0))) S.srs[id] = Object.assign({}, c, {right: Math.max(c.right || 0, x.right), wrong: Math.max(c.wrong || 0, x.wrong), lapses: Math.max(c.lapses || 0, x.lapses)});
    });
  };
  /* Gộp các khoảng cùng loại chồng hoặc nối nhau */
  const joinSpans = list => {
    const out = [], by = {};
    list.forEach(x => (by[x[0]] = by[x[0]] || []).push(x));
    Object.keys(by).sort().forEach(k => {
      let cur = null;
      by[k].sort((p, q) => p[1] - q[1]).forEach(x => { if (cur && x[1] <= cur[2]) cur[2] = Math.max(cur[2], x[2]); else out.push(cur = x.slice()); });
    });
    return out;
  };
  const spanSec = (list, kind) => joinSpans(list.filter(x => x[0] === kind)).reduce((n, x) => n + (x[2] - x[1]) / 1000, 0);
  /* Thời gian học: phần đã ghi khoảng thì hợp nhất (học trùng giờ chỉ tính một lần, khác giờ thì cộng);
     phần ghi từ bản cũ (không có khoảng) lấy số lớn hơn. */
  function mergeTime(daily, sessions) {
    const old = !sessions;
    Object.entries(daily || {}).forEach(([d, v]) => {
      const cur = S.daily[d] || {review: 0, learn: 0, practice: 0, test: 0};
      const mine = S.sessions[d] || [], theirs = (sessions && sessions[d]) || [];
      const all = joinSpans(mine.concat(theirs));
      ["review", "learn", "practice", "test"].forEach(k => {
        if (old) cur[k] = Math.max(cur[k] || 0, v[k] || 0);
        else cur[k] = Math.round(Math.max(0, (cur[k] || 0) - spanSec(mine, k), (v[k] || 0) - spanSec(theirs, k)) + spanSec(all, k));
      });
      S.daily[d] = cur;
      if (all.length) S.sessions[d] = all;
    });
  }
  S.eventKey = e => e.eid || e.t + "|" + e.act + "|" + (e.item || "");

  /* Bản lưu tạm trước mỗi lần nhập tệp, để hoàn tác */
  const UNDO = "truoc-khi-nhap";
  let undoMem = null;
  S.backupBeforeImport = async () => { undoMem = {t: Date.now(), data: S.exportData()}; if (S.storageOk) await JP.db.put("kv", undoMem, UNDO); };
  S.importBackup = async () => { try { return (S.storageOk ? await JP.db.get("kv", UNDO) : undoMem) || null; } catch (e) { return null; } };
  S.undoImport = async () => { const b = await S.importBackup(); if (!b) throw new Error("Không có bản lưu để hoàn tác."); await S.importData(S.parseImport(b.data), "replace"); };

  /* ----- Xuất / nhập dữ liệu ----- */
  S.exportData = () => JSON.stringify({
    app: "nihongo-app", schema: 1, version: JP.VERSION, exportedAt: new Date().toISOString(),
    kv: Object.fromEntries(KV.map(k => [k, S[k]])),
    srs: Object.values(S.srs), events: S.events, notes: S.notes
  });
  S.parseImport = text => {
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error("Tệp không phải JSON hợp lệ."); }
    if (!o || o.app !== "nihongo-app" || typeof o.schema !== "number") throw new Error("Tệp này không phải bản sao lưu của Nhugnihon.");
    if (o.schema > 1) throw new Error("Bản sao lưu được tạo từ phiên bản mới hơn. Hãy cập nhật app trước.");
    if (!isObj(o.kv) || !Array.isArray(o.srs) || !Array.isArray(o.events) || !Array.isArray(o.notes)) throw new Error("Bản sao lưu thiếu dữ liệu bắt buộc.");
    const bad = findBad(o);
    if (bad) throw new Error("Bản sao lưu bị hỏng hoặc đã bị sửa: phần \"" + bad + "\" không đúng định dạng.");
    return o;
  };
  /* Kiểm tra sâu trước khi cho gộp/thay thế. Trả về tên phần sai đầu tiên, hoặc "" nếu hợp lệ. */
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  const isNum = v => typeof v === "number" && Number.isFinite(v);
  const isStr = v => typeof v === "string";
  const isDay = v => isStr(v) && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const optNum = v => v === undefined || v === null || isNum(v);
  function findBad(o) {
    const kv = o.kv, s = kv.settings;
    if (!isObj(s)) return "cài đặt";
    if (["minutes", "rate", "newPerDay"].some(k => s[k] !== undefined && !isNum(s[k]))) return "cài đặt";
    if (["name", "romaji", "mode", "theme", "voice", "motion", "vocabRomaji", "flashFront"].some(k => s[k] !== undefined && !isStr(s[k]))) return "cài đặt";
    if (!isObj(kv.lessons) || !Object.values(kv.lessons).every(v => isObj(v) && (v.status === "started" || v.status === "done") && ["best", "last", "attempts", "startedAt", "doneAt"].every(k => optNum(v[k])))) return "tiến độ bài học";
    if (!Array.isArray(kv.favs) || !kv.favs.every(isStr)) return "mục yêu thích";
    if (!isObj(kv.daily) || !Object.entries(kv.daily).every(([d, v]) => isDay(d) && isObj(v) && Object.values(v).every(isNum))) return "thời gian học";
    if (!Array.isArray(kv.tests) || !kv.tests.every(t => isObj(t) && isNum(t.t) && isNum(t.score) && isNum(t.total))) return "kết quả kiểm tra";
    const p = kv.placement;
    if (p !== undefined && p !== null && !(isObj(p) && isNum(p.score) && isNum(p.total))) return "kiểm tra đầu vào";
    if (!o.srs.every(c => isObj(c) && isStr(c.id) && c.id && ["ease", "iv", "due"].every(k => isNum(c[k])) && ["reps", "lapses", "right", "wrong", "seen", "last"].every(k => optNum(c[k])))) return "lịch ôn tập";
    if (!o.events.every(e => isObj(e) && isNum(e.t) && isStr(e.act) && isDay(e.day) && (e.eid === undefined || isStr(e.eid)) && (e.m === undefined || (isObj(e.m) && Object.values(e.m).every(isStr))))) return "lịch sử học";
    if (kv.sessions !== undefined && !(isObj(kv.sessions) && Object.entries(kv.sessions).every(([d, v]) => isDay(d) && Array.isArray(v) && v.every(x => Array.isArray(x) && isStr(x[0]) && isNum(x[1]) && isNum(x[2]) && x[2] >= x[1])))) return "khoảng thời gian học";
    if (kv.mistakeLog !== undefined && !(isObj(kv.mistakeLog) && Object.values(kv.mistakeLog).every(v => isObj(v) && isNum(v.t) && typeof v.hide === "boolean"))) return "sổ lỗi sai";
    if (!o.notes.every(n => isObj(n) && isNum(n.t) && isStr(n.title) && isStr(n.body))) return "ghi chú";
    if (kv.favLog !== undefined && !(isObj(kv.favLog) && Object.values(kv.favLog).every(v => isObj(v) && isNum(v.t) && typeof v.on === "boolean"))) return "lịch sử yêu thích";
    if (kv.noteDel !== undefined && !(isObj(kv.noteDel) && Object.values(kv.noteDel).every(isNum))) return "ghi chú đã xóa";
    if (kv.prefLog !== undefined && !(isObj(kv.prefLog) && Object.values(kv.prefLog).every(v => isObj(v) && isNum(v.t) && (isStr(v.v) || isNum(v.v))))) return "cài đặt đồng bộ";
    if (kv.laterLog !== undefined && !(isObj(kv.laterLog) && Object.values(kv.laterLog).every(v => isObj(v) && isNum(v.t) && typeof v.on === "boolean"))) return "danh sách học lại";
    return "";
  }
  /* Bản sao lưu đúng định dạng nhưng không có chút tiến độ nào */
  S.isEmptyBackup = o => !o.srs.length && !o.events.length && !o.notes.length && !Object.keys(o.kv.lessons || {}).length && !(o.kv.favs || []).length && !(o.kv.tests || []).length && !Object.keys(o.kv.laterLog || {}).length;
  /* mode: "merge" gộp (giữ phần mới hơn), "replace" thay thế toàn bộ (chỉ khi người dùng xác nhận) */
  S.importData = async (o, mode) => {
    const strip = a => a.map(x => { const y = Object.assign({}, x); delete y.id; return y; });
    const newEvents = [], newNotes = [];
    if (mode === "replace") {
      for (const k of KV) S[k] = o.kv[k] !== undefined ? JSON.parse(JSON.stringify(o.kv[k])) : LOGS.includes(k) ? {} : S[k];
      S.settings = Object.assign({name: "", minutes: 30, romaji: "auto", mode: "path", theme: "system", rate: 0.9, voice: "", motion: "on"}, o.kv.settings || {});
      S.srs = {}; o.srs.forEach(c => { if (c && c.id) S.srs[c.id] = c; });
      S.events = strip(o.events); S.notes = strip(o.notes);
      if (S.storageOk) { await JP.db.clear("srs"); await JP.db.clear("events"); await JP.db.clear("notes"); }
    } else {
      const L = o.kv.lessons || {};
      Object.entries(L).forEach(([id, v]) => {
        const cur = S.lessons[id];
        if (!cur) S.lessons[id] = v;
        else { cur.best = Math.max(cur.best || 0, v.best || 0); cur.attempts = Math.max(cur.attempts || 0, v.attempts || 0); /* lấy lớn nhất để gộp nhiều lần (đồng bộ) không bị cộng dồn */ if (v.status === "done" && cur.status !== "done") { cur.status = "done"; cur.doneAt = v.doneAt; } }
      });
      Object.entries(o.kv.favLog || {}).forEach(([id, v]) => { if (!S.favLog[id] || v.t > S.favLog[id].t) S.favLog[id] = v; });
      S.favs = u.uniq(S.favs.concat(o.kv.favs || [], Object.keys(S.favLog).filter(id => S.favLog[id].on))).filter(id => !S.favLog[id] || S.favLog[id].on);
      Object.entries(o.kv.noteDel || {}).forEach(([k, t]) => { S.noteDel[k] = Math.max(S.noteDel[k] || 0, t); });
      Object.entries(o.kv.laterLog || {}).forEach(([id, v]) => { if (!S.laterLog[id] || v.t > S.laterLog[id].t) S.laterLog[id] = v; });
      Object.entries(o.kv.prefLog || {}).forEach(([k, v]) => { if (SYNC_PREFS.includes(k) && (!S.prefLog[k] || v.t > S.prefLog[k].t)) { S.prefLog[k] = v; S.settings[k] = v.v; } });
      mergeTime(o.kv.daily, o.kv.sessions);
      Object.entries(o.kv.mistakeLog || {}).forEach(([k, v]) => { if (!S.mistakeLog[k] || v.t > S.mistakeLog[k].t) S.mistakeLog[k] = v; });
      const tk = t => t.t + "|" + t.id; const seenT = new Set(S.tests.map(tk));
      (o.kv.tests || []).forEach(t => { if (!seenT.has(tk(t))) { seenT.add(tk(t)); S.tests.push(t); } });
      if (o.kv.placement && (!S.placement || (o.kv.placement.t || 0) > (S.placement.t || 0))) S.placement = o.kv.placement;
      o.srs.forEach(c => { if (c && c.id) S.srs[c.id] = S.mergeCard(S.srs[c.id], c); });
      const seenE = new Set(S.events.map(S.eventKey));
      strip(o.events).forEach(e => { const k = S.eventKey(e); if (!seenE.has(k)) { seenE.add(k); S.events.push(e); newEvents.push(e); } });
      S.recount();
      const gone = S.notes.filter(n => S.noteDel[noteKey(n)]);
      S.notes = S.notes.filter(n => !S.noteDel[noteKey(n)]);
      if (S.storageOk) for (const n of gone) if (n.id !== undefined) await JP.db.del("notes", n.id);
      const seenN = new Set(S.notes.map(noteKey));
      strip(o.notes).forEach(n => { if (!seenN.has(noteKey(n)) && !S.noteDel[noteKey(n)]) { seenN.add(noteKey(n)); S.notes.push(n); newNotes.push(n); } });
    }
    if (S.storageOk) {
      for (const k of KV) await JP.db.put("kv", S[k], k);
      await JP.db.bulkPut("srs", Object.values(S.srs));
      /* Gộp: chỉ ghi thêm phần mới (lịch sử có thể rất dài). Thay thế: kho đã xóa nên ghi lại tất cả. */
      await addAll("events", mode === "replace" ? S.events : newEvents);
      await addAll("notes", mode === "replace" ? S.notes : newNotes);
    }
  };
  /* Ghi nhiều bản ghi mới trong một giao dịch và nhận lại mã */
  const addAll = async (store, list) => {
    if (!list.length) return;
    const d = await JP.db.open();
    await new Promise((resolve, reject) => {
      const t = d.transaction(store, "readwrite"), s = t.objectStore(store);
      list.forEach(x => { delete x.id; const r = s.add(x); r.onsuccess = () => { x.id = r.result; }; });
      t.oncomplete = resolve; t.onerror = t.onabort = () => reject(t.error);
    });
  };
  return S;
})();

/* ---------- Lặp lại ngắt quãng (biến thể SM-2) ---------- */
JP.srs = (() => {
  const u = JP.u, S = JP.S;
  /* Bản trước 1.6.1 tạo thẻ cho từ vựng chỉ vì người học mở xem (hoặc bấm Flashcard).
     Thẻ như vậy chưa có lượt trả lời nào. Nếu từ cũng không thuộc bài đã bắt đầu thì coi như chưa học:
     không vào hàng đợi ôn và không tính vào thống kê. Dữ liệu thẻ vẫn giữ nguyên, không xóa, không sửa. */
  let wordLessons = null;
  function inStartedLesson(id) {
    if (!wordLessons) {
      wordLessons = {};
      Object.values(JP.C.lessons).forEach(L => JP.C.lessonWords(L).forEach(w => (wordLessons[w] = wordLessons[w] || []).push(L.id)));
    }
    return (wordLessons[id] || []).some(l => S.lessons[l]);
  }
  const seenOnly = c => !c.last && !c.reps && !c.right && !c.wrong && !c.lapses && !!JP.C.vocab[c.id] && !inStartedLesson(c.id);
  const card = id => { const c = S.srs[id]; return c && !seenOnly(c) ? c : null; };
  /* Mọi thẻ đang được tính là đã học */
  const cards = () => Object.values(S.srs).filter(c => JP.C.item(c.id) && !seenOnly(c));
  const save = c => { S.srs[c.id] = c; if (S.storageOk) JP.db.put("srs", c).catch(e => console.warn(e)); };
  const fresh = id => ({id, ease: 2.5, iv: 0, reps: 0, lapses: 0, right: 0, wrong: 0, due: Date.now(), seen: Date.now(), last: 0});
  /* Đưa vào danh sách học (khi người học xem chữ/từ lần đầu) */
  function introduce(id) { if (!card(id)) save(fresh(id)); }
  /* Từ vựng dùng quy tắc từ bản 1.8.0; Kana, Kanji, ngữ pháp giữ cách tính cũ */
  const isWord = id => !!JP.C.vocab[id];
  const MAX_IV = 365;
  const nextDay = (now, iv) => u.startOfDay(now) + iv * u.DAY + 4 * 36e5; /* 04:00 của ngày thứ iv */
  function nextIv(c, q, id) {
    if (q === 0) return 0;
    const word = isWord(id || (c && c.id));
    if (word && c && c.relearn) return Math.min(MAX_IV, Math.max(1, Math.round((c.prevIv || 0) * 0.25)));
    if (!c || c.iv < 1) return q === 3 ? 3 : 1;
    let iv = q === 1 ? c.iv * 1.2 : q === 2 ? c.iv * c.ease : c.iv * c.ease * 1.3;
    iv = Math.max(c.iv + (q > 1 || word ? 1 : 0), Math.round(iv));
    return word ? Math.min(MAX_IV, iv) : iv;
  }
  /* Lượt ôn chính thức. q: 0 Quên, 1 Khó, 2 Nhớ, 3 Dễ */
  function grade(id, q) {
    const now = Date.now(); const c = Object.assign({}, card(id) || fresh(id)); const word = isWord(id);
    const iv = nextIv(c, q, id);
    if (q === 0) {
      if (word && c.iv >= 1) { c.relearn = true; c.prevIv = c.iv; } /* nhớ khoảng cách cũ để học lại */
      c.lapses++; c.wrong++; c.ease = Math.max(1.3, c.ease - 0.2); c.iv = 0; c.due = now + (word ? 600e3 : 60e3);
    } else {
      c.right++;
      if (q === 1) c.ease = Math.max(1.3, c.ease - 0.15);
      if (q === 3) c.ease = Math.min(3.0, c.ease + 0.15);
      c.iv = iv; c.reps++; c.due = nextDay(now, iv); delete c.relearn; delete c.prevIv;
    }
    c.last = now; save(c); return c;
  }
  /* Một lượt đánh giá có được tính là ôn chính thức không. Từ chưa đến hạn thì chỉ là luyện thêm. */
  function isOfficial(id) { const c = card(id); return !isWord(id) || !c || !!c.relearn || c.iv < 1 || c.due <= Date.now(); }
  /* Trả lời sai ngoài lượt ôn: không đổi khoảng cách, chỉ kéo từ về hàng đợi ôn ngay */
  function pull(id) { const c = card(id), now = Date.now(); if (c) save(Object.assign({}, c, {wrong: c.wrong + 1, due: Math.min(c.due, now), last: now})); }
  /* Người học tự đánh giá trên thẻ lật */
  function rate(id, q) {
    if (isOfficial(id)) return {official: true, card: grade(id, q)};
    if (q === 0) pull(id); else { const c = card(id); save(Object.assign({}, c, {right: c.right + 1})); }
    return {official: false, card: card(id)};
  }
  /* Hoàn thành học một từ mới (xem rồi tự nhớ được): vào lịch, ôn ngày mai. Từ đã có thẻ thì không đổi gì. */
  function learn(id) { if (card(id)) return; const now = Date.now(); save(Object.assign(fresh(id), {iv: 1, right: 1, due: nextDay(now, 1), last: now})); }
  /* Câu trả lời trong bài tập, trò chơi. learning: đang làm bài của một bài học */
  function fromAnswer(id, ok, weak, learning) {
    const c = card(id), now = Date.now();
    if (isWord(id)) {
      if (!c) {
        if (!ok) save(Object.assign(fresh(id), {wrong: 1, due: now, last: now}));
        else if (learning) save(Object.assign(fresh(id), {iv: 1, right: 1, due: nextDay(now, 1), last: now})); /* học xong → ôn ngày mai */
      } else if (!ok) pull(id);
      else save(Object.assign({}, c, {right: c.right + 1})); /* đúng khi luyện tập: không giãn lịch */
      return;
    }
    /* Gặp lần đầu qua bài tập: đúng → ghi lượt đúng, ôn lại ngày mai; sai → ôn lại sớm */
    if (!c) { grade(id, ok ? 2 : 0); return; }
    if (!ok) grade(id, 0);
    else if (!weak && c.due <= now) grade(id, 2);
    else save(Object.assign({}, c, {right: c.right + 1, last: now}));
  }
  const due = (until = Date.now()) => cards().filter(c => c.due <= until)
    /* Ưu tiên từ đang học lại, rồi mục hay quên, rồi mục quá hạn lâu nhất */
    .sort((a, b) => (!!b.relearn - !!a.relearn) || (b.lapses - a.lapses) || (a.due - b.due)).map(c => c.id);
  function level(id) {
    const c = card(id); if (!c) return "none";
    if (c.iv >= 21) return "master"; if (c.iv >= 7) return "known"; return "learning";
  }
  const LEVEL_LABEL = {none: "Chưa học", learning: "Đang học", known: "Đã nhớ", master: "Thành thạo"};
  /* Mục hay sai: tỉ lệ sai cao, có ít nhất 2 lần sai */
  const weak = (n = 20) => Object.values(S.srs).filter(c => JP.C.item(c.id) && c.wrong >= 2 && c.wrong / Math.max(1, c.wrong + c.right) >= 0.3)
    .sort((a, b) => b.wrong / (b.wrong + b.right) - a.wrong / (a.wrong + a.right)).slice(0, n).map(c => c.id);
  const GRADE = ["Quên", "Khó", "Nhớ", "Dễ"];
  return {card, cards, introduce, grade, learn, rate,isOfficial, nextIv, fromAnswer, due, level, LEVEL_LABEL, GRADE, weak};
})();

/* ---------- Đếm thời gian học thực tế ---------- */
JP.timer = (() => {
  let kind = null, lastAct = Date.now();
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach(e => window.addEventListener(e, () => { lastAct = Date.now(); }, {passive: true}));
  setInterval(() => {
    /* Chỉ tính khi đang ở màn hình học, trang đang hiển thị và có thao tác trong 90 giây gần nhất */
    if (kind && document.visibilityState === "visible" && Date.now() - lastAct < 90e3) JP.S.addTime(kind, 5);
  }, 5000);
  return {set(k) { kind = k; lastAct = Date.now(); }, get kind() { return kind; }};
})();
