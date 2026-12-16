/* Cặp từ dễ nghe nhầm, dùng cho trò Nghe nhanh. Chỉ gồm từ thông dụng, khác nhau đúng một điểm âm.
   Định dạng: [loại, "kana|romaji|nghĩa", "kana|romaji|nghĩa"]. Từ đã có trong kho từ vựng được nối tự động theo cách đọc.
   Giọng đọc của máy có thể phân biệt chưa rõ như người thật. */
JP.data.pairKinds = {long: "Trường âm (dài – ngắn)", sokuon: "Âm ngắt っ", dakuon: "Âm đục", handakuon: "Âm bán đục", yoon: "Âm ghép"};
JP.data.pairs = [
  ["long", "おばさん|obasan|cô, dì", "おばあさん|obaasan|bà"],
  ["long", "おじさん|ojisan|chú, bác", "おじいさん|ojiisan|ông"],
  ["long", "ゆき|yuki|tuyết", "ゆうき|yuuki|lòng dũng cảm"],
  ["long", "ここ|koko|chỗ này", "こうこう|koukou|trường cấp ba"],
  ["long", "え|e|bức tranh", "ええ|ee|vâng, ừ"],
  ["long", "ビル|biru|tòa nhà", "ビール|biiru|bia"],
  ["sokuon", "きて|kite|đến (thể て)", "きって|kitte|con tem"],
  ["sokuon", "おと|oto|âm thanh", "おっと|otto|chồng"],
  ["sokuon", "さか|saka|con dốc", "さっか|sakka|nhà văn"],
  ["sokuon", "まち|machi|thị trấn", "マッチ|matchi|que diêm"],
  ["dakuon", "かき|kaki|quả hồng", "かぎ|kagi|chìa khóa"],
  ["dakuon", "てんき|tenki|thời tiết", "でんき|denki|điện"],
  ["dakuon", "きん|kin|vàng (kim loại)", "ぎん|gin|bạc"],
  ["dakuon", "さる|saru|con khỉ", "ざる|zaru|cái rổ"],
  ["handakuon", "ビザ|biza|thị thực", "ピザ|piza|bánh pizza"],
  ["handakuon", "バス|basu|xe buýt", "パス|pasu|đường chuyền; thẻ ra vào"],
  ["yoon", "びょういん|byouin|bệnh viện", "びよういん|biyouin|tiệm làm tóc"]
];
