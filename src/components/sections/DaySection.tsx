import type { TripDay } from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import ImageCard from "../ui/ImageCard";

type DaySectionProps = {
  day: TripDay;
  reversed?: boolean;
};

const dayMeta = (day: TripDay) => [
  { label: "Thời tiết", value: day.weather },
  { label: "Tâm trạng", value: day.mood },
  { label: "Món nhớ nhất", value: day.favoriteFood },
  { label: "Khoảnh khắc", value: day.favoriteMoment },
];

export default function DaySection({ day, reversed }: DaySectionProps) {
  const isReversed = reversed ?? day.dayNumber % 2 === 0;
  const titleId = `${day.id}-title`;
  const introductionParagraphs = day.introduction
    .split(/\n\s*\n/)
    .filter(Boolean);

  return (
    <section
      className={`day-section section-shell ${
        isReversed ? "day-section--reversed" : ""
      }`}
      id={day.id}
      aria-labelledby={titleId}
    >
      <Container>
        <header className="day-section__header">
          <div>
            <p className="day-section__number">
              Day {String(day.dayNumber).padStart(2, "0")}
            </p>
            <time className="day-section__date" dateTime={day.dateTime}>
              {formatVietnameseDate(day.dateTime)}
            </time>
          </div>
          <span className="day-section__rule" aria-hidden="true" />
        </header>

        <div className="day-section__story">
          <ImageCard
            className="day-section__cover"
            src={day.coverImage.src}
            alt={day.coverImage.alt}
            caption={day.coverImage.caption}
            location={day.coverImage.location}
            objectPosition={day.coverImage.objectPosition}
            aspect="landscape"
            sizes="(max-width: 900px) 100vw, 55vw"
          />

          <div className="day-section__copy">
            <h2 className="day-section__title" id={titleId}>
              {day.title}
            </h2>
            <div className="day-section__introduction">
              {introductionParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <dl className="day-section__meta">
              {dayMeta(day).map((item) => (
                <div className="day-section__meta-item" key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value || "Chưa ghi lại"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="day-section__details">
          <div className="day-section__timeline">
            <h3>Lịch trình trong ngày</h3>
            {day.schedule.length > 0 ? (
              <ol className="timeline-list">
                {day.schedule.map((item) => {
                  const displayTime = item.timeLabel ?? item.time ?? "";
                  const hasActivity = Boolean(item.activity);
                  const hasDisplayTime = Boolean(displayTime);
                  const itemClasses = [
                    "timeline-list__item",
                    item.timeLabel ? "timeline-list__item--text-label" : "",
                    hasDisplayTime ? "" : "timeline-list__item--without-time",
                    hasActivity ? "" : "timeline-list__item--label-only",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li className={itemClasses} key={item.id}>
                      {hasActivity && hasDisplayTime ? (
                        item.time ? (
                          <time className="timeline-list__time" dateTime={item.time}>
                            {displayTime}
                          </time>
                        ) : (
                          <span className="timeline-list__time">{displayTime}</span>
                        )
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
            ) : (
              <p className="empty-state empty-state--compact">
                Chưa có mốc thời gian cho ngày này.
              </p>
            )}
          </div>

          <blockquote className="day-section__quote">
            <span aria-hidden="true">“</span>
            <p>{day.quote || "Một ngày đáng nhớ, theo cách rất riêng."}</p>
          </blockquote>
        </div>

        <div className="day-section__gallery-header">
          <h3>Vài khung hình của ngày</h3>
          <ButtonLink href="#gallery" variant="text" showArrow>
            Xem toàn bộ ảnh
          </ButtonLink>
        </div>

        {day.galleryImages.length > 0 ? (
          <div
            className="day-section__gallery"
            role="region"
            aria-label={`Ảnh nổi bật của ngày ${day.dayNumber}`}
            tabIndex={0}
          >
            {day.galleryImages.slice(0, 4).map((image) => (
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
        ) : (
          <p className="empty-state">Album của ngày này đang chờ được lấp đầy.</p>
        )}
      </Container>
    </section>
  );
}
