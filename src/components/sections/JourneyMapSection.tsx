import type { RouteContent } from "@/types/trip";

import Container from "../layout/Container";
import SectionHeading from "../ui/SectionHeading";

type JourneyMapSectionProps = {
  route: RouteContent;
};

export default function JourneyMapSection({ route }: JourneyMapSectionProps) {
  const orderedPoints = [...route.points].sort((a, b) => a.order - b.order);

  return (
    <section
      className="journey-map section-shell section-shell--forest"
      id="route"
      aria-labelledby="journey-map-title"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={route.eyebrow}
          title={route.title}
          description={route.description}
          tone="light"
          titleId="journey-map-title"
        />

        {orderedPoints.length > 0 ? (
          <ol className="journey-map__route">
            {orderedPoints.map((point) => (
              <li className="journey-map__stop" key={point.id}>
                <div className="journey-map__marker" aria-hidden="true">
                  {String(point.order).padStart(2, "0")}
                </div>
                <div className="journey-map__stop-content">
                  <p className="journey-map__day">{point.dayLabel}</p>
                  <h3>{point.name}</h3>
                  {point.description ? <p>{point.description}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="empty-state empty-state--dark journey-map__empty">
            <p>Dấu chân hành trình sẽ được đánh dấu tại đây.</p>
          </div>
        )}
      </Container>
    </section>
  );
}
