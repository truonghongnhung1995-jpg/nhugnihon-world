/* Hiragana Forest – Rừng chữ cái (Piggy Adventure, bản dọc hoàn chỉnh). Tải khi mở trò chơi.
   Toạ độ pixel ảo, y hướng xuống; mặt đất thường ở y = 400. Mỗi bề mặt có tên để kiểm thử đường đi.
   ground: [tên, x đầu, x cuối, mặt trên] · plats: [tên, x, y, rộng, loại(wood|stone), ẩn] · movers: [tên, x, y, rộng, dx, dy, chu kỳ, pha]
   gated: [tên, x, y, rộng, loại(lily|vine), công tắc mở]. Vị trí đồ, nhân vật, biển: [bề mặt, x]. */
window.JP.data.forest = {
  width: 6560, base: 400,
  ground: [["g0", 0, 620, 400], ["g1", 690, 1480, 400], ["g2", 1570, 2160, 400], ["g3", 2780, 3880, 400], ["g4", 3960, 4320, 400], ["g5", 4320, 4640, 330], ["g6", 4730, 5760, 400], ["g7", 6160, 6560, 400]],
  plats: [
    ["t1", 330, 330, 90, "wood"],
    ["a1", 1010, 322, 110, "wood"], ["a2", 1170, 250, 100, "wood"], ["a3", 1000, 182, 100, "wood"], ["a4", 1160, 114, 120, "wood"], ["a5", 1335, 180, 140, "wood"],
    ["b1", 1690, 320, 100, "wood"], ["b2", 1840, 248, 120, "wood"],
    ["k1", 2290, 290, 72, "wood"], ["r1", 2430, 372, 110, "stone"], ["r2", 2440, 290, 90, "stone"], ["r3", 2890, 322, 100, "wood"], ["r4", 3150, 224, 150, "stone"],
    ["s1", 3560, 322, 80, "stone", true], ["s2", 3460, 250, 80, "stone", true], ["s3", 3575, 180, 80, "stone", true], ["s4", 3690, 140, 170, "stone", true],
    ["c1", 4420, 250, 96, "wood"], ["c2", 4940, 232, 120, "stone"], ["c3", 5150, 312, 100, "wood"],
    ["h1", 5075, 160, 78, "stone"], ["h3", 5355, 122, 100, "wood"]
  ],
  movers: [["m1", 2190, 386, 110, 150, 0, 5.2, 0], ["m2", 2560, 372, 100, 115, 0, 4.6, 0.5], ["m3", 3025, 384, 92, 0, -150, 5.6, 0], ["mh", 5190, 150, 76, 70, 0, 4.4, 0.25]],
  /* Thử thách địa hình đổi giữa các lượt: chỉ đổi nhịp bệ di chuyển [chu kỳ, pha]; mỗi cấu hình đều được kiểm thử đi hết */
  variants: [{}, {m1: [5.8, 0.35], m2: [5.0, 0.15]}, {m3: [6.2, 0.3], mh: [3.9, 0.6]}],
  mushrooms: [[4870, 400]],
  /* Công tắc bí mật. Công tắc 1 mở đường lá súng dễ đi qua sông; công tắc 2 dựng dây leo lên hốc cây */
  switches: [{id: "sw1", at: ["g2", 1975], toward: [2300, 400], say: "Lá súng nổi lên trên sông: có đường dễ để qua."},
    {id: "sw2", at: ["g4", 4000], toward: [4080, 190], say: "Dây leo vươn lên: phía trên có một hốc cây."}],
  gated: [["l1", 2222, 420, 76, "lily", "sw1"], ["l2", 2334, 404, 68, "lily", "sw1"], ["l3", 2610, 402, 82, "lily", "sw1"],
    ["v1", 4044, 322, 80, "vine", "sw2"], ["v2", 4160, 250, 80, "vine", "sw2"], ["v3", 4018, 178, 112, "vine", "sw2"]],
  /* Biển chỉ đường ở chỗ rẽ: trên là đường thử thách (nhiều đồ hơn), dưới là đường dễ */
  forks: [[2110, "g2"], [4760, "g6"]],
  /* đường đi giữa các bề mặt (dùng cho kiểm thử và chơi tự động) */
  links: {g0: ["t1", "g1"], t1: ["g0"], g1: ["g0", "a1", "g2"], a1: ["g1", "a2"], a2: ["a1", "a3", "a5", "g1"], a3: ["a2", "a4"], a4: ["a3", "a5"], a5: ["a4", "a2", "g1", "g2"],
    g2: ["g1", "b1", "l1", "m1"], b1: ["g2", "b2"], b2: ["b1", "g2"], l1: ["g2", "l2"], l2: ["l1", "r1"], m1: ["g2", "r1"], r1: ["l3", "m1", "r2", "l2", "m2"], r2: ["r1", "k1"], k1: ["r2"], l3: ["r1", "g3"], m2: ["r1", "g3"],
    g3: ["l3", "m2", "r3", "m3", "s1", "g4"], r3: ["g3"], m3: ["g3", "r4"], r4: ["m3", "g3"], s1: ["s2", "g3"], s2: ["s3", "s1"], s3: ["s4", "s2"], s4: ["s3"],
    g4: ["g3", "v1", "g5"], v1: ["v2", "g4"], v2: ["v3", "v1"], v3: ["v2"], g5: ["g4", "c1", "g6"], c1: ["g5"], g6: ["g5", "c2", "c3", "g7"], c2: ["g6", "h1"], c3: ["g6"], h1: ["mh", "c2"], mh: ["h3", "h1"], h3: ["g6"], g7: []},
  checkpoints: [[60, "g0"], [790, "g1"], [2060, "g2"], [2840, "g3"], [3840, "g3"], [4790, "g6"], [5400, "g6"]],
  tablet: [230, "g0"], altar: [5470, "g6"], plinths: [[5570, "g6"], [5645, "g6"], [5720, "g6"]],
  bridge: {x0: 5760, x1: 6160, parts: 3}, goal: [6420, "g7"], waterfall: [3430, 3680], chest: [3790, "s4"],
  zones: [
    {id: "z1", from: 880, spots: [["a3", 1048], ["a4", 1225], ["a5", 1405], ["b2", 1900]]},
    {id: "z2", from: 2090, spots: [["r2", 2486], ["r4", 3224], ["r3", 2940]]},
    {id: "z3", from: 4300, spots: [["c1", 4468], ["c2", 5000], ["c3", 5200], ["g5", 4575]]}
  ],
  /* Xu: nhóm cố định và nhóm thay đổi theo lượt chơi (chọn một trong hai) */
  coins: [[[300, 368], [350, 292], [400, 292], [470, 368], [655, 320]], [[900, 368], [940, 368], [1060, 292], [1220, 218]], [[1525, 300], [1620, 368], [1740, 290]],
    [[2290, 340], [2486, 340], [2720, 330]], [[3070, 190], [3320, 368], [3360, 368]], [[3500, 218], [3615, 148], [3730, 108], [3850, 108]], [[4130, 368], [4480, 218], [4680, 262]], [[4870, 190], [4870, 140], [5290, 368]], [[5115, 120], [5385, 90], [5425, 90]]],
  coinsAlt: [[[[1370, 140], [1440, 140]], [[1100, 140], [1180, 78]]], [[[2000, 368], [2100, 340]], [[1890, 210], [1950, 210]]], [[[2960, 280], [3010, 280]], [[2880, 368], [2920, 368]]], [[[5230, 270], [5300, 270]], [[5050, 190], [5030, 190]]]],
  starters: ["あ", "い", "う"],

  /* ----- Sự kiện bất ngờ: mỗi lượt khác nhau, không có đồng hồ, không bắt buộc ----- */
  weather: ["sun", "petals", "rain", "fireflies"],
  butterfly: [
    {pts: [[640, 300], [860, 290], [1040, 262], [1200, 190], [1390, 130]], end: ["a5", 1372]},
    {pts: [[2850, 330], [2940, 268], [3070, 210], [3200, 170]], end: ["r4", 3268]},
    {pts: [[3920, 340], [4140, 330], [4350, 270], [4520, 262]], end: ["g5", 4620]}
  ],
  shardSpots: [["v3", 4052], ["h3", 5392], ["k1", 2326], ["a4", 1182], ["s3", 3615], ["r4", 3172]],
  scrollSpots: [["v3", 4104], ["a5", 1448], ["g4", 4272], ["r1", 2462], ["b2", 1866], ["t1", 375]],
  crystalSpots: [["h1", 5114], ["h3", 5432], ["k1", 2306], ["v2", 4202], ["a3", 1030], ["s2", 3498], ["c2", 5036], ["l2", 2368]],

  /* ----- Bộ sưu tập (tên và lời kể là nội dung trò chơi; từ trong cuộn giấy lấy từ kho từ vựng sẵn có) ----- */
  collection: {
    shard: [["m1", "Ký ức bình minh", "Sương tan trên lối vào rừng."], ["m2", "Ký ức dòng suối", "Mochi từng nghịch nước ở đây."], ["m3", "Ký ức đèn lồng", "Những đêm hội dưới tán cây."], ["m4", "Ký ức cánh hoa", "Một mùa hoa nở kín đường."], ["m5", "Ký ức cây cầu", "Cầu từng sáng suốt đêm."]],
    scroll: [["s1", "w-hana"], ["s2", "w-kasa"], ["s3", "w-hon"], ["s4", "w-sakana"], ["s5", "w-mizu"], ["s6", "w-ringo"]],
    special: [["acorn", "Hạt dẻ vàng", "Bướm vàng giấu nó trên cành cao."], ["feather", "Lông trăng", "Nhẹ như một lời chào."], ["clover", "Cỏ bốn lá", "Chỉ mọc nơi bướm đậu."], ["bell", "Chuông sương", "Lắc nhẹ nghe tiếng suối."]]
  },

  /* ----- Nhiệm vụ phụ: mỗi lượt một nhiệm vụ. npcs: chỗ đứng của thỏ Momo và sóc Kuri trong lượt đó ----- */
  npcNames: {momo: "Thỏ Momo", kuri: "Sóc Kuri"},
  quests: [
    {id: "carrot", name: "Bữa trưa của Kuri", giver: "momo", npcs: {momo: ["g0", 520], kuri: ["g4", 4230]},
      items: [["g1", 760], ["g1", 1420], ["b1", 1740], ["g2", 1640], ["g3", 2900], ["g3", 3330]],
      steps: [{type: "talk", npc: "momo", text: "Gặp thỏ Momo", say: "Kuri bận quá chưa ăn gì. Bạn tìm giúp 3 củ cà rốt nhé!"}, {type: "collect", item: "carrot", n: 3, text: "Tìm cà rốt"}, {type: "give", npc: "kuri", text: "Mang cà rốt cho sóc Kuri ở bên kia sông", say: "Ôi cà rốt! Cảm ơn bạn."}]},
    {id: "letter", name: "Lá thư gửi tàn tích", giver: "momo", npcs: {momo: ["g0", 520], kuri: ["g6", 5320]},
      steps: [{type: "talk", npc: "momo", text: "Gặp thỏ Momo", say: "Bạn đưa lá thư này cho sóc Kuri ở khu tàn tích giúp mình nhé."}, {type: "give", npc: "kuri", text: "Mang thư đến sóc Kuri ở khu tàn tích", say: "Thư của Momo! Mình đợi mãi."}]},
    {id: "secret", name: "Sau tiếng thác", giver: "momo", npcs: {momo: ["g0", 520], kuri: ["g4", 4230]},
      steps: [{type: "talk", npc: "momo", text: "Gặp thỏ Momo", say: "Mình nghe có gì đó sau thác nước. Bạn xem thử rồi kể cho Kuri nhé."}, {type: "flag", flag: "secret", text: "Tìm nơi bí mật sau thác nước"}, {type: "give", npc: "kuri", text: "Kể cho sóc Kuri nghe", say: "Thật sao? Rừng này còn nhiều điều lạ."}]},
    {id: "symbol", name: "Tấm ký hiệu thất lạc", giver: "kuri", npcs: {kuri: ["g0", 520], momo: ["g3", 3340]}, pick: "kana",
      signs: [["g1", 930], ["g1", 1430], ["g2", 1640], ["g2", 2000], ["g3", 2870]],
      steps: [{type: "talk", npc: "kuri", text: "Gặp sóc Kuri", say: "Mình làm rơi một tấm ký hiệu. Nghe mình tả rồi tìm giúp nhé."}, {type: "pick", text: "Tìm đúng tấm ký hiệu"}, {type: "give", npc: "momo", text: "Mang tấm ký hiệu cho thỏ Momo", say: "Đúng tấm này rồi!"}]},
    {id: "words", name: "Biển gỗ trong rừng", giver: "kuri", npcs: {kuri: ["g0", 520], momo: ["g3", 3340]}, pick: "word",
      signs: [["g1", 930], ["g1", 1430], ["g2", 1640], ["g2", 2000], ["g3", 2870]],
      steps: [{type: "talk", npc: "kuri", text: "Gặp sóc Kuri", say: "Mấy tấm biển gỗ bị gió thổi lung tung. Tìm tấm ghi đúng từ mình cần nhé."}, {type: "pick", text: "Tìm đúng tấm biển"}, {type: "give", npc: "momo", text: "Mang biển cho thỏ Momo", say: "Bạn đọc giỏi quá!"}]},
    {id: "request", name: "Momo nhờ một món đồ", giver: "momo", npcs: {momo: ["g0", 520], kuri: ["g4", 4230]}, pick: "object",
      signs: [["g1", 930], ["g1", 1430], ["g2", 1640], ["g2", 2000], ["g3", 2870]],
      steps: [{type: "talk", npc: "momo", text: "Gặp thỏ Momo", say: "Mình cần một món. Nghe kỹ lời mình nhờ nhé."}, {type: "pick", text: "Lấy đúng món Momo nhờ"}, {type: "give", npc: "kuri", text: "Mang món đồ cho sóc Kuri", say: "Đúng món Momo hay dùng đây."}]}
  ],
  /* món đồ trò chơi vẽ được; câu nhờ ghép theo mẫu 「〜を ください。」 đã có trong kho câu của app */
  objects: ["w-ringo", "w-hana", "w-kasa", "w-hon", "w-tamago", "w-sakana"]
};
