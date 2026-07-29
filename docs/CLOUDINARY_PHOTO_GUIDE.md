# Hướng dẫn quản lý ảnh với Cloudinary

## Tổng quan

Website lưu trữ và phân phối ảnh chuyến đi Đà Lạt qua **Cloudinary CDN** — không lưu ảnh trong project Next.js, không để thư mục ảnh lớn làm dev server chậm.

Luồng dữ liệu:
```
Thư mục ảnh gốc (ngoài project)
    → npm run photos:upload
    → Cloudinary CDN
    → public/data/trip-images.json  (manifest nhẹ)
    → Website (đọc manifest, tải ảnh từ CDN)
```

---

## 1. Tạo tài khoản Cloudinary

1. Truy cập [cloudinary.com](https://cloudinary.com) → **Sign Up Free**
2. Chọn **Developer** plan (miễn phí, 25 GB bandwidth/tháng)
3. Đặt tên Cloud Name dễ nhớ (vd: `dalat-2026-memories`)

---

## 2. Lấy Cloud Name, API Key và API Secret

1. Đăng nhập vào [console.cloudinary.com](https://console.cloudinary.com)
2. Vào **Dashboard → Account Details**
3. Bạn sẽ thấy:
   - **Cloud name** (ví dụ: `dalat-2026-memories`)
   - **API Key** (dãy số, khoảng 15 chữ số)
   - **API Secret** (chuỗi dài, nhấn **Reveal** để xem)

> ⚠️ **Giữ API Secret an toàn.** Không chia sẻ, không commit vào Git, không để trong code.

---

## 3. Cấu hình `.env.local`

Tạo file `.env.local` trong thư mục project (nếu chưa có):

```env
# Cloudinary credentials
CLOUDINARY_CLOUD_NAME=tên-cloud-của-bạn
CLOUDINARY_API_KEY=api-key-của-bạn
CLOUDINARY_API_SECRET=api-secret-của-bạn

# Thư mục ảnh gốc — PHẢI đặt ngoài project Next.js
TRIP_PHOTOS_SOURCE=E:\dalat-trip-originals
```

> ✅ File `.env.local` đã có trong `.gitignore` — không bao giờ bị commit lên Git.

---

## 4. Đặt thư mục ảnh gốc ngoài project

Ảnh gốc **phải đặt ngoài thư mục project** để không làm dev server chậm:

```
❌ Không:  E:\trạm ký ức\assets\dalat-trip-originals\
✅ Đúng:   E:\dalat-trip-originals\
           D:\Photos\Dalat 2026\
           C:\Users\tên\Pictures\dalat-trip\
```

Chỉnh `TRIP_PHOTOS_SOURCE` trong `.env.local` trỏ đúng thư mục đó.

Hỗ trợ thư mục con (tự động quét):
```
E:\dalat-trip-originals\
    day-01\     ← ảnh ngày 07/07
    day-02\     ← ảnh ngày 08/07
    departure\  ← ảnh đêm 06/07
```

---

## 5. Chạy upload lần đầu

```bash
npm run photos:upload
```

Script sẽ:
1. Đọc thư mục ảnh gốc
2. Tính hash từng file (phát hiện trùng)
3. Kiểm tra ảnh nào đã tồn tại trên Cloudinary
4. Chỉ upload ảnh mới (không upload lại ảnh không thay đổi)
5. Đọc ngày chụp từ EXIF
6. Tự phân loại ảnh theo chương (departure/brightest-day/early-return)
7. Tạo `public/data/trip-images.json` (manifest)
8. Tạo `CLOUDINARY_UPLOAD_REPORT.md` (báo cáo)

> ⏱ Lần đầu upload ~924 ảnh mất khoảng 5–20 phút tùy tốc độ mạng.

---

## 6. Upload thêm ảnh mới

Thêm ảnh mới vào thư mục `TRIP_PHOTOS_SOURCE`, rồi:

```bash
npm run photos:upload
```

Script sẽ tự phát hiện ảnh mới và chỉ upload ảnh đó. Ảnh cũ không bị upload lại.

---

## 7. Chỉnh caption và alt text

Mở file [`src/data/trip-photo-overrides.ts`](../src/data/trip-photo-overrides.ts):

```typescript
export const tripPhotoOverrides: TripPhotoOverride[] = [
  {
    imageId: "trip-abc123...",  // Lấy ID từ public/data/trip-images.json
    caption: "Caption mới của tôi",
    alt: "Mô tả ảnh cho màn hình đọc",
    location: "Đà Lạt, Lâm Đồng",
  },
];
```

Sau khi lưu file, **không cần chạy lại photos:upload** — overrides được áp dụng ngay khi website tải.

---

## 8. Phân loại ảnh theo chương

Chương được phân loại tự động từ ngày chụp EXIF:
- Tối 06/07 → `departure` (Đêm khởi hành)
- Ngày 07/07 → `brightest-day` (Ngày vui nhất)
- Sáng 08/07 → `early-return` (Chuyến xe trở về)
- Không xác định → `unassigned`

Để ghi đè phân loại tự động:

```typescript
{
  imageId: "trip-xyz...",
  chapter: "brightest-day",  // departure | brightest-day | turning-point | early-return | unassigned
}
```

---

## 9. Chọn ảnh cover / ảnh nổi bật

Trong `trip-photo-overrides.ts`:

```typescript
{
  imageId: "trip-abc...",
  featured: true,  // Ảnh này sẽ xuất hiện đầu tiên trong gallery
}
```

Để đặt ảnh Hero trong `src/data/trip.ts`:
```typescript
const heroImage = {
  src: "https://res.cloudinary.com/your-cloud/image/upload/dalat-trip/your-photo",
  // ...
};
```

---

## 10. Ẩn ảnh mà không xóa trên Cloudinary

```typescript
{
  imageId: "trip-abc...",
  hidden: true,  // Ẩn khỏi gallery, vẫn tồn tại trên Cloudinary
}
```

Để hiện lại:
```typescript
{
  imageId: "trip-abc...",
  hidden: false,  // Hiện lại (kể cả ảnh trùng)
}
```

---

## 11. Xử lý ảnh trùng

Script tự phát hiện ảnh có hash giống nhau. Ảnh trùng:
- Không bị upload nhiều lần
- Vẫn xuất hiện trong manifest với `"duplicateOf": "id-bản-gốc"`
- Bị ẩn mặc định trong gallery

Để hiện một bản trùng cụ thể:
```typescript
{
  imageId: "trip-id-của-bản-trùng",
  hidden: false,
}
```

---

## 12. Xử lý ảnh HEIC/HEIF

Script chưa tự chuyển đổi HEIC. Các bước thủ công:

**Windows — iMazing HEIC Converter** (miễn phí):
1. Tải tại [imazing.com/heic](https://imazing.com/heic)
2. Kéo thả file HEIC vào
3. Chọn định dạng JPEG, chất lượng 95
4. Lưu vào thư mục ảnh gốc
5. Chạy lại `npm run photos:upload`

**Command line — ImageMagick:**
```bash
magick convert input.heic output.jpg
```

---

## 13. Kiểm tra manifest

Xem `public/data/trip-images.json` để lấy ID ảnh:

```json
{
  "images": [
    {
      "id": "trip-5b49ba70...",         ← Copy ID này vào overrides
      "publicId": "dalat-trip/...",
      "secureUrl": "https://res.cloudinary.com/...",
      "width": 6000,
      "height": 4000,
      "capturedAt": "2026-07-07T09:30:00.000Z",
      "automaticChapter": "brightest-day"
    }
  ]
}
```

---

## 14. Đổi tài khoản Cloudinary

1. Cập nhật `.env.local` với credentials mới
2. Upload lại toàn bộ ảnh: `npm run photos:upload`
3. Manifest sẽ được cập nhật với URL mới

---

## 15. File được tạo tự động (không chỉnh tay)

| File | Tạo bởi | Ghi chú |
|------|---------|---------|
| `public/data/trip-images.json` | `photos:upload` | Manifest ảnh Cloudinary |
| `CLOUDINARY_UPLOAD_REPORT.md` | `photos:upload` | Báo cáo kết quả upload |
| `.next/` | `npm run dev` / `build` | Cache Next.js |

---

## 16. File chỉnh tay (không bị ghi đè)

| File | Mục đích |
|------|---------|
| `src/data/trip.ts` | Nội dung website (chapters, members, v.v.) |
| `src/data/trip-photo-overrides.ts` | Caption, alt, chapter, ẩn/hiện ảnh |
| `src/data/generated/trip-images.ts` | Manifest cũ (TypeScript) — không dùng cho gallery nữa |
| `.env.local` | API credentials (không commit) |

---

## 17. Xử lý khi upload bị gián đoạn

Nếu upload bị dừng giữa chừng (tắt máy, lỗi mạng), file lock còn lại:

```bash
# Xóa lock file
del .photos-upload.lock   # Windows
rm .photos-upload.lock    # macOS/Linux

# Chạy lại — ảnh đã upload sẽ được phát hiện và bỏ qua
npm run photos:upload
```

---

## 18. Kiểm tra ảnh đã public thành công

Sau khi upload, mở `CLOUDINARY_UPLOAD_REPORT.md` để xem tóm tắt.

Hoặc kiểm tra trực tiếp trên Cloudinary:
1. Vào [console.cloudinary.com/media_library](https://console.cloudinary.com/media_library)
2. Tìm folder `dalat-trip`
3. Ảnh phải có trạng thái **public** (mặc định)

Kiểm tra trên website:
1. Chạy `npm run dev`
2. Mở http://localhost:3000
3. Kiểm tra Network tab trong DevTools → ảnh phải tải từ `res.cloudinary.com`
