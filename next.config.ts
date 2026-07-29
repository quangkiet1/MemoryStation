import type { NextConfig } from "next";

// Chỉ cho phép đúng Cloudinary account đã cấu hình. Khi chưa cấu hình,
// ảnh local hiện tại vẫn hoạt động và không mở wildcard từ xa.
const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: cloudinaryCloudName
      ? [
          {
            protocol: "https",
            hostname: "res.cloudinary.com",
            pathname: `/${cloudinaryCloudName}/**`,
          },
        ]
      : [],
  },
};

export default nextConfig;
