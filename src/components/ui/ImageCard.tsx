import { SafeImage } from "./SafeImage";

type ImageCardProps = {
  src?: string;
  alt: string;
  caption?: string;
  location?: string;
  date?: string;
  aspect?: "landscape" | "portrait" | "square" | "cinematic";
  className?: string;
  imageClassName?: string;
  objectPosition?: string;
  priority?: boolean;
  sizes?: string;
  fallbackSrc?: string;
};

const FALLBACK_IMAGE = "/images/placeholders/landscape.svg";

export default function ImageCard({
  src,
  alt,
  caption,
  location,
  date,
  aspect = "landscape",
  className = "",
  imageClassName = "",
  objectPosition = "center",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  fallbackSrc = FALLBACK_IMAGE,
}: ImageCardProps) {
  const imageSrc = src?.trim() || fallbackSrc;
  const hasMeta = Boolean(caption || location || date);
  const classes = ["image-card", `image-card--${aspect}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <figure className={classes}>
      <div className="image-card__media">
        <SafeImage
          className={["image-card__image", imageClassName]
            .filter(Boolean)
            .join(" ")}
          src={imageSrc}
          fallbackSrc={fallbackSrc}
          alt={alt}
          fill
          preload={priority}
          sizes={sizes}
          style={{ objectPosition }}
        />
      </div>
      {hasMeta ? (
        <figcaption className="image-card__caption">
          {caption ? <span>{caption}</span> : null}
          {location || date ? (
            <span className="image-card__meta">
              {[location, date].filter(Boolean).join(" · ")}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
