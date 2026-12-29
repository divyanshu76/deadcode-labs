import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PALETTE } from "@/lib/design-tokens";

// Site-wide social preview card, built from the approved logo mark and brand palette.
export const alt = "DEADCODE LABS — Digital ideas, engineered.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "src/app/icon.svg"));
  const workstation = await readFile(join(process.cwd(), "src/app/og-workstation.png"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          position: "relative",
          background: "linear-gradient(135deg, #EFCFC1 0%, #D3A79E 100%)",
          color: PALETTE.mauve,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only */}
        <img
          src={`data:image/png;base64,${workstation.toString("base64")}`}
          width={560}
          height={442}
          alt=""
          style={{ position: "absolute", right: 24, top: 70 }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only */}
        <img src={logoSrc} width={112} height={112} alt="" />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>DEADCODE</div>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>LABS</div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 38, color: PALETTE.plum }}>
            Digital ideas, engineered.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: PALETTE.mauve }}>
          <span>Web apps · E-commerce · AI · Automation</span>
          <span>deadcode.space</span>
        </div>
      </div>
    ),
    size,
  );
}
