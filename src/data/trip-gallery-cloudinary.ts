/**
 * src/data/trip-gallery-cloudinary.ts
 *
 * Adapter đọc manifest Cloudinary (public/data/trip-images.json) và
 * áp dụng tripPhotoOverrides để tạo danh sách TripImage cho gallery.
 *
 * File này KHÔNG ghi đè trip-photo-overrides.ts — file overrides vẫn là
 * nơi duy nhất để chỉnh caption, alt, chapter, categories, hidden, v.v.
 *
 * Được dùng song song với trip-gallery.ts (đọc manifest TypeScript local).
 * Khi manifest JSON đã sẵn sàng, page.tsx chuyển sang dùng hàm này.
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  tripPhotoOverrides,
  type TripPhotoChapter,
} from "@/data/trip-photo-overrides";
import type { CloudinaryManifest, CloudinaryManifestImage } from "@/types/cloudinary-manifest";
import type { ImageCategoryId, TripImage } from "@/types/trip";

// ─── Constants ───────────────────────────────────────────────────────────────

const MANIFEST_PATH = resolve(process.cwd(), "public", "data", "trip-images.json");

const TEMPORAL_CATEGORIES = new Set<ImageCategoryId>([
  "departure",
  "joyful-day",
  "return",
  "day-01",
  "day-02",
  "day-03",
  "unassigned",
]);

const CHAPTER_CATEGORY: Partial<Record<TripPhotoChapter, ImageCategoryId>> = {
  departure: "departure",
  "brightest-day": "joyful-day",
  "early-return": "return",
  unassigned: "unassigned",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function categoriesForImage(
  chapter: TripPhotoChapter,
  overrideCategories: ImageCategoryId[] | undefined,
): ImageCategoryId[] {
  const categories = new Set<ImageCategoryId>(
    (overrideCategories ?? []).filter(
      (category) => !TEMPORAL_CATEGORIES.has(category),
    ),
  );
  const chapterCategory = CHAPTER_CATEGORY[chapter];
  if (chapterCategory) {
    categories.add(chapterCategory);
  }
  return [...categories];
}

function toChapter(automaticChapter: CloudinaryManifestImage["automaticChapter"]): TripPhotoChapter {
  return automaticChapter;
}

function fileNameFromSrc(src: string) {
  const fileName = src.split("/").pop() ?? "";
  try {
    return decodeURIComponent(fileName).toLocaleLowerCase("en-US");
  } catch {
    return fileName.toLocaleLowerCase("en-US");
  }
}

function inferLegacyChapter(image: TripImage): TripPhotoChapter | undefined {
  if (image.categories.includes("departure")) return "departure";
  if (
    image.categories.includes("joyful-day") ||
    image.categories.includes("day-01")
  ) {
    return "brightest-day";
  }
  if (image.categories.includes("return")) return "early-return";
  return undefined;
}

function buildLegacyLookup(
  generatedImages: CloudinaryManifestImage[],
  legacyImages: TripImage[],
) {
  const generatedNameCounts = new Map<string, number>();
  const legacyNameCounts = new Map<string, number>();

  for (const image of generatedImages) {
    const key = image.originalFileName.toLocaleLowerCase("en-US");
    generatedNameCounts.set(key, (generatedNameCounts.get(key) ?? 0) + 1);
  }
  for (const image of legacyImages) {
    const key = fileNameFromSrc(image.src);
    legacyNameCounts.set(key, (legacyNameCounts.get(key) ?? 0) + 1);
  }

  return new Map(
    legacyImages.flatMap((image, index) => {
      const key = fileNameFromSrc(image.src);
      return key &&
        generatedNameCounts.get(key) === 1 &&
        legacyNameCounts.get(key) === 1
        ? [[key, { image, index }] as const]
        : [];
    }),
  );
}

// ─── Manifest loader ──────────────────────────────────────────────────────────

let cachedManifest: CloudinaryManifest | null = null;
let manifestLoadError: Error | null = null;

/**
 * Đọc manifest JSON từ public/data/trip-images.json.
 * Kết quả được cache trong memory để tránh đọc file nhiều lần.
 *
 * Nếu file chưa tồn tại (chưa chạy photos:upload), trả về manifest rỗng.
 */
export async function loadCloudinaryManifest(): Promise<CloudinaryManifest> {
  if (cachedManifest !== null) {
    return cachedManifest;
  }

  if (manifestLoadError !== null) {
    throw manifestLoadError;
  }

  try {
    const raw = await readFile(MANIFEST_PATH, "utf-8");
    const parsed = JSON.parse(raw) as CloudinaryManifest;
    cachedManifest = parsed;
    return parsed;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      // File chưa tồn tại — trả về manifest rỗng, không lỗi
      const empty: CloudinaryManifest = {
        version: 1,
        generatedAt: new Date().toISOString(),
        totalImages: 0,
        images: [],
      };
      cachedManifest = empty;
      return empty;
    }
    manifestLoadError = error instanceof Error ? error : new Error(String(error));
    throw manifestLoadError;
  }
}

/**
 * Xóa cache manifest để đọc lại từ file (hữu ích sau khi upload).
 * Không cần gọi trong runtime bình thường.
 */
export function clearManifestCache(): void {
  cachedManifest = null;
  manifestLoadError = null;
}

// ─── Gallery resolver ─────────────────────────────────────────────────────────

/**
 * Tạo danh sách TripImage từ manifest Cloudinary, có áp dụng overrides.
 *
 * Logic sort:
 * 1. Ảnh có sortOrder thủ công → ưu tiên cao nhất
 * 2. Ảnh featured (có override) → lên đầu
 * 3. Theo thứ tự trong manifest (capturedAt tự nhiên)
 */
export async function resolveCloudinaryGallery(
  legacyImages: TripImage[] = [],
): Promise<TripImage[]> {
  const manifest = await loadCloudinaryManifest();
  const legacyByName = buildLegacyLookup(manifest.images, legacyImages);
  const overrideById = new Map(
    tripPhotoOverrides.map((override) => [override.imageId, override]),
  );

  return manifest.images
    .map((generated, manifestIndex) => {
      const override = overrideById.get(generated.id);
      const legacyMatch = legacyByName.get(
        generated.originalFileName.toLocaleLowerCase("en-US"),
      );
      const legacy = legacyMatch?.image;

      // Ẩn ảnh bị đánh dấu hidden
      if (override?.hidden === true) {
        return undefined;
      }

      // Ẩn bản trùng nếu không có override bật lại
      if (generated.duplicateOf && override?.hidden !== false) {
        return undefined;
      }

      // Ẩn ảnh lỗi hoặc không hỗ trợ
      if (generated.status === "failed" || generated.status === "unsupported") {
        return undefined;
      }

      const chapter =
        override?.chapter ??
        (legacy ? inferLegacyChapter(legacy) : undefined) ??
        toChapter(generated.automaticChapter);

      const image: TripImage = {
        id: generated.id,
        // Dùng URL Cloudinary với public ID — cloudinaryLoader sẽ transform
        src: generated.secureUrl,
        thumbnailSrc: generated.secureUrl, // Loader tự tạo thumbnail URL
        alt:
          override?.alt ??
          legacy?.alt ??
          `Ảnh chuyến đi Đà Lạt — ${generated.originalFileName}`,
        caption:
          override?.caption ?? legacy?.caption ?? generated.originalFileName,
        location: override?.location ?? legacy?.location,
        date: generated.capturedAt
          ? new Date(generated.capturedAt).toLocaleDateString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })
          : undefined,
        categories: categoriesForImage(
          chapter,
          override?.categories ?? legacy?.categories,
        ),
        width: generated.width,
        height: generated.height,
        objectPosition: override?.objectPosition ?? legacy?.objectPosition,
      };

      return {
        image,
        featured: override?.featured ?? Boolean(legacy),
        legacyIndex: legacyMatch?.index ?? Number.POSITIVE_INFINITY,
        manifestIndex,
        sortOrder: override?.sortOrder,
      };
    })
    .filter(
      (entry): entry is NonNullable<typeof entry> => entry !== undefined,
    )
    .sort((left, right) => {
      const leftOrder = left.sortOrder ?? Number.POSITIVE_INFINITY;
      const rightOrder = right.sortOrder ?? Number.POSITIVE_INFINITY;
      return (
        leftOrder - rightOrder ||
        Number(right.featured) - Number(left.featured) ||
        left.legacyIndex - right.legacyIndex ||
        left.manifestIndex - right.manifestIndex
      );
    })
    .map((entry) => entry.image);
}

/**
 * Tổng số ảnh hợp lệ (đã lọc hidden, duplicate, failed).
 * Dùng cho pagination và display.
 */
export async function getCloudinaryGalleryTotal(): Promise<number> {
  const images = await resolveCloudinaryGallery();
  return images.length;
}
