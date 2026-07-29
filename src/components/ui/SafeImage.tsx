"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import { cloudinaryLoader, isCloudinaryUrl } from "@/utils/cloudinary";

type SafeImageProps = Omit<ImageProps, "onError" | "src"> & {
  src?: string;
  fallbackSrc?: string;
};

const DEFAULT_FALLBACK = "/images/placeholders/landscape.svg";
const PORTRAIT_FALLBACK = "/images/placeholders/portrait.svg";

export function SafeImage({
  src,
  fallbackSrc,
  alt,
  ...props
}: SafeImageProps) {
  const width = typeof props.width === "number" ? props.width : undefined;
  const height = typeof props.height === "number" ? props.height : undefined;
  const automaticFallback =
    width && height && height > width ? PORTRAIT_FALLBACK : DEFAULT_FALLBACK;
  const resolvedFallback = fallbackSrc || automaticFallback;
  const resolvedSource = src?.trim() || resolvedFallback;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const currentSource =
    failedSource === resolvedSource ? resolvedFallback : resolvedSource;

  // Dùng Cloudinary loader khi src là Cloudinary URL để tự động
  // tạo URL transformation phù hợp (f_auto, q_auto, c_limit, w_<size>).
  const loader =
    isCloudinaryUrl(currentSource) ? cloudinaryLoader : undefined;

  return (
    <Image
      {...props}
      loader={loader}
      alt={alt}
      src={currentSource}
      onError={() => {
        if (currentSource !== resolvedFallback) {
          setFailedSource(resolvedSource);
        }
      }}
    />
  );
}
