import type { TripData } from "@/types/trip";
import {
  formatVietnameseDateRange,
  formatVietnameseShortDate,
} from "@/utils/date";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import { SafeImage } from "../ui/SafeImage";

type HeroSectionProps = {
  trip: TripData;
};

const HERO_FALLBACK = "/images/placeholders/landscape.svg";

export default function HeroSection({ trip }: HeroSectionProps) {
  const { hero } = trip;
  const heroImage = hero.image.src.trim() || trip.heroImage.trim() || HERO_FALLBACK;
  const tripDateRange = formatVietnameseDateRange(
    trip.startDate,
    trip.endDate,
    ".",
  );
  const overnightCount = trip.totalCalendarDays - trip.totalTripDays;
  const tripFacts = [
    `${String(overnightCount).padStart(2, "0")} đêm khởi hành`,
    `${String(trip.totalTripDays).padStart(2, "0")} ngày Đà Lạt`,
    `${trip.totalPeople} thành viên`,
  ];

  return (
    <section className="hero-section" id="top" aria-labelledby="hero-title">
      <SafeImage
        className="hero-section__image"
        src={heroImage}
        fallbackSrc={HERO_FALLBACK}
        alt={hero.image.alt}
        fill
        preload
        sizes="100vw"
        style={{ objectPosition: hero.image.objectPosition ?? "center" }}
      />
      <div className="hero-section__overlay" aria-hidden="true" />

      <Container className="hero-section__container" size="wide">
        <div className="hero-section__content">
          <p className="hero-section__eyebrow">
            {hero.eyebrow} · {tripDateRange}
          </p>
          <h1 className="hero-section__title" id="hero-title" tabIndex={-1}>
            {hero.title}
          </h1>
          <p className="hero-section__subtitle">{hero.subtitle}</p>
          <p className="hero-section__description">
            Khởi hành lúc{" "}
            <time dateTime={`${trip.departureDate}T${trip.departureTime}`}>
              {trip.departureTime} ngày{" "}
              {formatVietnameseShortDate(trip.departureDate)}
            </time>{" "}
            · Đến Đà Lạt vào{" "}
            <time dateTime={trip.arrivalDate}>
              {trip.arrivalPeriod.toLocaleLowerCase("vi-VN")} {formatVietnameseShortDate(trip.arrivalDate)}
            </time>
          </p>

          <p className="hero-section__facts" aria-label="Tóm tắt chuyến đi">
            {tripFacts.join(" · ")}
          </p>

          <div className="hero-section__actions">
            <ButtonLink href={hero.primaryAction.href} variant="light">
              {hero.primaryAction.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryAction.href} variant="secondary">
              {hero.secondaryAction.label}
            </ButtonLink>
          </div>
        </div>

        <a className="hero-section__scroll-cue" href="#introduction">
          <span>Cuộn để khám phá</span>
          <span aria-hidden="true">↓</span>
        </a>
      </Container>
    </section>
  );
}
