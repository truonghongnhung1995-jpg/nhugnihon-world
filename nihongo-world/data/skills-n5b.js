/* Bài đọc và tình huống bổ sung (bản 1.17.0). Soạn riêng cho app, CHƯA được người bản ngữ rà soát. */
(() => {
  const R = (id, lesson, topic, title, text, vi, qs) => JP.data.reading.push({id, lesson, topic, title, text, vi, qs});
  R("R21", "L2-01", "Giới thiệu bản thân", "Sinh viên Yamada",
    "{山田:やまだ}です。{大学生:だいがくせい}です。\n{二十歳:はたち}です。\n{専門:せんもん}は {日本語:にほんご}では ありません。{英語:えいご}です。",
    "Tôi là Yamada, sinh viên đại học, hai mươi tuổi. Chuyên ngành của tôi không phải tiếng Nhật mà là tiếng Anh.",
    [["Yamada bao nhiêu tuổi?", "20 tuổi", "12 tuổi", "25 tuổi", "二十歳です"], ["Chuyên ngành là gì?", "Tiếng Anh", "Tiếng Nhật", "Tiếng Việt", "英語です"]]);
  R("R22", "L2-02", "Đồ vật", "Trên bàn học",
    "これは {私:わたし}の {机:つくえ}です。\n{机:つくえ}の {上:うえ}に {本:ほん}と ペンが あります。\nこの {本:ほん}は {友:とも}だちのです。",
    "Đây là bàn của tôi. Trên bàn có sách và bút. Quyển sách này của bạn tôi.",
    [["Trên bàn có gì?", "Sách và bút", "Cặp và ô", "Bánh và trà", "本と ペンが あります"], ["Quyển sách là của ai?", "Bạn của người viết", "Người viết", "Thầy giáo", "この 本は 友だちのです"]]);
  R("R23", "L2-03", "Mua sắm", "Cửa hàng bách hóa",
    "デパートの {一階:いっかい}は くつの {売:う}り{場:ば}です。\n{二階:にかい}は {服:ふく}の {売:う}り{場:ば}です。\n{食堂:しょくどう}は {五階:ごかい}に あります。",
    "Tầng một của cửa hàng bách hóa bán giày. Tầng hai bán quần áo. Nhà ăn ở tầng năm.",
    [["Muốn mua giày thì lên tầng mấy?", "Tầng 1", "Tầng 2", "Tầng 5", "一階は くつの 売り場です"], ["Nhà ăn ở đâu?", "Tầng 5", "Tầng 2", "Tầng 1", "食堂は 五階に あります"]]);
  R("R24", "L2-07", "Sinh hoạt", "Buổi tối của anh Satou",
    "{佐藤:さとう}さんは {七時:しちじ}に うちへ {帰:かえ}ります。\n{晩:ばん}ご{飯:はん}の {後:あと}で テレビを {見:み}ます。\n{十一時:じゅういちじ}に {寝:ね}ます。",
    "Anh Satou về nhà lúc 7 giờ. Ăn tối xong thì xem tivi. 11 giờ đi ngủ.",
    [["Anh Satou về nhà lúc mấy giờ?", "7 giờ", "11 giờ", "1 giờ", "七時に うちへ 帰ります"], ["Sau bữa tối làm gì?", "Xem tivi", "Đọc sách", "Học bài", "晩ご飯の 後で テレビを 見ます"]]);
  R("R25", "L2-08", "Đi lại", "Đi chơi Osaka",
    "{来週:らいしゅう}、{一人:ひとり}で {大阪:おおさか}へ {行:い}きます。\n{新幹線:しんかんせん}で {行:い}きます。\n{三時間:さんじかん}ぐらい かかります。",
    "Tuần sau tôi một mình đi Osaka. Đi bằng tàu Shinkansen. Mất khoảng ba tiếng.",
    [["Đi với ai?", "Một mình", "Gia đình", "Bạn bè", "一人で 大阪へ 行きます"], ["Đi mất bao lâu?", "Khoảng 3 tiếng", "Khoảng 30 phút", "Khoảng 3 ngày", "三時間ぐらい かかります"]]);
  R("R26", "L2-09", "Ăn uống", "Quán cà phê gần ga",
    "{駅:えき}の {前:まえ}に {喫茶店:きっさてん}が あります。\nこの {店:みせ}の コーヒーは おいしいです。\n{私:わたし}は よく ここで {本:ほん}を {読:よ}みます。",
    "Trước ga có một quán cà phê. Cà phê ở quán này ngon. Tôi hay đọc sách ở đây.",
    [["Quán ở đâu?", "Trước ga", "Sau trường", "Cạnh bưu điện", "駅の 前に 喫茶店が あります"], ["Người viết hay làm gì ở quán?", "Đọc sách", "Làm thêm", "Gọi điện", "ここで 本を 読みます"]]);
  R("R27", "L2-10", "Tin nhắn", "Rủ đi bơi",
    "リンさん、{日曜日:にちようび}に プールへ {行:い}きませんか。\n{朝:あさ} {九時:くじ}に {学校:がっこう}の {前:まえ}で {待:ま}っています。",
    "Linh ơi, Chủ nhật đi bể bơi không? 9 giờ sáng mình đợi trước cổng trường.",
    [["Rủ đi đâu?", "Bể bơi", "Rạp phim", "Công viên", "プールへ 行きませんか"], ["Hẹn ở đâu?", "Trước trường", "Trước ga", "Ở bể bơi", "学校の 前で 待っています"]]);
  R("R28", "L2-12", "Nơi ở", "Phòng mới",
    "{新:あたら}しい へやは {広:ひろ}くて、{明:あか}るいです。\nでも、{駅:えき}から {少:すこ}し {遠:とお}いです。\n{静:しず}かですから、{好:す}きです。",
    "Phòng mới rộng và sáng. Nhưng hơi xa ga. Vì yên tĩnh nên tôi thích.",
    [["Phòng thế nào?", "Rộng và sáng", "Hẹp và tối", "Cũ và ồn", "広くて、明るいです"], ["Vì sao người viết thích?", "Vì yên tĩnh", "Vì gần ga", "Vì rẻ", "静かですから、好きです"]]);
  R("R29", "L2-13", "Thời tiết", "Mùa hè và mùa đông",
    "ハノイの {夏:なつ}は とても {暑:あつ}いです。\n{冬:ふゆ}は {少:すこ}し {寒:さむ}いです。\n{私:わたし}は {秋:あき}が {一番:いちばん} {好:す}きです。",
    "Mùa hè Hà Nội rất nóng. Mùa đông hơi lạnh. Tôi thích mùa thu nhất.",
    [["Mùa hè thế nào?", "Rất nóng", "Hơi lạnh", "Mát mẻ", "夏は とても 暑いです"], ["Người viết thích nhất mùa nào?", "Mùa thu", "Mùa hè", "Mùa đông", "秋が 一番 好きです"]]);
  R("R30", "L2-14", "Sở thích", "Món ăn yêu thích",
    "{弟:おとうと}は {肉:にく}が {大好:だいす}きです。\nでも、{魚:さかな}は あまり {好:す}きでは ありません。\n{私:わたし}は {野菜:やさい}が {好:す}きです。",
    "Em trai tôi rất thích thịt, nhưng không thích cá lắm. Tôi thì thích rau.",
    [["Em trai rất thích gì?", "Thịt", "Cá", "Rau", "弟は 肉が 大好きです"], ["Người viết thích gì?", "Rau", "Cá", "Thịt", "私は 野菜が 好きです"]]);
  R("R31", "L2-15", "Nơi chốn", "Công viên gần nhà",
    "うちの {近:ちか}くに {公園:こうえん}が あります。\n{公園:こうえん}に {大:おお}きい {木:き}が あります。\n{木:き}の {下:した}に ベンチが あります。",
    "Gần nhà tôi có công viên. Trong công viên có cây to. Dưới gốc cây có ghế dài.",
    [["Gần nhà có gì?", "Công viên", "Ngân hàng", "Bệnh viện", "公園が あります"], ["Ghế dài ở đâu?", "Dưới gốc cây", "Trước cửa", "Cạnh hồ", "木の 下に ベンチが あります"]]);
  R("R32", "L2-16", "Đếm", "Mua đồ cho bữa tiệc",
    "パーティーの {前:まえ}に、ジュースを {六本:ろっぽん} {買:か}いました。\nケーキも {二:ふた}つ {買:か}いました。\n{友:とも}だちは {五人:ごにん} {来:き}ます。",
    "Trước bữa tiệc tôi đã mua sáu chai nước ép và hai cái bánh. Năm người bạn sẽ đến.",
    [["Mua mấy chai nước ép?", "6 chai", "2 chai", "5 chai", "ジュースを 六本 買いました"], ["Mấy người bạn đến?", "5 người", "6 người", "2 người", "友だちは 五人 来ます"]]);
  R("R33", "L2-18", "Lời dặn", "Dặn dò trong lớp",
    "{教室:きょうしつ}では {日本語:にほんご}で {話:はな}して ください。\nしゅくだいは {金曜日:きんようび}に {出:だ}して ください。",
    "Trong lớp hãy nói bằng tiếng Nhật. Bài tập hãy nộp vào thứ Sáu.",
    [["Trong lớp phải nói bằng gì?", "Tiếng Nhật", "Tiếng Việt", "Tiếng Anh", "日本語で 話して ください"], ["Nộp bài tập khi nào?", "Thứ Sáu", "Thứ Hai", "Chủ nhật", "金曜日に 出して ください"]]);
  R("R34", "L2-19", "Gia đình", "Bây giờ cả nhà đang làm gì",
    "{父:ちち}は {新聞:しんぶん}を {読:よ}んでいます。\n{母:はは}は {料理:りょうり}を しています。\n{妹:いもうと}は もう {寝:ね}ています。",
    "Bố đang đọc báo. Mẹ đang nấu ăn. Em gái đã ngủ rồi.",
    [["Bố đang làm gì?", "Đọc báo", "Nấu ăn", "Ngủ", "父は 新聞を 読んでいます"], ["Ai đã ngủ?", "Em gái", "Mẹ", "Bố", "妹は もう 寝ています"]]);
  R("R35", "L2-20", "Quy định", "Nội quy bảo tàng",
    "{中:なか}で {写真:しゃしん}を {撮:と}らないで ください。\n{大:おお}きい かばんは {入:い}り{口:ぐち}に {置:お}いて ください。",
    "Xin đừng chụp ảnh bên trong. Cặp to hãy để ở lối vào.",
    [["Bên trong không được làm gì?", "Chụp ảnh", "Đi bộ", "Xem tranh", "写真を 撮らないで ください"], ["Cặp to để ở đâu?", "Ở lối vào", "Mang theo", "Dưới ghế", "入り口に 置いて ください"]]);
  R("R36", "L2-21", "Mong muốn", "Quà sinh nhật",
    "もうすぐ {誕生日:たんじょうび}です。\n{私:わたし}は {新:あたら}しい かばんが ほしいです。\n{時計:とけい}は もう ありますから、いりません。",
    "Sắp đến sinh nhật tôi. Tôi muốn có cặp mới. Đồng hồ thì có rồi nên không cần.",
    [["Người viết muốn gì?", "Cặp mới", "Đồng hồ", "Giày", "新しい かばんが ほしいです"], ["Vì sao không cần đồng hồ?", "Vì đã có", "Vì đắt", "Vì không thích", "もう ありますから"]]);
  R("R37", "L2-22", "Thói quen", "Trước khi ngủ",
    "{寝:ね}る {前:まえ}に、{歯:は}を みがきます。\nそれから、{日記:にっき}を {書:か}いてから、{寝:ね}ます。",
    "Trước khi ngủ tôi đánh răng. Sau đó viết nhật ký rồi mới ngủ.",
    [["Việc đầu tiên trước khi ngủ?", "Đánh răng", "Viết nhật ký", "Đọc sách", "寝る 前に、歯を みがきます"], ["Ngủ sau khi làm gì?", "Viết nhật ký", "Xem phim", "Tắm", "日記を 書いてから、寝ます"]]);
  R("R38", "L2-22", "Cuối tuần", "Chủ nhật vừa rồi",
    "{日曜日:にちようび}は そうじしたり、せんたくしたり しました。\n{午後:ごご}は {映画:えいが}を {見:み}ました。\n{少:すこ}し {疲:つか}れました。",
    "Chủ nhật tôi nào dọn dẹp, nào giặt giũ. Buổi chiều xem phim. Hơi mệt.",
    [["Buổi chiều làm gì?", "Xem phim", "Dọn dẹp", "Đi chợ", "午後は 映画を 見ました"], ["Người viết cảm thấy thế nào?", "Hơi mệt", "Rất vui", "Buồn", "少し 疲れました"]]);
})();

(() => {
  const T = (id, lesson, title, ctx, polite, lines, qs) => JP.data.talks.push({id, lesson, title, ctx, polite, lines, qs});
  T("C14", "L2-12", "Ở bệnh viện", "Nói với bác sĩ về chỗ đau.", "お{大事:だいじ}に là câu chúc người ốm chóng khỏe, chỉ nói với người đang ốm.",
    [["医者", "どうしましたか。", "Anh chị bị làm sao?"], ["客", "{頭:あたま}が {痛:いた}いです。", "Tôi đau đầu."], ["医者", "この {薬:くすり}を {飲:の}んで ください。", "Hãy uống thuốc này."], ["医者", "お{大事:だいじ}に。", "Chúc chóng khỏe."]],
    [["Người bệnh đau ở đâu?", "Đầu", "Chân", "Bụng", "頭が 痛いです"]]);
  T("C15", "L2-18", "Ở bưu điện", "Gửi bưu phẩm về nước.", "お{願:ねが}いします dùng khi nhờ làm việc gì.",
    [["客", "これを ベトナムへ {送:おく}りたいです。", "Tôi muốn gửi cái này về Việt Nam."], ["局員", "{船:ふね}ですか、{飛行機:ひこうき}ですか。", "Đường biển hay máy bay?"], ["客", "{飛行機:ひこうき}で お{願:ねが}いします。", "Gửi máy bay giúp tôi."]],
    [["Gửi đi đâu?", "Việt Nam", "Nhật Bản", "Hàn Quốc", "ベトナムへ 送りたいです"]]);
  T("C16", "L2-15", "Tìm đồ bị mất", "Hỏi nhân viên nhà ga.", "{忘:わす}れ{物:もの} là đồ bỏ quên.",
    [["客", "すみません、{電車:でんしゃ}に かさを {忘:わす}れました。", "Xin lỗi, tôi để quên ô trên tàu."], ["駅員", "どんな かさですか。", "Ô như thế nào?"], ["客", "{赤:あか}い かさです。", "Ô màu đỏ."], ["駅員", "これですか。", "Có phải cái này không?"]],
    [["Người khách quên gì?", "Cái ô", "Cái cặp", "Cái ví", "かさを 忘れました"], ["Đồ đó màu gì?", "Đỏ", "Xanh", "Đen", "赤い かさです"]]);
  T("C17", "L2-20", "Gọi điện xin nghỉ", "Gọi đến công ty khi bị ốm.", "もしもし chỉ dùng khi nghe điện thoại.",
    [["A", "もしもし、ランです。", "A lô, tôi là Lan."], ["B", "はい、どうしましたか。", "Vâng, có chuyện gì thế?"], ["A", "{熱:ねつ}が ありますから、{今日:きょう}は {休:やす}みます。", "Tôi bị sốt nên hôm nay xin nghỉ."], ["B", "わかりました。{無理:むり}しないで ください。", "Tôi hiểu rồi. Đừng cố quá nhé."]],
    [["Lan nghỉ vì sao?", "Bị sốt", "Bận học", "Trễ xe", "熱が ありますから"]]);
  T("C18", "L2-18", "Mượn sách thư viện", "Hỏi thủ thư cách mượn.", "{何日:なんにち}まで hỏi hạn đến ngày nào.",
    [["A", "この {本:ほん}を {借:か}りても いいですか。", "Tôi mượn sách này được không?"], ["B", "はい。{二週間:にしゅうかん}です。", "Được. Thời hạn hai tuần."], ["A", "ありがとうございます。", "Cảm ơn."]],
    [["Được mượn bao lâu?", "2 tuần", "2 ngày", "2 tháng", "二週間です"]]);
  T("C19", "L2-14", "Nói về cuối tuần", "Hai đồng nghiệp nói chuyện sáng thứ Hai.", "どうでしたか hỏi cảm nhận về việc đã qua.",
    [["A", "{週末:しゅうまつ}は どうでしたか。", "Cuối tuần thế nào?"], ["B", "{山:やま}へ {行:い}きました。とても {楽:たの}しかったです。", "Tôi đi núi. Vui lắm."], ["A", "いいですね。", "Thích nhỉ."]],
    [["B đã đi đâu?", "Lên núi", "Ra biển", "Về quê", "山へ 行きました"]]);
  T("C20", "L2-13", "Chọn quán ăn", "Bàn xem ăn ở đâu.", "〜のほうがいい nói điều mình thấy hơn.",
    [["A", "ラーメンと すしと、どちらが いいですか。", "Mì và sushi, cái nào hơn?"], ["B", "すしの ほうが いいです。", "Sushi hơn."], ["A", "じゃあ、すし{屋:や}へ {行:い}きましょう。", "Vậy đi quán sushi."]],
    [["B muốn ăn gì?", "Sushi", "Mì ramen", "Cơm cà ri", "すしの ほうが いいです"]]);
  T("C21", "L2-09", "Thanh toán", "Trả tiền ở cửa hàng.", "お{釣:つ}り là tiền thừa trả lại.",
    [["店員", "{八百円:はっぴゃくえん}です。", "800 yên ạ."], ["客", "{千円:せんえん}で お{願:ねが}いします。", "Tôi trả tờ 1000 yên."], ["店員", "{二百円:にひゃくえん}の お{釣:つ}りです。", "Tiền thừa 200 yên."]],
    [["Giá là bao nhiêu?", "800 yên", "1000 yên", "200 yên", "八百円です"], ["Tiền thừa bao nhiêu?", "200 yên", "800 yên", "100 yên", "二百円の お釣りです"]]);
})();
