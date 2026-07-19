# Video kỷ niệm

Hiện dự án chưa kèm video thật nên `tripData.video.src` được để trống và giao diện sẽ hiển thị trạng thái chờ đẹp mắt.

Để thêm video:

1. Xuất video MP4 (H.264/AAC), tỷ lệ 16:9, độ phân giải 1920×1080 hoặc 1280×720.
2. Đặt tệp tại `public/videos/dalat-memory.mp4`.
3. Mở `src/data/trip.ts`, thêm thuộc tính sau vào `tripData.video`:

```ts
src: "/videos/dalat-memory.mp4",
captionsSrc: "/videos/dalat-memory.vi.vtt",
```

4. Tạo phụ đề WebVTT tại `public/videos/dalat-memory.vi.vtt`. Nếu chưa có phụ đề, bỏ thuộc tính `captionsSrc`.
5. Thay `public/images/video/video-poster.svg` bằng ảnh poster thật hoặc cập nhật `tripData.video.poster.src`.

Nên giữ video dưới khoảng 40 MB cho một clip ngắn. Trình phát của trang sử dụng `preload="none"` hoặc `preload="metadata"`, có controls và không tự động phát.
