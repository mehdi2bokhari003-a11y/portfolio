/**
 * Two views of the same site: "client" (default: services, process, FAQ) and "recruiter"
 * (skills, the git-log path, the CV). Pure CSS: html[data-mode] hides .for-client /
 * .for-recruiter blocks (globals.css), so nothing flashes and the server HTML stays complete.
 *
 * The mode comes from ?for=recruiter|client (a link to send to a recruiter), else from the
 * last choice (localStorage), else "client".
 */
import { useSyncExternalStore } from "react";

export { MODE_SCRIPT } from "./mode-script";

export type Mode = "client" | "recruiter";


const listeners = new Set<() => void>();

export function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem("mode", mode);
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = (): Mode => (document.documentElement.dataset.mode === "recruiter" ? "recruiter" : "client");

/** The current mode (always "client" on the server). */
export const useMode = () => useSyncExternalStore(subscribe, read, () => "client" as Mode);
