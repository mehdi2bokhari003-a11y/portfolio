/** Parking filters: category, gearbox, maximum budget per day. */
import type { Car, Category, Gearbox } from "./fleet";

export type Filters = { category: Category | "all"; gearbox: Gearbox | "all"; maxPrice: number };

export const PRICE_STEPS = [300, 400, 500, 700] as const;
export const NO_FILTERS: Filters = { category: "all", gearbox: "all", maxPrice: 700 };

export const matches = (car: Car, f: Filters) =>
  (f.category === "all" || car.category === f.category) && (f.gearbox === "all" || car.gearbox === f.gearbox) && car.price <= f.maxPrice;

export const isFiltered = (f: Filters) => f.category !== "all" || f.gearbox !== "all" || f.maxPrice < NO_FILTERS.maxPrice;
