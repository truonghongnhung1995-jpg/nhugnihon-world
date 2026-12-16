/* N5 chương 4 (thể て, ている, ない, たい, trước–sau) và chương 5 (đọc, nghe, thi thử). */
(() => {
const {q, g, lesson, test, vocab} = JP.n5;

vocab(`
#L2-18 @w-te @w-me
n5-tatsu|立つ|たつ|tatsu|đứng|Động từ nhóm 1|N5|{立:た}って ください。|tatte kudasai.|Xin mời đứng lên.|Thể て: たって.|
n5-suwaru|座る|すわる|suwaru|ngồi|Động từ nhóm 1|N5|ここに {座:すわ}って ください。|koko ni suwatte kudasai.|Xin mời ngồi đây.|Chỗ ngồi đi với に.|
n5-akeru|開ける|あける|akeru|mở|Động từ nhóm 2|N5|{窓:まど}を {開:あ}けて ください。|mado o akete kudasai.|Hãy mở cửa sổ.|Tự mở: あく.|
n5-shimeru|閉める|しめる|shimeru|đóng|Động từ nhóm 2|N5|ドアを {閉:し}めて ください。|doa o shimete kudasai.|Hãy đóng cửa.|Tự đóng: しまる.|
n5-matsu|待つ|まつ|matsu|đợi|Động từ nhóm 1|N5|ちょっと {待:ま}って ください。|chotto matte kudasai.|Xin đợi một chút.|Câu dùng rất nhiều.|
n5-miseru|見せる|みせる|miseru|cho xem|Động từ nhóm 2|N5|{写真:しゃしん}を {見:み}せて ください。|shashin o misete kudasai.|Cho tôi xem ảnh.|Khác みる (xem).|
n5-oshieru|教える|おしえる|oshieru|dạy, chỉ cho|Động từ nhóm 2|N5|{名前:なまえ}を {教:おし}えて ください。|namae o oshiete kudasai.|Cho tôi biết tên.|Cũng dùng khi chỉ đường.|
n5-tetsudau|手伝う|てつだう|tetsudau|giúp đỡ|Động từ nhóm 1|N5|{少:すこ}し {手伝:てつだ}って ください。|sukoshi tetsudatte kudasai.|Giúp tôi một chút.|Giúp làm việc gì đó.|
n5-ashi|足|あし|ashi|chân|Danh từ|N5|{足:あし}が いたいです。|ashi ga itai desu.|Tôi đau chân.|Cả bàn chân và cẳng chân.|
n5-mimi|耳|みみ|mimi|tai|Danh từ|N5|うさぎは {耳:みみ}が {長:なが}いです。|usagi wa mimi ga nagai desu.|Thỏ có tai dài.|Bộ phận cơ thể + が + tính từ.|
n5-kuchi|口|くち|kuchi|miệng|Danh từ|N5|{口:くち}を {開:あ}けて ください。|kuchi o akete kudasai.|Hãy há miệng.|いりぐち = lối vào.|
n5-yukkuri|ゆっくり|ゆっくり|yukkuri|chậm rãi, thong thả|Phó từ|N5|ゆっくり {話:はな}して ください。|yukkuri hanashite kudasai.|Xin nói chậm.|Rất hữu ích cho người học.|
n5-mouichido|もう一度|もういちど|mou ichido|thêm một lần nữa|Phó từ|N5|もう{一度:いちど} {言:い}って ください。|mou ichido itte kudasai.|Xin nói lại lần nữa.|Dùng khi nghe chưa rõ.|

#L2-19 @w-otousan @w-okaasan @w-oniisan @w-oneesan @w-kodomo
n5-chichi|父|ちち|chichi|bố (của mình)|Danh từ|N5|{父:ちち}は {会社:かいしゃ}で {働:はたら}いて います。|chichi wa kaisha de hataraite imasu.|Bố tôi làm ở công ty.|Bố người khác: おとうさん.|
n5-haha|母|はは|haha|mẹ (của mình)|Danh từ|N5|{母:はは}は {料理:りょうり}が {上手:じょうず}です。|haha wa ryouri ga jouzu desu.|Mẹ tôi nấu ăn giỏi.|Mẹ người khác: おかあさん.|
n5-ani|兄|あに|ani|anh trai (của mình)|Danh từ|N5|{兄:あに}は {大学生:だいがくせい}です。|ani wa daigakusei desu.|Anh tôi là sinh viên đại học.|Anh người khác: おにいさん.|
n5-ane|姉|あね|ane|chị gái (của mình)|Danh từ|N5|{姉:あね}は {結婚:けっこん}して います。|ane wa kekkon shite imasu.|Chị tôi đã kết hôn.|Chị người khác: おねえさん.|
n5-otouto|弟|おとうと|otouto|em trai|Danh từ|N5|{弟:おとうと}は ゲームを して います。|otouto wa geemu o shite imasu.|Em trai tôi đang chơi game.|Người khác: おとうとさん.|
n5-imouto|妹|いもうと|imouto|em gái|Danh từ|N5|{妹:いもうと}は {本:ほん}を {読:よ}んで います。|imouto wa hon o yonde imasu.|Em gái tôi đang đọc sách.|Người khác: いもうとさん.|
n5-kazoku|家族|かぞく|kazoku|gia đình|Danh từ|N5|{家族:かぞく}は {四人:よにん}です。|kazoku wa yonin desu.|Gia đình tôi có bốn người.|Gia đình người khác: ごかぞく.|
n5-otoko|男の人|おとこのひと|otoko no hito|người đàn ông|Danh từ|N5|あの {男:おとこ}の{人:ひと}は {誰:だれ}ですか。|ano otoko no hito wa dare desu ka.|Người đàn ông kia là ai?|Lịch sự hơn おとこ.|
n5-onna|女の人|おんなのひと|onna no hito|người phụ nữ|Danh từ|N5|{女:おんな}の{人:ひと}が {立:た}って います。|onna no hito ga tatte imasu.|Có người phụ nữ đang đứng.|Lịch sự hơn おんな.|
n5-sumu|住む|すむ|sumu|sống, cư trú|Động từ nhóm 1|N5|ハノイに {住:す}んで います。|hanoi ni sunde imasu.|Tôi sống ở Hà Nội.|Dùng dạng ています; nơi ở đi với に.|
n5-kekkonsuru|結婚する|けっこんする|kekkon suru|kết hôn|Động từ nhóm 3|N5|{来年:らいねん} {結婚:けっこん}します。|rainen kekkon shimasu.|Sang năm tôi cưới.|Người kết hôn cùng đi với と.|
n5-shiru|知る|しる|shiru|biết|Động từ nhóm 1|N5|その {人:ひと}を {知:し}って いますか。|sono hito o shitte imasu ka.|Bạn biết người đó không?|Phủ định: しりません.|
n5-mou|もう|もう|mou|đã ... rồi|Phó từ|N5|もう {食:た}べました。|mou tabemashita.|Tôi ăn rồi.|Đi với quá khứ.|
n5-mada|まだ|まだ|mada|vẫn chưa|Phó từ|N5|まだ {食:た}べて いません。|mada tabete imasen.|Tôi vẫn chưa ăn.|Đi với ていません.|

#L2-20 @w-shukudai @w-kaze
n5-wasureru|忘れる|わすれる|wasureru|quên|Động từ nhóm 2|N5|{宿題:しゅくだい}を {忘:わす}れないで ください。|shukudai o wasurenaide kudasai.|Đừng quên bài tập.|Thể ない: わすれない.|
n5-hairu|入る|はいる|hairu|vào|Động từ nhóm 1|N5|ここに {入:はい}らないで ください。|koko ni hairanaide kudasai.|Xin đừng vào đây.|Nhóm 1 dù tận cùng る.|
n5-deru|出る|でる|deru|ra, rời khỏi|Động từ nhóm 2|N5|{七時:しちじ}に うちを {出:で}ます。|shichiji ni uchi o demasu.|Tôi ra khỏi nhà lúc 7 giờ.|Nơi rời đi dùng を.|
n5-dasu|出す|だす|dasu|nộp, gửi, đưa ra|Động từ nhóm 1|N5|{手紙:てがみ}を {出:だ}します。|tegami o dashimasu.|Tôi gửi thư.|Khác でる.|
n5-suu|吸う|すう|suu|hút (thuốc), hít|Động từ nhóm 1|N5|たばこを {吸:す}わないで ください。|tabako o suwanaide kudasai.|Xin đừng hút thuốc.|Thể ない của う là わない.|
n5-tabako|たばこ|たばこ|tabako|thuốc lá|Danh từ|N5|たばこは {体:からだ}に {悪:わる}いです。|tabako wa karada ni warui desu.|Thuốc lá hại cơ thể.|Thường viết Hiragana.|
n5-shinpaisuru|心配する|しんぱいする|shinpai suru|lo lắng|Động từ nhóm 3|N5|{心配:しんぱい}しないで ください。|shinpai shinaide kudasai.|Xin đừng lo.|Câu an ủi thường dùng.|
n5-iriguchi|入口|いりぐち|iriguchi|lối vào|Danh từ|N5|{入口:いりぐち}は どこですか。|iriguchi wa doko desu ka.|Lối vào ở đâu?|Hay gặp trên biển chỉ dẫn.|
n5-deguchi|出口|でぐち|deguchi|lối ra|Danh từ|N5|{出口:でぐち}は あちらです。|deguchi wa achira desu.|Lối ra ở phía kia.|Hay gặp ở nhà ga.|
n5-abunai|危ない|あぶない|abunai|nguy hiểm|Tính từ đuôi い|N5|{危:あぶ}ないですから、{入:はい}らないで ください。|abunai desu kara, hairanaide kudasai.|Nguy hiểm, xin đừng vào.|Cũng dùng để kêu cảnh báo.|
n5-kusuri|薬|くすり|kusuri|thuốc|Danh từ|N5|{薬:くすり}を {飲:の}んで ください。|kusuri o nonde kudasai.|Hãy uống thuốc.|Thuốc dùng với のむ.|
n5-byouki|病気|びょうき|byouki|bệnh, ốm|Danh từ|N5|{病気:びょうき}ですから、{休:やす}みます。|byouki desu kara, yasumimasu.|Vì ốm nên tôi nghỉ.|Khác びょういん (bệnh viện).|

#L2-21 @w-ryokou @w-puuru @w-kitte
n5-hoshii|欲しい|ほしい|hoshii|muốn có|Tính từ đuôi い|N5|{新:あたら}しい {靴:くつ}が {欲:ほ}しいです。|atarashii kutsu ga hoshii desu.|Tôi muốn có giày mới.|Vật muốn có đi với が.|
n5-okane|お金|おかね|okane|tiền|Danh từ|N5|お{金:かね}が ありません。|okane ga arimasen.|Tôi không có tiền.|Thường kèm お.|
n5-oyogu|泳ぐ|およぐ|oyogu|bơi|Động từ nhóm 1|N5|{海:うみ}で {泳:およ}ぎたいです。|umi de oyogitai desu.|Tôi muốn bơi ở biển.|Thể て: およいで.|
n5-fuku|服|ふく|fuku|quần áo|Danh từ|N5|{服:ふく}を {買:か}いに {行:い}きます。|fuku o kai ni ikimasu.|Tôi đi mua quần áo.|ようふく = âu phục.|
n5-kutsu|靴|くつ|kutsu|giày|Danh từ|N5|{靴:くつ}を {脱:ぬ}いで ください。|kutsu o nuide kudasai.|Xin hãy cởi giày.|Đi giày dùng はく.|
n5-boushi|帽子|ぼうし|boushi|mũ, nón|Danh từ|N5|{帽子:ぼうし}を かぶります。|boushi o kaburimasu.|Tôi đội mũ.|Đội mũ dùng かぶる.|
n5-kaimono|買い物|かいもの|kaimono|việc mua sắm|Danh từ|N5|デパートへ {買:か}い{物:もの}に {行:い}きます。|depaato e kaimono ni ikimasu.|Tôi đi mua sắm ở trung tâm.|かいものする = mua sắm.|
n5-gaikoku|外国|がいこく|gaikoku|nước ngoài|Danh từ|N5|{外国:がいこく}へ {行:い}きたいです。|gaikoku e ikitai desu.|Tôi muốn ra nước ngoài.|がいこくじん = người nước ngoài.|
n5-kippu|切符|きっぷ|kippu|vé|Danh từ|N5|{駅:えき}で {切符:きっぷ}を {買:か}います。|eki de kippu o kaimasu.|Tôi mua vé ở ga.|Khác きって (tem).|

#L2-22 @w-bangohan @w-doa
n5-arau|洗う|あらう|arau|rửa, giặt|Động từ nhóm 1|N5|{食:た}べる{前:まえ}に {手:て}を {洗:あら}います。|taberu mae ni te o araimasu.|Tôi rửa tay trước khi ăn.|Thể て: あらって.|
n5-ha|歯|は|ha|răng|Danh từ|N5|{寝:ね}る{前:まえ}に {歯:は}を みがきます。|neru mae ni ha o migakimasu.|Tôi đánh răng trước khi ngủ.|Khác trợ từ は.|
n5-migaku|磨く|みがく|migaku|đánh, mài bóng|Động từ nhóm 1|N5|{毎朝:まいあさ} {歯:は}を {磨:みが}きます。|maiasa ha o migakimasu.|Mỗi sáng tôi đánh răng.|Thể て: みがいて.|
n5-ofuro|お風呂|おふろ|ofuro|bồn tắm, việc tắm|Danh từ|N5|お{風呂:ふろ}に {入:はい}ります。|ofuro ni hairimasu.|Tôi đi tắm bồn.|Dùng với はいる.|
n5-abiru|浴びる|あびる|abiru|tắm, dội|Động từ nhóm 2|N5|シャワーを {浴:あ}びます。|shawaa o abimasu.|Tôi tắm vòi sen.|Đi với シャワー.|
n5-shawaa|シャワー|シャワー|shawaa|vòi sen|Danh từ|N5|{朝:あさ} シャワーを {浴:あ}びます。|asa shawaa o abimasu.|Buổi sáng tôi tắm vòi sen.|Từ ngoại lai.|
n5-souji|掃除|そうじ|souji|dọn dẹp|Danh từ|N5|{部屋:へや}の {掃除:そうじ}を します。|heya no souji o shimasu.|Tôi dọn phòng.|そうじする = dọn dẹp.|
n5-sentaku|洗濯|せんたく|sentaku|giặt giũ|Danh từ|N5|{日曜日:にちようび}に {洗濯:せんたく}します。|nichiyoubi ni sentaku shimasu.|Chủ nhật tôi giặt đồ.|せんたくき = máy giặt.|
n5-atode|後で|あとで|ato de|lát nữa, sau|Phó từ|N5|{後:あと}で {電話:でんわ}します。|ato de denwa shimasu.|Lát nữa tôi gọi.|Danh từ + の + あとで.|
n5-sorekara|それから|それから|sorekara|sau đó, rồi|Liên từ|N5|{起:お}きます。それから {顔:かお}を {洗:あら}います。|okimasu. sorekara kao o araimasu.|Tôi dậy. Rồi rửa mặt.|Nối các việc theo thứ tự.|
n5-kiru|着る|きる|kiru|mặc (áo)|Động từ nhóm 2|N5|シャツを {着:き}ます。|shatsu o kimasu.|Tôi mặc áo sơ mi.|Quần, giày dùng はく.|
n5-tsukuru|作る|つくる|tsukuru|làm, nấu|Động từ nhóm 1|N5|{晩:ばん}ごはんを {作:つく}ります。|bangohan o tsukurimasu.|Tôi nấu bữa tối.|Thể て: つくって.|
`);

g("te-form", "L2-18", "Thể て", "dạng nối của động từ", ["Nhóm 1: う・つ・る → って; む・ぶ・ぬ → んで; く → いて; ぐ → いで; す → して", "Nhóm 2: bỏ る thêm て", "Nhóm 3: する → して; くる → きて"],
  "Thể て dùng để nối câu và tạo nhiều mẫu câu. Ngoại lệ: **行く → 行って**.",
  ["{起:お}きて、{顔:かお}を {洗:あら}います。|okite, kao o araimasu.|Tôi dậy rồi rửa mặt.", "{学校:がっこう}へ {行:い}って、{勉強:べんきょう}します。|gakkou e itte, benkyou shimasu.|Tôi đến trường rồi học."],
  [q("Thể て của", "{待:ま}つ", "{待:ま}って", "{待:ま}ちて", "{待:ま}いて", "つ → って."),
   q("Thể て của", "{飲:の}む", "{飲:の}んで", "{飲:の}って", "{飲:の}みて", "む → んで."),
   q("Thể て của", "{書:か}く", "{書:か}いて", "{書:か}って", "{書:か}きて", "く → いて."),
   q("Thể て của", "{行:い}く", "{行:い}って", "{行:い}いて", "{行:い}きて", "行く là ngoại lệ."),
   q("Thể て của", "{食:た}べる", "{食:た}べて", "{食:た}べって", "{食:た}んで", "Nhóm 2: bỏ る thêm て.")]);
g("te-kudasai", "L2-18", "〜てください", "xin hãy ...", ["V て ください"],
  "Dùng để nhờ hoặc chỉ dẫn lịch sự.",
  ["ここに {名前:なまえ}を {書:か}いて ください。|koko ni namae o kaite kudasai.|Xin viết tên vào đây."],
  [q("Nhờ “xin hãy đợi”", "", "{待:ま}って ください。", "{待:ま}ちて ください。", "{待:ま}ちます ください。", "Thể て + ください."),
   q("Nhờ “xin cho xem”", "", "{見:み}せて ください。", "{見:み}せる ください。", "{見:み}て ありません。", "みせる → みせて.")]);

g("teiru", "L2-19", "〜ています", "đang làm; trạng thái kéo dài", ["V て います"],
  "Diễn tả hành động đang diễn ra, thói quen, hoặc trạng thái (sống ở, đã kết hôn, biết).",
  ["{今:いま} {本:ほん}を {読:よ}んで います。|ima hon o yonde imasu.|Bây giờ tôi đang đọc sách.", "ハノイに {住:す}んで います。|hanoi ni sunde imasu.|Tôi sống ở Hà Nội."],
  [q("“Đang ăn” là", "", "{食:た}べて います", "{食:た}べます います", "{食:た}べる います", "Thể て + います."),
   q("“Tôi sống ở Tokyo”", "", "{東京:とうきょう}に {住:す}んで います。", "{東京:とうきょう}を {住:す}みます。", "{東京:とうきょう}に {住:す}みました ですか。", "すむ dùng ています và に.")]);
g("mou-mada", "L2-19", "もう〜ました・まだ〜ていません", "đã ... rồi / vẫn chưa ...", ["もう V ました", "まだ V て いません"],
  "**もう** + quá khứ: đã xong. **まだ** + ていません: chưa làm.",
  ["もう {宿題:しゅくだい}を しましたか。|mou shukudai o shimashita ka.|Bạn làm bài tập chưa?", "いいえ、まだ して いません。|iie, mada shite imasen.|Chưa, tôi vẫn chưa làm."],
  [q("Trả lời “chưa ăn”", "もう {食:た}べましたか。", "いいえ、まだ {食:た}べて いません。", "いいえ、もう {食:た}べました。", "はい、まだ {食:た}べません。", "まだ + ていません."),
   q("Chọn phó từ", "＿ {帰:かえ}りました。(đã về rồi)", "もう", "まだ", "あまり", "もう = rồi.")]);

g("nai-form", "L2-20", "Thể ない", "phủ định thể thường", ["Nhóm 1: âm う → hàng あ + ない (う → わない)", "Nhóm 2: bỏ る thêm ない", "Nhóm 3: する → しない; くる → こない"],
  "Là dạng phủ định thân mật và là gốc của nhiều mẫu câu. Ngoại lệ: **ある → ない**.",
  ["{今日:きょう}は {行:い}かない。|kyou wa ikanai.|Hôm nay không đi.", "{私:わたし}は {知:し}らない。|watashi wa shiranai.|Tôi không biết."],
  [q("Thể ない của", "{飲:の}む", "{飲:の}まない", "{飲:の}みない", "{飲:の}むない", "む → まない."),
   q("Thể ない của", "{吸:す}う", "{吸:す}わない", "{吸:す}あない", "{吸:す}うない", "う → わない."),
   q("Thể ない của (chọn cách đọc đúng)", "{来:く}る", "こない", "きない", "くらない", "くる → こない: {来:こ}ない viết cùng chữ nhưng đọc こ."),
   q("Thể ない của", "ある", "ない", "あらない", "ありない", "ある → ない (ngoại lệ).")]);
g("naide-kudasai", "L2-20", "〜ないでください", "xin đừng ...", ["V ない で ください"],
  "Yêu cầu người khác không làm việc gì.",
  ["{写真:しゃしん}を とらないで ください。|shashin o toranaide kudasai.|Xin đừng chụp ảnh."],
  [q("“Xin đừng quên”", "", "{忘:わす}れないで ください。", "{忘:わす}れて ください。", "{忘:わす}れないて ください。", "Thể ない + で ください."),
   q("“Xin đừng vào”", "", "{入:はい}らないで ください。", "{入:はい}りないで ください。", "{入:はい}ないで ください。", "はいる là nhóm 1: はいらない.")]);

g("tai", "L2-21", "〜たいです", "muốn làm ...", ["V (bỏ ます) たいです", "V たくないです"],
  "Nói mong muốn của mình. Chia như tính từ い. Trợ từ を có thể đổi thành が.",
  ["{日本:にほん}へ {行:い}きたいです。|nihon e ikitai desu.|Tôi muốn đi Nhật.", "{何:なに}も {食:た}べたくないです。|nani mo tabetakunai desu.|Tôi không muốn ăn gì."],
  [q("“Muốn uống”", "{飲:の}みます", "{飲:の}みたいです", "{飲:の}むたいです", "{飲:の}んたいです", "Bỏ ます thêm たい."),
   q("“Không muốn đi”", "", "{行:い}きたくないです", "{行:い}きたいじゃないです", "{行:い}かたいです", "たい chia như tính từ い.")]);
g("ni-iku", "L2-21", "V (bỏ ます) に 行きます", "đi để làm gì", ["(nơi) へ V(bỏ ます)／N に {行:い}きます"],
  "Chỉ mục đích của việc đi, đến, về.",
  ["{映画:えいが}を {見:み}に {行:い}きます。|eiga o mi ni ikimasu.|Tôi đi xem phim.", "{買:か}い{物:もの}に {行:い}きます。|kaimono ni ikimasu.|Tôi đi mua sắm."],
  [q("Chọn dạng đúng", "パンを ＿に {行:い}きます。", "{買:か}い", "{買:か}う", "{買:か}って", "Dùng gốc ます: かい."),
   q("“Đi bơi” là", "", "{泳:およ}ぎに {行:い}きます", "{泳:およ}ぐに {行:い}きます", "{泳:およ}いで に {行:い}きます", "およぎます → およぎに.")]);
g("hoshii", "L2-21", "N が 欲しいです", "muốn có ...", ["N が {欲:ほ}しいです"],
  "**ほしい** dùng cho đồ vật muốn có; muốn làm hành động thì dùng たい.",
  ["{時間:じかん}が {欲:ほ}しいです。|jikan ga hoshii desu.|Tôi muốn có thời gian."],
  [q("Chọn trợ từ", "{車:くるま}＿ {欲:ほ}しいです。", "が", "へ", "で", "ほしい đi với が."),
   q("“Muốn có máy ảnh”", "", "カメラが {欲:ほ}しいです。", "カメラに {行:い}きたいです。", "カメラを して います。", "Muốn có đồ vật dùng ほしい.")]);

g("mae-ni", "L2-22", "〜前に", "trước khi ...", ["V (thể từ điển) {前:まえ}に", "N の {前:まえ}に"],
  "Động từ trước **まえに** luôn ở thể từ điển, kể cả khi nói chuyện quá khứ.",
  ["{寝:ね}る{前:まえ}に {本:ほん}を {読:よ}みます。|neru mae ni hon o yomimasu.|Tôi đọc sách trước khi ngủ."],
  [q("Chọn dạng đúng", "＿{前:まえ}に {手:て}を {洗:あら}います。", "{食:た}べる", "{食:た}べた", "{食:た}べて", "まえに đi với thể từ điển."),
   q("“Trước giờ học”", "", "{授業:じゅぎょう}の {前:まえ}に", "{授業:じゅぎょう}を {前:まえ}に", "{授業:じゅぎょう}て {前:まえ}に", "Danh từ + の + まえに.")]);
g("te-kara", "L2-22", "〜てから", "sau khi ... thì ...", ["V て から、V"],
  "Nhấn mạnh thứ tự: làm xong việc trước rồi mới làm việc sau.",
  ["{宿題:しゅくだい}を してから、テレビを {見:み}ます。|shukudai o shite kara, terebi o mimasu.|Làm bài xong tôi mới xem tivi."],
  [q("Chọn dạng đúng", "{手:て}を ＿から、{食:た}べます。", "{洗:あら}って", "{洗:あら}う", "{洗:あら}い", "Thể て + から.")]);
g("tari", "L2-22", "〜たり〜たりします", "nào là ... nào là ...", ["V た り、V た り します"],
  "Liệt kê vài việc tiêu biểu. Tạo từ thể quá khứ thường (た) + り.",
  ["{日曜日:にちようび}は {掃除:そうじ}したり、{洗濯:せんたく}したり します。|nichiyoubi wa souji shitari, sentaku shitari shimasu.|Chủ nhật tôi nào dọn dẹp, nào giặt giũ."],
  [q("Chọn dạng đúng", "{本:ほん}を ＿り、{音楽:おんがく}を {聞:き}いたり します。", "{読:よ}んだ", "{読:よ}んで", "{読:よ}む", "Thể た + り."),
   q("Kết thúc câu bằng gì?", "{歌:うた}ったり、{踊:おど}ったり ＿。", "します", "です", "あります", "〜たり〜たり します.")]);
g("ato-de", "L2-22", "〜後で", "sau khi, sau ...", ["V た {後:あと}で", "N の {後:あと}で"],
  "Động từ trước **あとで** ở thể た.",
  ["{食:た}べた{後:あと}で {歯:は}を {磨:みが}きます。|tabeta ato de ha o migakimasu.|Ăn xong tôi đánh răng.", "{仕事:しごと}の {後:あと}で {会:あ}いましょう。|shigoto no ato de aimashou.|Xong việc mình gặp nhé."],
  [q("Chọn dạng đúng", "お{風呂:ふろ}に ＿{後:あと}で {寝:ね}ます。", "{入:はい}った", "{入:はい}る", "{入:はい}り", "あとで đi với thể た.")]);

lesson("L2-18", "c2-4", "Thể て và lời nhờ", ["Chia thể て", "Nhờ người khác bằng てください"], "L2-17",
  "Thể て là cửa ngõ của rất nhiều mẫu câu. Hãy học quy tắc theo nhóm động từ.",
  [["A", "すみません、ちょっと {手伝:てつだ}って ください。", "Xin lỗi, giúp tôi một chút."], ["B", "はい。{何:なん}ですか。", "Vâng. Chuyện gì ạ?"], ["A", "この {窓:まど}を {開:あ}けて ください。", "Xin mở cửa sổ này."]],
  "Câu thần kỳ khi nghe không kịp: ゆっくり {話:はな}して ください.",
  [q("A nhờ làm gì cuối cùng?", "", "Mở cửa sổ", "Đóng cửa", "Viết tên", "まどを あけて ください."), q("B trả lời thế nào?", "", "Đồng ý và hỏi chuyện gì", "Từ chối", "Xin đợi", "はい。なんですか.")]);
lesson("L2-19", "c2-4", "Gia đình và việc đang làm", ["Dùng ています", "Phân biệt cách gọi người nhà mình và người nhà khác"], "L2-18",
  "Nói về gia đình: gọi người nhà mình bằng từ khiêm nhường, người nhà người khác bằng từ tôn trọng.",
  [["A", "ご{家族:かぞく}は どこに {住:す}んで いますか。", "Gia đình bạn sống ở đâu?"], ["B", "ハノイに {住:す}んで います。{兄:あに}は {東京:とうきょう}で {働:はたら}いて います。", "Ở Hà Nội. Anh tôi đang làm ở Tokyo."], ["A", "お{兄:にい}さんは {結婚:けっこん}して いますか。", "Anh bạn kết hôn chưa?"], ["B", "いいえ、まだです。", "Chưa."]],
  "Cùng một người: あに (khi nói về anh mình) và おにいさん (anh người khác).",
  [q("Gia đình B sống ở đâu?", "", "Hà Nội", "Tokyo", "Seoul", "ハノイに すんで います."), q("Anh của B đã kết hôn chưa?", "", "Chưa", "Rồi", "Không nói", "いいえ、まだです.")]);
lesson("L2-20", "c2-4", "Thể ない và điều không nên", ["Chia thể ない", "Yêu cầu đừng làm gì"], "L2-19",
  "Học thể phủ định thường và cách nhắc nhở lịch sự.",
  [["A", "ここで たばこを {吸:す}わないで ください。", "Xin đừng hút thuốc ở đây."], ["B", "あ、すみません。", "À, xin lỗi."], ["A", "それから、{明日:あした} {宿題:しゅくだい}を {忘:わす}れないで ください。", "Với lại, mai đừng quên bài tập."], ["B", "はい、{分:わ}かりました。", "Vâng, tôi hiểu rồi."]],
  "分かりました dùng để xác nhận đã hiểu.",
  [q("B bị nhắc về điều gì?", "", "Hút thuốc", "Chụp ảnh", "Vào nhầm", "たばこを すわないで ください."), q("Mai không được quên gì?", "", "Bài tập", "Vé", "Chìa khóa", "しゅくだいを わすれないで.")]);
lesson("L2-21", "c2-4", "Mong muốn", ["Nói muốn làm, muốn có", "Nói mục đích của chuyến đi"], "L2-20",
  "Ba mẫu: **たいです**, **が ほしいです**, **に 行きます**.",
  [["A", "{週末:しゅうまつ} {何:なに}を したいですか。", "Cuối tuần bạn muốn làm gì?"], ["B", "デパートへ {靴:くつ}を {買:か}いに {行:い}きたいです。", "Tôi muốn đi mua giày ở trung tâm."], ["A", "{私:わたし}は {海:うみ}へ {泳:およ}ぎに {行:い}きたいです。", "Còn tôi muốn đi bơi ở biển."]],
  "たいです chỉ nói mong muốn của mình; hỏi người trên nên dùng cách khác.",
  [q("B muốn làm gì?", "", "Đi mua giày", "Đi bơi", "Xem phim", "くつを かいに いきたいです."), q("A muốn đi đâu?", "", "Biển", "Núi", "Trung tâm thương mại", "うみへ.")]);
lesson("L2-22", "c2-4", "Trước và sau", ["Dùng まえに, てから, あとで", "Liệt kê việc bằng たり"], "L2-21",
  "Kể trình tự một ngày cho mạch lạc.",
  [["A", "{寝:ね}る{前:まえ}に {何:なに}を しますか。", "Trước khi ngủ bạn làm gì?"], ["B", "お{風呂:ふろ}に {入:はい}ってから、{本:ほん}を {読:よ}んだり、{音楽:おんがく}を {聞:き}いたり します。", "Tắm xong tôi đọc sách, nghe nhạc..."]],
  "まえに đi với thể từ điển, あとで đi với thể た.",
  [q("B làm gì trước tiên?", "", "Tắm bồn", "Đọc sách", "Nghe nhạc", "おふろに はいってから."), q("Sau đó B làm gì?", "", "Đọc sách, nghe nhạc", "Đi ngủ ngay", "Dọn phòng", "ほんを よんだり、おんがくを きいたり.")]);
test("L2-23", "c2-4", "Kiểm tra chương 4", "L2-22", ["L2-18", "L2-19", "L2-20", "L2-21", "L2-22"], 30, "30 câu về thể て, thể ない, mong muốn và trình tự. Cần đạt 85%.");

/* ---------- Chương 5 ---------- */
const reading = (title, text, vi) => ({t: "reading", title, text, vi});
JP.data.lessons.push({id: "L2-24", stage: "s2", chapter: "c2-5", kind: "reading", minutes: 20, title: "Đọc hiểu N5", prereq: ["L2-23"], pass: 0.8,
  goals: ["Đọc đoạn văn ngắn và trả lời câu hỏi"],
  blocks: [{t: "tip", text: "Đọc cả đoạn một lượt trước, chưa xem bản dịch. Tìm thời gian, địa điểm, người và hành động."},
    reading("Bài 1: Một ngày của Lan", "{私:わたし}は ランです。{毎朝:まいあさ} {六時:ろくじ}に {起:お}きます。\n{七時:しちじ}に {電車:でんしゃ}で {大学:だいがく}へ {行:い}きます。\n{午後:ごご}は {図書館:としょかん}で {勉強:べんきょう}します。", "Tôi là Lan. Mỗi sáng tôi dậy lúc 6 giờ. 7 giờ tôi đi đại học bằng tàu điện. Buổi chiều tôi học ở thư viện."),
    reading("Bài 2: Tin nhắn", "{田中:たなか}さん、{土曜日:どようび}に {一緒:いっしょ}に {映画:えいが}を {見:み}ませんか。\n{二時:にじ}に {駅:えき}の {前:まえ}で {会:あ}いましょう。", "Anh Tanaka, thứ bảy cùng xem phim không? Hẹn gặp trước ga lúc 2 giờ."),
    reading("Bài 3: Phòng của tôi", "{私:わたし}の {部屋:へや}は {小:ちい}さいですが、きれいです。\n{机:つくえ}の {上:うえ}に {辞書:じしょ}が あります。ベッドの {下:した}に {猫:ねこ}が います。", "Phòng tôi nhỏ nhưng sạch. Trên bàn có từ điển. Dưới giường có con mèo.")],
  exercises: [
    q("Bài 1: Lan dậy lúc mấy giờ?", "", "6 giờ", "7 giờ", "9 giờ", "ろくじに おきます."),
    q("Bài 1: Lan đến đại học bằng gì?", "", "Tàu điện", "Xe buýt", "Xe đạp", "でんしゃで."),
    q("Bài 1: Buổi chiều Lan làm gì?", "", "Học ở thư viện", "Làm thêm", "Đi mua sắm", "としょかんで べんきょうします."),
    q("Bài 2: Người viết rủ làm gì?", "", "Xem phim", "Ăn trưa", "Đi bơi", "えいがを みませんか."),
    q("Bài 2: Hẹn gặp ở đâu, mấy giờ?", "", "Trước ga, 2 giờ", "Sau ga, 3 giờ", "Rạp phim, 2 giờ", "にじに えきの まえで."),
    q("Bài 3: Căn phòng thế nào?", "", "Nhỏ nhưng sạch", "Rộng và mới", "Nhỏ và cũ", "ちいさいですが、きれいです."),
    q("Bài 3: Con mèo ở đâu?", "", "Dưới giường", "Trên bàn", "Ngoài cửa", "ベッドの した.")]});

const heard = (text, ask, right, w1, w2, why) => ({q: ask, say: text, listen: true, opts: [right, w1, w2], a: 0, why});
JP.data.lessons.push({id: "L2-25", stage: "s2", chapter: "c2-5", kind: "listening", minutes: 20, title: "Nghe hiểu N5", prereq: ["L2-24"], pass: 0.8,
  goals: ["Nghe câu và hội thoại ngắn, chọn ý đúng"],
  blocks: [{t: "tip", text: "Âm thanh trong app là giọng máy. Đề JLPT thật đọc bằng người Nhật, nên hãy nghe thêm nguồn người thật khi có thể."},
    {t: "listen", title: "Nghe khởi động", lines: [{who: "A", jp: "すみません、{郵便局:ゆうびんきょく}は どこですか。", vi: "Xin lỗi, bưu điện ở đâu?"}, {who: "B", jp: "あの {銀行:ぎんこう}の {隣:となり}です。", vi: "Cạnh ngân hàng kia."}]}],
  exercises: [
    heard("{今:いま} {九時:くじ}{半:はん}です。", "Bây giờ là mấy giờ?", "9 giờ rưỡi", "4 giờ rưỡi", "9 giờ", "くじはん."),
    heard("この かばんは {八百:はっぴゃく}{円:えん}です。", "Cái cặp giá bao nhiêu?", "800 yên", "600 yên", "8000 yên", "はっぴゃくえん."),
    heard("{明日:あした}は {雨:あめ}でしょう。", "Ngày mai thế nào?", "Chắc có mưa", "Chắc có tuyết", "Chắc nắng", "あめでしょう."),
    heard("{私:わたし}は {肉:にく}より {魚:さかな}の ほうが {好:す}きです。", "Người nói thích gì hơn?", "Cá", "Thịt", "Rau", "さかなの ほうが すき."),
    heard("ここで {写真:しゃしん}を とらないで ください。", "Người nói yêu cầu gì?", "Đừng chụp ảnh ở đây", "Hãy chụp ảnh ở đây", "Đừng hút thuốc ở đây", "とらないで ください."),
    heard("{郵便局:ゆうびんきょく}は {銀行:ぎんこう}の {隣:となり}です。", "Bưu điện ở đâu?", "Cạnh ngân hàng", "Trước ngân hàng", "Sau nhà ga", "ぎんこうの となり."),
    heard("{晩:ばん}ごはんを {食:た}べてから、{勉強:べんきょう}します。", "Người nói làm gì trước?", "Ăn tối", "Học", "Đi ngủ", "たべてから."),
    heard("{家族:かぞく}は {五人:ごにん}です。", "Gia đình có mấy người?", "5 người", "4 người", "9 người", "ごにん.")]});

test("L2-26", "c2-5", "Thi thử N5", "L2-25", ["L2-01", "L2-02", "L2-03", "L2-04", "L2-05", "L2-07", "L2-08", "L2-09", "L2-10", "L2-12", "L2-13", "L2-14", "L2-15", "L2-16", "L2-18", "L2-19", "L2-20", "L2-21", "L2-22", "L2-24", "L2-25"], 50,
  "Đề luyện 50 câu chia phần chữ Hán, từ vựng, ngữ pháp, đọc – nghe. Đây không phải đề JLPT thật và điểm không phải điểm chính thức. Cần đạt 70%.", true);
})();
