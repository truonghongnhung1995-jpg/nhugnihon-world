/* Dữ liệu Piggy World: Café, Detective, Kana Bubble, Khu phố nhỏ. Mã trò chơi chỉ tải khi mở.
   Tiếng Nhật soạn cho app, CHƯA được người bản ngữ rà soát. Mã dạng "w-pan" là mã từ trong kho từ vựng. */
JP.data.piggy = {
  /* Quán: [mã từ, giá] */
  menu: [["w-gohan", 100], ["w-ocha", 100], ["w-mizu", 100], ["w-pan", 200], ["w-tamago", 100], ["w-sakana", 300], ["w-niku", 400], ["w-koohii", 300], ["w-gyuunyuu", 200], ["w-sushi", 600], ["w-keeki", 300], ["w-ringo", 100]],
  counts: ["ひとつ", "ふたつ", "みっつ"],
  guests: [["ねこ", "w-neko"], ["いぬ", "w-inu"]],
  decor: [["flower", "Chậu hoa", "1f33c", 6], ["tree", "Cây nhỏ", "1f333", 12], ["cake", "Tủ bánh", "1f370", 18], ["bloom", "Hoa rừng", "1f33c", 0], ["shell", "Quà biển đảo", "1f30a", 0], ["mlantern", "Quà đền núi", "26f0", 0]], /* giá 0: chỉ nhận được từ kho báu trong các khu phiêu lưu */

  /* Điều tra. objects: [mã từ, x%, y%] · steps: find (tìm đồ), read (đọc), hear (nghe lời khai), solve (kết luận) */
  cases: [
    {id: "K1", name: "Bánh biến mất", intro: "Chiếc bánh trong bếp không còn nữa. Ai đã ăn?",
      objects: [["w-mado", 18, 20], ["w-tokei", 70, 16], ["n5-tegami", 26, 56], ["w-hon", 48, 58], ["n5-isu", 76, 66], ["n5-kaban", 20, 82], ["w-kasa", 90, 46], ["w-keeki", 52, 30]],
      steps: [
        {type: "find", ja: "てがみを さがして ください。", target: "n5-tegami"},
        {type: "read", title: "Lá thư của mẹ", ja: "ケーキは さんじまで ありました。よじには ありませんでした。", vi: "Bánh còn đến 3 giờ. Lúc 4 giờ thì không còn.", clue: "Bánh mất trong khoảng 3 đến 4 giờ."},
        {type: "hear", who: "ねこ", ja: "さんじから よじまで こうえんに いました。", vi: "Từ 3 giờ đến 4 giờ tôi ở công viên.", clue: "Mèo ở công viên suốt từ 3 đến 4 giờ."},
        {type: "hear", who: "いぬ", ja: "さんじはんに だいどころで みずを のみました。", vi: "3 giờ rưỡi tôi uống nước trong bếp.", clue: "Chó có ở trong bếp lúc 3 giờ rưỡi."},
        {type: "solve", ask: "だれが ケーキを たべましたか。", vi: "Ai đã ăn bánh?", options: ["いぬ", "ねこ", "おかあさん"], why: "Bánh mất giữa 3 và 4 giờ; chỉ có Chó ở trong bếp lúc đó."}]},
    {id: "K2", name: "Chiếc ô của ai", intro: "Có một chiếc ô bị bỏ quên. Hãy tìm chủ của nó.",
      objects: [["w-doa", 12, 34], ["w-kasa", 28, 62], ["w-denwa", 56, 24], ["w-terebi", 76, 36], ["w-beddo", 70, 74], ["n5-boushi", 46, 70], ["n5-kutsu", 14, 82], ["n5-shinbun", 48, 46]],
      steps: [
        {type: "find", ja: "ドアの まえの かさを みて ください。", target: "w-kasa"},
        {type: "read", title: "Mảnh giấy buộc ở cán ô", ja: "これは あかくて おおきい かさです。", vi: "Đây là chiếc ô màu đỏ và to.", clue: "Ô màu đỏ, to."},
        {type: "hear", who: "たなかさん", ja: "わたしの かさは あおいです。おおきいです。", vi: "Ô của tôi màu xanh, to.", clue: "Ô của Tanaka màu xanh."},
        {type: "hear", who: "やまださん", ja: "わたしの かさは あかいですが、ちいさいです。", vi: "Ô của tôi màu đỏ nhưng nhỏ.", clue: "Ô của Yamada đỏ nhưng nhỏ."},
        {type: "hear", who: "すずきさん", ja: "わたしの かさは おおきくて、あかいです。", vi: "Ô của tôi to và đỏ.", clue: "Ô của Suzuki to và đỏ."},
        {type: "solve", ask: "これは だれの かさですか。", vi: "Đây là ô của ai?", options: ["すずきさん", "たなかさん", "やまださん"], why: "Chỉ ô của Suzuki vừa đỏ vừa to."}]}
  ],

  /* Kana Bubble. pairs: các cặp cùng âm; script "cross" là nối Hiragana với Katakana (lúc này mới tính là bằng chứng học) */
  bubble: [
    {id: "B1", name: "Nguyên âm", mode: "same", chars: ["あ", "い", "う", "え", "お"], rows: 4},
    {id: "B2", name: "Hàng か và さ", mode: "same", chars: ["か", "き", "く", "さ", "し", "す"], rows: 4},
    {id: "B3", name: "Hiragana gặp Katakana", mode: "cross", chars: ["あ", "い", "う", "え", "お"], rows: 4},
    {id: "B4", name: "Hàng か hai bảng", mode: "cross", chars: ["か", "き", "く", "け", "こ"], rows: 5}
  ],

  /* Khu phố nhỏ. objects: [mã từ, x%, y%] · talk: hội thoại phân nhánh, mỗi nút {npc, vi, options: [[câu bạn nói, nghĩa, nút kế, tốt?]]} */
  town: [
    {id: "home", name: "うち", vi: "Nhà", bg: "#fde6ee", objects: [["w-hon", 22, 62], ["n5-isu", 40, 72], ["w-beddo", 74, 66], ["w-terebi", 62, 36], ["w-mado", 20, 24], ["w-tokei", 46, 18], ["w-denwa", 84, 42]], npc: ["おかあさん", "w-neko"],
      talk: {start: {npc: "あさごはんを たべましたか。", vi: "Con ăn sáng chưa?", options: [["いいえ、まだです。", "Chưa ạ.", "eat", true], ["はい、たべました。", "Con ăn rồi ạ.", "go", true], ["はい、まだです。", "(câu này mâu thuẫn)", "start", false]]},
        eat: {npc: "パンと ごはんと どちらが いいですか。", vi: "Con thích bánh mì hay cơm?", options: [["パンを おねがいします。", "Cho con bánh mì.", "end", true], ["ごはんの ほうが いいです。", "Con thích cơm hơn.", "end", true], ["どちらが たべます。", "(sai: không thành câu trả lời)", "eat", false]]},
        go: {npc: "じゃ、きをつけて いってらっしゃい。", vi: "Vậy con đi cẩn thận nhé.", options: [["いってきます。", "Con đi đây.", "end", true], ["おかえりなさい。", "(dùng khi đón người về)", "go", false]]},
        end: {npc: "はい、わかりました。", vi: "Được rồi.", options: []}}},
    {id: "shop", name: "みせ", vi: "Cửa hàng", bg: "#e8f3fd", objects: [["w-pan", 20, 40], ["w-ringo", 38, 40], ["w-tamago", 56, 40], ["w-gyuunyuu", 74, 40], ["n5-boushi", 24, 70], ["n5-kutsu", 46, 74], ["n5-kaban", 68, 70], ["n5-okane", 86, 78]], npc: ["てんいん", "w-neko"],
      talk: {start: {npc: "いらっしゃいませ。", vi: "Kính chào quý khách.", options: [["すみません、りんごは いくらですか。", "Táo giá bao nhiêu?", "price", true], ["ぼうしを みせて ください。", "Cho tôi xem cái mũ.", "hat", true], ["いってきます。", "(dùng khi rời nhà)", "start", false]]},
        price: {npc: "ひとつ ひゃくえんです。", vi: "Một quả 100 yên.", options: [["じゃ、みっつ ください。", "Vậy cho tôi ba quả.", "pay", true], ["みっつは ください。", "(sai trợ từ)", "price", false]]},
        hat: {npc: "はい、どうぞ。", vi: "Vâng, mời xem.", options: [["これを ください。", "Tôi lấy cái này.", "pay", true], ["これは どこですか。", "(đang cầm trên tay rồi)", "hat", false]]},
        pay: {npc: "ありがとうございます。", vi: "Cảm ơn quý khách.", options: [["どうも。", "Cảm ơn.", "end", true]]},
        end: {npc: "また どうぞ。", vi: "Mời quý khách lần sau.", options: []}}},
    {id: "cafe", name: "レストラン", vi: "Quán ăn", bg: "#fff3e0", objects: [["w-koohii", 22, 44], ["w-ocha", 38, 44], ["w-mizu", 54, 44], ["w-sushi", 70, 44], ["w-keeki", 30, 72], ["w-sakana", 52, 72], ["w-niku", 74, 72]], npc: ["てんいん", "w-inu"],
      talk: {start: {npc: "ごちゅうもんは。", vi: "Quý khách gọi gì?", options: [["すしを ください。", "Cho tôi sushi.", "drink", true], ["おすすめは なんですか。", "Quán gợi ý món nào?", "tip", true], ["ごちそうさまでした。", "(nói sau khi ăn xong)", "start", false]]},
        tip: {npc: "さかなが おいしいですよ。", vi: "Cá ngon lắm ạ.", options: [["じゃ、さかなを ください。", "Vậy cho tôi cá.", "drink", true], ["さかなは どこですか。", "(đang gọi món, không hỏi chỗ)", "tip", false]]},
        drink: {npc: "おのみものは。", vi: "Quý khách uống gì?", options: [["おちゃを おねがいします。", "Cho tôi trà.", "end", true], ["けっこうです。", "Thôi ạ, tôi không dùng.", "end", true], ["おちゃが のみました。", "(sai trợ từ và thì)", "drink", false]]},
        end: {npc: "しょうしょう おまちください。", vi: "Xin chờ một chút.", options: []}}},
    {id: "station", name: "えき", vi: "Nhà ga", bg: "#e9f6ee", objects: [["n5-densha", 28, 38], ["w-basu", 66, 38], ["n5-jitensha", 20, 72], ["w-kuruma", 44, 74], ["w-tokei", 56, 16], ["n5-shinbun", 70, 70], ["w-kasa", 86, 62]], npc: ["えきいん", "w-inu"],
      talk: {start: {npc: "はい、どうしましたか。", vi: "Vâng, có chuyện gì ạ?", options: [["とうきょうへ いきたいです。", "Tôi muốn đi Tokyo.", "line", true], ["かさを わすれました。", "Tôi bỏ quên ô.", "lost", true], ["とうきょうで いきたいです。", "(sai trợ từ chỉ đích đến)", "start", false]]},
        line: {npc: "にばんせんの でんしゃです。", vi: "Tàu ở đường số 2.", options: [["わかりました。ありがとうございます。", "Tôi hiểu rồi, cảm ơn.", "end", true], ["にばんせんは いくらですか。", "(đường tàu không có giá)", "line", false]]},
        lost: {npc: "どんな かさですか。", vi: "Ô thế nào ạ?", options: [["あかい かさです。", "Ô màu đỏ.", "end", true], ["かさは あかです ください。", "(sai cấu trúc)", "lost", false]]},
        end: {npc: "きをつけて。", vi: "Đi cẩn thận nhé.", options: []}}}
  ]
};
