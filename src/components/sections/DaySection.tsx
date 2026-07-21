import type { TripChapter } from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import ImageCard from "../ui/ImageCard";

type DaySectionProps = {
  chapter: TripChapter;
  reversed?: boolean;
};

export default function DaySection({ chapter, reversed }: DaySectionProps) {
  const isReversed = reversed ?? chapter.order % 2 === 0;
  const titleId = `${chapter.id}-title`;
  const descriptionParagraphs = chapter.description
    .split(/\n\s*\n/)
    .filter(Boolean);
  const schedule = chapter.schedule ?? [];

  return (
    <section
      className={`day-section day-section--${chapter.mood} section-shell ${
        isReversed ? "day-section--reversed" : ""
      }`}
      id={chapter.id}
      aria-labelledby={titleId}
    >
      <Container>
        <header className="day-section__header">
          <div>
            <p className="day-section__number">
              {chapter.label}
            </p>
            <p className="day-section__chapter-title">{chapter.shortTitle}</p>
            <time className="day-section__date" dateTime={chapter.date}>
              {[chapter.timeLabel, formatVietnameseDate(chapter.date)]
                .filter(Boolean)
                .join(" · ")}
            </time>
          </div>
          <span className="day-section__rule" aria-hidden="true" />
        </header>

        <div className="day-section__story">
          <ImageCard
            className="day-section__cover"
            src={chapter.coverImage.src}
            alt={chapter.coverImage.alt}
            caption={chapter.coverImage.caption}
            location={chapter.coverImage.location}
            objectPosition={chapter.coverImage.objectPosition}
            aspect="landscape"
            sizes="(max-width: 900px) 100vw, 55vw"
          />

          <div className="day-section__copy">
            <h2 className="day-section__title" id={titleId}>
              {chapter.title}
            </h2>
            <div className="day-section__introduction">
              {descriptionParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {chapter.details && chapter.details.length > 0 ? (
              <dl className="day-section__meta">
                {chapter.details.map((item) => (
                  <div className="day-section__meta-item" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>

        {schedule.length > 0 || chapter.quote ? (
          <div
            className={`day-section__details${
              schedule.length === 0 ? " day-section__details--quote-only" : ""
            }`}
          >
            {schedule.length > 0 ? (
              <div className="day-section__timeline">
                <h3>Dòng thời gian</h3>
              <ol className="timeline-list">
                {schedule.map((item) => {
                  const displayTime = item.time ?? "";
                  const hasActivity = Boolean(item.activity);
                  const hasDisplayTime = Boolean(displayTime);
                  const itemClasses = [
                    "timeline-list__item",
                    item.time ? "timeline-list__item--text-label" : "",
                    hasDisplayTime ? "" : "timeline-list__item--without-time",
                    hasActivity ? "" : "timeline-list__item--label-only",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li className={itemClasses} key={item.id}>
                      {hasActivity && hasDisplayTime ? (
                        <span className="timeline-list__time">{displayTime}</span>
                      ) : null}
                      <div
                        className={`timeline-list__content${
                          hasActivity
                            ? hasDisplayTime
                              ? ""
                              : " timeline-list__content--without-time"
                            : " timeline-list__content--label-only"
                        }`}
                      >
                        <h4>{item.activity ?? displayTime}</h4>
                        {item.location ? <p>{item.location}</p> : null}
                        {item.description ? (
                          <p className="timeline-list__description">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
                </ol>
              </div>
            ) : null}

            {chapter.quote ? (
              <blockquote className="day-section__quote">
                <span aria-hidden="true">“</span>
                <p>{chapter.quote}</p>
              </blockquote>
            ) : null}
          </div>
        ) : null}

        {chapter.galleryImages.length > 0 ? (
          <>
            <div className="day-section__gallery-header">
              <h3>Vài khung hình của chương</h3>
              <ButtonLink href="#gallery" variant="text" showArrow>
                Xem toàn bộ ảnh
              </ButtonLink>
            </div>

            <div
              className="day-section__gallery"
              role="region"
              aria-label={`Ảnh nổi bật của ${chapter.shortTitle.toLocaleLowerCase("vi-VN")}`}
              tabIndex={0}
            >
              {chapter.galleryImages.slice(0, 4).map((image) => (
                <ImageCard
                  key={image.id}
                  className="day-section__gallery-item"
                  src={image.src}
                  alt={image.alt}
                  caption={image.caption}
                  objectPosition={image.objectPosition}
                  aspect={image.width < image.height ? "portrait" : "landscape"}
                  sizes="(max-width: 640px) 72vw, (max-width: 1024px) 40vw, 25vw"
                />
              ))}
            </div>
          </>
        ) : null}
      </Container>
    </section>
  );
}
