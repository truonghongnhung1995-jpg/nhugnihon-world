/* Katakana Island – Hòn đảo Katakana (khu thứ hai của Piggy Adventure). Tải khi mở khu này.
   Toạ độ pixel ảo, y hướng xuống; bãi và nền ở y = 400, mặt biển ở y = 442. Một bản đồ liền, năm đoạn:
   Sunset Beach (0) · Floating Bay (900) · Ancient Ruins (2420) · Hidden Tide Cave (3800) · Star Lighthouse (4880).
   Kana và từ vựng dùng đúng mã trong kho học chính; ở đây chỉ lưu vị trí. */
window.JP.data.island = {
  width: 6600, base: 400,
  sections: [[0, "Sunset Beach", "Bãi biển hoàng hôn"], [900, "Floating Bay", "Vịnh bè nổi"], [2420, "Ancient Ruins", "Di tích cổ"], [3800, "Hidden Tide Cave", "Hang thủy triều"], [4880, "Star Lighthouse", "Hải đăng sao"]],
  ground: [["b0", 0, 900, 400], ["i1", 1500, 1640, 400], ["r0", 2420, 3800, 400], ["c0", 3800, 4800, 400], ["l0", 4880, 6600, 400]],
  plats: [
    ["n2", 1490, 300, 84, "stone"],
    ["p3", 2110, 180, 80, "wood"], ["p4", 2258, 280, 74, "wood"],
    ["a1", 2606, 320, 96, "stone"], ["a2", 2780, 250, 100, "stone"], ["a3", 3400, 320, 92, "stone"], ["a4", 3550, 250, 96, "stone"],
    ["e1", 3900, 330, 92, "stone"], ["u1", 4028, 250, 84, "stone"], ["u2", 4300, 230, 112, "stone"], ["u3", 4460, 150, 116, "stone"],
    ["h1", 5000, 320, 90, "wood"], ["h2", 5140, 250, 90, "wood"], ["h3", 4990, 180, 92, "wood"]
  ],
  /* bè trôi theo dòng (xuôi nhanh, kéo về chậm): [tên, x, y, rộng, quãng trôi, chu kỳ, pha] */
  drift: [["d1", 940, 398, 104, 186, 6.4, 0], ["d2", 1232, 396, 100, 166, 5.8, 0.45], ["d3", 2118, 398, 104, 176, 6.2, 0.2]],
  /* bệ dập dềnh: [tên, x, y, rộng, biên độ, chu kỳ, pha] */
  bob: [["b1", 1676, 380, 80, 10, 3.2, 0], ["b2", 1826, 352, 84, 10, 3.6, 0.5]],
  /* bè đổi bến theo công tắc dòng nước: [tên, rộng, bến thường [x,y], bến khi bật [x,y], công tắc] */
  shift: [["rs", 112, [1958, 392], [1958, 262], "cur"]],
  /* hang thủy triều: công tắc "tide" bật là nước lên. Bệ phao nổi theo mực nước; bệ thấp chỉ có khi nước rút */
  tide: {floats: [["fa", 4156, 92, 345, 250]], low: [["w1", 4030, 350, 90, "stone"], ["w2", 4288, 350, 112, "stone"], ["w3", 4448, 352, 96, "stone"]], pool: [3990, 4600, 372, 262]},
  switches: [{id: "cur", at: ["i1", 1594], label: "Đổi dòng nước", on: "Dòng nước đổi: bè được đẩy lên đường cao.", off: "Dòng nước trở lại như cũ."},
    /* thêm một cần ở bờ bên kia để luôn quay lại vịnh được */
    {id: "cur", at: ["r0", 2498], label: "Đổi dòng nước", on: "Dòng nước đổi: bè được đẩy lên đường cao.", off: "Dòng nước trở lại như cũ."},
    {id: "tide", at: ["e1", 3945], label: "Chỉnh mực nước", on: "Nước dâng lên.", off: "Nước rút xuống."},
    {id: "tide", at: ["u2", 4356], label: "Chỉnh mực nước", on: "Nước dâng lên.", off: "Nước rút xuống."},
    {id: "tide", at: ["w3", 4502], label: "Chỉnh mực nước", on: "Nước dâng lên.", off: "Nước rút xuống."},
    {id: "vine", at: ["r0", 3668], label: "Gạt cần sau dây leo", on: "Dây leo rút lại: hiện lối bí mật phía trên.", off: "Dây leo phủ lại lối đi."}],
  door: [3150, 30, 90],
  /* lối bí mật trên di tích: chỉ có sau khi gạt cần sau dây leo */
  vine: [["s1", 3676, 178, 88, "stone"], ["s2", 3792, 118, 96, "stone"]],
  /* con trai ngọc: chỉ mở khi nước đang rút và dòng nước được bẻ sang bến cao (phối hợp hai cần) */
  clam: [4590, "c0"],
  /* kho báu chôn: hiện ra khi đã gom đủ ba mảnh bản đồ qua các chuyến đi */
  buried: [312, "b0"], maps: ["map1", "map2", "map3"],
  /* biển chỉ đường trong hang: đọc để biết lối lên kho báu */
  caveSign: [4642, "c0", "w-doa", "ドア ↑"],
  links: {b0: ["d1"], d1: ["b0", "d2"], d2: ["d1", "i1"], i1: ["d2", "n2", "b1"], n2: ["i1"], b1: ["i1", "b2"], b2: ["b1", "rs"], rs: ["b2", "d3", "p3"], d3: ["rs", "r0"], p3: ["p4", "rs"], p4: ["r0", "p3"],
    r0: ["d3", "a1", "a3", "c0"], a1: ["r0", "a2"], a2: ["a1", "r0"], a3: ["r0", "a4"], a4: ["a3", "r0", "s1"], s1: ["s2", "a4", "r0"], s2: ["s1", "c0"], c0: ["r0", "e1", "l0"], e1: ["c0", "u1", "w1"], u1: ["e1", "fa"], fa: ["c0", "u1", "u2", "w1", "w2"], u2: ["fa", "u3", "c0"], u3: ["u2"],
    w1: ["e1", "fa", "c0"], w2: ["fa", "w3", "c0"], w3: ["w2", "c0"], l0: ["c0", "h1"], h1: ["l0", "h2"], h2: ["h1", "h3"], h3: ["h2", "l0"]},
  checkpoints: [[60, "b0"], [1532, "i1"], [2450, "r0"], [3194, "r0"], [3830, "c0"], [4920, "l0"], [5270, "l0"]],
  guide: [250, "b0"], mural: [3262, "r0"], machine: [5350, "l0"], lamps: [[5470, "l0"], [5548, "l0"], [5626, "l0"]], goal: [6290, "l0"], chest: [4518, "u3"],
  /* ba mảnh năng lượng: [từ x, đến x, chỗ đặt ký hiệu] */
  puzzles: [{id: "bay", from: 760, to: 2000, types: ["sound"], spots: [["b0", 862], ["n2", 1530], ["b2", 1868]]},
    {id: "gate", from: 2430, to: 3150, types: ["sound", "pair", "confuse"], spots: [["a1", 2652], ["a2", 2830], ["r0", 2984]]},
    {id: "words", from: 3190, to: 3790, types: ["word", "missing", "sign"], spots: [["r0", 3340], ["a3", 3446], ["a4", 3598]]}],
  coins: [[[320, 368], [380, 330], [440, 368]], [[1030, 360], [1110, 330], [1330, 356], [1400, 330]], [[1790, 258], [1990, 340], [2200, 352]], [[2150, 140], [2290, 240]], [[2702, 228], [2896, 180], [3112, 368]], [[3496, 232], [3668, 188], [3720, 368]], [[4072, 210], [4200, 205], [4360, 190]], [[4070, 330], [4340, 330]], [[5050, 280], [5190, 210], [5800, 368], [5950, 368]]],
  coinsAlt: [[[[600, 368], [660, 368]], [[600, 300], [660, 300]]], [[[2430, 330], [2470, 300]], [[3200, 252], [3300, 252]]], [[[5760, 330], [5820, 300]], [[6050, 368], [6110, 368]]]],
  starters: ["カ", "メ", "ラ"], starterWord: "w-kamera",
  confusables: [["シ", "ツ"], ["ソ", "ン"], ["ク", "ケ"], ["ワ", "ウ", "フ"], ["ア", "マ"], ["ス", "ヌ"]],
  /* từ ứng dụng: mã trong kho từ vựng sẵn có */
  words: ["w-kamera", "w-hoteru", "w-toire", "w-naifu", "w-miruku", "w-masuku", "w-kurasu", "w-taiya", "w-doa", "w-basu", "w-rajio", "w-terebi", "w-takushii", "w-koohii"],

  /* câu đố riêng cho từng nhóm âm: chỉ ra khi nhóm đó đã mở theo giáo trình; từ lấy từ kho sẵn có */
  advanced: {
    yoon: {name: "Ghép âm ghép", groups: ["yoon"], words: ["w-shatsu", "w-juusu", "w-nyuusu"]},
    tsu: {name: "ツ hay ッ", groups: ["sokuon"], words: ["w-beddo", "w-sakkaa", "w-robotto"]},
    long: {name: "Âm ngắn, âm dài", groups: ["long"], words: ["w-koohii", "w-keeki", "w-nooto", "w-takushii"]},
    daku: {name: "Âm đục, bán đục", groups: ["dakuon", "handakuon"], words: ["w-pan", "w-gitaa", "w-piano", "w-basu", "w-doa", "w-terebi"]}
  },

  weather: ["sun", "petals", "rain", "fireflies"],
  weatherName: {sun: "Nắng chiều", petals: "Gió biển", rain: "Mưa bụi và cầu vồng", fireflies: "Chạng vạng đom đóm"},
  /* hải âu vàng bay trước, đậu đợi bên một món đồ */
  butterfly: [{pts: [[620, 280], [900, 300], [1200, 260], [1430, 220]], end: ["i1", 1556]}, {pts: [[2500, 280], [2640, 240], [2790, 292]], end: ["r0", 2792]}, {pts: [[4920, 300], [5080, 230], [5070, 150]], end: ["h3", 5062]}],
  shardSpots: [["p3", 2150], ["w2", 4330], ["u1", 4070], ["i1", 1632], ["c0", 4660], ["h3", 5010]],
  scrollSpots: [["w3", 4535], ["h2", 5180], ["c0", 4752], ["p4", 2295], ["b0", 150]],
  crystalSpots: [["p3", 2125], ["u2", 4320], ["w1", 4060], ["i1", 1516], ["r0", 3762], ["h1", 5030], ["u3", 4560]],

  /* Bộ sưu tập 15 món. Tên và lời kể là nội dung trò chơi */
  collection: {
    treasure: [["shell1", "Vỏ sò hồng", "Áp vào tai nghe tiếng sóng.", "shell"], ["shell2", "Vỏ sò tím", "Vân xoắn như đường đảo.", "shell"], ["shell3", "Vỏ sò vàng", "Lấp lánh lúc hoàng hôn.", "shell"],
      ["pearl1", "Ngọc trai sữa", "Nằm trong hang sâu.", "pearl"], ["pearl2", "Ngọc trai xanh", "Mang màu nước vịnh.", "pearl"], ["pearl3", "Ngọc trai hồng", "Cua Kani rất thích.", "pearl"],
      ["map1", "Mảnh bản đồ phía đông", "Vẽ một đỉnh núi có tuyết.", "map"], ["map2", "Mảnh bản đồ phía tây", "Ghép lại thấy dấu chân.", "map"], ["compass", "La bàn cũ", "Kim vẫn chỉ về hải đăng.", "compass"], ["map3", "Mảnh bản đồ phía nam", "Giấu trên lối bí mật của di tích.", "map"],
      ["gem1", "Pha lê biển sâu", "Sáng mờ dưới nước.", "gem"], ["gem2", "Pha lê bọt sóng", "Trong như giọt nước.", "gem"]],
    scroll: [["ks1", "w-kamera"], ["ks2", "w-doa"], ["ks3", "w-basu"]],
    badge: [["lamp", "Huy hiệu hải đăng", "Nhận khi lần đầu thắp lại ngọn hải đăng.", "badge"]]
  },

  npcNames: {kai: "Rùa Kai", kani: "Cua Kani", sora: "Hải âu Sora"},
  npcHome: {kai: ["b0", 520], sora: ["r0", 3080], kani: ["c0", 3852]},
  quests: [
    {id: "find", name: "Dây neo thất lạc", giver: "kai", npcs: {kai: ["b0", 520], sora: ["r0", 3080]}, item: "anchor", items: [["b0", 582], ["r0", 2602], ["r0", 2780], ["r0", 2864]],
      steps: [{type: "talk", npc: "kai", text: "Gặp rùa Kai", say: "Bão cuốn mất mấy chiếc neo nhỏ. Tìm giúp ta 3 chiếc nhé."}, {type: "collect", item: "anchor", n: 3, text: "Tìm neo nhỏ"}, {type: "give", npc: "sora", text: "Giao neo cho hải âu Sora", say: "Đủ neo rồi, thuyền lại đậu được."}]},
    {id: "deliver", name: "Chai thư", giver: "sora", npcs: {sora: ["b0", 640], kani: ["c0", 3852]},
      steps: [{type: "talk", npc: "sora", text: "Gặp hải âu Sora", say: "Mang chai thư này cho cua Kani trước cửa hang giúp mình."}, {type: "give", npc: "kani", text: "Giao chai thư cho cua Kani", say: "Thư của Sora! Cảm ơn nhé."}]},
    {id: "symbol", name: "Ký hiệu thất lạc", giver: "sora", npcs: {sora: ["b0", 640], kani: ["c0", 3852]}, pick: "kana", signs: [["b0", 770], ["r0", 2548], ["r0", 2720], ["r0", 2912]],
      steps: [{type: "talk", npc: "sora", text: "Gặp hải âu Sora", say: "Một tấm ký hiệu bị gió thổi đi. Tìm đúng tấm nhé."}, {type: "pick", text: "Tìm đúng tấm ký hiệu"}, {type: "give", npc: "kani", text: "Mang ký hiệu cho cua Kani", say: "Đúng tấm kẹp mất đây rồi."}]},
    {id: "locate", name: "Nghe tiếng gọi", giver: "kai", npcs: {kai: ["b0", 520], sora: ["r0", 3080]}, pick: "kana", listen: true, signs: [["b0", 770], ["r0", 2548], ["r0", 2720], ["r0", 2912]],
      steps: [{type: "talk", npc: "kai", text: "Gặp rùa Kai", say: "Nghe ta gọi rồi đến đúng cột mốc nhé."}, {type: "pick", text: "Đến đúng cột mốc vừa nghe"}, {type: "give", npc: "sora", text: "Báo cho hải âu Sora", say: "Mốc đó đúng là chỗ cần tìm."}]},
    {id: "decode", name: "Giải mã biển gỗ", giver: "kani", npcs: {kani: ["b0", 700], sora: ["r0", 3080]}, pick: "word", signs: [["b0", 790], ["r0", 2548], ["r0", 2720], ["r0", 2912]],
      steps: [{type: "talk", npc: "kani", text: "Gặp cua Kani", say: "Mã kho báu là một từ Katakana. Tìm đúng tấm biển nhé."}, {type: "pick", text: "Giải mã đúng biển"}, {type: "give", npc: "sora", text: "Báo mật mã cho hải âu Sora", say: "Giải mã chuẩn đấy!"}]},
    {id: "treasure", name: "Kho báu trong hang", giver: "kani", npcs: {kani: ["c0", 3852]},
      steps: [{type: "talk", npc: "kani", text: "Gặp cua Kani ở cửa hang", say: "Trên cao trong hang có rương. Nước lên mới tới được."}, {type: "flag", flag: "chest", text: "Mở rương trong hang"}, {type: "give", npc: "kani", text: "Kể cho cua Kani nghe", say: "Giỏi quá! Giữ lấy mà dùng."}]}
  ]
};
