import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0B0D10",
          border: "2px solid #FF6A1A",
          color: "#E8E6E1",
          fontSize: 18,
          fontWeight: 700,
          borderRadius: 6,
        }}
      >
        M
      </div>
    ),
    { ...size }
  );
}
