import type { SectionIntro, TripStatistic } from "@/types/trip";

import Container from "../layout/Container";
import { RevealGroup } from "../ui/RevealGroup";
import SectionHeading from "../ui/SectionHeading";

type StatisticsSectionProps = {
  intro: SectionIntro;
  statistics: TripStatistic[];
};

export default function StatisticsSection({
  intro,
  statistics,
}: StatisticsSectionProps) {
  return (
    <section
      className="statistics-section section-shell section-shell--forest"
      id="memories"
      aria-labelledby="statistics-title"
    >
      <Container>
        <SectionHeading
          eyebrow={intro.eyebrow}
          title={intro.title}
          description={intro.description}
          tone="light"
          align="center"
          titleId="statistics-title"
        />

        {statistics.length > 0 ? (
          <RevealGroup as="ul" className="statistics-section__grid" delay={100}>
            {statistics.map((statistic) => (
              <li className="statistic-card" key={statistic.id}>
                <strong className="statistic-card__value">{statistic.value}</strong>
                <span className="statistic-card__label">{statistic.label}</span>
                {statistic.detail ? (
                  <span className="statistic-card__detail">{statistic.detail}</span>
                ) : null}
              </li>
            ))}
          </RevealGroup>
        ) : (
          <div className="empty-state empty-state--dark statistics-section__empty">
            <p>Những con số đáng nhớ sẽ xuất hiện sau chuyến đi.</p>
          </div>
        )}
      </Container>
    </section>
  );
}
