/**
 * The corniche sky follows the pick-up time: 4 moods, colours from the validated mock-up.
 * Each mood becomes a set of CSS variables (`[data-sd-sky="night"] { --sd-s1: … }`), so the
 * scene re-colours itself with a CSS transition (600 ms) and the right mood can be set on
 * <html> before the first paint (SKY_SCRIPT), with no flash.
 */
export type Sky = "morning" | "afternoon" | "sunset" | "night";
export const SKIES: Sky[] = ["morning", "afternoon", "sunset", "night"];

type Theme = {
  /** Sky gradient, top → horizon. */
  s1: string;
  s2: string;
  s3: string;
  sea1: string;
  sea2: string;
  /** Spanish coast in the distance. */
  far: string;
  hill: string;
  road: string;
  curb: string;
  lane: string;
  /** Sun (or moon) colour and position in the 1440 × 700 scene. */
  sun: string;
  sunX: number;
  sunY: number;
  sunR: number;
  /** 1 = the disc is a crescent moon. */
  moon: number;
  stars: number;
  /** Street lamps, house windows. */
  lights: number;
  lamp: string;
  palm: string;
  /** White houses of the town on the hill. */
  houses: number;
  /** Text over the sky (AA on the sky behind it). */
  text: string;
  /**
   * Soft veil behind the hero text. Not in the mock-up: without it the white text fails AA on the
   * light bottom of the sunset sky (2.8:1), and the dark text where it crosses the hill (3.7:1).
   * With it, every mood is ≥ 4.5:1 (checked in straitdrive.test.ts).
   */
  scrim: string;
  /** Headlight beams of the cars. */
  beam: number;
};

export const THEMES: Record<Sky, Theme> = {
  morning: { s1: "#7DB8E3", s2: "#BFE0F2", s3: "#FBE3C2", sea1: "#5E9DC2", sea2: "#2B5675", far: "#8FA9BC", hill: "#6E8577", road: "#3A3E45", curb: "#D9C7B0", lane: "#F2EEE6", sun: "#FFF1BC", sunX: 1140, sunY: 230, sunR: 60, moon: 0, stars: 0, lights: 0, lamp: "#C8C8C8", palm: "#3E5248", houses: 0.9, scrim: "rgb(255 255 255 / .45)", text: "#10202E", beam: 0 },
  afternoon: { s1: "#3E94D9", s2: "#8CC8EE", s3: "#D8EEF7", sea1: "#3D8EBF", sea2: "#1E4F73", far: "#7FA0B8", hill: "#5F7A6A", road: "#3A3E45", curb: "#D9C7B0", lane: "#F2EEE6", sun: "#FFF6D8", sunX: 860, sunY: 120, sunR: 54, moon: 0, stars: 0, lights: 0, lamp: "#C8C8C8", palm: "#344A3F", houses: 0.9, scrim: "rgb(255 255 255 / .45)", text: "#0E1C2A", beam: 0 },
  sunset: { s1: "#3B2A6B", s2: "#C2507A", s3: "#FFC27A", sea1: "#E9806A", sea2: "#5B3A6E", far: "#8E4C72", hill: "#4A2A52", road: "#2B2233", curb: "#D9A07A", lane: "#F4D9B8", sun: "#FFD9A0", sunX: 1010, sunY: 500, sunR: 90, moon: 0, stars: 0.3, lights: 0.5, lamp: "#FFD98A", palm: "#2B1F35", houses: 0.45, scrim: "rgb(42 27 74 / .45)", text: "#FFFFFF", beam: 0.5 },
  night: { s1: "#060A1F", s2: "#141B44", s3: "#2E2757", sea1: "#1B2250", sea2: "#070A1C", far: "#20264D", hill: "#121633", road: "#15161D", curb: "#3A3A4A", lane: "#8D8A80", sun: "#F4F1E2", sunX: 1180, sunY: 150, sunR: 34, moon: 1, stars: 1, lights: 1, lamp: "#FFE39A", palm: "#0B0D20", houses: 0.16, scrim: "rgb(6 10 31 / .3)", text: "#FFFFFF", beam: 1 },
};

/** Mood of an hour (0–23): morning < 12 h, afternoon 12–17 h, sunset 17–20 h, night from 20 h (and before 6 h). */
export function skyForHour(h: number): Sky {
  if (h >= 20 || h < 6) return "night";
  if (h >= 17) return "sunset";
  if (h >= 12) return "afternoon";
  return "morning";
}

/** Current hour in Tangier (Africa/Casablanca), whatever the visitor's time zone. */
export function tangierHour(now = new Date()): number {
  const h = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Casablanca" }).format(now);
  return Number.parseInt(h, 10) % 24;
}

/** The pick-up times offered in the hero (one per mood), in the mock-up's order. */
export const HOUR_PRESETS: { sky: Sky; time: string }[] = [
  { sky: "morning", time: "10:00" },
  { sky: "afternoon", time: "14:00" },
  { sky: "sunset", time: "19:00" },
  { sky: "night", time: "22:00" },
];

const vars = (t: Theme) =>
  [
    ["s1", t.s1],
    ["s2", t.s2],
    ["s3", t.s3],
    ["sea1", t.sea1],
    ["sea2", t.sea2],
    ["far", t.far],
    ["hill", t.hill],
    ["road", t.road],
    ["curb", t.curb],
    ["lane", t.lane],
    ["sun", t.sun],
    ["sun-x", `${t.sunX}px`],
    ["sun-y", `${t.sunY}px`],
    ["sun-r", t.sunR],
    ["moon", t.moon],
    ["stars", t.stars],
    ["lights", t.lights],
    ["lamp", t.lamp],
    ["palm", t.palm],
    ["houses", t.houses],
    ["text", t.text],
    ["scrim", t.scrim],
    ["beam", t.beam],
  ]
    .map(([k, v]) => `--sd-${k}:${v}`)
    .join(";");

/** CSS of the 4 moods (the default, without the attribute, is the afternoon). */
export const SKY_CSS = [`:root{${vars(THEMES.afternoon)}}`, ...SKIES.map((s) => `:root[data-sd-sky="${s}"]{${vars(THEMES[s])}}`)].join("\n");

/** Runs before the first paint: the mood of the current time in Tangier. Same rule as skyForHour. */
export const SKY_SCRIPT = `try{var h=parseInt(new Intl.DateTimeFormat("en-GB",{hour:"numeric",hourCycle:"h23",timeZone:"Africa/Casablanca"}).format(new Date()),10)%24;document.documentElement.dataset.sdSky=h>=20||h<6?"night":h>=17?"sunset":h>=12?"afternoon":"morning"}catch(e){}`;
