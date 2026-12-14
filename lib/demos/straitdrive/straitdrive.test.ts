import { describe, expect, it } from "vitest";
import { firstConflict, isRangeAvailable } from "./availability";
import { bodyOf, bookedDays, carBySlug, FLEET, MIN_PRICE } from "./fleet";
import { LONG_RENTAL_DAYS, ONE_WAY_FEE, quote, rentalDays } from "./pricing";
import { STOPS, stopCar, tripPrice } from "./roadtrips";
import { HOUR_PRESETS, SKIES, skyForHour, THEMES } from "./themes";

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
  it("a car in maintenance is never available", () => expect(isRangeAvailable(carBySlug("dacia-sandero")!, { start: 20, end: 21 }, new Set())).toBe(false));
  it("booked days are seeded (always the same) and a rented car is out from today", () => {
    const tucson = carBySlug("hyundai-tucson")!;
    expect([...bookedDays(tucson, 31, 10)]).toEqual([...bookedDays(tucson, 31, 10)]);
    for (const day of [10, 11, 12, 13, 14, 15]) expect(bookedDays(tucson, 31, 10).has(day)).toBe(true);
  });
  it("the coming week is free for the cars on the road (the default search finds them)", () => {
    for (const today of [1, 9, 15, 20])
      for (const car of FLEET.filter((c) => c.status === "available"))
        for (let d = today; d <= today + 8; d++) expect(bookedDays(car, 31, today).has(d)).toBe(false);
  });
});

describe("fleet", () => {
  it("15 cars, city cars cheaper than SUVs, prestige the dearest", () => {
    expect(FLEET).toHaveLength(15);
    const max = (cat: string) => Math.max(...FLEET.filter((c) => c.category === cat).map((c) => c.price));
    const min = (cat: string) => Math.min(...FLEET.filter((c) => c.category === cat).map((c) => c.price));
    expect(max("city")).toBeLessThan(min("suv"));
    expect(Math.max(...FLEET.filter((c) => c.category !== "prestige").map((c) => c.price))).toBeLessThan(min("prestige"));
  });
  it("the starting price is the cheapest car", () => expect(MIN_PRICE).toBe(Math.min(...FLEET.map((c) => c.price))));
  it("slugs are unique", () => expect(new Set(FLEET.map((c) => c.slug)).size).toBe(FLEET.length));
  it("every car has a side-view silhouette", () => {
    for (const c of FLEET) expect(["city", "sedan", "suv", "van", "hothatch", "coupe", "supersuv"]).toContain(bodyOf(c));
  });
  it("3D models: the Porsche, the Urus and the A45, each credited", () => {
    const with3d = FLEET.filter((c) => c.model3d);
    expect(with3d.map((c) => c.slug).sort()).toEqual(["lamborghini-urus", "mercedes-a45", "porsche-911"]);
    for (const c of with3d) {
      expect(c.model3d!.src).toBe(`/demos/straitdrive/models/${c.slug}.glb`);
      expect(c.model3d!.author && c.model3d!.sourceUrl && c.model3d!.license).toBeTruthy();
    }
    expect(carBySlug("mercedes-a45")!.model3d!.paint).toBeUndefined();
  });
});

describe("sky", () => {
  it("4 moods by hour", () => {
    expect(skyForHour(8)).toBe("morning");
    expect(skyForHour(12)).toBe("afternoon");
    expect(skyForHour(16)).toBe("afternoon");
    expect(skyForHour(17)).toBe("sunset");
    expect(skyForHour(19)).toBe("sunset");
    expect(skyForHour(20)).toBe("night");
    expect(skyForHour(2)).toBe("night");
  });
  it("each hour preset gives its own mood", () => {
    for (const p of HOUR_PRESETS) expect(skyForHour(Number.parseInt(p.time, 10))).toBe(p.sky);
  });
});

describe("hero text contrast (WCAG AA, 4.5:1)", () => {
  const rgb = (c: string): number[] => (c.startsWith("#") ? [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g)!.slice(0, 3).map(Number));
  const alpha = (c: string) => Number(c.match(/\/\s*([\d.]+)/)?.[1] ?? 1);
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  it.each(SKIES)("%s: text on the sky, the hill and the houses, through the veil", (sky) => {
    const t = THEMES[sky];
    const veil = (c: number[]) => mix(c, rgb(t.scrim), alpha(t.scrim));
    // The text spans y 150 → 430 of the 560 px sky gradient (s1 → s2 at 55 % → s3)
    const at = (y: number) => (y / 560 < 0.55 ? mix(rgb(t.s1), rgb(t.s2), y / 560 / 0.55) : mix(rgb(t.s2), rgb(t.s3), (y / 560 - 0.55) / 0.45));
    const behind = [...Array.from({ length: 29 }, (_, i) => at(150 + i * 10)), rgb(t.hill), mix(rgb(t.hill), rgb("#F4EEE4"), t.houses)];
    for (const bg of behind) expect(ratio(rgb(t.text), veil(bg))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("road trips", () => {
  it("5 stops from Tangier to Chefchaouen, further and further", () => {
    expect(STOPS.map((s) => s.id)).toEqual(["tanger", "spartel", "hercule", "asilah", "chefchaouen"]);
    for (let i = 1; i < STOPS.length; i++) expect(STOPS[i].km).toBeGreaterThanOrEqual(STOPS[i - 1].km);
  });
  it("recommended cars exist and can be booked; 3 days = 3 × the price", () => {
    for (const s of STOPS) {
      const car = stopCar(s);
      expect(car.status).not.toBe("maintenance");
      expect(tripPrice(s)).toBe(3 * car.price);
    }
  });
});
