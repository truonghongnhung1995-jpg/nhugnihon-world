/* Ngữ pháp bổ sung và phân biệt mẫu dễ nhầm (bản 1.17.0). Đối chiếu phạm vi theo các danh sách N5 tham khảo phổ biến (JLPT không công bố danh sách chính thức).
   Soạn riêng cho app, CHƯA được người bản ngữ rà soát. */
(() => {
  const {q, g} = JP.n5, D = JP.data;
  const chapter = {id: "c2-6", title: "Ngữ pháp bổ sung", lessons: ["L2-27", "L2-28", "L2-29"]};
  D.stages.find(s => s.id === "s2").chapters.push(chapter);
  const lesson = (id, title, goals, prereq, intro, tip, words, talk, exercises) => {
    D.lessons.push({id, stage: "s2", chapter: "c2-6", kind: "n5", minutes: 25, title, goals, prereq: [prereq], pass: 0.8,
      blocks: [{t: "p", text: intro}, {t: "listen", title: "Hội thoại mẫu", lines: talk.map(([who, jp, vi]) => ({who, jp, vi}))}, {t: "tip", text: tip}], exercises});
    D.vocabN5.push("#" + id + " " + words.map(w => "@" + w).join(" "));
  };

  lesson("L2-27", "Xin phép, cấm đoán, bắt buộc", ["Xin phép và trả lời", "Nói điều không được làm và điều phải làm"], "L2-22",
    "Bài này dùng thể て và thể ない đã học để **xin phép**, **cấm** và nói **việc bắt buộc**.", "Nhầm hay gặp: てもいい là được phép, てはいけない là cấm. Chỉ khác も và は.",
    ["n5x-326", "n5x-322", "n5x-231"],
    [["A", "ここで {写真:しゃしん}を {撮:と}っても いいですか。", "Chụp ảnh ở đây được không?"], ["B", "いいえ、{撮:と}っては いけません。", "Không, không được chụp."]],
    [q("Muốn xin phép mở cửa sổ, nói thế nào?", "", "まどを あけても いいですか", "まどを あけては いけません", "まどを あけなくても いいです", "〜てもいいですか dùng để xin phép."),
      q("“Không cần cởi giày” là câu nào?", "", "くつを ぬがなくても いいです", "くつを ぬいでは いけません", "くつを ぬがなければ なりません", "〜なくてもいい nghĩa là không cần.")]);
  g("temoii", "L2-27", "〜てもいいです", "Được phép làm", ["V thể て + もいいです"], "Cho phép hoặc xin phép (thêm か).",
    ["ここに すわっても いいですか。|koko ni suwatte mo ii desu ka.|Tôi ngồi đây được không?", "かえっても いいです。|kaette mo ii desu.|Bạn về cũng được."],
    [q("Chọn từ điền: たべて（　）いいですか。", "", "も", "は", "を", "てもいい là mẫu xin phép.")], "Lỗi hay mắc: dùng thể ます thay vì thể て. Đúng: 食べてもいい, không phải 食べますもいい.");
  g("tewaikenai", "L2-27", "〜てはいけません", "Không được làm", ["V thể て + はいけません"], "Cấm đoán, thường dùng cho quy định. は đọc là wa.",
    ["ここで たばこを すっては いけません。|koko de tabako o sutte wa ikemasen.|Không được hút thuốc ở đây.", "はいっては いけません。|haitte wa ikemasen.|Không được vào."],
    [q("Câu nào là cấm đoán?", "", "あそんでは いけません", "あそんでも いいです", "あそばなくても いいです", "てはいけません là cấm.")], "Với người trên, nhẹ hơn nên nói 〜ないでください.");
  g("nakutemoii", "L2-27", "〜なくてもいいです", "Không cần làm", ["V thể ない bỏ い + くてもいいです"], "Nói việc không bắt buộc.",
    ["あした こなくても いいです。|ashita konakute mo ii desu.|Mai không cần đến.", "くつを ぬがなくても いいです。|kutsu o nuganakute mo ii desu.|Không cần cởi giày."],
    [q("いかない → “không cần đi” là gì?", "", "いかなくても いいです", "いかないても いいです", "いきなくても いいです", "Bỏ い của ない rồi thêm くてもいい.")], "Đừng nhầm với 〜てはいけない (cấm).");
  g("nakereba", "L2-27", "〜なければなりません", "Phải làm", ["V thể ない bỏ い + ければなりません"], "Việc bắt buộc. Nói thân mật: 〜なきゃ.",
    ["くすりを のまなければ なりません。|kusuri o nomanakereba narimasen.|Tôi phải uống thuốc.", "しゅくだいを しなければ なりません。|shukudai o shinakereba narimasen.|Tôi phải làm bài tập."],
    [q("“Phải về” là câu nào?", "", "かえらなければ なりません", "かえっては いけません", "かえらなくても いいです", "なければなりません là phải làm.")], "Câu có hai phủ định nhưng nghĩa là khẳng định: phải làm.");
  g("hougaii", "L2-27", "〜ほうがいいです", "Nên làm (lời khuyên)", ["V thể た + ほうがいいです／V thể ない + ほうがいいです"], "Khuyên nên hoặc không nên.",
    ["はやく ねた ほうが いいです。|hayaku neta hou ga ii desu.|Bạn nên ngủ sớm.", "さけを のまない ほうが いいです。|sake o nomanai hou ga ii desu.|Không nên uống rượu."],
    [q("Chọn dạng đúng: くすりを（　）ほうが いいです。", "", "のんだ", "のんで", "のみ", "Lời khuyên nên làm dùng thể た.")], "Khẳng định dùng thể た, phủ định dùng thể ない.");

  lesson("L2-28", "Thay đổi, thời điểm, khả năng", ["Nói sự thay đổi", "Nói khi nào, vừa làm gì", "Nói điều có thể làm"], "L2-27",
    "Cách nói **trở nên**, **quyết định chọn**, **khi** và **có thể**.", "Tính từ い bỏ い thêm くなる; tính từ な và danh từ thêm になる.",
    ["n5x-171", "n5x-183", "n5x-192"],
    [["A", "{日本語:にほんご}が {上手:じょうず}に なりましたね。", "Tiếng Nhật của bạn giỏi lên rồi."], ["B", "ありがとうございます。{寝:ね}る とき、{聞:き}いています。", "Cảm ơn. Trước khi ngủ tôi hay nghe."]],
    [q("“Trời trở nên lạnh” là câu nào?", "", "さむく なります", "さむいに なります", "さむに なります", "Tính từ い: bỏ い thêm くなります."),
      q("“Tôi có thể bơi” là câu nào?", "", "およぐ ことが できます", "およぎ ことが できます", "およいで ことが できます", "Động từ thể từ điển + ことができます.")]);
  g("naru", "L2-28", "〜くなります・〜になります", "Trở nên", ["A-い bỏ い + くなります／A-な・N + になります"], "Nói sự thay đổi trạng thái.",
    ["あたたかく なりました。|atatakaku narimashita.|Trời ấm lên rồi.", "せんせいに なります。|sensei ni narimasu.|Tôi sẽ thành giáo viên."],
    [q("げんき → “khỏe lại” là gì?", "", "げんきに なります", "げんきく なります", "げんきで なります", "Tính từ な dùng に.")], "Lỗi hay mắc: いい → よくなります (không phải いくなります).");
  g("nishimasu", "L2-28", "N にします", "Chọn, quyết định lấy", ["N + にします"], "Dùng khi gọi món hoặc chọn.",
    ["コーヒーに します。|koohii ni shimasu.|Tôi chọn cà phê.", "どれに しますか。|dore ni shimasu ka.|Bạn chọn cái nào?"],
    [q("Gọi trà ở quán: お茶（　）します。", "", "に", "を", "で", "Nにします nghĩa là chọn N.")], "Khác をします (làm N).");
  g("toki", "L2-28", "〜とき", "Khi, lúc", ["V thể thường／A／N の + とき"], "Nói thời điểm một việc xảy ra.",
    ["ひまな とき、えいがを みます。|hima na toki, eiga o mimasu.|Khi rảnh tôi xem phim.", "こどもの とき、ハノイに いました。|kodomo no toki, hanoi ni imashita.|Hồi nhỏ tôi ở Hà Nội."],
    [q("Chọn từ: こども（　）とき", "", "の", "な", "に", "Danh từ nối với とき bằng の.")], "Danh từ + の, tính từ な + な.");
  g("nagara", "L2-28", "〜ながら", "Vừa... vừa...", ["V thể ます bỏ ます + ながら"], "Một người làm hai việc cùng lúc; việc chính đứng sau.",
    ["おんがくを ききながら べんきょうします。|ongaku o kikinagara benkyou shimasu.|Tôi vừa nghe nhạc vừa học.", "あるきながら はなします。|arukinagara hanashimasu.|Vừa đi vừa nói chuyện."],
    [q("のみます → “vừa uống” là gì?", "", "のみながら", "のんでながら", "のむながら", "Bỏ ます rồi thêm ながら.")], "Chỉ dùng khi cùng một người làm cả hai việc.");
  g("dekiru", "L2-28", "〜ことができます", "Có thể làm", ["V thể từ điển + ことができます"], "Nói khả năng hoặc được phép.",
    ["にほんごを はなす ことが できます。|nihongo o hanasu koto ga dekimasu.|Tôi nói được tiếng Nhật.", "ここで しゃしんを とる ことが できます。|koko de shashin o toru koto ga dekimasu.|Ở đây chụp ảnh được."],
    [q("Chọn dạng đúng: （　）ことが できます (đọc)", "", "よむ", "よみ", "よんで", "Dùng thể từ điển trước こと.")], "Với danh từ chỉ môn, kỹ năng: テニスができます.");

  lesson("L2-29", "Liệt kê, giới hạn, trợ từ cuối câu", ["Liệt kê không hết", "Nói chỉ, không có gì", "Dùng ね, よ, が"], "L2-28",
    "Những từ nhỏ làm câu tự nhiên hơn: **や**, **だけ**, **何も**, **ね**, **よ**, **が**.", "と liệt kê đủ; や liệt kê vài thứ tiêu biểu.",
    ["n5x-220", "n5x-095", "n5x-279"],
    [["A", "かばんに {何:なに}が ありますか。", "Trong cặp có gì?"], ["B", "{本:ほん}や ペンが ありますよ。お{金:かね}は {何:なに}も ありません。", "Có sách, bút các thứ đấy. Tiền thì chẳng có gì."]],
    [q("“Chỉ có một cái” là câu nào?", "", "ひとつだけ あります", "ひとつも あります", "ひとつや あります", "だけ nghĩa là chỉ."),
      q("“Không đi đâu cả” là câu nào?", "", "どこへも いきません", "どこへ いきません", "どこかへ いきません", "Từ hỏi + も + phủ định: không ... nào cả.")]);
  g("yanado", "L2-29", "N や N など", "Liệt kê tiêu biểu", ["N1 や N2 (など)"], "Ngụ ý còn những thứ khác.",
    ["つくえの うえに ほんや ペンが あります。|tsukue no ue ni hon ya pen ga arimasu.|Trên bàn có sách, bút các thứ.", "パンや たまごなどを かいます。|pan ya tamago nado o kaimasu.|Tôi mua bánh mì, trứng v.v."],
    [q("Liệt kê vài thứ tiêu biểu dùng từ nào?", "", "や", "と", "を", "や hàm ý còn thứ khác.")], "と là liệt kê đầy đủ.");
  g("dake", "L2-29", "〜だけ", "Chỉ", ["N／số lượng + だけ"], "Giới hạn. Động từ vẫn ở dạng khẳng định.",
    ["みずだけ のみます。|mizu dake nomimasu.|Tôi chỉ uống nước.", "ひとつだけ ください。|hitotsu dake kudasai.|Chỉ cho tôi một cái."],
    [q("Chọn từ: すこし（　）わかります。(chỉ một chút)", "", "だけ", "も", "や", "だけ là chỉ.")], "しか cũng là chỉ nhưng đi với phủ định (ngoài phạm vi bài này).");
  g("nanimo", "L2-29", "何も・どこへも＋phủ định", "Không ... gì, đâu cả", ["Từ hỏi + (trợ từ) + も + phủ định"], "Phủ định toàn bộ.",
    ["なにも たべませんでした。|nani mo tabemasen deshita.|Tôi không ăn gì cả.", "だれも いません。|dare mo imasen.|Không có ai cả."],
    [q("Chọn câu đúng: “Không mua gì cả”", "", "なにも かいません", "なにを かいません", "なにも かいます", "Từ hỏi + も đi với phủ định.")], "を và が bị thay bằng も; へ, に giữ lại: どこへも.");
  g("neyo", "L2-29", "ね・よ", "Trợ từ cuối câu", ["Câu + ね／よ"], "ね tìm sự đồng tình; よ báo điều người nghe có thể chưa biết.",
    ["いい てんきですね。|ii tenki desu ne.|Trời đẹp nhỉ.", "この みせは おいしいですよ。|kono mise wa oishii desu yo.|Quán này ngon đấy."],
    [q("Báo cho bạn điều họ chưa biết dùng gì?", "", "よ", "ね", "か", "よ nhấn thông tin mới.")], "Dùng よ quá nhiều với người trên nghe áp đặt.");
  g("ga", "L2-29", "〜が、〜", "Nhưng", ["Câu 1 + が、câu 2"], "Nối hai ý trái nhau, lịch sự hơn でも đầu câu.",
    ["たかいですが、いいです。|takai desu ga, ii desu.|Đắt nhưng tốt.", "いきたいですが、じかんが ありません。|ikitai desu ga, jikan ga arimasen.|Muốn đi nhưng không có thời gian."],
    [q("Chọn từ nối: むずかしいです（　）、おもしろいです。", "", "が", "から", "や", "が nối hai ý trái nhau.")], "から là vì; が là nhưng.");

  /* Phân biệt các mẫu người Việt hay nhầm */
  D.grammarTips = [
    ["は và が", "は đưa ra chủ đề đang nói; が chỉ rõ đúng người, vật đó hoặc đi với 好き, あります, います.", "わたしは がくせいです。／ ねこが います。"],
    ["に và で", "に chỉ nơi tồn tại hoặc đích đến; で chỉ nơi diễn ra hành động.", "へやに います。／ へやで べんきょうします。"],
    ["へ và に (hướng đi)", "Với 行く, 来る, 帰る đều dùng được; へ nhấn hướng, に nhấn nơi đến.", "がっこうへ いきます。／ がっこうに いきます。"],
    ["あります và います", "あります cho đồ vật, cây cối; います cho người, động vật.", "ほんが あります。／ いぬが います。"],
    ["これ và この", "これ đứng một mình; この phải có danh từ theo sau.", "これは ほんです。／ この ほんは わたしのです。"],
    ["〜ます và 〜ています", "ます nói thói quen hoặc việc sắp làm; ています nói việc đang diễn ra hoặc trạng thái.", "ほんを よみます。／ いま ほんを よんでいます。"],
    ["と và や", "と liệt kê đầy đủ; や liệt kê vài thứ tiêu biểu.", "パンと たまご／ パンや たまご"],
    ["から và まで", "から là từ, まで là đến.", "くじから ごじまで"],
    ["〜前に và 〜てから", "前に dùng thể từ điển (trước khi); てから dùng thể て (sau khi xong).", "ねる まえに／ ねてから"],
    ["も và は", "も là cũng; thay cho は, が, を.", "わたしも いきます。"],
    ["Lỗi hay mắc của người Việt", "Quên trợ từ vì tiếng Việt không có; đặt động từ giữa câu (tiếng Nhật đặt cuối); dùng です sau tính từ い ở thì quá khứ sai (đúng: たかかったです, không phải たかいでした).", "あつかったです。"]
  ];
})();
