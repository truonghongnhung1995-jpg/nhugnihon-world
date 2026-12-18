# Hướng dẫn thả ảnh minh họa vào Nhugnihon World

Cách dùng: lưu ảnh WebP/PNG nền trong suốt vào thư mục này, rồi thêm dòng vào manifest.json. Không có ảnh thì game dùng hình vector cũ.

Ví dụ manifest.json:
{"tree0":{"src":"tree0.webp","w":420,"ax":0.5,"ay":1}, "tree1":{...}, "tree2":{...}}
- src: tên file; w: chiều rộng hiển thị (px trong game, thử 380–460); ax, ay: điểm neo (0.5, 1 = giữa đáy gốc cây).

## Yêu cầu chung khi tạo ảnh
- Góc nhìn isometric 2.5D từ trên cao, ánh sáng từ trên-trái, bóng mềm dưới-phải.
- Nền TRONG SUỐT (hoặc nền một màu để mình cắt). Mỗi món một ảnh riêng, không kèm chữ, khung hay giao diện.
- Cùng bảng màu và nét vẽ cho mọi món (kiểu tranh minh họa anime ấm áp như ảnh Cây Ngôn đã gửi). Kích thước 1024 px chiều rộng.

## Danh sách (làm theo thứ tự)
1. tree0, tree1, tree2: Cây Ngôn ba trạng thái (Ngủ Đông, Thức Giác, Hồi Sinh), cùng vị trí, cùng khung hình, gồm vòng đá quanh gốc. Bản Hồi Sinh có đèn lồng, băng chữ phát sáng.
2. Nhân vật, mỗi người một ảnh đứng thẳng: mochi (heo chibi, nón lá, áo bưu tá đỏ, túi thư), mio, hanae, kenta. Thêm 4 hướng đi nếu được.
3. Nhà: nha-mochi, konbini, nha-hanae, tiem-cafe… mỗi nhà một kiểu, mái ngói, cửa gỗ/kính, mái hiên.
4. Đồ phố: den-da, cau-go, ghe, chau-hoa, den-long, thung-go.

## Prompt mẫu cho Cây Ngôn
"Isometric game asset, a giant magical cherry blossom tree on a round stone plaza, [state], warm painterly anime style, soft light from upper left, glowing paper lanterns, transparent background, no text, no UI."
Thay [state] bằng: bare winter branches, few lanterns / half blooming, soft pink / fully blooming, dense pink blossoms, glowing rune ribbon, crystals.
