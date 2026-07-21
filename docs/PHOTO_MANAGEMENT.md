# Quản lý kho ảnh chuyến đi Đà Lạt

Kho ảnh dùng hai lớp dữ liệu tách biệt:

- `assets/dalat-trip-originals/`: ảnh gốc, chỉ đọc; không đổi tên, di chuyển,
  ghi đè hoặc xóa bằng pipeline.
- `public/images/dalat-trip/optimized/` và
  `public/images/dalat-trip/thumbnails/`: bản dùng trên website, được tạo tự
  động.

## 1. Thêm ảnh mới

Chép ảnh vào `assets/dalat-trip-originals/`. Có thể tạo thư mục con để sắp xếp;
đường dẫn tương đối là một phần của ID ổn định nên không đổi tên hoặc di chuyển
file sau khi đã viết override. Script nhận `.jpg`, `.jpeg`, `.png`, `.webp`,
`.avif`, `.heic` và `.heif`.

Thư mục ảnh gốc được bỏ qua bởi Git vì dung lượng rất lớn. Hãy tự sao lưu kho
gốc ở nơi an toàn; các bản tối ưu không thay thế cho bản gốc.

## 2. Đồng bộ và xem tổng số ảnh

Chạy:

```bash
npm run photos:sync
```

Kết quả tổng hợp nằm trong `PHOTO_IMPORT_REPORT.md` và hằng
`generatedTripImageSummary` tại `src/data/generated/trip-images.ts`. Tổng ảnh
trên website lấy trực tiếp từ `uniqueProcessedFiles`, không viết cứng trong
component.

Album mở rộng chỉ đếm các ảnh hợp lệ trong manifest này. Một số ảnh cố định cũ
như `intro/_DSF1614.JPG` và `intro/night.png` vẫn được giữ nguyên ở phần mở đầu
hoặc cover, nhưng không cộng thêm vào tổng album nếu chúng không có bản nguồn
tương ứng trong `assets/dalat-trip-originals/`. Cách này vừa giữ nội dung cũ,
vừa bảo đảm tổng hiển thị luôn khớp đúng kho nguồn.

## 3. Sửa caption, alt text và địa điểm

Tìm `id` của ảnh trong `src/data/generated/trip-images.ts`, sau đó thêm một mục
vào `src/data/trip-photo-overrides.ts`:

```ts
{
  imageId: "trip-id-trong-manifest",
  caption: "Chú thích thật của bức ảnh.",
  alt: "Mô tả ngắn, cụ thể điều nhìn thấy trong ảnh.",
  location: "Địa điểm thật nếu đã biết",
}
```

Không viết caption hoặc dữ liệu cảm xúc vào file generated vì file đó sẽ được
tạo lại. Nếu chưa biết nội dung, giữ fallback tên file; không bịa địa điểm,
danh tính hoặc cảm xúc.

## 4. Gán ảnh vào chương

Đặt `chapter` trong override:

```ts
{
  imageId: "trip-id-trong-manifest",
  chapter: "brightest-day",
  categories: ["food", "group"],
}
```

Các chương hợp lệ là `departure`, `brightest-day`, `turning-point`,
`early-return`, `unassigned`. Các category công khai gồm `departure`,
`joyful-day`, `food`, `evening`, `group`, `candid`, `return`, `unassigned`.

Không gán `turning-point` dựa trên khuôn mặt hoặc biểu cảm. Chỉ dùng khi có dữ
liệu thủ công, tên file/thư mục rõ ràng hoặc dữ liệu câu chuyện hiện tại đã xác
nhận. Chương này không tạo một bộ lọc riêng trên giao diện.

## 5. Chọn ảnh nổi bật hoặc cover

- `featured: true` đưa ảnh lên trước trong album mà không thay Hero hay cover
  hiện tại.
- Các Hero/cover đang dùng vẫn được chọn trong `src/data/trip.ts`; pipeline
  không tự thay chúng. Muốn đổi, lấy `optimizedSrc`, `width` và `height` từ
  manifest rồi cập nhật đúng đối tượng ảnh trong file này.
- Ưu tiên ảnh ngang, rõ nét, không lỗi/không trùng; không chọn dựa trên nhận
  diện hoặc đánh giá ngoại hình thành viên.

Danh sách cover hiện tại luôn được ghi trong `PHOTO_IMPORT_REPORT.md` sau mỗi
lần đồng bộ.

## 6. Ẩn ảnh mà không xóa ảnh gốc

```ts
{
  imageId: "trip-id-trong-manifest",
  hidden: true,
}
```

Ảnh chỉ bị ẩn khỏi album. File gốc và bản ghi manifest vẫn còn nguyên.

## 7. Điều chỉnh vị trí hiển thị

Dùng `objectPosition` trong override, ví dụ `"center 30%"`, `"70% center"` hoặc
`"center bottom"`. Pipeline không crop ảnh; thuộc tính này chỉ đổi vùng ưu tiên
khi một khung giao diện dùng `object-fit`.

## 8. Ảnh HEIC/HEIF

Script thử đọc HEIC/HEIF bằng bản Sharp đang cài. Khả năng giải mã phụ thuộc
libvips của hệ điều hành. Nếu báo `unsupported`, hãy:

1. Giữ nguyên file HEIC/HEIF gốc.
2. Xuất thêm một bản JPEG/WebP đúng chiều, chất lượng cao vào cùng kho nguồn.
3. Chạy lại `npm run photos:sync`.
4. Kiểm tra cả file không hỗ trợ và bản thay thế trong báo cáo.

Không xóa file gốc chỉ để làm báo cáo sạch.

## 9. Ảnh trùng hoàn toàn

Script so SHA-256 và ghi `duplicateOf`. Tất cả file gốc vẫn được giữ; mặc định
album chỉ hiện bản chuẩn đầu tiên theo đường dẫn ổn định. Muốn hiện lại một bản
trùng:

```ts
{
  imageId: "id-cua-ban-trung",
  hidden: false,
}
```

## 10. Chạy lại quá trình tối ưu

Chạy lại cùng lệnh bất cứ khi nào thêm ảnh hoặc đổi file nguồn:

```bash
npm run photos:sync
```

Tên bản xuất chứa ID đường dẫn, hash nội dung, phiên bản bộ xử lý và kích thước.
Ảnh không đổi được tái sử dụng sau khi kiểm tra; ảnh đổi nội dung nhận bản xuất
mới. Pipeline không tự xóa bản xuất cũ mà chỉ liệt kê chúng trong báo cáo để
tránh mất dữ liệu ngoài ý muốn.

## 11. Thứ tự ảnh

Thời gian ưu tiên theo EXIF, rồi thời gian trong tên file, rồi `mtime`, cuối cùng
là tên file. Không có ngày giả. Để chốt thứ tự thủ công, thêm `sortOrder` (số nhỏ
đứng trước) trong override.

## 12. File tự động và file chỉnh tay

Không chỉnh tay:

- `src/data/generated/trip-images.ts`
- `PHOTO_IMPORT_REPORT.md`
- `public/images/dalat-trip/optimized/`
- `public/images/dalat-trip/thumbnails/`

Được chỉnh tay và không bị `photos:sync` ghi đè:

- `src/data/trip-photo-overrides.ts`
- Nội dung/cover có sẵn trong `src/data/trip.ts`

## 13. Kiểm tra trước khi đưa lên website

```bash
npm run photos:sync
npm run lint
npm run typecheck
npm run build
```

Đọc `PHOTO_IMPORT_REPORT.md`, đặc biệt các mục lỗi, không hỗ trợ, trùng,
`unassigned` và file đầu ra cũ. Album ban đầu chỉ render 24 thumbnail; nút “Xem
thêm ảnh” tải thêm 24 thẻ mỗi lượt, còn lightbox dùng bản tối ưu cạnh dài tối đa
1920px.

## 14. Thư viện xử lý ảnh

- `sharp@0.34.5`: đọc kích thước/orientation và tạo WebP 1920px/640px, không
  crop, không upscale, đồng thời loại metadata khỏi bản WebP public.
- `exifr@7.1.3`: chỉ đọc các trường thời gian EXIF cần thiết; pipeline không đọc
  hoặc xuất tọa độ GPS.

Hai package được ghim phiên bản trực tiếp để script không phụ thuộc vào package
bắc cầu của Next.js.
