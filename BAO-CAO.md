# Báo cáo Nhugnihon World – PHASE 01 (Mốc 1–4)

## 1. Mục tiêu và phạm vi
Fork của Nhugnihon 1.27.1 thành thành phố isometric sống "Sakura-machi N5". Nhân vật Mochi (heo đưa thư). Tập 1 "Lá thư không có địa chỉ". Chỉ N5, một khu phố; chưa có N4–N1 và 8 khu vực.

## 2. Đã làm theo mốc
- Mốc 0: tách dữ liệu khỏi app cũ.
- Mốc 1: engine isometric, di chuyển, joystick, ngày/đêm, lưu vị trí.
- Mốc 2: 3 khu (phố, tiệm Mochi, Konbini), cửa, va chạm, thẻ từ vựng, màn hình mở đầu là thế giới.
- Mốc 3: truyện Tập 1 với Mio, Kenta, Bà Hanae; hội thoại phân nhánh, nhật ký nhiệm vụ, kotodama 「ありがとう」.
- Mốc 4: Phép ngôn ngữ, Cây Ngôn dữ liệu thật, lưu trạng thái cửa sổ/đèn/túi.

## 3. Chạy và link
- Live: https://truonghongnhung1995-jpg.github.io/nhugnihon-world/ (thêm #world)
- App cũ giữ nguyên: https://truonghongnhung1995-jpg.github.io/nhugnihon/
- Bản lưu: OneDrive\claude\nihongo-world\ (moc1–moc4, latest). Đẩy bản mới: chạy Day-len-GitHub.bat, xem log-HHMMSS.txt.

## 4. Tách biệt khỏi app cũ
localStorage tiền tố `w:`, IndexedDB `nihongo-world`, Firebase tắt, service worker cache `w0.5.0`, repo riêng.

## 5. Câu chuyện và NPC
Mio (đưa thư, chào theo giờ), Kenta (Konbini, mua trà), Bà Hanae (nhận thư, trao kotodama). 4 bước nhiệm vụ; mỗi lựa chọn đúng/sai ghi bằng chứng học kèm lý do.

## 6. Phép ngôn ngữ
Động từ: あけます, つけます, みます, よみます, かいます, のみます, たべます, いきます. Vật: まど, でんき, てがみ, ほん, おちゃ, みず, パン, ごはん. Nơi: みせ, コンビニ, うち, えき. Luật: を cho vật, へ/に cho nơi; kết hợp sai nghĩa → báo lý do, ghi sai; thiếu điều kiện → chỉ nhắc. Chạy offline, không AI.

## 7. Cây Ngôn và bằng chứng
Lá = từ đã trả lời đúng, hoa = từ nhớ chắc (lấy từ JP.GC.skillIndex), lá vàng = kotodama. Mọi hành động có nghĩa ghi qua JP.GC.record kỹ năng "use". Đi bộ/chạm vật không tạo bằng chứng.

## 8. Kết quả test (headless Chrome, không lỗi console)
- w1: di chuyển, va chạm, joystick, ngày/đêm, lưu/khôi phục.
- w2: cửa giữa 3 khu, thẻ vật, tường, cổng, mobile.
- w3: toàn bộ hội thoại, trạng thái cuối đúng, 10 sự kiện bằng chứng.
- w4: 24 ca luật câu (khớp 24/24), luồng UI, túi đồ, cây, khôi phục cờ.
- Bản live đã kiểm: phiên bản 2.0.0-world.5, có nút ✨.

## 9. Rủi ro, giới hạn
- Chưa test cảm ứng thật trên điện thoại và máy yếu.
- Tải lần đầu 10–20 giây (nạp script tuần tự).
- Chip chọn và ô gõ trong bảng phép chưa luôn đồng bộ hiển thị.
- Bảng phép che phần lớn màn hình nhỏ.

## 10. Cần người rà tiếng Nhật
Mọi câu thoại do AI viết trong world-story.js và world-magic.js, đặc biệt: ことのはを あげる, さくらの きが あるよ, いって きます, và nội dung thư 「さくらの はなが さいたら、また あいましょう。」

## 11. Bước tiếp theo đề xuất
1. Rà tiếng Nhật.  2. Test trên điện thoại thật.  3. Tối ưu tải lần đầu (gộp/nạp song song).  4. Tập 2 và thêm khu sau khi PHASE 01 ổn.
