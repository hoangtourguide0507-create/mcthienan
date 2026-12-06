# Website MC Thiên Ân — High-Fashion Luxury Edition

Website 1 trang, dùng **Tailwind CSS (qua CDN)** + **Alpine.js** (menu di động, accordion 8 danh mục) + **AOS** (hiệu ứng cuộn). Thuần HTML/CSS/JS — không cần Node.js hay build tool, deploy trực tiếp lên Netlify/GitHub Pages.

## ✅ Trạng thái hiện tại

- **Đã có sẵn:** 40 logo đối tác (nền trong suốt, đã tách thủ công/chính xác), toàn bộ chữ Hero/About/8 danh mục/Video Vault, hiệu ứng nữ tính (cánh hoa bay, spotlight, hover hồng phấn)
- **Còn thiếu, cần bạn điền qua `editor.html`:**
  - Ảnh nền Hero (ảnh Thiên Ân)
  - Ảnh chân dung mục About
  - Ảnh cho từng ô trong 8 danh mục sự kiện (Vogue, Commercial, Corporate, Celebrity, Real Estate, Movie, Gala, Art)
  - Link Google Drive cho: Showreel nổi bật + 3 video trong Video Vault

## ✨ Sửa nội dung — quy trình y hệt site Thiên Ân gốc

**Không cần biết code, không cần cài gì thêm:**

1. Mở file **`editor.html`** bằng trình duyệt (double-click là được) — nội dung hiện tại sẽ tự hiện sẵn trong form (kể cả 40 logo)
2. Điền nội dung, chọn ảnh (tự động nén ngay trong trình duyệt), dán link Google Drive cho video — editor tự tách ID
3. Bấm **"⬇ Xuất file content.json"** — trình duyệt tải về 1 file
4. Copy file đó, **đè lên** `content.json` cũ trong thư mục
5. Deploy lại (kéo cả thư mục vào Netlify Drop, hoặc upload lên GitHub) — xong

**Sửa tiếp lần sau:** mở lại `editor.html` → **"Tải file content.json đã có"** → toàn bộ nội dung cũ hiện lại trong form → sửa tiếp → xuất file mới → deploy lại.

> Muốn xem thử trước khi deploy: mở `index.html` trực tiếp vẫn xem được chữ/bố cục/logo (logo đã nhúng sẵn trực tiếp trong file, không phụ thuộc content.json) — chỉ riêng ảnh Hero/About/danh mục/video bạn tự thêm sau sẽ cần deploy lên Netlify mới hiện đầy đủ (do giới hạn bảo mật trình duyệt khi mở file trực tiếp).

## Phạm vi editor.html bao phủ

| Mục | Nội dung chỉnh được |
|---|---|
| Hero | Ảnh nền toàn màn hình, tiêu đề, mô tả |
| About | Ảnh chân dung, tiêu đề, nội dung |
| 8 Danh mục sự kiện | Ảnh giới thiệu theo đúng bố cục gốc (4-4-3-3-3-4-5-4) + tối đa 8 ảnh mở rộng/mục (nút "Xem thêm ảnh") |
| Showreel | Link Google Drive, link thư mục Drive |
| Video Vault | 3 video: link Drive, tag, tiêu đề, mô tả |
| Đối tác & Thương hiệu | Tiêu đề mục + 40 logo (dải cuộn ngang) — đã điền sẵn, có thể đổi lại từng logo nếu cần |

**Không có trong editor** (ít khi cần đổi, chỉnh trực tiếp trong `index.html` nếu cần): tên/mô tả 8 danh mục sự kiện, 3 số liệu thống kê, nhãn menu.

## Cấu trúc thư mục

```
mc-thien-an-v2/
├── index.html         ← website chính
├── editor.html         ← trình chỉnh sửa nội dung
├── content.json         ← toàn bộ nội dung + đường dẫn ảnh + video (ID Drive)
├── assets/
│   └── video/            ← (tuỳ chọn, chưa dùng ở bản này)
└── README.md
```

## Deploy

1. **Netlify Drop** (nhanh nhất): [app.netlify.com/drop](https://app.netlify.com/drop) → kéo thả cả thư mục `mc-thien-an-v2`
2. **GitHub Pages**: tạo repo → upload toàn bộ file/thư mục → Settings → Pages → chọn nhánh `main`, thư mục `/ (root)` → Save

## Những điểm khác so với site Thiên Ân gốc (v1)

- Đây là bản thiết kế "High-Fashion Editorial" khác hoàn toàn về giao diện, dựa trên file HTML bạn tự thiết kế
- **Không có mục Liên hệ/Zalo/Đặt lịch** — theo yêu cầu, trang này là lookbook/portfolio thuần túy, khép lại bằng mục Đối tác thay vì nút hành động
- Ảnh Danh mục sự kiện có thêm nút **"Xem thêm ảnh"** (thư viện lightbox không giới hạn thực tế) do mỗi mục cần trưng nhiều ảnh hơn khả năng của bố cục collage cố định

## Lưu ý về dung lượng ảnh

Ảnh hiện được lưu thành file thật trong `assets/photos` và `assets/logos`; `content.json` chỉ giữ đường dẫn. Lưu ý: ảnh tải lên qua `editor.html` sẽ được nhúng base64 vào `content.json` và làm file này nặng lên — nên ưu tiên đặt ảnh vào `assets/` rồi ghi đường dẫn.
