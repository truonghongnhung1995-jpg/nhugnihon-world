/* Nhugnihon World – Mốc 2: dữ liệu ba cảnh (phố Sakura-machi, nhà–tiệm Mochi, Konbini).
   Ký tự nền: . cỏ  = đường  p vỉa hè  O đá lát (quảng trường)  # nước  w sàn gỗ  m thảm cửa  G cổng
   Vật thể: k = "b" nhà | "f" đồ nội thất | "t" cây | "d" đồ trang trí (đi xuyên qua được) | "l" cột đèn
   i = tương tác: {v: id từ vựng} hiện từ thật từ kho từ; {t: văn bản} hiện lời dẫn. Chạm vật KHÔNG tạo bằng chứng học. */
JP.worldData = (() => {
  const row = (n, ch) => ch.repeat(n);
  /* ---------- Phố Sakura-machi: 30 × 22 ---------- */
  const SW = 30, SH = 22, street = [];
  for (let y = 0; y < SH; y++) {
    let r = "";
    for (let x = 0; x < SW; x++) {
      let c = ".";
      if (x === 0 || y === 0 || y === SH - 1 || x === SW - 1) c = "#";
      else if (y === 10 || y === 11) c = "=";
      else if (y === 9) c = "p";
      else if ((x === 7 || x === 8) && y > 11) c = "=";
      else if (x >= 10 && x <= 20 && y >= 13 && y <= 19) c = "O";
      if (x === SW - 1 && (y === 10 || y === 11)) c = "G";
      r += c;
    }
    street.push(r);
  }
  const B = (x, y, w, h, hgt, roof, wl, wr, extra) => Object.assign({k: "b", x, y, w, h, hgt, col: [roof, wl, wr]}, extra);
  const streetObjs = [
    B(2, 4, 6, 5, 2.3, "#f08ea6", "#f6dcc4", "#e6c4a4", {sign: "みせ", door: 3, wins: [1, 4.5], noren: "#3f6fb5", lanterns: 4, pots: [1.2, 5.2], bunting: true, i: {t: "Tiệm thư của Mochi. Cửa ở ngay phía dưới."}, name: "Tiệm Mochi"}),
    B(10, 4, 5, 5, 2.0, "#8aa7d8", "#ece4f3", "#d6cbe6", {door: 2, doorLocked: true, wins: [0.1, 3.4], sign: "うち", engawa: true, lanterns: 3, pots: [0.6, 4.2], i: {v: "n5-uchi", t: "Nhà của Bà Hanae. Cửa đang đóng, tập 1 sẽ mở."}, name: "Nhà Bà Hanae"}),
    B(18, 4, 7, 5, 2.1, "#6fcf97", "#f8f8f0", "#e4e4d8", {sign: "コンビニ", door: 2, wins: [0.1, 4.4, 5.4], glow: true, lanterns: 5, bunting: true, name: "Konbini", i: {t: "Cửa hàng tiện lợi (コンビニ). Mở cả ngày lẫn đêm."}}),
    /* nhà dân phía nam (trang trí) */
    B(2, 14, 4, 4, 1.8, "#e9b872", "#f3e3c8", "#e0cca8", {wins: [1.3], pots: [0.8], lanterns: 2, i: {t: "Nhà dân. Chưa có ai ra mở cửa."}, name: "Nhà dân"}),
    B(23, 14, 4, 4, 1.8, "#a98fd0", "#efe6f7", "#dccfe9", {wins: [1.3], i: {t: "Nhà dân. Đèn sáng khi trời tối."}, name: "Nhà dân"}),
    /* Cây Ngôn */
    {k: "t", big: true, x: 14, y: 15, w: 2, h: 2, hgt: 3.6, solid: true, name: "Cây Ngôn", i: {act: "tree", t: "Cây Ngôn (言の木): mỗi chiếc lá là một từ bạn đã trả lời đúng trong app."}},
    {k: "f", x: 11, y: 17, w: 2, h: 1, hgt: 0.5, col: ["#c99a6a", "#a97c4e", "#8f6840"], solid: true, emoji: "", name: "Ghế đá", i: {t: "Ghế đá dưới Cây Ngôn."}},
    {k: "f", x: 17, y: 17, w: 2, h: 1, hgt: 0.5, col: ["#c99a6a", "#a97c4e", "#8f6840"], solid: true, name: "Ghế đá", i: {t: "Ghế đá dưới Cây Ngôn."}},
    {k: "f", x: 9, y: 8, w: 1, h: 1, hgt: 0.9, col: ["#e06a6a", "#c85555", "#b04848"], solid: true, emoji: "📮", name: "Hòm thư", i: {v: "w-posuto"}},
    {k: "f", x: 27, y: 8, w: 1, h: 1, hgt: 1.6, col: ["#6aa8e0", "#5590c8", "#4880b0"], solid: true, name: "Biển chỉ hướng ga", i: {v: "w-eki", t: "Biển chỉ hướng ra nhà ga (えき), ở phía ngoài cổng đông."}},
    {k: "f", x: 24, y: 8, w: 1, h: 1, hgt: 1.5, col: ["#f0d6d6", "#d94a4a", "#b83838"], solid: true, name: "Máy bán hàng", i: {t: "Máy bán hàng tự động (じどうはんばいき). Chưa cần dùng."}},
    {k: "f", x: 17, y: 8, w: 1, h: 1, hgt: 0.6, col: ["#aaa", "#888", "#777"], solid: false, name: "Xe đạp", i: {t: "Xe đạp của ai đó dựa cạnh Konbini."}},
    {k: "f", x: 10, y: 13, w: 1, h: 1, hgt: 1.0, col: ["#bbb", "#999", "#888"], solid: true, name: "Đèn lồng đá", i: {t: "Đèn lồng đá (とうろう). Tối đến thì sáng."}},
    {k: "f", x: 20, y: 13, w: 1, h: 1, hgt: 1.0, col: ["#bbb", "#999", "#888"], solid: true, name: "Đèn lồng đá", i: {t: "Đèn lồng đá (とうろう). Tối đến thì sáng."}},
    /* cột đèn, cây, hoa */
    {k: "l", x: 6, y: 12}, {k: "l", x: 16, y: 12}, {k: "l", x: 26, y: 12}, {k: "l", x: 9, y: 9}, {k: "l", x: 17, y: 9},
    {k: "t", x: 1, y: 2}, {k: "t", x: 3, y: 1}, {k: "t", x: 9, y: 2}, {k: "t", x: 20, y: 2}, {k: "t", x: 26, y: 2}, {k: "t", x: 1, y: 12}, {k: "t", x: 1, y: 19},
    {k: "t", x: 9, y: 15}, {k: "t", x: 9, y: 19}, {k: "t", x: 21, y: 14}, {k: "t", x: 21, y: 19}, {k: "t", x: 28, y: 19}, {k: "t", x: 12, y: 1}, {k: "t", x: 16, y: 1},
    {k: "d", x: 5, y: 12, emoji: "🌸"}, {k: "d", x: 4, y: 13, emoji: "🌷"}, {k: "d", x: 13, y: 12, emoji: "🌼"}, {k: "d", x: 22, y: 12, emoji: "🌸"}, {k: "d", x: 9, y: 13, emoji: "🌼"},
    /* NPC tập 1 */
    {k: "n", npc: "mio", x: 17, y: 14, name: "Mio", i: {npc: "mio"}},
    {k: "n", npc: "hanae", x: 13, y: 9, name: "Bà Hanae", i: {npc: "hanae"}},
    /* cổng ra khu vực */
    {k: "f", x: 28, y: 9, w: 1, h: 1, hgt: 1.8, col: ["#c9a06c", "#a98050", "#8f6a40"], solid: true, name: "Cột cổng"},
    {k: "f", x: 28, y: 12, w: 1, h: 1, hgt: 1.8, col: ["#c9a06c", "#a98050", "#8f6a40"], solid: true, name: "Cột cổng"}
  ];
  const streetPortals = [
    {x: 5, y: 9, to: "home", tx: 5.5, ty: 7.5},
    {x: 20, y: 9, to: "konbini", tx: 6.5, ty: 7.5},
    {x: 29, y: 10, msg: "Lối ra khỏi thị trấn, hướng nhà ga (えき). Các khu khác sẽ mở ở phiên bản sau."},
    {x: 29, y: 11, msg: "Lối ra khỏi thị trấn, hướng nhà ga (えき). Các khu khác sẽ mở ở phiên bản sau."},
    {x: 12, y: 9, msg: "Nhà Bà Hanae đang khóa. Cửa sẽ mở trong tập 1."}
  ];

  /* ---------- Nhà–tiệm Mochi: 12 × 9 ---------- */
  const home = [];
  for (let y = 0; y < 9; y++) { let r = ""; for (let x = 0; x < 12; x++) r += (y === 8 && x === 5) ? "m" : "w"; home.push(r); }
  const F = (x, y, w, h, hgt, col, name, extra) => Object.assign({k: "f", x, y, w, h, hgt, col, solid: true, name}, extra);
  const homeObjs = [
    {k: "wall", x: 0, y: 0, w: 12, h: 1, hgt: 2.5, wins: [2.2, 8.2]},
    {k: "wall", x: 0, y: 1, w: 1, h: 8, hgt: 2.5, wins: [3.5]},
    F(1, 1, 2, 3, 0.7, ["#f6c1d3", "#d99ab0", "#c4849b"], "Giường", {emoji: "🛏", i: {t: "Giường của Mochi. Một giấc ngủ ngon rồi mai đi giao thư."}}),
    F(4, 1, 3, 1, 1.6, ["#c99a6a", "#a97c4e", "#8f6840"], "Kệ sách", {emoji: "📚", i: {v: "w-hon"}}),
    F(8, 1, 1, 1, 1.0, ["#d6c36a", "#b8a550", "#9e8c40"], "Móc chìa khóa", {emoji: "🔑", i: {v: "n5-kagi", t: "Chìa khóa tiệm treo ở đây."}}),
    F(6, 3, 5, 1, 1.0, ["#e9c98e", "#c9a76a", "#b09056"], "Quầy tiệm", {emoji: "🏪", i: {v: "n5-mise", t: "Quầy tiệm thư của Mochi."}}),
    F(1, 5, 2, 2, 0.8, ["#c99a6a", "#a97c4e", "#8f6840"], "Bàn viết", {emoji: "✉", i: {v: "n5-tegami", act: "letter", t: "Một lá thư không ghi địa chỉ, chỉ có một cánh hoa anh đào ép bên trong."}}),
    F(8, 6, 2, 2, 0.8, ["#e0b78a", "#c09866", "#a98456"], "Bàn ăn", {emoji: "🍵", i: {v: "w-ocha"}}),
    F(10, 1, 1, 1, 1.3, ["#9ad0a0", "#7bb585", "#68a072"], "Cây cảnh", {emoji: "🪴", i: {v: "w-hana"}}),
    F(11, 5, 1, 1, 1.4, ["#ffe27a", "#e6c85e", "#cdb050"], "Đèn", {emoji: "💡", i: {v: "n5x-196", t: "Đèn bàn (でんき)."}}),
    {k: "d", x: 4, y: 6, emoji: "🧺"}
  ];
  const homePortals = [{x: 5, y: 8, to: "street", tx: 5.5, ty: 10.2}];

  /* ---------- Konbini: 14 × 9 ---------- */
  const kon = [];
  for (let y = 0; y < 9; y++) { let r = ""; for (let x = 0; x < 14; x++) r += (y === 8 && x === 6) ? "m" : (((x + y) & 1) ? "t" : "T"); kon.push(r); }
  const konObjs = [
    {k: "wall", x: 0, y: 0, w: 14, h: 1, hgt: 2.5, wins: [3, 10], tone: "kon"},
    {k: "wall", x: 0, y: 1, w: 1, h: 8, hgt: 2.5, wins: [], tone: "kon"},
    F(1, 1, 4, 1, 1.5, ["#bfe3f5", "#9ccbe6", "#86b8d6"], "Tủ lạnh", {emoji: "🥤", i: {v: "w-mizu", t: "Tủ lạnh nước uống (みず)."}}),
    F(6, 1, 3, 1, 1.4, ["#f3d9a6", "#d9bd86", "#c2a672"], "Giá bánh", {emoji: "🍞", i: {v: "w-pan"}}),
    F(10, 1, 3, 1, 1.4, ["#f7f2e8", "#e0d8c8", "#cbc2b0"], "Giá cơm", {emoji: "🍙", i: {v: "w-gohan"}}),
    F(2, 4, 3, 1, 1.0, ["#f6a8a8", "#d98a8a", "#c27676"], "Kệ đồ ăn vặt", {emoji: "🍬", i: {t: "Kệ đồ ăn vặt."}}),
    F(7, 4, 3, 1, 1.0, ["#a8d0f6", "#8ab4da", "#769fc4"], "Kệ đồ uống", {emoji: "🧃", i: {v: "w-ocha", t: "Trà (おちゃ)."}}),
    F(10, 6, 3, 1, 1.0, ["#ecd9a8", "#cdb886", "#b6a272"], "Quầy tính tiền", {emoji: "💴", i: {v: "n5-okane", t: "Quầy tính tiền: おかね (tiền), いくらですか (bao nhiêu tiền)."}}),
    {k: "n", npc: "kenta", x: 11, y: 7, name: "Kenta", i: {npc: "kenta"}},
    {k: "d", x: 1, y: 7, emoji: "🛒"}
  ];
  const konPortals = [{x: 6, y: 8, to: "street", tx: 20.5, ty: 10.2}];

  const scenes = {
    street: {id: "street", name: "Sakura-machi", rows: street, objs: streetObjs, portals: streetPortals, spawn: [5.5, 10.5], indoor: false},
    home: {id: "home", name: "Nhà–tiệm Mochi", rows: home, objs: homeObjs, portals: homePortals, spawn: [5.5, 7.2], indoor: true, floor: "wood"},
    konbini: {id: "konbini", name: "Konbini", rows: kon, objs: konObjs, portals: konPortals, spawn: [6.5, 7.2], indoor: true, floor: "kon"}
  };
  /* Lịch sinh hoạt: theo giờ trong ngày [bình minh, ban ngày, hoàng hôn, ban đêm]. Mỗi NPC luôn có mặt (để tập 1 chơi được mọi giờ). */
  const schedule = {
    mio: [{x: 13, y: 14, act: "đang quét lá dưới Cây Ngôn"}, {x: 17, y: 14, act: "đang ngắm Cây Ngôn"}, {x: 13, y: 18, act: "đang ngồi nghỉ ở ghế đá"}, {x: 19, y: 15, act: "đang ngắm sao", sleepy: false}],
    hanae: [{x: 13, y: 9, act: "đang tưới hoa trước nhà"}, {x: 15, y: 9, act: "đang tản bộ"}, {x: 14, y: 9, act: "đang ngắm hoàng hôn"}, {x: 13, y: 9, act: "buồn ngủ rồi", sleepy: true}],
    kenta: [{x: 8, y: 3, act: "đang xếp bánh lên giá"}, {x: 11, y: 7, act: "đang trông quầy"}, {x: 11, y: 7, act: "đang trông quầy"}, {x: 9, y: 7, act: "đang ngáp", sleepy: true}]
  };
  return {scenes, schedule, order: ["street", "home", "konbini"]};
})();
