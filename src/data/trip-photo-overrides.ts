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
export const tripPhotoOverrides: TripPhotoOverride[] = [];
