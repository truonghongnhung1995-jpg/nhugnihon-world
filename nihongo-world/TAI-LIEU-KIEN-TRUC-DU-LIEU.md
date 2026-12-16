# Kiến trúc, dữ liệu và chuyển đổi (bản 1.19.0)

## Kiến trúc
JavaScript thuần, không build; mọi tệp gắn vào đối tượng `JP`; định tuyến theo dấu `#` (`js/app.js`).

| Lớp | Tệp |
|---|---|
| Nội dung | `data/*.js`, dựng thành chỉ mục ở `js/content.js`; phiên bản từng mục ở `data/content-versions.js` |
| Lưu trữ, SRS, đồng bộ | `js/store.js`, `js/sync.js` |
| Học tập thông minh | `js/memory.js` (năng lực), `js/mistakes.js` (lỗi), `js/coach.js` (kế hoạch, học trở lại), `js/lab.js` (câu) |
| Bản đồ, nhiệm vụ, liên kết (1.20.0) | `js/map.js`, `js/challenge.js`, `js/links.js`, `data/challenges.js` |
| Piggy Adventure (1.21.0) | `data/adventure.js` (màn), `js/adventure.js` (luật, kiểm thử được), `js/adventure-view.js` (vẽ, điều khiển); mã tải khi mở |
| Piggy World (1.22.0) | `data/piggy.js`, `js/piggy.js` (khung chung), `js/cafe.js`, `js/detective.js`, `js/bubble.js`, `js/town.js`; mã tải khi mở |
| Hiragana Forest (1.23.0) | `data/forest.js` (bản đồ), `js/forest.js` (vật lý, luật, bằng chứng học, lưu; kiểm thử được), `js/forest-art.js` (hình vẽ tạo ra lúc chạy), `js/forest-audio.js` (nhạc, hiệu ứng tổng hợp, giọng), `js/forest-view.js` (vẽ, điều khiển); tải khi mở. Sự kiện: `expose` (giới thiệu), `answer` kỹ năng `recog` hoặc `listen` với `eid` `forest-<lượt>-z<i>/b<i>`, thưởng `forest-<lượt>-done`; lưu dở ở `localStorage` `jp-forest`; cài đặt `forestVol`, `forestCalm`, `forestJa` |
| Dùng chung cho các khu (1.24.0) | `js/platformer.js` (điều khiển nhân vật), `js/quest.js` (nhiệm vụ, bộ sưu tập), `js/learn.js` (học thích ứng, bằng chứng), `js/forest-fx.js` (hiệu ứng), ví xu `JP.piggy.wallet`; sự kiện `match`, `trace`, `find`, `coin` |
| Khung khu phiêu lưu (1.25.0) | `js/area.js` (luật chung), `js/area-view.js` (màn chơi chung), `js/water.js` (bè, thủy triều) |
| Kanji Mountain (1.27.0) | `data/mountain.js`, `js/kanji-learn.js`, `js/climb.js`, `js/mountain.js`, `js/mountain-art.js`, `js/mountain-view.js`; sự kiện mã `mountain-<lượt>-…`; lưu dở `jp-mountain` |
| Lộ trình chữ (1.26.0) | `js/kana-path.js` (điều kiện mở nhóm âm theo bài, chữ đã giới thiệu, chữ kế tiếp) |
| Katakana Island (1.25.0) | `data/island.js`, `js/island.js`, `js/island-art.js`, `js/island-view.js`; sự kiện mã `island-<lượt>-…`; lưu dở `jp-island` |
| Bài tập, thi, trò chơi | `js/exercises.js`, `js/views-exam.js`, `js/games*.js` |
| Giao diện | `js/ui.js`, `js/views-*.js`, `css/` |
| Offline | `sw.js` (cache trước; đổi `CACHE_VERSION` mỗi bản) |

Mọi chức năng mới đọc chung một nguồn: danh mục nội dung và lịch sử sự kiện. Không có kho đánh giá năng lực riêng.

## Dữ liệu trên máy (IndexedDB `nihongo-app`, phiên bản 1)
| Kho | Nội dung |
|---|---|
| `kv` | cài đặt, bài học, yêu thích, thời gian theo ngày, kiểm tra, đánh dấu, bản lưu trước khi nhập |
| `srs` | thẻ ôn theo mã mục |
| `events` | lịch sử trả lời |
| `notes` | ghi chú |

### Trường của sự kiện học
`eid` mã riêng · `item` mã mục · `skill` kỹ năng · `src` nguồn · `how` dạng trả lời · `ok` kết quả · `hint` có gợi ý · `t`, `day` thời điểm · `m` chi tiết khi sai.
**Mới ở 1.19.0 (đều không bắt buộc):** `sid` mã phiên · `v` phiên bản nội dung · `dim` chiều năng lực · `use` từ đã dùng đúng trong câu tự gõ.
Mã thiết bị chưa ghi (gộp hai máy dựa vào `eid`).

## Chuyển đổi
Không cần chuyển đổi: dữ liệu cũ thiếu các trường mới vẫn dùng được; năng lực và nhóm lỗi tính lại từ lịch sử. Cài đặt mới: `coachSkip` (việc bỏ qua trong ngày), `labColor`.
**Quay lại 1.18.0:** đưa mã cũ lên; bản cũ bỏ qua các trường lạ.

## Cách tính (dựng lại được từ dữ liệu gốc)
- **Mức thành thạo:** nhận diện cần đúng không gợi ý ở 2 ngày; tự nhớ cần tự gõ, tự viết hoặc tự lật thẻ đúng ở 2 ngày; vận dụng cần thêm câu vận dụng ở 2 ngày; bền vững cần thêm khoảng ôn từ 21 ngày và lần gần nhất đúng. Đang yếu: 2 trong 3 lượt gần nhất sai.
- **Kế hoạch ngày:** tỷ lệ gốc 20 ôn, 40 học mới, 25 điểm yếu, 15 vận dụng; điều chỉnh theo mục đến hạn, độ đúng 60 lượt gần nhất, số ngày nghỉ. Ôn tính khoảng 12 giây một mục.
- **Mức nghỉ:** 2–3 ngày ngắn; 4–13 khoảng một tuần; 14–59 dài; từ 60 rất dài.
- **Nhóm lỗi:** suy từ câu trả lời so với đáp án; không đoán nguyên nhân.

Các ngưỡng trên là lựa chọn thiết kế, **chưa được kiểm chứng bằng người học thật**.
