import type { ImageCategoryId } from "@/types/trip";

export type TripPhotoChapter =
  | "departure"
  | "brightest-day"
  | "turning-point"
  | "early-return"
  | "unassigned";

export type TripPhotoOverride = {
  imageId: string;
  caption?: string;
  alt?: string;
  location?: string;
  chapter?: TripPhotoChapter;
  categories?: ImageCategoryId[];
  featured?: boolean;
  hidden?: boolean;
  objectPosition?: string;
  sortOrder?: number;
};

/**
 * Dữ liệu chỉnh tay cho kho ảnh chuyến đi.
 *
 * File này không bao giờ bị scripts/sync-trip-photos.mjs ghi đè. Xem ID ảnh
 * trong src/data/generated/trip-images.ts rồi thêm override vào mảng bên dưới.
 */
export const tripPhotoOverrides: TripPhotoOverride[] = [
  // Hai ảnh đã có nội dung thật trong album cũ. Ghi rõ chương tại đây để lần
  // đồng bộ sau không phụ thuộc vào logic tương thích legacy trong trip.ts.
  {
    imageId: "trip-0afe389efece364f2a6b05c0",
    chapter: "brightest-day",
  },
  {
    imageId: "trip-3631bdcf155062a0e23c230f",
    chapter: "brightest-day",
  },
];
