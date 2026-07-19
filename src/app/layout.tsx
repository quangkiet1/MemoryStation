import type { Metadata, Viewport } from "next";

import { tripData } from "@/data/trip";
import { getSiteUrl } from "@/utils/site-url";

import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: tripData.siteName,
  description: tripData.description,
  applicationName: tripData.siteName,
  authors: [{ name: "Nhóm bạn Đà Lạt" }],
  keywords: [
    "Đà Lạt",
    "nhật ký hành trình",
    "album kỷ niệm",
    "du lịch Đà Lạt",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: tripData.siteName,
    title: tripData.siteName,
    description: tripData.hero.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: tripData.siteName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: tripData.siteName,
    description: tripData.description,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "travel journal",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe6" },
    { media: "(prefers-color-scheme: dark)", color: "#132a2f" },
  ],
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <a className="skip-link" href="#hero-title">
          Bỏ qua đến nội dung chính
        </a>
        {children}
      </body>
    </html>
  );
}
