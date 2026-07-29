/**
 * src/app/api/trip-gallery/route.ts
 *
 * API route phục vụ gallery ảnh với pagination và lọc theo category.
 * Đọc dữ liệu từ manifest Cloudinary (public/data/trip-images.json).
 *
 * Nếu manifest chưa tồn tại (chưa chạy npm run photos:upload),
 * trả về gallery rỗng thay vì lỗi.
 */

import {
  resolveCloudinaryGallery,
} from "@/data/trip-gallery-cloudinary";
import { tripData } from "@/data/trip";
import type {
  GalleryCategoryId,
  ImageCategoryId,
  TripGalleryPage,
} from "@/types/trip";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 24;
const categoryIds = new Set<GalleryCategoryId>(
  tripData.galleryCategories.map((category) => category.id),
);

function readNonNegativeInteger(value: string | null, fallback: number) {
  if (value === null || !/^\d+$/.test(value)) {
    return fallback;
  }

  return Number.parseInt(value, 10);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedCategory = searchParams.get("category") ?? "all";

  if (!categoryIds.has(requestedCategory as GalleryCategoryId)) {
    return Response.json(
      { error: "Danh mục ảnh không hợp lệ." },
      { status: 400 },
    );
  }

  const category = requestedCategory as GalleryCategoryId;
  const offset = readNonNegativeInteger(searchParams.get("offset"), 0);
  const requestedLimit = readNonNegativeInteger(
    searchParams.get("limit"),
    DEFAULT_LIMIT,
  );
  const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);

  // Đọc gallery từ manifest Cloudinary (async, có cache)
  const cloudinaryImages = await resolveCloudinaryGallery(tripData.gallery);
  const allImages =
    cloudinaryImages.length > 0 ? cloudinaryImages : tripData.gallery;

  const matchingImages =
    category === "all"
      ? allImages
      : allImages.filter((image) =>
          image.categories.includes(category as ImageCategoryId),
        );
  const images = matchingImages.slice(offset, offset + limit);
  const payload: TripGalleryPage = {
    images,
    total: matchingImages.length,
    hasMore: offset + images.length < matchingImages.length,
  };

  return Response.json(payload, {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
    },
  });
}
