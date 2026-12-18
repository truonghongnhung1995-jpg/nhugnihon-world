# Chuẩn mỹ thuật 3D · Cây Ngôn (Premium Stylized 3D Fantasy)

Cây Ngôn là mẫu chuẩn để làm tiếp cả Sakura-machi. Mọi thứ mới (nhà, nội thất, nhân vật) phải theo các quy ước dưới đây.

## 1. Hình dáng
- **Thân:** đường cong S, xoắn nhẹ, rãnh vỏ 3 thùy xoay theo chiều cao, chân loe ra 7 thùy khớp với 7 rễ nổi.
- **Cành:** sinh đệ quy 3 cấp (cành lớn → cành con → cành nhỏ), có trọng lực và độ vươn khác nhau theo trạng thái. Thêm hai nhánh gỗ lớn vắt ngang thấp.
- **Tán:** chia tầng ngang rõ ràng (Ngủ đông 1 tầng, Thức giác 3 tầng, Hồi sinh 4 tầng). Mỗi cụm dẹt, có khoảng hở giữa các tầng để lộ cành. Cụm gần góc nhìn mặc định được dời để không che thân.

## 2. Ba trạng thái (khác hình dáng, không chỉ khác màu)
| | Ngủ đông | Thức giác | Hồi sinh |
|---|---|---|---|
| Cành | rủ xuống, ít, phủ tuyết | vươn vừa | vươn lên, dày |
| Tán | 1 tầng nhỏ, nụ xám tím, thưa | 3 tầng, xanh pha hồng | 4 tầng, hồng đầy, hoa lớn |
| Ánh sáng | xanh lạnh, dấu ấn mờ | vàng ấm | hồng vàng rực |
| Năng lượng | tuyết, đốm sáng xanh | 2 vân sáng quanh thân, 1 vòng quỹ đạo, chữ bay lên | 3 vân + dải xoắn ngoài + 3 vòng quỹ đạo, 56 chữ, đom đóm |
| Phụ trợ | dây thừng shimenawa | + 5 đèn lồng, 3 pha lê, cờ | + 11 đèn lồng, 8 pha lê, tơ hoa tử đằng, vòng phép thứ hai |
| Môi trường | hồ ngả băng, cây ngoài rìa xám tím | hơi xanh | đầy màu |

## 3. Chất liệu và ánh sáng
- **Tán hoa:** vỏ cụm được phủ bằng một texture hoa anh đào vẽ tay (512 px, lặp liền mạch) bằng triplanar mapping, cắt alpha ở rìa nên mép tán lởm chởm hình hoa. Bên trong có lõi hồng đậm để có chiều sâu và bóng. Rắc thêm hoa 3D khối thật ở mép để phá đường viền.
- **Vỏ cây:** vertex color (khe tối, sống sáng, rêu ở gốc, tuyết ở Ngủ đông) nhân với texture vết nứt triplanar.
- **Toon mềm 6 bậc**, rim light theo giờ trong ngày, bóng đổ mềm; không viền mực ở cây (chỉ nhân vật có viền).
- **Phát sáng:** dùng sprite cộng (additive) và emissive, không dùng bloom hậu kỳ để chạy được trên điện thoại.

## 4. Bảng màu
| Vai trò | Hex |
|---|---|
| Hoa hồng đậm / giữa / sáng | `#FFA3C2` `#FFCFDE` `#FFFFFF` (nhân với texture hoa) |
| Lõi tán | `#EC8FB3` |
| Vỏ cây tối / giữa / sáng | `#5A2F27` `#A4683C` `#DBA06A` |
| Vàng năng lượng | `#FFD98A` |
| Tím chữ phép / tử đằng | `#C9A8FF` / `#A98AF5` |
| Đèn lồng | `#E8483A` + phát sáng `#FF8A40` |
| Nước ngày / hoàng hôn / đêm (sâu) | `#4FB8E6` / `#B9709A` / `#1B3A78` |

## 5. Ba thời điểm trong ngày
Mỗi thời điểm có bộ riêng: nền trời, sương, ánh mặt trời, ánh bán cầu, rim light, màu nước, độ sáng đèn lồng, đèn đá, cửa sổ nhà, độ phát sáng của tán và dấu ấn. Ban đêm có sao và trăng.

## 6. Chuyển động
Cành, tán và hoa đung đưa theo gió (shader, không tốn CPU); đèn lồng và tơ hoa lắc; cờ phấp phới; mặt nước gợn sóng và lấp lánh; cá koi bơi; cánh hoa xoay khi rơi; chữ bay xoắn quanh thân; dải năng lượng chạy; dấu ấn và vòng phép thở nhẹ.

## 7. Ngân sách tài nguyên
| | Desktop | Điện thoại (`?q=low` hoặc tự nhận) |
|---|---|---|
| Hoa 3D khối | ~2400 (tối đa) | ~60 % |
| Bóng đổ | 2048 | 1024 |
| Pixel ratio | ≤ 2 | ≤ 1.75 |
| Texture nền | 1024 | 512 |
| Hạt (chữ, đom đóm, cánh hoa) | đủ | ~60 % |
| File chạy | 1 file ~820 KB (đã nén, chạy offline) | |

Mẹo giữ nhẹ khi mở rộng: mọi thứ lặp lại dùng InstancedMesh; mesh tĩnh cùng vật liệu được gộp lúc khởi tạo (`mergeStatic`); không dùng ánh sáng điểm mới ngoài 3 đèn có sẵn; không dùng bloom.

## 8. Mã nguồn
`proto3d/src/`: `common.js` (vật liệu, shader vá, hoa, gộp mesh), `fx.js` (texture, năng lượng, hạt), `tree.js` (Cây Ngôn), `plaza.js` (quảng trường, hồ, cầu, nhà), `chars.js` (nhân vật), `main.js` (cảnh, giờ trong ngày, vòng lặp). Dựng: `npx esbuild src/main.js --bundle --minify --format=iife --outfile=world3d.js` (cần `three`).
