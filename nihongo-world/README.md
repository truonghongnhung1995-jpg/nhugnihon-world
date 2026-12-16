# Nhugnihon

App học tiếng Nhật miễn phí cho người Việt, từ con số 0 đến JLPT N5. Chạy trên trình duyệt, cài được như app, học được khi mất mạng. Không quảng cáo, không API trả phí. Đăng nhập Google **không bắt buộc**, chỉ dùng để đồng bộ tiến độ giữa các máy.

**Phiên bản: 1.27.1** (thêm Kanji Mountain, hoàn thiện Katakana Island; xem `BAO-CAO-1.27.0-KANJI.md`). 1.26.0: (Katakana Island đổi hình và cách chọn chữ; xem `BAO-CAO-1.26.0.md`). 1.25.0: (thêm Katakana Island; xem `BAO-CAO-1.25.0.md`). 1.24.0: (nâng cấp Hiragana Forest; xem `BAO-CAO-1.24.0.md`). 1.23.0: (thêm Hiragana Forest bản chơi thử; xem `BAO-CAO-1.23.0.md`). 1.22.0: (thêm Piggy Café, Detective, Kana Bubble, Khu phố nhỏ; xem `BAO-CAO-1.22.0.md`). 1.21.0: (thêm Piggy Adventure bản chơi thử; xem `BAO-CAO-1.21.0.md`). 1.20.0: (bản đồ kiến thức, nhiệm vụ thực tế, tra từ tại chỗ; xem `BAO-CAO-1.20.0.md`). 1.19.0: (kế hoạch hôm nay, Memory Lab, nhóm lỗi, Sentence Lab; xem `BAO-CAO-1.19.0.md`, `HUONG-DAN-SU-DUNG.md`). Trước đó: (đọc, nghe, hội thoại, thi thử, chia từ, dịch và viết, tra cứu; nội dung mới chưa được người bản ngữ rà soát; xem `BAO-CAO-N5-MASTER.md`) (giao diện có linh vật heo; biểu tượng app là heo đội nón lá, cài hoa anh đào) · Link: https://truonghongnhung1995-jpg.github.io/nhugnihon/

## 1. Có gì trong app

- **Nhập môn, Hiragana, Katakana:** 31 bài, 221 chữ có thứ tự nét và khung luyện viết.
- **JLPT N5:** 29 bài, 105 Kanji, 66 mẫu ngữ pháp, bài đọc, bài nghe, kiểm tra chương và đề thi thử.
- **Từ vựng:** 835 từ (chưa phải từ điển đầy đủ), có 15 chủ đề từ mở rộng; 421 từ bổ sung chưa được người bản ngữ rà soát. **Đọc** 41 bài, **nghe** 111 bài có câu hỏi, **21** tình huống hội thoại, 5 bộ thi thử.
- **10 trò chơi** (Luyện tập → Trò chơi), trang thống kê và gợi ý hằng ngày.
- **Ôn tập ngắt quãng**, luyện tập, kiểm tra, gia sư AI qua prompt, sao lưu và khôi phục.

Chưa có: N4–N1, thu âm người bản ngữ cho Kana đơn, câu và hội thoại, chấm điểm phát âm, hình cho thẻ ghi nhớ.

## 2. Mở app

- **Trên mạng:** mở link ở trên. Điện thoại: dùng Safari hoặc Chrome (không mở bên trong Zalo, Teams…), rồi "Thêm vào màn hình chính".
- **Trên máy Windows:** bấm đúp `Mo-app.bat`, hoặc chạy:

```powershell
powershell -ExecutionPolicy Bypass -File tools\serve.ps1 -Port 8765
```

## 3. Offline, lưu và đồng bộ

- Lần đầu mở khi có mạng, app tải sẵn toàn bộ. Khi có bản mới sẽ hiện **"Cập nhật ngay"**; dữ liệu học không bị ảnh hưởng.
- Dữ liệu luôn lưu trên thiết bị trước. Đăng nhập (Hồ sơ → Đồng bộ & dữ liệu) thì tự gửi lên Firebase và gộp giữa các máy.
- Đăng nhập một tài khoản khác trên cùng máy: app dừng lại và hỏi, không tự gộp.
- Cần Internet: đăng nhập, đồng bộ, nhận diện giọng nói, giọng đọc trực tuyến, chatbot bên ngoài.
- Cấu hình đồng bộ: xem `HUONG-DAN-ONLINE.md`.

## 4. Giọng đọc

1. Tệp thu âm người bản ngữ, khai báo nguồn và giấy phép trong `data/audio-index.js`, tệp đặt trong `audio/`. Hiện có 283 tệp từ **Kanji alive** (CC BY 4.0) cho 229/414 từ vựng và 200/259 từ ví dụ Kanji; nhập lại bằng `tools/import-audio.ps1`.
2. Giọng tiếng Nhật của thiết bị. Nếu máy chưa có giọng Nhật, xem Hồ sơ → Âm thanh để cài.

Sau mỗi lần phát, app ghi rõ đó là giọng máy hay người bản xứ, kèm nút nghe lại. Khi đã có tệp thu âm, Hồ sơ → Âm thanh cho tải về để nghe offline.

## 5. Bản phát hành

- **GitHub Pages là bản chính** (nhánh `main`, cập nhật mỗi lần phát hành).
- Tệp ZIP chỉ là ảnh chụp tại một thời điểm: không tự cập nhật, không chứa tiến độ học. Nên đặt tên kèm phiên bản, ví dụ `nhugnihon-1.4.2.zip`.

## 6. Cấu trúc

```
index.html, manifest.webmanifest, sw.js (CACHE_VERSION)
css/    app.css, games.css
js/     core, content, store, sync, sync-config, exercises, writing, validate,
        ui, views-learn, views-tools, views-profile,
        games-core, games, games-extra, games-more, app
data/   kana, vocab-kana, curriculum, n5-kanji, n5-base, n5-c1…c4,
        dialogs, pairs, strokes-kana, strokes-n5, tutor-prompts, packs, audio-index
tools/  serve.ps1, build-strokes.ps1
```

## 7. Thêm nội dung và phát hành

- Từ vựng: một dòng 12 trường `id|chữ|kana|romaji|nghĩa|từ loại|cấp độ|ví dụ|romaji|dịch|cách dùng|từ liên quan`. Chưa chắc cấp độ thì thêm `?`.
- Câu có Kanji ghi cách đọc dạng `{漢字:かんじ}`.
- Sau khi sửa: Hồ sơ → Đồng bộ & dữ liệu → **Chạy kiểm tra**; tăng `JP.VERSION` (`js/core.js`) và `CACHE_VERSION` (`sw.js`); thêm tệp mới vào `index.html` và `sw.js`; cập nhật README và TIEN-DO.

## 8. Nguồn và giấy phép

- Thứ tự nét: **KanjiVG** (kanjivg.tagaini.net), © Ulrich Apel, **CC BY-SA 3.0**.
- Âm thanh người bản xứ: "This work by Kanji alive is licensed under a Creative Commons Attribution 4.0 International License." (github.com/kanjialive/kanji-data-media). Tệp được đổi tên.
- Hình minh họa từ vựng: **Twemoji** (github.com/jdecked/twemoji), © Twitter, Inc. và cộng tác viên, **CC BY 4.0**; 106 tệp trong `images/tw/`, danh sách ghép ở `data/vocab-images.js`.
- Đối chiếu cách đọc, cấp độ cũ: **JMdict, KANJIDIC2** © EDRDG (edrdg.org), **CC BY-SA 4.0**. Số bộ thủ của 105 Kanji (`data/kanji-radicals.js`) lấy từ KANJIDIC2. Danh sách chọn 326 từ N5 bổ sung (`data/vocab-extra-*.js`): **Jonathan Waller** (tanos.co.uk), **CC BY**, qua kho github.com/Bluskyo/JLPT_Vocabulary; cách đọc đối chiếu JMdict.
- Bài học, ví dụ, hội thoại: soạn riêng cho app, **chưa được người bản ngữ rà soát**.
- JLPT không công bố danh sách chính thức; cấp độ chỉ để tham khảo.
- Điểm trong app là điểm luyện tập, không phải điểm thi JLPT.

## 9. Chưa kiểm thử đầy đủ

Android, iPhone/Safari ở bản mới nhất, âm thanh và ghi âm thật, tắt mạng thật. Chi tiết: `BAO-CAO-KIEM-TRA.md`, `BAO-CAO-TRO-CHOI-1.4.2.md`, `BAO-CAO-HOAN-THIEN-1.5.0.md`.
