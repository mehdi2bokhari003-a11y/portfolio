"use client";
import { useMediaQuery } from "./useMediaQuery";

/** True on touch-first devices (no hover, coarse pointer): phones and most tablets. */
export function useIsTouch() {
  return useMediaQuery("(hover: none), (pointer: coarse)", true);
}
