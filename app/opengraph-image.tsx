import { ImageResponse } from "next/og";
import { siteContent } from "@/content/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAFAF9",
          color: "#1C1917",
          padding: "72px",
          borderTop: "12px solid #B45309",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 600, color: "#B45309" }}>
          {siteContent.edition}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 80, fontWeight: 600, lineHeight: 1.1 }}>
            {siteContent.eventName}
          </div>
          <div style={{ fontSize: 32, color: "#57534E" }}>
            {`${siteContent.dateRangeDisplay} · ${siteContent.venue}`}
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#57534E" }}>
          {`${siteContent.organiser} · ${siteContent.college}`}
        </div>
      </div>
    ),
    { ...size }
  );
}
