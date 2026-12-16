# Báo cáo Review & Final Polish – Nhugnihon World Phase 01 (bản 2.0.0-world.6.4)

## 1. Lỗi đã sửa (P0)
| Lỗi | Cách sửa |
|---|---|
| 「みせを みます」 bị báo sai | Nơi chốn là đối tượng hợp lệ của みる; có hoạt ảnh nhìn và camera hướng tới tiệm |
| Câu đúng tiếng Nhật nhưng chưa có luật bị coi là sai | Loại `unsupported` (thể phủ định, quá khứ, は/が, từ lạ): báo "ngoài phạm vi", không ghi lỗi |
| Thiếu điều kiện bị trộn với sai | Loại `need` (chưa có thư, chưa mua, sai chỗ): không ghi lỗi học |
| Vật không có mặt vẫn thực hiện | Kiểm tra theo cảnh, túi đồ, hàng bán ở Konbini |
| Đúng câu khác với đã làm được | Kết quả có `valid` và `done` riêng |
| えき dịch "bến xe" | Biển đổi thành "Biển chỉ hướng ga" (駅 →); nghĩa "nhà ga" ở mọi nơi |
| Kanji chưa hỗ trợ | 窓, 電気, 手紙, 本, 水, 店, 家, 駅, お茶, ご飯 và các động từ |
| Chip và ô nhập lệch trạng thái | Đồng bộ hai chiều |
| Tiếng Nhật chưa tự nhiên (đợt 6.2) | いって ね, すき ですよ, あげるわ; bỏ いい てんき ban đêm |
| Chữ bảng hiệu bị mái che | Dời chữ xuống dưới mái |

## 2. Bằng chứng học
- Dùng đúng `S.answer` có sẵn (không có hệ thống chấm điểm thứ hai); nguồn `game:world`.
- Mức: **assist** (chip; hint=true, mode recog), **build** (tự gõ nhưng chip vẫn hiện; hint=true), **recall** (bật Tự nhớ, ẩn chip; mode recall, hint=false), **apply** (recall và đúng nhiệm vụ được giao).
- Mỗi bản ghi có `lv`, `via`, `tries`. Câu sai kèm câu đúng gợi ý cho Error Intelligence.
- Trần mỗi mục mỗi ngày: 2 đúng, 3 sai; phần dư chỉ vào nhật ký `act: magic`, không vào answer nên không lệch SRS, Cây Ngôn, mức thành thạo.
- need / unsupported / empty không ghi bằng chứng.
- `mastered` chỉ tính khi mode recall và không hint, nên ghép chip không bao giờ làm "thành thạo". Chưa mở thủ công Memory Lab (mục 8).

## 3. Kiến trúc dữ liệu
- Cách ly: localStorage tiền tố `w:`, IndexedDB `nihongo-world`, Firebase tắt. Dữ liệu phụ ở setting `worldMeta`, `worldFlags`, `worldOpts`, `world`, `worldEv`.
- Kiểm thử nhập gộp (đã xác nhận ở 6.4): tiến độ World (cánh hoa, thư, cờ, túi) còn nguyên; sự kiện học cũ được thêm đúng (1 lên 3). Lần thử trước không tăng vì test dùng chung mã sự kiện nên bị loại trùng, không phải lỗi app. Chưa thử với bản sao lưu thật của người dùng.
- **Phương án thống nhất (chưa triển khai; không tự động hợp nhất):**
  1. Học tập: `S.events` là nguồn chuẩn; World ghi `src: "game:world"`. Hợp nhất = nối theo khóa (t, item, src), không sửa bản ghi cũ.
  2. Ví/thưởng: "cánh hoa" là tiền riêng của World; khi hợp nhất thành một loại thưởng có tên trong ví chung, không quy đổi tự động.
  3. Vật phẩm/trang trí: `owned` là tập khóa `slot:id`; hợp nhất = hợp hai tập.
  4. Xung đột đơn trị (vị trí đặt, ngôn linh đồng hành, tiến độ truyện): lấy bản lưu mới hơn, bản kia giữ trong sao lưu hoàn tác (đã có `backupBeforeImport` / `undoImport`).
  5. Điều kiện bật: màn xem trước khác biệt, sao lưu bắt buộc, nút hoàn tác.

## 4. Gameplay Phép ngôn ngữ
Mở cửa sổ (rèm mở, cánh hoa bay vào), bật đèn (ánh sáng ấm dần), đọc sách, đọc thư (hiện nội dung), mua (xu bay, vào túi), uống (hơi nước, tim), ăn (vụn bánh, tim), đi (xoáy cánh hoa rồi chuyển cảnh), nhìn (camera hướng tới vật, vòng sáng). Mỗi loại có âm thanh riêng (WebAudio tự tổng hợp, không thêm file).

## 5. Hiệu năng (headless Chrome, GPU phần mềm, máy chủ cục bộ không nén)
| Chỉ số | Desktop 1280x760 | Mobile giả lập 390x780 @2x |
|---|---|---|
| Tới khi chơi được | 0,40 s | 0,35 s |
| Tải lần đầu | 83 yêu cầu, 1,35 MB | 83 yêu cầu, 1,35 MB |
| FPS đứng yên / đi bộ | 59,6 / 58,6 | 58,5 / 57,3 |
| Khung hình tệ nhất | 33 ms | 33 ms |
| Heap JS | 11,0 MB | 10,6 MB |
| Tăng bộ nhớ sau 30 lần vào/ra khu | +0,07 MB | +0,33 MB |
Mã World thêm khoảng 37 KB (world-fx 11 KB, world-art 26 KB). Đây là số liệu mô phỏng, chưa phải điện thoại thật, chưa đo máy yếu.

## 6. Offline
Service worker cache 224 tệp (`nhugnihon-world-w0.6.3`). Tải lại khi tắt mạng: vào được World, đúng cảnh, Phép ngôn ngữ chạy.

## 7. Kết quả kiểm thử
- Engine Phép: 57/57 ca.
- Giao diện và bằng chứng: 14/14.
- Lượt chơi trọn vẹn: 19/19 trên Mobile và Desktop (đến hết Tập 1, ngôn linh, trang trí, mèo, ban đêm, tải lại khôi phục đúng). Không lỗi JS.
- Các test cũ w1–w6 đã mất cùng workspace nên không chạy lại. NPC nay di chuyển nên chưa có hồi quy tự động cho va chạm.

## 8. Nội dung chưa xác minh
1. Toàn bộ tiếng Nhật (truyện, Phép, thư, mèo, ngôn linh) do AI soạn, **chưa có chuyên gia hoặc người bản ngữ xác nhận**; bản dịch tiếng Việt cũng vậy.
2. Chưa thử trên điện thoại thật (cảm ứng, joystick, chạm ngôn linh, âm thanh, giọng đọc).
3. Âm thanh tự tổng hợp chưa được người nghe thử.
4. (Đã kiểm ở 6.4) Memory Lab ghi nhận mục đã gặp; Sổ tay lỗi sai hiện lỗi từ World. Ghép chip chỉ tính "đã làm quen", đúng thiết kế.
5. Ngưỡng mở khóa Asahi (5 lá) và Kumo (1 hoa hoặc 15 lá) là tạm, cần cân chỉnh.
6. (Đã làm ở 6.4) Mỗi ngôn linh có tương tác riêng khi chạm.
7. Ảnh chụp từ headless Chrome; hiển thị trên máy thật có thể khác.

## 8b. Bổ sung 6.4
Ban đêm có ánh sáng cửa sổ, cửa và đèn đường. Ngôn linh có tương tác riêng (Asahi tặng 1 cánh hoa mỗi ngày). Test lại sau thay đổi: Phép 57/57, UI 14/14, lượt chơi 19/19 trên Mobile và Desktop, offline OK (cache w0.6.4, 224 tệp).

## 9. Việc tiếp theo
- Bạn thử trên điện thoại thật và báo lỗi.
- Nhờ người rành tiếng Nhật đọc lại truyện và Phép.
- Chưa đẩy GitHub (chờ lệnh "đẩy"). Chưa làm Phase 02 hoặc khu mới.
