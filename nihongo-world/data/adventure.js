/* Piggy Adventure: một khu vực (Vườn anh đào), ba màn dùng chung bộ điều khiển. Dữ liệu màn nhỏ nạp cùng app; mã trò chơi chỉ tải khi mở.
   Tiếng Nhật soạn cho app, CHƯA được người bản ngữ rà soát. Toạ độ: mặt đất ở y = 370, màn cao 440.
   ground: các đoạn đất [x đầu, x cuối] · plats: bục [x, y, rộng] · spots: chỗ đặt vật [x, y] */
JP.data.adventure = {
  levels: [
    {id: "A1", name: "Chìa khóa của rương", kind: "word", len: 1400, start: 40,
      goal: "Nhảy lên nhặt chữ theo đúng thứ tự để ghép thành từ, rồi đến rương.",
      ground: [[0, 420], [492, 900], [972, 1400]], plats: [[270, 300, 100], [590, 296, 100], [750, 226, 100], [1070, 298, 100]],
      spots: [[190, 280], [320, 214], [540, 276], [640, 210], [800, 140], [1010, 280], [1120, 212]], chest: [1300, 370]},
    {id: "A2", name: "Biển chỉ đường", kind: "sign", len: 1200, start: 585,
      goal: "Đọc biển, tìm đúng rương có kho báu.",
      ground: [[0, 380], [452, 760], [832, 1200]], plats: [[455, 296, 80], [565, 222, 80], [665, 150, 110]],
      sign: 540, chests: {hidari: [110, 370], migi: [1070, 370], ue: [722, 150]}},
    {id: "A3", name: "Quà cho Mèo", kind: "gift", len: 1300, start: 150,
      goal: "Mèo cần hoa. Đọc lời nhờ, hái đúng màu và đúng số rồi mang về.",
      ground: [[0, 520], [592, 980], [1052, 1300]], plats: [[330, 298, 90], [690, 300, 90], [820, 232, 90], [1100, 296, 100]],
      cat: [70, 370], spots: [[250, 370], [372, 298], [470, 370], [640, 370], [732, 300], [864, 232], [940, 370], [1096, 370], [1150, 296], [1230, 370]]}
  ],
  /* [cách đọc của từ chỉ hướng, mã rương] */
  directions: [["ひだり", "hidari"], ["みぎ", "migi"], ["うえ", "ue"]],
  colors: [["あかい", "#f0708c"], ["あおい", "#6fb1ee"], ["しろい", "#ffffff"], ["きいろい", "#f7cd4b"]],
  counts: ["ひとつ", "ふたつ", "みっつ", "よっつ"],
  /* Từ dự phòng khi người học chưa có từ nào phù hợp ở chế độ tự động */
  starters: ["ねこ", "はな", "かぎ", "いぬ", "うみ"]
};
