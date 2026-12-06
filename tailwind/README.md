# Build CSS Tailwind

Website không còn dùng Tailwind CDN. Toàn bộ class Tailwind được biên dịch sẵn vào
`assets/css/tailwind.css` (nhanh hơn, không phụ thuộc CDN).

**Khi nào cần build lại:** chỉ khi thêm/đổi class Tailwind trong `index.html`
(sửa chữ/ảnh qua `content.json` hay `editor.html` thì KHÔNG cần).

```bash
npx tailwindcss@3 -c tailwind/tailwind.config.js -i tailwind/input.css -o assets/css/tailwind.css --minify
```
Chạy lệnh trên ở thư mục gốc của dự án (cần Node.js).
