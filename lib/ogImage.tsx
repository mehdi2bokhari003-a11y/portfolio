/**
 * Share image (1200×630) shown on LinkedIn, WhatsApp, X… when the link is shared.
 * Generated as a PNG at build time from this JSX.
 */
import { ImageResponse } from "next/og";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import type { Lang } from "@/lib/lang";

export const ogAlt = (lang: Lang) => `${site.brand} — ${site.role[lang]}`;
export const ogSize = { width: 1200, height: 630 };

export function ogImage(lang: Lang) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0a0a", color: "#f2efe9" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "rgba(242,239,233,0.65)" }}>
          <span>Portfolio</span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 14, height: 14, borderRadius: 999, background: "#ff3b1f" }} />
            {ui[lang].og.status}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 104, fontWeight: 800, lineHeight: 1, textTransform: "uppercase", letterSpacing: -2 }}>{site.brand}</span>
          <span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1, textTransform: "uppercase", color: "#ff3b1f", marginTop: 12 }}>
            {site.role[lang]}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(242,239,233,0.75)" }}>
          <span>{site.name}</span>
          <span>{site.serviceArea[lang]}</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
