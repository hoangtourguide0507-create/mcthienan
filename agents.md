# AGENTS.md — Quy tắc chung cho mọi agent làm việc trên website MC Thiên Ân (v2)

Đọc `ARCHITECTURE.md` trước khi sửa bất kỳ thứ gì. File này chỉ tóm tắt các quy tắc BẮT BUỘC.

## Bối cảnh
- Website 1 trang tĩnh: `index.html` (markup + CSS + JS inline), `editor.html` (trình sửa không cần code), `content.json` (~25 MB, chứa text song ngữ + ảnh base64 + ID video Google Drive).
- Stack qua CDN: Tailwind CSS, Alpine.js (+collapse), AOS. KHÔNG có Node, không build step. Máy có `python3` (3.9, không có Pillow) và `sips` (macOS) để xử lý ảnh.
- Chủ site giao tiếp bằng tiếng Việt → trả lời người dùng bằng tiếng Việt.

## Quy tắc bắt buộc
1. **Sửa nội dung → sửa `content.json`, không sửa cứng trong `index.html`.** Chỉ cập nhật thêm phần "baked-in default" trong `index.html` khi cần để bản xem `file://` cũng đúng.
2. **KHÔNG BAO GIỜ mở/đọc toàn bộ `content.json` vào context** (25 MB base64). Luôn dùng script trong `.agents/skills/content-json-tools/scripts/` (hoặc python nhỏ) để đọc/ghi từng key. Không `cat`, không `read_file` file này.
3. **Sao lưu trước khi ghi**: mọi thao tác ghi `content.json` / `index.html` / `editor.html` phải tạo bản backup trong `.backups/` (các script đã tự làm việc này cho content.json).
4. **Song ngữ**: mọi text hiển thị dùng cặp `{ "vi": "...", "en": "..." }` trong JSON và markup `<span class="i18n"><span class="vi">…</span><span class="en">…</span></span>` trong HTML. Luôn cập nhật CẢ HAI ngôn ngữ.
5. **Không đổi tên data-key nội bộ** (`cat{n}_*`, `open[{n}]`…) — chỉ đổi số thứ tự hiển thị. Đổi key sẽ làm hỏng các content.json đã có.
6. **Số ảnh mỗi danh mục cố định** (4-4-3-3-3-4-5-4) — nếu đổi phải đồng bộ `categoryDefs` trong `editor.html`.
7. **Thêm mục/field mới** phải làm đủ 4 nơi: `content.json` → markup `index.html` có `data-key` → `hydrate()` → `editor.html` (`defaultState`, form, `imgKeys` nếu là ảnh).
8. **Giữ `hydrate()` là hàm đặt tên ở top-level** (nút `#localPreviewBtn` gọi trực tiếp). Component tự khởi tạo dùng `window.__siteContent` / sự kiện `site-content-ready`.
9. **Không thêm form liên hệ / Zalo / nút đặt lịch** trừ khi người dùng yêu cầu rõ ràng.
10. **Bảng màu blush/rose** (`luxury.blush #EFB8C4`, `blushDeep #DB8199`, `blushSoft #FBEAEE`, `textDark #241C1E`…). Màu vàng `#C5A880` xuất hiện ngoài config = bug còn sót.
11. Logo marquee: mỗi hàng lưu 1 lần, JS tự nhân đôi — không nhân đôi trong HTML/JSON.

## Phân vai agent (xem `.agents/agents/`)
| Agent | Khi nào dùng |
|---|---|
| `site-lead` | Điều phối: nhận yêu cầu, chia việc cho agent chuyên trách, tổng hợp kết quả |
| `content-editor` | Sửa chữ song ngữ, link video Drive, bật/tắt hiển thị, font size trong `content.json` |
| `media-manager` | Thay/thêm/nén ảnh (hero, about, danh mục, arc wheel, logo), báo cáo dung lượng |
| `ui-designer` | Giao diện, CSS/Tailwind, bố cục, hiệu ứng, responsive trong `index.html` |
| `feature-developer` | Thêm mục/tính năng mới, đồng bộ `index.html` ↔ `hydrate()` ↔ `editor.html` ↔ `content.json` |
| `qa-reviewer` | Kiểm tra sau mỗi thay đổi: JSON hợp lệ, song ngữ đủ, key khớp, xem thử trên trình duyệt |

## Xác minh sau khi sửa
- Chạy `python3 .agents/skills/content-json-tools/scripts/cj.py validate`.
- Xem thử: `python3 -m http.server 8080` trong thư mục dự án → mở `http://localhost:8080` (kiểm tra cả VI và EN, desktop + mobile).
