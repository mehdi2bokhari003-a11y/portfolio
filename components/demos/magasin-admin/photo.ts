/**
 * Product photos added in the admin: resized and compressed in the browser (WebP), optionally with the
 * background removed (@imgly/background-removal, runs in the browser; its model is downloaded the
 * first time, then cached). The result is a data: URL saved with the product (demo: in this browser).
 */

const MAX = 900;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible."));
    img.src = src;
  });
}

/** Draws the image scaled to MAX, cropped to its visible pixels when it has transparency. */
async function toWebp(src: string, trim: boolean) {
  const img = await loadImage(src);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (trim) {
    const c = document.createElement("canvas");
    c.width = sw;
    c.height = sh;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const { data } = g.getImageData(0, 0, sw, sh);
    let x0 = sw;
    let y0 = sh;
    let x1 = 0;
    let y1 = 0;
    for (let y = 0; y < sh; y++)
      for (let x = 0; x < sw; x++)
        if (data[(y * sw + x) * 4 + 3] > 12) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 > x0 && y1 > y0) {
      const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
      sx = Math.max(0, x0 - pad);
      sy = Math.max(0, y0 - pad);
      sw = Math.min(img.naturalWidth - sx, x1 - x0 + pad * 2);
      sh = Math.min(img.naturalHeight - sy, y1 - y0 + pad * 2);
    }
  }
  const k = Math.min(1, MAX / Math.max(sw, sh));
  const out = document.createElement("canvas");
  out.width = Math.round(sw * k);
  out.height = Math.round(sh * k);
  out.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, out.width, out.height);
  return out.toDataURL("image/webp", 0.82);
}

const readFile = (f: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Fichier illisible."));
    r.readAsDataURL(f);
  });

/** Photo as it is (resized, compressed). */
export async function preparePhoto(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Choisissez une image (JPG, PNG, WebP…).");
  return toWebp(await readFile(file), false);
}

/** Photo with the background removed, then cropped to the garment. */
export async function cutOutPhoto(file: File, onProgress?: (msg: string) => void) {
  if (!file.type.startsWith("image/")) throw new Error("Choisissez une image (JPG, PNG, WebP…).");
  onProgress?.("Préparation du détourage…");
  const { removeBackground } = await import("@imgly/background-removal");
  const blob = await removeBackground(file, {
    output: { format: "image/png" },
    progress: (key: string, current: number, total: number) => {
      if (key.startsWith("fetch")) onProgress?.(`Téléchargement de l'outil de détourage… ${total ? Math.round((current / total) * 100) : 0} %`);
      else onProgress?.("Détourage en cours…");
    },
  });
  onProgress?.("Finalisation…");
  return toWebp(await readFile(blob), true);
}
