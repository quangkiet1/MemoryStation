import { createHash } from "node:crypto";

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
import {
  resolveCloudinaryGallery,
} from "@/data/trip-gallery-cloudinary";
import { tripData } from "@/data/trip";
import type { GalleryCategoryCounts, TripImage } from "@/types/trip";

const GALLERY_PAGE_SIZE = 24;

function getGalleryCategoryCounts(gallery: TripImage[]): GalleryCategoryCounts {
  const counts: GalleryCategoryCounts = {
    all: gallery.length,
  };

  for (const image of gallery) {
    for (const categoryId of new Set(image.categories)) {
      counts[categoryId] = (counts[categoryId] ?? 0) + 1;
    }
  }

  return counts;
}

function getGalleryRevision(gallery: TripImage[]) {
  const hash = createHash("sha256");

  for (const image of gallery) {
    hash.update(
      JSON.stringify([
        image.id,
        image.src,
        image.thumbnailSrc,
        image.alt,
        image.caption,
        image.location,
        image.categories,
        image.objectPosition,
      ]),
    );
  }

  return hash.digest("hex").slice(0, 16);
}

export default async function Home() {
  const [departureChapter, ...remainingChapters] = tripData.chapters;

  // Đọc gallery từ Cloudinary manifest (public/data/trip-images.json).
  // Nếu chưa chạy npm run photos:upload, trả về mảng rỗng — không crash.
  const cloudinaryGallery = await resolveCloudinaryGallery(tripData.gallery);
  const gallery =
    cloudinaryGallery.length > 0 ? cloudinaryGallery : tripData.gallery;

  const initialGalleryImages = gallery.slice(0, GALLERY_PAGE_SIZE);
  const galleryCategoryCounts = getGalleryCategoryCounts(gallery);
  const galleryRevision = getGalleryRevision(gallery);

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
            chapters={tripData.chapters}
            intro={tripData.journeyOverview}
          />
        </Reveal>

        {departureChapter ? (
          <Reveal>
            <DepartureSection chapter={departureChapter} />
          </Reveal>
        ) : null}

        {remainingChapters.map((chapter) => (
          <Reveal key={chapter.id}>
            <DaySection chapter={chapter} />
          </Reveal>
        ))}

        <Reveal>
          <JourneyMapSection route={tripData.route} />
        </Reveal>

        <GallerySection
          key={galleryRevision}
          categories={tripData.galleryCategories}
          categoryCounts={galleryCategoryCounts}
          initialImages={initialGalleryImages}
          intro={tripData.gallerySection}
          totalImages={gallery.length}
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
