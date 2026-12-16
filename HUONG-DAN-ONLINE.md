# Đưa app lên mạng và bật đồng bộ tiến độ (miễn phí)

Sau khi làm xong, bạn sẽ có:
- Một **đường link** dạng `https://ten-ban.github.io/nhugnihon/`, mở được trên mọi máy tính và điện thoại.
- Nút **Đăng nhập bằng Google** trong app. Đăng nhập rồi thì tiến độ học tự lưu online, sang máy khác đăng nhập là học tiếp.
- App vẫn học được khi mất mạng. Có mạng lại thì tiến độ tự gửi lên.

Bạn cần làm hai phần: **A. GitHub** để đưa app lên mạng, và **B. Firebase** để lưu tiến độ. Mỗi phần mất khoảng 10 phút. Cả hai đều miễn phí và không cần thẻ ngân hàng.

---

## A. Đưa app lên mạng bằng GitHub Pages

1. Vào https://github.com/signup và tạo tài khoản. **Tên tài khoản sẽ nằm trong đường link** (ví dụ `ten-ban.github.io`), nên hãy chọn tên bạn thấy ổn.
2. Sau khi đăng nhập, bấm nút **+** ở góc trên bên phải, chọn **New repository**.
   - Repository name: `nhugnihon`
   - Chọn **Public** (GitHub Pages miễn phí cần chế độ Public). Mã của app sẽ công khai, nhưng **tiến độ học không công khai**, vì nó nằm trong Firebase và chỉ tài khoản của bạn đọc được.
   - Bấm **Create repository**.
3. Ở trang repository vừa tạo, bấm liên kết **uploading an existing file**.
4. Mở thư mục `nihongo-app` trên máy, chọn **tất cả bên trong** (các thư mục `css`, `data`, `icons`, `js`, `tools` và các tệp `index.html`, `sw.js`, `manifest.webmanifest`...). Kéo thả vào trang GitHub.
   - Chỉ kéo phần bên trong, không kéo cả thư mục `nihongo-app`. Tệp `index.html` phải nằm ngay ở ngoài cùng.
   - Đợi tải xong, rồi bấm **Commit changes** ở cuối trang.
5. Vào **Settings** (thanh trên cùng của repository) → **Pages** (menu bên trái).
   - Source: **Deploy from a branch**
   - Branch: **main**, thư mục **/ (root)**, rồi bấm **Save**.
6. Đợi 1–2 phút rồi tải lại trang Pages. Dòng **"Your site is live at https://ten-ban.github.io/nhugnihon/"** sẽ hiện ra. Đó là đường link của app.

Đến bước này app đã mở được ở mọi nơi, nhưng chưa có đồng bộ. Tiếp tục phần B.

---

## B. Bật lưu tiến độ online bằng Firebase

1. Vào https://console.firebase.google.com và đăng nhập bằng tài khoản Google.
2. Bấm **Create a project** (hoặc **Add project**).
   - Đặt tên, ví dụ `nhugnihon`.
   - Ở bước Google Analytics, **tắt** đi (không cần).
   - Bấm **Create project** và đợi xong.
3. **Bật đăng nhập Google:**
   - Menu trái → **Build** → **Authentication** → **Get started**.
   - Tab **Sign-in method** → chọn **Google** → bật **Enable** → chọn email hỗ trợ (email của bạn) → **Save**.
   - Tab **Settings** → **Authorized domains** → **Add domain** → nhập `ten-ban.github.io` (thay `ten-ban` bằng tên GitHub của bạn, không có `https://` và không có `/nhugnihon`) → **Add**.
4. **Tạo nơi lưu dữ liệu:**
   - Menu trái → **Build** → **Firestore Database** → **Create database**.
   - Location: chọn **asia-southeast1 (Singapore)**, vì nó gần Việt Nam nhất.
   - Chọn **Start in production mode** → **Create**.
   - Sang tab **Rules**, xóa hết nội dung cũ, dán đoạn dưới đây, rồi bấm **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

   Đoạn này nghĩa là mỗi người chỉ đọc và ghi được dữ liệu của chính mình. Người khác có đường link app cũng không xem được tiến độ của bạn.

5. **Lấy cấu hình cho app:**
   - Bấm biểu tượng bánh răng ⚙ cạnh **Project Overview** → **Project settings**.
   - Kéo xuống phần **Your apps** → bấm biểu tượng **`</>`** (Web).
   - App nickname: `nhugnihon`. **Không** tích ô Firebase Hosting. Bấm **Register app**.
   - Firebase hiện một đoạn mã có `const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", ... }`.
   - **Gửi cho Claude cả đoạn `firebaseConfig` đó** (hoặc tự dán vào tệp `js/sync-config.js` theo ví dụ trong tệp). Các giá trị này không phải mật khẩu, Firebase thiết kế để chúng nằm công khai trong trang web.
6. Sau khi `js/sync-config.js` đã có cấu hình, tải tệp đó lên GitHub một lần nữa:
   - Vào repository → thư mục `js` → **Add file → Upload files** → kéo tệp `sync-config.js` vào → **Commit changes**.

---

## Dùng app

- Mở đường link → **Hồ sơ → Đồng bộ & dữ liệu → Đăng nhập bằng Google**.
- **Lần đầu đăng nhập**, nếu máy đó đã có tiến độ học thì tiến độ được gửi lên. Ở máy khác, đăng nhập cùng tài khoản là tiến độ tự tải về và gộp với dữ liệu trên máy đó.
- Tiến độ **tự gửi lên** khoảng 30 giây sau khi bạn học, và khi bạn đóng hoặc chuyển khỏi app.
- **Cài app lên máy hoặc điện thoại để mở nhanh:**
  - Trên máy tính (Chrome/Edge): bấm biểu tượng cài đặt ở cuối thanh địa chỉ.
  - Trên Android (Chrome): menu ⋮ → **Thêm vào màn hình chính**.
  - Trên iPhone (Safari): nút Chia sẻ → **Thêm vào MH chính**.

## Giới hạn cần biết

- Gói miễn phí của Firebase cho phép 50.000 lượt đọc và 20.000 lượt ghi mỗi ngày, cùng 1 GB dữ liệu. Một người học dùng chưa tới 1% hạn mức này.
- Nếu học **cùng lúc trên hai máy**, app sẽ gộp dữ liệu của cả hai: giữ mọi câu trả lời và lấy kết quả tốt nhất. Ghi chú gia sư đã xóa ở một máy có thể xuất hiện lại sau khi gộp.
- Mỗi khi Claude cập nhật app (ví dụ thêm nội dung N5), bạn cần tải các tệp đã thay đổi lên GitHub như ở bước A4. App trên các máy sẽ hiện thanh **"Đã có phiên bản mới"** để cập nhật.
