/**
 * Photo credits shared by the demos: every photo shown in a demo is listed in its credits.ts,
 * with its author and its original page. Only free photos with commercial use allowed:
 * Pexels licence (https://www.pexels.com/license/) or Unsplash licence (https://unsplash.com/license).
 */
export type PhotoSource = "Pexels" | "Unsplash";

export type PhotoCredit = {
  /** File name in public/demos/<demo>/photos/ (or products/). */
  file: string;
  /** What the photo shows in the demo. */
  subject: string;
  author: string;
  authorUrl: string;
  source: PhotoSource;
  /** Original photo page. */
  url: string;
  /** What was changed: crop, blurred plate, cut out, recoloured… */
  edits?: string;
};

export const LICENSE_URL: Record<PhotoSource, string> = {
  Pexels: "https://www.pexels.com/license/",
  Unsplash: "https://unsplash.com/license",
};
