/**
 * Seeded pseudo-random generator (Park–Miller). The parking scene and the booked days come
 * from it: same seed → same result on the server and in the browser (no hydration mismatch).
 */
export type Rng = () => number;

export function createRng(seed: number): Rng {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
