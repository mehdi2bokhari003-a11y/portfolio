import { existsSync } from "node:fs";
import { join } from "node:path";
import { CREDITS } from "./credits";
import { describe, expect, it } from "vitest";
import { firstConflict, isRangeAvailable } from "./availability";
import { bookedDays, carBySlug, FLEET } from "./fleet";
import { isFiltered, matches, NO_FILTERS } from "./filters";
import { LONG_RENTAL_DAYS, ONE_WAY_FEE, quote, rentalDays } from "./pricing";
import { buildScene } from "./scene";

const picanto = carBySlug("kia-picanto")!;
const d = (day: number, hour = 10) => new Date(2026, 11, day, hour, 0);

describe("rental days", () => {
  it("counts every started 24 h, minimum 1", () => {
    expect(rentalDays(d(10, 10), d(10, 18))).toBe(1);
    expect(rentalDays(d(10, 10), d(11, 10))).toBe(1);
    expect(rentalDays(d(10, 10), d(11, 11))).toBe(2);
    expect(rentalDays(d(10, 10), d(17, 10))).toBe(7);
  });
  it("is 0 when the return is not after the pick-up", () => {
    expect(rentalDays(d(10), d(10))).toBe(0);
    expect(rentalDays(d(12), d(10))).toBe(0);
  });
});

describe("price", () => {
  const base = { car: picanto, pickup: "airport", dropoff: "airport", options: {} } as const;
  it("days × price per day", () => {
    expect(quote({ ...base, days: 3 })).toMatchObject({ base: 750, discount: 0, oneWayFee: 0, total: 750 });
  });
  it(`−10 % from ${LONG_RENTAL_DAYS} days, not before`, () => {
    expect(quote({ ...base, days: 6 }).discount).toBe(0);
    expect(quote({ ...base, days: 7 })).toMatchObject({ base: 1750, discount: 175, total: 1575 });
  });
  it("options: per day or flat", () => {
    const q = quote({ ...base, days: 3, options: { childSeat: true, delivery: true, fullInsurance: true } });
    expect(q.options).toEqual([
      { id: "childSeat", amount: 90 },
      { id: "delivery", amount: 150 },
      { id: "fullInsurance", amount: 240 },
    ]);
    expect(q.total).toBe(750 + 90 + 150 + 240);
  });
  it("one-way fee when the return place differs", () => {
    expect(quote({ ...base, days: 2, dropoff: "port" })).toMatchObject({ oneWayFee: ONE_WAY_FEE, total: 500 + ONE_WAY_FEE });
  });
  it("no dates → total 0", () => {
    expect(quote({ ...base, days: 0, dropoff: "port", options: { delivery: true } }).total).toBe(0);
  });
});

describe("availability", () => {
  const booked = new Set([12, 13, 14]);
  it("free range", () => expect(isRangeAvailable(picanto, { start: 5, end: 9 }, booked)).toBe(true));
  it("range over a booked day", () => {
    expect(isRangeAvailable(picanto, { start: 10, end: 13 }, booked)).toBe(false);
    expect(firstConflict({ start: 10, end: 13 }, booked)).toBe(12);
  });
  it("days in the past are not available", () => expect(isRangeAvailable(picanto, { start: 3, end: 5 }, booked, 4)).toBe(false));
  it("a car in maintenance is never available", () => expect(isRangeAvailable(carBySlug("renault-clio")!, { start: 20, end: 21 }, new Set())).toBe(false));
  it("booked days are seeded (always the same) and a rented car is out from today", () => {
    const tucson = carBySlug("hyundai-tucson")!;
    expect([...bookedDays(tucson, 31, 10)]).toEqual([...bookedDays(tucson, 31, 10)]);
    for (const day of [10, 11, 12]) expect(bookedDays(tucson, 31, 10).has(day)).toBe(true);
  });
});

describe("filters", () => {
  it("no filter → the whole fleet", () => {
    expect(FLEET.filter((c) => matches(c, NO_FILTERS))).toHaveLength(12);
    expect(isFiltered(NO_FILTERS)).toBe(false);
  });
  it("category", () => {
    expect(FLEET.filter((c) => matches(c, { ...NO_FILTERS, category: "suv" })).map((c) => c.slug)).toEqual(["dacia-duster", "kia-sportage", "hyundai-tucson", "peugeot-3008"]);
  });
  it("gearbox + budget", () => {
    const f = { category: "all", gearbox: "auto", maxPrice: 350 } as const;
    expect(FLEET.filter((c) => matches(c, f)).map((c) => c.slug)).toEqual(["hyundai-i10", "peugeot-208", "hyundai-accent"]);
    expect(isFiltered(f)).toBe(true);
  });
});

describe("fleet and scene", () => {
  it("12 cars, city cars cheaper than SUVs", () => {
    expect(FLEET).toHaveLength(12);
    const max = (cat: string) => Math.max(...FLEET.filter((c) => c.category === cat).map((c) => c.price));
    const min = (cat: string) => Math.min(...FLEET.filter((c) => c.category === cat).map((c) => c.price));
    expect(max("city")).toBeLessThan(min("suv"));
  });
  it("every photo flagged in the fleet exists, and has a credit", () => {
    for (const c of FLEET.filter((c) => c.photo)) {
      expect(existsSync(join("public", "demos", "straitdrive", "photos", `${c.slug}.webp`))).toBe(true);
      expect(CREDITS.some((p) => p.file === `${c.slug}.webp`)).toBe(true);
    }
  });
  it("the scene is deterministic (no hydration mismatch)", () => expect(buildScene()).toEqual(buildScene()));
});
