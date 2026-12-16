/* Bài nghe theo mẫu câu (bản 1.17.0): mỗi bài một đoạn hỏi – đáp ngắn, một câu hỏi. Soạn riêng cho app, CHƯA được người bản ngữ rà soát.
   Mã bài cố định: chỉ thêm mới, không đánh số lại. */
(() => {
  let n = 100;
  /* rows: [chữ chèn, nghĩa chèn, đáp án đúng, sai 1, sai 2] */
  const make = (lesson, q, qvi, a, avi, ask, rows) => rows.forEach(([ja, vi, right, w1, w2]) => {
    const line = a.replace("{x}", ja), proof = line.replace(/\{([^:{}]+):[^{}]+\}/g, "$1").replace(/。$/, "");
    JP.data.listening.push({id: "N" + (++n), lesson, title: ask, lines: [["A", q, qvi], ["B", line, avi.replace("{x}", vi)]], qs: [[ask, right, w1, w2, proof]]});
  });
  make("L2-04", "{今:いま} {何時:なんじ}ですか。", "Bây giờ mấy giờ?", "{x}です。", "{x}.", "Bây giờ là mấy giờ?", [
    ["{一時:いちじ}", "1 giờ", "1 giờ", "7 giờ", "8 giờ"], ["{二時半:にじはん}", "2 rưỡi", "2 giờ 30", "2 giờ", "3 giờ 30"], ["{四時:よじ}", "4 giờ", "4 giờ", "1 giờ", "7 giờ"], ["{六時:ろくじ} {十分:じゅっぷん}", "6 giờ 10", "6 giờ 10", "6 giờ", "10 giờ 6"],
    ["{七時:しちじ}", "7 giờ", "7 giờ", "1 giờ", "4 giờ"], ["{九時半:くじはん}", "9 rưỡi", "9 giờ 30", "9 giờ", "5 giờ 30"], ["{十一時:じゅういちじ}", "11 giờ", "11 giờ", "1 giờ", "10 giờ"], ["{三時:さんじ} {五分:ごふん}", "3 giờ 5", "3 giờ 5", "5 giờ 3", "3 giờ 50"]]);
  make("L2-03", "これは いくらですか。", "Cái này bao nhiêu?", "{x}です。", "{x}.", "Giá là bao nhiêu?", [
    ["{百円:ひゃくえん}", "100 yên", "100 yên", "1000 yên", "10 yên"], ["{三百円:さんびゃくえん}", "300 yên", "300 yên", "3000 yên", "600 yên"], ["{六百円:ろっぴゃくえん}", "600 yên", "600 yên", "800 yên", "100 yên"], ["{八百円:はっぴゃくえん}", "800 yên", "800 yên", "600 yên", "100 yên"],
    ["{千円:せんえん}", "1000 yên", "1000 yên", "100 yên", "10000 yên"], ["{三千円:さんぜんえん}", "3000 yên", "3000 yên", "300 yên", "8000 yên"], ["{一万円:いちまんえん}", "10000 yên", "10000 yên", "1000 yên", "100 yên"], ["{四百五十円:よんひゃくごじゅうえん}", "450 yên", "450 yên", "540 yên", "415 yên"]]);
  make("L2-08", "どこへ {行:い}きますか。", "Bạn đi đâu?", "{x}へ {行:い}きます。", "Tôi đến {x}.", "B đi đâu?", [
    ["{銀行:ぎんこう}", "ngân hàng", "Ngân hàng", "Bệnh viện", "Bưu điện"], ["{病院:びょういん}", "bệnh viện", "Bệnh viện", "Trường học", "Ngân hàng"], ["{郵便局:ゆうびんきょく}", "bưu điện", "Bưu điện", "Nhà ga", "Thư viện"], ["{図書館:としょかん}", "thư viện", "Thư viện", "Công viên", "Rạp phim"],
    ["{公園:こうえん}", "công viên", "Công viên", "Siêu thị", "Trường học"], ["{会社:かいしゃ}", "công ty", "Công ty", "Trường học", "Nhà hàng"], ["{映画館:えいがかん}", "rạp phim", "Rạp phim", "Thư viện", "Bảo tàng"], ["{大使館:たいしかん}", "đại sứ quán", "Đại sứ quán", "Ngân hàng", "Đồn cảnh sát"]]);
  make("L2-08", "{何:なん}で {来:き}ましたか。", "Bạn đến bằng gì?", "{x}で {来:き}ました。", "Tôi đến bằng {x}.", "B đến bằng gì?", [
    ["バス", "xe buýt", "Xe buýt", "Tàu điện", "Taxi"], ["{電車:でんしゃ}", "tàu điện", "Tàu điện", "Xe buýt", "Máy bay"], ["タクシー", "taxi", "Taxi", "Xe đạp", "Xe buýt"], ["{自転車:じてんしゃ}", "xe đạp", "Xe đạp", "Ô tô", "Tàu điện"],
    ["{飛行機:ひこうき}", "máy bay", "Máy bay", "Tàu thủy", "Tàu điện"], ["{地下鉄:ちかてつ}", "tàu điện ngầm", "Tàu điện ngầm", "Xe buýt", "Taxi"]]);
  make("L2-05", "テストは いつですか。", "Bài kiểm tra khi nào?", "{x}です。", "{x}.", "Bài kiểm tra vào ngày nào?", [
    ["{月曜日:げつようび}", "Thứ Hai", "Thứ Hai", "Thứ Ba", "Thứ Sáu"], ["{火曜日:かようび}", "Thứ Ba", "Thứ Ba", "Thứ Hai", "Thứ Năm"], ["{水曜日:すいようび}", "Thứ Tư", "Thứ Tư", "Thứ Ba", "Thứ Bảy"], ["{木曜日:もくようび}", "Thứ Năm", "Thứ Năm", "Thứ Tư", "Thứ Sáu"],
    ["{金曜日:きんようび}", "Thứ Sáu", "Thứ Sáu", "Thứ Năm", "Chủ nhật"], ["{四日:よっか}", "Ngày mùng 4", "Ngày 4", "Ngày 8", "Ngày 14"], ["{八日:ようか}", "Ngày mùng 8", "Ngày 8", "Ngày 4", "Ngày 6"], ["{二十日:はつか}", "Ngày 20", "Ngày 20", "Ngày 8", "Ngày 2"]]);
  make("L2-14", "{何:なに}が {好:す}きですか。", "Bạn thích gì?", "{x}が {好:す}きです。", "Tôi thích {x}.", "B thích gì?", [
    ["{音楽:おんがく}", "âm nhạc", "Âm nhạc", "Phim", "Thể thao"], ["{映画:えいが}", "phim", "Phim", "Âm nhạc", "Sách"], ["{料理:りょうり}", "nấu ăn", "Nấu ăn", "Du lịch", "Ngủ"], ["{旅行:りょこう}", "du lịch", "Du lịch", "Nấu ăn", "Chụp ảnh"],
    ["スポーツ", "thể thao", "Thể thao", "Âm nhạc", "Vẽ tranh"], ["{果物:くだもの}", "hoa quả", "Hoa quả", "Rau", "Thịt"]]);
  make("L2-15", "かぎは どこですか。", "Chìa khóa ở đâu?", "{x}に あります。", "Ở {x}.", "Chìa khóa ở đâu?", [
    ["{机:つくえ}の {上:うえ}", "trên bàn", "Trên bàn", "Dưới bàn", "Trong cặp"], ["かばんの {中:なか}", "trong cặp", "Trong cặp", "Trên bàn", "Trong túi áo"], ["いすの {下:した}", "dưới ghế", "Dưới ghế", "Trên ghế", "Cạnh cửa"], ["テレビの {横:よこ}", "cạnh tivi", "Cạnh tivi", "Sau tivi", "Trên tủ"],
    ["{箱:はこ}の {中:なか}", "trong hộp", "Trong hộp", "Trên hộp", "Trong ngăn kéo"], ["ドアの {前:まえ}", "trước cửa", "Trước cửa", "Sau cửa", "Trên giường"]]);
  make("L2-09", "{昼:ひる}ご{飯:はん}は {何:なに}を {食:た}べましたか。", "Trưa bạn ăn gì?", "{x}を {食:た}べました。", "Tôi ăn {x}.", "B đã ăn gì?", [
    ["パン", "bánh mì", "Bánh mì", "Cơm", "Mì"], ["カレー", "cà ri", "Cà ri", "Sushi", "Bánh mì"], ["すし", "sushi", "Sushi", "Cà ri", "Thịt"], ["ラーメン", "mì ramen", "Mì ramen", "Cơm", "Bánh ngọt"],
    ["{魚:さかな}", "cá", "Cá", "Thịt", "Rau"], ["サンドイッチ", "bánh kẹp", "Bánh kẹp", "Mì", "Cơm hộp"]]);
  make("L2-19", "{今:いま} {何:なに}を していますか。", "Bạn đang làm gì?", "{x}います。", "{x}.", "B đang làm gì?", [
    ["{本:ほん}を {読:よ}んで", "Đang đọc sách", "Đọc sách", "Viết thư", "Ngủ"], ["{手紙:てがみ}を {書:か}いて", "Đang viết thư", "Viết thư", "Đọc báo", "Nấu ăn"], ["テレビを {見:み}て", "Đang xem tivi", "Xem tivi", "Nghe nhạc", "Chơi game"], ["{料理:りょうり}を {作:つく}って", "Đang nấu ăn", "Nấu ăn", "Dọn dẹp", "Giặt đồ"],
    ["そうじして", "Đang dọn dẹp", "Dọn dẹp", "Giặt đồ", "Đi chợ"], ["{友:とも}だちを {待:ま}って", "Đang đợi bạn", "Đợi bạn", "Gọi bạn", "Tìm đồ"]]);
})();
