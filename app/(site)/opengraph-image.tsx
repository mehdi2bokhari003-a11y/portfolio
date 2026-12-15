import { ogAlt, ogImage, ogSize } from "@/lib/ogImage";

export const alt = ogAlt("en");
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return ogImage("en");
}
