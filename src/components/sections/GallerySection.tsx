"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type {
  GalleryCategory,
  GalleryCategoryCounts,
  GalleryCategoryId,
  SectionIntro,
  TripGalleryPage,
  TripImage,
} from "@/types/trip";
import { Lightbox } from "@/components/ui/Lightbox";
import { SafeImage } from "@/components/ui/SafeImage";

type GallerySectionProps = {
  initialImages: TripImage[];
  totalImages: number;
  categoryCounts: GalleryCategoryCounts;
  categories?: GalleryCategory[];
  intro?: SectionIntro;
};

const PAGE_SIZE = 24;

const DEFAULT_INTRO: SectionIntro = {
  eyebrow: "Album ảnh",
  title: "Một cuộn phim chưa muốn khép lại",
  description:
    "Những khoảnh khắc vụn vặt được giữ lại, từ sớm tinh mơ đến lúc thành phố lên đèn.",
};

const DEFAULT_CATEGORIES: GalleryCategory[] = [
  { id: "all", label: "Tất cả" },
  { id: "departure", label: "Đêm khởi hành" },
  { id: "joyful-day", label: "Ngày vui nhất" },
  { id: "food", label: "Ăn uống" },
  { id: "evening", label: "Buổi tối cùng nhau" },
  { id: "group", label: "Ảnh nhóm" },
  { id: "candid", label: "Ảnh chụp lén" },
  { id: "return", label: "Chuyến xe trở về" },
  { id: "unassigned", label: "Chưa phân loại" },
];

export function GallerySection({
  initialImages,
  totalImages,
  categoryCounts,
  categories,
  intro = DEFAULT_INTRO,
}: GallerySectionProps) {
  const availableCategories =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const [activeCategory, setActiveCategory] =
    useState<GalleryCategoryId>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [loadedImages, setLoadedImages] = useState(initialImages);
  const [activeTotal, setActiveTotal] = useState(totalImages);
  const [serverHasMore, setServerHasMore] = useState(
    initialImages.length < totalImages,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestControllerRef = useRef<AbortController | null>(null);

  const selectedCategory = availableCategories.some(
    (category) => category.id === activeCategory,
  )
    ? activeCategory
    : (availableCategories[0]?.id ?? "all");

  const currentTotal = activeTotal;
  const hasMore = serverHasMore && loadedImages.length < currentTotal;

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const fetchGalleryPage = useCallback(
    async (
      categoryId: GalleryCategoryId,
      offset: number,
      replace: boolean,
    ) => {
      requestControllerRef.current?.abort();
      const controller = new AbortController();
      requestControllerRef.current = controller;
      setIsLoading(true);
      setLoadError(null);

      try {
        const searchParams = new URLSearchParams({
          category: categoryId,
          offset: String(offset),
          limit: String(PAGE_SIZE),
        });
        const response = await fetch(`/api/trip-gallery?${searchParams}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Gallery request failed with ${response.status}`);
        }

        const page = (await response.json()) as TripGalleryPage;
        setLoadedImages((currentImages) =>
          replace ? page.images : [...currentImages, ...page.images],
        );
        setActiveTotal(page.total);
        setServerHasMore(page.hasMore);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setLoadError("Không thể tải thêm ảnh lúc này. Vui lòng thử lại.");
      } finally {
        if (requestControllerRef.current === controller) {
          requestControllerRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(
    () => () => {
      requestControllerRef.current?.abort();
    },
    [],
  );

  const selectCategory = (categoryId: GalleryCategoryId) => {
    if (categoryId === selectedCategory) {
      return;
    }

    requestControllerRef.current?.abort();
    setActiveCategory(categoryId);
    setSelectedIndex(null);
    setLoadError(null);

    if (categoryId === "all") {
      setLoadedImages(initialImages);
      setActiveTotal(totalImages);
      setServerHasMore(initialImages.length < totalImages);
      setIsLoading(false);
      return;
    }

    setLoadedImages([]);
    setActiveTotal(categoryCounts[categoryId] ?? 0);
    setServerHasMore((categoryCounts[categoryId] ?? 0) > 0);
    void fetchGalleryPage(categoryId, 0, true);
  };

  const loadMore = () => {
    if (isLoading || !hasMore) {
      return;
    }
    void fetchGalleryPage(selectedCategory, loadedImages.length, false);
  };

  return (
    <section
      id="gallery"
      className="gallery-section"
      aria-labelledby="gallery-title"
    >
      <div className="gallery-section__inner">
        <header className="gallery-section__header">
          <p className="gallery-section__eyebrow">{intro.eyebrow}</p>
          <h2 id="gallery-title" className="gallery-section__title">
            {intro.title}
          </h2>
          <p className="gallery-section__description">{intro.description}</p>
        </header>

        <div
          className="gallery-section__filters"
          role="group"
          aria-label="Lọc album ảnh"
        >
          {availableCategories.map((category) => {
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                className={`gallery-section__filter${
                  isActive ? " is-active" : ""
                }`}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectCategory(category.id)}
              >
                <span>{category.label}</span>
                <span
                  className="gallery-section__filter-count"
                  aria-hidden="true"
                >
                  {categoryCounts[category.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <p className="gallery-section__count" aria-live="polite">
          {isLoading && loadedImages.length === 0
            ? "Đang tải ảnh…"
            : `Đang hiển thị ${loadedImages.length} / ${currentTotal} ảnh`}
        </p>

        {loadedImages.length > 0 ? (
          <>
            <div className="gallery-section__grid">
              {loadedImages.map((image, index) => {
                const captionId = `gallery-caption-${image.id}`;

                return (
                  <figure key={image.id} className="gallery-card">
                    <button
                      className="gallery-card__button"
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`Mở ảnh: ${image.alt}`}
                      aria-describedby={captionId}
                      onClick={() => setSelectedIndex(index)}
                    >
                      <SafeImage
                        className="gallery-card__image"
                        src={image.thumbnailSrc ?? image.src}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        loading="lazy"
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        style={
                          image.objectPosition
                            ? { objectPosition: image.objectPosition }
                            : undefined
                        }
                      />
                      <span
                        className="gallery-card__open-cue"
                        aria-hidden="true"
                      >
                        Xem ảnh
                      </span>
                    </button>
                    <figcaption
                      id={captionId}
                      className="gallery-card__caption"
                    >
                      <span>{image.caption}</span>
                      {image.location ? (
                        <span className="gallery-card__location">
                          {image.location}
                        </span>
                      ) : null}
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {loadError ? (
              <p className="gallery-section__error" role="alert">
                {loadError}
              </p>
            ) : null}

            <div className="gallery-section__load-more">
              <button
                type="button"
                aria-busy={isLoading}
                aria-disabled={isLoading || !hasMore}
                onClick={loadMore}
              >
                {isLoading
                  ? "Đang tải…"
                  : hasMore
                    ? loadError
                      ? "Thử tải lại"
                      : "Xem thêm ảnh"
                    : "Đã xem hết ảnh"}
                <span aria-hidden="true">{hasMore ? "↓" : "✓"}</span>
              </button>
            </div>
          </>
        ) : isLoading ? (
          <div className="gallery-section__loading" role="status">
            <p>Đang mở album…</p>
          </div>
        ) : currentTotal === 0 ? (
          <div className="gallery-section__empty" role="status">
            <p>Chưa có ảnh trong danh mục này.</p>
            <button type="button" onClick={() => selectCategory("all")}>
              Xem tất cả ảnh
            </button>
          </div>
        ) : (
          <div className="gallery-section__empty" role="alert">
            <p>{loadError ?? "Không thể tải ảnh lúc này."}</p>
            <button
              type="button"
              onClick={() =>
                void fetchGalleryPage(selectedCategory, 0, true)
              }
            >
              Thử lại
            </button>
          </div>
        )}
      </div>

      {selectedIndex !== null && loadedImages[selectedIndex] ? (
        <Lightbox
          images={loadedImages}
          initialIndex={selectedIndex}
          onClose={closeLightbox}
        />
      ) : null}
    </section>
  );
}
