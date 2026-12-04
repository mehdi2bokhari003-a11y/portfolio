import { describe, expect, it } from "vitest";
import { currentColor, endTransition, initialLayers, layerCount, pickColor, type ColorLayers } from "./colorTransition";

describe("colour transition layers", () => {
  it("simple change: 2 layers during the reveal, 1 layer (new colour) after", () => {
    let s = initialLayers("brume");
    expect(layerCount(s)).toBe(1);
    s = pickColor(s, "atlantique");
    expect(s).toMatchObject({ base: "brume", top: "atlantique" });
    expect(layerCount(s)).toBe(2);
    expect(currentColor(s)).toBe("atlantique");
    s = endTransition(s, s.key);
    expect(s).toMatchObject({ base: "atlantique", top: null });
    expect(layerCount(s)).toBe(1);
  });

  it("picking the colour already shown does nothing", () => {
    const s = initialLayers("brume");
    expect(pickColor(s, "brume")).toBe(s);
  });

  it("3 clicks in 200 ms: each one finishes the previous, never more than 2 layers", () => {
    let s: ColorLayers = initialLayers("brume");
    const keys: number[] = [];
    for (const c of ["atlantique", "orange-brule", "fuchsia"] as const) {
      s = pickColor(s, c);
      keys.push(s.key);
      expect(layerCount(s)).toBeLessThanOrEqual(2);
    }
    // base = the colour that was rising when the 3rd click came, top = the last pick
    expect(s).toMatchObject({ base: "orange-brule", top: "fuchsia" });
    // animationend of the interrupted reveals arrive late: ignored
    expect(endTransition(s, keys[0])).toBe(s);
    expect(endTransition(s, keys[1])).toBe(s);
    s = endTransition(s, keys[2]);
    expect(s).toMatchObject({ base: "fuchsia", top: null });
    expect(layerCount(s)).toBe(1);
  });

  it("going back to the old colour mid-transition settles on it with a single layer", () => {
    let s = pickColor(initialLayers("brume"), "atlantique");
    s = pickColor(s, "brume"); // atlantique is finished first, then brume rises over it
    expect(s).toMatchObject({ base: "atlantique", top: "brume" });
    s = endTransition(s, s.key);
    expect(s).toMatchObject({ base: "brume", top: null });
  });

  it("end (or fallback) twice is harmless", () => {
    let s = pickColor(initialLayers("brume"), "sauge");
    s = endTransition(s, s.key);
    expect(endTransition(s, s.key)).toBe(s);
  });

  it("reduced motion: the colour swaps directly, one layer", () => {
    const s = pickColor(initialLayers("brume"), "cacao", false);
    expect(s).toMatchObject({ base: "cacao", top: null });
    expect(layerCount(s)).toBe(1);
  });
});
