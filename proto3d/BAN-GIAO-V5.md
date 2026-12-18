# BÀN GIAO – Quảng trường Cây Ngôn 3D (V5b) – Nhugnihon World

## Quy tắc đang áp dụng (từ BAN-GIAO-MOI.md)
- Báo cáo ngắn, tiếng Việt, làm ngay, chỉ hỏi khi bắt buộc. Người dùng: Nhung.
- Không nhập mật khẩu. Không ghi đè app cũ (https://truonghongnhung1995-jpg.github.io/nhugnihon/ v1.27.1). Không đẩy GitHub khi chưa được bảo (repo test: truonghongnhung1995-jpg/nhugnihon-world).
- Lưu bản mới vào OneDrive `C:\Users\hr01\OneDrive - HBKMIXVietNam\claude\nihongo-world\` khi cầu nối thiết bị có.
- Phạm vi V4/V5: không mở rộng bản đồ, không nâng cấp nhà/khu phố tương lai, không đổi cốt truyện Thị trấn Mất Chữ, không tăng cỡ nhân vật, không thêm gameplay/multiplayer.

## Trạng thái
- Prototype 3D độc lập `proto3d/` (Three.js r187 gói bằng esbuild thành `world3d.js` ~860 KB). CHƯA nối vào app, CHƯA vào service worker, KHÔNG đổi JP.VERSION.
- Quy hoạch V3 được duyệt, giữ nguyên: đài giữa + Cây Ngôn (scale 1.55), hồ vòng r 9.5–15.8, 2 cầu đỏ E/W, 2 lối đá N/S, quảng trường lát đá r≈40, 4 khu (Ngôn linh NW, Nghỉ ngơi SW, Ký ức NE, Nhiệm vụ SE), cổng torii Nam, 3 cổng "Khu phố tương lai – Đang phát triển" E/W/N (danh sách `window.__p3.exits`), 5 nhà giữ nguyên ở rìa.
- 3 trạng thái cây (Ngủ đông/Thức giấc/Hồi sinh) × ngày/hoàng hôn/đêm.

## Đã làm trong V4/V5
- Thân/rễ nâu ấm, vân gỗ nhạt; cành thuôn.
- Dải chữ phép: 1 dải vàng hồng quanh thân (日本語 ・ 桜 ・ 言葉), chữ đúng chiều, chữ bay giảm.
- Tán hoa: cụm hoa 5 cánh vẽ tay (`sprayTex` trong fx.js) dán thành thẻ phẳng instanced quanh các cụm; lõi nhỏ tối làm chiều sâu (đã sửa lỗi khối hồng lộ).
- Đèn đá xám, bóng tiếp xúc mềm (aoBlob), shadow.intensity 0.6, nước trong có ánh hồng, ánh sáng 3 buổi chỉnh lại, núi xa dời đi (mobile không bị che).
- Mochi: chớp mắt, vẫy tai. 3 linh thú đi dạo quanh bệ cây, 14 bướm (8 ở mobile).
- Số đo desktop (renderer.info): ~673k tam giác, 1082 draw call, 31 texture, RAM JS ~40 MB; mobile ~614k tam giác, 806 draw call, ~32 MB. FPS thật chưa đo (trình giả lập không GPU).

## V5c (đợt sau cùng) đã thêm
- Mái quán cong nhẹ (curvedRoof), đèn lồng giấy hoa anh đào, chuông gió đung đưa dưới mái quán, dango ở nhà trà, khói nhẹ bay lên, Cây Ngôn "thở" (scale dao động ~0.6%), bóng nền tím nhạt (hemi ground), nút "♪ Âm thanh" (chuông gió pentatonic, nước, chim bằng WebAudio, tự tổng hợp, chưa nghe thử trên thiết bị thật).
- Vẫn CHƯA: bong bóng chữ vàng thay dải chữ (8), chim sẻ, vẫy nón/hít hoa/ngồi/ngáp của Mochi, bong bóng chào của dân, đèn đá bụ hơn/cờ đuôi cá, bảng pastel cố định, kiểm lại đêm/hoàng hôn/mobile.

## V5d (đợt cuối) đã thêm
- Bong bóng chữ vàng nổi từ gốc (8 chữ: あ桜日言花本ア語), dải chữ giữ mảnh, chữ bay còn 8.
- Chim sẻ (4 con: lan can cầu, bờ hồ, mái quán) nhảy/chớp theo chu kỳ.
- Mochi: chu kỳ 22 giây = đi, hít hoa (cúi đầu, 7–9 s), ngồi + ngáp (15–19 s), rắc cánh hoa khi đi.
- Dân nhỏ chào "こんにちは/やあ！/ようこそ" khi Mochi lại gần (bong bóng).
- Đèn đá bụ hơn (nắp tròn), cờ đuôi cá, mái quán pastel (tím nhạt/hồng/xanh), đêm bớt hồng chói (thẻ hoa nhuốm tím).
- Nút ♪ Âm thanh dời xuống góc phải dưới.
- Số đo cuối (renderer.info): desktop ~684k tam giác, 1186 draw call, 42 texture, RAM JS ~35 MB; mobile ~634k, 890 draw call, 37 texture, ~33 MB. File JS 870 KB. FPS thật chưa đo.
- Còn lại: bảng pastel cố định chưa chuẩn hóa toàn bộ (chỉ mái quán + bóng nền), chưa kiểm FPS máy thật, chưa nghe thử âm thanh, chưa nối vào app.

## V5e: bo tròn
- Mọi hộp trong city.js dùng RB() (RoundedBox, bán kính tới 0.3), trụ/nón ít cạnh tăng lên 16 cạnh, mái (kể cả nhà) dùng curvedRoof, đá xa mịn hơn. Giữ góc cạnh: pha lê quanh gốc cây (cố ý), lá cỏ. Chưa đo lại hiệu năng sau bước này.

## V5f
- Mái dạng vòm mũm mĩm (LatheGeometry, curvedRoof trong city.js). Cây xung quanh đổi nhiều màu (PALS: hồng/xanh bạc hà/tím/vàng/đào/xanh trời); bụi và hoa nền ít hồng hơn.
- Dải sáng bao quanh Cây Ngôn: 2 dải xoắn vàng hồng lấp lánh (auraMat) + vầng sáng mềm (auraShell) trong tree.js, đậm hơn ban đêm. Chưa đo lại hiệu năng.

## V5g
- Mái: giữ dáng chóp cũ nhưng bo góc (hình vuông bo tròn, mép dày) – curvedRoof() sinh geometry tự tạo, không xoay 45° nữa.
- Ánh sáng bao quanh từ trên xuống dưới: 14 dải rèm sáng chảy từ ngọn tán xuống gốc (rev1: 8) + 1 dải xoắn + vầng sáng mềm + quầng sáng dưới đất (tree.js khối 'dải sáng').

## V5h
- Dải sáng: bỏ 2 vòng tròn + rèm dọc + vầng bóng bóng; chỉ còn 1 dải vàng hồng chạy nghiêng từ ngọn xuống gốc, quấn ~1.5 vòng ngoài tán (tree.js khối 'một dải sáng duy nhất'), thêm quầng sáng nhẹ dưới đất.

## V5i
- Mái trả về dáng chóp vuông ban đầu (ConeGeometry 4 cạnh, xoay 45°); các khối hộp khác vẫn bo tròn. curvedRoof() giờ chỉ trả về chóp gốc.

## Đề xuất đã nêu nhưng CHƯA làm (danh sách cũ, xem mục V5c ở trên để biết phần đã xong)
1. (làm một phần) Tán hoa: còn vài chỗ cụm chồng dày/lõi lộ; chưa kiểm ban đêm/hoàng hôn/mobile sau lần sửa cuối.
2. (một phần) Mochi: chưa vẫy nón/hít hoa/ngồi/ngáp, chưa rắc cánh hoa khi đi; dân nhỏ chưa có bong bóng chào "こんにちは".
3. (một phần) Chưa có chim sẻ. Cá koi và đom đóm đã có từ trước.
4. Bo tròn khối (mái quán cong, đèn đá bụ, cờ đuôi cá).
5. Bảng màu pastel cố định, bóng đổ tím nhạt, viền sáng ấm.
6. Chi tiết ấm cúng: đèn lồng hoa anh đào, bánh mochi/dango, tử đằng, chuông gió, khói nhà trà.
7. Âm thanh (chuông gió, nước, chim) và Cây Ngôn "thở".
8. Bong bóng chữ vàng nổi từ gốc thay dải chữ.
- Chưa làm: nút "Góc nhân vật" bám sau lưng Mochi (đã chụp ảnh tĩnh góc nhân vật bằng pov.py).
- Chưa làm: tài nguyên Blender/GLB, LOD, texture nén (mọi texture hiện vẽ bằng code canvas).

## Cách dựng lại
```
mkdir t3 && cd t3 && npm init -y && npm i three@0.187 esbuild
cp -r <proto3d>/src ./src
npx esbuild src/main.js --bundle --minify --format=iife --outfile=<proto3d>/world3d.js
```
(`tools/build.sh` là lệnh cũ.) Mở `proto3d/index.html` qua server tĩnh. Hook test: `window.__p3` = {camera, controls, scene, tree(), exits, freeze, at(t), setTod, setRev, cam(x,y,z,tx,ty,tz), fps, info(), render}.
Chụp thử: `tools/*.py` dùng Playwright (Chrome flags --use-angle=swiftshader); đường dẫn trong script là của môi trường cũ, cần sửa.

## Cấu trúc src/
common.js (vật liệu, patch shader tri-planar/wind/rim, Batch, mergeStatic) · fx.js (texture canvas, ribbon, particles, sprayTex) · tree.js (buildTree) · city.js (buildCity: quy hoạch, nước, đèn, khu, lối ra, linh thú, bướm) · chars.js (Mochi, NPC) · main.js (renderer, camera, TOD, vòng lặp).
Camera mặc định desktop (23,56,74)→target (0,5,8) fov 32; portrait fov 56, (20,48,66).

## Việc người dùng còn nợ
- Mẫu thiết lập dự án HR: "mảng việc", "đường dẫn thư mục" chưa điền.
- Chọn: tiếp tục vẽ trong code hay dùng `.glb` cho Cây Ngôn.

## V6 (18/12)
- Nút "Góc nhân vật" (phím C): camera đi theo Mochi.
- Tích hợp app: route `#world3d` (js/world3d-view.js) mở proto3d/index.html; menu thế giới có link "Thế giới 3D". Trang 3D có nút "Về thế giới 2D". JP.VERSION 2.0.0-world.8.0-3d, cache w0.8.0. proto3d KHÔNG precache.
- Giảm nặng: tán cây icosahedron detail 1, bush detail 0, RoundedBox 2 đoạn → ~567k tam giác (trước 813k).
- Chưa làm: .glb (cần file từ Nhung), đo FPS máy thật, chưa đẩy GitHub, chưa lưu OneDrive.
