import type { IntroductionContent } from "@/types/trip";

import Container from "../layout/Container";
import ImageCard from "../ui/ImageCard";
import SectionHeading from "../ui/SectionHeading";

type IntroductionSectionProps = {
  introduction: IntroductionContent;
};

export default function IntroductionSection({
  introduction,
}: IntroductionSectionProps) {
  return (
    <section
      className="introduction-section section-shell section-shell--paper"
      id="introduction"
      aria-labelledby="introduction-title"
    >
      <Container className="introduction-section__layout">
        <div className="introduction-section__copy">
          <SectionHeading
            eyebrow={introduction.eyebrow}
            title={introduction.title}
            titleId="introduction-title"
          />

          <div className="introduction-section__body">
            {introduction.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="introduction-section__date">{introduction.dateLabel}</p>
        </div>

        {introduction.images.length > 0 ? (
          <div className="introduction-section__images">
            {introduction.images.map((image, imageIndex) => (
              <ImageCard
                key={image.id}
                className={`introduction-section__image introduction-section__image--${
                  imageIndex + 1
                }`}
                src={image.src}
                alt={image.alt}
                caption={image.caption}
                location={image.location}
                date={image.date}
                objectPosition={image.objectPosition}
                aspect={image.width < image.height ? "portrait" : "landscape"}
                sizes="(max-width: 768px) 100vw, 32vw"
              />
            ))}
          </div>
        ) : (
          <div className="empty-state introduction-section__empty">
            <p>Những khung hình mở đầu sẽ sớm xuất hiện ở đây.</p>
          </div>
        )}
      </Container>
    </section>
  );
}
