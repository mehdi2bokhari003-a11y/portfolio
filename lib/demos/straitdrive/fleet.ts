/**
 * StraitDrive — FICTITIOUS car rental agency in Tangier. Single source of truth for the fleet:
 * the cars driving on the corniche, the "All our cars" list, the road trips' prices and the
 * 3D models all come from here.
 * Sample data: models common in Morocco, prices per day in dirhams in line with the Tangier
 * market (city cars cheapest, prestige cars most expensive; prestige prices are examples).
 */
import { createRng } from "./rng";

export type Category = "city" | "sedan" | "suv" | "van" | "premium" | "prestige";
/** Side silhouette drawn for the car (CarSide). */
export type Body = "city" | "sedan" | "suv" | "van" | "hothatch" | "coupe" | "supersuv";
export type Gearbox = "manual" | "auto";
export type Fuel = "diesel" | "petrol" | "hybrid";
export type Status = "available" | "rented" | "maintenance";

export type Car = {
  slug: string;
  model: string;
  category: Category;
  gearbox: Gearbox;
  fuel: Fuel;
  seats: number;
  bags: number;
  /** Price per day, DH. */
  price: number;
  /** Deposit (caution), DH. */
  deposit: number;
  minAge: number;
  ac: boolean;
  status: Status;
  /**
   * Body colours the visitor can choose (first = the colour it drives in, and the 3D model's own
   * paint). A car whose 3D paint cannot be changed has one colour only, so both views agree.
   */
  colors: string[];
  /** Silhouette, when it is not the category's default (see bodyOf). */
  body?: Body;
  /** Short name on the flag above the car ("Clio · 330 DH/j"); default: the model without the brand. */
  short?: string;
  /** 3D model (public/demos/straitdrive/models/). Remove this field to remove the model. */
  model3d?: Model3D;
};

/**
 * A 3D model and its credit, copied from public/demos/straitdrive/models/CREDITS.txt.
 * `paint`: how to find the body paint material, for the colour swatches (none → no swatches).
 */
export type Model3D = {
  src: string;
  poster: string;
  title: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  /** Rest of the credit line, as in CREDITS.txt. */
  note: string;
  paint?: { exact: string } | { contains: string };
};

export const CATEGORIES: Category[] = ["city", "sedan", "suv", "van", "premium", "prestige"];

const BODY: Record<Category, Body> = { city: "city", sedan: "sedan", suv: "suv", van: "van", premium: "hothatch", prestige: "coupe" };
export const bodyOf = (car: Car): Body => car.body ?? BODY[car.category];
export const shortName = (car: Car) => car.short ?? car.model.split(" ").slice(1).join(" ");

export const STATUS_COLOR: Record<Status, string> = {
  available: "#3ddc84",
  rented: "#8a99a8",
  maintenance: "#ff8a1f",
};

export const FLEET: Car[] = [
  { slug: "kia-picanto", model: "Kia Picanto", category: "city", gearbox: "manual", fuel: "petrol", seats: 4, bags: 1, price: 250, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#c0392b", "#2d6cdf", "#1f2328"] },
  { slug: "hyundai-i10", model: "Hyundai i10", category: "city", gearbox: "auto", fuel: "petrol", seats: 4, bags: 1, price: 260, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#d9a441", "#e8e4dc", "#5b6b7a", "#1f2328"] },
  { slug: "dacia-sandero", model: "Dacia Sandero", category: "city", gearbox: "manual", fuel: "diesel", seats: 5, bags: 2, price: 280, deposit: 3000, minAge: 21, ac: true, status: "maintenance", colors: ["#8f9aa5", "#e8e4dc", "#c0392b", "#2b4c7e"] },
  { slug: "renault-clio", model: "Renault Clio", category: "city", gearbox: "auto", fuel: "diesel", seats: 5, bags: 2, price: 330, deposit: 4000, minAge: 21, ac: true, status: "available", colors: ["#c0392b", "#e8e4dc", "#1f2328", "#5b6b7a"] },
  { slug: "peugeot-208", model: "Peugeot 208", category: "city", gearbox: "auto", fuel: "petrol", seats: 5, bags: 2, price: 350, deposit: 4000, minAge: 21, ac: true, status: "available", colors: ["#2d6cdf", "#e8e4dc", "#1f2328", "#d9a441"] },
  { slug: "dacia-logan", model: "Dacia Logan", category: "sedan", gearbox: "manual", fuel: "diesel", seats: 5, bags: 3, price: 300, deposit: 3500, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#8f9aa5", "#2b4c7e", "#1f2328"] },
  { slug: "hyundai-accent", model: "Hyundai Accent", category: "sedan", gearbox: "auto", fuel: "diesel", seats: 5, bags: 3, price: 350, deposit: 4000, minAge: 23, ac: true, status: "rented", colors: ["#1f2328", "#e8e4dc", "#8f9aa5", "#7a1f2b"] },
  { slug: "dacia-duster", model: "Dacia Duster", category: "suv", gearbox: "manual", fuel: "diesel", seats: 5, bags: 4, price: 450, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#d26a1f", "#e8e4dc", "#5b6b7a", "#2f4f3a"] },
  { slug: "dacia-lodgy", model: "Dacia Lodgy", category: "van", gearbox: "manual", fuel: "diesel", seats: 7, bags: 5, price: 480, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#8f9aa5", "#e8e4dc", "#2b4c7e", "#1f2328"] },
  { slug: "kia-sportage", model: "Kia Sportage", category: "suv", gearbox: "auto", fuel: "hybrid", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#2f4f3a", "#e8e4dc", "#1f2328", "#7a1f2b"] },
  { slug: "hyundai-tucson", model: "Hyundai Tucson", category: "suv", gearbox: "auto", fuel: "diesel", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "rented", colors: ["#5b6b7a", "#e8e4dc", "#1f2328", "#2b4c7e"] },
  { slug: "peugeot-3008", model: "Peugeot 3008", category: "suv", gearbox: "auto", fuel: "hybrid", seats: 5, bags: 4, price: 700, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#1f2328", "#e8e4dc", "#2d6cdf", "#8f9aa5"] },
  { slug: "mercedes-a45", model: "Mercedes-AMG A45 S", short: "A45 S", category: "premium", gearbox: "auto", fuel: "petrol", seats: 5, bags: 2, price: 1200, deposit: 15000, minAge: 25, ac: true, status: "available", colors: ["#9EA4AB"],
    model3d: {
      src: "/demos/straitdrive/models/mercedes-a45.glb",
      poster: "/demos/straitdrive/models/mercedes-a45-poster.webp",
      title: "2023 Mercedes-Benz A45 S AMG 4Matic",
      author: "Ddiaz Design",
      sourceUrl: "https://sketchfab.com/3d-models/2023-mercedes-benz-a45-s-amg-4matic-7dcef373c52c44ffb0bfbd85a1da1ed2",
      license: "CC BY-NC-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
      note: "usage non commercial uniquement — modifié (simplification, compression des textures)",
    } },
  { slug: "porsche-911", model: "Porsche 911 Carrera 4S", short: "911", category: "prestige", gearbox: "auto", fuel: "petrol", seats: 4, bags: 1, price: 2500, deposit: 30000, minAge: 25, ac: true, status: "available", colors: ["#C9CDD2", "#1F2328", "#E9ECEF", "#B0263A"],
    model3d: {
      src: "/demos/straitdrive/models/porsche-911.glb",
      poster: "/demos/straitdrive/models/porsche-911-poster.webp",
      title: "(FREE) Porsche 911 Carrera 4S",
      author: "Karol Miklas",
      sourceUrl: "https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      note: "modifié (simplification, compression des textures)",
      paint: { exact: "paint" },
    } },
  { slug: "lamborghini-urus", model: "Lamborghini Urus", short: "Urus", category: "prestige", body: "supersuv", gearbox: "auto", fuel: "petrol", seats: 5, bags: 4, price: 3500, deposit: 50000, minAge: 25, ac: true, status: "available", colors: ["#E8B400", "#1F2328", "#E9ECEF", "#2E7D4F"],
    model3d: {
      src: "/demos/straitdrive/models/lamborghini-urus.glb",
      poster: "/demos/straitdrive/models/lamborghini-urus-poster.webp",
      title: "2023_lamborghini_urus_performante",
      author: "007 (tangwang920)",
      sourceUrl: "https://sketchfab.com/3d-models/2023-lamborghini-urus-performante-ca3ee28b4f76432691dfe1c93e4c7ad6",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      note: "modifié (simplification, compression des textures)",
      paint: { contains: "Paint_Material" },
    } },
];

export const carBySlug = (slug: string | null | undefined) => FLEET.find((c) => c.slug === slug) ?? null;

/** Lowest price per day of the fleet ("from 250 DH/day"). */
export const MIN_PRICE = Math.min(...FLEET.map((c) => c.price));

/**
 * Days of a month already booked for a car (sample data, seeded: always the same for a given month).
 * One or two short bookings a month, so most cars are free on most dates.
 * `today`: in the current month, the coming week stays free (the search proposes it), except for a
 * rented car, which is out from today for 6 days: that is the one "already rented" a visitor sees.
 * `monthKey`: e.g. year × 12 + month, so each month gets its own bookings.
 */
export function bookedDays(car: Car, daysInMonth: number, today?: number, monthKey = 0): Set<number> {
  const seed = [...car.slug].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7) % 100000;
  const rnd = createRng(seed + 1 + monthKey * 13);
  const days = new Set<number>();
  const blocks = 1 + Math.floor(rnd() * 2); // 1–2 bookings this month
  for (let b = 0; b < blocks; b++) {
    const start = 1 + Math.floor(rnd() * daysInMonth);
    const length = 2 + Math.floor(rnd() * 3); // 2–4 days
    for (let d = start; d < start + length && d <= daysInMonth; d++) if (!today || d < today || d > today + 8) days.add(d);
  }
  if (car.status === "rented" && today) for (let d = today; d < today + 6 && d <= daysInMonth; d++) days.add(d);
  return days;
}
