/* Bảng chữ Hiragana/Katakana — dữ liệu gốc.
   Mỗi dòng: [chữ, romaji (Hepburn)]. Katakana được suy ra từ Hiragana (cùng cách đọc) trong js/content.js,
   cộng thêm các âm chỉ có ở Katakana (EXT_KATA). Ví dụ minh họa trỏ tới mã từ trong data/vocab-kana.js. */
JP.data.kana = {
  rows: {
    a:  [["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"]],
    ka: [["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"]],
    sa: [["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"]],
    ta: [["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"]],
    na: [["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"]],
    ha: [["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"]],
    ma: [["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"]],
    ya: [["や","ya"],null,["ゆ","yu"],null,["よ","yo"]],
    ra: [["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"]],
    wa: [["わ","wa"],null,null,null,["を","wo"]],
    n:  [["ん","n"],null,null,null,null],
    ga: [["が","ga"],["ぎ","gi"],["ぐ","gu"],["げ","ge"],["ご","go"]],
    za: [["ざ","za"],["じ","ji"],["ず","zu"],["ぜ","ze"],["ぞ","zo"]],
    da: [["だ","da"],["ぢ","ji"],["づ","zu"],["で","de"],["ど","do"]],
    ba: [["ば","ba"],["び","bi"],["ぶ","bu"],["べ","be"],["ぼ","bo"]],
    pa: [["ぱ","pa"],["ぴ","pi"],["ぷ","pu"],["ぺ","pe"],["ぽ","po"]]
  },
  seion: ["a","ka","sa","ta","na","ha","ma","ya","ra","wa","n"],
  dakuon: ["ga","za","da","ba"],
  handakuon: ["pa"],
  /* Âm ghép: phụ âm hàng い + ゃ/ゅ/ょ nhỏ */
  yoon: [["き","ky"],["し","sh"],["ち","ch"],["に","ny"],["ひ","hy"],["み","my"],["り","ry"],["ぎ","gy"],["じ","j"],["び","by"],["ぴ","py"]],
  /* Âm mở rộng chỉ dùng trong Katakana để ghi từ ngoại lai */
  extKata: [["ティ","ti"],["ディ","di"],["ファ","fa"],["フィ","fi"],["フェ","fe"],["フォ","fo"],["ウィ","wi"],["ウェ","we"],["ウォ","wo"],["シェ","she"],["ジェ","je"],["チェ","che"],["ヴ","vu"]],
  /* Chữ rất hiếm gặp trong từ thông dụng: ghi chú thay vì đặt từ ví dụ gượng ép */
  rare: {
    "ヲ": "ヲ hầu như không xuất hiện trong từ Katakana. Trợ từ を được viết bằng Hiragana.",
    "ヂ": "ヂ rất hiếm trong từ Katakana. Âm ji thường viết bằng ジ.",
    "ヅ": "ヅ rất hiếm trong từ Katakana. Âm zu thường viết bằng ズ."
  },
  /* Ví dụ cho từng chữ: chữ → mã từ vựng */
  examples: {
    "ゲ": "w-geemu", "ゾ": "w-zoon", "ヴ": "w-baiorin",
    "あ":"w-ame","い":"w-inu","う":"w-umi","え":"w-eki","お":"w-ocha",
    "か":"w-kasa","き":"w-ki","く":"w-kuruma","け":"w-kesa","こ":"w-kodomo",
    "さ":"w-sakana","し":"w-shio","す":"w-sushi","せ":"w-sensei","そ":"w-sora",
    "た":"w-tamago","ち":"w-chizu","つ":"w-tsukue","て":"w-te","と":"w-tokei",
    "な":"w-natsu","に":"w-niku","ぬ":"w-nuigurumi","ね":"w-neko","の":"w-nomimono",
    "は":"w-hana","ひ":"w-hito","ふ":"w-fuyu","へ":"w-heya","ほ":"w-hon",
    "ま":"w-mado","み":"w-mizu","む":"w-mushi","め":"w-me","も":"w-momo",
    "や":"w-yama","ゆ":"w-yuki","よ":"w-yoru",
    "ら":"w-rainen","り":"w-ringo","る":"w-rusu","れ":"w-reizouko","ろ":"w-roku",
    "わ":"w-watashi","を":"w-o","ん":"w-nihon",
    "が":"w-gakusei","ぎ":"w-ginkou","ぐ":"w-kagu","げ":"w-genki","ご":"w-gohan",
    "ざ":"w-hiza","じ":"w-jikan","ず":"w-suzushii","ぜ":"w-kaze","ぞ":"w-zou",
    "だ":"w-daigaku","ぢ":"w-hanaji","づ":"w-tsuzuku","で":"w-denwa","ど":"w-doko",
    "ば":"w-bangohan","び":"w-ebi","ぶ":"w-buta","べ":"w-tabemono","ぼ":"w-boku",
    "ぱ":"w-kanpai","ぴ":"w-enpitsu","ぷ":"w-tenpura","ぺ":"w-pekopeko","ぽ":"w-sanpo",
    "きょ":"w-kyou","しゃ":"w-shashin","しゅ":"w-shukudai","しょ":"w-toshokan","ちょ":"w-chotto",
    "ひゃ":"w-hyaku","りょ":"w-ryokou","ぎゅ":"w-gyuunyuu","じゅ":"w-jugyou","じょ":"w-jouzu",
    "びょ":"w-byouin","りゅ":"w-ryuugakusei","きゅ":"w-kyuu",
    "ア":"w-aisu","イ":"w-igirisu","ウ":"w-uisukii","エ":"w-eakon","オ":"w-orenji",
    "カ":"w-kamera","キ":"w-kiro","ク":"w-kurasu","ケ":"w-keeki","コ":"w-koohii",
    "サ":"w-sakkaa","シ":"w-shatsu","ス":"w-supuun","セ":"w-seetaa","ソ":"w-soosu",
    "タ":"w-takushii","チ":"w-chiizu","ツ":"w-tsuaa","テ":"w-terebi","ト":"w-toire",
    "ナ":"w-naifu","ニ":"w-nyuusu","ヌ":"w-nuudoru","ネ":"w-nekutai","ノ":"w-nooto",
    "ハ":"w-hanbaagaa","ヒ":"w-hiitaa","フ":"w-furansu","ヘ":"w-herikoputaa","ホ":"w-hoteru",
    "マ":"w-masuku","ミ":"w-miruku","ム":"w-geemu","メ":"w-meeru","モ":"w-moderu",
    "ヤ":"w-taiya","ユ":"w-yunifoomu","ヨ":"w-yooguruto",
    "ラ":"w-rajio","リ":"w-rimokon","ル":"w-ruuru","レ":"w-resutoran","ロ":"w-robotto",
    "ワ":"w-wain","ン":"w-pan",
    "ガ":"w-gasu","ギ":"w-gitaa","グ":"w-gurasu","ゴ":"w-gorufu",
    "ザ":"w-piza","ジ":"w-juusu","ズ":"w-chiizu","ゼ":"w-zero",
    "ダ":"w-dansu","デ":"w-depaato","ド":"w-doa",
    "バ":"w-basu","ビ":"w-biiru","ブ":"w-burashi","ベ":"w-beddo","ボ":"w-booru",
    "パ":"w-pan","ピ":"w-piano","プ":"w-puuru","ペ":"w-pen","ポ":"w-posuto",
    "ティ":"w-paatii","ディ":"w-dinaa","ファ":"w-fairu","フィ":"w-firumu","フェ":"w-kafe","フォ":"w-fooku",
    "ウィ":"w-harowin","ウェ":"w-webu","ウォ":"w-wookingu","シェ":"w-shefu","ジェ":"w-jetto","チェ":"w-chekku"
  },
  /* Cặp chữ dễ nhầm và cách phân biệt (mô tả hình dạng nét, đối chiếu với dữ liệu nét KanjiVG). */
  confusables: [
    {chars:["さ","ち"], tip:"さ: phần dưới là một nét cong riêng, mở sang phải. ち: nét dọc nối liền phần cong phình sang phải, mở sang trái."},
    {chars:["ぬ","め"], tip:"ぬ có vòng nhỏ ở cuối nét; め không có vòng."},
    {chars:["ね","れ","わ"], tip:"Cuối nét: ね cuộn thành vòng, れ hất lên như cái đuôi, わ cong tròn vào trong."},
    {chars:["る","ろ"], tip:"る có vòng nhỏ ở cuối; ろ không có vòng."},
    {chars:["は","ほ"], tip:"ほ có thêm một nét ngang ở trên cùng phía bên phải; は chỉ có một nét ngang."},
    {chars:["い","り"], tip:"い: hai nét gần bằng nhau, nét phải ngắn hơn. り: nét phải dài hơn hẳn, kéo xuống dưới."},
    {chars:["シ","ツ"], tip:"シ: hai chấm xếp dọc bên trái, nét dài viết từ dưới hất lên. ツ: hai chấm xếp ngang phía trên, nét dài viết từ trên kéo xuống."},
    {chars:["ソ","ン"], tip:"ソ: chấm ở trên, nét dài viết từ trên kéo xuống. ン: chấm ở bên trái, nét dài viết từ dưới hất lên."},
    {chars:["ウ","ワ","フ"], tip:"フ chỉ có một nét gập. ワ có thêm nét dọc bên trái. ウ là ワ có thêm chấm ở trên."},
    {chars:["コ","ユ","ロ"], tip:"コ hở bên trái; ユ có nét ngang dưới kéo dài sang trái; ロ khép kín bốn phía."},
    {chars:["ク","タ","ケ"], tip:"タ là ク có thêm một nét chéo bên trong. ケ có nét ngang kéo dài sang phải và nét thứ ba kéo xuống."},
    {chars:["ア","マ"], tip:"ア: nét thứ hai kéo xuống chéo sang trái từ giữa. マ: nét gập rồi một chấm chéo ở dưới."},
    {chars:["チ","テ"], tip:"テ có hai nét ngang song song rồi nét chéo xuống. チ có nét phẩy ngắn trên cùng, một nét ngang và nét dọc cong."},
    {chars:["ノ","メ"], tip:"メ là ノ có thêm một nét chéo cắt ngang."},
    {chars:["き","さ"], tip:"き có hai nét ngang; さ chỉ có một nét ngang."},
    {chars:["ぬ","ね"], tip:"Cả hai có vòng cuối; ぬ bắt đầu bằng nét chéo ngắn, ね bắt đầu bằng nét dọc thẳng."}
  ]
};
