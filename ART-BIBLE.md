# ART BIBLE – Nhugnihon World (bản mẫu 7.0-proto)
Phong cách: **Premium Cozy Japanese Fantasy Life RPG** – 2D isometric vẽ bằng vector (canvas), ấm, nhiều lớp sáng/bóng, bản sắc Nhật. Không 3D, không emoji làm nhân vật/vật phẩm.

## 1. Ánh sáng và chất liệu
- Hướng sáng: từ **trên-trái** (Tây-Bắc). Mặt trái sáng, mặt phải tối ~18%, bóng đổ xuống **dưới-phải**.
- Chiều sâu: trời → núi xa (Phú Sĩ) → đồi gần → biển → mặt đất → công trình → nhân vật → mái che/cây cao → FX → đèn đêm (lighter).
- Chất liệu: ngói kawara (sọc + gờ), gỗ tuyết tùng (vân), giấy washi, kính (vệt sáng), gạch lát/đá phiến (rêu), cỏ 4 tông, nước (bọt bờ, sóng, hoa súng).
- Giờ: bình minh (hồng cam), ban ngày, hoàng hôn (đỏ cam), ban đêm (chàm). Đêm: đèn lồng, cửa sổ, đèn phố phát sáng thật (cộng sáng), không chỉ phủ màu.

## 2. Bảng màu
| Vai trò | Màu |
|---|---|
| Mực (chữ, viền) | #4a3040 / #3a2430 |
| Sakura | #ffb7c9, #e8789c |
| Matcha (lá, cỏ) | #8fd19e … #5fae78 |
| Ume đỏ (nhấn, nút chính) | #d94a3a |
| Chàm (mái, đêm) | #6f86c6, #2a2f6a |
| Gỗ | #c99a68, #a97c4e, #7a5535 |
| Giấy washi | #fff6e0, #f6e8c8 |
| Vàng (sao, viền) | #ffd44d, #e8b23a |

## 3. Nhân vật (đầu to, chibi, đọc rõ trên điện thoại)
- **Mochi** – heo chibi hồng, **nón lá**, áo bưu tá đỏ có huy hiệu 〒, túi thư, đuôi xoăn; biểu cảm: vui, ngạc nhiên, buồn ngủ, chớp mắt; đứng/đi/tương tác/phép.
- **Mio** (trẻ em) – áo mưa vàng, cặp randoseru đỏ, ủng, hai bím tóc nơ đỏ.
- **Bà Hanae** (cao tuổi) – kimono tím oải hương, obi, tóc bạc búi cài kanzashi, kính tròn, gậy.
- **Kenta** (thanh niên) – mũ đỏ, đồng phục sọc xanh lá + tạp dề, cười tươi.
- Chân dung hội thoại: nửa người, nền màu riêng từng người.

## 4. Công trình, nội thất
- Mái ngói nhiều màu, cửa gỗ/kính, mái hiên, biển chữ Nhật đúng (みせ、うち、コンビニ、てがみや、ドリンク、レジ), đèn lồng, chậu cây, hàng rào, ghế.
- **Nhà Mochi**: bàn viết + thư, futon hoa anh đào, giá sách, cửa sổ rèm hồng, đèn andon, bàn chabudai, tranh/đồng hồ/lịch, đèn dây.
- **Konbini**: gạch bóng, tủ nước kính, kệ onigiri/bento, kệ bánh mì/snack, quầy レジ + oden + mèo may mắn, poster, biển giá.
- Diorama: nền dày + bóng mềm, ánh nắng qua cửa sổ.

## 5. Cây Ngôn (biểu tượng)
Vòng đá + rêu, rễ nổi, thân có vân, hốc sáng, dây shimenawa + shide, 3 tầng tán. **3 trạng thái khác hình dạng**: rev0 khô thưa, ít lá, mưa; rev1 xanh, vài hoa; rev2 tán dày, ~110 hoa 5 cánh, ký tự phát sáng, sao vàng, cánh hoa rơi. Lá/hoa/vàng theo dữ liệu học thật.

## 6. Game Design System (UI)
- Khung: giấy washi + viền gỗ + ruy băng đỏ; nút tròn kem có "bóng đáy"; chip trắng viền be; nút chính đỏ ume.
- Chữ: Noto Sans/Serif JP (giữ font cũ); tiêu đề sách phép dùng serif.
- Thành phần mẫu đã làm: HUD (nút, tên khu, nhiệm vụ, minimap viền gỗ, joystick, nút E, nút zoom), sách phép, túi dạng ô, thẻ ngôn linh sưu tập, hội thoại có chân dung + tên + tim, tạm dừng, nhật ký.
- Mobile: HUD gọn, gợi ý nhỏ, panel không phủ toàn màn, nút zoom đổi gần/toàn cảnh.

## 7. Kỹ thuật
Vẽ vector ngay trên canvas (không ảnh) nên nhẹ gói; module lazy: world-env/char/room. Bước 5 sẽ: cache lớp tĩnh (atlas offscreen), chế độ giảm hiệu ứng.
