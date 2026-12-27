import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/mark";
import { profile } from "@/data/profile";

export const ogSize = { width: 1200, height: 630 };

const ticks = Array.from({ length: 72 }, (_, i) => (i * 360) / 72);

/** Share card in the site's own style. The picture is the real portrait or a real interface capture. */
export async function ogImage({ title, subtitle, image, round = false }: { title: string; subtitle: string; image?: string | null; round?: boolean }) {
  const font = await readFile(path.join(process.cwd(), "app/fonts/Archivo-OG.ttf"));
  const picture = image ? `data:image/${image.endsWith("png") ? "png" : "jpeg"};base64,${(await readFile(path.join(process.cwd(), "public", image))).toString("base64")}` : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#07090f", color: "#eef2fb", fontFamily: "Archivo", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", backgroundImage: "radial-gradient(circle at 78% 50%, rgba(79,227,255,0.26), rgba(154,134,255,0.1) 38%, transparent 62%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 72px", width: 690 }}>
          <svg width="84" height="84" viewBox="0 0 64 64" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <path d={MARK.cradle} stroke="#eef2fb" />
            <path d={MARK.peak} stroke="#4fe3ff" />
            <path d={MARK.core} stroke="#9a86ff" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: title.length > 24 ? 66 : 80, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{title}</div>
            <div style={{ fontSize: 27, marginTop: 26, color: "#4fe3ff", letterSpacing: "-0.01em" }}>{subtitle}</div>
          </div>
          <div style={{ fontSize: 23, color: "#9aa6bd" }}>{profile.siteUrl.replace("https://", "")}</div>
        </div>
        {picture && round ? (
          <div style={{ position: "absolute", right: 60, top: 95, width: 440, height: 440, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="440" height="440" viewBox="0 0 440 440" style={{ position: "absolute", inset: 0 }}>
              {ticks.map((angle, i) => (
                <line key={angle} x1="220" y1={i % 6 ? 9 : 2} x2="220" y2="18" stroke={i % 6 ? "#4fe3ff" : "#9a86ff"} strokeWidth="2.5" transform={`rotate(${angle} 220 220)`} />
              ))}
              <circle cx="220" cy="220" r="190" stroke="#4fe3ff" strokeWidth="4" fill="none" />
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain elements only */}
            <img src={picture} alt="" width={368} height={368} style={{ borderRadius: 184, objectFit: "cover" }} />
          </div>
        ) : picture ? (
          <div style={{ position: "absolute", left: 730, top: 125, width: 608, height: 380, display: "flex", borderRadius: 16, overflow: "hidden", border: "3px solid #4fe3ff" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain elements only */}
            <img src={picture} alt="" width={608} height={380} style={{ objectFit: "cover", objectPosition: "top" }} />
          </div>
        ) : null}
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Archivo", data: font, weight: 700 }] },
  );
}
