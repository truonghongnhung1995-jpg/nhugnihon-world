# Phiếu thử trên thiết bị thật (bản 1.18.0)

Đây là các mục mình không tự thử được. Ghi “đạt” hoặc chụp màn hình chỗ sai rồi gửi lại.

## 1. iPhone (khoảng 10 phút)
| # | Việc | Mong đợi | Kết quả |
|---|---|---|---|
| 1 | Xuất dữ liệu (.json) trước, rồi bấm Cập nhật ngay | Hồ sơ → Giới thiệu thấy 1.18.0, tiến độ còn nguyên | |
| 2 | Thanh dưới | 5 mục: Trang chủ, Học, Luyện tập, Ôn tập, Tôi | |
| 3 | Luyện tập → Luyện nghe → một bài | Nghe được giọng tiếng Nhật, đổi tốc độ được | |
| 4 | Luyện tập → Shadowing → Ghi âm | Hỏi quyền micro; ghi và nghe lại được | |
| 5 | Từ chối quyền micro rồi bấm ghi âm | Hiện thông báo, app không lỗi | |
| 6 | Bật chế độ máy bay, đóng app, mở lại, học một bài đọc | Dùng được, kết quả còn sau khi mở lại | |
| 7 | Thi thử bộ 1, thoát ra giữa chừng rồi vào lại | Còn câu đã chọn, đồng hồ chạy tiếp | |
| 8 | Chữ trong chế độ tối | Đọc rõ | |
| 9 | Học → Từ vựng theo chủ đề → một chủ đề → Học và kiểm tra 10 từ | Làm được; từ đúng vào lịch ôn | |
| 10 | Thi thử, phần 3: câu "đáp nhanh" | Nghe được câu hỏi và 3 câu đáp có đọc số | |
| 11 | Hồ sơ → Đồng bộ → Đăng nhập bằng Google (bạn tự nhập mật khẩu) | Đăng nhập được, báo đã đồng bộ | |

## 2. Đồng bộ thật, dùng **tài khoản Google phụ để thử** (khoảng 15 phút)
Không dùng tài khoản chính. Làm trên máy tính (A) và điện thoại (B), dùng cửa sổ riêng nếu máy đang có dữ liệu thật.
| # | Việc | Mong đợi | Kết quả |
|---|---|---|---|
| 1 | A và B đăng nhập tài khoản phụ | Cả hai báo đã đồng bộ | |
| 2 | Tắt mạng cả hai; A trả lời 3 câu, B trả lời 3 câu khác | | |
| 3 | Bật mạng cả hai gần như cùng lúc, bấm Đồng bộ ngay | Sau 1–2 phút, Hồ sơ → Lịch sử trên cả hai thấy 6 câu | |
| 4 | Bấm Đồng bộ ngay thêm 2 lần mỗi máy | Số câu không tăng | |
| 5 | Trên A: nhập một tệp sao lưu cũ (Thay thế), rồi Hoàn tác | Dữ liệu trở lại như trước khi nhập | |
| 6 | Bấm Ghi đè bản trên mạng | App tải bản cũ về thành tệp trước khi ghi | |

## 3. Quy tắc bảo mật Firebase
Mở Firebase Console → dự án `nhugnihon` → Firestore Database → **Rules**, chụp màn hình. Cần có điều kiện `request.auth.uid == uid` cho `/users/{uid}/{document=**}` và không có quy tắc nào cho phép đọc ghi tự do.

## 4. Người rà tiếng Nhật
Gửi tệp `PHIEU-RA-SOAT-CHUYEN-GIA.csv` (xem `BAO-CAO-RA-SOAT-NGON-NGU.md`).
