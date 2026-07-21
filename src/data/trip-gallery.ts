import {
  generatedTripImages,
  type GeneratedTripImageChapter,
} from "@/data/generated/trip-images";
import {
  tripPhotoOverrides,
  type TripPhotoChapter,
} from "@/data/trip-photo-overrides";
import type { ImageCategoryId, TripImage } from "@/types/trip";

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

function fileNameFromSrc(src: string) {
  const fileName = src.split("/").pop() ?? "";
  try {
    return decodeURIComponent(fileName).toLocaleLowerCase("en-US");
  } catch {
    return fileName.toLocaleLowerCase("en-US");
  }
}

function inferLegacyChapter(image: TripImage): TripPhotoChapter | undefined {
  if (image.categories.includes("departure")) {
    return "departure";
  }
  if (
    image.categories.includes("joyful-day") ||
    image.categories.includes("day-01")
  ) {
    return "brightest-day";
  }
  if (image.categories.includes("return")) {
    return "early-return";
  }
  return undefined;
}

function buildLegacyLookup(legacyImages: TripImage[]) {
  const generatedNameCounts = new Map<string, number>();
  const legacyNameCounts = new Map<string, number>();

  for (const image of generatedTripImages) {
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
      if (
        !key ||
        generatedNameCounts.get(key) !== 1 ||
        legacyNameCounts.get(key) !== 1
      ) {
        return [];
      }
      return [[key, { image, index }] as const];
    }),
  );
}

function categoriesForImage(
  legacy: TripImage | undefined,
  chapter: TripPhotoChapter,
  overrideCategories: ImageCategoryId[] | undefined,
) {
  const categories = new Set(
    (overrideCategories ?? legacy?.categories ?? []).filter(
      (category) => !TEMPORAL_CATEGORIES.has(category),
    ),
  );
  const chapterCategory = CHAPTER_CATEGORY[chapter];
  if (chapterCategory) {
    categories.add(chapterCategory);
  }

  return [...categories];
}

function generatedChapter(
  chapter: GeneratedTripImageChapter,
): TripPhotoChapter {
  return chapter;
}

export function resolveTripGallery(legacyImages: TripImage[]): TripImage[] {
  const legacyByName = buildLegacyLookup(legacyImages);
  const overrideById = new Map(
    tripPhotoOverrides.map((override) => [override.imageId, override]),
  );

  return generatedTripImages
    .map((generated, manifestIndex) => {
      const override = overrideById.get(generated.id);
      const duplicateIsVisible = generated.duplicateOf
        ? override?.hidden === false
        : true;
      if (
        generated.processingStatus !== "processed" ||
        !duplicateIsVisible ||
        override?.hidden === true
      ) {
        return undefined;
      }

      const legacyMatch = legacyByName.get(
        generated.originalFileName.toLocaleLowerCase("en-US"),
      );
      const legacy = legacyMatch?.image;
      const chapter =
        override?.chapter ??
        (legacy ? inferLegacyChapter(legacy) : undefined) ??
        generatedChapter(generated.automaticChapter);

      const image: TripImage = {
        id: generated.id,
        src: generated.optimizedSrc,
        thumbnailSrc: generated.thumbnailSrc,
        alt:
          override?.alt ??
          legacy?.alt ??
          `Ảnh chuyến đi Đà Lạt — ${generated.originalFileName}`,
        caption:
          override?.caption ?? legacy?.caption ?? generated.originalFileName,
        location: override?.location ?? legacy?.location,
        categories: categoriesForImage(
          legacy,
          chapter,
          override?.categories,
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
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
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
