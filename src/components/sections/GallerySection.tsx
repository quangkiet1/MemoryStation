"use client";

import { useCallback, useMemo, useState } from "react";

import type {
  GalleryCategory,
  GalleryCategoryId,
  SectionIntro,
  TripImage,
} from "@/types/trip";
import { Lightbox } from "@/components/ui/Lightbox";
import { SafeImage } from "@/components/ui/SafeImage";

type GallerySectionProps = {
  images: TripImage[];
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
  images,
  categories,
  intro = DEFAULT_INTRO,
}: GallerySectionProps) {
  const availableCategories =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const [activeCategory, setActiveCategory] =
    useState<GalleryCategoryId>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const selectedCategory = availableCategories.some(
    (category) => category.id === activeCategory,
  )
    ? activeCategory
    : (availableCategories[0]?.id ?? "all");

  const filteredImages = useMemo(() => {
    if (selectedCategory === "all") {
      return images;
    }

    return images.filter((image) =>
      image.categories.includes(selectedCategory),
    );
  }, [images, selectedCategory]);

  const visibleImages = useMemo(
    () => filteredImages.slice(0, visibleCount),
    [filteredImages, visibleCount],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<GalleryCategoryId, number>([
      ["all", images.length],
    ]);
    for (const image of images) {
      for (const categoryId of new Set(image.categories)) {
        counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [images]);

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const selectCategory = (categoryId: GalleryCategoryId) => {
    setActiveCategory(categoryId);
    setSelectedIndex(null);
    setVisibleCount(PAGE_SIZE);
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
                  {categoryCounts.get(category.id) ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <p className="gallery-section__count" aria-live="polite">
          Đang hiển thị {visibleImages.length} / {filteredImages.length} ảnh
        </p>

        {filteredImages.length > 0 ? (
          <>
            <div className="gallery-section__grid">
              {visibleImages.map((image, index) => {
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

            {visibleImages.length < filteredImages.length ? (
              <div className="gallery-section__load-more">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) =>
                      Math.min(count + PAGE_SIZE, filteredImages.length),
                    )
                  }
                >
                  Xem thêm ảnh
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="gallery-section__empty" role="status">
            <p>Chưa có ảnh trong danh mục này.</p>
            <button type="button" onClick={() => selectCategory("all")}>
              Xem tất cả ảnh
            </button>
          </div>
        )}
      </div>

      {selectedIndex !== null && filteredImages[selectedIndex] ? (
        <Lightbox
          images={filteredImages}
          initialIndex={selectedIndex}
          onClose={closeLightbox}
        />
      ) : null}
    </section>
  );
}
