import type { SectionIntro, TripMember } from "@/types/trip";

import Container from "../layout/Container";
import ImageCard from "../ui/ImageCard";
import { RevealGroup } from "../ui/RevealGroup";
import SectionHeading from "../ui/SectionHeading";

type MembersSectionProps = {
  intro: SectionIntro;
  members: TripMember[];
};

export default function MembersSection({ intro, members }: MembersSectionProps) {
  return (
    <section
      className="members-section section-shell section-shell--paper"
      id="members"
      aria-labelledby="members-title"
    >
      <Container>
        <SectionHeading
          eyebrow={intro.eyebrow}
          title={intro.title}
          description={intro.description}
          titleId="members-title"
        />

        {members.length > 0 ? (
          <RevealGroup className="members-section__grid" delay={120}>
            {members.map((member, index) => (
              <article className="member-card" key={member.id}>
                <span className="member-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <ImageCard
                  className="member-card__avatar"
                  src={member.avatar}
                  alt={`Ảnh đại diện của ${member.name}`}
                  aspect="square"
                  fallbackSrc="/images/placeholders/avatar.svg"
                  sizes="(max-width: 544px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                />
                <div className="member-card__content">
                  <div className="member-card__heading">
                    <h3>{member.name}</h3>
                    {member.nickname ? <p>{member.nickname}</p> : null}
                  </div>
                  <p className="member-card__role">{member.role}</p>
                  <blockquote className="member-card__quote">
                    <p>“{member.quote}”</p>
                  </blockquote>
                  {member.favoriteMoment ? (
                    <p className="member-card__favorite">
                      <span>Khoảnh khắc nhớ nhất</span>
                      {member.favoriteMoment}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </RevealGroup>
        ) : (
          <div className="empty-state members-section__empty">
            <p>Danh sách những người bạn đồng hành đang được bổ sung.</p>
          </div>
        )}
      </Container>
    </section>
  );
}
