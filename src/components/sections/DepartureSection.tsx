import type { TripChapter } from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ImageCard from "../ui/ImageCard";

type DepartureSectionProps = {
  chapter: TripChapter;
};

const CLOCK_TIME_PATTERN = /^\d{2}:\d{2}$/;

export default function DepartureSection({
  chapter,
}: DepartureSectionProps) {
  const titleId = `${chapter.id}-title`;
  const descriptionParagraphs = chapter.description
    .split(/\n\s*\n/)
    .filter(Boolean);
  const schedule = chapter.schedule ?? [];

  return (
    <section
      className="departure-section section-shell"
      id={chapter.id}
      aria-labelledby={titleId}
    >
      <Container>
        <header className="departure-section__header">
          <div>
            <p className="departure-section__label">{chapter.label}</p>
            <p className="departure-section__chapter-title">
              {chapter.shortTitle}
            </p>
          </div>
          <time
            className="departure-section__date"
            dateTime={chapter.date}
          >
            {[chapter.timeLabel, formatVietnameseDate(chapter.date)]
              .filter(Boolean)
              .join(" · ")}
          </time>
        </header>

        <div className="departure-section__story">
          <ImageCard
            className="departure-section__cover"
            src={chapter.coverImage.src}
            alt={chapter.coverImage.alt}
            caption={chapter.coverImage.caption}
            location={chapter.coverImage.location}
            objectPosition={chapter.coverImage.objectPosition}
            aspect="landscape"
            sizes="(max-width: 900px) 100vw, 52vw"
          />

          <div className="departure-section__copy">
            <h2 className="departure-section__title" id={titleId}>
              {chapter.title}
            </h2>
            <div className="departure-section__description">
              {descriptionParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="departure-section__timeline-card">
          <h3>Dòng thời gian chương mở đầu</h3>
          <ol className="timeline-list departure-section__timeline">
            {schedule.map((item) => {
              const hasPreciseTime = Boolean(
                item.time && CLOCK_TIME_PATTERN.test(item.time),
              );

              return (
                <li className="timeline-list__item" key={item.id}>
                  {item.time ? (
                    hasPreciseTime ? (
                      <time
                        className="timeline-list__time"
                        dateTime={`${chapter.date}T${item.time}`}
                      >
                        {item.time}
                      </time>
                    ) : (
                      <span className="timeline-list__time">{item.time}</span>
                    )
                  ) : null}
                  <div className="timeline-list__content">
                    <h4>{item.activity}</h4>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
