/* Đối chiếu 26 chữ đánh dấu "?" với trường misc.jlptLevel của KANJIDIC2 (EDRDG, CC BY-SA 4.0;
   bản jmdict-simplified 3.6.2+20261201004531). Đây là thang JLPT CŨ (trước 2010, cấp 4 là thấp nhất),
   chỉ để tham khảo, không phải danh sách N5 chính thức. */
JP.data.kanjiOldLevel = Object.assign({}, ...[..."分週駅道飲買魚会社店安新古多少言花空手足目耳口立"].map(c => ({[c]: 4})), {"曜": 3, "田": 3});

/* Kanji N5 (105 chữ), sắp theo bài học của giai đoạn N5.
   Định dạng: chữ|ÂM HÁN VIỆT|nghĩa|âm On (Katakana)|âm Kun (Hiragana, phần trong ngoặc là đuôi)|ví dụ: từ=cách đọc=nghĩa; ...|bài
   Bài có dấu "?" ở cuối: chữ có mặt ở một số danh sách N5 tham khảo nhưng chưa thống nhất (JLPT không công bố danh sách chính thức từ 2010).
   Dấu "—": không có cách đọc thông dụng loại đó. */
JP.data.kanjiN5 = `
人|NHÂN|người|ジン、ニン|ひと|日本人=にほんじん=người Nhật;三人=さんにん=ba người;あの人=あのひと=người kia|L2-01
日|NHẬT|ngày, mặt trời|ニチ、ジツ|ひ、か|日本=にほん=Nhật Bản;毎日=まいにち=mỗi ngày;日曜日=にちようび=chủ nhật|L2-01
本|BẢN|sách; gốc|ホン|もと|本=ほん=sách;日本=にほん=Nhật Bản;山本=やまもと=Yamamoto (họ người)|L2-01
先|TIÊN|trước|セン|さき|先生=せんせい=giáo viên;先週=せんしゅう=tuần trước;先月=せんげつ=tháng trước|L2-01
生|SINH|sống, sinh ra|セイ、ショウ|い(きる)、う(まれる)|学生=がくせい=học sinh, sinh viên;先生=せんせい=giáo viên;生まれる=うまれる=được sinh ra|L2-01
国|QUỐC|nước, quốc gia|コク|くに|国=くに=đất nước;外国=がいこく=nước ngoài;中国=ちゅうごく=Trung Quốc|L2-01
何|HÀ|cái gì|カ|なに、なん|何=なん=cái gì;何人=なんにん=mấy người;何時=なんじ=mấy giờ|L2-02
名|DANH|tên|メイ、ミョウ|な|名前=なまえ=tên;有名=ゆうめい=nổi tiếng|L2-02
学|HỌC|học|ガク|まな(ぶ)|学生=がくせい=sinh viên;大学=だいがく=đại học;学校=がっこう=trường học|L2-02
校|HIỆU|trường học|コウ|—|学校=がっこう=trường học;高校=こうこう=trường cấp ba|L2-02
一|NHẤT|một|イチ、イツ|ひと(つ)|一=いち=một;一つ=ひとつ=một cái;一人=ひとり=một người|L2-03
二|NHỊ|hai|ニ|ふた(つ)|二=に=hai;二つ=ふたつ=hai cái;二人=ふたり=hai người|L2-03
三|TAM|ba|サン|み、みっ(つ)|三=さん=ba;三つ=みっつ=ba cái;三月=さんがつ=tháng ba|L2-03
四|TỨ|bốn|シ|よ、よん、よっ(つ)|四=よん=bốn;四つ=よっつ=bốn cái;四月=しがつ=tháng tư|L2-03
五|NGŨ|năm (số 5)|ゴ|いつ(つ)|五=ご=năm;五つ=いつつ=năm cái;五月=ごがつ=tháng năm|L2-03
六|LỤC|sáu|ロク|むっ(つ)|六=ろく=sáu;六つ=むっつ=sáu cái;六百=ろっぴゃく=sáu trăm|L2-03
七|THẤT|bảy|シチ|なな、なな(つ)|七=なな=bảy;七つ=ななつ=bảy cái;七月=しちがつ=tháng bảy|L2-03
八|BÁT|tám|ハチ|やっ(つ)|八=はち=tám;八つ=やっつ=tám cái;八百=はっぴゃく=tám trăm|L2-03
九|CỬU|chín|キュウ、ク|ここの(つ)|九=きゅう=chín;九つ=ここのつ=chín cái;九月=くがつ=tháng chín|L2-03
十|THẬP|mười|ジュウ|とお|十=じゅう=mười;十日=とおか=ngày mùng mười;二十=にじゅう=hai mươi|L2-03
百|BÁCH|trăm|ヒャク|—|百=ひゃく=một trăm;三百=さんびゃく=ba trăm;百円=ひゃくえん=một trăm yên|L2-03
千|THIÊN|nghìn|セン|ち|千=せん=một nghìn;三千=さんぜん=ba nghìn;千円=せんえん=một nghìn yên|L2-03
万|VẠN|mười nghìn|マン、バン|—|一万=いちまん=mười nghìn;一万円=いちまんえん=mười nghìn yên;百万=ひゃくまん=một triệu|L2-03
円|VIÊN|yên (tiền Nhật); tròn|エン|まる(い)|円=えん=yên;百円=ひゃくえん=một trăm yên;千円=せんえん=một nghìn yên|L2-03
時|THỜI|giờ, thời gian|ジ|とき|時間=じかん=thời gian;何時=なんじ=mấy giờ;時計=とけい=đồng hồ|L2-04
分|PHÂN|phút; phần; hiểu|フン、ブン|わ(かる)|五分=ごふん=năm phút;半分=はんぶん=một nửa;分かる=わかる=hiểu|L2-04?
半|BÁN|nửa|ハン|なか(ば)|半=はん=rưỡi;三時半=さんじはん=ba giờ rưỡi;半分=はんぶん=một nửa|L2-04
午|NGỌ|buổi trưa|ゴ|—|午前=ごぜん=buổi sáng (trước 12 giờ trưa);午後=ごご=buổi chiều (sau 12 giờ trưa)|L2-04
前|TIỀN|trước|ゼン|まえ|前=まえ=phía trước;午前=ごぜん=buổi sáng;名前=なまえ=tên|L2-04
後|HẬU|sau|ゴ、コウ|うし(ろ)、あと|後ろ=うしろ=phía sau;午後=ごご=buổi chiều;後で=あとで=lát nữa, sau đó|L2-04
今|KIM|bây giờ|コン、キン|いま|今=いま=bây giờ;今日=きょう=hôm nay;今週=こんしゅう=tuần này|L2-04
月|NGUYỆT|mặt trăng; tháng|ゲツ、ガツ|つき|月曜日=げつようび=thứ hai;一月=いちがつ=tháng một;今月=こんげつ=tháng này|L2-05
火|HỎA|lửa|カ|ひ|火曜日=かようび=thứ ba;火=ひ=lửa;花火=はなび=pháo hoa|L2-05
水|THỦY|nước|スイ|みず|水曜日=すいようび=thứ tư;水=みず=nước;水道=すいどう=nước máy|L2-05
木|MỘC|cây, gỗ|モク、ボク|き|木曜日=もくようび=thứ năm;木=き=cái cây|L2-05
金|KIM|vàng; tiền|キン、コン|かね|金曜日=きんようび=thứ sáu;お金=おかね=tiền|L2-05
土|THỔ|đất|ド、ト|つち|土曜日=どようび=thứ bảy;土=つち=đất|L2-05
曜|DIỆU|ngày trong tuần|ヨウ|—|曜日=ようび=thứ (trong tuần);日曜日=にちようび=chủ nhật;何曜日=なんようび=thứ mấy|L2-05?
週|CHU|tuần|シュウ|—|今週=こんしゅう=tuần này;来週=らいしゅう=tuần sau;毎週=まいしゅう=mỗi tuần|L2-05?
年|NIÊN|năm|ネン|とし|今年=ことし=năm nay;来年=らいねん=năm sau;毎年=まいとし=mỗi năm|L2-05
休|HƯU|nghỉ|キュウ|やす(む)|休む=やすむ=nghỉ;休み=やすみ=ngày nghỉ;昼休み=ひるやすみ=nghỉ trưa|L2-07
間|GIAN|khoảng, giữa|カン、ケン|あいだ、ま|時間=じかん=thời gian;一週間=いっしゅうかん=một tuần;間=あいだ=khoảng giữa|L2-07
毎|MỖI|mỗi|マイ|—|毎日=まいにち=mỗi ngày;毎朝=まいあさ=mỗi sáng;毎晩=まいばん=mỗi tối|L2-07
行|HÀNH|đi|コウ、ギョウ|い(く)|行く=いく=đi;銀行=ぎんこう=ngân hàng;旅行=りょこう=du lịch|L2-08
来|LAI|đến|ライ|く(る)|来る=くる=đến;来週=らいしゅう=tuần sau;来年=らいねん=năm sau|L2-08
出|XUẤT|ra|シュツ|で(る)、だ(す)|出る=でる=ra, rời khỏi;出口=でぐち=lối ra;出す=だす=gửi, đưa ra|L2-08
入|NHẬP|vào|ニュウ|はい(る)、い(れる)|入る=はいる=vào;入口=いりぐち=lối vào;入れる=いれる=cho vào|L2-08
車|XA|xe|シャ|くるま|車=くるま=ô tô;電車=でんしゃ=tàu điện;自転車=じてんしゃ=xe đạp|L2-08
電|ĐIỆN|điện|デン|—|電車=でんしゃ=tàu điện;電話=でんわ=điện thoại;電気=でんき=điện, đèn|L2-08
駅|DỊCH|nhà ga|エキ|—|駅=えき=nhà ga;駅前=えきまえ=trước nhà ga|L2-08?
道|ĐẠO|đường|ドウ|みち|道=みち=con đường;水道=すいどう=nước máy|L2-08?
食|THỰC|ăn|ショク|た(べる)|食べる=たべる=ăn;食堂=しょくどう=nhà ăn;食べ物=たべもの=đồ ăn|L2-09
飲|ẨM|uống|イン|の(む)|飲む=のむ=uống;飲み物=のみもの=đồ uống|L2-09?
買|MÃI|mua|バイ|か(う)|買う=かう=mua;買い物=かいもの=việc mua sắm|L2-09?
見|KIẾN|nhìn, xem|ケン|み(る)|見る=みる=xem, nhìn;見せる=みせる=cho xem;花見=はなみ=ngắm hoa|L2-09
聞|VĂN|nghe; hỏi|ブン、モン|き(く)|聞く=きく=nghe, hỏi;新聞=しんぶん=báo giấy|L2-09
読|ĐỘC|đọc|ドク|よ(む)|読む=よむ=đọc|L2-09
書|THƯ|viết|ショ|か(く)|書く=かく=viết;辞書=じしょ=từ điển;図書館=としょかん=thư viện|L2-09
魚|NGƯ|cá|ギョ|さかな|魚=さかな=cá;金魚=きんぎょ=cá vàng|L2-09?
会|HỘI|gặp; hội họp|カイ|あ(う)|会う=あう=gặp;会社=かいしゃ=công ty|L2-10?
社|XÃ|công ty; xã hội|シャ|やしろ|会社=かいしゃ=công ty;会社員=かいしゃいん=nhân viên công ty;社長=しゃちょう=giám đốc|L2-10?
店|ĐIẾM|cửa hàng|テン|みせ|店=みせ=cửa hàng;店員=てんいん=nhân viên cửa hàng;喫茶店=きっさてん=quán cà phê|L2-10?
語|NGỮ|ngôn ngữ|ゴ|かた(る)|日本語=にほんご=tiếng Nhật;英語=えいご=tiếng Anh;何語=なにご=tiếng gì|L2-10
大|ĐẠI|to, lớn|ダイ、タイ|おお(きい)|大きい=おおきい=to, lớn;大学=だいがく=đại học;大人=おとな=người lớn|L2-12
小|TIỂU|nhỏ|ショウ|ちい(さい)、こ|小さい=ちいさい=nhỏ;小学校=しょうがっこう=trường tiểu học|L2-12
高|CAO|cao; đắt|コウ|たか(い)|高い=たかい=cao, đắt;高校=こうこう=trường cấp ba|L2-12
安|AN|rẻ; yên ổn|アン|やす(い)|安い=やすい=rẻ|L2-12?
新|TÂN|mới|シン|あたら(しい)|新しい=あたらしい=mới;新聞=しんぶん=báo giấy|L2-12?
古|CỔ|cũ|コ|ふる(い)|古い=ふるい=cũ|L2-12?
長|TRƯỜNG|dài; người đứng đầu|チョウ|なが(い)|長い=ながい=dài;社長=しゃちょう=giám đốc|L2-12
白|BẠCH|trắng|ハク|しろ、しろ(い)|白い=しろい=trắng;白=しろ=màu trắng|L2-12
多|ĐA|nhiều|タ|おお(い)|多い=おおい=nhiều|L2-13?
少|THIỂU|ít|ショウ|すこ(し)、すく(ない)|少し=すこし=một chút;少ない=すくない=ít|L2-13?
気|KHÍ|khí; tinh thần|キ、ケ|—|天気=てんき=thời tiết;元気=げんき=khỏe mạnh;電気=でんき=điện, đèn|L2-13
天|THIÊN|trời|テン|あめ、あま|天気=てんき=thời tiết;天ぷら=てんぷら=món tempura|L2-13
話|THOẠI|nói chuyện|ワ|はな(す)、はなし|話す=はなす=nói;電話=でんわ=điện thoại;話=はなし=câu chuyện|L2-14
言|NGÔN|nói|ゲン、ゴン|い(う)|言う=いう=nói;言葉=ことば=từ ngữ, lời nói|L2-14?
友|HỮU|bạn|ユウ|とも|友達=ともだち=bạn bè|L2-14
上|THƯỢNG|trên|ジョウ|うえ、あ(がる)|上=うえ=phía trên;上手=じょうず=giỏi|L2-15
下|HẠ|dưới|カ、ゲ|した、さ(がる)|下=した=phía dưới;下手=へた=kém;地下鉄=ちかてつ=tàu điện ngầm|L2-15
中|TRUNG|giữa, bên trong|チュウ|なか|中=なか=bên trong;中国=ちゅうごく=Trung Quốc;一日中=いちにちじゅう=suốt cả ngày|L2-15
外|NGOẠI|bên ngoài|ガイ、ゲ|そと、ほか|外=そと=bên ngoài;外国=がいこく=nước ngoài;外国人=がいこくじん=người nước ngoài|L2-15
右|HỮU|bên phải|ウ、ユウ|みぎ|右=みぎ=bên phải;右手=みぎて=tay phải|L2-15
左|TẢ|bên trái|サ|ひだり|左=ひだり=bên trái;左手=ひだりて=tay trái|L2-15
東|ĐÔNG|phía đông|トウ|ひがし|東=ひがし=phía đông;東京=とうきょう=Tokyo|L2-15
西|TÂY|phía tây|セイ、サイ|にし|西=にし=phía tây;西口=にしぐち=cửa tây|L2-15
南|NAM|phía nam|ナン|みなみ|南=みなみ=phía nam;南口=みなみぐち=cửa nam|L2-15
北|BẮC|phía bắc|ホク|きた|北=きた=phía bắc;北口=きたぐち=cửa bắc|L2-15
山|SƠN|núi|サン|やま|山=やま=núi;富士山=ふじさん=núi Phú Sĩ|L2-16
川|XUYÊN|sông|セン|かわ|川=かわ=sông|L2-16
田|ĐIỀN|ruộng lúa|デン|た|田中=たなか=Tanaka (họ người);山田=やまだ=Yamada (họ người)|L2-16?
花|HOA|hoa|カ|はな|花=はな=hoa;花見=はなみ=ngắm hoa;花火=はなび=pháo hoa|L2-16?
空|KHÔNG|bầu trời; trống|クウ|そら、あ(く)|空=そら=bầu trời;空港=くうこう=sân bay|L2-16?
雨|VŨ|mưa|ウ|あめ|雨=あめ=mưa;大雨=おおあめ=mưa to|L2-16
手|THỦ|tay|シュ|て|手=て=tay;上手=じょうず=giỏi;切手=きって=tem thư|L2-18?
足|TÚC|chân; đủ|ソク|あし、た(りる)|足=あし=chân|L2-18?
目|MỤC|mắt; thứ (thứ tự)|モク|め|目=め=mắt;一つ目=ひとつめ=cái thứ nhất|L2-18?
耳|NHĨ|tai|ジ|みみ|耳=みみ=tai|L2-18?
口|KHẨU|miệng; cửa|コウ|くち|口=くち=miệng;入口=いりぐち=lối vào;出口=でぐち=lối ra|L2-18?
立|LẬP|đứng|リツ|た(つ)|立つ=たつ=đứng|L2-18?
父|PHỤ|bố|フ|ちち|父=ちち=bố (của mình);お父さん=おとうさん=bố (của người khác)|L2-19
母|MẪU|mẹ|ボ|はは|母=はは=mẹ (của mình);お母さん=おかあさん=mẹ (của người khác)|L2-19
子|TỬ|con|シ、ス|こ|子ども=こども=trẻ con;女の子=おんなのこ=bé gái|L2-19
男|NAM|đàn ông|ダン、ナン|おとこ|男の人=おとこのひと=người đàn ông;男の子=おとこのこ=bé trai|L2-19
女|NỮ|phụ nữ|ジョ、ニョ|おんな|女の人=おんなのひと=người phụ nữ;女の子=おんなのこ=bé gái|L2-19
`;
