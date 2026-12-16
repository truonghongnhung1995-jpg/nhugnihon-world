# Phương án tích hợp hệ thống trò chơi

Lập ngày 2026-12-03, dựa trên mã bản 1.0.8. **Đã được duyệt và triển khai xong ở bản 1.3.0** (tài liệu giữ lại để tham khảo; phần dưới là phương án ban đầu).

## 1. Hiện trạng

| Thành phần | Đang có | Dùng lại cho trò chơi |
|---|---|---|
| Kana | Hiragana, Katakana, nhóm chữ dễ nhầm, nét viết | Dùng ngay |
| Từ vựng | 171 từ (108 từ ghi cấp N5), mỗi từ 1 câu ví dụ | Dùng ngay |
| Kanji N5 | 105 chữ đã soạn, **chưa nạp vào app** | Cần hoàn tất phần N5 |
| Ngữ pháp, từ vựng N5, hội thoại | **Chưa có dữ liệu** | Phải soạn trước |
| Âm thanh người bản ngữ | **Chưa có tệp nào**, đang dùng giọng máy | Xem mục 6 |
| Bộ tạo câu hỏi (`exercises.js`) | Trắc nghiệm, xếp ô, gõ romaji, viết, nói | Mở rộng |
| SRS (`store.js`) | Mỗi mục một lịch ôn | Giữ làm lịch duy nhất |
| Lịch sử trả lời | Mục, đúng/sai, kỹ năng, thời điểm | Dùng để tính kỹ năng và thống kê |
| Đồng bộ, offline | Firebase và service worker | Tự áp dụng |

## 2. Cách tích hợp

- Thêm mục **Trò chơi** (đặt trong trang Luyện tập để thanh điều hướng trên điện thoại không bị chật).
- Tệp mới: `js/games-core.js` (điều phối, kỹ năng, thời lượng), `js/games.js` (các trò), `js/views-games.js` (màn hình, thống kê), `css/games.css`.
- Dữ liệu gốc **không sửa, không sao chép**. Trò chơi đọc qua `JP.C`. Dữ liệu mới duy nhất: danh sách cặp từ dễ nghe nhầm, trỏ tới mã từ đã có khi có thể; mục chưa chắc ghi "cần kiểm chứng".

## 3. Kỹ năng và lịch ôn (không tạo hai hệ thống)

- Sáu kỹ năng: **nhận mặt chữ, nhớ cách đọc, nhớ nghĩa, nghe, viết, dùng trong câu**.
- Mỗi câu trả lời ghi thêm: trò chơi, kiểu trả lời (**tự nhớ** hay **chọn**), có dùng gợi ý không. Các trường này chỉ thêm vào, bản sao lưu cũ vẫn đọc được.
- Trình độ từng kỹ năng được **tính từ lịch sử trả lời**, nên không có kho dữ liệu thứ hai.
- Lịch ôn vẫn là **một thẻ SRS cho mỗi mục**:
  - Tự nhớ đúng, không gợi ý, khi đến hạn: giãn lịch như "Nhớ".
  - Chọn đúng hoặc có gợi ý: ghi lượt đúng, không giãn lịch xa.
  - Sai: kéo lịch về sớm.
  - Mục có một kỹ năng yếu: không được xếp là "đã thuộc", dù các kỹ năng khác tốt.
- "Đã thuộc" một kỹ năng cần đúng kiểu tự nhớ ở ít nhất 2 ngày khác nhau, cách nhau từ 7 ngày. Điểm và tốc độ không được tính.

## 4. Điều phối

- Thứ tự chọn nội dung: đến hạn → hay sai → chưa chắc → mới học → đã thuộc (kiểm tra duy trì).
- Thời lượng: 3, 5, 10 phút hoặc tự chọn. App đề xuất 2–3 trò theo kỹ năng yếu nhất.
- Sai: hiện đáp án, phát âm mẫu, giải thích; hỏi lại **sau 3–5 câu khác**; sai tiếp thì tăng ưu tiên.
- **Người mới:** có ví dụ, gợi ý, không giới hạn giờ. **Thử thách:** bớt gợi ý, có giờ, điểm, chuỗi đúng.
- Mở trò theo giai đoạn dựa trên bài đã học. Chế độ "Học tự do" sẵn có sẽ mở hết, kèm cảnh báo.

## 5. Nhập đáp án

- Người mới chưa có bàn phím tiếng Nhật: gõ **romaji, app tự đổi sang kana** (gồm âm dài, âm ngắt), kèm bàn phím kana trên màn hình.
- Gõ nghĩa tiếng Việt: chấp nhận các nghĩa ghi trong dữ liệu, cho phép thiếu dấu (có nhắc). Có nút "Tôi trả lời đúng theo cách khác"; lượt đó tính là tự đánh giá.

## 6. Giới hạn cần biết trước

| Yêu cầu | Thực tế |
|---|---|
| Giọng người Nhật bản địa | Chưa có bản thu. Tạm dùng giọng máy và ghi rõ "Giọng máy". Muốn có bản thu cần tìm nguồn có giấy phép (**cần kiểm chứng**) và xin phép bạn trước khi tải |
| Nhận xét phát âm | Không có công cụ miễn phí đủ tin cậy để chấm. Sẽ làm: ghi âm, nghe lại so với mẫu, tự đánh giá (offline); nhận diện giọng nói khi online chỉ cho biết máy nghe ra từ nào |
| Lật thẻ có hình ảnh | App chưa có hình. Bản đầu ghép chữ, cách đọc, nghĩa |
| Giai đoạn 4 và N4–N1 | Cần nội dung. Hệ thống viết theo cấp độ nên chỉ cần thêm dữ liệu |
| Điền từ | Mỗi từ mới có 1 câu ví dụ, dễ thuộc lòng câu. Sẽ phong phú hơn khi có ngữ pháp N5 |
| Thử trên iPhone | Mình chỉ thử được trên trình duyệt máy tính giả lập; phần thiết bị thật bạn thử giúp |

## 7. Lộ trình triển khai (kiểm thử sau mỗi đợt)

| Đợt | Nội dung | Kiểm tra chính |
|---|---|---|
| G0 | Nền: điều phối, kỹ năng, hỏi lại có khoảng cách, khung chơi, bộ gõ kana | SRS cũ không đổi hành vi, sao lưu cũ vẫn nhập được |
| G1 | Mưa chữ, Xếp chữ thành từ (Hiragana, Katakana) | Điện thoại, offline, đồng bộ |
| G2 | Nghe nhanh, Lật thẻ | Cặp âm dễ nhầm |
| G3 | Điền từ vào câu, Nghe và nhắc lại | Quyền micro, mất mạng |
| G4 | Trang thống kê (gồm kết quả sau 7 và 30 ngày), gợi ý 2–3 trò mỗi ngày | Số liệu khớp lịch sử |
| G5 | Thử thách Kanji, sắp xếp câu, hội thoại, phản xạ trả lời | Làm sau khi soạn xong nội dung N5 |

Kèm theo ở G0: tối ưu phần gộp dữ liệu đồng bộ, vì chơi game làm lịch sử trả lời tăng nhanh.

Mỗi đợt xong sẽ có báo cáo lỗi và phần chưa làm được. Chỉ đẩy lên GitHub khi bạn đồng ý.
