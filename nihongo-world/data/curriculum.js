/* Giáo trình: giai đoạn → chương → bài học.
   Khối nội dung (blocks): p (đoạn văn, hỗ trợ **in đậm**), list, tip, warn, ex (ví dụ có audio), table, dialog, kana (thẻ chữ), pairs (chữ dễ nhầm).
   Bài tập soạn sẵn (exercises): {q, show?, say?, opts:[...], a: chỉ số đáp án đúng, why: giải thích}.
   Bài kana tự sinh thêm bài tập từ dữ liệu chữ (js/exercises.js), nên mọi câu hỏi đều có đáp án.
   Điều kiện hoàn thành: đạt tỉ lệ pass ở bài kiểm tra cuối bài. */
JP.data.stages = [
  {id:"s0", no:0, name:"Nhập môn", level:"Zero", status:"ready",
   goal:"Hiểu tiếng Nhật vận hành thế nào, biết cách phát âm và nói được những câu chào hỏi đầu tiên.",
   topics:["Giới thiệu tiếng Nhật","Ba hệ thống chữ viết","Cách phát âm","Cách học và ghi nhớ","Làm quen với câu tiếng Nhật","Mẫu giao tiếp đầu tiên"],
   chapters:[{id:"c0-1", title:"Làm quen với tiếng Nhật", lessons:["L0-01","L0-02","L0-03","L0-04","L0-05"]}]},
  {id:"s1", no:1, name:"Hiragana và Katakana", level:"Zero", status:"ready",
   goal:"Đọc và viết được toàn bộ Hiragana, Katakana, kể cả âm đục, âm ghép, âm ngắt và trường âm.",
   topics:["Bảng Hiragana","Bảng Katakana","Âm đục và bán đục","Âm ghép","Âm ngắt","Trường âm","Quy tắc phát âm","Luyện nhận diện","Luyện viết theo thứ tự nét","Kiểm tra tổng hợp"],
   chapters:[
     {id:"c1-1", title:"Hiragana cơ bản", lessons:["L1-01","L1-02","L1-03","L1-04","L1-05","L1-06","L1-07","L1-08","L1-09"]},
     {id:"c1-2", title:"Hiragana mở rộng", lessons:["L1-10","L1-11","L1-12","L1-13","L1-14","L1-15"]},
     {id:"c1-3", title:"Katakana", lessons:["L1-16","L1-17","L1-18","L1-19","L1-20","L1-21","L1-22","L1-23","L1-24","L1-25"]},
     {id:"c1-4", title:"Tổng kết giai đoạn", lessons:["L1-26"]}]},
  {id:"s2", no:2, name:"JLPT N5", level:"N5", status:"planned", phase:"C",
   goal:"Giao tiếp cơ bản hằng ngày, đọc câu ngắn, nghe hội thoại chậm. Tương đương khoảng 800 từ, 100 Kanji.",
   topics:["Từ vựng cơ bản","Kanji cơ bản","Ngữ pháp sơ cấp","Danh từ, động từ, tính từ","Trợ từ","Chia động từ","Câu khẳng định, phủ định, nghi vấn","Thời gian, ngày tháng, số đếm","Gia đình, trường học, công việc","Giao tiếp cơ bản","Nghe hiểu và đọc hiểu"], chapters:[]},
  {id:"s3", no:3, name:"JLPT N4", level:"N4", status:"planned", phase:"F",
   goal:"Hiểu hội thoại đời sống và đoạn văn ngắn. Khoảng 1.500 từ, 300 Kanji.",
   topics:["Mở rộng từ vựng và Kanji","Các thể động từ","Ngữ pháp trung cấp cơ bản","Câu ghép","Mong muốn, nguyên nhân, điều kiện","Hội thoại đời sống","Đọc đoạn văn","Nghe hội thoại dài hơn"], chapters:[]},
  {id:"s4", no:4, name:"JLPT N3", level:"N3", status:"planned", phase:"F",
   goal:"Đọc hiểu văn bản thường gặp, nghe hội thoại tự nhiên, giao tiếp công việc cơ bản.",
   topics:["Ngữ pháp trung cấp","Từ vựng theo chủ đề","Kanji nâng cao","Đọc hiểu văn bản","Nghe hội thoại tự nhiên","Biểu đạt quan điểm","Giao tiếp công việc cơ bản"], chapters:[]},
  {id:"s5", no:5, name:"JLPT N2", level:"N2", status:"planned", phase:"F",
   goal:"Đọc văn bản phức tạp, nghe ở tốc độ tự nhiên, dùng ngôn ngữ trang trọng trong công việc.",
   topics:["Ngữ pháp nâng cao","Từ vựng học thuật và công việc","Kanji nâng cao","Đọc hiểu văn bản phức tạp","Nghe tốc độ tự nhiên","Ngôn ngữ trang trọng","Hội thoại chuyên sâu"], chapters:[]},
  {id:"s6", no:6, name:"JLPT N1", level:"N1", status:"planned", phase:"F",
   goal:"Hiểu tài liệu phức tạp và nội dung chuyên sâu, nắm sắc thái ngôn ngữ.",
   topics:["Ngữ pháp cao cấp","Từ vựng chuyên sâu","Kanji nâng cao","Đọc hiểu tài liệu phức tạp","Nghe nội dung chuyên sâu","Sắc thái ngôn ngữ","Tiếng Nhật học thuật và chuyên môn"], chapters:[]}
];

JP.data.lessons = [
/* ================= GIAI ĐOẠN 0 ================= */
{id:"L0-01", stage:"s0", chapter:"c0-1", kind:"intro", minutes:10, title:"Làm quen tiếng Nhật và cách học",
 goals:["Biết tiếng Nhật gồm những thành phần nào","Hiểu JLPT đo gì và không đo gì","Biết cách học 30 phút mỗi ngày với app"],
 prereq:[],
 blocks:[
  {t:"p", text:"Tiếng Nhật là ngôn ngữ chính của Nhật Bản, có khoảng 125 triệu người sử dụng. Với người Việt, tiếng Nhật có nhiều điểm thuận lợi: nhiều từ Hán Nhật có âm gần với từ Hán Việt (ví dụ 学生 がくせい – học sinh), và tiếng Nhật **không có thanh điệu** như tiếng Việt."},
  {t:"p", text:"Điểm khác lớn nhất: **động từ đứng cuối câu**. Người Nhật nói \"Tôi cơm ăn\" thay vì \"Tôi ăn cơm\". Ý nghĩa ngữ pháp được đánh dấu bằng **trợ từ** nhỏ đứng sau danh từ."},
  {t:"table", head:["Cấp JLPT","Mức độ (tham khảo)"], rows:[["N5","Sơ cấp: chào hỏi, câu đơn giản, đọc Hiragana, Katakana và Kanji cơ bản"],["N4","Sơ cấp hoàn chỉnh: hội thoại đời sống chậm"],["N3","Trung cấp: đọc báo đơn giản, hội thoại gần tự nhiên"],["N2","Trung cao cấp: làm việc trong công ty Nhật, đọc báo"],["N1","Cao cấp: văn bản phức tạp, chuyên môn"]]},
  {t:"warn", text:"JLPT chỉ thi kiến thức ngôn ngữ (từ vựng, chữ, ngữ pháp), đọc hiểu và nghe hiểu. **Không thi nói và viết**. Vì vậy app luôn có phần luyện nói, viết và hội thoại song song. Đạt N1 không đồng nghĩa với giao tiếp thành thạo."},
  {t:"p", text:"App dùng bốn nguyên tắc học đã được nghiên cứu nhiều:"},
  {t:"list", items:["**Lặp lại ngắt quãng**: ôn đúng lúc sắp quên, khoảng cách ôn dãn dần (1 ngày, 3 ngày, 1 tuần…).","**Chủ động nhớ lại**: tự trả lời trước khi xem đáp án.","**Học qua ngữ cảnh**: mỗi chữ, mỗi từ đều có ví dụ thật.","**Nghe và nói ra tiếng**: luôn nghe mẫu và đọc to theo."]},
  {t:"table", head:["Thời gian","Việc làm mỗi ngày (30 phút)"], rows:[["5 phút","Ôn kiến thức cũ đến hạn"],["10 phút","Học bài mới"],["10 phút","Làm bài tập, luyện viết, luyện nghe"],["5 phút","Kiểm tra nhanh và ghi nhận kết quả"]]},
  {t:"tip", text:"Học đều mỗi ngày quan trọng hơn học nhiều một lúc. Bạn có thể đổi số phút mục tiêu trong Hồ sơ học tập."}
 ],
 exercises:[
  {q:"Trong câu tiếng Nhật, động từ thường đứng ở đâu?", opts:["Đầu câu","Giữa câu","Cuối câu","Ở đâu cũng được"], a:2, why:"Tiếng Nhật có trật tự Chủ ngữ – Tân ngữ – Động từ, động từ đứng cuối câu: わたしは パンを たべます (Tôi bánh mì ăn)."},
  {q:"Cấp độ JLPT dễ nhất là cấp nào?", opts:["N1","N3","N5","N10"], a:2, why:"JLPT có 5 cấp, N5 dễ nhất và N1 khó nhất. Không có cấp N10."},
  {q:"JLPT có thi kỹ năng nói không?", opts:["Có, thi nói trực tiếp","Không, chỉ thi kiến thức ngôn ngữ, đọc và nghe","Chỉ cấp N1 mới thi nói","Có, thi qua điện thoại"], a:1, why:"JLPT gồm phần kiến thức ngôn ngữ, đọc hiểu và nghe hiểu. Không có phần thi nói và viết."},
  {q:"\"Chủ động nhớ lại\" nghĩa là gì?", opts:["Đọc đi đọc lại đáp án nhiều lần","Tự trả lời trong đầu trước khi xem đáp án","Chép lại bài 10 lần","Nghe nhạc khi học"], a:1, why:"Việc cố gắng tự nhớ lại trước khi xem đáp án giúp trí nhớ bền hơn nhiều so với chỉ đọc lại."},
  {q:"Tiếng Nhật có thanh điệu (dấu sắc, huyền…) như tiếng Việt không?", opts:["Có, 6 thanh như tiếng Việt","Không, tiếng Nhật dùng cao độ cao – thấp giữa các âm","Có, 4 thanh như tiếng Trung","Chỉ có ở Kanji"], a:1, why:"Tiếng Nhật không có thanh điệu như tiếng Việt. Thay vào đó các nhịp có cao độ cao hoặc thấp (trọng âm cao độ)."}
 ],
 pass:0.8},

{id:"L0-02", stage:"s0", chapter:"c0-1", kind:"intro", minutes:10, title:"Ba hệ thống chữ viết",
 goals:["Phân biệt Hiragana, Katakana, Kanji","Biết romaji chỉ là công cụ hỗ trợ","Nhận ra cả ba loại chữ trong một câu"],
 prereq:["L0-01"],
 blocks:[
  {t:"p", text:"Tiếng Nhật viết bằng **ba loại chữ cùng lúc** trong một câu:"},
  {t:"table", head:["Loại chữ","Dùng để","Ví dụ"], rows:[["Hiragana (ひらがな)","Từ thuần Nhật, trợ từ, đuôi động từ, tính từ. Nét mềm, tròn.","あめ (mưa), を, たべます"],["Katakana (カタカナ)","Từ mượn nước ngoài, tên người/nước ngoài, nhấn mạnh. Nét thẳng, góc cạnh.","コーヒー (cà phê), ベトナム"],["Kanji (漢字)","Chữ Hán mang nghĩa: danh từ, gốc động từ, tính từ.","私 (tôi), 水 (nước), 飲 (uống)"]]},
  {t:"ex", items:[{jp:"私はコーヒーを飲みます。", ro:"watashi wa koohii o nomimasu.", vi:"Tôi uống cà phê.", note:"私 và 飲 là Kanji; は, を, みます là Hiragana; コーヒー là Katakana."}]},
  {t:"p", text:"Hiragana và Katakana mỗi bảng có 46 chữ cơ bản, đọc giống hệt nhau, chỉ khác hình dạng: あ và ア đều đọc là \"a\". Kanji có khoảng 2.136 chữ thường dụng (Jōyō Kanji). Người học thường học Kanji dần theo cấp độ JLPT."},
  {t:"p", text:"**Romaji** là cách viết tiếng Nhật bằng chữ cái Latin (watashi, koohii). Người Nhật không dùng romaji để viết câu. App chỉ hiện romaji ở giai đoạn đầu và giảm dần, để bạn quen đọc thẳng chữ Nhật."},
  {t:"warn", text:"Đừng học thuộc romaji thay cho chữ Nhật. Trong các bài tập của app, bạn luôn phải nhận diện được chữ Nhật, không chỉ nhớ romaji."},
  {t:"p", text:"Khi Kanji khó, người Nhật viết cách đọc nhỏ phía trên gọi là **furigana**, ví dụ 私(わたし). App dùng furigana cho Kanji bạn chưa học."}
 ],
 exercises:[
  {q:"Từ コーヒー (cà phê) được viết bằng loại chữ nào?", opts:["Hiragana","Katakana","Kanji","Romaji"], a:1, why:"コーヒー là từ mượn từ tiếng nước ngoài (coffee) nên viết bằng Katakana, nét thẳng góc cạnh."},
  {q:"Trợ từ を trong câu 私はコーヒーを飲みます thuộc loại chữ nào?", opts:["Hiragana","Katakana","Kanji","Furigana"], a:0, why:"Trợ từ luôn viết bằng Hiragana."},
  {q:"あ và ア khác nhau thế nào?", opts:["Đọc khác nhau","Cùng đọc là a, khác hình dạng","あ là Kanji","ア chỉ dùng cho số đếm"], a:1, why:"Mỗi âm có một chữ Hiragana và một chữ Katakana tương ứng, đọc giống nhau."},
  {q:"Romaji được dùng như thế nào?", opts:["Người Nhật dùng để viết hằng ngày","Là chữ viết chính thức thay Kanji","Là phiên âm Latin hỗ trợ người học, không dùng để viết câu","Chỉ dùng trong JLPT"], a:2, why:"Romaji chỉ là cách phiên âm, hữu ích lúc mới học nhưng không phải cách người Nhật viết."},
  {q:"Chữ nhỏ ghi cách đọc phía trên Kanji gọi là gì?", opts:["Romaji","Katakana","Furigana","Dakuten"], a:2, why:"Furigana là kana nhỏ ghi cách đọc của Kanji."}
 ],
 pass:0.8},

{id:"L0-03", stage:"s0", chapter:"c0-1", kind:"intro", minutes:12, title:"Phát âm: nguyên âm, nhịp và cao độ",
 goals:["Phát âm đúng 5 nguyên âm","Hiểu khái niệm nhịp (mora)","Biết trường âm, âm ngắt làm đổi nghĩa từ","Biết tiếng Nhật dùng cao độ, không dùng thanh điệu"],
 prereq:["L0-02"],
 blocks:[
  {t:"p", text:"Tiếng Nhật chỉ có **5 nguyên âm**. Hãy bấm nút loa để nghe và đọc theo."},
  {t:"ex", items:[{jp:"あ", ro:"a", vi:"Gần với \"a\" tiếng Việt."},{jp:"い", ro:"i", vi:"Gần với \"i\"."},{jp:"う", ro:"u", vi:"Gần với \"ư\": môi không tròn, không chu ra như \"u\" tiếng Việt."},{jp:"え", ro:"e", vi:"Gần với \"ê\"."},{jp:"お", ro:"o", vi:"Gần với \"ô\"."}]},
  {t:"p", text:"Đơn vị nhịp của tiếng Nhật gọi là **mora**. Mỗi chữ kana là một nhịp đều nhau, kể cả ん, chữ っ nhỏ và phần kéo dài. Ví dụ にほん (Nhật Bản) có 3 nhịp: に・ほ・ん."},
  {t:"p", text:"Vì vậy **độ dài âm làm đổi nghĩa từ**:"},
  {t:"ex", items:[
    {jp:"おばさん", ro:"obasan", vi:"cô, dì (4 nhịp)"},
    {jp:"おばあさん", ro:"obaasan", vi:"bà (5 nhịp, kéo dài âm a)"},
    {jp:"きて", ro:"kite", vi:"hãy đến (2 nhịp)"},
    {jp:"きって", ro:"kitte", vi:"con tem (3 nhịp, có nhịp ngắt)"}]},
  {t:"p", text:"Tiếng Nhật **không có thanh điệu** như tiếng Việt, mà có **cao độ** cao hoặc thấp trên từng nhịp. Ví dụ theo giọng Tokyo: はし (箸 – đôi đũa) đọc cao rồi thấp, còn はし (橋 – cây cầu) đọc thấp rồi cao. Ở mức sơ cấp, bạn chỉ cần nghe và bắt chước giọng mẫu."},
  {t:"table", head:["Lỗi người Việt hay gặp","Cách sửa"], rows:[
    ["Thêm dấu thanh (đọc \"xin chào\" thành giọng Việt)","Đọc đều, nhẹ, không lên xuống như thanh sắc, huyền"],
    ["Đọc つ (tsu) thành \"chư\"","Đầu lưỡi chạm lợi trên, bật ra \"ts\""],
    ["Đọc ふ (fu) thành \"phu\"","Hai môi khép gần, thổi hơi nhẹ, răng không chạm môi"],
    ["Bỏ qua trường âm hoặc âm ngắt","Đếm nhịp: mỗi nhịp dài bằng nhau"],
    ["Đọc ら行 thành \"r\" rung lưỡi","Lưỡi chạm nhẹ một lần vào lợi trên, âm giữa r, l và đ"]]},
  {t:"tip", text:"Âm thanh trong app dùng giọng đọc tiếng Nhật cài trên thiết bị. Nếu không nghe được tiếng, vào Hồ sơ → Âm thanh để xem hướng dẫn cài giọng đọc."}
 ],
 exercises:[
  {q:"Tiếng Nhật có bao nhiêu nguyên âm?", opts:["3","5","7","12"], a:1, why:"Tiếng Nhật có 5 nguyên âm: a, i, u, e, o."},
  {q:"Nguyên âm う (u) gần với âm nào của tiếng Việt nhất?", opts:["u (tròn môi)","ư (không tròn môi)","ô","ơ"], a:1, why:"う phát âm với môi không tròn, gần với \"ư\" hơn là \"u\" của tiếng Việt."},
  {q:"にほん (Nhật Bản) có bao nhiêu nhịp?", show:"にほん", opts:["1","2","3","4"], a:2, why:"に・ほ・ん: ん cũng tính là một nhịp riêng."},
  {q:"おばあさん khác おばさん thế nào?", opts:["Không khác gì","おばあさん là bà, kéo dài âm a; おばさん là cô/dì","おばあさん là cô/dì","Chỉ khác cách viết, nghĩa giống nhau"], a:1, why:"Trường âm (kéo dài) làm đổi nghĩa: おばあさん (5 nhịp) là bà, おばさん (4 nhịp) là cô/dì."},
  {q:"きって (con tem) khác きて (hãy đến) ở điểm nào?", opts:["きって có nhịp ngắt っ","きって có dấu thanh","Không khác","きって đọc nhanh hơn"], a:0, why:"Chữ っ nhỏ tạo một nhịp ngắt, biến きて (2 nhịp) thành きって (3 nhịp) với nghĩa khác."}
 ],
 pass:0.8},

{id:"L0-04", stage:"s0", chapter:"c0-1", kind:"intro", minutes:10, title:"Câu tiếng Nhật đầu tiên",
 goals:["Nắm trật tự câu cơ bản","Biết mẫu câu N は N です","Biết cách đặt câu hỏi với か","Biết は, を, へ khi là trợ từ đọc khác"],
 prereq:["L0-03"],
 blocks:[
  {t:"p", text:"Mẫu câu đầu tiên: **A は B です** = A là B. は đánh dấu chủ đề, です là đuôi lịch sự (≈ \"là\")."},
  {t:"ex", items:[
    {jp:"わたしは がくせいです。", ro:"watashi wa gakusei desu.", vi:"Tôi là sinh viên."},
    {jp:"わたしは ベトナムじんです。", ro:"watashi wa betonamujin desu.", vi:"Tôi là người Việt Nam."}]},
  {t:"p", text:"Thêm **か** vào cuối câu để thành câu hỏi. Không cần đảo trật tự từ."},
  {t:"ex", items:[{jp:"がくせいですか。", ro:"gakusei desu ka.", vi:"Bạn là sinh viên phải không?"},{jp:"はい、がくせいです。", ro:"hai, gakusei desu.", vi:"Vâng, tôi là sinh viên."}]},
  {t:"p", text:"Với động từ, động từ luôn đứng cuối. Trợ từ **を** đánh dấu đối tượng của hành động."},
  {t:"ex", items:[{jp:"わたしは パンを たべます。", ro:"watashi wa pan o tabemasu.", vi:"Tôi ăn bánh mì. (Tôi – bánh mì – ăn)"}]},
  {t:"warn", text:"Ba chữ có cách đọc đặc biệt khi làm trợ từ: **は đọc là wa**, **を đọc là o**, **へ đọc là e**. Trong từ thông thường chúng vẫn đọc ha, o, he (ví dụ はな – hana, へや – heya)."},
  {t:"p", text:"App dạy **thể lịch sự (です/ます)** trước, vì đây là cách nói an toàn với người lạ, đồng nghiệp, cấp trên. Thể thông thường dùng với bạn bè thân sẽ học sau và luôn được ghi chú rõ."}
 ],
 exercises:[
  {q:"Chọn câu đúng trật tự: \"Tôi ăn bánh mì\"", opts:["わたしは たべます パンを。","パンを わたしは。たべます","わたしは パンを たべます。","たべます わたしは パンを。"], a:2, why:"Trật tự chuẩn: Chủ đề (わたしは) – Đối tượng (パンを) – Động từ cuối câu (たべます)."},
  {q:"Trong câu わたしは がくせいです, chữ は đọc là gì?", show:"わたしは がくせいです。", opts:["ha","wa","ba","a"], a:1, why:"は là trợ từ chủ đề nên đọc là wa."},
  {q:"Làm sao để biến がくせいです thành câu hỏi?", opts:["Đảo です lên đầu câu","Thêm か vào cuối câu","Thêm を","Lên giọng ở đầu câu"], a:1, why:"Chỉ cần thêm か vào cuối: がくせいですか。"},
  {q:"Trợ từ を đọc là gì?", opts:["wo","o","ho","wa"], a:1, why:"Trong tiếng Nhật hiện đại, trợ từ を đọc là o."},
  {q:"Vì sao nên học thể lịch sự です/ます trước?", opts:["Vì thể thông thường sai ngữ pháp","Vì đây là cách nói an toàn với người lạ, đồng nghiệp, cấp trên","Vì JLPT chỉ có thể lịch sự","Vì người Nhật không dùng thể thông thường"], a:1, why:"Thể lịch sự dùng được trong hầu hết tình huống với người chưa thân. Thể thông thường vẫn đúng nhưng chỉ dùng với người thân."}
 ],
 pass:0.8},

{id:"L0-05", stage:"s0", chapter:"c0-1", kind:"intro", minutes:12, title:"Những câu giao tiếp đầu tiên",
 goals:["Chào hỏi theo thời điểm trong ngày","Cảm ơn, xin lỗi, xin phép","Tự giới thiệu ngắn lần đầu gặp"],
 prereq:["L0-04"],
 blocks:[
  {t:"table", head:["Câu","Romaji","Nghĩa và cách dùng"], rows:[
    ["おはようございます","ohayou gozaimasu","Chào buổi sáng (lịch sự). Với bạn thân: おはよう."],
    ["こんにちは","konnichiwa","Xin chào (ban ngày). は cuối đọc là wa. Ít dùng với đồng nghiệp hằng ngày."],
    ["こんばんは","konbanwa","Chào buổi tối."],
    ["ありがとうございます","arigatou gozaimasu","Cảm ơn (lịch sự)."],
    ["すみません","sumimasen","Xin lỗi; xin phép; gọi người khác (ví dụ gọi phục vụ)."],
    ["はじめまして","hajimemashite","Lần đầu gặp mặt (chỉ nói lần đầu)."],
    ["よろしく おねがいします","yoroshiku onegaishimasu","Rất mong được giúp đỡ (cuối lời tự giới thiệu)."],
    ["しつれいします","shitsurei shimasu","Xin phép (khi vào/ra phòng, ngắt lời)."],
    ["おつかれさまでした","otsukaresama deshita","Anh/chị đã vất vả rồi (khi tan làm với đồng nghiệp)."],
    ["おさきに しつれいします","osaki ni shitsurei shimasu","Xin phép về trước (khi tan làm trước đồng nghiệp)."],
    ["さようなら","sayounara","Tạm biệt (khi chia tay lâu). Đồng nghiệp tan làm thường không dùng câu này."]]},
  {t:"dialog", title:"Tự giới thiệu lần đầu gặp", lines:[
    {who:"Lan", jp:"はじめまして。ランです。", ro:"hajimemashite. ran desu.", vi:"Xin chào, lần đầu gặp mặt. Tôi là Lan."},
    {who:"Lan", jp:"ベトナムから きました。", ro:"betonamu kara kimashita.", vi:"Tôi đến từ Việt Nam."},
    {who:"Lan", jp:"よろしく おねがいします。", ro:"yoroshiku onegaishimasu.", vi:"Rất mong được giúp đỡ."},
    {who:"Tanaka", jp:"はじめまして。たなかです。", ro:"hajimemashite. tanaka desu.", vi:"Rất vui được gặp. Tôi là Tanaka."},
    {who:"Tanaka", jp:"こちらこそ、よろしく おねがいします。", ro:"kochira koso, yoroshiku onegaishimasu.", vi:"Chính tôi mới mong được giúp đỡ."}]},
  {t:"tip", text:"Khi tự giới thiệu, không gắn さん vào tên mình. さん chỉ dùng khi gọi người khác (たなかさん)."}
 ],
 exercises:[
  {q:"Gặp đồng nghiệp lúc 8 giờ sáng ở công ty, bạn nói gì?", opts:["こんばんは","おはようございます","さようなら","はじめまして"], a:1, why:"Buổi sáng dùng おはようございます (lịch sự). こんばんは là chào buổi tối."},
  {q:"Lần đầu gặp một người, câu mở đầu phù hợp là:", opts:["はじめまして","おつかれさまでした","すみません","しつれいします"], a:0, why:"はじめまして chỉ dùng trong lần gặp đầu tiên."},
  {q:"Kết thúc phần tự giới thiệu, bạn nói:", opts:["ありがとうございます","よろしく おねがいします","こんにちは","さようなら"], a:1, why:"よろしく おねがいします là câu kết chuẩn khi tự giới thiệu."},
  {q:"Tan làm, chào đồng nghiệp còn ở lại, câu phù hợp nhất là:", opts:["さようなら","おはようございます","おさきに しつれいします","はじめまして"], a:2, why:"おさきに しつれいします (xin phép về trước) là câu chuẩn ở công sở. さようなら mang sắc thái chia tay lâu."},
  {q:"Tự giới thiệu tên mình là Lan, câu nào đúng?", opts:["ランさんです。","ランです。","さんランです。","ランをです。"], a:1, why:"Không gắn さん vào tên của chính mình."},
  {q:"Muốn gọi nhân viên phục vụ trong nhà hàng, bạn nói:", opts:["すみません","さようなら","おやすみなさい","はじめまして"], a:0, why:"すみません còn dùng để gây sự chú ý một cách lịch sự."}
 ],
 pass:0.8},

/* ================= GIAI ĐOẠN 1: HIRAGANA ================= */
{id:"L1-01", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng あ", rows:["a"],
 goals:["Đọc và viết あ い う え お","Nhận diện 5 nguyên âm trong từ"], prereq:["L0-03"],
 blocks:[
  {t:"p", text:"Hàng あ gồm 5 nguyên âm, là nền tảng của mọi chữ khác. Mỗi chữ kana sau này đều kết thúc bằng một trong 5 nguyên âm này (trừ ん)."},
  {t:"tip", text:"Với mỗi chữ: xem thứ tự nét, nghe, đọc to, rồi tự viết vào khung luyện viết. Viết đúng thứ tự nét giúp chữ cân đối và dễ nhận ra khi đọc chữ viết tay."}]},
{id:"L1-02", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng か", rows:["ka"],
 goals:["Đọc và viết か き く け こ"], prereq:["L1-01"],
 blocks:[{t:"p", text:"Hàng か = phụ âm k + 5 nguyên âm. Âm k của tiếng Nhật nhẹ hơn \"kh\" tiếng Việt, gần với \"c/k\"."},{t:"tip", text:"き có hai nét ngang, đừng nhầm với さ chỉ có một nét ngang (sẽ học ở bài sau)."}]},
{id:"L1-03", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng さ", rows:["sa"],
 goals:["Đọc và viết さ し す せ そ","Phát âm đúng し (shi)"], prereq:["L1-02"],
 blocks:[{t:"p", text:"Hàng さ = s + nguyên âm, nhưng **し đọc là shi** (gần \"si\" uốn lưỡi nhẹ), không phải \"si\"."},{t:"tip", text:"Trong です, ます, âm す cuối câu thường được đọc rất nhẹ, gần như \"des\", \"mas\"."}],
 exercises:[{q:"し đọc là gì?", show:"し", opts:["si","shi","chi","sa"], a:1, why:"Theo cách phiên âm Hepburn dùng phổ biến, し là shi. Một số bàn phím chấp nhận gõ si, nhưng âm thực tế gần shi."}]},
{id:"L1-04", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng た", rows:["ta"],
 goals:["Đọc và viết た ち つ て と","Phát âm đúng ち (chi) và つ (tsu)"], prereq:["L1-03"],
 blocks:[{t:"p", text:"Hàng た có hai âm đặc biệt: **ち = chi** (gần \"chi\" tiếng Việt nhưng nhẹ hơn) và **つ = tsu** (đầu lưỡi chạm lợi trên rồi bật \"ts\")."},{t:"warn", text:"Người Việt hay đọc つ thành \"chư\" hoặc \"tư\". Hãy nghe kỹ mẫu và đọc theo nhiều lần."}],
 exercises:[{q:"つ đọc là gì?", show:"つ", opts:["tu","chu","tsu","su"], a:2, why:"つ đọc là tsu: âm \"ts\" bật nhẹ rồi nguyên âm u."}]},
{id:"L1-05", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng な", rows:["na"],
 goals:["Đọc và viết な に ぬ ね の"], prereq:["L1-04"],
 blocks:[{t:"p", text:"Hàng な = n + nguyên âm. Chú ý ぬ và ね đều có vòng ở cuối nét, dễ nhầm với め (học ở hàng ま)."}]},
{id:"L1-06", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng は", rows:["ha"],
 goals:["Đọc và viết は ひ ふ へ ほ","Phát âm đúng ふ (fu)","Biết は, へ khi làm trợ từ"], prereq:["L1-05"],
 blocks:[{t:"p", text:"**ふ đọc là fu**: hai môi khép gần, thổi hơi nhẹ. Không đọc như \"phu\" tiếng Việt (răng chạm môi)."},{t:"warn", text:"Khi làm trợ từ: **は đọc là wa** (わたしは), **へ đọc là e** (がっこうへ). Trong từ thường vẫn đọc ha, he: はな (hana), へや (heya)."}],
 exercises:[{q:"Trong câu わたしは がくせいです, は đọc là gì?", show:"わたしは", opts:["ha","wa","ba","he"], a:1, why:"は làm trợ từ chủ đề nên đọc wa."},{q:"Trong từ へや (căn phòng), へ đọc là gì?", show:"へや", opts:["e","he","ha","we"], a:1, why:"へ chỉ đọc e khi là trợ từ chỉ hướng. Trong từ thường đọc he."}]},
{id:"L1-07", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:12, title:"Hiragana hàng ま", rows:["ma"],
 goals:["Đọc và viết ま み む め も"], prereq:["L1-06"],
 blocks:[{t:"p", text:"Hàng ま = m + nguyên âm. Phân biệt め (không có vòng) với ぬ (có vòng nhỏ ở cuối)."}]},
{id:"L1-08", stage:"s1", chapter:"c1-1", kind:"kana", script:"hira", minutes:15, title:"Hiragana hàng や, ら, わ và ん", rows:["ya","ra","wa","n"],
 goals:["Đọc và viết や ゆ よ, ら り る れ ろ, わ を ん","Phát âm âm ら","Biết cách đọc ん theo âm phía sau"], prereq:["L1-07"],
 blocks:[
  {t:"p", text:"Hàng や chỉ có 3 chữ: や ゆ よ. Hàng わ hiện chỉ dùng わ và を."},
  {t:"p", text:"**Hàng ら**: lưỡi chạm nhẹ một lần vào lợi trên, âm nằm giữa r, l và đ của tiếng Việt. Không rung lưỡi."},
  {t:"p", text:"**を** đọc là o, gần như chỉ dùng làm trợ từ chỉ đối tượng: みずを のみます (uống nước)."},
  {t:"p", text:"**ん** là một nhịp riêng. Cách đọc thay đổi theo âm phía sau: gần \"m\" trước ば・ぱ・ま (えんぴつ – empitsu), gần \"ng\" trước か・が (ぎんこう), và \"n\" trong các trường hợp khác."}]},
{id:"L1-09", stage:"s1", chapter:"c1-1", kind:"review", script:"hira", minutes:15, title:"Ôn tập Hiragana cơ bản và chữ dễ nhầm", rows:["a","ka","sa","ta","na","ha","ma","ya","ra","wa","n"], focusPairs:true,
 goals:["Ôn 46 chữ Hiragana cơ bản","Phân biệt các cặp chữ dễ nhầm"], prereq:["L1-08"],
 blocks:[{t:"p", text:"Bài này không có chữ mới. Hãy xem các cặp chữ dễ nhầm dưới đây rồi làm bài kiểm tra tổng hợp 46 chữ."},{t:"pairs", script:"hira"}]},

{id:"L1-10", stage:"s1", chapter:"c1-2", kind:"kana", script:"hira", minutes:15, title:"Âm đục: が ざ だ ば", rows:["ga","za","da","ba"],
 goals:["Đọc âm đục với dấu ゛","Biết じ/ぢ và ず/づ đọc giống nhau"], prereq:["L1-09"],
 blocks:[
  {t:"p", text:"Thêm dấu **゛ (dakuten)** vào góc trên bên phải: k → g, s → z, t → d, h → b. Ví dụ か → が, さ → ざ, た → だ, は → ば."},
  {t:"table", head:["Gốc","Âm đục"], rows:[["か ka","が ga"],["さ sa / し shi","ざ za / じ ji"],["た ta / ち chi / つ tsu","だ da / ぢ ji / づ zu"],["は ha","ば ba"]]},
  {t:"warn", text:"じ và ぢ đều đọc ji, ず và づ đều đọc zu. Thông thường viết じ, ず. ぢ, づ chỉ xuất hiện trong một số từ, chủ yếu khi ghép từ (はな + ち → はなぢ) hoặc âm lặp (つづく)."}]},
{id:"L1-11", stage:"s1", chapter:"c1-2", kind:"kana", script:"hira", minutes:10, title:"Âm bán đục: ぱ", rows:["pa"],
 goals:["Đọc âm bán đục với dấu ゜"], prereq:["L1-10"],
 blocks:[{t:"p", text:"Dấu **゜ (handakuten)** là vòng tròn nhỏ, chỉ dùng cho hàng は: は → ぱ (pa), ひ → ぴ, ふ → ぷ, へ → ぺ, ほ → ぽ."},{t:"tip", text:"So sánh ba dạng: は (ha) – ば (ba) – ぱ (pa)."}]},
{id:"L1-12", stage:"s1", chapter:"c1-2", kind:"kana", script:"hira", minutes:15, title:"Âm ghép (yōon)", yoon:true,
 goals:["Đọc âm ghép きゃ, しゅ, ちょ…","Biết âm ghép chỉ là 1 nhịp"], prereq:["L1-11"],
 blocks:[
  {t:"p", text:"Chữ hàng い (き, し, ち, に, ひ, み, り, ぎ, じ, び, ぴ) + **ゃ ゅ ょ viết nhỏ** tạo thành một âm ghép, đọc liền thành **một nhịp**: き + ゃ = きゃ (kya)."},
  {t:"warn", text:"Viết nhỏ hay to làm đổi nghĩa: びょういん (byouin – bệnh viện) khác びよういん (biyouin – tiệm làm tóc)."},
  {t:"ex", items:[{jp:"びょういん", ro:"byouin", vi:"bệnh viện (4 nhịp: びょ・う・い・ん)"},{jp:"びよういん", ro:"biyouin", vi:"tiệm làm tóc (5 nhịp: び・よ・う・い・ん)"}]}]},
{id:"L1-13", stage:"s1", chapter:"c1-2", kind:"rule", script:"hira", minutes:10, title:"Âm ngắt っ", words:["w-kitte","w-zasshi","w-gakkou","w-chotto"],
 goals:["Nhận biết っ nhỏ","Đọc đúng nhịp ngắt","Viết romaji có âm ngắt"], prereq:["L1-12"],
 blocks:[
  {t:"p", text:"Chữ **っ viết nhỏ** không có âm riêng. Nó là một nhịp im lặng ngắn, giống như ngừng lại trước phụ âm tiếp theo. Trong romaji, phụ âm phía sau được gấp đôi: きって → kitte."},
  {t:"ex", items:[{jp:"きて", ro:"kite", vi:"hãy đến"},{jp:"きって", ro:"kitte", vi:"con tem"},{jp:"さか", ro:"saka", vi:"con dốc"},{jp:"さっか", ro:"sakka", vi:"nhà văn"}]},
  {t:"tip", text:"Trước ち, romaji viết thành tch: まっちゃ → matcha."}],
 exercises:[
  {q:"きって (con tem) có bao nhiêu nhịp?", show:"きって", opts:["2","3","4","1"], a:1, why:"き・っ・て: chữ っ nhỏ cũng chiếm một nhịp."},
  {q:"Romaji của ざっし là gì?", show:"ざっし", opts:["zashi","zasshi","zatsushi","zacshi"], a:1, why:"っ làm phụ âm phía sau gấp đôi: shi → sshi."},
  {q:"Từ nào nghĩa là \"con tem\"?", opts:["きて","きって","きいて","きった"], a:1, why:"きって (kitte) là con tem. きて (kite) là \"hãy đến\"."}]},
{id:"L1-14", stage:"s1", chapter:"c1-2", kind:"rule", script:"hira", minutes:12, title:"Trường âm (âm kéo dài)", words:["w-okaasan","w-oniisan","w-kuuki","w-oneesan","w-otousan","w-ookii","w-sensei","w-ginkou"],
 goals:["Nhận biết 5 kiểu trường âm","Đọc đủ độ dài","Viết romaji trường âm"], prereq:["L1-13"],
 blocks:[
  {t:"p", text:"Trường âm là kéo dài nguyên âm thêm **một nhịp**. Trong Hiragana, trường âm được viết bằng cách thêm một nguyên âm:"},
  {t:"table", head:["Cột","Thêm","Ví dụ"], rows:[["あ (a)","あ","おかあさん (mẹ)"],["い (i)","い","おにいさん (anh trai)"],["う (u)","う","くうき (không khí)"],["え (e)","い (thường gặp) hoặc え","せんせい (giáo viên), おねえさん (chị gái)"],["お (o)","う (thường gặp) hoặc お","おとうさん (bố), おおきい (to)"]]},
  {t:"tip", text:"えい và おう thường được đọc kéo dài thành \"ê-ê\", \"ô-ô\": せんせい đọc gần \"sen-sê-ê\". App viết romaji theo đúng chữ kana (sensei, otousan) để bạn dễ gõ phím."}],
 exercises:[
  {q:"Trong おかあさん, phần nào là trường âm?", show:"おかあさん", opts:["お","かあ","さん","Không có"], a:1, why:"か + あ: kéo dài âm a thêm một nhịp."},
  {q:"Từ nào là \"bố\" (của người khác)?", opts:["おとさん","おとうさん","おとおさん","おとーさん"], a:1, why:"Cột お thường kéo dài bằng う: おとうさん."},
  {q:"おおきい (to) có trường âm ở cột お viết bằng chữ gì?", show:"おおきい", opts:["う","お","あ","ー"], a:1, why:"Một số từ như おおきい, とおい viết trường âm cột お bằng お. Đây là trường hợp đặc biệt cần nhớ."},
  {q:"Dấu ー dùng để kéo dài âm trong loại chữ nào?", opts:["Hiragana","Katakana","Kanji","Cả ba"], a:1, why:"Dấu ー là ký hiệu trường âm của Katakana (コーヒー). Hiragana viết thêm nguyên âm."}]},
{id:"L1-15", stage:"s1", chapter:"c1-2", kind:"test", script:"hira", minutes:15, title:"Kiểm tra tổng hợp Hiragana", test:{scope:"hira", count:30}, pass:0.85,
 goals:["Đạt từ 85% trong bài kiểm tra 30 câu về Hiragana"], prereq:["L1-14"],
 blocks:[{t:"p", text:"Bài kiểm tra gồm 30 câu ngẫu nhiên: nhìn chữ đọc romaji, nghe chọn chữ, nhìn romaji chọn chữ, đọc từ. Cần đạt 85% để hoàn thành chương Hiragana."}]},

/* ================= KATAKANA ================= */
{id:"L1-16", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:15, title:"Katakana hàng ア và カ", rows:["a","ka"],
 goals:["Đọc và viết ア→オ, カ→コ","Biết Katakana dùng cho từ ngoại lai"], prereq:["L1-15"],
 blocks:[{t:"p", text:"Katakana có cùng cách đọc với Hiragana, nhưng nét thẳng và góc cạnh hơn. Dùng chủ yếu cho từ mượn nước ngoài, tên người và địa danh nước ngoài, tiếng kêu, và để nhấn mạnh."},{t:"tip", text:"Hãy so sánh mỗi chữ với chữ Hiragana tương ứng hiện trên thẻ: か – カ khá giống nhau, nhưng ア – あ khác hẳn."}]},
{id:"L1-17", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:15, title:"Katakana hàng サ và タ", rows:["sa","ta"],
 goals:["Đọc và viết サ→ソ, タ→ト","Phân biệt シ – ツ, ソ – ン"], prereq:["L1-16"],
 blocks:[{t:"p", text:"Đây là hàng có nhiều chữ dễ nhầm nhất trong Katakana."},{t:"pairs", only:["シ","ツ","ソ","ン"]}]},
{id:"L1-18", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:15, title:"Katakana hàng ナ và ハ", rows:["na","ha"],
 goals:["Đọc và viết ナ→ノ, ハ→ホ"], prereq:["L1-17"],
 blocks:[{t:"p", text:"ヘ (he) gần như giống hệt へ trong Hiragana. ノ chỉ có một nét."}]},
{id:"L1-19", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:15, title:"Katakana hàng マ, ヤ, ラ", rows:["ma","ya","ra"],
 goals:["Đọc và viết マ→モ, ヤ ユ ヨ, ラ→ロ"], prereq:["L1-18"],
 blocks:[{t:"p", text:"Chú ý phân biệt コ, ユ và ロ; ア và マ."}]},
{id:"L1-20", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:12, title:"Katakana ワ, ヲ, ン và dấu trường âm ー", rows:["wa","n"], words:["w-koohii","w-keeki","w-ruuru","w-seetaa"],
 goals:["Đọc và viết ワ ヲ ン","Đọc từ có dấu ー"], prereq:["L1-19"],
 blocks:[{t:"p", text:"ヲ hầu như không dùng trong thực tế (trợ từ luôn viết bằng を Hiragana). Bạn chỉ cần nhận ra nó."},{t:"p", text:"Trong Katakana, trường âm được viết bằng **dấu ー**: コーヒー (koohii), ケーキ (keeki). Khi viết dọc, dấu ー chuyển thành nét dọc."}]},
{id:"L1-21", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:12, title:"Katakana âm đục và bán đục", rows:["ga","za","da","ba","pa"],
 goals:["Đọc ガ ザ ダ バ パ…"], prereq:["L1-20"],
 blocks:[{t:"p", text:"Quy tắc giống Hiragana: thêm ゛ để thành âm đục, thêm ゜ cho hàng ハ để thành âm p."}]},
{id:"L1-22", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:12, title:"Katakana âm ghép và âm ngắt ッ", yoon:true, words:["w-sakkaa","w-robotto","w-beddo","w-chekku"],
 goals:["Đọc キャ, シュ, チョ…","Đọc từ có ッ"], prereq:["L1-21"],
 blocks:[{t:"p", text:"Âm ghép và âm ngắt trong Katakana dùng giống Hiragana: ャ ュ ョ ッ viết nhỏ. Ví dụ シャツ (shatsu), サッカー (sakkaa)."}]},
{id:"L1-23", stage:"s1", chapter:"c1-3", kind:"kana", script:"kata", minutes:12, title:"Âm mở rộng cho từ ngoại lai", ext:true,
 goals:["Đọc ティ, ファ, ウェ, シェ…"], prereq:["L1-22"],
 blocks:[{t:"p", text:"Để ghi âm nước ngoài mà tiếng Nhật không có sẵn, Katakana dùng thêm các tổ hợp với nguyên âm nhỏ ァ ィ ゥ ェ ォ: ティ (ti), ファ (fa), ウェ (we)…"},{t:"tip", text:"Không phải từ nào cũng dùng âm mở rộng. Ví dụ \"ticket\" là チケット (chiketto), nhưng \"party\" là パーティー (paatii). Hãy học theo từng từ."}]},
{id:"L1-24", stage:"s1", chapter:"c1-3", kind:"review", script:"kata", minutes:15, title:"Ôn tập Katakana và chữ dễ nhầm", rows:["a","ka","sa","ta","na","ha","ma","ya","ra","wa","n"], focusPairs:true,
 goals:["Phân biệt các chữ Katakana dễ nhầm"], prereq:["L1-23"],
 blocks:[{t:"pairs", script:"kata"}]},
{id:"L1-25", stage:"s1", chapter:"c1-3", kind:"test", script:"kata", minutes:15, title:"Kiểm tra tổng hợp Katakana", test:{scope:"kata", count:30}, pass:0.85,
 goals:["Đạt từ 85% trong bài kiểm tra 30 câu về Katakana"], prereq:["L1-24"],
 blocks:[{t:"p", text:"30 câu ngẫu nhiên về Katakana và từ ngoại lai. Cần đạt 85% để hoàn thành chương."}]},
{id:"L1-26", stage:"s1", chapter:"c1-4", kind:"test", script:"all", minutes:20, title:"Kiểm tra cuối giai đoạn 1", test:{scope:"all", count:40}, pass:0.85,
 goals:["Đạt từ 85% bài kiểm tra 40 câu gồm Hiragana, Katakana và từ ví dụ"], prereq:["L1-25"],
 blocks:[{t:"p", text:"Bài kiểm tra đầu ra của giai đoạn 1. Đạt 85% nghĩa là bạn đã sẵn sàng học từ vựng và ngữ pháp N5. Điểm này là điểm luyện tập của app, không phải điểm thi JLPT."}]}
];

/* Kiểm tra đầu vào: dùng để gợi ý điểm bắt đầu, không tự đánh dấu hoàn thành bài nào. */
JP.data.placement = {count:20, scope:"all", note:"Bài kiểm tra đầu vào giúp gợi ý bạn nên bắt đầu từ đâu. Kết quả không tự đánh dấu bài học là đã hoàn thành."};
