/* Hội thoại ngắn và câu phản xạ, soạn riêng cho trò chơi (mức nhập môn N5), viết bằng kana có khoảng trắng.
   kanjiSimilar: các nhóm chữ Kanji trong bộ N5 dễ nhìn nhầm. */
JP.data.dialogs = [
  {id: "station", lines: [["A", "すみません、えきは どこですか。", "Xin lỗi, nhà ga ở đâu ạ?"], ["B", "あそこです。", "Ở đằng kia."]], q: "Người A hỏi điều gì?", opts: ["Nhà ga ở đâu", "Bây giờ mấy giờ", "Cái này bao nhiêu tiền"]},
  {id: "price", lines: [["A", "これは いくらですか。", "Cái này bao nhiêu tiền?"], ["B", "ひゃくえんです。", "100 yên."]], q: "Giá là bao nhiêu?", opts: ["100 yên", "1000 yên", "10 yên"]},
  {id: "drink", lines: [["A", "なにを のみますか。", "Bạn uống gì?"], ["B", "おちゃを おねがいします。", "Cho tôi trà."]], q: "Người B muốn uống gì?", opts: ["Trà", "Cà phê", "Sữa"]},
  {id: "time", lines: [["A", "いま なんじですか。", "Bây giờ mấy giờ?"], ["B", "さんじです。", "3 giờ."]], q: "Bây giờ là mấy giờ?", opts: ["3 giờ", "4 giờ", "9 giờ"]},
  {id: "name", lines: [["A", "おなまえは なんですか。", "Bạn tên là gì?"], ["B", "たなかです。", "Tôi là Tanaka."]], q: "Người B tên là gì?", opts: ["Tanaka", "Yamada", "Satou"]},
  {id: "weather", lines: [["A", "きょうは あめですね。", "Hôm nay mưa nhỉ."], ["B", "ええ、さむいですね。", "Vâng, lạnh nhỉ."]], q: "Thời tiết hôm nay thế nào?", opts: ["Mưa và lạnh", "Nắng và nóng", "Tuyết và ấm"]},
  {id: "destination", lines: [["A", "どこへ いきますか。", "Bạn đi đâu?"], ["B", "がっこうへ いきます。", "Tôi đến trường."]], q: "Người B đi đâu?", opts: ["Trường học", "Bệnh viện", "Ngân hàng"]},
  {id: "pet", lines: [["A", "ねこが すきですか。", "Bạn thích mèo không?"], ["B", "いいえ、いぬが すきです。", "Không, tôi thích chó."]], q: "Người B thích con gì?", opts: ["Chó", "Mèo", "Cá"]},
  {id: "book", lines: [["A", "ほんは どこに ありますか。", "Quyển sách ở đâu?"], ["B", "つくえの うえに あります。", "Ở trên bàn."]], q: "Quyển sách ở đâu?", opts: ["Trên bàn", "Dưới ghế", "Trong cặp"]},
  {id: "transport", lines: [["A", "なんで いきますか。", "Bạn đi bằng gì?"], ["B", "バスで いきます。", "Đi bằng xe buýt."]], q: "Người B đi bằng gì?", opts: ["Xe buýt", "Tàu điện", "Đi bộ"]},
  {id: "umbrella", lines: [["A", "これは だれの かさですか。", "Cái ô này của ai?"], ["B", "わたしの かさです。", "Ô của tôi."]], q: "Cái ô là của ai?", opts: ["Của người B", "Của thầy giáo", "Của bạn người B"]},
  {id: "tomorrow", lines: [["A", "あした なにを しますか。", "Ngày mai bạn làm gì?"], ["B", "ともだちと えいがを みます。", "Tôi xem phim với bạn."]], q: "Ngày mai người B làm gì?", opts: ["Xem phim với bạn", "Đọc sách một mình", "Đi mua sắm với mẹ"]}
];
/* [câu nghe, nghĩa, câu đáp đúng, nghĩa câu đáp, sai 1, sai 2, mã cố định]. Không đổi mã đã phát hành: lịch sử học trỏ tới mã. */
JP.data.replies = [
  ["おはようございます。", "Chào buổi sáng.", "おはようございます。", "Chào buổi sáng.", "おやすみなさい。", "さようなら。", "ohayou"],
  ["ありがとうございます。", "Cảm ơn ạ.", "どういたしまして。", "Không có gì.", "いただきます。", "いってきます。", "arigatou"],
  ["はじめまして。", "Rất hân hạnh (lần đầu gặp).", "はじめまして。よろしく おねがいします。", "Hân hạnh, mong được giúp đỡ.", "ごちそうさまでした。", "いってらっしゃい。", "hajimemashite"],
  ["おげんきですか。", "Bạn khỏe không?", "はい、げんきです。", "Vâng, tôi khỏe.", "はい、えきです。", "いいえ、ほんです。", "ogenki"],
  ["おなまえは なんですか。", "Bạn tên là gì?", "わたしは ランです。", "Tôi là Lan.", "ひゃくえんです。", "さんじです。", "namae"],
  ["いま なんじですか。", "Bây giờ mấy giờ?", "ごじです。", "5 giờ.", "ごえんです。", "ごにんです。", "jikan"],
  ["これは なんですか。", "Đây là cái gì?", "ほんです。", "Là quyển sách.", "ほんを ください。", "ほんやへ いきます。", "nandesuka"],
  ["いってきます。", "Tôi đi đây.", "いってらっしゃい。", "Bạn đi nhé.", "ただいま。", "おかえりなさい。", "ittekimasu"],
  ["ただいま。", "Tôi về rồi.", "おかえりなさい。", "Bạn về rồi à.", "いってらっしゃい。", "おやすみなさい。", "tadaima"],
  ["どこから きましたか。", "Bạn từ đâu đến?", "ベトナムから きました。", "Tôi đến từ Việt Nam.", "ベトナムへ いきます。", "ベトナムは どこですか。", "dokokara"],
  ["おやすみなさい。", "Chúc ngủ ngon.", "おやすみなさい。", "Chúc ngủ ngon.", "おはようございます。", "こんにちは。", "oyasumi"],
  ["これは いくらですか。", "Cái này bao nhiêu tiền?", "にひゃくえんです。", "200 yên.", "にじです。", "ふたりです。", "ikura"],
  ["コーヒーを のみますか。", "Bạn uống cà phê không?", "はい、のみます。", "Vâng, tôi uống.", "はい、たべます。", "はい、よみます。", "coffee"],
  ["これは あなたの かばんですか。", "Đây là cặp của bạn à?", "はい、わたしのです。", "Vâng, của tôi.", "はい、がくせいです。", "いいえ、あめです。", "kaban"]
];
JP.data.kanjiSimilar = [
  [["人", "入", "八"], "人 hai nét chống nhau; 入 có nét phải vươn cao hơn; 八 hai nét tách rời."],
  [["日", "目", "白", "百"], "日 có một nét ngang giữa; 目 có hai; 白 thêm phẩy trên đầu; 百 thêm nét ngang phía trên 白."],
  [["木", "本", "休"], "本 thêm một nét ngang ở gốc cây 木; 休 là người 亻 tựa vào cây."],
  [["千", "十", "土"], "千 có phẩy trên đầu; 土 có thêm nét ngang dưới cùng."],
  [["右", "左"], "右 có 口 (miệng) ở dưới; 左 có 工."],
  [["間", "聞"], "Cùng có cổng 門: 間 có 日 bên trong, 聞 có 耳 (tai)."],
  [["上", "下"], "上 nét nằm trên vạch ngang; 下 nằm dưới."],
  [["車", "東"], "東 có thêm hai nét xòe ở phía dưới."],
  [["大", "天"], "天 có thêm một nét ngang phía trên 大."],
  [["話", "語", "読"], "Cùng bộ lời nói 言: 話 có 舌 (lưỡi), 語 có 吾, 読 có 売."],
  [["小", "少"], "少 có thêm một nét phẩy dài ở dưới."]
];
