# Đánh giá và kế hoạch hoàn thiện tổng thể Nhugnihon

Ngày 2026-12-03. Bản đang chạy: **1.11.2** (đặc tả nhắc 1.4.2; mình làm tiếp trên 1.11.2, không quay lui). Chưa sửa mã nào cho đợt này.

Cách đánh giá: đọc mã nguồn chính (lưu trữ, đồng bộ, định tuyến, bài tập, các màn), đếm dữ liệu trên app chạy tại máy, đối chiếu báo cáo các bản trước. **Đợt này chưa kiểm thử lại từng chức năng**, và chưa đọc hết từng dòng.

## 1. Nội dung hiện có

| Loại | Số lượng |
|---|---|
| Bài học | 57: Nhập môn 5, Kana 26, N5 26 |
| N4, N3, N2, N1 | Chưa có bài nào (chỉ có tên chặng) |
| Kana / Kanji / Ngữ pháp | 221 / 105 / 51 |
| Từ vựng | 414 (mốc thường nêu cho N5: khoảng 800) |
| Bài đọc | 1 bài, 3 đoạn |
| Nghe | 20 khối hội thoại trong bài N5, 1 bài luyện nghe, 12 hội thoại cho trò chơi |
| Âm thanh người bản xứ | 283 tệp từ ghép (Kanji alive); câu và hội thoại dùng giọng máy |

## 2. 17 module

| # | Module | Hiện trạng | Còn thiếu |
|---|---|---|---|
| 1 | Kana | Đủ: bảng, bài, nét, viết, luyện | Âm bản xứ cho chữ đơn |
| 2 | Lộ trình N5 | Có 26 bài, kiểm tra chương, thi thử | Nội dung còn mỏng ở đọc, nghe, từ vựng; chưa được rà soát |
| 3 | Luyện tập | Có 16 loại | Chọn phạm vi theo bài, theo kỹ năng, độ dài |
| 4 | SRS | Có; từ vựng dùng quy tắc mới | Kana, Kanji, ngữ pháp còn quy tắc cũ (giữ trừ khi bạn muốn đổi) |
| 5 | Lịch sử lỗi sai | **Một phần**: chỉ có danh sách "hay sai" | Trang riêng, đáp án đã chọn, lọc, ôn lại, đánh dấu đã khắc phục |
| 6 | Trò chơi | Có 10 trò, thống kê | Rà liên kết với trang lỗi sai |
| 7 | Từ điển | **Một phần**: tìm trong 414 từ và Kanji | Tìm chung từ, Kanji, ngữ pháp, Kana. Từ điển đầy đủ nghĩa tiếng Việt: chưa có nguồn miễn phí mà mình đã xác nhận |
| 8 | Nghe | **Một phần**: nằm rải trong bài, luyện tập, trò chơi | Trung tâm Nghe, tốc độ, xem lời, thêm nội dung |
| 9 | Nói | Có: đọc theo, ghi âm, nhận diện, tự đánh giá | Trung tâm Nói. Không chấm phát âm được bằng công cụ miễn phí hiện dùng |
| 10 | Đọc | **Rất ít** | Trung tâm Đọc, nhiều bài hơn, câu hỏi hiểu bài |
| 11 | Viết | Có: thứ tự nét, khung viết; chỉ tự kiểm số nét | Trung tâm Viết, lịch sử viết |
| 12 | Tổng quan (Dashboard) | Có ở Trang chủ và Hồ sơ | Gợi ý theo điểm yếu |
| 13 | Phân tích học tập | **Một phần**: thời gian, kỹ năng, kết quả | Xu hướng đúng sai, tỉ lệ nhớ, dự báo lịch ôn |
| 14 | Hồ sơ, cài đặt | Có | Đồng bộ thêm vài cài đặt |
| 15 | Offline | Có | Thử trên thiết bị thật |
| 16 | Đồng bộ | Có, gộp dữ liệu | Có rủi ro, xem mục 3 |
| 17 | UX/UI | Mới làm lại 1.11.x | Màn mới, máy tính bảng, trợ năng |

## 3. Rủi ro đồng bộ (thấy khi đọc `js/sync.js`, chưa tái hiện trên Firebase thật)

| Mã | Vấn đề | Hậu quả | Đề xuất |
|---|---|---|---|
| S1 | Gửi lên không kiểm tra bản online có vừa đổi hay không | Hai máy gửi cùng lúc thì bản online của một máy bị ghi đè. Tự bù khi máy đó đồng bộ lại; **mất nếu máy đó hỏng hoặc xóa app trước đó** | Ghi bằng giao dịch, so mã phiên bản; lệch thì tải, gộp lại |
| S2 | Đọc không kiểm tra các phần có cùng phiên bản | Khi dữ liệu nén lớn hơn khoảng 900 KB có thể ghép lẫn phần, đồng bộ bị kẹt | Kiểm mã phiên bản từng phần |
| S3 | Cùng một thẻ ôn trên hai máy: giữ nguyên thẻ mới hơn | Số lần đúng, sai của máy kia không cộng vào thẻ (lịch sử trả lời vẫn giữ) | Tính lại từ lịch sử; cần bàn kỹ |
| S4 | Thời gian học cùng ngày lấy số lớn nhất | Học trên hai máy một ngày bị đếm thiếu | Ghi theo từng máy |

Không đề xuất đổi mã (ID) hay xóa trường nào.

## 4. Liên kết Từ vựng → Thẻ → Luyện tập → Trò chơi → SRS → Lỗi sai → Tổng quan
Bài tập, trò chơi, ôn tập và học từ mới đều ghi vào một lịch sử chung và một lịch ôn chung. Điểm đứt: **lịch sử không lưu đáp án người học đã chọn**, nên trang Lỗi sai chỉ hiện được lỗi cũ ở mức "mục nào, lúc nào, ở đâu". Từ khi bổ sung mới lưu được chi tiết.

## 5. Tính khả thi

- **Làm được:** hoàn thiện các module và trải nghiệm N5, kiến trúc để thêm cấp độ sau.
- **Chưa làm được nếu thiếu nguồn:** nội dung N4–N1 (số từ thường nêu lên đến khoảng 10.000), từ điển Nhật–Việt đầy đủ, âm bản xứ cho câu. Theo quy tắc đã chốt, mình không tự bịa từ, cách đọc, nghĩa.
- **Mình không tự kiểm được:** iPhone/Android thật, micro, giọng đọc thật, đồng bộ hai máy với tài khoản của bạn, độ đúng tiếng Nhật ở mức người bản ngữ. Báo cáo cuối sẽ ghi rõ là chưa kiểm.

## 6. Kế hoạch theo thứ tự phụ thuộc

| GĐ | Việc | Đụng dữ liệu hoặc lõi |
|---|---|---|
| 0 | Sao lưu, mốc kiểm thử hồi quy, làm trên nhánh riêng, không đẩy lên mạng | Không |
| 1 | Sửa S1, S2; thêm trường mới vào lịch sử trả lời (đáp án đã chọn, đáp án đúng, dạng câu) | **Có, cần bạn duyệt** |
| 2 | Lịch sử lỗi sai, nối với SRS, luyện tập, trò chơi | Chỉ thêm |
| 3 | Trung tâm Luyện tập, tra cứu chung | Không |
| 4 | Trung tâm Nghe, Đọc, Viết, Nói | Thêm nội dung (xem câu hỏi) |
| 5 | Tổng quan và Phân tích | Không |
| 6 | Hồ sơ, Offline, UX/UI, trợ năng | Không |
| 7 | Kiểm thử tổng thể và hồi quy; ZIP, tài liệu kỹ thuật, cấu trúc dữ liệu, danh sách chức năng, lỗi còn lại, hướng dẫn | Không |

S3, S4 mình đề xuất ghi vào lỗi còn tồn tại, trừ khi bạn muốn sửa (thay đổi cách tính dữ liệu).

## 7. Cần bạn quyết trước khi viết mã

1. Có **tài liệu đặc tả chi tiết** cho từng module không? Đoạn bạn gửi nhắc "tài liệu đặc tả" nhưng mình chỉ nhận được bản tổng thể.
2. **Giai đoạn 1** (sửa đồng bộ và thêm trường lịch sử): có duyệt không?
3. **Nội dung đọc, nghe mới:** mình có được soạn câu mới chỉ từ 414 từ và 51 mẫu ngữ pháp đang có, gắn nhãn "chưa được người bản ngữ rà soát" không?
4. **N4–N1:** đợt này chỉ làm kiến trúc sẵn sàng, chưa thêm nội dung. Đồng ý không?

Đề xuất của mình: không cần tài liệu thêm thì vẫn làm được theo bản tổng thể; duyệt 2, 3, 4; từ điển chỉ dùng dữ liệu trong app (không tải thêm gì).
