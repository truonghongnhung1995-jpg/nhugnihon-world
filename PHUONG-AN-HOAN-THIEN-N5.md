# Phương án hoàn thiện các mục N5 còn thiếu

Ngày 2026-12-04, trên bản 1.14.0. **Chưa làm gì thêm và chưa tải gì.** Chờ bạn duyệt.

## A. Làm được ngay, không cần tải hay cần bạn làm gì

| Mã | Mục | Phương án |
|---|---|---|
| A1 | Lỗi thi thử: bài **bỏ phần nghe vẫn bị tính “đạt”** nếu đúng từ 60% | Bỏ kết luận đạt khi thiếu phần nghe |
| A2 | Gợi ý trong thi thử: câu điền từ đang kèm nghĩa tiếng Việt | Soạn câu điền từ có đáp án nhiễu cố định, bỏ nghĩa |
| A3 | SRS hai máy đếm thiếu | Tính lại số lần đúng, sai, quên từ lịch sử trả lời (mỗi lượt có mã riêng). Chỉ cộng thêm, không xóa. Lượt cũ không có trong lịch sử thì giữ số lớn hơn |
| A4 | Hoàn tác rồi đồng bộ bị gộp ngược | Thêm lựa chọn “Đưa bản đã hoàn tác lên mạng”, tải tệp dự phòng trước, hỏi xác nhận. **Có ghi đè bản online khi bạn xác nhận** |
| A5 | Phân biệt nhận diện, tự nhớ, có gợi ý, vận dụng | Ghi thêm dạng trả lời vào mỗi lượt; hiện trong thống kê |
| A6 | Kế hoạch học hằng ngày | Chia 30 phút theo lượng đến hạn, lỗi sai, kỹ năng yếu; tồn nhiều thì giảm học mới |
| A7 | Nhìn hình đoán từ, nghe chọn hình | Dùng 106 hình đang có (107 từ); không đụng trò đã đạt |
| A8 | Shadowing, luyện nói | Phát từng câu, ghi âm, nghe so sánh; không chấm phát âm |
| A9 | Viết câu, đáp án tương đương | Thêm danh sách cách nói được chấp nhận cho từng câu; còn lại cho tự đối chiếu |
| A10 | Đọc, nghe, hội thoại | Soạn theo đợt đến khoảng **45 đọc, 70 nghe, 24 tình huống**, gắn “chưa được rà soát” |
| A11 | Bảo mật | Rà chỗ chèn dữ liệu vào trang (XSS), tệp nhập, quyền micro, dữ liệu gửi ra ngoài |
| A12 | Offline, cập nhật, chuyển đổi dữ liệu | Tự kiểm bằng Edge không giao diện: cài, tắt mạng, nâng cấp từ các bản cũ |
| A13 | Trợ năng, máy tính bảng | Bàn phím, độ tương phản, cỡ chữ lớn, 768 px |

## B. Cần bạn duyệt tải dữ liệu (mình sẽ nêu tên, nguồn, dung lượng trước từng lần)

| Mã | Mục | Phương án đề xuất | Giới hạn |
|---|---|---|---|
| B1 | Từ vựng 414 → khoảng 800 | Danh sách N5 của Jonathan Waller (tanos.co.uk; một kho chuyển đổi ghi giấy phép CC BY, **mình phải kiểm lại ở trang gốc**) → đối chiếu cách viết, cách đọc bằng JMdict → mình dịch tiếng Việt và viết ví dụ. Mẫu 20 từ trước, rồi 4 đợt | JLPT không công bố danh sách chính thức; nghĩa Việt cần người rà |
| B2 | Bộ thủ và chữ dễ nhầm cho 105 Kanji | Lấy số bộ thủ từ KANJIDIC2; chữ dễ nhầm mình soạn | Tên bộ thủ tiếng Việt cần rà |
| B3 | Ngữ pháp: đối chiếu phạm vi N5 | Lập bảng so 51 mẫu với 2–3 danh sách N5 công khai (chỉ đọc, không chép), thêm mẫu thiếu kèm lỗi hay mắc, phân biệt | Không có danh sách chính thức |
| B4 | Âm thanh người bản xứ | Thử kho TALPCo (Đại học Ngoại ngữ Tokyo, ghi CC BY 4.0): thêm thành bài nghe riêng, **đúng câu nào phát âm câu đó** | Không khớp câu hội thoại đang có. Tatoeba mỗi tệp một giấy phép, nhiều tệp không dùng được |
| B4' | Cách khớp nhất cho câu của app | Nhờ **một người Nhật thu âm** theo danh sách câu mình xuất ra | Cần người giúp |

## C. Cần bạn hoặc người khác làm

| Mã | Mục | Phương án đề xuất | Bạn cần làm |
|---|---|---|---|
| C1 | Rà tiếng Nhật và bản dịch | Mình xuất bảng rà (câu, cách đọc, nghĩa, ô góp ý) và sửa theo góp ý | Tìm một người rành tiếng Nhật. **Không có người rà thì mục này giữ “chưa đạt”** |
| C2 | Firebase thật, đồng bộ đồng thời | Bạn tạo **tài khoản Google phụ để thử**, làm theo phiếu khoảng 15 phút trên 2 máy | Tự đăng nhập, gửi ảnh kết quả |
| C3 | Quy tắc bảo mật Firestore | Bạn mở trang Rules, chụp màn hình; mình đối chiếu | Chụp màn hình |
| C4 | iPhone, micro, giọng đọc | Phiếu thử từng bước | Thử và gửi ảnh |

## D. Thi thử đầy đủ (làm sau B1 và A10)
- Thời gian theo trang jlpt.jp: **20 phút** chữ và từ vựng, **40 phút** ngữ pháp và đọc, **30 phút** nghe.
- Số dạng câu và số câu mỗi dạng: **mình chưa xác minh được từ trang chính thức** (hôm nay trang đang bảo trì). Sẽ đối chiếu trước khi soạn.
- Cần khoảng vài trăm câu không trùng cho 5 bộ.
- App chỉ hiện điểm luyện tập, không quy đổi thành điểm JLPT, không kết luận đạt N5.
- Độ khó của từng câu chỉ xác nhận được khi có người rà (C1).

## E. Điều hướng
Đặc tả liệt kê 9 nhóm. Đề xuất thanh dưới điện thoại: **Trang chủ · Học (lộ trình, thư viện) · Luyện (kỹ năng, trò chơi, thi) · Ôn (SRS, lỗi sai) · Tôi (hồ sơ, gia sư)**; máy tính giữ thanh bên đủ mục. Đây là thay đổi giao diện đã có, nên mình vẽ hình cho bạn duyệt trước.

## Thứ tự
1. Đợt 1: A1–A6, A11, A12.
2. Đợt 2: A7–A10, A13.
3. Đợt 3: B1–B3.
4. Đợt 4: D (thi thử đầy đủ), B4.
5. Xen kẽ khi bạn sẵn sàng: C1–C4.

Mỗi đợt làm trên nhánh riêng, kiểm thử, rồi mới hỏi đẩy lên. Bàn giao tổng thể (ZIP, ma trận, báo cáo rà ngôn ngữ, kiểm thử, changelog, bảng đối chiếu) khi các mục bắt buộc đạt.

## Cần bạn quyết

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | Làm Đợt 1 và 2 ngay? (gồm A4 có thể ghi đè bản online khi bạn xác nhận) | Có |
| Q2 | Từ vựng theo B1? | Có, xem mẫu 20 từ trước |
| Q3 | Âm thanh: B4 (TALPCo), B4' (nhờ người thu), hay giữ giọng máy? | B4, và B4' nếu có người |
| Q4 | Có người rành tiếng Nhật giúp rà không? | Cố tìm một người |
| Q5 | Chịu tạo tài khoản Google phụ để thử đồng bộ? | Có |
| Q6 | Điều hướng theo mục E, xem hình trước? | Có |

## Nguồn đã tra
- [JLPT: các phần thi](https://jlpt.jp/e/guideline/testsections.html) (thời gian lấy từ kết quả tìm kiếm; trang đang bảo trì khi mở trực tiếp)
- [JLPT: cách tính đỗ](https://jlpt.jp/e/guideline/results.html)
- [Kho chuyển đổi danh sách từ của tanos.co.uk](https://github.com/Bluskyo/JLPT_Vocabulary) · [Trang danh sách N5 của tanos](https://tanos.co.uk/jlpt/jlpt5)
- [Âm thanh TALPCo](https://www.manythings.org/talpco/) · [Tatoeba](https://en.wikipedia.org/wiki/Tatoeba)
- [Dữ liệu Wiktionary tiếng Việt trên kaikki.org](https://kaikki.org/viwiktionary/errors/mapping/index.html) (chưa xác nhận có mục tiếng Nhật và giấy phép)
