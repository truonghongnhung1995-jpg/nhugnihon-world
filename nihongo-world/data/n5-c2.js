/* N5 chương 2: động từ thể ます, đi lại, ăn uống và mua sắm, rủ rê. */
(() => {
const {q, g, lesson, test, vocab} = JP.n5;

vocab(`
#L2-07
n5-okiru|起きる|おきる|okiru|thức dậy|Động từ nhóm 2|N5|{毎朝:まいあさ} {六時:ろくじ}に {起:お}きます。|maiasa rokuji ni okimasu.|Mỗi sáng tôi dậy lúc 6 giờ.|Thể lịch sự: おきます.|
n5-neru|寝る|ねる|neru|đi ngủ|Động từ nhóm 2|N5|{十一時:じゅういちじ}に {寝:ね}ます。|juuichiji ni nemasu.|Tôi ngủ lúc 11 giờ.|Thể lịch sự: ねます.|
n5-hataraku|働く|はたらく|hataraku|làm việc|Động từ nhóm 1|N5|{銀行:ぎんこう}で {働:はたら}きます。|ginkou de hatarakimasu.|Tôi làm việc ở ngân hàng.|Nơi làm việc đi với で.|
n5-benkyousuru|勉強する|べんきょうする|benkyou suru|học|Động từ nhóm 3|N5|{毎晩:まいばん} {日本語:にほんご}を {勉強:べんきょう}します。|maiban nihongo o benkyou shimasu.|Mỗi tối tôi học tiếng Nhật.|Danh từ べんきょう + する.|
n5-yasumu|休む|やすむ|yasumu|nghỉ ngơi, nghỉ|Động từ nhóm 1|N5|{日曜日:にちようび}は {休:やす}みます。|nichiyoubi wa yasumimasu.|Chủ nhật tôi nghỉ.|Cũng dùng cho nghỉ học, nghỉ làm.|
n5-owaru|終わる|おわる|owaru|kết thúc|Động từ nhóm 1|N5|{授業:じゅぎょう}は {三時:さんじ}に {終:お}わります。|jugyou wa sanji ni owarimasu.|Giờ học kết thúc lúc 3 giờ.|Mốc thời gian đi với に.|
n5-hajimaru|始まる|はじまる|hajimaru|bắt đầu|Động từ nhóm 1|N5|テストは {九時:くじ}に {始:はじ}まります。|tesuto wa kuji ni hajimarimasu.|Bài kiểm tra bắt đầu lúc 9 giờ.|Dùng khi việc tự bắt đầu.|
n5-maiasa|毎朝|まいあさ|maiasa|mỗi sáng|Danh từ|N5|{毎朝:まいあさ} コーヒーを {飲:の}みます。|maiasa koohii o nomimasu.|Mỗi sáng tôi uống cà phê.|Không cần に.|
n5-maiban|毎晩|まいばん|maiban|mỗi tối|Danh từ|N5|{毎晩:まいばん} {本:ほん}を {読:よ}みます。|maiban hon o yomimasu.|Mỗi tối tôi đọc sách.|Không cần に.|
n5-mainichi|毎日|まいにち|mainichi|mỗi ngày|Danh từ|N5|{毎日:まいにち} {勉強:べんきょう}します。|mainichi benkyou shimasu.|Tôi học mỗi ngày.|Không cần に.|
n5-itsumo|いつも|いつも|itsumo|luôn luôn|Phó từ|N5|いつも {七時:しちじ}に {起:お}きます。|itsumo shichiji ni okimasu.|Tôi luôn dậy lúc 7 giờ.|Đứng trước động từ.|
n5-tokidoki|時々|ときどき|tokidoki|thỉnh thoảng|Phó từ|N5|{時々:ときどき} {映画:えいが}を {見:み}ます。|tokidoki eiga o mimasu.|Thỉnh thoảng tôi xem phim.|Chỉ tần suất.|

#L2-08 @w-eki @w-basu @w-takushii @w-kuruma @w-ryokou
n5-iku|行く|いく|iku|đi|Động từ nhóm 1|N5|{学校:がっこう}へ {行:い}きます。|gakkou e ikimasu.|Tôi đến trường.|Nơi đến đi với へ hoặc に.|
n5-kuru|来る|くる|kuru|đến|Động từ nhóm 3|N5|{友達:ともだち}が うちへ {来:き}ます。|tomodachi ga uchi e kimasu.|Bạn đến nhà tôi.|Thể lịch sự đọc きます.|
n5-kaeru|帰る|かえる|kaeru|về (nhà, quê)|Động từ nhóm 1|N5|{六時:ろくじ}に うちへ {帰:かえ}ります。|rokuji ni uchi e kaerimasu.|Tôi về nhà lúc 6 giờ.|Nhóm 1 dù tận cùng là る.|
n5-densha|電車|でんしゃ|densha|tàu điện|Danh từ|N5|{電車:でんしゃ}で {会社:かいしゃ}へ {行:い}きます。|densha de kaisha e ikimasu.|Tôi đi làm bằng tàu điện.|Phương tiện đi với で.|
n5-jitensha|自転車|じてんしゃ|jitensha|xe đạp|Danh từ|N5|{自転車:じてんしゃ}で {行:い}きます。|jitensha de ikimasu.|Tôi đi bằng xe đạp.|Đếm xe dùng 台.|
n5-hikouki|飛行機|ひこうき|hikouki|máy bay|Danh từ|N5|{飛行機:ひこうき}で {日本:にほん}へ {行:い}きます。|hikouki de nihon e ikimasu.|Tôi đi Nhật bằng máy bay.|ひこう = bay.|
n5-chikatetsu|地下鉄|ちかてつ|chikatetsu|tàu điện ngầm|Danh từ|N5|{地下鉄:ちかてつ}で {帰:かえ}ります。|chikatetsu de kaerimasu.|Tôi về bằng tàu điện ngầm.|ちか = dưới đất.|
n5-aruite|歩いて|あるいて|aruite|đi bộ|Phó từ|N5|{歩:ある}いて {駅:えき}へ {行:い}きます。|aruite eki e ikimasu.|Tôi đi bộ ra ga.|Không đi với で.|
n5-uchi|家|うち|uchi|nhà (của mình)|Danh từ|N5|{今日:きょう}は {家:うち}に います。|kyou wa uchi ni imasu.|Hôm nay tôi ở nhà.|Cũng đọc いえ (ngôi nhà).|
n5-isshoni|一緒に|いっしょに|isshoni|cùng nhau|Phó từ|N5|{一緒:いっしょ}に {帰:かえ}りましょう。|issho ni kaerimashou.|Cùng về nhé.|Thường đi sau と.|
n5-hitoride|一人で|ひとりで|hitori de|một mình|Phó từ|N5|{一人:ひとり}で {旅行:りょこう}します。|hitori de ryokou shimasu.|Tôi đi du lịch một mình.|で chỉ cách thức.|

#L2-09 @w-pan @w-gohan @w-niku @w-sakana @w-tamago @w-mizu @w-ocha @w-gyuunyuu @w-koohii @w-depaato
n5-taberu|食べる|たべる|taberu|ăn|Động từ nhóm 2|N5|{朝:あさ}ごはんを {食:た}べます。|asagohan o tabemasu.|Tôi ăn sáng.|Đối tượng đi với を.|
n5-nomu|飲む|のむ|nomu|uống|Động từ nhóm 1|N5|{水:みず}を {飲:の}みます。|mizu o nomimasu.|Tôi uống nước.|Uống thuốc cũng dùng のむ.|
n5-kau|買う|かう|kau|mua|Động từ nhóm 1|N5|デパートで かばんを {買:か}います。|depaato de kaban o kaimasu.|Tôi mua cặp ở trung tâm thương mại.|Nơi mua đi với で.|
n5-miru|見る|みる|miru|xem, nhìn|Động từ nhóm 2|N5|テレビを {見:み}ます。|terebi o mimasu.|Tôi xem tivi.|Dùng cho phim, tivi, tranh.|
n5-kiku|聞く|きく|kiku|nghe, hỏi|Động từ nhóm 1|N5|{音楽:おんがく}を {聞:き}きます。|ongaku o kikimasu.|Tôi nghe nhạc.|Hỏi ai thì dùng に.|
n5-yomu|読む|よむ|yomu|đọc|Động từ nhóm 1|N5|{新聞:しんぶん}を {読:よ}みます。|shinbun o yomimasu.|Tôi đọc báo.|Đối tượng đi với を.|
n5-kaku|書く|かく|kaku|viết, vẽ|Động từ nhóm 1|N5|{手紙:てがみ}を {書:か}きます。|tegami o kakimasu.|Tôi viết thư.|Dụng cụ viết đi với で.|
n5-eiga|映画|えいが|eiga|phim (điện ảnh)|Danh từ|N5|{日本:にほん}の {映画:えいが}を {見:み}ます。|nihon no eiga o mimasu.|Tôi xem phim Nhật.|えいがかん = rạp phim.|
n5-ongaku|音楽|おんがく|ongaku|âm nhạc|Danh từ|N5|{音楽:おんがく}を {聞:き}きます。|ongaku o kikimasu.|Tôi nghe nhạc.|おと = âm thanh.|
n5-kudamono|果物|くだもの|kudamono|hoa quả|Danh từ|N5|{果物:くだもの}を {食:た}べます。|kudamono o tabemasu.|Tôi ăn hoa quả.|Cách đọc đặc biệt.|
n5-yasai|野菜|やさい|yasai|rau|Danh từ|N5|{野菜:やさい}を {買:か}います。|yasai o kaimasu.|Tôi mua rau.|Rau củ nói chung.|
n5-suupaa|スーパー|スーパー|suupaa|siêu thị|Danh từ|N5|スーパーで {卵:たまご}を {買:か}います。|suupaa de tamago o kaimasu.|Tôi mua trứng ở siêu thị.|Rút gọn của "supermarket".|

#L2-10 @w-resutoran @w-paatii @w-sanpo @w-shashin @w-meeru
n5-au|会う|あう|au|gặp|Động từ nhóm 1|N5|{駅:えき}で {友達:ともだち}に {会:あ}います。|eki de tomodachi ni aimasu.|Tôi gặp bạn ở ga.|Người được gặp đi với に.|
n5-kaisha|会社|かいしゃ|kaisha|công ty|Danh từ|N5|{会社:かいしゃ}は {東京:とうきょう}に あります。|kaisha wa toukyou ni arimasu.|Công ty ở Tokyo.|かいしゃいん = nhân viên.|
n5-mise|店|みせ|mise|cửa hàng, quán|Danh từ|N5|あの {店:みせ}は {安:やす}いです。|ano mise wa yasui desu.|Quán kia rẻ.|てんいん = nhân viên cửa hàng.|
n5-kissaten|喫茶店|きっさてん|kissaten|quán cà phê|Danh từ|N5|{喫茶店:きっさてん}で コーヒーを {飲:の}みましょう。|kissaten de koohii o nomimashou.|Uống cà phê ở quán nhé.|Quán nước kiểu truyền thống.|
n5-kouen|公園|こうえん|kouen|công viên|Danh từ|N5|{公園:こうえん}を {散歩:さんぽ}します。|kouen o sanpo shimasu.|Tôi đi dạo trong công viên.|Nơi đi qua dùng を.|
n5-nihongo|日本語|にほんご|nihongo|tiếng Nhật|Danh từ|N5|{日本語:にほんご}で {話:はな}しましょう。|nihongo de hanashimashou.|Hãy nói bằng tiếng Nhật.|Tên nước + ご = tiếng nước đó.|
n5-eigo|英語|えいご|eigo|tiếng Anh|Danh từ|N5|{英語:えいご}の {本:ほん}を {読:よ}みます。|eigo no hon o yomimasu.|Tôi đọc sách tiếng Anh.|ご = ngôn ngữ.|
n5-tegami|手紙|てがみ|tegami|bức thư|Danh từ|N5|{母:はは}に {手紙:てがみ}を {書:か}きます。|haha ni tegami o kakimasu.|Tôi viết thư cho mẹ.|Người nhận đi với に.|
n5-shuumatsu|週末|しゅうまつ|shuumatsu|cuối tuần|Danh từ|N5|{週末:しゅうまつ} {何:なに}を しますか。|shuumatsu nani o shimasu ka.|Cuối tuần bạn làm gì?|まつ = cuối.|
n5-asobu|遊ぶ|あそぶ|asobu|chơi, đi chơi|Động từ nhóm 1|N5|{公園:こうえん}で {遊:あそ}びます。|kouen de asobimasu.|Tôi chơi ở công viên.|Người lớn đi chơi cũng dùng được.|
`);

g("masu", "L2-07", "〜ます・〜ません", "thể lịch sự: làm / không làm", ["V ます", "V ません"],
  "**ます** diễn tả thói quen hoặc việc sẽ làm. Phủ định là **ません**. Câu hỏi thêm か.",
  ["{毎朝:まいあさ} {起:お}きます。|maiasa okimasu.|Mỗi sáng tôi thức dậy.", "{日曜日:にちようび}は {働:はたら}きません。|nichiyoubi wa hatarakimasen.|Chủ nhật tôi không làm việc."],
  [q("Chọn dạng phủ định", "{起:お}きます", "{起:お}きません", "{起:お}きました", "{起:お}きますか", "Phủ định: ません."),
   q("“Bạn có học không?”", "", "{勉強:べんきょう}しますか。", "{勉強:べんきょう}しません。", "{勉強:べんきょう}しました。", "Câu hỏi: ますか.")]);
g("mashita", "L2-07", "〜ました・〜ませんでした", "đã làm / đã không làm", ["V ました", "V ませんでした"],
  "Quá khứ của ます là **ました**, phủ định quá khứ là **ませんでした**.",
  ["{昨日:きのう} {働:はたら}きました。|kinou hatarakimashita.|Hôm qua tôi đã làm việc.", "{昨日:きのう}は {寝:ね}ませんでした。|kinou wa nemasen deshita.|Hôm qua tôi đã không ngủ."],
  [q("Chọn đúng thì", "{昨日:きのう} {本:ほん}を {読:よ}み＿。", "ました", "ます", "ません", "Hôm qua dùng quá khứ."),
   q("“Đã không nghỉ”", "", "{休:やす}みませんでした", "{休:やす}みません", "{休:やす}みました", "Phủ định quá khứ.")]);
g("ni-time", "L2-07", "(thời gian) に V", "làm gì vào lúc ...", ["(giờ/ngày/thứ) に V"],
  "Mốc thời gian có con số hoặc ngày cụ thể đi với **に**. Các từ きょう, あした, まいにち, いつも không dùng に.",
  ["{七時:しちじ}に {起:お}きます。|shichiji ni okimasu.|Tôi dậy lúc 7 giờ.", "{明日:あした} {行:い}きます。|ashita ikimasu.|Mai tôi đi."],
  [q("Chọn trợ từ", "{六時:ろくじ}＿ {起:お}きます。", "に", "を", "の", "Giờ cụ thể đi với に."),
   q("Câu nào đúng?", "", "{毎日:まいにち} {勉強:べんきょう}します。", "{毎日:まいにち}に {勉強:べんきょう}します。", "{毎日:まいにち}を {勉強:べんきょう}します。", "まいにち không dùng に.")]);

g("e-iku", "L2-08", "(nơi) へ 行きます", "đi đến nơi nào", ["N へ／に {行:い}きます・{来:き}ます・{帰:かえ}ります"],
  "Trợ từ **へ** đọc là **e**, chỉ hướng đến. Có thể thay bằng に.",
  ["{日本:にほん}へ {行:い}きます。|nihon e ikimasu.|Tôi đi Nhật.", "どこへも {行:い}きません。|doko e mo ikimasen.|Tôi không đi đâu cả."],
  [q("Chọn trợ từ chỉ hướng", "{学校:がっこう}＿ {行:い}きます。", "へ", "を", "と", "へ chỉ nơi đến."),
   q("“Không đi đâu cả”", "", "どこへも {行:い}きません。", "どこへ {行:い}きませんか。", "どこかへ {行:い}きます。", "Từ để hỏi + も + phủ định = không ... nào cả.")]);
g("de-means", "L2-08", "(phương tiện) で", "bằng phương tiện, công cụ", ["N で V"],
  "**で** cho biết phương tiện hoặc công cụ. Đi bộ nói あるいて, không dùng で.",
  ["バスで {帰:かえ}ります。|basu de kaerimasu.|Tôi về bằng xe buýt.", "はしで {食:た}べます。|hashi de tabemasu.|Ăn bằng đũa."],
  [q("Chọn trợ từ", "{電車:でんしゃ}＿ {行:い}きます。", "で", "へ", "を", "で chỉ phương tiện."),
   q("“Tôi đi bộ đến đó”", "", "{歩:ある}いて {行:い}きます。", "{歩:ある}いてで {行:い}きます。", "{足:あし}へ {行:い}きます。", "あるいて đứng thẳng trước động từ.")]);
g("to-with", "L2-08", "(người) と", "cùng với ai", ["(người) と V"],
  "**と** sau người nghĩa là “cùng với”. Một mình nói ひとりで.",
  ["{友達:ともだち}と {行:い}きます。|tomodachi to ikimasu.|Tôi đi cùng bạn.", "{一人:ひとり}で {帰:かえ}ります。|hitori de kaerimasu.|Tôi về một mình."],
  [q("Chọn trợ từ", "{母:はは}＿ {買:か}い{物:もの}に {行:い}きます。", "と", "を", "で", "と = cùng với."),
   q("“Một mình” là", "", "{一人:ひとり}で", "{一人:ひとり}と", "{一人:ひとり}へ", "ひとりで.")]);

g("wo", "L2-09", "N を V", "làm gì cái gì", ["N を V"],
  "**を** (đọc **o**) đánh dấu đối tượng chịu tác động của động từ.",
  ["パンを {食:た}べます。|pan o tabemasu.|Tôi ăn bánh mì.", "{何:なに}を {買:か}いますか。|nani o kaimasu ka.|Bạn mua gì?"],
  [q("Chọn trợ từ", "{水:みず}＿ {飲:の}みます。", "を", "へ", "と", "Nước là đối tượng được uống."),
   q("Chọn động từ phù hợp", "{音楽:おんがく}を ＿。", "{聞:き}きます", "{食:た}べます", "{行:い}きます", "Âm nhạc thì nghe.")]);
g("de-place", "L2-09", "(nơi) で V", "làm gì ở đâu", ["N (nơi) で V"],
  "**で** đánh dấu nơi diễn ra hành động.",
  ["{図書館:としょかん}で {勉強:べんきょう}します。|toshokan de benkyou shimasu.|Tôi học ở thư viện."],
  [q("Chọn trợ từ", "{食堂:しょくどう}＿ {昼:ひる}ごはんを {食:た}べます。", "で", "を", "へ", "Nơi diễn ra hành động dùng で."),
   q("Câu nào đúng?", "", "うちで テレビを {見:み}ます。", "うちを テレビで {見:み}ます。", "うちへ テレビを {見:み}ます。", "Nơi で, đối tượng を.")]);

g("masenka", "L2-10", "〜ませんか", "mời, rủ: ... không?", ["V ませんか"],
  "Hỏi phủ định để mời nhẹ nhàng. Đồng ý: いいですね. Từ chối khéo: すみません、ちょっと…",
  ["{一緒:いっしょ}に {映画:えいが}を {見:み}ませんか。|issho ni eiga o mimasen ka.|Cùng xem phim không?", "いいですね。|ii desu ne.|Hay đấy."],
  [q("Rủ bạn uống trà", "お{茶:ちゃ}を ＿。", "{飲:の}みませんか", "{飲:の}みません", "{飲:の}みました", "ませんか là lời mời."),
   q("Từ chối khéo", "", "すみません、ちょっと…", "いいですね。", "はい、{行:い}きましょう。", "ちょっと… ngụ ý khó đi được.")]);
g("mashou", "L2-10", "〜ましょう", "chúng ta hãy cùng ...", ["V ましょう", "V ましょうか"],
  "**ましょう** đề nghị cùng làm. **ましょうか** còn dùng khi đề nghị giúp.",
  ["{帰:かえ}りましょう。|kaerimashou.|Mình về thôi.", "{手伝:てつだ}いましょうか。|tetsudaimashou ka.|Để tôi giúp nhé?"],
  [q("“Chúng ta nghỉ thôi”", "", "{休:やす}みましょう。", "{休:やす}みません。", "{休:やす}みました。", "ましょう = hãy cùng."),
   q("Đề nghị giúp đỡ", "", "{手伝:てつだ}いましょうか。", "{手伝:てつだ}いません。", "{手伝:てつだ}いましたか。", "ましょうか để đề nghị làm giúp.")]);
g("ni-au", "L2-10", "(người) に 会います", "gặp ai", ["(người) に {会:あ}います", "(người) に {書:か}きます"],
  "Người nhận hành động (gặp, viết cho, gửi cho) đi với **に**.",
  ["{先生:せんせい}に {会:あ}います。|sensei ni aimasu.|Tôi gặp thầy.", "{友達:ともだち}に メールを {書:か}きます。|tomodachi ni meeru o kakimasu.|Tôi viết thư điện tử cho bạn."],
  [q("Chọn trợ từ", "{駅:えき}で {友達:ともだち}＿ {会:あ}います。", "に", "を", "で", "あいます đi với に."),
   q("Chọn trợ từ", "{母:はは}＿ {手紙:てがみ}を {書:か}きます。", "に", "を", "へも", "Người nhận đi với に.")]);

lesson("L2-07", "c2-2", "Một ngày của tôi", ["Chia động từ thể ます bốn dạng", "Nói giờ sinh hoạt"], "L2-06",
  "Học động từ lịch sự để kể một ngày. Động từ Nhật chia thì, không chia theo ngôi.",
  [["A", "{毎朝:まいあさ} {何時:なんじ}に {起:お}きますか。", "Mỗi sáng bạn dậy lúc mấy giờ?"], ["B", "{六時:ろくじ}に {起:お}きます。", "Tôi dậy lúc 6 giờ."], ["A", "{昨日:きのう}は {勉強:べんきょう}しましたか。", "Hôm qua bạn có học không?"], ["B", "いいえ、しませんでした。", "Không, tôi đã không học."]],
  "Nhớ bốn đuôi: ます, ません, ました, ませんでした.",
  [q("B dậy lúc mấy giờ?", "", "6 giờ", "7 giờ", "9 giờ", "ろくじに おきます."), q("Hôm qua B có học không?", "", "Không", "Có", "Học một chút", "しませんでした.")]);
lesson("L2-08", "c2-2", "Đi lại", ["Nói đi đâu, bằng gì, với ai"], "L2-07",
  "Ba trợ từ cho việc đi lại: **へ** (đến đâu), **で** (bằng gì), **と** (với ai).",
  [["A", "{週末:しゅうまつ} どこへ {行:い}きますか。", "Cuối tuần bạn đi đâu?"], ["B", "{友達:ともだち}と {公園:こうえん}へ {行:い}きます。", "Tôi đi công viên với bạn."], ["A", "{何:なん}で {行:い}きますか。", "Đi bằng gì?"], ["B", "{自転車:じてんしゃ}で {行:い}きます。", "Đi bằng xe đạp."]],
  "へ khi là trợ từ đọc là e.",
  [q("B đi đâu?", "", "Công viên", "Nhà ga", "Công ty", "こうえんへ いきます."), q("B đi bằng gì?", "", "Xe đạp", "Xe buýt", "Đi bộ", "じてんしゃで.")]);
lesson("L2-09", "c2-2", "Ăn uống và mua sắm", ["Dùng を và で", "Nói về đồ ăn, hoạt động giải trí"], "L2-08",
  "Câu đầy đủ: **ai は ở đâu で cái gì を làm gì**.",
  [["A", "{昼:ひる}ごはんは どこで {食:た}べますか。", "Bữa trưa bạn ăn ở đâu?"], ["B", "{食堂:しょくどう}で {食:た}べます。", "Ăn ở nhà ăn."], ["A", "{何:なに}を {飲:の}みますか。", "Bạn uống gì?"], ["B", "お{茶:ちゃ}を {飲:の}みます。", "Tôi uống trà."]],
  "Trợ từ を đọc giống お (o).",
  [q("B ăn trưa ở đâu?", "", "Nhà ăn", "Nhà", "Quán cà phê", "しょくどうで."), q("B uống gì?", "", "Trà", "Cà phê", "Sữa", "おちゃを.")]);
lesson("L2-10", "c2-2", "Rủ rê và hẹn gặp", ["Mời bằng ませんか, đề nghị bằng ましょう", "Nói gặp ai"], "L2-09",
  "Học cách mời, nhận lời và từ chối nhẹ nhàng.",
  [["A", "{土曜日:どようび}に {映画:えいが}を {見:み}ませんか。", "Thứ bảy xem phim không?"], ["B", "いいですね。{見:み}ましょう。", "Hay đấy. Xem thôi."], ["A", "{駅:えき}で {会:あ}いましょう。", "Gặp ở ga nhé."]],
  "Từ chối: すみません、{土曜日:どようび}は ちょっと…",
  [q("Họ hẹn làm gì?", "", "Xem phim", "Ăn cơm", "Học bài", "えいがを みませんか."), q("Gặp nhau ở đâu?", "", "Nhà ga", "Công viên", "Quán cà phê", "えきで あいましょう.")]);
test("L2-11", "c2-2", "Kiểm tra chương 2", "L2-10", ["L2-07", "L2-08", "L2-09", "L2-10"], 30, "30 câu về động từ thể ます và các trợ từ. Cần đạt 85%.");
})();
