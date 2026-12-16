/* Từ vựng minh họa cho giai đoạn Hiragana/Katakana.
   Mỗi dòng (phân cách bằng |):
   mã | chữ viết (Kanji/Katakana) | cách đọc kana | romaji | nghĩa | từ loại | cấp độ | ví dụ (kana) | romaji ví dụ | dịch ví dụ | cách dùng | từ liên quan (mã, phân cách dấu phẩy)
   Cấp độ: N5, N4 hoặc "Khác" (ngoài danh sách N5/N4). Dấu "?" sau cấp độ = cần kiểm chứng.
   Lưu ý: từ năm 2010 JLPT không công bố danh sách từ chính thức; cấp độ dựa trên các danh sách tham khảo phổ biến.
   Câu ví dụ viết bằng kana, có khoảng trắng giữa các cụm từ để người mới dễ đọc. */
JP.data.vocabKana = `
w-ame|雨|あめ|ame|mưa|Danh từ|N5|あめが ふって います。|ame ga futte imasu.|Trời đang mưa.|Dùng với động từ ふる (rơi): あめが ふる = trời mưa.|w-yuki
w-inu|犬|いぬ|inu|con chó|Danh từ|N5|いぬが すきです。|inu ga suki desu.|Tôi thích chó.|Chỉ chung loài chó, không phân biệt đực cái.|w-neko
w-umi|海|うみ|umi|biển|Danh từ|N5|うみへ いきます。|umi e ikimasu.|Tôi đi biển.|へ (đọc là e) chỉ hướng đi tới.|w-yama
w-eki|駅|えき|eki|nhà ga|Danh từ|N5|えきは どこですか。|eki wa doko desu ka.|Nhà ga ở đâu?|Ga tàu điện, tàu hỏa.|w-doko
w-ocha|お茶|おちゃ|ocha|trà|Danh từ|N5|おちゃを のみます。|ocha o nomimasu.|Tôi uống trà.|お ở đầu là tiền tố lịch sự, gần như luôn đi kèm.|w-nomimono
w-kasa|傘|かさ|kasa|cái ô (dù)|Danh từ|N5|かさを わすれました。|kasa o wasuremashita.|Tôi quên ô rồi.|Đi với động từ さす (giương ô).|w-ame
w-ki|木|き|ki|cây|Danh từ|N5|にわに きが あります。|niwa ni ki ga arimasu.|Trong vườn có cây.|Cây là vật không chuyển động nên dùng あります.|w-hana
w-kuruma|車|くるま|kuruma|ô tô, xe hơi|Danh từ|N5|くるまで いきます。|kuruma de ikimasu.|Tôi đi bằng ô tô.|で chỉ phương tiện: くるまで = bằng ô tô.|w-takushii,w-basu
w-kesa|今朝|けさ|kesa|sáng nay|Danh từ chỉ thời gian|N5|けさ パンを たべました。|kesa pan o tabemashita.|Sáng nay tôi đã ăn bánh mì.|Từ chỉ thời gian tương đối, không cần trợ từ に.|w-kyou
w-kodomo|子供|こども|kodomo|trẻ em, con cái|Danh từ|N5|こどもが ふたり います。|kodomo ga futari imasu.|Có hai đứa trẻ.|Người nên dùng います.|w-hito
w-sakana|魚|さかな|sakana|cá|Danh từ|N5|さかなを たべます。|sakana o tabemasu.|Tôi ăn cá.|Dùng cho cả cá sống và món cá.|w-niku
w-shio|塩|しお|shio|muối|Danh từ|N5?|しおを とって ください。|shio o totte kudasai.|Lấy giùm tôi lọ muối.|Gia vị cơ bản trong bếp.|
w-sushi|寿司|すし|sushi|sushi|Danh từ|Khác|すしが すきです。|sushi ga suki desu.|Tôi thích sushi.|Thường nói lịch sự là おすし.|w-tenpura
w-sensei|先生|せんせい|sensei|giáo viên; thầy, cô|Danh từ|N5|せんせいは にほんじんです。|sensei wa nihonjin desu.|Giáo viên là người Nhật.|Dùng để gọi người khác (thầy/cô, bác sĩ), không dùng để tự giới thiệu nghề của mình.|w-gakusei
w-sora|空|そら|sora|bầu trời|Danh từ|N5|そらが あおいです。|sora ga aoi desu.|Bầu trời xanh.|あおい = xanh (da trời).|
w-tamago|卵|たまご|tamago|trứng|Danh từ|N5|たまごを かいます。|tamago o kaimasu.|Tôi mua trứng.|Thường chỉ trứng gà.|
w-chizu|地図|ちず|chizu|bản đồ|Danh từ|N5|ちずを みます。|chizu o mimasu.|Tôi xem bản đồ.|ず ở đây là chữ ず (không phải づ).|
w-tsukue|机|つくえ|tsukue|cái bàn (học, làm việc)|Danh từ|N5|つくえの うえに ほんが あります。|tsukue no ue ni hon ga arimasu.|Trên bàn có quyển sách.|Bàn học/bàn làm việc; bàn ăn thường là テーブル.|w-hon
w-te|手|て|te|tay, bàn tay|Danh từ|N5|てを あらいます。|te o araimasu.|Tôi rửa tay.|Từ một âm tiết, phát âm ngắn gọn.|
w-tokei|時計|とけい|tokei|đồng hồ|Danh từ|N5|あたらしい とけいを かいました。|atarashii tokei o kaimashita.|Tôi đã mua đồng hồ mới.|Dùng cho cả đồng hồ treo tường và đồng hồ đeo tay.|
w-natsu|夏|なつ|natsu|mùa hè|Danh từ|N5|なつは あついです。|natsu wa atsui desu.|Mùa hè nóng.|あつい = nóng (thời tiết).|w-fuyu
w-niku|肉|にく|niku|thịt|Danh từ|N5|にくを たべます。|niku o tabemasu.|Tôi ăn thịt.|Thịt lợn là ぶたにく.|w-buta,w-sakana
w-nuigurumi|ぬいぐるみ|ぬいぐるみ|nuigurumi|thú nhồi bông|Danh từ|Khác|ぬいぐるみを もらいました。|nuigurumi o moraimashita.|Tôi đã nhận được một con thú nhồi bông.|Từ thường gặp trong đời sống, ngoài phạm vi N5.|
w-neko|猫|ねこ|neko|con mèo|Danh từ|N5|いえに ねこが います。|ie ni neko ga imasu.|Ở nhà có con mèo.|Con vật dùng います.|w-inu
w-nomimono|飲み物|のみもの|nomimono|đồ uống|Danh từ|N5|のみものは なにが いいですか。|nomimono wa nani ga ii desu ka.|Bạn muốn uống gì?|Câu hỏi thường gặp ở nhà hàng, khi mời khách.|w-tabemono
w-hana|花|はな|hana|hoa|Danh từ|N5|はなが きれいです。|hana ga kirei desu.|Hoa đẹp.|Cùng cách đọc はな với 鼻 (cái mũi), phân biệt bằng ngữ cảnh và ngữ điệu.|w-ki
w-hito|人|ひと|hito|người|Danh từ|N5|あの ひとは だれですか。|ano hito wa dare desu ka.|Người kia là ai?|Cách nói lịch sự hơn: あの かた.|
w-fuyu|冬|ふゆ|fuyu|mùa đông|Danh từ|N5|ふゆは さむいです。|fuyu wa samui desu.|Mùa đông lạnh.|ふ đọc nhẹ, hai môi gần nhau, không chạm răng như "ph".|w-natsu,w-yuki
w-heya|部屋|へや|heya|căn phòng|Danh từ|N5|へやが ひろいです。|heya ga hiroi desu.|Căn phòng rộng.|へ trong từ này đọc là he (chỉ trợ từ へ mới đọc e).|
w-hon|本|ほん|hon|quyển sách|Danh từ|N5|ほんを よみます。|hon o yomimasu.|Tôi đọc sách.|Đếm sách dùng 〜さつ.|w-tsukue
w-mado|窓|まど|mado|cửa sổ|Danh từ|N5|まどを あけます。|mado o akemasu.|Tôi mở cửa sổ.|あける = mở, しめる = đóng.|w-doa
w-mizu|水|みず|mizu|nước (lạnh)|Danh từ|N5|みずを ください。|mizu o kudasai.|Cho tôi nước.|Nước nóng gọi là おゆ, không dùng あつい みず.|
w-mushi|虫|むし|mushi|côn trùng, sâu bọ|Danh từ|N4?|むしが きらいです。|mushi ga kirai desu.|Tôi ghét côn trùng.|きらい = ghét, ngược với すき.|
w-me|目|め|me|mắt|Danh từ|N5|めが いたいです。|me ga itai desu.|Tôi bị đau mắt.|〜が いたい = bị đau ở đâu.|w-te
w-momo|桃|もも|momo|quả đào|Danh từ|Khác|ももは あまいです。|momo wa amai desu.|Đào ngọt.|あまい = ngọt.|w-ringo
w-yama|山|やま|yama|núi|Danh từ|N5|やまに のぼります。|yama ni noborimasu.|Tôi leo núi.|のぼる (leo) đi với trợ từ に.|w-umi
w-yuki|雪|ゆき|yuki|tuyết|Danh từ|N5|ゆきが ふって います。|yuki ga futte imasu.|Tuyết đang rơi.|Giống あめ, dùng động từ ふる.|w-ame,w-fuyu
w-yoru|夜|よる|yoru|buổi tối, ban đêm|Danh từ|N5|よる べんきょうします。|yoru benkyou shimasu.|Buổi tối tôi học.|Chào buổi tối là こんばんは, không dùng よる.|
w-rainen|来年|らいねん|rainen|năm sau|Danh từ chỉ thời gian|N5|らいねん にほんへ いきます。|rainen nihon e ikimasu.|Năm sau tôi đi Nhật.|Không cần trợ từ に sau từ chỉ thời gian tương đối.|w-kyou
w-ringo|りんご|りんご|ringo|quả táo|Danh từ|Khác?|りんごを ふたつ ください。|ringo o futatsu kudasai.|Cho tôi hai quả táo.|Đếm hoa quả dùng ひとつ, ふたつ…|w-momo
w-rusu|留守|るす|rusu|vắng nhà, đi vắng|Danh từ|N4?|ちちは いま るすです。|chichi wa ima rusu desu.|Bố tôi bây giờ đi vắng.|Hay gặp trong điện thoại: るすばんでんわ (máy nhắn tin tự động).|
w-reizouko|冷蔵庫|れいぞうこ|reizouko|tủ lạnh|Danh từ|N5?|れいぞうこに みずが あります。|reizouko ni mizu ga arimasu.|Trong tủ lạnh có nước.|ぞう và こ là trường âm/âm thường: れ・い・ぞ・う・こ = 5 nhịp.|
w-roku|六|ろく|roku|số sáu|Số từ|N5|ろくじに おきます。|rokuji ni okimasu.|Tôi dậy lúc 6 giờ.|6 giờ = ろくじ.|w-kyuu
w-watashi|私|わたし|watashi|tôi|Đại từ|N5|わたしは ベトナムじんです。|watashi wa betonamujin desu.|Tôi là người Việt Nam.|Dùng được cho cả nam và nữ, lịch sự. Người Nhật thường lược bỏ khi đã rõ chủ ngữ.|w-boku
w-o|を|を|o|trợ từ chỉ đối tượng của hành động|Trợ từ|N5|みずを のみます。|mizu o nomimasu.|Tôi uống nước.|Viết を nhưng đọc là o. Gần như chỉ dùng làm trợ từ.|
w-nihon|日本|にほん|nihon|Nhật Bản|Danh từ riêng|N5|にほんの たべものが すきです。|nihon no tabemono ga suki desu.|Tôi thích đồ ăn Nhật.|Người Nhật = にほんじん, tiếng Nhật = にほんご.|
w-gakusei|学生|がくせい|gakusei|học sinh, sinh viên|Danh từ|N5|わたしは がくせいです。|watashi wa gakusei desu.|Tôi là sinh viên.|Chủ yếu chỉ sinh viên đại học.|w-sensei,w-ryuugakusei
w-ginkou|銀行|ぎんこう|ginkou|ngân hàng|Danh từ|N5|ぎんこうは どこですか。|ginkou wa doko desu ka.|Ngân hàng ở đâu?|こう là trường âm: ぎ・ん・こ・う = 4 nhịp.|
w-kagu|家具|かぐ|kagu|đồ nội thất|Danh từ|Khác|あたらしい かぐを かいました。|atarashii kagu o kaimashita.|Tôi đã mua đồ nội thất mới.|Bàn, ghế, tủ… nói chung.|
w-genki|元気|げんき|genki|khỏe mạnh; hăng hái|Tính từ đuôi な|N5|おげんきですか。|ogenki desu ka.|Anh/chị có khỏe không?|Dùng khi lâu ngày gặp lại, không dùng như "xin chào" hằng ngày.|
w-gohan|ご飯|ごはん|gohan|cơm; bữa ăn|Danh từ|N5|ごはんを たべます。|gohan o tabemasu.|Tôi ăn cơm.|あさごはん = bữa sáng, ばんごはん = bữa tối.|w-bangohan
w-hiza|膝|ひざ|hiza|đầu gối|Danh từ|Khác|ひざが いたいです。|hiza ga itai desu.|Tôi bị đau đầu gối.|〜が いたい = bị đau ở đâu.|w-me
w-jikan|時間|じかん|jikan|thời gian; tiếng đồng hồ|Danh từ|N5|じかんが ありません。|jikan ga arimasen.|Tôi không có thời gian.|〜じかん = … tiếng (2じかん = 2 tiếng).|
w-suzushii|涼しい|すずしい|suzushii|mát mẻ|Tính từ đuôi い|N5|きょうは すずしいです。|kyou wa suzushii desu.|Hôm nay mát.|Dùng cho thời tiết, không khí.|w-natsu
w-kaze|風邪|かぜ|kaze|bệnh cảm|Danh từ|N5|かぜを ひきました。|kaze o hikimashita.|Tôi bị cảm.|Cụm cố định: かぜを ひく = bị cảm. Cùng cách đọc với 風 (gió).|
w-zou|象|ぞう|zou|con voi|Danh từ|Khác|ぞうは おおきいです。|zou wa ookii desu.|Con voi to.|ぞ・う = 2 nhịp, kéo dài âm o.|w-ookii
w-daigaku|大学|だいがく|daigaku|trường đại học|Danh từ|N5|だいがくで べんきょうします。|daigaku de benkyou shimasu.|Tôi học ở trường đại học.|で chỉ nơi diễn ra hành động.|w-gakusei
w-hanaji|鼻血|はなぢ|hanaji|chảy máu cam|Danh từ|Khác|はなぢが でました。|hanaji ga demashita.|Tôi bị chảy máu cam.|ぢ đọc giống じ, rất hiếm, chủ yếu khi ghép từ (はな + ち → はなぢ).|
w-tsuzuku|続く|つづく|tsuzuku|tiếp tục, kéo dài|Động từ|N4?|あめが つづきます。|ame ga tsuzukimasu.|Mưa kéo dài.|づ đọc giống ず. Viết づ khi âm つ lặp lại (つ・づく).|
w-denwa|電話|でんわ|denwa|điện thoại|Danh từ|N5|でんわを かけます。|denwa o kakemasu.|Tôi gọi điện thoại.|Gọi điện = でんわを かける.|
w-doko|どこ|どこ|doko|ở đâu|Từ để hỏi|N5|トイレは どこですか。|toire wa doko desu ka.|Nhà vệ sinh ở đâu?|Câu hỏi đường cơ bản nhất.|w-eki
w-bangohan|晩ご飯|ばんごはん|bangohan|bữa tối|Danh từ|N5|ばんごはんを つくります。|bangohan o tsukurimasu.|Tôi nấu bữa tối.|つくる = làm, nấu.|w-gohan
w-ebi|海老|えび|ebi|con tôm|Danh từ|Khác|えびが すきです。|ebi ga suki desu.|Tôi thích tôm.|Thường viết bằng kana.|
w-buta|豚|ぶた|buta|con lợn|Danh từ|Khác|ぶたが さんびき います。|buta ga sanbiki imasu.|Có ba con lợn.|Thịt lợn = ぶたにく. Đếm con vật nhỏ dùng 〜ひき (3 = さんびき).|w-niku
w-tabemono|食べ物|たべもの|tabemono|đồ ăn|Danh từ|N5|にほんの たべものは おいしいです。|nihon no tabemono wa oishii desu.|Đồ ăn Nhật ngon.|たべる (ăn) + もの (đồ vật).|w-nomimono
w-boku|僕|ぼく|boku|tôi (nam giới, thân mật)|Đại từ|N4?|ぼくは がくせいです。|boku wa gakusei desu.|Tôi là học sinh (nam, nói thân mật).|Chỉ nam giới dùng. Ở nơi làm việc nên dùng わたし.|w-watashi
w-kanpai|乾杯|かんぱい|kanpai|cạn ly, nâng ly|Danh từ / Câu cảm thán|Khác|みんなで かんぱいしました。|minna de kanpai shimashita.|Mọi người đã cùng nâng ly.|Nói "かんぱい！" khi chạm cốc.|
w-enpitsu|鉛筆|えんぴつ|enpitsu|bút chì|Danh từ|N5|えんぴつで かきます。|enpitsu de kakimasu.|Tôi viết bằng bút chì.|ん trước ぴ đọc gần như "m": e-m-pi-tsu.|w-pen
w-tenpura|天ぷら|てんぷら|tenpura|món tempura (đồ chiên tẩm bột)|Danh từ|Khác|てんぷらを たべました。|tenpura o tabemashita.|Tôi đã ăn tempura.|Món ăn Nhật nổi tiếng.|w-sushi
w-pekopeko|ぺこぺこ|ぺこぺこ|pekopeko|đói meo|Từ tượng thái|Khác|おなかが ぺこぺこです。|onaka ga pekopeko desu.|Tôi đói meo rồi.|Văn nói thân mật. Lịch sự hơn: おなかが すきました.|
w-sanpo|散歩|さんぽ|sanpo|đi dạo|Danh từ / Động từ する|N5|こうえんを さんぽします。|kouen o sanpo shimasu.|Tôi đi dạo trong công viên.|Đi dạo qua nơi nào dùng を.|w-wookingu
w-kyou|今日|きょう|kyou|hôm nay|Danh từ chỉ thời gian|N5|きょうは あついです。|kyou wa atsui desu.|Hôm nay nóng.|きょ là âm ghép (1 nhịp), う kéo dài: きょ・う = 2 nhịp.|w-kesa,w-rainen
w-shashin|写真|しゃしん|shashin|bức ảnh|Danh từ|N5|しゃしんを とります。|shashin o torimasu.|Tôi chụp ảnh.|Chụp ảnh = しゃしんを とる.|w-kamera
w-shukudai|宿題|しゅくだい|shukudai|bài tập về nhà|Danh từ|N5|しゅくだいを します。|shukudai o shimasu.|Tôi làm bài tập về nhà.|Làm bài tập dùng する.|
w-toshokan|図書館|としょかん|toshokan|thư viện|Danh từ|N5|としょかんで べんきょうします。|toshokan de benkyou shimasu.|Tôi học ở thư viện.|しょ là âm ghép: と・しょ・か・ん = 4 nhịp.|
w-chotto|ちょっと|ちょっと|chotto|một chút|Phó từ|N5|ちょっと まって ください。|chotto matte kudasai.|Xin chờ một chút.|Nói "ちょっと…" bỏ lửng còn là cách từ chối khéo.|
w-hyaku|百|ひゃく|hyaku|một trăm|Số từ|N5|これは ひゃくえんです。|kore wa hyakuen desu.|Cái này giá 100 yên.|300 = さんびゃく, 600 = ろっぴゃく, 800 = はっぴゃく (biến âm).|
w-ryokou|旅行|りょこう|ryokou|du lịch|Danh từ / Động từ する|N5|りょこうが すきです。|ryokou ga suki desu.|Tôi thích du lịch.|Đi du lịch = りょこうを する / りょこうに いく.|
w-gyuunyuu|牛乳|ぎゅうにゅう|gyuunyuu|sữa bò|Danh từ|N5|ぎゅうにゅうを のみます。|gyuunyuu o nomimasu.|Tôi uống sữa bò.|Từ ngoại lai cùng nghĩa: ミルク.|w-miruku
w-jugyou|授業|じゅぎょう|jugyou|giờ học, tiết học|Danh từ|N5?|じゅぎょうは くじからです。|jugyou wa kuji kara desu.|Giờ học bắt đầu từ 9 giờ.|9 giờ đọc là くじ (không phải きゅうじ).|
w-jouzu|上手|じょうず|jouzu|giỏi, khéo|Tính từ đuôi な|N5|にほんごが じょうずですね。|nihongo ga jouzu desu ne.|Tiếng Nhật của bạn giỏi nhỉ.|Dùng để khen người khác, không tự khen mình.|
w-byouin|病院|びょういん|byouin|bệnh viện|Danh từ|N5|びょういんへ いきます。|byouin e ikimasu.|Tôi đi bệnh viện.|Dễ nhầm với びよういん (美容院 – tiệm làm tóc): びょう là âm ghép 1 nhịp.|
w-ryuugakusei|留学生|りゅうがくせい|ryuugakusei|du học sinh|Danh từ|N5|わたしは りゅうがくせいです。|watashi wa ryuugakusei desu.|Tôi là du học sinh.|りゅ là âm ghép, う kéo dài.|w-gakusei
w-kyuu|九|きゅう|kyuu|số chín|Số từ|N5|がくせいが きゅうにん います。|gakusei ga kyuunin imasu.|Có chín sinh viên.|Số 9 còn đọc là く (9 giờ = くじ).|w-roku
w-okaasan|お母さん|おかあさん|okaasan|mẹ (của người khác); mẹ ơi|Danh từ|N5|おかあさんは げんきですか。|okaasan wa genki desu ka.|Mẹ bạn có khỏe không?|Kể về mẹ mình với người ngoài dùng はは.|w-otousan
w-otousan|お父さん|おとうさん|otousan|bố (của người khác); bố ơi|Danh từ|N5|たなかさんの おとうさんは せんせいです。|tanaka-san no otousan wa sensei desu.|Bố của anh Tanaka là giáo viên.|Kể về bố mình với người ngoài dùng ちち.|w-okaasan
w-oniisan|お兄さん|おにいさん|oniisan|anh trai (của người khác)|Danh từ|N5|おにいさんは なんさいですか。|oniisan wa nansai desu ka.|Anh trai bạn bao nhiêu tuổi?|Anh trai mình là あに.|w-oneesan
w-oneesan|お姉さん|おねえさん|oneesan|chị gái (của người khác)|Danh từ|N5|おねえさんは どこに いますか。|oneesan wa doko ni imasu ka.|Chị gái bạn đang ở đâu?|Trường âm hàng え viết thêm え (ねえ), khác quy tắc thường thêm い.|w-oniisan
w-obaasan|お祖母さん|おばあさん|obaasan|bà|Danh từ|N5|おばあさんは はちじゅっさいです。|obaasan wa hachijussai desu.|Bà năm nay 80 tuổi.|Khác おばさん (cô, dì): chỉ khác một nhịp kéo dài.|w-obasan
w-obasan|伯母さん・叔母さん|おばさん|obasan|cô, dì; bác gái|Danh từ|N5|おばさんの いえへ いきます。|obasan no ie e ikimasu.|Tôi đến nhà cô/dì.|Cũng dùng gọi phụ nữ trung niên nói chung. So sánh với おばあさん (bà).|w-obaasan
w-kuuki|空気|くうき|kuuki|không khí|Danh từ|N4?|くうきが きれいです。|kuuki ga kirei desu.|Không khí trong lành.|く・う・き = 3 nhịp, kéo dài âm u.|
w-ookii|大きい|おおきい|ookii|to, lớn|Tính từ đuôi い|N5|おおきい いえですね。|ookii ie desu ne.|Ngôi nhà to nhỉ.|Trường âm của お viết thêm お (おお), là trường hợp đặc biệt.|w-zou
w-kitte|切手|きって|kitte|con tem|Danh từ|N5|ゆうびんきょくで きってを かいます。|yuubinkyoku de kitte o kaimasu.|Tôi mua tem ở bưu điện.|っ nhỏ = ngắt một nhịp: き・っ・て (3 nhịp). Khác きて (hãy đến).|
w-zasshi|雑誌|ざっし|zasshi|tạp chí|Danh từ|N5|ざっしを よみます。|zasshi o yomimasu.|Tôi đọc tạp chí.|ざ・っ・し = 3 nhịp.|w-hon
w-gakkou|学校|がっこう|gakkou|trường học|Danh từ|N5|バスで がっこうへ いきます。|basu de gakkou e ikimasu.|Tôi đi đến trường bằng xe buýt.|が・っ・こ・う = 4 nhịp (có cả âm ngắt và trường âm).|w-daigaku
w-aisu|アイス|あいす|aisu|kem (lạnh)|Danh từ|Khác|アイスを たべます。|aisu o tabemasu.|Tôi ăn kem.|Rút gọn của アイスクリーム (ice cream).|
w-igirisu|イギリス|いぎりす|igirisu|nước Anh|Danh từ riêng|Khác|イギリスへ いきます。|igirisu e ikimasu.|Tôi đi Anh.|Tên nước viết bằng Katakana.|w-furansu
w-uisukii|ウイスキー|ういすきー|uisukii|rượu whisky|Danh từ|Khác|ちちは ウイスキーを のみます。|chichi wa uisukii o nomimasu.|Bố tôi uống rượu whisky.|ー kéo dài nguyên âm trước nó: キー = ki-i.|w-biiru
w-eakon|エアコン|えあこん|eakon|máy điều hòa|Danh từ|Khác|エアコンを つけます。|eakon o tsukemasu.|Tôi bật điều hòa.|Từ rút gọn kiểu Nhật (air conditioner). Bật = つける, tắt = けす.|w-hiitaa
w-orenji|オレンジ|おれんじ|orenji|quả cam|Danh từ|Khác|オレンジを みっつ かいました。|orenji o mittsu kaimashita.|Tôi đã mua ba quả cam.|Đếm quả: ひとつ, ふたつ, みっつ.|w-ringo
w-kamera|カメラ|かめら|kamera|máy ảnh|Danh từ|N5|カメラを かいました。|kamera o kaimashita.|Tôi đã mua máy ảnh.|Từ ngoại lai (camera).|w-shashin
w-kiro|キロ|きろ|kiro|ki-lô (km, kg)|Danh từ|N5|まいにち さんキロ あるきます。|mainichi san-kiro arukimasu.|Mỗi ngày tôi đi bộ 3 km.|Dùng cho cả ki-lô-mét và ki-lô-gam tùy ngữ cảnh.|
w-kurasu|クラス|くらす|kurasu|lớp học|Danh từ|N5|クラスに がくせいが にじゅうにん います。|kurasu ni gakusei ga nijuunin imasu.|Trong lớp có 20 học sinh.|Từ ngoại lai (class).|w-gakusei
w-keeki|ケーキ|けーき|keeki|bánh ngọt, bánh kem|Danh từ|Khác|ケーキを つくりました。|keeki o tsukurimashita.|Tôi đã làm bánh ngọt.|ケー = ke-e (kéo dài).|
w-koohii|コーヒー|こーひー|koohii|cà phê|Danh từ|N5|コーヒーを のみませんか。|koohii o nomimasen ka.|Anh/chị uống cà phê không?|〜ませんか: lời mời lịch sự.|w-ocha
w-sakkaa|サッカー|さっかー|sakkaa|bóng đá|Danh từ|Khác|サッカーが すきです。|sakkaa ga suki desu.|Tôi thích bóng đá.|ッ nhỏ trong Katakana cũng là âm ngắt.|
w-shatsu|シャツ|しゃつ|shatsu|áo sơ mi|Danh từ|N5|しろい シャツを きます。|shiroi shatsu o kimasu.|Tôi mặc áo sơ mi trắng.|Mặc áo (phần trên người) = きる.|w-seetaa
w-supuun|スプーン|すぷーん|supuun|cái thìa|Danh từ|N5|スプーンを ください。|supuun o kudasai.|Cho tôi cái thìa.|〜を ください: xin/nhờ đưa cho.|w-fooku,w-naifu
w-seetaa|セーター|せーたー|seetaa|áo len|Danh từ|N5|さむいですから、セーターを きます。|samui desu kara, seetaa o kimasu.|Vì lạnh nên tôi mặc áo len.|Có hai trường âm: セー・ター.|w-shatsu
w-soosu|ソース|そーす|soosu|nước sốt|Danh từ|Khác|ソースを かけます。|soosu o kakemasu.|Tôi rưới nước sốt.|Ở Nhật, ソース thường chỉ loại sốt sánh màu nâu.|
w-takushii|タクシー|たくしー|takushii|xe taxi|Danh từ|N5|タクシーで かえります。|takushii de kaerimasu.|Tôi về bằng taxi.|で chỉ phương tiện.|w-kuruma,w-basu
w-chiizu|チーズ|ちーず|chiizu|phô mai|Danh từ|Khác|チーズが すきです。|chiizu ga suki desu.|Tôi thích phô mai.|Chụp ảnh người Nhật cũng hay nói "チーズ".|
w-tsuaa|ツアー|つあー|tsuaa|tour du lịch|Danh từ|Khác|ツアーに さんかします。|tsuaa ni sanka shimasu.|Tôi tham gia tour du lịch.|Tham gia = 〜に さんかする.|w-ryokou
w-terebi|テレビ|てれび|terebi|ti vi|Danh từ|N5|テレビを みます。|terebi o mimasu.|Tôi xem ti vi.|Rút gọn của テレビジョン.|w-rajio
w-toire|トイレ|といれ|toire|nhà vệ sinh|Danh từ|N5|トイレは どこですか。|toire wa doko desu ka.|Nhà vệ sinh ở đâu?|Câu hỏi rất cần khi đi Nhật.|w-doko
w-naifu|ナイフ|ないふ|naifu|con dao (ăn)|Danh từ|N5|ナイフで きります。|naifu de kirimasu.|Tôi cắt bằng dao.|Dao ăn, dao nhỏ. Dao bếp là ほうちょう.|w-fooku
w-nyuusu|ニュース|にゅーす|nyuusu|tin tức|Danh từ|N5|まいあさ ニュースを みます。|maiasa nyuusu o mimasu.|Mỗi sáng tôi xem tin tức.|ニュ là âm ghép trong Katakana.|w-terebi
w-nuudoru|ヌードル|ぬーどる|nuudoru|mì sợi (noodle)|Danh từ|Khác?|ヌードルを たべます。|nuudoru o tabemasu.|Tôi ăn mì.|Ít gặp; người Nhật thường gọi tên món cụ thể: ラーメン, うどん, そば.|
w-nekutai|ネクタイ|ねくたい|nekutai|cà vạt|Danh từ|N5|ネクタイを します。|nekutai o shimasu.|Tôi đeo cà vạt.|Đeo cà vạt dùng する.|w-shatsu
w-nooto|ノート|のーと|nooto|quyển vở|Danh từ|N5|ノートに かきます。|nooto ni kakimasu.|Tôi viết vào vở.|Không phải "ghi chú" như tiếng Anh note, mà là quyển vở.|w-pen
w-hanbaagaa|ハンバーガー|はんばーがー|hanbaagaa|bánh hamburger|Danh từ|Khác|ハンバーガーを ふたつ ください。|hanbaagaa o futatsu kudasai.|Cho tôi hai cái hamburger.|Gọi món: 〜を ください.|w-pan
w-hiitaa|ヒーター|ひーたー|hiitaa|máy sưởi|Danh từ|Khác|ヒーターを つけます。|hiitaa o tsukemasu.|Tôi bật máy sưởi.|Ngược với エアコン khi làm mát.|w-eakon
w-furansu|フランス|ふらんす|furansu|nước Pháp|Danh từ riêng|Khác|フランスは とおいです。|furansu wa tooi desu.|Nước Pháp ở xa.|とおい = xa.|w-igirisu
w-herikoputaa|ヘリコプター|へりこぷたー|herikoputaa|máy bay trực thăng|Danh từ|Khác|ヘリコプターが とんで います。|herikoputaa ga tonde imasu.|Trực thăng đang bay.|Từ dài, luyện đọc Katakana tốt.|
w-hoteru|ホテル|ほてる|hoteru|khách sạn|Danh từ|N5|ホテルに とまります。|hoteru ni tomarimasu.|Tôi nghỉ lại ở khách sạn.|Nghỉ lại qua đêm = とまる.|w-ryokou
w-masuku|マスク|ますく|masuku|khẩu trang|Danh từ|Khác|マスクを します。|masuku o shimasu.|Tôi đeo khẩu trang.|Đeo khẩu trang dùng する.|
w-miruku|ミルク|みるく|miruku|sữa|Danh từ|Khác|ミルクを のみます。|miruku o nomimasu.|Tôi uống sữa.|Sữa bò hay dùng ぎゅうにゅう.|w-gyuunyuu
w-geemu|ゲーム|げーむ|geemu|trò chơi (điện tử)|Danh từ|Khác|ゲームを します。|geemu o shimasu.|Tôi chơi game.|Chơi game dùng する.|
w-meeru|メール|めーる|meeru|email, tin nhắn|Danh từ|Khác|メールを おくります。|meeru o okurimasu.|Tôi gửi email.|Gửi = おくる.|w-chekku
w-moderu|モデル|もでる|moderu|người mẫu; mẫu|Danh từ|Khác|かのじょは モデルです。|kanojo wa moderu desu.|Cô ấy là người mẫu.|かのじょ = cô ấy.|
w-taiya|タイヤ|たいや|taiya|lốp xe|Danh từ|Khác|タイヤを かえます。|taiya o kaemasu.|Tôi thay lốp xe.|かえる = thay, đổi.|w-kuruma
w-yunifoomu|ユニフォーム|ゆにふぉーむ|yunifoomu|đồng phục (thể thao, làm việc)|Danh từ|Khác|ユニフォームを きます。|yunifoomu o kimasu.|Tôi mặc đồng phục.|Có âm mở rộng フォ.|
w-yooguruto|ヨーグルト|よーぐると|yooguruto|sữa chua|Danh từ|Khác|ヨーグルトを たべます。|yooguruto o tabemasu.|Tôi ăn sữa chua.|Sữa chua "ăn" nên dùng たべる.|
w-rajio|ラジオ|らじお|rajio|đài radio|Danh từ|N5|ラジオを ききます。|rajio o kikimasu.|Tôi nghe radio.|Nghe = きく.|w-terebi
w-rimokon|リモコン|りもこん|rimokon|điều khiển từ xa|Danh từ|Khác|リモコンは どこですか。|rimokon wa doko desu ka.|Cái điều khiển đâu rồi?|Từ rút gọn của remote control.|
w-ruuru|ルール|るーる|ruuru|quy tắc, luật|Danh từ|Khác|ルールを まもります。|ruuru o mamorimasu.|Tôi tuân thủ quy tắc.|まもる = giữ, tuân thủ.|
w-resutoran|レストラン|れすとらん|resutoran|nhà hàng|Danh từ|N5|レストランで たべます。|resutoran de tabemasu.|Tôi ăn ở nhà hàng.|で chỉ nơi diễn ra hành động.|w-kafe
w-robotto|ロボット|ろぼっと|robotto|rô-bốt|Danh từ|Khác|ロボットが うごきます。|robotto ga ugokimasu.|Rô-bốt chuyển động.|ッ = âm ngắt.|
w-wain|ワイン|わいん|wain|rượu vang|Danh từ|Khác|ワインを のみます。|wain o nomimasu.|Tôi uống rượu vang.|Từ ngoại lai (wine).|w-biiru
w-pan|パン|ぱん|pan|bánh mì|Danh từ|N5|パンを たべます。|pan o tabemasu.|Tôi ăn bánh mì.|Từ gốc tiếng Bồ Đào Nha (pão), du nhập từ lâu.|w-hanbaagaa
w-gasu|ガス|がす|gasu|khí ga|Danh từ|Khác|ガスを つかいます。|gasu o tsukaimasu.|Tôi dùng ga.|つかう = dùng.|
w-gitaa|ギター|ぎたー|gitaa|đàn ghi-ta|Danh từ|N5|ギターを ひきます。|gitaa o hikimasu.|Tôi chơi đàn ghi-ta.|Chơi nhạc cụ có dây/phím = ひく.|w-piano
w-gurasu|グラス|ぐらす|gurasu|cái ly (thủy tinh)|Danh từ|Khác|グラスに みずを いれます。|gurasu ni mizu o iremasu.|Tôi rót nước vào ly.|Ly có chân hoặc ly thủy tinh; cốc thường là コップ.|
w-gorufu|ゴルフ|ごるふ|gorufu|môn golf|Danh từ|Khác|ゴルフを します。|gorufu o shimasu.|Tôi chơi golf.|Chơi thể thao dùng する.|w-sakkaa
w-piza|ピザ|ぴざ|piza|bánh pizza|Danh từ|Khác|ピザを たべましょう。|piza o tabemashou.|Chúng ta ăn pizza nhé.|〜ましょう = cùng làm … nhé.|
w-juusu|ジュース|じゅーす|juusu|nước ép, nước ngọt|Danh từ|Khác|ジュースを ください。|juusu o kudasai.|Cho tôi nước ép.|Ở Nhật, ジュース chỉ chung các loại nước ngọt.|w-koohii
w-zero|ゼロ|ぜろ|zero|số không|Số từ|Khác?|ゼロから はじめます。|zero kara hajimemasu.|Tôi bắt đầu từ số 0.|Còn đọc là れい.|
w-dansu|ダンス|だんす|dansu|nhảy, khiêu vũ|Danh từ|Khác|ダンスを ならいます。|dansu o naraimasu.|Tôi học nhảy.|ならう = học (từ ai đó).|
w-depaato|デパート|でぱーと|depaato|trung tâm thương mại|Danh từ|N5|デパートで かいものを します。|depaato de kaimono o shimasu.|Tôi mua sắm ở trung tâm thương mại.|かいもの = mua sắm.|w-resutoran
w-doa|ドア|どあ|doa|cửa ra vào|Danh từ|N5|ドアを しめて ください。|doa o shimete kudasai.|Hãy đóng cửa.|〜て ください: xin hãy làm.|w-mado
w-basu|バス|ばす|basu|xe buýt|Danh từ|N5|バスで いきます。|basu de ikimasu.|Tôi đi bằng xe buýt.|で chỉ phương tiện.|w-takushii
w-biiru|ビール|びーる|biiru|bia|Danh từ|Khác|ビールを のみます。|biiru o nomimasu.|Tôi uống bia.|ビー = bi-i (kéo dài). Khác ビル (tòa nhà).|w-wain
w-burashi|ブラシ|ぶらし|burashi|bàn chải|Danh từ|Khác|ブラシで かみを とかします。|burashi de kami o tokashimasu.|Tôi chải tóc bằng bàn chải.|Bàn chải đánh răng: はブラシ.|
w-beddo|ベッド|べっど|beddo|giường|Danh từ|N5|ベッドで ねます。|beddo de nemasu.|Tôi ngủ trên giường.|ッ = âm ngắt.|
w-booru|ボール|ぼーる|booru|quả bóng|Danh từ|Khác|ボールを なげます。|booru o nagemasu.|Tôi ném bóng.|なげる = ném.|w-sakkaa
w-piano|ピアノ|ぴあの|piano|đàn piano|Danh từ|Khác|ピアノを ひきます。|piano o hikimasu.|Tôi chơi piano.|Chơi đàn = ひく.|w-gitaa
w-puuru|プール|ぷーる|puuru|bể bơi|Danh từ|N5|プールで およぎます。|puuru de oyogimasu.|Tôi bơi ở bể bơi.|およぐ = bơi.|w-umi
w-pen|ペン|ぺん|pen|bút (bi, mực)|Danh từ|N5|ペンを かして ください。|pen o kashite kudasai.|Cho tôi mượn cây bút.|かす = cho mượn.|w-enpitsu,w-nooto
w-posuto|ポスト|ぽすと|posuto|hòm thư|Danh từ|N5|ポストに てがみを いれます。|posuto ni tegami o iremasu.|Tôi bỏ thư vào hòm thư.|てがみ = lá thư.|
w-paatii|パーティー|ぱーてぃー|paatii|bữa tiệc|Danh từ|N5|パーティーに いきます。|paatii ni ikimasu.|Tôi đi dự tiệc.|ティ là âm mở rộng (ti), không đọc là chi.|
w-dinaa|ディナー|でぃなー|dinaa|bữa tối (nhà hàng)|Danh từ|Khác|レストランで ディナーを たべます。|resutoran de dinaa o tabemasu.|Tôi ăn bữa tối ở nhà hàng.|Thường chỉ bữa tối kiểu Âu ở nhà hàng; bữa tối thường ngày là ばんごはん.|w-bangohan
w-fairu|ファイル|ふぁいる|fairu|tập tin; bìa hồ sơ|Danh từ|Khác|ファイルを ひらきます。|fairu o hirakimasu.|Tôi mở tập tin.|ファ là âm mở rộng (fa).|
w-firumu|フィルム|ふぃるむ|firumu|phim (cuộn phim)|Danh từ|N5?|ちちは フィルムの カメラを つかいます。|chichi wa firumu no kamera o tsukaimasu.|Bố tôi dùng máy ảnh phim.|フィ là âm mở rộng (fi).|w-kamera
w-kafe|カフェ|かふぇ|kafe|quán cà phê|Danh từ|Khác|カフェで べんきょうします。|kafe de benkyou shimasu.|Tôi học ở quán cà phê.|フェ là âm mở rộng (fe).|w-koohii
w-fooku|フォーク|ふぉーく|fooku|cái nĩa|Danh từ|N5|フォークで たべます。|fooku de tabemasu.|Tôi ăn bằng nĩa.|フォ là âm mở rộng (fo).|w-naifu,w-supuun
w-harowin|ハロウィン|はろうぃん|harowin|lễ Halloween|Danh từ riêng|Khác|ハロウィンに パーティーを します。|harowin ni paatii o shimasu.|Chúng tôi tổ chức tiệc vào dịp Halloween.|ウィ là âm mở rộng (wi).|w-paatii
w-webu|ウェブ|うぇぶ|webu|web, mạng|Danh từ|Khác|ウェブで しらべます。|webu de shirabemasu.|Tôi tra cứu trên web.|ウェ là âm mở rộng (we).|
w-wookingu|ウォーキング|うぉーきんぐ|wookingu|đi bộ thể dục|Danh từ|Khác|まいあさ ウォーキングを します。|maiasa wookingu o shimasu.|Mỗi sáng tôi đi bộ thể dục.|ウォ là âm mở rộng (wo), khác trợ từ を.|w-sanpo
w-shefu|シェフ|しぇふ|shefu|đầu bếp (nhà hàng)|Danh từ|Khác|ちちは シェフです。|chichi wa shefu desu.|Bố tôi là đầu bếp.|シェ là âm mở rộng (she).|w-resutoran
w-jetto|ジェット|じぇっと|jetto|máy bay phản lực|Danh từ|Khác|ジェットきは はやいです。|jettoki wa hayai desu.|Máy bay phản lực bay nhanh.|ジェ là âm mở rộng (je). き ở đây là 機 (máy).|
w-chekku|チェック|ちぇっく|chekku|kiểm tra, đánh dấu|Danh từ / Động từ する|Khác|メールを チェックします。|meeru o chekku shimasu.|Tôi kiểm tra email.|チェ là âm mở rộng (che).|w-meeru
w-zoon|ゾーン|ぞーん|zoon|khu vực, vùng|Danh từ|Khác|ここは きんえん ゾーンです。|koko wa kin'en zoon desu.|Đây là khu vực cấm hút thuốc.|Hay gặp trên biển chỉ dẫn.|
w-baiorin|ヴァイオリン|ゔぁいおりん|vaiorin|đàn violin|Danh từ|Khác|ヴァイオリンを ひきます。|vaiorin o hikimasu.|Tôi chơi đàn violin.|Cũng viết là バイオリン.|
`;
