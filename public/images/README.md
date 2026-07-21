# Quản lý ảnh cố định của nhật ký Đà Lạt

Album 924 ảnh thật được quản lý riêng bằng pipeline mô tả trong `docs/PHOTO_MANAGEMENT.md`. Tài liệu này chỉ dành cho các ảnh cố định ngoài album như Hero, cover chương, avatar, poster video, màn hình kết và các SVG dự phòng được giữ lại; **không sử dụng bất kỳ ảnh mẫu tham khảo nào**.

## Cách thay ảnh cố định ngoài album

1. Chép ảnh thật vào đúng thư mục bên dưới, ưu tiên WebP hoặc AVIF.
2. Mở `src/data/trip.ts` và đổi trường `src` của ảnh tương ứng sang tên tệp mới.
3. Giữ nguyên `width` và `height` nếu ảnh mới có cùng tỷ lệ; nếu khác, cập nhật hai giá trị theo kích thước thật.
4. Chỉnh `alt`, `caption`, `location`, `date`, `time` và `objectPosition` theo nội dung thật.
5. Không xóa SVG ngay. Có thể giữ chúng làm ảnh dự phòng cho tới khi kiểm tra xong toàn bộ trang.

Ví dụ:

```ts
{
  src: "/images/hero/hero-dalat.webp",
  width: 1920,
  height: 1080,
  objectPosition: "center 48%",
}
```

## Danh mục placeholder lịch sử được giữ lại

Bảng dưới là danh mục bố cục/placeholder ban đầu để tham khảo khi thay các ảnh cố định. Không dùng bảng này để thêm ảnh vào album và không có nghĩa mọi SVG đều còn được hiển thị.

| Nội dung | SVG hiện tại | Tên ảnh thật đề xuất | Tỷ lệ / kích thước tối thiểu |
| --- | --- | --- | --- |
| Ảnh nền đầu trang | `hero/hero-dalat.svg` | `hero/hero-dalat.webp` | 16:9 · 1920×1080 |
| Sương nhìn từ homestay | `intro/intro-01.svg` | `intro/intro-01.webp` | 4:3 · 1200×900 |
| Ba lô hoặc khoảnh khắc chuẩn bị | `intro/intro-02.svg` | `intro/intro-02.webp` | 3:4 · 900×1200 |
| Đường qua rừng thông | `intro/intro-03.svg` | `intro/intro-03.webp` | 3:2 · 1200×800 |
| Ảnh bìa ngày 01 | `days/day-01/day-01-cover.svg` | `days/day-01/day-01-cover.webp` | 4:3 · 1200×900 |
| Ảnh nhóm tại quảng trường | `days/day-01/day-01-01.svg` | `days/day-01/day-01-01.webp` | 4:3 · 1200×900 |
| Bánh căn hoặc món ăn sáng | `days/day-01/day-01-02.svg` | `days/day-01/day-01-02.webp` | 3:4 · 900×1200 |
| Khoảnh khắc bên hồ | `days/day-01/day-01-03.svg` | `days/day-01/day-01-03.webp` | 3:2 · 1200×800 |
| Ảnh bìa ngày 02 | `days/day-02/day-02-cover.svg` | `days/day-02/day-02-cover.webp` | 4:3 · 1200×900 |
| Săn mây buổi sáng | `days/day-02/day-02-01.svg` | `days/day-02/day-02-01.webp` | 4:3 · 1200×900 |
| Đồi chè hoặc ảnh chân dung | `days/day-02/day-02-02.svg` | `days/day-02/day-02-02.webp` | 3:4 · 900×1200 |
| Chùa Linh Phước | `days/day-02/day-02-03.svg` | `days/day-02/day-02-03.webp` | 3:2 · 1200×800 |
| Ảnh bìa ngày 03 | `days/day-03/day-03-cover.svg` | `days/day-03/day-03-cover.webp` | 4:3 · 1200×900 |
| Bàn cà phê của nhóm | `days/day-03/day-03-01.svg` | `days/day-03/day-03-01.webp` | 4:3 · 1200×900 |
| Picnic hoặc ảnh nhóm ở đồi thông | `days/day-03/day-03-02.svg` | `days/day-03/day-03-02.webp` | 3:4 · 900×1200 |
| Đồ ăn tại chợ đêm | `days/day-03/day-03-03.svg` | `days/day-03/day-03-03.webp` | 3:2 · 1200×800 |
| Ảnh bìa ngày 04 | `days/day-04/day-04-cover.svg` | `days/day-04/day-04-cover.webp` | 4:3 · 1200×900 |
| Hồ Tuyền Lâm | `days/day-04/day-04-01.svg` | `days/day-04/day-04-01.webp` | 4:3 · 1200×900 |
| Ảnh nhóm tại ga Đà Lạt | `days/day-04/day-04-02.svg` | `days/day-04/day-04-02.webp` | 3:4 · 900×1200 |
| Thu dọn hành lý | `days/day-04/day-04-03.svg` | `days/day-04/day-04-03.webp` | 3:2 · 1200×800 |
| Avatar 11 thành viên | `placeholders/avatar.svg` dùng chung tạm thời | `members/member-01.webp` đến `members/member-11.webp` | 1:1 · 800×800 mỗi ảnh |
| Ảnh bìa video | `video/video-poster.svg` | `video/video-poster.webp` | 16:9 · 1600×900 |
| Ảnh nhóm ở màn hình kết | `closing/closing-group.svg` | `closing/closing-group.webp` | 16:9 · 1920×1080 |

`placeholders/landscape.svg`, `placeholders/portrait.svg` và `placeholders/avatar.svg` là ảnh dự phòng dùng khi một đường dẫn bị thiếu. Không cần thay ba tệp này.

## Lưu ý khi chọn và cắt ảnh

- Ảnh hero và ảnh kết nên có khoảng trống ở một bên để chữ không che chủ thể.
- Với ảnh thành viên, đặt khuôn mặt gần trung tâm và chừa khoảng thở phía trên đầu.
- Nếu chủ thể bị cắt, chỉnh `objectPosition`, ví dụ `"center 30%"` hoặc `"70% center"`.
- Không kéo giãn ảnh để ép đúng tỷ lệ. Hãy cắt ảnh trước hoặc cập nhật đúng `width`/`height` trong dữ liệu.
- Mỗi ảnh WebP nên dưới khoảng 350 KB; riêng hero và ảnh kết nên dưới khoảng 650 KB.
- Nội dung `alt` cần mô tả điều nhìn thấy, không dùng tên tệp làm alt text.
