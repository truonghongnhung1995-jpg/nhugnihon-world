/* N5 chương 1: tự giới thiệu, chỉ đồ vật, số và giá, giờ, ngày tháng.
   Từ vựng: mã|chữ viết|cách đọc|romaji|nghĩa|từ loại|cấp độ|ví dụ|romaji|dịch|cách dùng|từ liên quan */
(() => {
const {q, g, lesson, test, vocab} = JP.n5;

vocab(`
#L2-01 @w-watashi @w-sensei @w-gakusei @w-ryuugakusei @w-hito @w-nihon @w-daigaku
n5-anata|あなた|あなた|anata|bạn, anh, chị|Đại từ|N5|あなたは {学生:がくせい}ですか。|anata wa gakusei desu ka.|Bạn là sinh viên à?|Người Nhật thường gọi tên + さん thay vì あなた.|
n5-namae|名前|なまえ|namae|tên|Danh từ|N5|お{名前:なまえ}は {何:なん}ですか。|onamae wa nan desu ka.|Tên bạn là gì?|Thêm お để hỏi tên người khác cho lịch sự.|
n5-kaishain|会社員|かいしゃいん|kaishain|nhân viên công ty|Danh từ|N5|{父:ちち}は {会社員:かいしゃいん}です。|chichi wa kaishain desu.|Bố tôi là nhân viên công ty.|Nghề nghiệp đứng trước です.|
n5-isha|医者|いしゃ|isha|bác sĩ|Danh từ|N5|あの {人:ひと}は {医者:いしゃ}です。|ano hito wa isha desu.|Người kia là bác sĩ.|Gọi bác sĩ của mình thì nói お{医者:いしゃ}さん.|
n5-tomodachi|友達|ともだち|tomodachi|bạn bè|Danh từ|N5|ランさんは {私:わたし}の {友達:ともだち}です。|ran san wa watashi no tomodachi desu.|Lan là bạn của tôi.|の nối người sở hữu với 友達.|
n5-kuni|国|くに|kuni|đất nước, quê|Danh từ|N5|お{国:くに}は どちらですか。|okuni wa dochira desu ka.|Quê bạn ở nước nào?|お{国:くに} là cách hỏi lịch sự.|
n5-betonamu|ベトナム|ベトナム|betonamu|Việt Nam|Danh từ|N5|ベトナムから {来:き}ました。|betonamu kara kimashita.|Tôi đến từ Việt Nam.|Thêm {人:じん} thành người Việt.|
n5-betonamujin|ベトナム人|ベトナムじん|betonamujin|người Việt Nam|Danh từ|N5|{私:わたし}は ベトナム{人:じん}です。|watashi wa betonamujin desu.|Tôi là người Việt Nam.|Tên nước + じん = người nước đó.|
n5-chuugoku|中国|ちゅうごく|chuugoku|Trung Quốc|Danh từ|N5|ワンさんは {中国:ちゅうごく}の {人:ひと}です。|wan san wa chuugoku no hito desu.|Anh Vương là người Trung Quốc.|Tên nước viết bằng Kanji.|
n5-amerika|アメリカ|アメリカ|amerika|nước Mỹ|Danh từ|N5|{先生:せんせい}は アメリカの {人:ひと}です。|sensei wa amerika no hito desu.|Thầy giáo là người Mỹ.|Tên nước phương Tây viết bằng Katakana.|
n5-kankoku|韓国|かんこく|kankoku|Hàn Quốc|Danh từ|N5|キムさんは {韓国:かんこく}から {来:き}ました。|kimu san wa kankoku kara kimashita.|Chị Kim đến từ Hàn Quốc.|Dùng với から{来:き}ました.|
n5-hai|はい|はい|hai|vâng, đúng|Thán từ|N5|はい、そうです。|hai, sou desu.|Vâng, đúng vậy.|Dùng để đồng ý hoặc xác nhận.|
n5-iie|いいえ|いいえ|iie|không|Thán từ|N5|いいえ、{違:ちが}います。|iie, chigaimasu.|Không, không phải.|Cũng dùng khi đáp lời cảm ơn.|

#L2-02 @w-hon @w-kasa @w-enpitsu @w-nooto @w-pen @w-tsukue @w-tokei @w-kamera @w-zasshi @w-gakkou
n5-kore|これ|これ|kore|cái này|Đại từ chỉ định|N5|これは {本:ほん}です。|kore wa hon desu.|Đây là quyển sách.|Vật ở gần người nói.|
n5-sore|それ|それ|sore|cái đó|Đại từ chỉ định|N5|それは {何:なん}ですか。|sore wa nan desu ka.|Cái đó là gì?|Vật ở gần người nghe.|
n5-are|あれ|あれ|are|cái kia|Đại từ chỉ định|N5|あれは {学校:がっこう}です。|are wa gakkou desu.|Kia là trường học.|Vật ở xa cả hai người.|
n5-kono|この|この|kono|... này|Liên thể từ|N5|この {本:ほん}は {私:わたし}のです。|kono hon wa watashi no desu.|Quyển sách này là của tôi.|Phải có danh từ theo sau.|
n5-sono|その|その|sono|... đó|Liên thể từ|N5|その かばんは {先生:せんせい}のです。|sono kaban wa sensei no desu.|Cái cặp đó là của thầy.|Phải có danh từ theo sau.|
n5-ano|あの|あの|ano|... kia|Liên thể từ|N5|あの {人:ひと}は {誰:だれ}ですか。|ano hito wa dare desu ka.|Người kia là ai?|Phải có danh từ theo sau.|
n5-nan|何|なん|nan|cái gì|Từ để hỏi|N5|これは {何:なん}ですか。|kore wa nan desu ka.|Đây là cái gì?|Đọc なん trước です và đếm; なに trong nhiều trường hợp khác.|
n5-dare|誰|だれ|dare|ai|Từ để hỏi|N5|{誰:だれ}の かさですか。|dare no kasa desu ka.|Ô của ai vậy?|Lịch sự hơn là どなた.|
n5-kaban|かばん|かばん|kaban|cặp, túi|Danh từ|N5|かばんの {中:なか}に {本:ほん}が あります。|kaban no naka ni hon ga arimasu.|Trong cặp có sách.|Thường viết bằng Hiragana.|
n5-isu|いす|いす|isu|cái ghế|Danh từ|N5|いすは あそこです。|isu wa asoko desu.|Ghế ở đằng kia.|Thường viết bằng Hiragana.|
n5-jisho|辞書|じしょ|jisho|từ điển|Danh từ|N5|これは {日本語:にほんご}の {辞書:じしょ}です。|kore wa nihongo no jisho desu.|Đây là từ điển tiếng Nhật.|の cho biết loại từ điển.|
n5-shinbun|新聞|しんぶん|shinbun|báo giấy|Danh từ|N5|それは {今日:きょう}の {新聞:しんぶん}です。|sore wa kyou no shinbun desu.|Đó là báo hôm nay.|Đếm báo dùng 部 hoặc 枚.|
n5-kagi|鍵|かぎ|kagi|chìa khóa|Danh từ|N5|これは {誰:だれ}の {鍵:かぎ}ですか。|kore wa dare no kagi desu ka.|Chìa khóa này của ai?|Khác かき (quả hồng).|

#L2-03 @w-roku @w-kyuu @w-hyaku @w-ginkou @w-toire @w-doko
n5-ichi|一|いち|ichi|một|Số từ|N5|{番号:ばんごう}は {一:いち}です。|bangou wa ichi desu.|Số là một.|Đếm số thứ tự, điện thoại.|
n5-ni|二|に|ni|hai|Số từ|N5|{二:に}かいに あります。|nikai ni arimasu.|Ở tầng hai.|かい dùng cho tầng.|
n5-san|三|さん|san|ba|Số từ|N5|{三:さん}ページを {見:み}て ください。|san peeji o mite kudasai.|Hãy xem trang ba.|Âm giống さん (anh, chị) nhưng khác nghĩa.|
n5-yon|四|よん|yon|bốn|Số từ|N5|{四:よん}かいです。|yonkai desu.|Là tầng bốn.|Còn đọc し, nhưng よん thường dùng hơn.|
n5-go|五|ご|go|năm (số 5)|Số từ|N5|{五:ご}にん います。|gonin imasu.|Có năm người.|にん đếm người.|
n5-nana|七|なな|nana|bảy|Số từ|N5|{七:なな}かいです。|nanakai desu.|Là tầng bảy.|Còn đọc しち trong giờ và tháng.|
n5-hachi|八|はち|hachi|tám|Số từ|N5|{八:はち}じに {行:い}きます。|hachiji ni ikimasu.|Tôi đi lúc tám giờ.|Đi với じ để nói giờ.|
n5-juu|十|じゅう|juu|mười|Số từ|N5|{十:じゅう}にん います。|juunin imasu.|Có mười người.|Ghép: じゅういち = 11.|
n5-sen|千|せん|sen|nghìn|Số từ|N5|これは {千円:せんえん}です。|kore wa sen en desu.|Cái này 1000 yên.|3000 đọc さんぜん, 8000 đọc はっせん.|
n5-man|一万|いちまん|ichiman|mười nghìn|Số từ|N5|{一万:いちまん}{円:えん} あります。|ichiman en arimasu.|Có mười nghìn yên.|Người Nhật đếm theo đơn vị vạn (まん).|
n5-en|円|えん|en|yên (tiền Nhật)|Danh từ|N5|この ペンは {百:ひゃく}{円:えん}です。|kono pen wa hyaku en desu.|Cây bút này 100 yên.|Đứng ngay sau số.|
n5-ikura|いくら|いくら|ikura|bao nhiêu tiền|Từ để hỏi|N5|これは いくらですか。|kore wa ikura desu ka.|Cái này bao nhiêu tiền?|Câu hỏi giá cơ bản khi mua sắm.|
n5-koko|ここ|ここ|koko|chỗ này|Đại từ chỉ nơi chốn|N5|ここは {教室:きょうしつ}です。|koko wa kyoushitsu desu.|Đây là lớp học.|Nơi gần người nói.|
n5-soko|そこ|そこ|soko|chỗ đó|Đại từ chỉ nơi chốn|N5|トイレは そこです。|toire wa soko desu.|Nhà vệ sinh ở đó.|Nơi gần người nghe.|
n5-asoko|あそこ|あそこ|asoko|chỗ kia|Đại từ chỉ nơi chốn|N5|{銀行:ぎんこう}は あそこです。|ginkou wa asoko desu.|Ngân hàng ở đằng kia.|Nơi xa cả hai người.|
n5-kyoushitsu|教室|きょうしつ|kyoushitsu|lớp học, phòng học|Danh từ|N5|{先生:せんせい}は {教室:きょうしつ}に います。|sensei wa kyoushitsu ni imasu.|Thầy đang ở lớp học.|室 nghĩa là phòng.|
n5-shokudou|食堂|しょくどう|shokudou|nhà ăn|Danh từ|N5|{食堂:しょくどう}は どこですか。|shokudou wa doko desu ka.|Nhà ăn ở đâu?|Nhà ăn ở trường, công ty.|
n5-uketsuke|受付|うけつけ|uketsuke|quầy tiếp tân|Danh từ|N4?|{受付:うけつけ}は ここです。|uketsuke wa koko desu.|Quầy tiếp tân ở đây.|Thấy ở bệnh viện, công ty.|

#L2-04 @w-jikan @w-yoru @w-kesa @w-byouin @w-toshokan @w-jugyou
n5-ima|今|いま|ima|bây giờ|Danh từ|N5|{今:いま} {何時:なんじ}ですか。|ima nanji desu ka.|Bây giờ mấy giờ?|Không cần trợ từ に.|
n5-han|半|はん|han|rưỡi, nửa|Danh từ|N5|{三時:さんじ}{半:はん}です。|sanji han desu.|Ba giờ rưỡi.|Đứng sau giờ.|
n5-asa|朝|あさ|asa|buổi sáng|Danh từ|N5|{朝:あさ} パンを {食:た}べます。|asa pan o tabemasu.|Buổi sáng tôi ăn bánh mì.|Thường không cần に.|
n5-hiru|昼|ひる|hiru|buổi trưa|Danh từ|N5|{昼:ひる}は {食堂:しょくどう}へ {行:い}きます。|hiru wa shokudou e ikimasu.|Buổi trưa tôi đến nhà ăn.|ひるごはん là bữa trưa.|
n5-ban|晩|ばん|ban|buổi tối|Danh từ|N5|{晩:ばん}は うちに います。|ban wa uchi ni imasu.|Buổi tối tôi ở nhà.|こんばん = tối nay.|
n5-gozen|午前|ごぜん|gozen|buổi sáng (trước 12 giờ)|Danh từ|N5|{午前:ごぜん} {九時:くじ}からです。|gozen kuji kara desu.|Từ 9 giờ sáng.|Đứng trước giờ.|
n5-gogo|午後|ごご|gogo|buổi chiều (sau 12 giờ)|Danh từ|N5|{午後:ごご} {五時:ごじ}まで {働:はたら}きます。|gogo goji made hatarakimasu.|Tôi làm đến 5 giờ chiều.|Đứng trước giờ.|
n5-shigoto|仕事|しごと|shigoto|công việc|Danh từ|N5|{仕事:しごと}は {九時:くじ}からです。|shigoto wa kuji kara desu.|Công việc bắt đầu từ 9 giờ.|しごとを します = làm việc.|
n5-yasumi|休み|やすみ|yasumi|ngày nghỉ, giờ nghỉ|Danh từ|N5|{休:やす}みは {日曜日:にちようび}です。|yasumi wa nichiyoubi desu.|Ngày nghỉ là chủ nhật.|ひるやすみ = nghỉ trưa.|
n5-hiruyasumi|昼休み|ひるやすみ|hiruyasumi|giờ nghỉ trưa|Danh từ|N5|{昼休:ひるやす}みは {十二時:じゅうにじ}からです。|hiruyasumi wa juuniji kara desu.|Nghỉ trưa từ 12 giờ.|Ghép ひる + やすみ.|
n5-kaigi|会議|かいぎ|kaigi|cuộc họp|Danh từ|N4?|{会議:かいぎ}は {三時:さんじ}までです。|kaigi wa sanji made desu.|Cuộc họp đến 3 giờ.|Dùng ở công sở.|
n5-yuubinkyoku|郵便局|ゆうびんきょく|yuubinkyoku|bưu điện|Danh từ|N5|{郵便局:ゆうびんきょく}は {九時:くじ}から {五時:ごじ}までです。|yuubinkyoku wa kuji kara goji made desu.|Bưu điện mở từ 9 đến 5 giờ.|きょく nghĩa là cục, sở.|

#L2-05 @w-kyou @w-rainen
n5-ashita|明日|あした|ashita|ngày mai|Danh từ|N5|{明日:あした}は {休:やす}みです。|ashita wa yasumi desu.|Ngày mai nghỉ.|Không cần trợ từ に.|
n5-kinou|昨日|きのう|kinou|hôm qua|Danh từ|N5|{昨日:きのう}は {雨:あめ}でした。|kinou wa ame deshita.|Hôm qua trời mưa.|Câu về quá khứ dùng でした.|
n5-getsuyoubi|月曜日|げつようび|getsuyoubi|thứ hai|Danh từ|N5|{今日:きょう}は {月曜日:げつようび}です。|kyou wa getsuyoubi desu.|Hôm nay là thứ hai.|月 là mặt trăng.|
n5-kayoubi|火曜日|かようび|kayoubi|thứ ba|Danh từ|N5|テストは {火曜日:かようび}です。|tesuto wa kayoubi desu.|Bài kiểm tra vào thứ ba.|火 là lửa.|
n5-suiyoubi|水曜日|すいようび|suiyoubi|thứ tư|Danh từ|N5|{水曜日:すいようび}に {会:あ}いましょう。|suiyoubi ni aimashou.|Thứ tư gặp nhé.|水 là nước.|
n5-mokuyoubi|木曜日|もくようび|mokuyoubi|thứ năm|Danh từ|N5|{木曜日:もくようび}は {忙:いそが}しいです。|mokuyoubi wa isogashii desu.|Thứ năm tôi bận.|木 là cây.|
n5-kinyoubi|金曜日|きんようび|kin'youbi|thứ sáu|Danh từ|N5|{金曜日:きんようび}の {晩:ばん}は ひまです。|kin'youbi no ban wa hima desu.|Tối thứ sáu tôi rảnh.|金 là vàng, tiền.|
n5-doyoubi|土曜日|どようび|doyoubi|thứ bảy|Danh từ|N5|{土曜日:どようび}に {行:い}きます。|doyoubi ni ikimasu.|Tôi đi vào thứ bảy.|土 là đất.|
n5-nichiyoubi|日曜日|にちようび|nichiyoubi|chủ nhật|Danh từ|N5|{日曜日:にちようび}は {休:やす}みです。|nichiyoubi wa yasumi desu.|Chủ nhật được nghỉ.|日 là mặt trời, ngày.|
n5-tanjoubi|誕生日|たんじょうび|tanjoubi|sinh nhật|Danh từ|N5|お{誕生日:たんじょうび}は いつですか。|otanjoubi wa itsu desu ka.|Sinh nhật bạn khi nào?|Chúc mừng: お{誕生日:たんじょうび} おめでとう.|
n5-itsu|いつ|いつ|itsu|khi nào|Từ để hỏi|N5|テストは いつですか。|tesuto wa itsu desu ka.|Bài kiểm tra khi nào?|Không đi với trợ từ に.|
n5-konshuu|今週|こんしゅう|konshuu|tuần này|Danh từ|N5|{今週:こんしゅう}は {忙:いそが}しいです。|konshuu wa isogashii desu.|Tuần này tôi bận.|こん nghĩa là này, nay.|
n5-raishuu|来週|らいしゅう|raishuu|tuần sau|Danh từ|N5|{来週:らいしゅう} {旅行:りょこう}に {行:い}きます。|raishuu ryokou ni ikimasu.|Tuần sau tôi đi du lịch.|らい nghĩa là sắp tới.|
n5-kongetsu|今月|こんげつ|kongetsu|tháng này|Danh từ|N5|{今月:こんげつ}は {七月:しちがつ}です。|kongetsu wa shichigatsu desu.|Tháng này là tháng bảy.|Tháng đọc là số + がつ.|
n5-kotoshi|今年|ことし|kotoshi|năm nay|Danh từ|N5|{今年:ことし} {日本:にほん}へ {行:い}きます。|kotoshi nihon e ikimasu.|Năm nay tôi đi Nhật.|Đọc đặc biệt, không đọc こんねん.|
`);

g("wa-desu", "L2-01", "A は B です", "A là B", ["N1 は N2 です"],
  "**は** (viết は, đọc **wa**) nêu chủ đề của câu. **です** đứng cuối, làm câu lịch sự.",
  ["{私:わたし}は {学生:がくせい}です。|watashi wa gakusei desu.|Tôi là sinh viên.", "{父:ちち}は {医者:いしゃ}です。|chichi wa isha desu.|Bố tôi là bác sĩ."],
  [q("Chọn trợ từ đúng", "{私:わたし}＿ ベトナム{人:じん}です。", "は", "を", "へ", "は đánh dấu chủ đề “tôi”."),
   q("Câu nào đúng: “Lan là giáo viên”?", "", "ランさんは {先生:せんせい}です。", "ランさんです は {先生:せんせい}。", "{先生:せんせい}は です ランさん。", "Thứ tự: chủ đề + は + danh từ + です.")],
  "Trợ từ này viết bằng chữ は nhưng đọc là **wa**.");
g("ja-arimasen", "L2-01", "A は B じゃありません", "A không phải là B", ["N1 は N2 じゃ ありません", "N1 は N2 では ありません (trang trọng)"],
  "Phủ định của です là **じゃありません** (nói) hoặc **ではありません** (trang trọng, viết).",
  ["{私:わたし}は {先生:せんせい}じゃ ありません。|watashi wa sensei ja arimasen.|Tôi không phải giáo viên."],
  [q("Chọn dạng phủ định", "あの {人:ひと}は {学生:がくせい}＿。", "じゃ ありません", "でした", "ですか", "じゃありません nghĩa là “không phải”."),
   q("Trả lời “Không, tôi không phải bác sĩ”", "{医者:いしゃ}ですか。", "いいえ、{医者:いしゃ}じゃ ありません。", "はい、{医者:いしゃ}じゃ ありません。", "いいえ、{医者:いしゃ}です。", "いいえ đi với câu phủ định.")]);
g("ka", "L2-01", "〜ですか", "Câu hỏi", ["Câu + か。"],
  "Thêm **か** vào cuối câu để hỏi. Không cần đổi thứ tự từ. Câu hỏi thường kết thúc bằng dấu 。.",
  ["{学生:がくせい}ですか。|gakusei desu ka.|Bạn là sinh viên phải không?", "はい、そうです。|hai, sou desu.|Vâng, đúng vậy."],
  [q("Điền vào chỗ trống để thành câu hỏi", "{先生:せんせい}です＿。", "か", "ね", "の", "か biến câu thành câu hỏi."),
   q("Đáp án “vâng, đúng thế” là", "", "はい、そうです。", "いいえ、そうです。", "はい、{違:ちが}います。", "そうです xác nhận đúng.")]);
g("no", "L2-01", "N1 の N2", "N2 của N1 / thuộc N1", ["N1 の N2"],
  "**の** nối hai danh từ: sở hữu, nguồn gốc, nơi làm việc, loại.",
  ["{私:わたし}の {名前:なまえ}は ランです。|watashi no namae wa ran desu.|Tên tôi là Lan.", "{日本語:にほんご}の {先生:せんせい}です。|nihongo no sensei desu.|Giáo viên tiếng Nhật."],
  [q("Chọn trợ từ", "これは {私:わたし}＿ {本:ほん}です。", "の", "は", "か", "の chỉ sở hữu."),
   q("“Sinh viên đại học” là", "", "{大学:だいがく}の {学生:がくせい}", "{学生:がくせい}の {大学:だいがく}", "{大学:だいがく}は {学生:がくせい}", "Danh từ bổ nghĩa đứng trước の.")]);
g("mo", "L2-01", "N も", "N cũng", ["N も 〜です"],
  "**も** thay cho は khi điều vừa nói cũng đúng với chủ đề mới.",
  ["{私:わたし}も {学生:がくせい}です。|watashi mo gakusei desu.|Tôi cũng là sinh viên."],
  [q("Chọn trợ từ", "ランさんは ベトナム{人:じん}です。ミンさん＿ ベトナム{人:じん}です。", "も", "の", "を", "Minh cũng là người Việt."),
   q("も thay cho trợ từ nào ở đây?", "{私:わたし}も {行:い}きます。", "は", "の", "か", "も thay は (hoặc が).")]);

g("kore-sore", "L2-02", "これ・それ・あれ", "cái này, cái đó, cái kia", ["これ／それ／あれ は N です"],
  "**これ**: gần người nói. **それ**: gần người nghe. **あれ**: xa cả hai. Từ để hỏi: **どれ** (cái nào).",
  ["これは {辞書:じしょ}です。|kore wa jisho desu.|Đây là từ điển.", "あれは {何:なん}ですか。|are wa nan desu ka.|Kia là cái gì?"],
  [q("Vật ở xa cả hai người", "＿は {学校:がっこう}です。", "あれ", "これ", "それ", "あれ chỉ vật xa cả hai."),
   q("Người nghe đang cầm một vật. Bạn hỏi:", "", "それは {何:なん}ですか。", "これは {何:なん}ですか。", "あれは {何:なん}ですか。", "それ chỉ vật gần người nghe.")]);
g("kono-sono", "L2-02", "この・その・あの N", "N này, N đó, N kia", ["この／その／あの + N"],
  "Khác これ, các từ **この・その・あの** phải đi liền với danh từ. Từ để hỏi: **どの**.",
  ["この かばんは {私:わたし}のです。|kono kaban wa watashi no desu.|Cái cặp này là của tôi."],
  [q("Chọn từ đúng", "＿ {本:ほん}は {先生:せんせい}のです。", "この", "これ", "ここ", "Đứng trước danh từ phải dùng この."),
   q("Chọn câu đúng", "", "あの {人:ひと}は {誰:だれ}ですか。", "あれ {人:ひと}は {誰:だれ}ですか。", "あそこ {人:ひと}は {誰:だれ}ですか。", "あの + danh từ.")]);
g("nan-dare", "L2-02", "{何:なん}・{誰:だれ}", "cái gì, ai", ["N は {何:なん}ですか", "N は {誰:だれ}ですか", "{誰:だれ}の N"],
  "Từ để hỏi nằm đúng vị trí của câu trả lời, cuối câu thêm か.",
  ["それは {何:なん}ですか。|sore wa nan desu ka.|Đó là cái gì?", "{誰:だれ}の {鍵:かぎ}ですか。|dare no kagi desu ka.|Chìa khóa của ai?"],
  [q("Hỏi “Người kia là ai?”", "あの {人:ひと}は ＿ですか。", "{誰:だれ}", "{何:なん}", "どこ", "{誰:だれ} dùng cho người."),
   q("Câu trả lời phù hợp", "これは {誰:だれ}の かさですか。", "{私:わたし}のです。", "かさです。", "そこです。", "Câu hỏi hỏi chủ sở hữu.")]);

g("koko-soko", "L2-03", "ここ・そこ・あそこ・どこ", "chỗ này, chỗ đó, chỗ kia, ở đâu", ["N は ここ／そこ／あそこ です", "N は どこですか"],
  "Dùng để nói vị trí của nơi hoặc vật. Lịch sự hơn: こちら・そちら・あちら・どちら.",
  ["{食堂:しょくどう}は どこですか。|shokudou wa doko desu ka.|Nhà ăn ở đâu?", "トイレは あそこです。|toire wa asoko desu.|Nhà vệ sinh ở đằng kia."],
  [q("Hỏi vị trí ngân hàng", "{銀行:ぎんこう}は ＿ですか。", "どこ", "{誰:だれ}", "いくら", "どこ hỏi nơi chốn."),
   q("Chỉ chỗ mình đang đứng", "", "ここ", "そこ", "あそこ", "ここ là chỗ gần người nói.")]);
g("ikura", "L2-03", "いくらですか", "bao nhiêu tiền", ["N は いくらですか", "N は (số){円:えん}です"],
  "Chú ý biến âm: 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく, 3000 さんぜん, 8000 はっせん.",
  ["この {時計:とけい}は いくらですか。|kono tokei wa ikura desu ka.|Cái đồng hồ này bao nhiêu?", "{三千:さんぜん}{円:えん}です。|sanzen en desu.|3000 yên."],
  [q("“300 yên” đọc là", "", "さんびゃくえん", "さんひゃくえん", "さんぴゃくえん", "300 biến âm thành さんびゃく."),
   q("Hỏi giá", "これは ＿ですか。", "いくら", "どこ", "{誰:だれ}", "いくら hỏi giá.")]);

g("ji-fun", "L2-04", "〜{時:じ} 〜{分:ふん}", "... giờ ... phút", ["(số){時:じ} (số){分:ふん／ぷん}", "{三時:さんじ}{半:はん}"],
  "Đọc đặc biệt: 4 giờ **よじ**, 7 giờ **しちじ**, 9 giờ **くじ**. Phút: いっぷん, にふん, さんぷん, じゅっぷん.",
  ["{今:いま} {四時:よじ}です。|ima yoji desu.|Bây giờ 4 giờ.", "{九時:くじ}{半:はん}です。|kuji han desu.|9 giờ rưỡi."],
  [q("“4 giờ” đọc là", "{四時:よじ}", "よじ", "よんじ", "しじ", "4 giờ đọc よじ."),
   q("“9 giờ” đọc là", "", "くじ", "きゅうじ", "ここのじ", "9 giờ đọc くじ."),
   q("Hỏi “Bây giờ mấy giờ?”", "", "{今:いま} {何時:なんじ}ですか。", "{今:いま} いくらですか。", "{今:いま} どこですか。", "{何時:なんじ} là mấy giờ.")]);
g("kara-made", "L2-04", "〜から 〜まで", "từ ... đến ...", ["(giờ/nơi) から (giờ/nơi) まで"],
  "**から** là điểm bắt đầu, **まで** là điểm kết thúc. Có thể dùng riêng từng cái.",
  ["{授業:じゅぎょう}は {九時:くじ}から {三時:さんじ}までです。|jugyou wa kuji kara sanji made desu.|Giờ học từ 9 đến 3 giờ."],
  [q("Chọn trợ từ", "{仕事:しごと}は {八時:はちじ}＿です。(bắt đầu từ 8 giờ)", "から", "まで", "の", "から = từ."),
   q("Chọn trợ từ", "{図書館:としょかん}は {六時:ろくじ}＿です。(mở đến 6 giờ)", "まで", "から", "も", "まで = đến.")]);

g("date", "L2-05", "ngày, tháng, thứ", "nói ngày tháng và thứ", ["(số){月:がつ} (số){日:にち}", "{何曜日:なんようび}ですか"],
  "Tháng: số + がつ (4 しがつ, 7 しちがつ, 9 くがつ). Ngày 1–10 đọc riêng: ついたち, ふつか, みっか, よっか, いつか, むいか, なのか, ようか, ここのか, とおか. Ngày 20: はつか.",
  ["{今日:きょう}は {四月:しがつ} {一日:ついたち}です。|kyou wa shigatsu tsuitachi desu.|Hôm nay ngày 1 tháng 4.", "{今日:きょう}は {何曜日:なんようび}ですか。|kyou wa nan'youbi desu ka.|Hôm nay thứ mấy?"],
  [q("“Tháng 4” đọc là", "{四月:しがつ}", "しがつ", "よんがつ", "よがつ", "Tháng 4 đọc しがつ."),
   q("“Ngày mùng 1” đọc là", "{一日:ついたち}", "ついたち", "いちにち (khi là mùng 1)", "ひとか", "Mùng 1 đọc ついたち."),
   q("“Ngày 20” đọc là", "{二十日:はつか}", "はつか", "にじゅうか", "ふつか", "Ngày 20 đọc はつか; ふつか là mùng 2.")]);
g("deshita", "L2-05", "〜でした・じゃありませんでした", "đã là, đã không phải là", ["N でした", "N じゃ ありませんでした"],
  "Quá khứ của です là **でした**; phủ định quá khứ là **じゃありませんでした**.",
  ["{昨日:きのう}は {休:やす}みでした。|kinou wa yasumi deshita.|Hôm qua là ngày nghỉ.", "{雨:あめ}じゃ ありませんでした。|ame ja arimasen deshita.|Đã không mưa."],
  [q("Chọn đuôi câu", "{昨日:きのう}は {日曜日:にちようび}＿。", "でした", "です", "じゃ ありません", "Hôm qua là quá khứ."),
   q("“Đã không phải là ngày nghỉ”", "", "{休:やす}みじゃ ありませんでした。", "{休:やす}みでした。", "{休:やす}みじゃ ありません。", "Cần cả phủ định và quá khứ.")]);

lesson("L2-01", "c2-1", "Tự giới thiệu", ["Giới thiệu tên, quốc tịch, nghề nghiệp", "Hỏi và trả lời câu A là B"], "L1-26",
  "Bài đầu tiên của N5: giới thiệu bản thân. Bạn sẽ học khung câu quan trọng nhất của tiếng Nhật: **A は B です**.",
  [["A", "はじめまして。{私:わたし}は ランです。", "Rất vui được gặp. Tôi là Lan."], ["B", "はじめまして。{田中:たなか}です。ランさんは {学生:がくせい}ですか。", "Rất vui được gặp. Tôi là Tanaka. Lan là sinh viên à?"], ["A", "はい、{学生:がくせい}です。ベトナムから {来:き}ました。", "Vâng, tôi là sinh viên. Tôi đến từ Việt Nam."]],
  "Khi tự giới thiệu, không thêm さん sau tên của chính mình.",
  [q("Trong hội thoại, Lan làm gì?", "", "Sinh viên", "Giáo viên", "Bác sĩ", "Lan nói はい、がくせいです."), q("Lan đến từ đâu?", "", "Việt Nam", "Hàn Quốc", "Mỹ", "ベトナムから きました.")]);
lesson("L2-02", "c2-1", "Đây là gì? Của ai?", ["Chỉ đồ vật bằng これ・それ・あれ", "Hỏi vật gì, của ai"], "L2-01",
  "Học cách chỉ vào đồ vật và hỏi về chúng.",
  [["A", "これは {何:なん}ですか。", "Cái này là gì?"], ["B", "それは {辞書:じしょ}です。", "Đó là từ điển."], ["A", "{誰:だれ}の {辞書:じしょ}ですか。", "Từ điển của ai?"], ["B", "{先生:せんせい}のです。", "Của thầy giáo."]],
  "Khi đã rõ đang nói về vật gì, có thể bỏ danh từ sau の: {先生:せんせい}のです.",
  [q("Vật được hỏi là gì?", "", "Từ điển", "Cái cặp", "Tờ báo", "それは じしょです."), q("Nó của ai?", "", "Của thầy giáo", "Của người A", "Của bạn", "せんせいのです.")]);
lesson("L2-03", "c2-1", "Số đếm, giá tiền, nơi chốn", ["Đếm đến hàng vạn", "Hỏi giá và hỏi đường đơn giản"], "L2-02",
  "Số đếm dùng ở khắp nơi: giá tiền, số điện thoại, số tầng.",
  [["A", "すみません、トイレは どこですか。", "Xin lỗi, nhà vệ sinh ở đâu?"], ["B", "あそこです。", "Ở đằng kia."], ["A", "この ペンは いくらですか。", "Cây bút này bao nhiêu?"], ["B", "{二百:にひゃく}{円:えん}です。", "200 yên."]],
  "Tiếng Nhật đếm theo vạn: 10.000 là いちまん, không phải じゅうせん.",
  [q("Người A hỏi đường đến đâu?", "", "Nhà vệ sinh", "Ngân hàng", "Nhà ăn", "トイレは どこですか."), q("Cây bút giá bao nhiêu?", "", "200 yên", "100 yên", "2000 yên", "にひゃくえん.")]);
lesson("L2-04", "c2-1", "Giờ giấc", ["Nói giờ phút", "Nói thời gian bắt đầu và kết thúc"], "L2-03",
  "Học cách nói giờ và khoảng thời gian bằng **から** và **まで**.",
  [["A", "{今:いま} {何時:なんじ}ですか。", "Bây giờ mấy giờ?"], ["B", "{四時:よじ}{半:はん}です。", "4 giờ rưỡi."], ["A", "{図書館:としょかん}は {何時:なんじ}までですか。", "Thư viện mở đến mấy giờ?"], ["B", "{六時:ろくじ}までです。", "Đến 6 giờ."]],
  "Nhớ ba cách đọc đặc biệt: よじ (4 giờ), しちじ (7 giờ), くじ (9 giờ).",
  [q("Bây giờ là mấy giờ?", "", "4 giờ rưỡi", "4 giờ", "6 giờ", "よじはん."), q("Thư viện mở đến mấy giờ?", "", "6 giờ", "4 giờ", "7 giờ", "ろくじまで.")]);
lesson("L2-05", "c2-1", "Ngày, thứ, tháng", ["Nói thứ trong tuần và ngày tháng", "Dùng でした cho quá khứ"], "L2-04",
  "Hỏi ngày tháng, sinh nhật và nói về hôm qua.",
  [["A", "お{誕生日:たんじょうび}は いつですか。", "Sinh nhật bạn khi nào?"], ["B", "{七月:しちがつ} {七日:なのか}です。", "Ngày 7 tháng 7."], ["A", "{昨日:きのう}でしたね。おめでとう。", "Là hôm qua nhỉ. Chúc mừng."]],
  "Tên các thứ ghép từ: mặt trăng, lửa, nước, cây, vàng, đất, mặt trời + ようび.",
  [q("Sinh nhật của B là", "", "Ngày 7 tháng 7", "Ngày 1 tháng 7", "Ngày 7 tháng 4", "しちがつ なのか."), q("Sinh nhật đó là", "", "Hôm qua", "Hôm nay", "Ngày mai", "きのうでしたね.")]);
test("L2-06", "c2-1", "Kiểm tra chương 1", "L2-05", ["L2-01", "L2-02", "L2-03", "L2-04", "L2-05"], 30, "30 câu về chữ Hán, từ vựng, ngữ pháp của năm bài đầu N5. Cần đạt 85%.");
})();
