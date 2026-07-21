# Đà Lạt — 4 Days, 1 Story

Website nhật ký hành trình một trang, lưu lại câu chuyện, lịch trình, địa điểm, ảnh và video của chuyến đi Đà Lạt 4 ngày. Nội dung hiển thị bằng tiếng Việt, ưu tiên mobile, không có backend, tài khoản hay chức năng thương mại.

> [!IMPORTANT]
> Dự án hiện dùng SVG minh họa tự tạo để giữ bố cục. Ảnh và video thật của chuyến đi **chưa được cung cấp**; xem mục 7, 8 và 14 trước khi xuất bản chính thức.

## 1. Giới thiệu dự án

Trang được thiết kế như một cuốn nhật ký điện tử dài, gồm hero, giới thiệu, tổng quan 4 ngày, nhật ký từng ngày, dấu chân hành trình, album có bộ lọc/lightbox, thành viên, thống kê, video, lá thư và màn hình kết. Dữ liệu chuyến đi được quản lý tập trung tại `src/data/trip.ts` để có thể thay nội dung mà không phải sửa JSX ở nhiều nơi.

## 2. Công nghệ sử dụng

- Next.js `16.2.10` với App Router
- React `19.2.4` và TypeScript 5
- Tailwind CSS 4 kết hợp CSS thuần trong `src/app/globals.css`
- `next/image` để tối ưu ảnh
- `sharp@0.34.5` và `exifr@7.1.3` cho pipeline ảnh cục bộ: tự xoay, tạo WebP và đọc thời gian EXIF; không xuất GPS
- Metadata API và Open Graph Image của Next.js
- Không dùng database, CMS, WebGL, thư viện animation hoặc lightbox nặng

## 3. Cách cài đặt

Yêu cầu Node.js `20.9.0` trở lên và npm. Tại thư mục dự án, chạy:

```bash
npm install
```

Nếu cần metadata, sitemap và robots dùng đúng tên miền, sao chép `.env.example` thành `.env.local`, sau đó sửa giá trị:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Không thêm dấu `/` ở cuối URL.

## 4. Cách chạy local

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Khi cần kiểm tra bản production tại máy, chạy `npm run build` rồi `npm run start`.

## 5. Kiểm tra và build

Chạy đầy đủ trước khi commit hoặc triển khai:

```bash
npm run lint
npm run typecheck
npm run build
```

- `lint`: kiểm tra quy tắc ESLint.
- `typecheck`: kiểm tra TypeScript mà không tạo file build.
- `build`: tạo bản production và phát hiện lỗi render/route.

## 6. Triển khai lên Vercel

1. Đẩy dự án lên GitHub, GitLab hoặc Bitbucket.
2. Trong Vercel, chọn **Add New → Project**, import repository và giữ preset **Next.js**.
3. Giữ Install Command là `npm install`, Build Command là `npm run build`; không cần đặt Output Directory.
4. Thêm biến môi trường `NEXT_PUBLIC_SITE_URL=https://ten-mien-cua-ban.com` cho Production (không có dấu `/` cuối).
5. Deploy, sau đó kiểm tra lại link chia sẻ, `/robots.txt`, `/sitemap.xml` và ảnh Open Graph. Nếu đổi URL sau lần deploy đầu, cập nhật biến rồi redeploy.

Có thể dùng Vercel CLI thay cho dashboard với `npx vercel` và `npx vercel --prod`.

## 7. Cách thay ảnh

Với kho ảnh chuyến đi số lượng lớn, dùng quy trình tự động trong
[`docs/PHOTO_MANAGEMENT.md`](docs/PHOTO_MANAGEMENT.md) và chạy
`npm run photos:sync`. File override chỉnh tay được giữ riêng, không bị script
ghi đè.

Thông số chi tiết cho từng ảnh nằm trong `public/images/README.md`. Quy trình chung:

1. Tối ưu ảnh thật sang WebP hoặc AVIF và đặt vào đúng thư mục con trong `public/images/`.
2. Mở `src/data/trip.ts`, đổi `src` của ảnh tương ứng, ví dụ từ `/images/hero/hero-dalat.svg` thành `/images/hero/hero-dalat.webp`.
3. Cập nhật `width`, `height`, `alt`, `caption`, `location`, `date`, `time` và `objectPosition` theo ảnh thật.
4. Giữ lại SVG cũ cho tới khi đã kiểm tra desktop và mobile; đường dẫn trong `public` luôn bắt đầu bằng `/images/...`.

Nên giữ ảnh thường dưới khoảng 350 KB; hero và ảnh kết dưới khoảng 650 KB. Không dùng ảnh ngoài có bản quyền hoặc hotlink từ website khác.

## 8. Cách thay video

1. Xuất MP4 H.264/AAC, tỷ lệ 16:9, ưu tiên 1920×1080 hoặc 1280×720 và dưới khoảng 40 MB.
2. Đặt file tại `public/videos/dalat-memory.mp4`.
3. Thêm đường dẫn vào `tripData.video` trong `src/data/trip.ts`:

```ts
video: {
  // các trường hiện có...
  src: "/videos/dalat-memory.mp4",
  captionsSrc: "/videos/dalat-memory.vi.vtt",
}
```

4. Thêm phụ đề WebVTT tại `public/videos/dalat-memory.vi.vtt` để video dễ tiếp cận.
5. Thay poster `/images/video/video-poster.svg` bằng ảnh thật hoặc đổi `video.poster.src`.

Khi `src` còn trống, giao diện hiển thị trạng thái chờ. Trình phát không tự chạy và chỉ tải metadata cần thiết; hướng dẫn riêng nằm tại `public/videos/README.md`.

## 9. Cách sửa nội dung trong `src/data/trip.ts`

`tripData` là nguồn nội dung chính. Có thể sửa tên/chặng ngày, lời giới thiệu, menu, lịch trình, tuyến đường, thống kê, lá thư, CTA và footer tại đây. Các cấu trúc dữ liệu được khai báo trong `src/types/trip.ts`.

Các nhóm thường chỉnh:

- Thông tin chung: `siteName`, ngày đi, mô tả và các tổng số.
- Đầu trang: `hero`; mở đầu: `introduction`; tổng quan: `journeyOverview`.
- Bốn ngày: mảng `days`, mỗi ngày có `schedule`, `coverImage` và `galleryImages`.
- Dấu chân: `route.points`; thống kê: `statistics`.
- Nội dung cuối trang: `video`, `letter`, `closing` và `footer`.

Khi đổi số ngày, số người, địa điểm hoặc ảnh, cập nhật cả các trường tổng và mục tương ứng trong `statistics` để nội dung nhất quán. Mỗi `id` phải duy nhất và link điều hướng phải trỏ tới một anchor tồn tại.

## 10. Cách thêm thành viên

Thêm một phần tử mới vào `tripData.members`:

```ts
{
  id: "member-ten-moi",
  name: "Tên thành viên",
  nickname: "Biệt danh",
  role: "Vai trò trong chuyến đi",
  quote: "Một câu nói đáng nhớ.",
  avatar: "/images/members/member-ten-moi.webp",
  favoriteMoment: "Khoảnh khắc yêu thích nếu có.",
}
```

Sau đó cập nhật `totalPeople` và thống kê số người. Khi chưa có thông tin thật, dùng tên `Thành viên 01`... và `/images/placeholders/avatar.svg`; không tự đặt tên hoặc thông tin cá nhân. Ảnh thành viên nên là ảnh vuông 1:1, khuôn mặt gần trung tâm và có khoảng thở phía trên.

## 11. Cách thêm một ảnh vào album

Thêm ảnh vào mảng của ngày tương ứng, ví dụ `day01Gallery`. Mảng `gallery` tổng được ghép từ bốn mảng ngày nên ảnh sẽ tự xuất hiện trong album và album nhỏ của ngày đó.

```ts
{
  id: "day-01-ten-anh",
  src: "/images/days/day-01/day-01-ten-anh.webp",
  alt: "Mô tả rõ điều nhìn thấy trong ảnh",
  caption: "Chú thích ngắn.",
  location: "Địa điểm",
  date: "12.12.2025",
  time: "15:24",
  categories: ["day-01", "group"],
  width: 1200,
  height: 900,
  objectPosition: "center",
}
```

Dùng các category hiện có: `day-01` đến `day-04`, `group`, `food`, `candid`. Nếu tạo category mới, cập nhật cả `GalleryCategoryId` trong `src/types/trip.ts` và `galleryCategories` trong `src/data/trip.ts`.

## 12. Cách đổi bảng màu

Đổi các CSS custom properties đầu file `src/app/globals.css`, chủ yếu là `--pine-*`, `--mist-*`, `--paper-*`, `--sun-*`, `--earth-*`, `--ink` và `--white`. Đồng bộ các giá trị tương ứng trong khối `@theme inline` để utility Tailwind và CSS thuần cùng một màu.

Nếu đổi theme chính, cập nhật thêm `themeColor` trong `src/app/layout.tsx` và màu nền/viền của `src/app/opengraph-image.tsx`. Luôn kiểm tra tương phản chữ, focus, nút và lớp phủ trên ảnh ở cả mobile lẫn desktop.

## 13. Cách đổi tên website và metadata

- Sửa `tripData.siteName`, `destination`, `description`, `hero`, các tổng số và footer trong `src/data/trip.ts`; title, mô tả, Open Graph và Twitter chính sẽ tự đồng bộ.
- SEO bổ sung: sửa `authors`, `keywords` hoặc cấu hình robot trong `src/app/layout.tsx` khi cần.
- Ảnh chia sẻ: tiêu đề, phụ đề và số ngày/người đã lấy từ `tripData`; sửa câu dẫn hoặc màu trong `src/app/opengraph-image.tsx` nếu muốn đổi phong cách.
- Nhận diện tab trình duyệt: thay `src/app/icon.svg` nếu có logo riêng.

Sau khi đổi, chạy build và kiểm tra metadata trên URL production; `NEXT_PUBLIC_SITE_URL` phải là origin thật của website.

## 14. Danh sách ảnh và media cần chuẩn bị

Hiện giao diện dùng **22 SVG nội dung chuyến đi**, **3 SVG dự phòng** và chưa có MP4 thật. Mười một thẻ thành viên đang dùng chung avatar dự phòng; 5 SVG avatar minh họa cũ vẫn được giữ trong thư mục nhưng không còn được tham chiếu. Bảng chi tiết nằm tại `public/images/README.md`.

| Nhóm | Placeholder hiện tại | Số lượng | Tỷ lệ đề xuất |
| --- | --- | ---: | --- |
| Hero | `hero/hero-dalat.svg` | 1 | 16:9 |
| Giới thiệu | `intro/intro-01.svg` | 1 | 4:3 |
| Giới thiệu | `intro/intro-02.svg` | 1 | 3:4 |
| Giới thiệu | `intro/intro-03.svg` | 1 | 3:2 |
| Ảnh bìa ngày | `days/day-01/day-01-cover.svg` đến `days/day-04/day-04-cover.svg` | 4 | 4:3 |
| Ảnh ngang mỗi ngày | `days/day-01/day-01-01.svg` đến `days/day-04/day-04-01.svg` | 4 | 4:3 |
| Ảnh dọc mỗi ngày | `days/day-01/day-01-02.svg` đến `days/day-04/day-04-02.svg` | 4 | 3:4 |
| Ảnh rộng mỗi ngày | `days/day-01/day-01-03.svg` đến `days/day-04/day-04-03.svg` | 4 | 3:2 |
| Thành viên | `placeholders/avatar.svg` dùng tạm cho `Thành viên 01` đến `Thành viên 11` | 11 thẻ | 1:1 |
| Poster video | `video/video-poster.svg` | 1 | 16:9 |
| Màn hình kết | `closing/closing-group.svg` | 1 | 16:9 |
| Ảnh dự phòng, không bắt buộc thay | `placeholders/landscape.svg`, `placeholders/portrait.svg`, `placeholders/avatar.svg` | 3 | ngang / dọc / 1:1 |
| Video thật | `public/videos/dalat-memory.mp4` — chưa có | 1 | 16:9 |
| Phụ đề video | `public/videos/dalat-memory.vi.vtt` — chưa có | 1 | WebVTT |

## 15. Xử lý khi ảnh sai tỷ lệ hoặc cắt sai chủ thể

- Không kéo giãn ảnh. Tốt nhất cắt trước theo tỷ lệ đích: hero/video/ảnh kết 16:9, cover 4:3, chân dung 3:4, avatar 1:1.
- Luôn ghi `width` và `height` theo kích thước pixel thật trong `src/data/trip.ts`.
- Các khung dùng `object-fit: cover`, vì vậy có thể cắt mép. Dùng `objectPosition` để đổi tâm cắt, ví dụ `"center 30%"`, `"70% center"` hoặc `"center bottom"`.
- Nếu chủ thể vẫn bị cắt, chọn ảnh có khoảng thở tốt hơn hoặc cắt ảnh ngoài trước khi đưa vào dự án; chỉ đổi aspect CSS/component khi thật sự muốn thay bố cục toàn bộ nhóm ảnh.
- Nếu ảnh không hiện, kiểm tra chính xác chữ hoa/thường, phần mở rộng và dấu `/` đầu đường dẫn. Giữ SVG cũ cho tới khi mọi đường dẫn mới đã được xác minh.
#   M e m o r y S t a t i o n  
 
