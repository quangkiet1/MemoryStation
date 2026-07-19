import type {
  SectionIntro,
  TripDay,
  TripDeparture,
  TripImage,
} from "@/types/trip";
import { formatVietnameseDate } from "@/utils/date";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import ImageCard from "../ui/ImageCard";
import SectionHeading from "../ui/SectionHeading";

type JourneyOverviewProps = {
  intro: SectionIntro;
  departure: TripDeparture;
  days: TripDay[];
};

type OverviewItem = {
  id: string;
  label: string;
  dateTime: string;
  title: string;
  description: string;
  actionLabel: string;
  image: TripImage;
};

export default function JourneyOverview({
  intro,
  departure,
  days,
}: JourneyOverviewProps) {
  const overnightLabel = departure.schedule[2]?.time?.toLocaleLowerCase("vi-VN");
  const items: OverviewItem[] = [
    {
      id: departure.id,
      label: departure.label,
      dateTime: departure.date,
      title: `${departure.time} lên xe đi Đà Lạt`,
      description: `Di chuyển ${overnightLabel ?? "trong đêm"}`,
      actionLabel: "Xem đêm khởi hành",
      image: departure.coverImage,
    },
    ...days.map((day) => ({
      id: day.id,
      label: `DAY ${String(day.dayNumber).padStart(2, "0")}`,
      dateTime: day.dateTime,
      title: day.shortTitle,
      description: day.overviewDescription,
      actionLabel: `Xem ngày ${String(day.dayNumber).padStart(2, "0")}`,
      image: day.coverImage,
    })),
  ];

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
                    {formatVietnameseDate(item.dateTime)}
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
