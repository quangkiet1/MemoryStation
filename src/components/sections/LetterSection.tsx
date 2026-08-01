import type { LetterContent } from "@/types/trip";

import Container from "../layout/Container";
import SectionHeading from "../ui/SectionHeading";

type LetterSectionProps = {
  letter: LetterContent;
};

function renderLetterParagraph(paragraph: string) {
  const parts = paragraph.split("**");

  return parts.map((part, index) =>
    index % 2 === 1 ? <strong key={`${part}-${index}`}>{part}</strong> : part,
  );
}

export default function LetterSection({ letter }: LetterSectionProps) {
  return (
    <section
      className="letter-section section-shell section-shell--paper"
      id="letter"
      aria-labelledby="letter-title"
    >
      <Container size="narrow">
        <article className="letter-section__paper">
          <SectionHeading
            eyebrow={letter.eyebrow}
            title={letter.title}
            align="center"
            titleId="letter-title"
          />
          <div className="letter-section__body">
            {letter.paragraphs.length > 0 ? (
              letter.paragraphs.map((paragraph) => (
                <p key={paragraph}>{renderLetterParagraph(paragraph)}</p>
              ))
            ) : (
              <p>Lá thư này đang đợi một câu chuyện để bắt đầu.</p>
            )}
          </div>
          {letter.signature ? (
            <p className="letter-section__signature">{letter.signature}</p>
          ) : null}
        </article>
      </Container>
    </section>
  );
}
