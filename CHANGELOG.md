# Changelog

## 2.0.0-world.4 (Mốc 3)
3 NPC, hội thoại rẽ nhánh, nhật ký nhiệm vụ, tập 1 "Lá thư không có địa chỉ", kotodama đầu tiên; sửa thanh điều hướng di động 6 mục.

## 2.0.0-world.3 (Mốc 2)
Khu mẫu Sakura-machi: phố, nhà–tiệm Mochi, Konbini, quảng trường Cây Ngôn, cổng ra; chạm vật hiện từ vựng; mở app vào thẳng thế giới.

## 2.0.0-world.2 (Mốc 1)
Engine isometric, đi bộ, camera, ngày/đêm, lưu vị trí; route `world`. Bản đồ mới là bản thử.

## 1.27.1 (2026-12-06, đã đẩy lên link)
### Sửa
- Ba khu Piggy Adventure: khi trình duyệt thu hồi bộ nhớ đồ họa, màn chơi có thể bị đen và mất hình; nay tự vẽ lại.

## 1.27.0 (2026-12-06)
Khu thứ ba **Kanji Mountain – Núi Kanji** (chơi thử) và hoàn thiện Katakana Island. Chi tiết: `BAO-CAO-1.27.0-KANJI.md`, `BAO-CAO-1.27.0-KATAKANA.md`.

### Thêm
- Núi Kanji: bản đồ dọc năm đoạn, leo thang, dây, gió, bia đá, ghép thành phần, thứ tự nét, thử thách đền; ba nhân vật, sáu nhiệm vụ, sưu tập 14 món.
- Đảo: bốn kiểu đố âm ghép, ッ, trường âm, âm đục; nhóm lỗi "Âm đục, bán đục".
- Memory Lab: hai năng lực Kanji "thành phần", "thứ tự nét".

### Đổi
- Đảo trên điện thoại: khung cao hết màn, nút đè lên đáy, trời ít hơn; vẽ lại hang thủy triều.

### Dữ liệu
Cài đặt `mountainJa`, `mountainLast`; lượt dở ở `localStorage` (`jp-mountain`). Không đổi, không xóa dữ liệu cũ; không đổi mã nội dung.

## 1.26.0 (2026-12-06, đã đẩy lên link)
Katakana Island: đổi hình, camera và cách chọn chữ. Chi tiết: `BAO-CAO-1.26.0.md`.

### Đổi
- Vẽ lại cảnh đảo theo kiểu biển nhiệt đới, địa hình riêng, năm đoạn khác nhau; Mochi mặc đồ thủy thủ; NPC, đồ vật và nhạc đảo mới.
- Camera và bố cục điện thoại: bám theo Mochi, nhìn trước, quay về hải đăng khi đèn sáng; thông báo ở đầu khung, nút to hơn.

### Thêm
- `js/kana-path.js`: chọn chữ, từ theo lộ trình giáo trình; âm đục, trường âm, âm ghép, âm ngắt mở theo bài.
- Lối bí mật trên di tích, con trai ngọc, kho báu chôn; bộ sưu tập 16 món; 6 từ nữa lấy từ kho có sẵn.

### Sửa
- Lượt nào cũng quay lại カメラ khi người chơi mới chỉ ở mức làm quen.

### Dữ liệu
`islandLast` lưu thêm danh sách từ vừa chơi. Không đổi dữ liệu cũ. Rừng chữ cái không đổi.

## 1.25.0 (2026-12-05, đã đẩy lên link)
Piggy Adventure, khu thứ hai: **Katakana Island – Hòn đảo Katakana** (bản chơi thử). Chi tiết: `BAO-CAO-1.25.0.md`.

### Thêm
- Bản đồ liền năm đoạn: bè trôi, bè đổi bến, hang thủy triều tùy chọn, ba mảnh năng lượng, hải đăng.
- Giải đố: nghe tìm chữ, ghép Hiragana với Katakana, chữ dễ nhầm, ghép từ, chữ còn thiếu, biển chỉ dẫn.
- Rùa Kai, cua Kani, hải âu Sora; sáu mẫu nhiệm vụ; sưu tập 15 món; ví xu chung.
- Mô-đun dùng chung: `js/area.js`, `js/area-view.js`, `js/water.js`.

### Đổi
- Rừng chữ cái chạy trên khung chung mới; bản đồ và luật không đổi.

### Dữ liệu
Lượt dở của đảo lưu ở `localStorage` (`jp-island`); cài đặt `islandJa`, `islandLast`. Không đổi dữ liệu cũ.

## 1.24.0 (2026-12-05, đã đẩy lên link)
Nâng cấp chiều sâu Hiragana Forest. Chi tiết: `BAO-CAO-1.24.0.md`.

### Thêm
- Hai công tắc bí mật, đường dễ và đường thử thách, bướm vàng, pha lê, thời tiết đổi giữa các lượt.
- Thỏ Momo, sóc Kuri, sáu nhiệm vụ phụ; bộ sưu tập 15 món và trang theo dõi.
- Năm bậc học theo dữ liệu (làm quen, nhận diện, tự nhớ bằng gõ cách đọc, đọc từ, hiểu lời nhờ); ghi số lần thử và mức hỗ trợ.
- Ví xu Piggy chung dựa trên giao dịch có mã cố định; Café dùng chung.
- Mochi có balô, khăn quàng, hoạt ảnh mở rương; khu rừng thêm cổ thụ, dây leo, tàn tích, hiệu ứng; thêm âm thanh.
- Mô-đun dùng lại được: `js/platformer.js`, `js/quest.js`, `js/learn.js`, `js/forest-fx.js`.

### Sửa
- Sao tính theo kết quả chơi (cầu, kho báu, nhiệm vụ phụ), không trừ vì trả lời sai.
- Chỉ ghi phần nghe khi âm đã phát được; thấy sẵn chữ mẫu chỉ tính là làm quen.

### Dữ liệu
Loại sự kiện mới: `match`, `trace`, `find`, `coin`. Lượt chơi dở của 1.23.0 vẫn mở được. Số xu cũ giữ nguyên.

## 1.23.0 (2026-12-05, đã đẩy lên link)
Piggy Adventure, bản chơi thử chiều sâu: **Hiragana Forest – Rừng chữ cái** (một khu vực duy nhất).

### Thêm
- Trò đi cảnh 2D vẽ bằng Canvas: chạy, nhảy, đứng trên bệ gỗ, bệ đá, bệ di chuyển, nấm bật; vực, thác nước, lối bí mật và rương; ba viên đá ngôn ngữ; cây cầu ánh sáng ba đoạn; cổng đích.
- Mochi có hoạt ảnh đứng, chạy, nhảy, rơi, tiếp đất, nhặt đá, ăn mừng; nền nhiều lớp, bướm, đom đóm, hiệu ứng hạt.
- Nhạc nền, tiếng chim, hiệu ứng tổng hợp ngay trên máy; giọng đọc dùng file ghi sẵn hoặc giọng máy; nhạc tự nhỏ lại khi đọc; ba thanh âm lượng.
- Điều khiển phím và nút chạm nhiều ngón; nhớ lệnh nhảy, nhảy trễ nhẹ; đèn lưu điểm; đề nghị trợ giúp khi rơi nhiều; chế độ thư giãn; giảm hiệu ứng; tự dừng khi chuyển app; lưu và chơi tiếp.
- Chữ chọn theo tiến độ (ưu tiên chữ đến hạn ôn và chữ dễ nhầm), người mới bắt đầu với あ い う; sai không mất xu, không phải chơi lại.
- Phần thưởng dùng chung xu quán; rương bí mật tặng vật trang trí "Hoa rừng"; mỗi lượt chỉ thưởng một lần.

### Dữ liệu
Thêm sự kiện loại `expose` (đã được giới thiệu chữ); màn đang dở lưu ở `localStorage` (`jp-forest`); cài đặt `forestVol`, `forestCalm`, `forestJa`. Không đổi hoặc xóa dữ liệu cũ.

## 1.22.0 (2026-12-04, đã đẩy lên link)
Đặc tả tối ưu sản phẩm: phần còn lại của giai đoạn D và giai đoạn E ở mức bản chơi thử.

### Thêm
- **Piggy Café:** 3 màn nhận đơn, lấy món lên khay, bưng ra, tính tiền; thanh chờ (trừ chế độ thư giãn); xu trong trò chơi để trang trí quán.
- **Piggy Detective:** 2 vụ: tìm đồ vật, đọc thư, nghe lời khai, sổ manh mối, kết luận.
- **Kana Bubble:** 4 màn bắn bóng ghép 3 chữ cùng âm, có màn nối Hiragana với Katakana, bóng cầu vồng khi combo.
- **Khu phố nhỏ** (Little Japan và Immersion thu gọn): nhà, cửa hàng, quán ăn, nhà ga; chạm đồ vật, tìm đồ theo tên, hội thoại phân nhánh; nghĩa tiếng Việt ẩn với từ đã nhận ra.
- **Kéo thả** ô chữ khi ghép câu (chạm vẫn dùng được).

### Dữ liệu
Thêm loại sự kiện `play`; trò đang dở lưu ở `localStorage` (`jp-pg-*`); cài đặt `cafe` (xu, đồ trang trí). Không đổi dữ liệu cũ.

## 1.21.0 (2026-12-04, đã đẩy lên link cùng 1.21.0)
Đặc tả tối ưu sản phẩm, giai đoạn D, bước đầu: bản chơi thử **Piggy Adventure** theo phong cách B đã duyệt.

### Thêm
- Trò chơi → Piggy Adventure: một khu vực, ba màn (ghép từ từ chữ nhặt được; đọc biển chỉ đường mở đúng rương; hái hoa đúng màu, đúng số cho Mèo).
- Điều khiển chạm và bàn phím, hướng dẫn lần đầu, tạm dừng, tự dừng khi app chạy nền, lưu giữa màn và chơi tiếp, ba mức điều khiển, ba mức tiếng Nhật.
- Chọn từ dùng chung bộ ưu tiên của các trò chơi; chỉ ghi bằng chứng học khi nhiệm vụ kiểm tra tiếng Nhật.
- Mã trò chơi chỉ tải khi mở (dùng được khi mất mạng).

### Dữ liệu
Thêm loại sự kiện `adventure` (sao của màn); màn đang dở lưu ở `localStorage` (`jp-adv`). Không đổi dữ liệu cũ.

## 1.20.0 (2026-12-04, đã đẩy lên link cùng 1.21.0)
Đặc tả tối ưu sản phẩm, đợt 2: giai đoạn C.

### Thêm
- **Bản đồ kiến thức** (Tôi → Bản đồ kiến thức): ba chỉ số tách riêng (hoàn thành giáo trình, mức thành thạo, sẵn sàng cho JLPT), nhóm kiến thức mở rộng được, bài cần học trước, nút luyện theo bài, chủ đề.
- **7 nhiệm vụ thực tế** (Luyện tập → Nhiệm vụ thực tế): nghe hội thoại, đọc thông báo, chọn câu nói, viết câu; từ hỗ trợ; đề xuất củng cố.
- **Tra từ tại chỗ** trong bài học, bài đọc, bài nghe, hội thoại; lưu từ để học lại.
- Đọc: dịch từng câu (khi bài khớp số câu). Nghe: hiện chữ từng câu.
- Kanji: câu ví dụ lấy từ kho từ vựng. Chi tiết từ: từ liên quan. Ngữ pháp: liên kết hội thoại cùng bài.
- Dữ liệu: kiểm tra gói offline (số tệp, dung lượng, tải lại tệp thiếu, xóa âm thanh đã tải).
- 3 đề viết lời nhắn. Kế hoạch hôm nay có thể đề xuất nhiệm vụ thực tế.

### Dữ liệu
Không đổi mã, nội dung đã có hay cấu trúc lưu trữ. Thêm loại sự kiện `challenge`.

## 1.19.0 (2026-12-04, đã đẩy lên link cùng 1.21.0)
Đợt 1 của đặc tả tối ưu sản phẩm: một phần giai đoạn A và giai đoạn B. Rà soát trước khi sửa: `BAO-CAO-RA-SOAT-CHUC-NANG.md`.

### Thêm
- **Kế hoạch hôm nay** trên Trang chủ: việc cụ thể, số phút, lý do, nút "Tiếp tục", bỏ qua việc, đổi 15/30/45/60 phút. Thay cho "Mục tiêu hôm nay" và "Hôm nay nên làm" (gộp làm một).
- **Học trở lại** sau khi nghỉ: kiểm tra mẫu 10 hoặc 16 câu, trần 25 mục ôn ngày đầu; không đổi lịch ôn, không xóa tiến độ.
- **Memory Lab** (Ôn tập → Memory Lab, và trong trang chi tiết từ, Kana, Kanji): năng lực theo nhiều chiều, 6 mức, ôn theo đến hạn, yếu, đánh dấu, kỹ năng, bài, chủ đề; thêm bài "tự nhớ: gõ từ".
- **Nhóm lỗi** trong Sổ tay: 12 dạng, đếm, lọc, sắp theo số lần sai, nhãn "Tái xuất hiện", luyện theo nhóm khi có từ 3 mục.
- **Sentence Lab** (Luyện tập → Sentence Lab): 5 mẫu câu có quy tắc, tô màu thành phần, giải thích khi đổi, so sánh đúng sai, ghép câu, gõ câu, tìm câu đúng.
- Ma trận giáo trình thêm phân loại, mục tiêu, kỹ năng, bài luyện. Phiếu rà soát thêm Kanji, bộ thủ, chia từ, đề viết, câu Sentence Lab (1.752 dòng).
- Sự kiện học mới ghi thêm mã phiên, phiên bản nội dung, chiều năng lực.

### Sửa
- Bộ lọc loại "Kana" trong Sổ tay lỗi sai không khớp mục nào (lỗi có từ trước).
- Trang chủ chậm khi lịch sử dài: đếm chuỗi ngày quét lịch sử mỗi ngày một lần; nay quét một lần.

### Dữ liệu
Không đổi mã, nội dung đã có; IndexedDB vẫn phiên bản 1; tệp sao lưu vẫn `schema: 1`. Xem `TAI-LIEU-KIEN-TRUC-DU-LIEU.md`.

## 1.18.0 (2026-12-04, đã đẩy lên link)
Đợt "hoàn thiện chất lượng và chuẩn bị nghiệm thu N5". Gồm cả bản 1.17.1.

### Thêm
- 15 chủ đề từ vựng (`#topic`): mọi từ chưa thuộc bài học (414 từ, gồm 7 từ mới) được xếp vào một chủ đề, mỗi chủ đề nối với một bài nên học trước, kèm Kanji, ngữ pháp, hội thoại liên quan. Bài học có thêm mục "Từ mở rộng theo chủ đề" (không bắt buộc, không đổi yêu cầu hoàn thành).
- 7 từ N5 còn thiếu (`n5x-415` đến `n5x-421`): おじいさん, おじさん, する, なる, コピーする, 練習する, ラジカセ. Tổng 835 từ.
- Thi thử: thêm 6 dạng câu (nói cách khác, ghép câu ★, ngữ pháp trong đoạn văn, tìm thông tin, nói trong tình huống, đáp nhanh), 100 câu soạn mới. Không thêm bộ đề.
- Phiên bản từng mục nội dung (`data/content-versions.js`); phiếu rà soát cho chuyên gia (`PHIEU-RA-SOAT-CHUYEN-GIA.csv`); công cụ xuất nội dung (`tools/export.html`).
- Chính sách bảo mật nội dung (Content-Security-Policy) trong `index.html`.

### Sửa
- Trắc nghiệm từ vựng có thể đưa từ cùng nghĩa làm đáp án nhiễu (ví dụ 大きい và 大きな): nay loại mọi từ dùng chung một nghĩa; câu đọc, viết Kanji loại từ cùng chữ hoặc cùng cách đọc. Trò chơi gõ từ nhận cả từ đồng nghĩa.
- Dịch Việt–Nhật nhận thêm: trộn chữ Hán và kana từng từ, ありません = ないです, ぼくは, あんまり, romaji "wo".
- Nút "Để sau" ở thanh cập nhật dùng mã chèn thẳng (bị CSP chặn): chuyển sang `js/app.js`.
- 1.17.1: khối bị dạt trái trên màn hình rộng.

### Dữ liệu
Không đổi mã, nội dung 828 từ đã có; không đổi cấu trúc dữ liệu học, không đổi IndexedDB, tệp sao lưu vẫn `schema: 1`.
Thi thử: bài đang làm dở từ bản trước vẫn làm tiếp được (đề đã lưu cùng bài).

### Không đổi
Font, biểu tượng Kanji, thương hiệu, màu pastel, chú heo Mochi.

## 2.0.0-world.5 (Mốc 4)
- Phép ngôn ngữ (✨): dựng câu bằng ô chạm hoặc gõ kana/romaji. 8 động từ, 8 vật, 4 nơi, luật offline. Hiệu ứng: mở cửa sổ (hoa anh đào bay vào), bật đèn, đọc thư, mua/uống/ăn (túi đồ), đi đến tiệm/Konbini. Câu sai nghĩa ghi bằng chứng sai kèm giải thích; câu thiếu điều kiện chỉ nhắc, không tính sai.
- Cây Ngôn lấy dữ liệu thật: lá = từ đã trả lời đúng, hoa = từ nhớ chắc, lá vàng = kotodama. Tương tác để xem số liệu.
- Trạng thái cửa sổ/đèn/túi lưu qua lần mở sau (setting worldFlags). Test: t/w4.py (24 ca luật + luồng UI).

## 2.0.0-world.5.1
- Tải nhanh hơn: script trong index.html dùng defer (tải song song, chạy đúng thứ tự); nạp lazy của các khu chạy song song với async=false. Cache w0.5.1.
- Thêm BAO-CAO.md (báo cáo 11 mục).

## 2.0.0-world.6 (bản nghiệm thu PHASE 01)
- Bảng ✨ dạng ngăn kéo dưới trên điện thoại, kết quả hiện trên cùng; gõ tay thì bỏ chọn ô để không lệch.
- Thêm NGHIEM-THU.md. Cache w0.6.0.

## 2.0.0-world.6.2
- Rà soát tiếng Nhật: sửa câu Mio "いって ね", Kenta "すき ですよ", Bà Hanae "あげるわ"; bỏ "いい てんき ね" (sai khi đêm).

## 2.0.0-world.6.3 (Phase 01 review & polish)
**Phép ngôn ngữ**: engine viết lại; phân loại ok / need / odd / grammar / unsupported / empty; hiểu kana, romaji, kanji; kiểm tra vật có mặt; sửa 「みせを みます」; えき = nhà ga; chip và ô nhập đồng bộ hai chiều; chế độ Tự nhớ.
**Bằng chứng học**: 4 mức (assist, build, recall, apply); trần 2 lần đúng / 3 lần sai mỗi mục mỗi ngày; need và unsupported không ghi; dùng S.answer có sẵn.
**Gameplay**: hoạt ảnh Mochi + môi trường + âm thanh + vật phẩm cho mở cửa sổ, bật đèn, đọc sách, đọc thư, mua, uống, ăn, đi, nhìn.
**Ngôn linh**: Hazu, Asahi, Kumo; sưu tập, chọn đồng hành, chạm để chơi; mở khóa theo Cây Ngôn thật.
**Living World**: lịch NPC theo giờ, thân thiết 4 mức, hồi sinh 3 trạng thái, mèo may mắn (sự kiện lặp lại), trang trí tiệm (tường, sàn, kệ), cánh hoa.
**Giao diện**: bản đồ nhỏ, túi (đồ, ngôn linh, trang trí), tạm dừng, âm thanh/hiệu ứng/âm lượng, ngăn kéo Phép ≤ 46% màn hình, camera dịch lên khi mở ngăn kéo, bảng nhiệm vụ.
**Mỹ thuật**: mái ngói cong, noren, đèn lồng, hiên engawa, cờ vải, bóng đổ theo giờ, cây anh đào, nội thất vector (không dùng emoji trong canvas), Mochi có mũ/khăn/túi thư, NPC có hoạt ảnh.
Tệp mới: world-fx.js, world-art.js (cùng cache offline).

## 2.0.0-world.6.4
- Ban đêm: cửa sổ, cửa ra vào và đèn đường phát sáng (vẽ sau lớp tối nên thật sự sáng).
- Ngôn linh có tương tác riêng khi chạm: Hazu đỏ mặt, hoa anh đào bay; Asahi tỏa nắng, mỗi ngày tặng 1 cánh hoa; Kumo rắc mưa nhỏ.
- Xác nhận nhập gộp dữ liệu hoạt động đúng (chỉ test cũ dùng trùng mã sự kiện).
