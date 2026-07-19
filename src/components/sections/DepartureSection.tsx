import type { TripDeparture } from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ImageCard from "../ui/ImageCard";

type DepartureSectionProps = {
  departure: TripDeparture;
};

const CLOCK_TIME_PATTERN = /^\d{2}:\d{2}$/;

export default function DepartureSection({
  departure,
}: DepartureSectionProps) {
  const titleId = `${departure.id}-title`;
  const descriptionParagraphs = departure.description
    .split(/\n\s*\n/)
    .filter(Boolean);

  return (
    <section
      className="departure-section section-shell"
      id={departure.id}
      aria-labelledby={titleId}
    >
      <Container>
        <header className="departure-section__header">
          <p className="departure-section__label">{departure.label}</p>
          <time
            className="departure-section__date"
            dateTime={`${departure.date}T${departure.time}`}
          >
            {departure.time} · {formatVietnameseDate(departure.date)}
          </time>
        </header>

        <div className="departure-section__story">
          <ImageCard
            className="departure-section__cover"
            src={departure.coverImage.src}
            alt={departure.coverImage.alt}
            caption={departure.coverImage.caption}
            location={departure.coverImage.location}
            objectPosition={departure.coverImage.objectPosition}
            aspect="landscape"
            sizes="(max-width: 900px) 100vw, 52vw"
          />

          <div className="departure-section__copy">
            <h2 className="departure-section__title" id={titleId}>
              {departure.title}
            </h2>
            <div className="departure-section__description">
              {descriptionParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="departure-section__timeline-card">
          <h3>Dòng thời gian đêm khởi hành</h3>
          <ol className="timeline-list departure-section__timeline">
            {departure.schedule.map((item) => {
              const hasPreciseTime = Boolean(
                item.time && CLOCK_TIME_PATTERN.test(item.time),
              );

              return (
                <li className="timeline-list__item" key={`${item.time}-${item.activity}`}>
                  {item.time ? (
                    hasPreciseTime ? (
                      <time
                        className="timeline-list__time"
                        dateTime={`${departure.date}T${item.time}`}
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
