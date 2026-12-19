import { ImageResponse } from "next/og";

export const alt = "Shiabul Islam — Software Engineer";
export const size = { width: 1200, height: 630 };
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
          padding: 72,
          background: "linear-gradient(160deg,#F4F1DE 0%,#F8E2D9 100%)",
          color: "#1B2621",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: "#2D6A4F", display: "flex" }} />
          Shiabul Islam
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, color: "#1B2621" }}>From the village</div>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, color: "#2D6A4F" }}>to the web</div>
          <div style={{ fontSize: 34, marginTop: 24, color: "#5b6b60" }}>Software Engineer · PHP, Python &amp; JavaScript</div>
        </div>
        <div style={{ display: "flex", height: 28, borderRadius: 14, background: "#95D5B2" }} />
      </div>
    ),
    size,
  );
}
