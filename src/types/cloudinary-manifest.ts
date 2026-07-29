/**
 * src/types/cloudinary-manifest.ts
 *
 * Kiểu dữ liệu cho manifest ảnh Cloudinary (public/data/trip-images.json).
 * File JSON này được tạo tự động bởi scripts/upload-trip-photos.mjs.
 * Không chứa secret, GPS, base64 hay đường dẫn tuyệt đối.
 */

export type CloudinaryImageStatus =
  | "uploaded"
  | "skipped"
  | "duplicate"
  | "failed"
  | "unsupported";

export type CloudinaryImageOrientation = "landscape" | "portrait" | "square";

export type CloudinaryImageChapter =
  | "departure"
  | "brightest-day"
  | "turning-point"
  | "early-return"
  | "unassigned";

export type CloudinaryManifestImage = {
  /** ID ổn định của ảnh, khớp với imageId trong trip-photo-overrides.ts */
  id: string;
  /** Cloudinary public ID: "dalat-trip/<folder>/<name>-<hash>" */
  publicId: string;
  /** URL đầy đủ từ Cloudinary (không có transformation) */
  secureUrl: string;
  /** Chiều rộng ảnh gốc (pixels) */
  width: number;
  /** Chiều cao ảnh gốc (pixels) */
  height: number;
  /** Tỷ lệ khung hình */
  aspectRatio: number;
  /** Hướng ảnh */
  orientation: CloudinaryImageOrientation;
  /** Thời gian chụp (ISO 8601, từ EXIF hoặc tên file) */
  capturedAt?: string;
  /** Nguồn xác định thời gian */
  capturedAtSource?: "exif" | "filename" | "modified" | "unknown";
  /** Tên file gốc */
  originalFileName: string;
  /** Đường dẫn tương đối trong thư mục nguồn */
  relativePath: string;
  /** Dung lượng file gốc (bytes) */
  bytes: number;
  /** Dung lượng asset trên Cloudinary (bytes), nếu lấy được */
  cloudinaryBytes?: number;
  /** Chương hành trình được xác định tự động */
  automaticChapter: CloudinaryImageChapter;
  /** Trạng thái upload */
  status: CloudinaryImageStatus;
  /** ID của ảnh gốc nếu đây là bản trùng */
  duplicateOf: string | null;
};

export type CloudinaryManifest = {
  /** Phiên bản manifest, tăng khi thay đổi cấu trúc */
  version: number;
  /** Thời điểm tạo manifest (ISO 8601) */
  generatedAt: string;
  /** Tổng số ảnh hợp lệ đã upload */
  totalImages: number;
  /** Danh sách ảnh */
  images: CloudinaryManifestImage[];
};
