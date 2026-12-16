# Nhugnihon World – bàn giao giữa các cuộc chat

## Mục tiêu
Bản fork của Nhugnihon 1.27.1 (bản cũ giữ nguyên): thế giới sống "Sakura-machi N5", chỉ làm PHASE 01 (vertical slice). Nhân vật chính Mochi (heo đưa thư). Tập 1 "Lá thư không có địa chỉ". NPC: Mio, Bà Hanae, Kenta. Language Magic ~8–12 hành động (rule-based, offline). Không làm N4–N1, không làm 8 khu.

## Đã xong (Mốc 0 – cách ly, đã test headless)
- IndexedDB riêng `nihongo-world`, nhập 1 lần chỉ-đọc từ `nihongo-app` (bản cũ không bị đổi).
- localStorage thêm tiền tố `w:` (js/world-iso.js), nhập 1 lần các khóa `jp-*`.
- Firebase sync tắt (js/sync-config.js = null).
- SW cache `nhugnihon-world-w0.1.0`, manifest/tiêu đề "Nhugnihon World", JP.VERSION 2.0.0-world.1.

## Đã xong (Mốc 1 – engine, test headless OK: di chuyển, va chạm, joystick, 4 trạng thái ngày/đêm, lưu/khôi phục vị trí, không lỗi console)
- `js/world.js`: engine isometric 2:1 (`JP.world.create(canvas)`), bản đồ thử `MAP_TEST` (ký tự . = # H T O), SOLID, Mochi vẽ canvas, camera mượt, vật che Mochi thì vẽ mờ, đèn cửa sổ lúc hoàng hôn/đêm.
- `js/world-view.js`: route `#world`, HUD, joystick ảo, nút đổi thời gian (giờ máy → lần lượt 4 trạng thái), lưu cài đặt `world` {x,y,tod,auto}. Hook test: `window.__world`.
- Đã nối app.js (MOBILE/NAV/TITLE/LAZY/mảng route), lối vào ở Trò chơi, sw.js (w0.2.0), JP.VERSION 2.0.0-world.2, CSS cuối games.css. Test: t/w1.py.
- Chưa test: cảm ứng thật trên điện thoại, hiệu năng máy yếu.

## Đã xong (Mốc 2 – khu mẫu, test headless t/w2.py OK)
- `js/world-data.js`: 3 cảnh (street Sakura-machi 30x22, home nhà–tiệm Mochi, konbini), vật thể, cửa (portals), vật chạm được `i:{v:id từ vựng, t:văn bản}`.
- `js/world.js` viết lại: nhiều cảnh, khối nhiều ô, sắp xếp độ sâu theo topo, cửa chuyển cảnh có mờ, chạm vật bằng E/Space/Enter hoặc nút E, vật che Mochi thì mờ, đèn đường/cửa sổ lúc tối.
- `js/world-view.js`: thẻ từ vựng (từ thật từ JP.C.vocab + nút nghe), menu ☰ sang phần học cũ, lưu {scene,x,y,tod,auto}.
- Mở app vào thẳng #world (app.js mặc định "world", index.html có mục Thế giới, ẩn thanh điều hướng khi chơi).
- Cổng đông của phố hiện thông báo "sẽ mở ở phiên bản sau". Nhà Bà Hanae khóa (mở ở tập 1).
- Triển khai: Day-len-GitHub.bat (đẩy kho nhugnihon-world, link https://truonghongnhung1995-jpg.github.io/nhugnihon-world/ ), đọc nihongo-world-latest.zip cạnh nó, ghi log-day-len.txt.

## Đã xong (Mốc 3 – NPC, hội thoại, nhật ký, tập 1; test t/w3.py OK)
- `js/world-story.js`: NPC Mio (quảng trường, (17,14)), Kenta (Konbini), Bà Hanae (trước nhà, (13,9)); cây hội thoại rẽ nhánh `tree(id, tod)`; trạng thái `worldQuest` {letter,mio,kenta,done,kotodama[]}; dấu "!" trên đầu NPC cần gặp.
- Chuỗi tập 1: nhặt thư (bàn viết trong tiệm) → Mio → Kenta (mua trà: おちゃを ください / いくらですか / はい、どうぞ) → Bà Hanae (おちゃを どうぞ, てがみです, どういたしまして) → kotodama đầu tiên 「ありがとう」.
- Lời chào của Mio theo giờ trong ngày (おはよう/こんにちは/こんばんは): chọn sai thì báo lý do.
- Mỗi lựa chọn có id từ → ghi `JP.GC.record(id, ok, "use", "world", "recog", đã-xem-nghĩa, m)`; đi bộ, chạm vật không ghi.
- UI: thẻ hội thoại (Xem nghĩa = tính là có gợi ý), nút 📖 nhật ký (4 bước + kotodama).
- CẦN người rành tiếng Nhật rà soát toàn bộ câu trong world-story.js (đặc biệt: ことのはを あげる, さくらの きが あるよ, いって きます).

## Chưa làm
- Mốc 4: XONG (Language Magic, Cây Ngôn dữ liệu thật, test w4). Còn: người rành tiếng Nhật rà soát câu mẫu, test cảm ứng thật trên điện thoại.
- Thêm route `world` vào js/app.js (MOBILE, TITLE, LAZY, mảng tên route) + lối vào từ Trò chơi; thêm file mới vào sw.js APP_FILES.

## Kỹ thuật cần nhớ
- Ghi bằng chứng: `JP.GC.record(id, ok, skill, "world", mode, hint, m)`; skill: recog/read/meaning/listen/write/use/talk. Đi bộ/nhặt đồ KHÔNG tạo bằng chứng.
- Ví: `JP.piggy.wallet` (add/spend/grant). SRS: `JP.srs`. Từ vựng: `JP.C.vocab[id]` (trường jp, reading, vi; động từ ở dạng từ điển).
- ID từ đã kiểm: n5-kagi, n5-mise, n5-tegami, w-hana, w-mizu, w-hon, w-eki, w-ocha, w-pan, w-gohan, w-mado, n5x-196(でんき), n5-iku, n5-nomu, n5-kau, n5-akeru, n5-miru, n5-taberu, n5-yomu, n5x-183(つける), n5x-025(あげる=nâng, CẦN KIỂM nghĩa "cho"), n5-okane, n5-en, n5-ikura, w-posuto, n5-uchi, n5-tomodachi. Chưa thấy: さくら, うえる, コンビニ, わたす.
- Test: Playwright + /usr/bin/google-chrome (xem t/lib.py, t/boot.py).
