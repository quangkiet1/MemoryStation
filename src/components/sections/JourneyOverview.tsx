import type {
  SectionIntro,
  TripChapter,
  TripImage,
} from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import ImageCard from "../ui/ImageCard";
import SectionHeading from "../ui/SectionHeading";

type JourneyOverviewProps = {
  intro: SectionIntro;
  chapters: TripChapter[];
};

type OverviewItem = {
  id: string;
  label: string;
  dateTime: string;
  dateLabel: string;
  title: string;
  description: string;
  actionLabel: string;
  image: TripImage;
};

export default function JourneyOverview({
  intro,
  chapters,
}: JourneyOverviewProps) {
  const items: OverviewItem[] = [...chapters]
    .sort((first, second) => first.order - second.order)
    .map((chapter) => ({
      id: chapter.id,
      label: chapter.label,
      dateTime: chapter.date,
      dateLabel: [chapter.timeLabel, formatVietnameseDate(chapter.date)]
        .filter(Boolean)
        .join(" · "),
      title: chapter.shortTitle,
      description: chapter.overviewDescription,
      actionLabel: `Xem chương ${String(chapter.order).padStart(2, "0")}`,
      image: chapter.coverImage,
    }));

  return (
    <section
      className="journey-overview section-shell"
      id="journey"
      aria-labelledby="journey-overview-title"
    >
      <Container>
        <SectionHeading
          eyebrow={intro.eyebrow}
          title={intro.title}
          description={intro.description}
          titleId="journey-overview-title"
        />

        {items.length > 0 ? (
          <div className="journey-overview__track">
            {items.map((item) => (
              <article className="journey-card" key={item.id}>
                <ImageCard
                  className="journey-card__image"
                  src={item.image.src}
                  alt={item.image.alt}
                  objectPosition={item.image.objectPosition}
                  aspect="portrait"
                  sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 25vw"
                />
                <div className="journey-card__content">
                  <p className="journey-card__day">{item.label}</p>
                  <time className="journey-card__date" dateTime={item.dateTime}>
                    {item.dateLabel}
                  </time>
                  <h3 className="journey-card__title">{item.title}</h3>
                  {item.description ? (
                    <p className="journey-card__description">
                      {item.description}
                    </p>
                  ) : null}
                  <ButtonLink
                    className="journey-card__link"
                    href={`#${item.id}`}
                    variant="text"
                    showArrow
                  >
                    {item.actionLabel}
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state journey-overview__empty">
            <p>Hành trình đang được viết tiếp.</p>
          </div>
        )}
      </Container>
    </section>
  );
}
