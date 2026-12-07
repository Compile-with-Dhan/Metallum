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
          backgroundColor: "#0B0D10",
          color: "#E8E6E1",
          padding: "72px",
          borderTop: "12px solid #FF6A1A",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 600, color: "#FF6A1A" }}>
          {siteContent.edition}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05 }}>
            {siteContent.eventName}
          </div>
          <div style={{ fontSize: 32, color: "#98A1AD" }}>
            {`${siteContent.dateRangeDisplay} · ${siteContent.venue}`}
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#98A1AD" }}>
          {`${siteContent.organiser} · ${siteContent.college}`}
        </div>
      </div>
    ),
    { ...size }
  );
}
