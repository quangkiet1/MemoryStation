/**
 * src/utils/cloudinary.ts
 *
 * Helper tạo URL Cloudinary với transformation tự động.
 * Sử dụng trong SafeImage loader và các component ảnh.
 *
 * CHỈ sử dụng CLOUDINARY_CLOUD_NAME ở đây (không phải secret).
 * API Key và API Secret chỉ được dùng trong scripts/ (Node.js server-side).
 */

import type { ImageLoaderProps } from "next/image";

/** Kiểm tra xem một URL có phải là Cloudinary URL không */
export function isCloudinaryUrl(src: string): boolean {
  try {
    const url = new URL(src);
    return url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

/** Kiểm tra xem một chuỗi có phải là Cloudinary public ID không */
export function isCloudinaryPublicId(src: string): boolean {
  return (
    !src.startsWith("/") &&
    !src.startsWith("http") &&
    src.startsWith("dalat-trip/")
  );
}

/**
 * Tạo URL Cloudinary từ public ID hoặc URL có sẵn.
 *
 * @param publicIdOrUrl - Cloudinary public ID (vd: "dalat-trip/IMG_001") hoặc URL đầy đủ
 * @param options - Các tùy chọn transformation
 * @returns URL ảnh đã transformation
 */
export function cloudinaryUrl(
  publicIdOrUrl: string,
  options: {
    width?: number;
    height?: number;
    quality?: number | "auto";
    format?: "auto" | "webp" | "avif" | "jpg";
    crop?: "limit" | "fill" | "fit" | "scale";
  } = {},
): string {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  let publicId = publicIdOrUrl;

  if (isCloudinaryUrl(publicIdOrUrl)) {
    const url = new URL(publicIdOrUrl);
    const match = url.pathname.match(
      /^\/([^/]+)\/image\/upload\/(?:[^/]*_[^/]+\/)*(.*)$/,
    );
    if (!match?.[1] || !match[2]) {
      return publicIdOrUrl;
    }
    cloudName = match[1];
    publicId = match[2];
  }

  if (!cloudName) {
    return publicIdOrUrl;
  }

  const {
    width,
    height,
    quality = "auto",
    format = "auto",
    crop = "limit",
  } = options;

  const transforms: string[] = [
    `f_${format}`,
    `q_${quality}`,
    `c_${crop}`,
    "a_auto",
  ];

  if (width) {
    transforms.push(`w_${width}`);
  }

  if (height) {
    transforms.push(`h_${height}`);
  }

  const transformString = transforms.join(",");
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transformString}/${publicId}`;
}

/**
 * Next.js Image loader cho Cloudinary.
 * Sử dụng trong thẻ <Image loader={cloudinaryLoader} />.
 *
 * Khi `src` là URL Cloudinary hoặc public ID, tạo URL transformation phù hợp.
 * Khi `src` là URL khác (local, placeholder), trả về nguyên gốc.
 */
export function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!isCloudinaryUrl(src) && !isCloudinaryPublicId(src)) {
    // Không phải Cloudinary — để Next.js xử lý bình thường
    return src;
  }

  return cloudinaryUrl(src, {
    width,
    quality: quality ?? "auto",
    format: "auto",
    crop: "limit",
  });
}

/**
 * Tạo URL thumbnail nhỏ cho gallery grid.
 * Kích thước 640px, WebP, chất lượng tự động.
 */
export function cloudinaryThumbnail(
  publicIdOrUrl: string,
  width = 640,
): string {
  return cloudinaryUrl(publicIdOrUrl, {
    width,
    quality: "auto",
    format: "auto",
    crop: "limit",
  });
}

/**
 * Tạo URL ảnh lớn cho lightbox.
 * Kích thước tối đa 1920px, chất lượng cao hơn.
 */
export function cloudinaryLightbox(
  publicIdOrUrl: string,
  maxWidth = 1920,
): string {
  return cloudinaryUrl(publicIdOrUrl, {
    width: maxWidth,
    quality: 90,
    format: "auto",
    crop: "limit",
  });
}
