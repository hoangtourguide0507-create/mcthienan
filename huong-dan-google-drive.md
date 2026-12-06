# HƯỚNG DẪN KẾT NỐI GOOGLE DRIVE TỰ ĐỘNG CẬP NHẬT ẢNH & VIDEO

Với tính năng này, bạn **chỉ cần upload ảnh hoặc video lên Google Drive**, website sẽ tự động cập nhật mà không cần mở code hay thao tác nén ảnh phức tạp.

---

## BƯỚC 1: TẠO THƯ MỤC TRÊN GOOGLE DRIVE

1. Truy cập [Google Drive](https://drive.google.com/) và tạo một thư mục lớn, ví dụ: **`Website MC Thiên Ân`**.
2. **Chia sẻ quyền truy cập**:
   - Chuột phải vào thư mục `Website MC Thiên Ân` → **Chia sẻ (Share)**.
   - Tại mục **Quyền truy cập chung (General access)**, chọn: **"Bất kỳ ai có đường liên kết" (Anyone with the link)** với vai trò **Người xem (Viewer)**.
   - Nhấn **Xong**.
3. Bên trong thư mục này, tạo các thư mục con tương ứng với các mục trên website. **QUAN TRỌNG:** Tên thư mục phải chứa mã code trong ngoặc vuông `[...]` như sau:

| Tên thư mục con trên Drive | Mục hiển thị trên Website | Ghi chú & Quy tắc sắp xếp |
|---|---|---|
| `00. [hero] Ảnh nền đầu trang` | Ảnh nền toàn màn hình Hero | Upload 1 ảnh khổ ngang (landscape). |
| `01. [about] Chân dung giới thiệu` | Ảnh chân dung mục About | Upload 1 ảnh khổ dọc (portrait). |
| `02. [arc] Vòng xoay trình diễn` | Vòng xoay arc wheel chuyển động | Upload từ 6 đến 12 ảnh. |
| `03. [cat1] Thời trang & Phong cách` | Danh mục 1: Fashion & Lifestyle | 4 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox "Xem thêm". |
| `04. [cat2] Thương mại & Ra mắt` | Danh mục 2: Commercial & Brand Launch | 4 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `05. [cat3] Hội nghị Doanh nghiệp` | Danh mục 3: Corporate Conferences | 3 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `06. [cat4] Giải trí & Quốc tế` | Danh mục 4: International & Celebrity | 3 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `07. [cat5] Bất động sản & Kiến trúc` | Danh mục 5: Real Estate | 3 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `08. [cat6] Tiệc độc bản & Riêng tư` | Danh mục 6: Private Celebrations | 4 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `09. [cat7] Gala & Trao giải` | Danh mục 7: Gala & Awards | 5 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `10. [cat8] Quốc gia & Văn hoá` | Danh mục 8: National & Cultural | 4 ảnh đầu hiển thị collage, các ảnh còn lại vào lightbox. |
| `11. [showreel] Clip dẫn nổi bật` | Video Showreel chính 4K | Upload 1 video (hoặc video clip nổi bật nhất). |
| `12. [videos] Thư viện video` | Thư viện Video Vault | Upload các video biểu diễn. Có thể tạo thêm các thư mục con bên trong để phân nhóm thẻ tag (ví dụ: thư mục `Thời Trang`, `Hội Nghị`). |
| `13. [logos] Logo đối tác` | Dải logo thương hiệu đối tác | Upload các file logo PNG nền trong suốt. |

> 💡 **Mẹo đặt tên file để sắp xếp thứ tự:**
> Đặt tên file bắt đầu bằng số: `01_anh1.jpg`, `02_anh2.jpg`, `03_anh3.jpg`... hệ thống sẽ tự động xếp ảnh theo thứ tự này.
> Đối với video: Bạn có thể đặt tên theo cấu trúc `Tiêu đề tiếng Việt | English Title.mp4` để website tự tách song ngữ!

---

## BƯỚC 2: TẠO GOOGLE APPS SCRIPT ĐỂ KẾT NỐI

1. Mở [Google Apps Script](https://script.google.com/) (đăng nhập bằng cùng tài khoản Google của Drive trên).
2. Nhấn nút **Dự án mới (New Project)** ở góc trái.
3. Đặt tên dự án (ví dụ: `MC Thien An Drive API`).
4. Xoá hết code cũ trong khung soạn thảo, mở file [Code.gs](file:///Users/minhhoang/Desktop/Profile%20MC%20Thien%20An/MC%20Thien%20An/mc-thien-an-v2/google-drive/Code.gs) và copy toàn bộ nội dung dán vào.
5. Thay dòng:
   ```javascript
   const ROOT_FOLDER_ID = "YOUR_FOLDER_ID_HERE";
   ```
   Bằng **ID thư mục gốc** của bạn.
   *(Ví dụ: Link thư mục gốc là `https://drive.google.com/drive/folders/1ABC_XYZ123...` thì ID chính là `1ABC_XYZ123...`)*
6. Nhấn biểu tượng 💾 **Lưu (Save)**.

---

## BƯỚC 3: DEPLOY THÀNH WEB APP

1. Ở góc trên bên phải, nhấn nút **Triển khai (Deploy)** → chọn **Tùy chọn triển khai mới (New deployment)**.
2. Nhấn vào biểu tượng bánh răng ⚙️ bên cạnh "Chọn loại" (Select type) → chọn **Ứng dụng web (Web app)**.
3. Thiết lập như sau:
   - **Mô tả (Description)**: `MC Thien An Drive Connector`
   - **Thực thi dưới dạng (Execute as)**: **Tôi (Me / email của bạn)**
   - **Ai có quyền truy cập (Who has access)**: **Bất kỳ ai (Anyone)**  *(Rất quan trọng, phải chọn Anyone để web đọc được dữ liệu)*
4. Nhấn **Triển khai (Deploy)**.
5. Google sẽ hiện hộp thoại yêu cầu cấp quyền (**Authorize access**):
   - Chọn tài khoản Google của bạn.
   - Nhấn **Nâng cao (Advanced)** → Chọn **Đi tới ... (không an toàn) / Go to ... (unsafe)**.
   - Nhấn **Cho phép (Allow)**.
6. Sau khi hoàn tất, Google sẽ cấp cho bạn một **URL ứng dụng web (Web app URL)** có đuôi kết thúc bằng `/exec`.
   *(Ví dụ: `https://script.google.com/macros/s/AKfycbx.../exec`)*. Hãy **Sao chép (Copy)** URL này.

---

## BƯỚC 4: DÁN VÀO WEBSITE HOẶC EDITOR

Có 2 cách nhanh chóng để kết nối:

### Cách 1: Qua giao diện `editor.html`
1. Mở file [editor.html](file:///Users/minhhoang/Desktop/Profile%20MC%20Thien%20An/MC%20Thien%20An/mc-thien-an-v2/editor.html) trên trình duyệt.
2. Ngay mục đầu tiên: **"Kết nối Google Drive"**, dán URL Web App vào ô **"Link Web App (Google Apps Script)"**.
3. Nhấn nút **"Kiểm tra kết nối"** — hệ thống sẽ báo chi tiết từng thư mục tìm thấy bao nhiêu ảnh/video.
4. Nhấn **"Xuất file content.json"** ở thanh dưới cùng → đè vào file `content.json` trong thư mục website → Xong!

### Cách 2: Dùng lệnh tự động (Terminal)
Nếu bạn đang ở trong terminal của dự án:
```bash
python3 .agents/skills/content-json-tools/scripts/cj.py set drive_script_url "https://script.google.com/macros/s/AKfycb.../exec"
```

---

## CƠ CHẾ HOẠT ĐỘNG THÔNG MINH

- **Tự động & Thời gian thực**: Bất kỳ khi nào bạn thêm, xóa hoặc đổi tên ảnh/video trên Drive, website sẽ tự nhận diện sau khoảng vài phút (nhờ bộ đệm 5 phút của Google Cache).
- **Không bao giờ lo hỏng giao diện (Fallback an toàn)**: Nếu thư mục con nào trên Drive chưa có ảnh, hoặc lúc mất mạng/Drive lỗi, website sẽ tự động dùng ảnh mặc định có sẵn trong `content.json`.
- **Tốc độ cực nhanh**: Ảnh tải trực tiếp qua CDN toàn cầu của Google (`lh3.googleusercontent.com`), video được tải với màn che click-to-play tối ưu tốc độ cho cả điện thoại di động.
