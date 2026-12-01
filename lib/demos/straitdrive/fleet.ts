/**
 * StraitDrive — FICTITIOUS car rental agency in Tangier. Single source of truth for the fleet.
 * Sample data: models common in Morocco, prices per day in dirhams in line with the Tangier
 * market (city cars cheapest, SUVs most expensive).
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
};

export const CATEGORIES: Category[] = ["city", "sedan", "suv", "van"];

export const STATUS_COLOR: Record<Status, string> = {
  available: "#3ddc84",
  rented: "#8a99a8",
  maintenance: "#ff8a1f",
};

export const FLEET: Car[] = [
  { slug: "kia-picanto", model: "Kia Picanto", category: "city", gearbox: "manual", fuel: "petrol", seats: 4, bags: 1, price: 250, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#c0392b", "#2d6cdf", "#1f2328"] },
  { slug: "hyundai-i10", model: "Hyundai i10", category: "city", gearbox: "auto", fuel: "petrol", seats: 4, bags: 1, price: 260, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#d9a441", "#e8e4dc", "#5b6b7a", "#1f2328"] },
  { slug: "dacia-sandero", model: "Dacia Sandero", category: "city", gearbox: "manual", fuel: "diesel", seats: 5, bags: 2, price: 280, deposit: 3000, minAge: 21, ac: true, status: "available", colors: ["#8f9aa5", "#e8e4dc", "#c0392b", "#2b4c7e"] },
  { slug: "renault-clio", model: "Renault Clio", category: "city", gearbox: "auto", fuel: "diesel", seats: 5, bags: 2, price: 330, deposit: 4000, minAge: 21, ac: true, status: "maintenance", colors: ["#c0392b", "#e8e4dc", "#1f2328", "#5b6b7a"] },
  { slug: "peugeot-208", model: "Peugeot 208", category: "city", gearbox: "auto", fuel: "petrol", seats: 5, bags: 2, price: 350, deposit: 4000, minAge: 21, ac: true, status: "available", colors: ["#2d6cdf", "#e8e4dc", "#1f2328", "#d9a441"] },
  { slug: "dacia-logan", model: "Dacia Logan", category: "sedan", gearbox: "manual", fuel: "diesel", seats: 5, bags: 3, price: 300, deposit: 3500, minAge: 21, ac: true, status: "available", colors: ["#e8e4dc", "#8f9aa5", "#2b4c7e", "#1f2328"] },
  { slug: "hyundai-accent", model: "Hyundai Accent", category: "sedan", gearbox: "auto", fuel: "diesel", seats: 5, bags: 3, price: 350, deposit: 4000, minAge: 23, ac: true, status: "rented", colors: ["#1f2328", "#e8e4dc", "#8f9aa5", "#7a1f2b"] },
  { slug: "dacia-duster", model: "Dacia Duster", category: "suv", gearbox: "manual", fuel: "diesel", seats: 5, bags: 4, price: 450, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#d26a1f", "#e8e4dc", "#5b6b7a", "#2f4f3a"] },
  { slug: "dacia-lodgy", model: "Dacia Lodgy", category: "van", gearbox: "manual", fuel: "diesel", seats: 7, bags: 5, price: 480, deposit: 5000, minAge: 23, ac: true, status: "available", colors: ["#8f9aa5", "#e8e4dc", "#2b4c7e", "#1f2328"] },
  { slug: "kia-sportage", model: "Kia Sportage", category: "suv", gearbox: "auto", fuel: "hybrid", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#2f4f3a", "#e8e4dc", "#1f2328", "#7a1f2b"] },
  { slug: "hyundai-tucson", model: "Hyundai Tucson", category: "suv", gearbox: "auto", fuel: "diesel", seats: 5, bags: 4, price: 650, deposit: 8000, minAge: 25, ac: true, status: "rented", colors: ["#5b6b7a", "#e8e4dc", "#1f2328", "#2b4c7e"] },
  { slug: "peugeot-3008", model: "Peugeot 3008", category: "suv", gearbox: "auto", fuel: "hybrid", seats: 5, bags: 4, price: 700, deposit: 8000, minAge: 25, ac: true, status: "available", colors: ["#1f2328", "#e8e4dc", "#2d6cdf", "#8f9aa5"] },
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
