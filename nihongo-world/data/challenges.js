/* Nhiệm vụ thực tế (bản 1.20.0): nối hội thoại có sẵn với việc đọc thông báo, chọn câu nói và viết câu ngắn.
   Phần soạn thêm CHƯA được người bản ngữ rà soát. talk: mã hội thoại có sẵn (câu đầu tiên của nhiệm vụ là nghe hiểu bài đó).
   Bước: ["reply", tình huống, câu nên nói, sai, sai, vì sao] · ["read", thông báo, câu hỏi, đúng, sai, sai] · ["write", yêu cầu tiếng Việt, [câu chấp nhận], giải thích] */
JP.data.challenges = [
  {id: "H01", title: "Ngày đầu tiên ở công ty Nhật", ctx: "Hôm nay bạn đi làm buổi đầu tiên.", goal: "Chào, tự giới thiệu, nhờ đồng nghiệp giúp.", lessons: ["L2-01", "L2-18"], talk: "C02", steps: [
    ["reply", "Buổi sáng, bạn gặp trưởng nhóm ở cửa.", "おはようございます。", "おやすみなさい。", "さようなら。", "Buổi sáng chào おはようございます."],
    ["read", "かいぎは ごぜん じゅうじから です。へやは にかい です。", "Cuộc họp bắt đầu lúc mấy giờ?", "10 giờ sáng", "2 giờ chiều", "10 giờ tối"],
    ["reply", "Bạn muốn nhờ đồng nghiệp chỉ cách đọc một chữ Hán.", "この かんじの よみかたを おしえて ください。", "この かんじを よんでも いいですか。", "この かんじは いくらですか。", "Nhờ ai làm gì: thể て + ください."],
    ["write", "Viết: “Tôi đến từ Việt Nam.”", ["ベトナムからきました", "わたしはベトナムからきました", "ベトナムから来ました", "私はベトナムから来ました"], "Mẫu: ～から きました."]]},
  {id: "H02", title: "Mua đồ ở cửa hàng", ctx: "Bạn muốn mua một cái cặp và vài quả táo.", goal: "Xin xem hàng, hỏi giá, trả tiền.", lessons: ["L2-03", "L2-09"], talk: "C06", steps: [
    ["reply", "Bạn muốn hỏi giá cái cặp.", "この かばんは いくらですか。", "この かばんは どこですか。", "この かばんは だれのですか。", "Hỏi giá dùng いくら."],
    ["read", "りんご：ひとつ 150えん\nみかん：ひとつ 80えん", "Mua hai quả táo hết bao nhiêu?", "300 yên", "230 yên", "160 yên"],
    ["reply", "Bạn quyết định mua cái này.", "これを ください。", "これは ください。", "これで いいえ。", "Muốn lấy món gì: ～を ください."],
    ["write", "Viết: “Cho tôi hai cái này.”", ["これをふたつください", "これを二つください", "これふたつください"], "Số lượng đứng sau を."]]},
  {id: "H03", title: "Gọi món ở nhà hàng", ctx: "Bạn vào quán ăn trưa với một người bạn.", goal: "Chọn món, gọi món, cảm ơn.", lessons: ["L2-09", "L2-13"], talk: "C07", steps: [
    ["read", "ひるの セット\nラーメン 700えん\nカレー 800えん\nおちゃ 100えん", "Bạn có 800 yên, muốn ăn mì và uống trà. Được không?", "Được, vừa đủ 800 yên", "Không, cần 900 yên", "Được, còn dư 100 yên"],
    ["reply", "Bạn thấy cà ri ngon hơn mì và muốn nói ra.", "ラーメンより カレーの ほうが いいです。", "カレーより ラーメンの ほうが いいです。", "カレーと ラーメンを いいです。", "So sánh: A より B の ほうが."],
    ["reply", "Ăn xong, bạn nói gì?", "ごちそうさまでした。", "いただきます。", "いってきます。", "Sau bữa ăn nói ごちそうさまでした."],
    ["write", "Viết: “Cho tôi nước.”", ["みずをください", "水をください", "おみずをください", "お水をください"], "Mẫu: ～を ください."]]},
  {id: "H04", title: "Đi tàu, đi xe", ctx: "Bạn cần đến ga rồi tới bệnh viện.", goal: "Hỏi đúng xe, đọc giờ chạy.", lessons: ["L2-07", "L2-08"], talk: "C08", steps: [
    ["read", "えき → びょういん\nバス：9じ20ぷん、10じ00ぷん\nじかん：20ぷん", "Cần đến bệnh viện trước 10 giờ. Đi chuyến nào?", "Chuyến 9:20", "Chuyến 10:00", "Chuyến nào cũng được"],
    ["reply", "Bạn muốn hỏi tàu này có đến Tokyo không.", "この でんしゃは とうきょうへ いきますか。", "この でんしゃは とうきょうで いきますか。", "とうきょうは この でんしゃですか。", "Đích đến dùng へ hoặc に."],
    ["reply", "Người ta chỉ đúng xe cho bạn. Bạn cảm ơn.", "ありがとうございます。", "すみません、いりません。", "おめでとうございます。", "Cảm ơn: ありがとうございます."],
    ["write", "Viết: “Tôi đi bằng tàu điện.”", ["でんしゃでいきます", "わたしはでんしゃでいきます", "電車で行きます", "私は電車で行きます"], "Phương tiện dùng で."]]},
  {id: "H05", title: "Hỏi đường", ctx: "Bạn bị lạc gần ga.", goal: "Hỏi chỗ và hiểu câu chỉ đường.", lessons: ["L2-03", "L2-15"], talk: "C04", steps: [
    ["reply", "Bạn muốn hỏi bưu điện ở đâu.", "すみません、ゆうびんきょくは どこですか。", "すみません、ゆうびんきょくは なんですか。", "すみません、ゆうびんきょくは いくらですか。", "Hỏi chỗ: どこ."],
    ["read", "ぎんこうは えきの まえです。ゆうびんきょくは ぎんこうの となりです。", "Bưu điện ở đâu?", "Cạnh ngân hàng", "Trong nhà ga", "Sau nhà ga"],
    ["write", "Viết: “Nhà ga ở đâu?”", ["えきはどこですか", "駅はどこですか", "すみません、えきはどこですか", "すみません、駅はどこですか"], "Mẫu: ～は どこですか."]]},
  {id: "H06", title: "Giới thiệu bản thân", ctx: "Bạn tham gia một buổi gặp mặt.", goal: "Nói tên, quê, công việc, sở thích.", lessons: ["L2-01", "L2-14"], talk: "C03", steps: [
    ["reply", "Gặp lần đầu, bạn mở lời.", "はじめまして。", "おひさしぶりです。", "おやすみなさい。", "Lần đầu gặp: はじめまして."],
    ["reply", "Người ta hỏi しゅみは なんですか。", "おんがくを きくことです。", "かいしゃいんです。", "にじゅうごさいです。", "しゅみ là sở thích."],
    ["write", "Viết: “Tôi là học sinh.”", ["わたしはがくせいです", "がくせいです", "私は学生です", "学生です"], "Mẫu: ～は ～です."]]},
  {id: "H07", title: "Sắp xếp lịch hẹn", ctx: "Bạn muốn rủ bạn đi ăn cuối tuần.", goal: "Rủ, hẹn giờ, xác nhận.", lessons: ["L2-05", "L2-10"], talk: "C10", steps: [
    ["reply", "Bạn rủ bạn đi xem phim.", "いっしょに えいがを みませんか。", "いっしょに えいがを みました。", "いっしょに えいがを みないで ください。", "Rủ rê: ～ませんか."],
    ["read", "どようび：しごと\nにちようび：ひま（ごご）", "Bạn kia rảnh lúc nào?", "Chiều Chủ nhật", "Thứ Bảy", "Sáng Chủ nhật"],
    ["write", "Viết: “Mấy giờ thì được?” (hỏi giờ hẹn)", ["なんじにしますか", "何時にしますか", "なんじがいいですか", "何時がいいですか"], "Hỏi giờ hẹn: なんじに しますか."]]}
];
/* Thêm đề viết lời nhắn vào Dịch và viết */
JP.data.compose.push(
  ["msg-late", "Lời nhắn: đến muộn", "Viết 2–3 câu báo bạn sẽ đến muộn và xin lỗi.", "すみません。バスが おくれました。じゅっぷん おそく なります。", "Xin lỗi. Xe buýt bị trễ. Tôi sẽ muộn 10 phút."],
  ["msg-thanks", "Lời nhắn: cảm ơn", "Viết 2–3 câu cảm ơn người đã tặng quà.", "プレゼントを ありがとうございました。とても うれしかったです。たいせつに します。", "Cảm ơn bạn về món quà. Tôi đã rất vui. Tôi sẽ giữ gìn."],
  ["msg-invite", "Lời nhắn: rủ đi chơi", "Viết 2–3 câu rủ bạn đi đâu đó vào cuối tuần.", "こんしゅうの にちようびは ひまですか。いっしょに こうえんへ いきませんか。へんじを まっています。", "Chủ nhật tuần này bạn rảnh không? Cùng đi công viên nhé? Mình đợi trả lời."]
);
