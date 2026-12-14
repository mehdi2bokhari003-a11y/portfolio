import { describe, expect, it } from "vitest";
import { currentColor, endTransition, initialLayers, layerCount, pickColor, type ColorLayers } from "./colorTransition";

describe("colour transition layers", () => {
  it("simple change: 2 layers during the reveal, 1 layer (new colour) after", () => {
    let s = initialLayers("noir");
    expect(layerCount(s)).toBe(1);
    s = pickColor(s, "marine");
    expect(s).toMatchObject({ base: "noir", top: "marine" });
    expect(layerCount(s)).toBe(2);
    expect(currentColor(s)).toBe("marine");
    s = endTransition(s, s.key);
    expect(s).toMatchObject({ base: "marine", top: null });
    expect(layerCount(s)).toBe(1);
  });

  it("picking the colour already shown does nothing", () => {
    const s = initialLayers("noir");
    expect(pickColor(s, "noir")).toBe(s);
  });

  it("3 clicks in 200 ms: each one finishes the previous, never more than 2 layers", () => {
    let s: ColorLayers = initialLayers("noir");
    const keys: number[] = [];
    for (const c of ["marine", "bordeaux", "vert"] as const) {
      s = pickColor(s, c);
      keys.push(s.key);
      expect(layerCount(s)).toBeLessThanOrEqual(2);
    }
    // base = the colour that was rising when the 3rd click came, top = the last pick
    expect(s).toMatchObject({ base: "bordeaux", top: "vert" });
    // animationend of the interrupted reveals arrive late: ignored
    expect(endTransition(s, keys[0])).toBe(s);
    expect(endTransition(s, keys[1])).toBe(s);
    s = endTransition(s, keys[2]);
    expect(s).toMatchObject({ base: "vert", top: null });
    expect(layerCount(s)).toBe(1);
  });

  it("going back to the old colour mid-transition settles on it with a single layer", () => {
    let s = pickColor(initialLayers("noir"), "marine");
    s = pickColor(s, "noir"); // marine is finished first, then noir rises over it
    expect(s).toMatchObject({ base: "marine", top: "noir" });
    s = endTransition(s, s.key);
    expect(s).toMatchObject({ base: "noir", top: null });
  });

  it("end (or fallback) twice is harmless", () => {
    let s = pickColor(initialLayers("noir"), "kaki");
    s = endTransition(s, s.key);
    expect(endTransition(s, s.key)).toBe(s);
  });

  it("reduced motion: the colour swaps directly, one layer", () => {
    const s = pickColor(initialLayers("noir"), "gris", false);
    expect(s).toMatchObject({ base: "gris", top: null });
    expect(layerCount(s)).toBe(1);
  });
});
