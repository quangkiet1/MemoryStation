import type { TripData } from "@/types/trip";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import { RevealGroup } from "../ui/RevealGroup";
import { SafeImage } from "../ui/SafeImage";

type HeroSectionProps = {
  trip: TripData;
};

const HERO_FALLBACK = "/images/placeholders/landscape.svg";

export default function HeroSection({ trip }: HeroSectionProps) {
  const { hero } = trip;
  const heroImage = hero.image.src.trim() || trip.heroImage.trim() || HERO_FALLBACK;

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
        <RevealGroup className="hero-section__content" delay={100}>
          <p className="hero-section__eyebrow">{hero.eyebrow}</p>
          <h1 className="hero-section__title" id="hero-title" tabIndex={-1}>
            {hero.title}
          </h1>
          <p className="hero-section__subtitle">{hero.subtitle}</p>
          <p className="hero-section__date">{hero.dateLabel}</p>
          <p className="hero-section__plan-note">{hero.planNote}</p>
          <p className="hero-section__description">{hero.description}</p>

          <p className="hero-section__facts">
            <span className="hero-section__facts-full">{hero.facts}</span>
            <span className="hero-section__facts-compact">
              {hero.compactFacts}
            </span>
          </p>

          <div className="hero-section__actions">
            <ButtonLink href={hero.primaryAction.href} variant="light">
              {hero.primaryAction.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryAction.href} variant="secondary">
              {hero.secondaryAction.label}
            </ButtonLink>
          </div>
        </RevealGroup>

        <a className="hero-section__scroll-cue" href="#journey">
          <span>Cuộn để khám phá</span>
          <span className="hero-scroll-prompt" aria-hidden="true">
            ↓
          </span>
        </a>
      </Container>
    </section>
  );
}
