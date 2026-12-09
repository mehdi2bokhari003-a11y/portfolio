/** Body colours of the 3D sheet ("origin" = the model's own paint). Kept apart from Viewer3D so the page never imports model-viewer. */
export const SWATCHES = [
  { id: "origin", hex: null },
  { id: "white", hex: "#F2F2EE" },
  { id: "black", hex: "#141518" },
  { id: "grey", hex: "#8A9099" },
  { id: "red", hex: "#B3182B" },
  { id: "blue", hex: "#1F4E9A" },
] as const;
export type SwatchId = (typeof SWATCHES)[number]["id"];
