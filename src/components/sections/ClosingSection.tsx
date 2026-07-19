import type { ClosingContent } from "@/types/trip";

import Container from "../layout/Container";
import ButtonLink from "../ui/ButtonLink";
import { SafeImage } from "../ui/SafeImage";

type ClosingSectionProps = {
  closing: ClosingContent;
};

const CLOSING_FALLBACK = "/images/placeholders/landscape.svg";

export default function ClosingSection({ closing }: ClosingSectionProps) {
  const imageSource = closing.image.src.trim() || CLOSING_FALLBACK;

  return (
    <section
      className="closing-section"
      id="closing"
      aria-labelledby="closing-title"
    >
      <SafeImage
        className="closing-section__image"
        src={imageSource}
        fallbackSrc={CLOSING_FALLBACK}
        alt={closing.image.alt}
        fill
        sizes="100vw"
        style={{ objectPosition: closing.image.objectPosition ?? "center" }}
      />
      <div className="closing-section__overlay" aria-hidden="true" />

      <Container className="closing-section__content">
        <p className="closing-section__eyebrow">{closing.eyebrow}</p>
        <h2 className="closing-section__title" id="closing-title">
          {closing.title}
        </h2>
        <p className="closing-section__description">{closing.description}</p>

        {closing.actions.length > 0 ? (
          <div className="closing-section__actions">
            {closing.actions.map((action, actionIndex) => (
              <ButtonLink
                href={action.href}
                key={`${action.href}-${action.label}`}
                variant={actionIndex === 0 ? "light" : "secondary"}
              >
                {action.label}
              </ButtonLink>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
