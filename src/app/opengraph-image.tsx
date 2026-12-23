import { ImageResponse } from "next/og";
import { company } from "@/lib/config/company";

export const alt = "CFC Logistics: cargo from Nigeria to the UK, Europe and USA";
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
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #081f52 0%, #0b46b3 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 34, color: "#ff8a95", fontWeight: 700 }}>Lagos, Nigeria → UK · Europe · USA</div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 24, lineHeight: 1.05 }}>{company.name}</div>
        <div style={{ fontSize: 40, marginTop: 28, color: "#dbe6ff" }}>
          Sea, air &amp; express (DHL / FedEx) cargo. Track your shipment online.
        </div>
        <div style={{ height: 8, width: 160, background: "#d01a2c", marginTop: 48 }} />
      </div>
    ),
    size,
  );
}
