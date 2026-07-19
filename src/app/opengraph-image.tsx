import { ImageResponse } from "next/og";

import { tripData } from "@/data/trip";

export const alt = tripData.siteName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const tripSummary = `${String(tripData.totalCalendarDays).padStart(2, "0")} ngày lịch · ${String(tripData.totalTripDays).padStart(2, "0")} ngày Đà Lạt · ${tripData.totalPeople} người`;

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(145deg, #0c1b21 0%, #132a2f 58%, #5f7475 100%)",
          color: "#f8f8f5",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          padding: "72px 88px",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            border: "1px solid rgba(248,248,245,.28)",
            borderRadius: 32,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            justifyContent: "space-between",
            padding: "52px 60px",
            width: "100%",
          }}
        >
          <div
            style={{
              color: "#d7a951",
              display: "flex",
              fontSize: 22,
              letterSpacing: 8,
              textTransform: "uppercase",
            }}
          >
            Một phần thanh xuân
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Cambria, Times New Roman, serif",
                fontSize: 122,
                letterSpacing: -5,
                lineHeight: 0.95,
              }}
            >
              {tripData.hero.title}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 31,
                letterSpacing: 12,
                marginTop: 28,
              }}
            >
              {tripData.hero.subtitle}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              justifyContent: "space-between",
              opacity: 0.82,
            }}
          >
            <span>{tripSummary}</span>
            <span>Nhật ký hành trình</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
