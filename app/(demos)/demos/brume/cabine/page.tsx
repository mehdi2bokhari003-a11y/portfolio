import type { Metadata, Viewport } from "next";
import { Fitting } from "@/components/demos/brume/Fitting";
import { T } from "@/lib/demos/brume/i18n";

export const metadata: Metadata = { title: T.meta.fitting };
export const viewport: Viewport = { themeColor: "#F3F3F1" };

export default function Page() {
  return <Fitting />;
}
