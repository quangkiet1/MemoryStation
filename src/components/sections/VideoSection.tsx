import type { VideoContent } from "@/types/trip";

import Container from "../layout/Container";
import ImageCard from "../ui/ImageCard";
import SectionHeading from "../ui/SectionHeading";

type VideoSectionProps = {
  video: VideoContent;
};

const VIDEO_POSTER_FALLBACK = "/images/placeholders/landscape.svg";

export default function VideoSection({ video }: VideoSectionProps) {
  const videoSource = video.src?.trim();
  const posterSource = video.poster.src.trim() || VIDEO_POSTER_FALLBACK;

  return (
    <section
      className="video-section section-shell"
      id="video"
      aria-labelledby="video-title"
    >
      <Container>
        <SectionHeading
          eyebrow={video.eyebrow}
          title={video.title}
          description={video.description}
          titleId="video-title"
        />

        <div className="video-section__frame">
          {videoSource ? (
            <video
              className="video-section__video"
              controls
              playsInline
              preload="none"
              poster={posterSource}
              aria-label={video.title}
            >
              <source src={videoSource} />
              {video.captionsSrc ? (
                <track
                  default
                  kind="captions"
                  label="Phụ đề tiếng Việt"
                  src={video.captionsSrc}
                  srcLang="vi"
                />
              ) : null}
              Trình duyệt của bạn chưa hỗ trợ phát video này.
            </video>
          ) : (
            <div className="video-section__placeholder">
              <ImageCard
                className="video-section__poster"
                src={posterSource}
                alt={video.poster.alt}
                objectPosition={video.poster.objectPosition}
                aspect="cinematic"
                sizes="(max-width: 768px) 100vw, 80vw"
              />
              <div className="video-section__placeholder-overlay">
                <span className="video-section__play" aria-hidden="true">
                  ▶
                </span>
                <p>{video.emptyMessage}</p>
              </div>
            </div>
          )}
        </div>
        {videoSource ? (
          <p className="video-section__duration">{video.durationLabel}</p>
        ) : null}
      </Container>
    </section>
  );
}
