import Footer from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import ClosingSection from "@/components/sections/ClosingSection";
import DaySection from "@/components/sections/DaySection";
import DepartureSection from "@/components/sections/DepartureSection";
import { GallerySection } from "@/components/sections/GallerySection";
import HeroSection from "@/components/sections/HeroSection";
import IntroductionSection from "@/components/sections/IntroductionSection";
import JourneyMapSection from "@/components/sections/JourneyMapSection";
import JourneyOverview from "@/components/sections/JourneyOverview";
import LetterSection from "@/components/sections/LetterSection";
import MembersSection from "@/components/sections/MembersSection";
import StatisticsSection from "@/components/sections/StatisticsSection";
import VideoSection from "@/components/sections/VideoSection";
import { Reveal } from "@/components/ui/Reveal";
import { tripData } from "@/data/trip";

export default function Home() {
  return (
    <>
      <Header siteName={tripData.siteName} navigation={tripData.navigation} />

      <main id="main-content">
        <HeroSection trip={tripData} />

        <Reveal>
          <IntroductionSection introduction={tripData.introduction} />
        </Reveal>

        <Reveal>
          <JourneyOverview
            departure={tripData.departure}
            intro={tripData.journeyOverview}
            days={tripData.days}
          />
        </Reveal>

        <Reveal>
          <DepartureSection departure={tripData.departure} />
        </Reveal>

        {tripData.days.map((day) => (
          <Reveal key={day.id}>
            <DaySection day={day} />
          </Reveal>
        ))}

        <Reveal>
          <JourneyMapSection route={tripData.route} />
        </Reveal>

        <GallerySection
          categories={tripData.galleryCategories}
          images={tripData.gallery}
          intro={tripData.gallerySection}
        />

        <Reveal>
          <MembersSection
            intro={tripData.membersSection}
            members={tripData.members}
          />
        </Reveal>

        <Reveal>
          <StatisticsSection
            intro={tripData.statisticsSection}
            statistics={tripData.statistics}
          />
        </Reveal>

        <Reveal>
          <VideoSection video={tripData.video} />
        </Reveal>

        <Reveal>
          <LetterSection letter={tripData.letter} />
        </Reveal>

        <Reveal>
          <ClosingSection closing={tripData.closing} />
        </Reveal>
      </main>

      <Footer
        dateRangeLabel={tripData.dateRangeLabel}
        footer={tripData.footer}
        siteName={tripData.siteName}
      />
    </>
  );
}
