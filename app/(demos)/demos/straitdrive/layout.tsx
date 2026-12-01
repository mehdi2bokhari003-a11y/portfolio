import { Inter, Space_Grotesk } from "next/font/google";
import "./straitdrive.css";

// Fonts for this demo only (a different identity from the portfolio and from Les Voiles)
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-space-grotesk", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export default function StraitDriveLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${sans.variable}`}>{children}</div>;
}
