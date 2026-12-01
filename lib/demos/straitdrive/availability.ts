/**
 * Availability of a car over a date range (days of one month).
 * A range [start, end] is free when no day in it is booked, none is in the past,
 * and the car is not in maintenance.
 */
import type { Car } from "./fleet";

export type DayRange = { start: number; end: number }; // inclusive, day numbers in the month

export function rangeDays({ start, end }: DayRange): number[] {
  const out: number[] = [];
  for (let d = Math.min(start, end); d <= Math.max(start, end); d++) out.push(d);
  return out;
}

export function isRangeAvailable(car: Pick<Car, "status">, range: DayRange, booked: Set<number>, today = 1): boolean {
  if (car.status === "maintenance") return false;
  return rangeDays(range).every((d) => d >= today && !booked.has(d));
}

/** First booked day inside the range (to explain why it is not available), or null. */
export const firstConflict = (range: DayRange, booked: Set<number>) => rangeDays(range).find((d) => booked.has(d)) ?? null;
