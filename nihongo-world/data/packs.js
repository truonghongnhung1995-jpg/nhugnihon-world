/* Gói nội dung để tải về dùng offline. Service Worker lưu các tệp này vào bộ nhớ đệm.
   - core: luôn được tải cùng app (giao diện + giai đoạn 0, 1).
   - Các gói khác có status "planned" khi chưa có nội dung; app hiển thị rõ là chưa có, không hiện nút tải.
   Khi thêm cấp độ mới: tạo tệp dữ liệu, liệt kê ở đây, tăng CACHE_VERSION trong sw.js. */
JP.data.packs = [
  {id:"core", name:"Ứng dụng + Nhập môn + Hiragana/Katakana", status:"ready", required:true,
   files:["data/kana.js","data/vocab-kana.js","data/curriculum.js","data/strokes-kana.js","data/tutor-prompts.js","data/audio-index.js","data/packs.js"]},
  {id:"audio-kana", name:"Audio ghi sẵn cho Kana và từ ví dụ", status:"planned",
   note:"Chưa có bộ audio ghi âm có giấy phép miễn phí. Hiện app dùng giọng đọc tiếng Nhật cài trên thiết bị."},
  {id:"n5", name:"JLPT N5: từ vựng, Kanji, ngữ pháp, nghe, đọc, hội thoại", status:"ready",
   files:["data/n5-kanji.js","data/strokes-n5.js","data/n5-base.js","data/n5-c1.js","data/n5-c2.js","data/n5-c3.js","data/n5-c4.js","data/dialogs.js","data/pairs.js"]},
  {id:"n4", name:"JLPT N4", status:"planned", note:"Dự kiến ở giai đoạn triển khai F."},
  {id:"n3", name:"JLPT N3", status:"planned", note:"Dự kiến ở giai đoạn triển khai F."},
  {id:"n2", name:"JLPT N2", status:"planned", note:"Dự kiến ở giai đoạn triển khai F."},
  {id:"n1", name:"JLPT N1", status:"planned", note:"Dự kiến ở giai đoạn triển khai F."}
];
