/**
 * StraitDrive — FICTITIOUS car rental agency in Tangier. Single source of truth for the fleet.
 * Models common in Moroccan rental fleets, with their real specifications (engine and gearbox
 * as sold in Morocco, boot volume, combined WLTP consumption: manufacturer data sheets).
 *
 * Price per day (DH, low season, unlimited km) in line with what Tangier agencies charge,
 * checked in December 2026:
 * - Kayak, Tanger: Picanto ≈ 28 €/day, Tucson ≈ 39 €/day (average of offers)
 *   https://www.kayak.fr/Location-de-voitures-Tanger.15337.cars.ksp
 * - Discover Cars, Tanger airport agencies: Logan ≈ 43 €/day, Clio ≈ 51 €/day, Duster 36–69 €/day
 *   https://www.discovercars.com/fr/partners/autounion-1689
 *   https://www.discovercars.com/fr/partners/keddy-1689
 *   https://www.discovercars.com/fr/partners/thrifty-1689
 * - Trip.com, Tanger: Logan from 27 €/day — https://fr.trip.com/carhire/offres-tanger-location-de-voiture/
 * (1 € ≈ 10.8 DH; local agency prices, without the comparison sites' margin.)
 * Specifications: wandaloo.com, moteur.ma, medias24.com (Moroccan catalogues), press.kia.com.
 */
import { createRng } from "./rng";

export type Category = "city" | "sedan" | "suv" | "van";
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
  /** Body colours the visitor can choose (first = parked colour). */
  colors: string[];
  /** Engine as sold in Morocco, e.g. "1.5 dCi 95 ch". */
  engine: string;
  /** Combined consumption, L/100 km (WLTP). */
  consumption: number;
  /** Boot volume, litres (seats up). */
  trunk: number;
  /** Indicative photo in public/demos/straitdrive/photos/<slug>.webp (similar model). */
  photo?: boolean;
};

export const CATEGORIES: Category[] = ["city", "sedan", "suv", "van"];

export const STATUS_COLOR: Record<Status, string> = {
  available: "#3ddc84",
  rented: "#8a99a8",
  maintenance: "#ff8a1f",
};

export const FLEET: Car[] = [
  { slug: "kia-picanto", model: "Kia Picanto", category: "city", gearbox: "manual", fuel: "petrol", seats: 5, bags: 1, price: 250, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#c0392b", "#2d6cdf", "#1f2328"], engine: "1.2 essence 84 ch", consumption: 5.1, trunk: 255, photo: true },
  { slug: "hyundai-i10", model: "Hyundai i10", category: "city", gearbox: "auto", fuel: "petrol", seats: 4, bags: 1, price: 260, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#d9a441", "#e8e4dc", "#5b6b7a", "#1f2328"], engine: "1.2 MPi 84 ch", consumption: 5.3, trunk: 252 },
  { slug: "dacia-sandero", model: "Dacia Sandero", category: "city", gearbox: "manual", fuel: "diesel", seats: 5, bags: 2, price: 280, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#8f9aa5", "#e8e4dc", "#c0392b", "#2b4c7e"], engine: "1.5 dCi 95 ch", consumption: 4.3, trunk: 328 },
  { slug: "renault-clio", model: "Renault Clio", category: "city", gearbox: "manual", fuel: "diesel", seats: 5, bags: 2, price: 330, deposit: 4000, minAge: 21, ac: true, status: "maintenance", colors: ["#c0392b", "#e8e4dc", "#1f2328", "#5b6b7a"], engine: "1.5 dCi 85 ch", consumption: 4.1, trunk: 391, photo: true },
  { slug: "peugeot-208", model: "Peugeot 208", category: "city", gearbox: "auto", fuel: "petrol", seats: 5, bags: 2, price: 350, deposit: 4000, minAge: 21, ac: true, status: "available", colors: ["#2d6cdf", "#e8e4dc", "#1f2328", "#d9a441"], engine: "1.2 PureTech 100 ch EAT8", consumption: 5.5, trunk: 309, photo: true },
  { slug: "dacia-logan", model: "Dacia Logan", category: "sedan", gearbox: "manual", fuel: "diesel", seats: 5, bags: 3, price: 300, deposit: 3500, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#8f9aa5", "#2b4c7e", "#1f2328"], engine: "1.5 dCi 95 ch", consumption: 4.4, trunk: 528, photo: true },
  { slug: "hyundai-accent", model: "Hyundai Accent", category: "sedan", gearbox: "auto", fuel: "petrol", seats: 5, bags: 3, price: 350, deposit: 4000, minAge: 23, ac: true, status: "rented", colors: ["#1f2328", "#e8e4dc", "#8f9aa5", "#7a1f2b"], engine: "1.5 MPI 115 ch", consumption: 5.3, trunk: 480, photo: true },
  { slug: "dacia-duster", model: "Dacia Duster", category: "suv", gearbox: "manual", fuel: "diesel", seats: 5, bags: 4, price: 450, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#d26a1f", "#e8e4dc", "#5b6b7a", "#2f4f3a"], engine: "1.5 dCi 115 ch", consumption: 4.7, trunk: 445, photo: true },
  { slug: "dacia-lodgy", model: "Dacia Lodgy", category: "van", gearbox: "manual", fuel: "diesel", seats: 7, bags: 5, price: 480, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#8f9aa5", "#e8e4dc", "#2b4c7e", "#1f2328"], engine: "1.5 dCi 110 ch", consumption: 4.4, trunk: 207 },
  { slug: "kia-sportage", model: "Kia Sportage", category: "suv", gearbox: "auto", fuel: "hybrid", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#2f4f3a", "#e8e4dc", "#1f2328", "#7a1f2b"], engine: "1.6 T-GDi HEV 230 ch", consumption: 5.6, trunk: 587, photo: true },
  { slug: "hyundai-tucson", model: "Hyundai Tucson", category: "suv", gearbox: "auto", fuel: "diesel", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "rented", colors: ["#5b6b7a", "#e8e4dc", "#1f2328", "#2b4c7e"], engine: "1.6 CRDi 136 ch DCT", consumption: 5.4, trunk: 616, photo: true },
  { slug: "peugeot-3008", model: "Peugeot 3008", category: "suv", gearbox: "auto", fuel: "diesel", seats: 5, bags: 4, price: 700, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#1f2328", "#e8e4dc", "#2d6cdf", "#8f9aa5"], engine: "1.5 BlueHDi 130 ch EAT8", consumption: 4.9, trunk: 520 },
];

export const carBySlug = (slug: string | null | undefined) => FLEET.find((c) => c.slug === slug) ?? null;

/**
 * Days of a month already booked for a car (sample data, seeded: always the same for a given month).
 * `today`: in the current month, a rented car is also out from today for 3 days.
 * `monthKey`: e.g. year × 12 + month, so each month gets its own bookings.
 */
export function bookedDays(car: Car, daysInMonth: number, today?: number, monthKey = 0): Set<number> {
  const seed = [...car.slug].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7) % 100000;
  const rnd = createRng(seed + 1 + monthKey * 13);
  const days = new Set<number>();
  const blocks = 2 + Math.floor(rnd() * 2); // 2–3 bookings this month
  for (let b = 0; b < blocks; b++) {
    const start = 1 + Math.floor(rnd() * daysInMonth);
    const length = 2 + Math.floor(rnd() * 4); // 2–5 days
    for (let d = start; d < start + length && d <= daysInMonth; d++) days.add(d);
  }
  if (car.status === "rented" && today) for (let d = today; d < today + 3 && d <= daysInMonth; d++) days.add(d);
  return days;
}
