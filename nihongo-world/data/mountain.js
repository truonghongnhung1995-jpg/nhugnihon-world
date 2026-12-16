/* Kanji Mountain – Núi Kanji (khu thứ ba của Piggy Adventure). Tải khi mở khu này.
   Toạ độ pixel ảo, y hướng xuống; chân núi ở y = 2400, đỉnh đền ở y = 580. Một bản đồ liền theo chiều dọc, năm đoạn:
   Sakura Foothills · Ancient Stone Path · Cloud Cliffs · Hidden Kanji Shrine · Summit Temple.
   Kanji và từ vựng dùng đúng mã trong kho học chính; ở đây chỉ lưu vị trí, thứ tự giới thiệu và gợi ý hình ảnh. */
window.JP.data.mountain = {
  width: 1000, height: 2480, base: 2400,
  /* đoạn theo độ cao: [y trên cùng, tên, tên Việt]; đền bí mật xét thêm theo toạ độ */
  sections: [[2180, "Sakura Foothills", "Chân núi hoa anh đào"], [1740, "Ancient Stone Path", "Con đường đá cổ"], [880, "Cloud Cliffs", "Vách núi trên mây"], [0, "Summit Temple", "Đền trên đỉnh núi"]],
  shrineArea: {x0: 0, x1: 360, y0: 940, y1: 1130, name: "Hidden Kanji Shrine", vi: "Điện thờ chữ bí mật"},
  ground: [["g0", 0, 1000, 2400]],
  plats: [
    ["a0", 560, 2330, 92, "step"], ["a1", 668, 2262, 92, "step"], ["t1", 740, 2200, 260, "terrace"],
    ["s1", 590, 2132, 96, "step"], ["s2", 456, 2066, 96, "step"], ["t2", 40, 2000, 390, "terrace"],
    ["s3", 668, 1884, 90, "float"], ["s4", 806, 1812, 120, "step"], ["t3", 500, 1740, 270, "terrace"],
    ["v1", 36, 1850, 96, "ledge"], ["v2", 196, 1788, 90, "float"], ["v3", 352, 1760, 90, "float"],
    ["c1", 652, 1520, 150, "cliff"], ["c2", 692, 1380, 208, "cliff"], ["c3", 548, 1320, 104, "float"],
    ["br", 322, 1300, 210, "bridge"], ["c4", 150, 1260, 156, "cliff"],
    ["h1", 760, 1190, 86, "float"], ["h2", 604, 1138, 90, "float"],
    ["c5", 340, 1190, 92, "float"], ["c6", 430, 1116, 150, "cliff"],
    ["sh", 20, 1100, 270, "shrine"], ["sh2", 54, 1024, 86, "shrine"], ["sh3", 176, 996, 96, "shrine"],
    ["p1", 436, 940, 210, "cliff"], ["p2", 732, 780, 164, "cliff"], ["s7", 600, 712, 90, "float"], ["s8", 478, 652, 96, "step"],
    ["top", 50, 580, 404, "summit"]
  ],
  /* bệ đá trôi ngang: [tên, x, y, rộng, quãng, chu kỳ, pha] (trôi qua rồi về chậm) */
  drift: [["m1", 432, 1944, 92, 150, 6.2, 0.1]],
  /* bệ nâng lên xuống: [tên, x, y thấp, rộng, độ cao nâng, chu kỳ, pha] */
  lifts: [["m2", 866, 1340, 80, 120, 6.4, 0]],
  /* thang, dây leo: leo lên bằng nút nhảy (giữ), leo xuống bằng nút xuống. need: công tắc mở ra */
  climbs: [
    {id: "L1", x: 960, top: 2200, bottom: 2400, kind: "ladder", from: "g0", to: "t1"},
    {id: "V1", x: 70, top: 1850, bottom: 2000, kind: "vine", from: "t2", to: "v1"},
    {id: "L2", x: 780, top: 1380, bottom: 1520, kind: "ladder", from: "c1", to: "c2"},
    {id: "VS", x: 214, top: 1100, bottom: 1260, kind: "vine", from: "c4", to: "sh", need: "vine"},
    {id: "L3", x: 504, top: 940, bottom: 1116, kind: "ladder", from: "c6", to: "p1"}
  ],
  /* luồng gió nâng: need "stone" = chỉ thổi sau khi bia đá đầu tiên trên đường đá được khôi phục */
  winds: [
    {id: "W1", x0: 520, x1: 592, top: 1488, bottom: 1740, from: "t3", to: "c1", need: "stone"},
    {id: "W2", x0: 604, x1: 668, top: 750, bottom: 940, from: "p1", to: "p2"}
  ],
  switches: [{id: "vine", at: ["c4", 276], label: "Gạt cần đá cổ", on: "Cần đá chuyển: dây leo rủ xuống, dẫn lên điện thờ bí mật.", off: "Dây leo cuộn lại."}],
  links: {
    g0: ["a0"], a0: ["g0", "a1"], a1: ["a0", "t1"], t1: ["a1", "s1", "a0"], s1: ["t1", "s2"], s2: ["s1", "t2"],
    t2: ["s2", "m1"], m1: ["t2", "s3"], s3: ["m1", "s4"], s4: ["s3", "t3"], t3: ["s4", "v3"],
    v1: ["v2", "t2"], v2: ["v1", "v3"], v3: ["v2", "t3"],
    c1: ["t3"], c2: ["c3", "m2", "c1"], c3: ["c2", "br"], br: ["c3", "c4"], c4: ["br", "c5"],
    m2: ["c2", "h1"], h1: ["m2", "h2"], h2: ["h1", "c3"],
    c5: ["c4", "c6"], c6: ["c5"],
    sh: ["sh2", "c4"], sh2: ["sh", "sh3"], sh3: ["sh2", "sh"],
    p1: ["c6"], p2: ["s7", "p1"], s7: ["p2", "s8"], s8: ["s7", "top"], top: ["s8"]
  },
  checkpoints: [[70, "g0"], [770, "t1"], [396, "t2"], [736, "t3"], [772, "c1"], [182, "c4"], [462, "p1"], [424, "top"]],
  guide: [190, "g0"], firstStone: [380, "g0"], memory: [556, "p1"], altar: [360, "top"], gate: [268, "top"], goal: [118, "top"],
  forgeAt: [240, "sh"], chest: [214, "sh3"],
  /* ba mảnh năng lượng. spots: chỗ đặt bia; box: vùng bắt đầu câu đố [x0, x1, y0, y1] theo chân Mochi */
  puzzles: [
    {id: "path", box: [0, 480, 1940, 2012], spots: [["t2", 112], ["t2", 232], ["t2", 348]]},
    {id: "sign", box: [140, 660, 1236, 1334], spots: [["c3", 604], ["br", 420], ["c4", 226]]},
    {id: "memory", box: [430, 600, 900, 950], spots: []}
  ],
  coins: [[[470, 2368], [520, 2340]], [[600, 2290], [712, 2222]], [[620, 2090], [490, 2026]], [[690, 1844], [840, 1772]], [[600, 1640], [596, 1560]], [[720, 1480], [780, 1440]],
    [[480, 1262], [370, 1262]], [[790, 1150], [640, 1098]], [[390, 1150], [490, 1080]], [[688, 880], [690, 810]], [[640, 672], [520, 612]], [[200, 540], [250, 540]]],
  coinsAlt: [[[[250, 2368], [310, 2368]], [[880, 2160], [920, 2160]]], [[[80, 1810], [232, 1748]], [[390, 1720], [440, 1700]]], [[[870, 1180], [870, 1130]], [[800, 1150], [760, 1150]]]],
  crystalSpots: [["v1", 62], ["v3", 400], ["h1", 800], ["h2", 650], ["sh2", 62], ["s4", 902], ["p2", 868]],
  shardSpots: [["v2", 240], ["h2", 622], ["t1", 900], ["c2", 872], ["sh2", 100], ["g0", 640]],
  scrollSpots: [["h1", 830], ["v1", 116], ["sh3", 250], ["p2", 760]],
  /* cú Hoshi bay dẫn đường tới một món đồ */
  guideBird: [{pts: [[300, 2300], [700, 2140], [500, 1960]], end: ["t2", 190]}, {pts: [[720, 1460], [600, 1260], [420, 1240]], end: ["br", 470]}, {pts: [[600, 880], [690, 760], [620, 650]], end: ["s7", 636]}],

  /* thứ tự giới thiệu: nhóm dễ liên tưởng trước, sau đó theo thứ tự bài trong lộ trình; không thêm chữ ngoài kho */
  groups: [["Thiên nhiên", "山川木水火"], ["Thời gian", "日月年時"], ["Con người", "人男女子"], ["Phương hướng", "上下左右"], ["Số lượng", "一二三十百"], ["Hoạt động", "行来見食飲"]],
  starters: ["山", "川", "木"],
  /* chữ có hình minh họa vẽ sẵn (gợi ý nghĩa) */
  pictures: ["山", "川", "木", "水", "火", "日", "月", "人", "口", "目", "雨", "花"],
  /* mẹo ghi nhớ do app soạn: chỉ giúp liên tưởng, KHÔNG phải giải thích nguồn gốc chữ */
  hints: {"山": "Ba nét dựng đứng như ba đỉnh núi.", "川": "Ba nét chảy xuống như dòng nước.", "木": "Thân cây ở giữa, cành ngang, rễ tỏa hai bên.", "水": "Dòng giữa chảy thẳng, nước bắn hai bên.", "火": "Ngọn lửa ở giữa, hai tàn lửa hai bên.", "日": "Khung vuông như ô cửa đón mặt trời.", "月": "Vầng trăng khuyết có hai vệt mây.", "人": "Hai chân một người đang bước.", "口": "Một cái miệng mở vuông.", "目": "Con mắt dựng đứng.", "雨": "Mái trời, bốn giọt nước rơi.", "休": "Một người dựa vào gốc cây để nghỉ.", "上": "Vạch dưới là đất, phần nhô nằm phía trên.", "下": "Vạch trên là mặt đất, phần thò nằm phía dưới."},

  /* ghép thành phần: chỉ những cấu tạo nhìn thấy rõ trong chữ. layout: lr trái–phải · tb trên–dưới · in ngoài–trong · tri ba phần.
     part hiển thị dạng thành phần (亻 là dạng đứng bên của 人, 艹 là phần cỏ). outside: chữ ngoài phạm vi N5, chỉ để khám phá */
  forge: {
    "休": {parts: ["亻", "木"], layout: "lr", note: "亻 là dạng đứng bên trái của 人."},
    "男": {parts: ["田", "力"], layout: "tb"},
    "安": {parts: ["宀", "女"], layout: "tb"},
    "名": {parts: ["夕", "口"], layout: "tb"},
    "間": {parts: ["門", "日"], layout: "in"},
    "聞": {parts: ["門", "耳"], layout: "in"},
    "花": {parts: ["艹", "化"], layout: "tb"},
    "校": {parts: ["木", "交"], layout: "lr"},
    "時": {parts: ["日", "寺"], layout: "lr"},
    "話": {parts: ["言", "舌"], layout: "lr"},
    "読": {parts: ["言", "売"], layout: "lr"}
  },
  shrineForge: [
    {ch: "林", parts: ["木", "木"], layout: "lr", hv: "LÂM", vi: "rừng cây", outside: true},
    {ch: "森", parts: ["木", "木", "木"], layout: "tri", hv: "SÂM", vi: "rừng rậm", outside: true},
    {ch: "明", parts: ["日", "月"], layout: "lr", hv: "MINH", vi: "sáng", outside: true}
  ],
  distractParts: ["日", "月", "木", "口", "力", "女", "耳", "寺", "舌", "交"],

  weather: ["dawn", "petals", "mist", "lantern"],
  weatherName: {dawn: "Bình minh", petals: "Mưa hoa anh đào", mist: "Sương núi", lantern: "Chiều thắp đèn"},

  collection: {
    treasure: [["fude", "Bút lông cổ", "Cán tre đã bóng theo năm tháng.", "brush"], ["omamori", "Bùa may mắn", "Túi gấm đỏ nhỏ xíu.", "charm"], ["chochin", "Đèn lồng giấy", "Vẫn còn thơm mùi sáp.", "lantern"],
      ["bell", "Chuông gió nhỏ", "Kêu leng keng khi có gió núi.", "bell"], ["petal", "Cánh anh đào ép", "Hồng nhạt như buổi sớm.", "petal"], ["crystal1", "Pha lê núi", "Trong như suối đầu nguồn.", "gem"],
      ["tablet1", "Mảnh bia phía đông", "Còn khắc nửa vòng mây.", "tablet"], ["tablet2", "Mảnh bia phía tây", "Ghép lại thấy mái đền.", "tablet"], ["fan", "Quạt giấy", "Vẽ ngọn núi có tuyết.", "fan"], ["daruma", "Búp bê Daruma", "Ngã rồi lại đứng dậy.", "daruma"]],
    scroll: [["kj1", "kanji:山"], ["kj2", "kanji:木"], ["kj3", "kanji:川"]],
    badge: [["temple", "Huy hiệu ngôi đền", "Nhận khi lần đầu khôi phục ngôi đền.", "badge"]]
  },

  npcNames: {kitsune: "Cáo Kitsune", mori: "Hươu Mori", hoshi: "Cú Hoshi"},
  npcHome: {kitsune: ["g0", 280], mori: ["t3", 700], hoshi: ["c4", 168]},
  quests: [
    {id: "tablets", name: "Bia đá thất lạc", giver: "kitsune", npcs: {kitsune: ["g0", 280], hoshi: ["c4", 168]}, item: "shard", items: [["a1", 740], ["s2", 480], ["s4", 900], ["t3", 650]],
      steps: [{type: "talk", npc: "kitsune", text: "Gặp cáo Kitsune", say: "Bia chỉ đường vỡ mất rồi. Tìm giúp ta 3 mảnh trên đường đá nhé."}, {type: "collect", item: "shard", n: 3, text: "Tìm mảnh bia"}, {type: "give", npc: "hoshi", text: "Giao mảnh bia cho cú Hoshi", say: "Đủ mảnh rồi, ta đọc lại được lối đi."}]},
    {id: "parts", name: "Nhặt thành phần chữ", giver: "mori", npcs: {mori: ["t1", 850], hoshi: ["c4", 168]}, item: "part", items: [["s1", 636], ["t2", 180], ["t2", 300], ["v2", 240]],
      steps: [{type: "talk", npc: "mori", text: "Gặp hươu Mori", say: "Ta gom thành phần chữ để vá bia. Nhặt giúp ta 3 viên nhé."}, {type: "collect", item: "part", n: 3, text: "Nhặt viên thành phần"}, {type: "give", npc: "mori", text: "Mang về cho hươu Mori", say: "Đẹp lắm. Rừng sẽ nhớ ơn con."}]},
    {id: "sign", name: "Biển chỉ dẫn mờ", giver: "hoshi", npcs: {hoshi: ["g0", 520], kitsune: ["t3", 636]}, pick: "kanji", signs: [["g0", 640], ["t1", 800], ["t2", 200], ["t2", 396]],
      steps: [{type: "talk", npc: "hoshi", text: "Gặp cú Hoshi", say: "Một tấm biển bị đổi chỗ. Tìm đúng tấm ta tả nhé."}, {type: "pick", text: "Tìm đúng tấm biển"}, {type: "give", npc: "kitsune", text: "Báo cho cáo Kitsune", say: "Biển về đúng chỗ rồi."}]},
    {id: "deliver", name: "Chuông cho đền", giver: "kitsune", npcs: {kitsune: ["g0", 280], mori: ["t3", 700]},
      steps: [{type: "talk", npc: "kitsune", text: "Gặp cáo Kitsune", say: "Mang chiếc chuông này lên cho hươu Mori giúp ta."}, {type: "give", npc: "mori", text: "Giao chuông cho hươu Mori", say: "Chuông ấm quá. Cảm ơn con."}]},
    {id: "secret", name: "Lối lên điện thờ", giver: "hoshi", npcs: {hoshi: ["c4", 168]},
      steps: [{type: "talk", npc: "hoshi", text: "Gặp cú Hoshi trên vách mây", say: "Phía trên đây có điện thờ. Gạt cần đá rồi leo dây lên xem."}, {type: "flag", flag: "shrine", text: "Tìm điện thờ bí mật"}, {type: "give", npc: "hoshi", text: "Kể cho cú Hoshi", say: "Hóa ra điện thờ vẫn còn đó."}]},
    {id: "memory", name: "Khôi phục ký ức", giver: "mori", npcs: {mori: ["t3", 700]},
      steps: [{type: "talk", npc: "mori", text: "Gặp hươu Mori", say: "Bia ký ức trên cao đã tắt. Con thắp lại giúp ta."}, {type: "flag", flag: "memory", text: "Khôi phục bia ký ức"}, {type: "give", npc: "mori", text: "Về báo hươu Mori", say: "Ta nhớ lại được rồi."}]}
  ]
};
