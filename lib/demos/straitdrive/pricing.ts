/**
 * Live price calculator: rental days × price/day, −10 % from 7 days, options, one-way fee.
 * Pure functions (tested in pricing.test.ts).
 */
import type { Car } from "./fleet";

export const LOCATIONS = ["airport", "port", "station", "center"] as const;
export type Location = (typeof LOCATIONS)[number];

export const OPTIONS = {
  childSeat: { perDay: 30 },
  extraDriver: { perDay: 40 },
  delivery: { flat: 150 },
  fullInsurance: { perDay: 80 },
} as const;
export type OptionId = keyof typeof OPTIONS;
export const OPTION_IDS = Object.keys(OPTIONS) as OptionId[];

/** Returning the car to another place than the pick-up. */
export const ONE_WAY_FEE = 200;
export const LONG_RENTAL_DAYS = 7;
export const LONG_RENTAL_DISCOUNT = 0.1;

const DAY = 24 * 60 * 60 * 1000;

/** Rental days between two date-times: every started 24 h counts, minimum 1. */
export function rentalDays(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  if (!(ms > 0)) return 0;
  return Math.max(1, Math.ceil(ms / DAY - 1e-9));
}

export type Quote = {
  days: number;
  base: number; // days × price/day
  discount: number; // ≥ 0, subtracted
  options: { id: OptionId; amount: number }[];
  oneWayFee: number;
  total: number;
};

export function quote(input: {
  car: Pick<Car, "price">;
  days: number;
  pickup: Location;
  dropoff: Location;
  options: Partial<Record<OptionId, boolean>>;
}): Quote {
  const days = Math.max(0, Math.floor(input.days));
  const base = days * input.car.price;
  const discount = days >= LONG_RENTAL_DAYS ? Math.round(base * LONG_RENTAL_DISCOUNT) : 0;
  const options = OPTION_IDS.filter((id) => input.options[id]).map((id) => {
    const o = OPTIONS[id];
    return { id, amount: "flat" in o ? o.flat : o.perDay * days };
  });
  const oneWayFee = input.pickup !== input.dropoff ? ONE_WAY_FEE : 0;
  const total = days === 0 ? 0 : base - discount + options.reduce((s, o) => s + o.amount, 0) + oneWayFee;
  return { days, base, discount, options, oneWayFee, total };
}

export const formatDH = (v: number, locale = "fr-FR") => `${v.toLocaleString(locale)} DH`;
