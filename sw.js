/* Service worker: tải sẵn toàn bộ app để dùng offline (offline-first).
   - Lần đầu mở: tải và lưu mọi tệp trong APP_FILES.
   - Khi mở lại: trả tệp từ bộ nhớ đệm ngay (nhanh, chạy offline), đồng thời kiểm tra bản mới khi có mạng.
   - Phiên bản mới: tăng CACHE_VERSION. App hiện thanh "Cập nhật ngay"; dữ liệu học tập (IndexedDB) không bị ảnh hưởng. */
const CACHE_VERSION = "w0.8.0";
const CACHE = "nhugnihon-world-" + CACHE_VERSION;
const APP_FILES = [
  "./", "index.html", "manifest.webmanifest", "css/app.css",
  "js/world-iso.js", "js/core.js", "js/content.js", "js/store.js", "js/sync-config.js", "js/sync.js", "js/exercises.js", "js/writing.js", "js/validate.js", "js/mascot.js", "js/ui.js", "js/tiles.js",
  "js/views-learn.js", "js/views-tools.js", "js/mistakes.js", "js/views-skills.js", "data/skills-n5.js", "data/practice-n5.js", "data/exam-n5.js", "data/exam-n5-items.js", "data/kanji-radicals.js", "data/topics.js", "data/content-versions.js", "data/sentences.js", "data/challenges.js", "data/adventure.js", "data/piggy.js", "data/forest.js", "js/forest.js", "js/platformer.js", "js/quest.js", "js/learn.js", "js/forest-art.js", "js/forest-fx.js", "js/area.js", "js/area-view.js", "data/island.js", "js/water.js", "js/kana-path.js", "js/island.js", "js/island-art.js", "js/island-view.js", "data/mountain.js", "js/kanji-learn.js", "js/climb.js", "js/mountain.js", "js/mountain-art.js", "js/mountain-view.js", "js/world-data.js", "js/world-story.js", "js/world-magic.js", "js/world-fx.js", "js/world-assets.js", "js/world-env.js", "js/world-sprites.js", "js/world-char.js", "js/world-room.js", "js/world-art.js", "js/world.js", "js/world-view.js", "js/world3d-view.js", "js/forest-audio.js", "js/forest-view.js", "js/piggy.js", "js/cafe.js", "js/detective.js", "js/bubble.js", "js/town.js", "js/adventure.js", "js/adventure-view.js", "js/map.js", "js/challenge.js", "js/links.js", "js/memory.js", "js/coach.js", "js/lab.js", "js/topics.js", "data/vocab-extra.js", "data/vocab-extra-1.js", "data/vocab-extra-2.js", "data/vocab-extra-3.js", "data/vocab-extra-4.js", "data/vocab-extra-5.js", "data/vocab-extra-6.js", "data/grammar-extra.js", "data/skills-n5b.js", "data/listening-n5b.js", "js/views-exam.js", "js/views-more.js", "js/views-vocab.js", "js/vocab-learn.js", "data/vocab-images.js", "data/vocab-baseline.js", "js/views-profile.js", "js/games-core.js", "js/games.js", "js/games-extra.js", "js/games-more.js", "data/pairs.js", "data/dialogs.js", "data/n5-kanji.js", "data/strokes-n5.js", "data/n5-base.js", "data/n5-c1.js", "data/n5-c2.js", "data/n5-c3.js", "data/n5-c4.js", "css/games.css", "js/app.js",
  "data/kana.js", "data/vocab-kana.js", "data/curriculum.js", "data/strokes-kana.js", "data/tutor-prompts.js", "data/packs.js", "data/audio-index.js",
  "images/tw/1f30a.svg", "images/tw/1f327.svg", "images/tw/1f333.svg", "images/tw/1f33c.svg", "images/tw/1f34a.svg", "images/tw/1f34e.svg", "images/tw/1f351.svg", "images/tw/1f354.svg", "images/tw/1f355.svg", "images/tw/1f356.svg", "images/tw/1f35a.svg", "images/tw/1f35e.svg", "images/tw/1f363.svg", "images/tw/1f364.svg", "images/tw/1f368.svg", "images/tw/1f370.svg", "images/tw/1f375.svg", "images/tw/1f377.svg", "images/tw/1f37a.svg", "images/tw/1f389.svg", "images/tw/1f3ac.svg", "images/tw/1f3b5.svg", "images/tw/1f3b8.svg", "images/tw/1f3b9.svg", "images/tw/1f3e0.svg", "images/tw/1f3e3.svg", "images/tw/1f3e5.svg", "images/tw/1f3e6.svg", "images/tw/1f3e8.svg", "images/tw/1f3eb.svg", "images/tw/1f3ec.svg", "images/tw/1f408.svg", "images/tw/1f415.svg", "images/tw/1f416.svg", "images/tw/1f418.svg", "images/tw/1f41b.svg", "images/tw/1f41f.svg", "images/tw/1f426.svg", "images/tw/1f441.svg", "images/tw/1f442.svg", "images/tw/1f444.svg", "images/tw/1f454.svg", "images/tw/1f455.svg", "images/tw/1f45a.svg", "images/tw/1f45c.svg", "images/tw/1f45e.svg", "images/tw/1f483.svg", "images/tw/1f48a.svg", "images/tw/1f4a7.svg", "images/tw/1f4b4.svg", "images/tw/1f4c4.svg", "images/tw/1f4d3.svg", "images/tw/1f4d6.svg", "images/tw/1f4ee.svg", "images/tw/1f4f0.svg", "images/tw/1f4f7.svg", "images/tw/1f4fa.svg", "images/tw/1f4fb.svg", "images/tw/1f511.svg", "images/tw/1f52a.svg", "images/tw/1f58a.svg", "images/tw/1f5fa.svg", "images/tw/1f637.svg", "images/tw/1f681.svg", "images/tw/1f683.svg", "images/tw/1f687.svg", "images/tw/1f689.svg", "images/tw/1f68c.svg", "images/tw/1f695.svg", "images/tw/1f697.svg", "images/tw/1f6aa.svg", "images/tw/1f6ac.svg", "images/tw/1f6b2.svg", "images/tw/1f6bb.svg", "images/tw/1f6bf.svg", "images/tw/1f6c1.svg", "images/tw/1f6cf.svg", "images/tw/1f916.svg", "images/tw/1f927.svg", "images/tw/1f944.svg", "images/tw/1f95a.svg", "images/tw/1f95b.svg", "images/tw/1f990.svg", "images/tw/1f9b6.svg", "images/tw/1f9b7.svg", "images/tw/1f9c0.svg", "images/tw/1f9c2.svg", "images/tw/1f9c3.svg", "images/tw/1f9d1-200d-1f3eb.svg", "images/tw/1f9d2.svg", "images/tw/1f9e2.svg", "images/tw/1f9f9.svg", "images/tw/1fa91.svg", "images/tw/1fa9f.svg", "images/tw/231a.svg", "images/tw/2602.svg", "images/tw/260e.svg", "images/tw/2615.svg", "images/tw/26bd.svg", "images/tw/26f0.svg", "images/tw/26f3.svg", "images/tw/2708.svg", "images/tw/2709.svg", "images/tw/270b.svg", "images/tw/270f.svg", "images/tw/2744.svg",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP_FILES.map(f => new Request(f, {cache: "reload"})))));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("nhugnihon-world-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", async e => {
  const d = e.data || {};
  if (d.type === "skip-waiting") self.skipWaiting();
  if (d.type === "app-files" && e.ports[0]) e.ports[0].postMessage({files: APP_FILES, cache: CACHE});
  if (d.type === "cache-files" && Array.isArray(d.files)) {
    const c = await caches.open(CACHE); let ok = 0, failed = 0;
    for (const f of d.files) {
      try { const r = await fetch(new Request(f, {cache: "reload"})); if (r.ok) { await c.put(f, r); ok++; } else failed++; } catch (err) { failed++; }
    }
    if (e.source) e.source.postMessage({type: "cached", ok, failed});
  }
});

/* Tệp thu âm: lưu ở bộ nhớ riêng, giữ qua các lần cập nhật. Safari xin từng đoạn (Range) nên phải cắt từ bản đầy đủ. */
const AUDIO_CACHE = "nhg-audio-v1";
async function audio(req) {
  const c = await caches.open(AUDIO_CACHE);
  let res = await c.match(req.url, {ignoreVary: true});
  if (!res) {
    try { res = await fetch(req.url); } catch (err) { return Response.error(); }
    if (res.status !== 200) return res;
    await c.put(req.url, res.clone()).catch(() => {});
  }
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!m || (!m[1] && !m[2])) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const start = m[1] ? +m[1] : Math.max(0, size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (start > end) return new Response(null, {status: 416, headers: {"Content-Range": "bytes */" + size}});
  return new Response(buf.slice(start, end + 1), {status: 206, headers: {"Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes"}});
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; /* Không can thiệp liên kết ngoài */
  if (new URL(req.url).pathname.startsWith(new URL("audio/", self.registration.scope).pathname)) { e.respondWith(audio(req)); return; }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, {ignoreSearch: true});
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === "basic") c.put(req, res.clone());  /* Lưu thêm tệp mới (ví dụ audio) để lần sau dùng offline */
      return res;
    } catch (err) {
      if (req.mode === "navigate") return (await c.match("index.html")) || Response.error();
      return Response.error();
    }
  })());
});
