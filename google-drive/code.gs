/**
 * GOOGLE APPS SCRIPT CHO WEBSITE MC THIÊN ÂN (V2 - HAUTE COUTURE EDITION)
 * 
 * Tính năng nâng cao:
 * 1. Hỗ trợ thư mục con [highlight] để GHIM ẢNH CỐ ĐỊNH ở các vị trí chính.
 * 2. Tự động sắp xếp các ảnh còn lại theo THỜI GIAN MỚI NHẤT (Newest First) để ưu tiên show mới.
 * 3. Tự động tổng hợp dải sự kiện mới nhất (recentStream) cho thanh "Latest Highlights Bar".
 * 4. Cache thông minh (5 phút) giúp website tải siêu tốc và không nghẽn Quota.
 */

// ĐIỀN ID THƯ MỤC GỐC GOOGLE DRIVE CỦA BẠN VÀO ĐÂY:
const ROOT_FOLDER_ID = "YOUR_FOLDER_ID_HERE";

function doGet(e) {
  try {
    const refresh = e && e.parameter && e.parameter.refresh === '1';
    const cache = CacheService.getScriptCache();
    const cacheKey = "mc_drive_manifest_v2_cache";
    
    if (!refresh) {
      const cached = cache.get(cacheKey);
      if (cached) {
        return ContentService.createTextOutput(cached)
          .setMimeType(ContentService.MimeType.JSON);
      }
    }

    if (!ROOT_FOLDER_ID || ROOT_FOLDER_ID === "YOUR_FOLDER_ID_HERE") {
      return jsonResponse({ error: "Chưa cấu hình ROOT_FOLDER_ID trong Google Apps Script!" });
    }

    const rootFolder = DriveApp.getFolderById(ROOT_FOLDER_ID);
    const sections = {};
    const subFolders = rootFolder.getFolders();
    const allRecentItems = [];
    const now = Date.now();
    const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

    // Duyệt qua tất cả các thư mục con trong thư mục gốc
    while (subFolders.hasNext()) {
      const folder = subFolders.next();
      const folderName = folder.getName();
      
      // Tìm mã định danh trong ngoặc vuông, ví dụ: [hero], [cat1], [videos]...
      const match = folderName.match(/\[([a-zA-Z0-9_-]+)\]/);
      if (match) {
        const code = match[1].toLowerCase();
        const secData = parseSectionFolder(folder, code);
        sections[code] = secData;

        // Gom các ảnh/video của các danh mục sự kiện vào dòng sự kiện mới
        if (code.indexOf('cat') === 0 || code === 'videos') {
          (secData.files || []).forEach(f => {
            allRecentItems.push({
              id: f.id,
              name: f.name,
              kind: f.kind,
              section: code,
              updated: f.updated,
              isRecent: (now - f.updated) < FOURTEEN_DAYS_MS
            });
          });
        }
      }
    }

    // Sắp xếp các sự kiện mới nhất trên toàn bộ website giảm dần theo thời gian
    allRecentItems.sort((a, b) => b.updated - a.updated);

    const result = {
      rootUrl: rootFolder.getUrl(),
      updatedAt: new Date().toISOString(),
      recentStream: allRecentItems.slice(0, 12), // 12 tác phẩm mới nhất
      sections: sections
    };

    const jsonString = JSON.stringify(result);
    // Cache lại 300 giây (5 phút)
    try {
      cache.put(cacheKey, jsonString, 300);
    } catch (err) {
      // Bỏ qua nếu dữ liệu quá giới hạn của script cache
    }

    return ContentService.createTextOutput(jsonString)
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return jsonResponse({ error: error.toString() });
  }
}

function parseSectionFolder(folder, sectionCode) {
  const regularFiles = [];
  const highlightFiles = [];
  const groups = [];
  const now = Date.now();
  const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

  // 1. Quét các file nằm ngay tại thư mục cha
  const fileIter = folder.getFiles();
  while (fileIter.hasNext()) {
    const file = fileIter.next();
    const mime = file.getMimeType();
    let kind = null;
    if (mime.indexOf('image/') === 0) kind = 'image';
    else if (mime.indexOf('video/') === 0) kind = 'video';
    
    if (kind) {
      const updated = file.getLastUpdated().getTime();
      const item = {
        id: file.getId(),
        name: file.getName(),
        kind: kind,
        desc: file.getDescription() || '',
        updated: updated,
        isRecent: (now - updated) < FOURTEEN_DAYS_MS
      };

      // Nếu tên file bắt đầu bằng pin_ hoặc highlight_ thì tự coi là highlight
      if (/^(pin|highlight)_/i.test(file.getName())) {
        highlightFiles.push(item);
      } else {
        regularFiles.push(item);
      }
    }
  }

  // 2. Quét các thư mục con (tìm thư mục [highlight] hoặc phân nhóm)
  const subIter = folder.getFolders();
  while (subIter.hasNext()) {
    const sub = subIter.next();
    const subName = sub.getName();
    const isHighlightFolder = /\[(highlight|ghim|star)\]/i.test(subName) || /^highlight/i.test(subName);

    const subFiles = [];
    const sfIter = sub.getFiles();
    while (sfIter.hasNext()) {
      const sf = sfIter.next();
      const mime = sf.getMimeType();
      let kind = null;
      if (mime.indexOf('image/') === 0) kind = 'image';
      else if (mime.indexOf('video/') === 0) kind = 'video';

      if (kind) {
        const updated = sf.getLastUpdated().getTime();
        const item = {
          id: sf.getId(),
          name: sf.getName(),
          kind: kind,
          desc: sf.getDescription() || '',
          updated: updated,
          isRecent: (now - updated) < FOURTEEN_DAYS_MS
        };

        if (isHighlightFolder) {
          highlightFiles.push(item);
        } else {
          subFiles.push(item);
        }
      }
    }

    if (!isHighlightFolder) {
      subFiles.sort((a, b) => b.updated - a.updated);
      groups.push({
        name: subName,
        files: subFiles
      });
    }
  }

  // Xếp ảnh Highlight theo tên A-Z (để người dùng có thể đặt 01_..., 02_... nếu muốn)
  highlightFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

  // Xếp các ảnh còn lại theo THỜI GIAN MỚI NHẤT GIẢM DẦN (Newest first)
  // Ưu tiên hiển thị các show vừa diễn ra gần đây
  regularFiles.sort((a, b) => b.updated - a.updated);

  return {
    url: folder.getUrl(),
    highlights: highlightFiles,
    files: regularFiles,
    groups: groups
  };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
