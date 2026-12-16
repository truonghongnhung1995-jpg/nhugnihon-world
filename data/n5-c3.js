/* N5 chương 3: tính từ, thời tiết, sở thích, vị trí, đếm. */
(() => {
const {q, g, lesson, test, vocab} = JP.n5;

vocab(`
#L2-12 @w-ookii @w-genki
n5-chiisai|小さい|ちいさい|chiisai|nhỏ|Tính từ đuôi い|N5|{小:ちい}さい かばんです。|chiisai kaban desu.|Là cái cặp nhỏ.|Trái nghĩa với おおきい.|
n5-takai|高い|たかい|takai|cao, đắt|Tính từ đuôi い|N5|この {時計:とけい}は {高:たか}いです。|kono tokei wa takai desu.|Đồng hồ này đắt.|Trái nghĩa: やすい (rẻ), ひくい (thấp).|
n5-yasui|安い|やすい|yasui|rẻ|Tính từ đuôi い|N5|この {店:みせ}は {安:やす}いです。|kono mise wa yasui desu.|Quán này rẻ.|Trái nghĩa với たかい.|
n5-atarashii|新しい|あたらしい|atarashii|mới|Tính từ đuôi い|N5|{新:あたら}しい {車:くるま}を {買:か}いました。|atarashii kuruma o kaimashita.|Tôi đã mua xe mới.|Trái nghĩa với ふるい.|
n5-furui|古い|ふるい|furui|cũ|Tính từ đuôi い|N5|これは {古:ふる}い {本:ほん}です。|kore wa furui hon desu.|Đây là sách cũ.|Chỉ dùng cho vật, không cho người.|
n5-nagai|長い|ながい|nagai|dài|Tính từ đuôi い|N5|この {川:かわ}は {長:なが}いです。|kono kawa wa nagai desu.|Con sông này dài.|Trái nghĩa với みじかい.|
n5-shiroi|白い|しろい|shiroi|trắng|Tính từ đuôi い|N5|{白:しろ}い シャツを {買:か}います。|shiroi shatsu o kaimasu.|Tôi mua áo sơ mi trắng.|Danh từ: しろ.|
n5-shizuka|静か|しずか|shizuka|yên tĩnh|Tính từ đuôi な|N5|{静:しず}かな {部屋:へや}です。|shizuka na heya desu.|Là căn phòng yên tĩnh.|Thêm な trước danh từ.|
n5-nigiyaka|にぎやか|にぎやか|nigiyaka|nhộn nhịp|Tính từ đuôi な|N5|にぎやかな {町:まち}です。|nigiyaka na machi desu.|Là thị trấn nhộn nhịp.|Thêm な trước danh từ.|
n5-kirei|きれい|きれい|kirei|đẹp, sạch|Tính từ đuôi な|N5|きれいな {花:はな}ですね。|kirei na hana desu ne.|Bông hoa đẹp nhỉ.|Tận cùng い nhưng là tính từ な.|
n5-benri|便利|べんり|benri|tiện lợi|Tính từ đuôi な|N5|{地下鉄:ちかてつ}は {便利:べんり}です。|chikatetsu wa benri desu.|Tàu điện ngầm tiện lợi.|Trái nghĩa: ふべん.|
n5-yuumei|有名|ゆうめい|yuumei|nổi tiếng|Tính từ đuôi な|N5|{有名:ゆうめい}な {大学:だいがく}です。|yuumei na daigaku desu.|Là đại học nổi tiếng.|Tận cùng い nhưng là tính từ な.|
n5-totemo|とても|とても|totemo|rất|Phó từ|N5|とても {高:たか}いです。|totemo takai desu.|Rất đắt.|Dùng trong câu khẳng định.|
n5-amari|あまり|あまり|amari|không ... lắm|Phó từ|N5|あまり {高:たか}くないです。|amari takakunai desu.|Không đắt lắm.|Đi với câu phủ định.|
n5-machi|町|まち|machi|thị trấn, phố|Danh từ|N5|この {町:まち}は {静:しず}かです。|kono machi wa shizuka desu.|Thị trấn này yên tĩnh.|Khác マッチ (que diêm).|

#L2-13 @w-suzushii @w-natsu @w-fuyu @w-ame @w-yuki
n5-atsui|暑い|あつい|atsui|nóng (thời tiết)|Tính từ đuôi い|N5|{今日:きょう}は {暑:あつ}いですね。|kyou wa atsui desu ne.|Hôm nay nóng nhỉ.|Đồ vật nóng viết 熱い.|
n5-samui|寒い|さむい|samui|lạnh (thời tiết)|Tính từ đuôi い|N5|{冬:ふゆ}は {寒:さむ}いです。|fuyu wa samui desu.|Mùa đông lạnh.|Đồ vật lạnh dùng つめたい.|
n5-atatakai|暖かい|あたたかい|atatakai|ấm áp|Tính từ đuôi い|N5|{春:はる}は {暖:あたた}かいです。|haru wa atatakai desu.|Mùa xuân ấm áp.|Dùng cho thời tiết.|
n5-tenki|天気|てんき|tenki|thời tiết|Danh từ|N5|いい {天気:てんき}ですね。|ii tenki desu ne.|Thời tiết đẹp nhỉ.|Khác でんき (điện).|
n5-ii|いい|いい|ii|tốt, đẹp|Tính từ đuôi い|N5|この {辞書:じしょ}は いいです。|kono jisho wa ii desu.|Từ điển này tốt.|Chia theo よい: よくない, よかった.|
n5-warui|悪い|わるい|warui|xấu, tệ|Tính từ đuôi い|N5|{天気:てんき}が {悪:わる}いです。|tenki ga warui desu.|Thời tiết xấu.|Trái nghĩa với いい.|
n5-ooi|多い|おおい|ooi|nhiều|Tính từ đuôi い|N5|{東京:とうきょう}は {人:ひと}が {多:おお}いです。|toukyou wa hito ga ooi desu.|Tokyo đông người.|Thường dùng sau が.|
n5-sukunai|少ない|すくない|sukunai|ít|Tính từ đuôi い|N5|この {町:まち}は {車:くるま}が {少:すく}ないです。|kono machi wa kuruma ga sukunai desu.|Thị trấn này ít xe.|Trái nghĩa với おおい.|
n5-ichiban|一番|いちばん|ichiban|nhất|Phó từ|N5|{夏:なつ}が {一番:いちばん} {好:す}きです。|natsu ga ichiban suki desu.|Tôi thích mùa hè nhất.|Đứng trước tính từ.|
n5-haru|春|はる|haru|mùa xuân|Danh từ|N5|{春:はる}に {花:はな}が さきます。|haru ni hana ga sakimasu.|Mùa xuân hoa nở.|Mùa đi với に.|
n5-aki|秋|あき|aki|mùa thu|Danh từ|N5|{秋:あき}は {涼:すず}しいです。|aki wa suzushii desu.|Mùa thu mát mẻ.|Một trong bốn mùa.|
n5-kumori|曇り|くもり|kumori|trời nhiều mây|Danh từ|N5|{明日:あした}は {曇:くも}りでしょう。|ashita wa kumori deshou.|Mai chắc trời nhiều mây.|Hay gặp trong dự báo thời tiết.|

#L2-14 @w-jouzu @w-sakkaa @w-dansu @w-piano
n5-suki|好き|すき|suki|thích|Tính từ đuôi な|N5|{猫:ねこ}が {好:す}きです。|neko ga suki desu.|Tôi thích mèo.|Đối tượng đi với が.|
n5-kirai|嫌い|きらい|kirai|ghét|Tính từ đuôi な|N5|{虫:むし}が {嫌:きら}いです。|mushi ga kirai desu.|Tôi ghét côn trùng.|Nói nhẹ hơn: あまり すきじゃありません.|
n5-heta|下手|へた|heta|kém, dở|Tính từ đuôi な|N5|{歌:うた}が {下手:へた}です。|uta ga heta desu.|Tôi hát dở.|Chỉ nên dùng cho mình.|
n5-wakaru|分かる|わかる|wakaru|hiểu|Động từ nhóm 1|N5|{日本語:にほんご}が {分:わ}かります。|nihongo ga wakarimasu.|Tôi hiểu tiếng Nhật.|Đối tượng đi với が.|
n5-hanasu|話す|はなす|hanasu|nói chuyện|Động từ nhóm 1|N5|{友達:ともだち}と {話:はな}します。|tomodachi to hanashimasu.|Tôi nói chuyện với bạn.|Người nói cùng đi với と.|
n5-iu|言う|いう|iu|nói (rằng)|Động từ nhóm 1|N5|もう{一度:いちど} {言:い}って ください。|mou ichido itte kudasai.|Xin nói lại lần nữa.|Đọc gần như ゆう.|
n5-ryouri|料理|りょうり|ryouri|món ăn, nấu ăn|Danh từ|N5|{日本:にほん}の {料理:りょうり}が {好:す}きです。|nihon no ryouri ga suki desu.|Tôi thích món Nhật.|りょうりする = nấu ăn.|
n5-supootsu|スポーツ|スポーツ|supootsu|thể thao|Danh từ|N5|スポーツが {好:す}きですか。|supootsu ga suki desu ka.|Bạn thích thể thao không?|Từ ngoại lai.|
n5-uta|歌|うた|uta|bài hát|Danh từ|N5|{歌:うた}が {上手:じょうず}ですね。|uta ga jouzu desu ne.|Bạn hát hay nhỉ.|うたう = hát.|
n5-doushite|どうして|どうして|doushite|tại sao|Từ để hỏi|N5|どうして {休:やす}みましたか。|doushite yasumimashita ka.|Sao bạn nghỉ?|Thân mật hơn: なんで.|
n5-yoku|よく|よく|yoku|rõ, giỏi, thường|Phó từ|N5|よく {分:わ}かります。|yoku wakarimasu.|Tôi hiểu rõ.|Dạng phó từ của いい.|

#L2-15 @w-heya @w-mado @w-beddo @w-reizouko
n5-aru|ある|ある|aru|có (đồ vật)|Động từ nhóm 1|N5|{机:つくえ}の {上:うえ}に {本:ほん}が あります。|tsukue no ue ni hon ga arimasu.|Trên bàn có sách.|Dùng cho vật, cây cối.|
n5-iru|いる|いる|iru|có, ở (người, con vật)|Động từ nhóm 2|N5|{部屋:へや}に {猫:ねこ}が います。|heya ni neko ga imasu.|Trong phòng có con mèo.|Dùng cho người và động vật.|
n5-ue|上|うえ|ue|trên|Danh từ|N5|いすの {上:うえ}に かばんが あります。|isu no ue ni kaban ga arimasu.|Trên ghế có cái cặp.|N の うえ.|
n5-shita|下|した|shita|dưới|Danh từ|N5|{机:つくえ}の {下:した}に {猫:ねこ}が います。|tsukue no shita ni neko ga imasu.|Dưới bàn có con mèo.|N の した.|
n5-naka|中|なか|naka|trong|Danh từ|N5|{冷蔵庫:れいぞうこ}の {中:なか}に {卵:たまご}が あります。|reizouko no naka ni tamago ga arimasu.|Trong tủ lạnh có trứng.|N の なか.|
n5-soto|外|そと|soto|ngoài|Danh từ|N5|{外:そと}は {寒:さむ}いです。|soto wa samui desu.|Bên ngoài lạnh.|Trái nghĩa với なか.|
n5-mae|前|まえ|mae|trước|Danh từ|N5|{駅:えき}の {前:まえ}に {銀行:ぎんこう}が あります。|eki no mae ni ginkou ga arimasu.|Trước ga có ngân hàng.|Dùng cho cả không gian và thời gian.|
n5-ushiro|後ろ|うしろ|ushiro|phía sau|Danh từ|N5|ドアの {後:うし}ろに います。|doa no ushiro ni imasu.|Ở sau cánh cửa.|Trái nghĩa với まえ.|
n5-migi|右|みぎ|migi|bên phải|Danh từ|N5|{右:みぎ}に {曲:ま}がって ください。|migi ni magatte kudasai.|Hãy rẽ phải.|みぎて = tay phải.|
n5-hidari|左|ひだり|hidari|bên trái|Danh từ|N5|{郵便局:ゆうびんきょく}の {左:ひだり}です。|yuubinkyoku no hidari desu.|Ở bên trái bưu điện.|ひだりて = tay trái.|
n5-tonari|隣|となり|tonari|bên cạnh|Danh từ|N5|{銀行:ぎんこう}の {隣:となり}に {本屋:ほんや}が あります。|ginkou no tonari ni hon'ya ga arimasu.|Cạnh ngân hàng có hiệu sách.|Cùng loại đứng sát nhau.|
n5-chikaku|近く|ちかく|chikaku|gần|Danh từ|N5|{駅:えき}の {近:ちか}くに {住:す}んで います。|eki no chikaku ni sunde imasu.|Tôi sống gần ga.|Tính từ: ちかい.|
n5-higashi|東|ひがし|higashi|phía đông|Danh từ|N5|{公園:こうえん}は {町:まち}の {東:ひがし}です。|kouen wa machi no higashi desu.|Công viên ở phía đông phố.|とうきょう có chữ này.|
n5-nishi|西|にし|nishi|phía tây|Danh từ|N5|{西:にし}の {空:そら}が きれいです。|nishi no sora ga kirei desu.|Trời phía tây đẹp.|Mặt trời lặn ở đây.|
n5-minami|南|みなみ|minami|phía nam|Danh từ|N5|{南:みなみ}の {窓:まど}を {開:あ}けます。|minami no mado o akemasu.|Tôi mở cửa sổ phía nam.|みなみぐち = cửa nam.|
n5-kita|北|きた|kita|phía bắc|Danh từ|N5|{北:きた}は {寒:さむ}いです。|kita wa samui desu.|Phía bắc lạnh.|きたぐち = cửa bắc.|

#L2-16 @w-yama @w-umi @w-sora @w-hana @w-ki @w-inu @w-neko
n5-kawa|川|かわ|kawa|sông|Danh từ|N5|{川:かわ}で {遊:あそ}びます。|kawa de asobimasu.|Tôi chơi ở sông.|Chữ 川 vẽ hình dòng nước.|
n5-tori|鳥|とり|tori|chim|Danh từ|N5|{木:き}の {上:うえ}に {鳥:とり}が います。|ki no ue ni tori ga imasu.|Trên cây có chim.|Cũng chỉ thịt gà (とりにく).|
n5-niwa|庭|にわ|niwa|vườn, sân|Danh từ|N5|{庭:にわ}に {花:はな}が あります。|niwa ni hana ga arimasu.|Trong vườn có hoa.|Sân vườn của nhà.|
n5-ike|池|いけ|ike|cái ao|Danh từ|N5|{池:いけ}に {魚:さかな}が います。|ike ni sakana ga imasu.|Trong ao có cá.|Ao nhỏ trong vườn, công viên.|
n5-hitotsu|一つ|ひとつ|hitotsu|một cái|Số từ|N5|りんごを {一:ひと}つ ください。|ringo o hitotsu kudasai.|Cho tôi một quả táo.|Số đếm đứng sau を.|
n5-futatsu|二つ|ふたつ|futatsu|hai cái|Số từ|N5|いすが {二:ふた}つ あります。|isu ga futatsu arimasu.|Có hai cái ghế.|Dùng cho đồ vật nói chung.|
n5-mittsu|三つ|みっつ|mittsu|ba cái|Số từ|N5|{卵:たまご}を {三:みっ}つ {買:か}います。|tamago o mittsu kaimasu.|Tôi mua ba quả trứng.|Có âm ngắt.|
n5-ikutsu|いくつ|いくつ|ikutsu|mấy cái, bao nhiêu|Từ để hỏi|N5|りんごは いくつ ありますか。|ringo wa ikutsu arimasu ka.|Có mấy quả táo?|Cũng hỏi tuổi: おいくつですか.|
n5-hitori|一人|ひとり|hitori|một người|Số từ|N5|{学生:がくせい}が {一人:ひとり} います。|gakusei ga hitori imasu.|Có một sinh viên.|Đọc đặc biệt.|
n5-futari|二人|ふたり|futari|hai người|Số từ|N5|{子供:こども}が {二人:ふたり} います。|kodomo ga futari imasu.|Có hai đứa trẻ.|Từ ba người: さんにん.|
n5-kami|紙|かみ|kami|giấy|Danh từ|N5|{紙:かみ}を {一枚:いちまい} ください。|kami o ichimai kudasai.|Cho tôi một tờ giấy.|Đếm vật mỏng bằng まい.|
`);

g("i-adj", "L2-12", "Tính từ đuôi い", "mô tả tính chất", ["N は A い です", "A い N", "A くないです"],
  "Tính từ い đứng trước danh từ giữ nguyên. Phủ định: bỏ い thêm **くない**. Riêng いい → **よくない**.",
  ["この {本:ほん}は {高:たか}いです。|kono hon wa takai desu.|Sách này đắt.", "{高:たか}くないです。|takakunai desu.|Không đắt."],
  [q("Phủ định của", "{安:やす}いです", "{安:やす}くないです", "{安:やす}じゃないです", "{安:やす}いじゃないです", "Bỏ い thêm くない."),
   q("Phủ định của いい", "", "よくないです", "いくないです", "いいじゃないです", "いい chia theo よい.")]);
g("na-adj", "L2-12", "Tính từ đuôi な", "mô tả tính chất (loại な)", ["N は A です", "A な N", "A じゃありません"],
  "Tính từ な cần **な** khi đứng trước danh từ. Phủ định giống danh từ.",
  ["{静:しず}かな {町:まち}です。|shizuka na machi desu.|Thị trấn yên tĩnh.", "{便利:べんり}じゃ ありません。|benri ja arimasen.|Không tiện."],
  [q("Điền vào chỗ trống", "きれい＿ {花:はな}", "な", "い", "の", "きれい là tính từ な."),
   q("Phủ định của", "{静:しず}かです", "{静:しず}かじゃ ありません", "{静:しず}かくないです", "{静:しず}ないです", "Tính từ な phủ định bằng じゃありません.")]);
g("totemo-amari", "L2-12", "とても・あまり", "rất / không ... lắm", ["とても A です", "あまり A (phủ định)"],
  "**とても** đi với khẳng định, **あまり** đi với phủ định.",
  ["とても {便利:べんり}です。|totemo benri desu.|Rất tiện.", "あまり {寒:さむ}くないです。|amari samukunai desu.|Không lạnh lắm."],
  [q("Chọn phó từ", "＿ {暑:あつ}くないです。", "あまり", "とても", "{一番:いちばん}", "Câu phủ định dùng あまり."),
   q("Chọn phó từ", "この {映画:えいが}は ＿ いいです。", "とても", "あまり", "ぜんぜん", "Câu khẳng định dùng とても.")]);

g("adj-past", "L2-13", "Quá khứ của tính từ", "đã thế nào", ["A い → A かったです", "A な／N → でした"],
  "Tính từ い: bỏ い thêm **かった**; phủ định quá khứ **くなかった**. Tính từ な và danh từ dùng **でした**.",
  ["{昨日:きのう}は {暑:あつ}かったです。|kinou wa atsukatta desu.|Hôm qua nóng.", "{静:しず}かでした。|shizuka deshita.|Đã yên tĩnh."],
  [q("Quá khứ của", "{寒:さむ}いです", "{寒:さむ}かったです", "{寒:さむ}いでした", "{寒:さむ}でした", "Tính từ い chia かった."),
   q("“Đã không đắt”", "", "{高:たか}くなかったです", "{高:たか}くないでした", "{高:たか}じゃなかったいです", "くなかった.")]);
g("yori", "L2-13", "A は B より …", "A ... hơn B", ["A は B より A です", "A より B の ほうが …"],
  "**より** đứng sau thứ được đem làm mốc so sánh.",
  ["{今日:きょう}は {昨日:きのう}より {暑:あつ}いです。|kyou wa kinou yori atsui desu.|Hôm nay nóng hơn hôm qua."],
  [q("Chọn trợ từ", "{東京:とうきょう}は この {町:まち}＿ {大:おお}きいです。", "より", "まで", "と", "より = hơn so với."),
   q("Câu “Xe buýt rẻ hơn taxi”", "", "バスは タクシーより {安:やす}いです。", "タクシーは バスより {安:やす}いです。", "バスより タクシーは {安:やす}いです。", "Mốc so sánh (taxi) đứng trước より.")]);
g("ichiban", "L2-13", "（trong ...）で 一番 …", "nhất", ["N (nhóm) で A が {一番:いちばん} …"],
  "Dùng để chọn cái đứng đầu trong một nhóm.",
  ["{一年:いちねん}で {夏:なつ}が {一番:いちばん} {暑:あつ}いです。|ichinen de natsu ga ichiban atsui desu.|Trong năm, mùa hè nóng nhất."],
  [q("Chọn từ", "スポーツで サッカーが ＿ {好:す}きです。", "{一番:いちばん}", "より", "あまり", "いちばん = nhất."),
   q("Chọn trợ từ chỉ phạm vi", "{家族:かぞく}＿ {父:ちち}が {一番:いちばん} {早:はや}く {起:お}きます。", "で", "を", "へ", "Phạm vi so sánh dùng で.")]);
g("deshou", "L2-13", "〜でしょう", "chắc là, có lẽ", ["câu thường + でしょう"],
  "Dùng khi phỏng đoán, hay gặp trong dự báo thời tiết. Danh từ và tính từ な bỏ だ.",
  ["{明日:あした}は {雨:あめ}でしょう。|ashita wa ame deshou.|Mai chắc mưa.", "{寒:さむ}いでしょう。|samui deshou.|Chắc lạnh."],
  [q("Phỏng đoán “Mai chắc nhiều mây”", "", "{明日:あした}は {曇:くも}りでしょう。", "{明日:あした}は {曇:くも}りでした。", "{明日:あした}は {曇:くも}りですか。", "でしょう = chắc là.")]);

g("ga-suki", "L2-14", "N が 好き・上手・分かります", "thích, giỏi, hiểu", ["N が {好:す}き／{嫌:きら}い／{上手:じょうず}／{下手:へた}です", "N が {分:わ}かります"],
  "Đối tượng của sở thích, khả năng, sự hiểu đi với **が**, không dùng を.",
  ["{音楽:おんがく}が {好:す}きです。|ongaku ga suki desu.|Tôi thích âm nhạc.", "{英語:えいご}が {分:わ}かります。|eigo ga wakarimasu.|Tôi hiểu tiếng Anh."],
  [q("Chọn trợ từ", "{料理:りょうり}＿ {上手:じょうず}です。", "が", "を", "に", "じょうず đi với が."),
   q("Chọn trợ từ", "{日本語:にほんご}＿ {少:すこ}し {分:わ}かります。", "が", "へ", "と", "わかります đi với が.")]);
g("kara-reason", "L2-14", "câu 1 から、câu 2", "vì ... nên ...", ["(lý do) から、(kết quả)"],
  "**から** đứng cuối câu chỉ lý do. Lý do nói trước, kết quả nói sau.",
  ["{寒:さむ}いですから、{窓:まど}を {閉:し}めます。|samui desu kara, mado o shimemasu.|Vì lạnh nên tôi đóng cửa sổ."],
  [q("Ghép đúng nghĩa", "{雨:あめ}ですから、＿。", "{行:い}きません", "{行:い}きましたか", "{雨:あめ}です", "Vì mưa nên không đi."),
   q("から chỉ lý do đặt ở đâu?", "", "Cuối vế lý do", "Đầu vế lý do", "Cuối vế kết quả", "Lý do + から.")]);
g("doushite", "L2-14", "どうして〜か", "tại sao ... ?", ["どうして 〜ますか", "(lý do) からです"],
  "Hỏi lý do bằng **どうして**, trả lời bằng **〜からです**.",
  ["どうして {休:やす}みますか。|doushite yasumimasu ka.|Sao bạn nghỉ?", "{風邪:かぜ}だからです。|kaze da kara desu.|Vì tôi bị cảm."],
  [q("Trả lời câu hỏi", "どうして {食:た}べませんか。", "おなかが いっぱいですから。", "おなかを いっぱいへ。", "はい、{食:た}べます。", "Trả lời lý do kết thúc bằng から.")],
  "Trong hội thoại thường nói gọn: 〜ですから.");

g("arimasu", "L2-15", "N が あります・います", "có", ["(nơi) に N が あります (vật)", "(nơi) に N が います (người, con vật)"],
  "**あります** cho đồ vật, cây cối; **います** cho người và động vật.",
  ["{部屋:へや}に ベッドが あります。|heya ni beddo ga arimasu.|Trong phòng có giường.", "{公園:こうえん}に {子供:こども}が います。|kouen ni kodomo ga imasu.|Trong công viên có trẻ em."],
  [q("Chọn động từ", "{池:いけ}に {魚:さかな}が ＿。", "います", "あります", "です", "Cá là động vật."),
   q("Chọn động từ", "{机:つくえ}の {上:うえ}に ペンが ＿。", "あります", "います", "いきます", "Bút là đồ vật.")]);
g("position", "L2-15", "N1 は N2 の 上・下・中 にあります", "nói vị trí", ["N は (mốc) の (vị trí) に あります／います"],
  "Cấu trúc: **mốc の vị trí に**. Có thể nói ngắn: N は mốc の vị trí です.",
  ["{銀行:ぎんこう}は {駅:えき}の {前:まえ}に あります。|ginkou wa eki no mae ni arimasu.|Ngân hàng ở trước ga."],
  [q("Chọn trợ từ", "{机:つくえ}＿ {下:した}に {猫:ねこ}が います。", "の", "を", "が", "Mốc + の + vị trí."),
   q("Chọn trợ từ", "かばんの {中:なか}＿ {鍵:かぎ}が あります。", "に", "を", "へ", "Nơi tồn tại dùng に.")]);

g("counters", "L2-16", "Đếm: 〜つ・〜人・〜枚", "đếm đồ vật, người, vật mỏng", ["N を (số lượng) V", "N が (số lượng) あります"],
  "Đồ vật: ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお. Người: ひとり, ふたり, さんにん, よにん. Vật mỏng: まい.",
  ["りんごを {四:よっ}つ {買:か}いました。|ringo o yottsu kaimashita.|Tôi mua bốn quả táo.", "{学生:がくせい}が {四人:よにん} います。|gakusei ga yonin imasu.|Có bốn sinh viên."],
  [q("“4 người” đọc là", "{四人:よにん}", "よにん", "よんにん", "しにん", "4 người đọc よにん."),
   q("“2 người” đọc là", "{二人:ふたり}", "ふたり", "ににん", "ふたつ", "2 người là ふたり."),
   q("Đếm tờ giấy dùng", "", "まい", "にん", "つぶ", "まい cho vật mỏng.")]);

lesson("L2-12", "c2-3", "Tính từ", ["Phân biệt tính từ い và な", "Mô tả đồ vật, nơi chốn"], "L2-11",
  "Tiếng Nhật có hai loại tính từ, chia khác nhau. Hãy nhớ loại ngay khi học từ.",
  [["A", "この {町:まち}は どうですか。", "Thị trấn này thế nào?"], ["B", "{静:しず}かで きれいです。", "Yên tĩnh và đẹp."], ["A", "{店:みせ}は {多:おお}いですか。", "Cửa hàng nhiều không?"], ["B", "いいえ、あまり {多:おお}くないです。", "Không, không nhiều lắm."]],
  "きれい và ゆうめい trông giống tính từ い nhưng là tính từ な.",
  [q("Thị trấn thế nào?", "", "Yên tĩnh và đẹp", "Nhộn nhịp và mới", "Cũ và rẻ", "しずかで きれいです."), q("Cửa hàng có nhiều không?", "", "Không nhiều lắm", "Rất nhiều", "Không có cái nào", "あまり おおくないです.")]);
lesson("L2-13", "c2-3", "Thời tiết và so sánh", ["Nói thời tiết hôm qua", "So sánh hơn và nhất"], "L2-12",
  "Học chia quá khứ của tính từ, so sánh bằng **より** và **いちばん**.",
  [["A", "{昨日:きのう}は {暑:あつ}かったですね。", "Hôm qua nóng nhỉ."], ["B", "ええ。{今日:きょう}は {昨日:きのう}より {涼:すず}しいです。", "Vâng. Hôm nay mát hơn hôm qua."], ["A", "{明日:あした}は {雨:あめ}でしょう。", "Mai chắc mưa."]],
  "Quá khứ của いい là よかった.",
  [q("Hôm qua thế nào?", "", "Nóng", "Lạnh", "Mưa", "あつかったですね."), q("Dự đoán cho ngày mai", "", "Mưa", "Nắng nóng", "Có tuyết", "あめでしょう.")]);
lesson("L2-14", "c2-3", "Sở thích và lý do", ["Nói thích, ghét, giỏi, hiểu", "Hỏi và nêu lý do"], "L2-13",
  "Nhóm từ này dùng trợ từ **が** cho đối tượng.",
  [["A", "スポーツが {好:す}きですか。", "Bạn thích thể thao không?"], ["B", "はい、サッカーが {好:す}きです。でも、{下手:へた}です。", "Vâng, tôi thích bóng đá. Nhưng chơi dở."], ["A", "どうして {好:す}きですか。", "Sao bạn thích?"], ["B", "{楽:たの}しいですから。", "Vì vui."]],
  "でも đứng đầu câu, nghĩa là “nhưng”.",
  [q("B thích môn gì?", "", "Bóng đá", "Khiêu vũ", "Bơi", "サッカーが すきです."), q("Vì sao B thích?", "", "Vì vui", "Vì chơi giỏi", "Vì rẻ", "たのしいですから.")]);
lesson("L2-15", "c2-3", "Có gì, ở đâu", ["Dùng あります và います", "Nói vị trí trên, dưới, trong, cạnh"], "L2-14",
  "Mô tả căn phòng và đường phố.",
  [["A", "{猫:ねこ}は どこに いますか。", "Con mèo ở đâu?"], ["B", "ベッドの {下:した}に います。", "Ở dưới giường."], ["A", "{鍵:かぎ}は ありますか。", "Có chìa khóa không?"], ["B", "{机:つくえ}の {上:うえ}に あります。", "Ở trên bàn."]],
  "Người và con vật dùng います, còn lại あります.",
  [q("Con mèo ở đâu?", "", "Dưới giường", "Trên bàn", "Ngoài vườn", "ベッドの した."), q("Chìa khóa ở đâu?", "", "Trên bàn", "Trong cặp", "Dưới ghế", "つくえの うえ.")]);
lesson("L2-16", "c2-3", "Thiên nhiên và cách đếm", ["Đếm đồ vật và người", "Mô tả cảnh vật"], "L2-15",
  "Số đếm đi với loại vật: つ, にん, まい.",
  [["A", "{庭:にわ}に {何:なに}が ありますか。", "Trong vườn có gì?"], ["B", "{木:き}が {三:みっ}つと {小:ちい}さい {池:いけ}が あります。", "Có ba cây và một cái ao nhỏ."], ["A", "{子供:こども}は {何人:なんにん} いますか。", "Có mấy đứa trẻ?"], ["B", "{二人:ふたり} います。", "Có hai đứa."]],
  "Đếm cây cối chính xác hơn dùng ほん; ở trình độ đầu có thể dùng つ.",
  [q("Trong vườn có mấy cây?", "", "Ba", "Hai", "Bốn", "きが みっつ."), q("Có mấy đứa trẻ?", "", "Hai", "Một", "Ba", "ふたり.")]);
test("L2-17", "c2-3", "Kiểm tra chương 3", "L2-16", ["L2-12", "L2-13", "L2-14", "L2-15", "L2-16"], 30, "30 câu về tính từ, sở thích, vị trí và cách đếm. Cần đạt 85%.");
})();
