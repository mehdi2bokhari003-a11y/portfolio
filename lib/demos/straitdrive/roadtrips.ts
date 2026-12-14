/**
 * "Where to go with your car?": road trip from Tangier along the coast, then inland to the Rif (data from the mock-up;
 * names and texts are in i18n.ts).
 * Distances and times are approximate, from the centre of Tangier. The price for 3 days comes
 * from fleet.ts (recommended car × 3 days), so it follows the fleet's prices.
 */
import { type Car, carBySlug, FLEET, MIN_PRICE } from "./fleet";
import { quote } from "./pricing";

export type StopId = "tanger" | "spartel" | "hercule" | "asilah" | "chefchaouen";

export type Stop = {
  id: StopId;
  /** Position on the map, % of its width / height. */
  x: number;
  y: number;
  /** Approximate distance (km) and drive (minutes) from Tangier; 0 = the start. */
  km: number;
  minutes: number;
  /** Recommended car; null = the whole fleet (the start). */
  car: string | null;
};

export const STOPS: Stop[] = [
  { id: "tanger", x: 6, y: 67, km: 0, minutes: 0, car: null },
  { id: "spartel", x: 28.6, y: 57, km: 14, minutes: 25, car: "renault-clio" },
  { id: "hercule", x: 45.2, y: 60, km: 17, minutes: 30, car: "renault-clio" },
  { id: "asilah", x: 67.8, y: 63, km: 46, minutes: 45, car: "hyundai-accent" },
  { id: "chefchaouen", x: 91.9, y: 57, km: 115, minutes: 120, car: "dacia-duster" },
];

export const TRIP_DAYS = 3;

/** Car of a stop: the recommended one, or the cheapest of the fleet for the start. */
export function stopCar(stop: Stop): Car {
  return (stop.car && carBySlug(stop.car)) || FLEET.find((c) => c.price === MIN_PRICE)!;
}

/** Price of the road trip: 3 days with the recommended car, picked up and returned at the same place. */
export const tripPrice = (stop: Stop) => quote({ car: stopCar(stop), days: TRIP_DAYS, pickup: "airport", dropoff: "airport", options: {} }).total;
