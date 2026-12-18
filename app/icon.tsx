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
          border: "1px solid #262C33",
          borderRadius: 7,
        }}
      >
        <svg width="24" height="24" viewBox="0 0 40 36" fill="none">
          <path d="M10.5 3H13.6L8.3 33H2.3L6.9 7.2Z" fill="#E8E6E1" />
          <path d="M31.4 3H37.6L33.1 28.8L29.5 33H26.0Z" fill="#E8E6E1" />
          <path
            d="M16.1 4.5L20.6 14.2L28.7 4.5L27.25 12.6L18.7 25.6L14.65 12.6Z"
            fill="#FF6A1A"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
