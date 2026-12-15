import { ogAlt, ogImage, ogSize } from "@/lib/ogImage";

export const alt = ogAlt("fr");
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return ogImage("fr");
}
