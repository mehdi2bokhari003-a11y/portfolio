/**
 * PRIVATE customer demo (/demos/magasin): turns the Instagram screenshots in magasin-photos/
 * (never committed) into cut-out transparent WebP files in public/demos/magasin/products/.
 *
 *   npm i --no-save @imgly/background-removal-node   (local, free; kept out of package.json)
 *   node scripts/magasin-photos.mjs
 *
 * For each screenshot: crop to the garment (box chosen by looking at the image: removes the
 * Instagram dots/arrows and most of the props), remove the background, keep only the largest
 * opaque shape (drops wallets, sandals, perfume…), trim, export <name>-600.webp and <name>-1200.webp.
 * When the cut-out looks wrong, the square thumbnail on a light background is used instead
 * (FALLBACK below → <name>-600.webp / -1200.webp, opaque).
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

// Use the sharp bundled with @imgly/background-removal-node: two libvips copies in one process crash
const imglyRequire = createRequire(join(process.cwd(), "node_modules", "@imgly", "background-removal-node", "package.json"));
let sharp;
try {
  sharp = imglyRequire("sharp");
} catch {
  console.error("Missing @imgly/background-removal-node: npm i --no-save @imgly/background-removal-node");
  process.exit(1);
}

const SRC = "magasin-photos";
const OUT = join("public", "demos", "magasin", "products");
mkdirSync(OUT, { recursive: true });

// file → output name (<slug>-<colour>[-dos]) and crop box [x0, y0, x1, y1]
const JOBS = [
  ["cap02", "hoodie-reverie-noir", [110, 35, 650, 824]],
  ["cap01", "hoodie-reverie-noir-dos", [65, 80, 715, 826]],
  ["cap04", "hoodie-reverie-bordeaux", [80, 35, 645, 800]],
  ["cap03", "hoodie-reverie-bordeaux-dos", [80, 45, 675, 780]],
  ["cap06", "hoodie-reverie-vert", [80, 45, 655, 815]],
  ["cap05", "hoodie-reverie-vert-dos", [45, 30, 684, 770]],
  ["cap08", "hoodie-reverie-gris-chine", [50, 35, 645, 799]],
  ["cap07", "hoodie-reverie-gris-chine-dos", [35, 50, 655, 796]],
  ["cap09", "t-shirt-delave-twenty-four-kaki", [65, 170, 640, 670]],
  ["cap10", "t-shirt-delave-twenty-four-kaki-dos", [30, 145, 645, 695]],
  ["cap11", "t-shirt-delave-two-thousand-marine", [75, 185, 627, 680]],
  ["cap12", "t-shirt-delave-two-thousand-marine-dos", [80, 145, 634, 665]],
  ["cap13", "t-shirt-brode-blanc-blanc", [90, 185, 640, 690]],
  ["cap14", "t-shirt-brode-blanc-blanc-dos", [80, 135, 629, 685]],
  ["cap16", "t-shirt-route-222-bleu-ciel", [75, 190, 610, 665]],
  ["cap15", "t-shirt-route-222-bleu-ciel-dos", [80, 220, 610, 695]],
  ["cap17", "sneakers-new-balance-gris", [10, 115, 594, 705]],
  ["cap18", "sneakers-new-balance-noir", [5, 90, 583, 695]],
  ["cap19", "sneakers-asics-noir", [180, 495, 705, 785]],
];

// Props touching the garment (perfume boxes): polygons in screenshot pixels, erased after the cut-out
const ERASE = {
  // card holder + strap on the left (second polygon of the same screenshot)
  "cap10:wallet": [[0, 335], [150, 345], [152, 450], [0, 450]],
  cap09: [[515, 146], [584, 162], [555, 254], [503, 227]],
  cap11: [[0, 312], [60, 312], [165, 355], [172, 440], [0, 440]], // card holder + strap
  cap10: [[543, 108], [590, 112], [574, 210], [553, 215], [512, 192], [518, 138]],
  cap12: [[519, 102], [570, 116], [543, 226], [486, 207]],
  cap14: [[524, 104], [572, 106], [545, 215], [492, 190]],
};

function inside(x, y, poly) {
  let ok = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
}

// Cut-outs judged wrong after review ("à revoir"): exported as square thumbnails instead
const FALLBACK = new Set(["hoodie-reverie-bordeaux-dos", ...process.argv.slice(2)]);

/** Keeps the largest 8-connected region of alpha > 24 (in place). */
function keepLargest(data, w, h) {
  const label = new Int32Array(w * h);
  let best = 0;
  let bestSize = 0;
  let next = 1;
  const stack = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (label[i] || data[i * 4 + 3] <= 24) continue;
    let top = 0;
    let size = 0;
    stack[top++] = i;
    label[i] = next;
    while (top) {
      const p = stack[--top];
      size++;
      const x = p % w;
      const y = (p - x) / w;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const q = ny * w + nx;
          if (!label[q] && data[q * 4 + 3] > 24) {
            label[q] = next;
            stack[top++] = q;
          }
        }
    }
    if (size > bestSize) {
      bestSize = size;
      best = next;
    }
    next++;
  }
  for (let i = 0; i < w * h; i++) if (label[i] !== best) data[i * 4 + 3] = 0;
  return bestSize / (w * h);
}

async function exportSizes(img, name, opaque) {
  for (const size of [600, 1200]) {
    // Cut-outs keep their own proportions (longest side = size); thumbnails are square
    let s = img.clone().resize({ width: size, height: size, fit: opaque ? "cover" : "inside" });
    if (opaque) s = s.flatten({ background: "#F3F3F1" });
    await s.webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}-${size}.webp`));
  }
}

const { removeBackground } = await import("@imgly/background-removal-node");

for (const [file, name, [x0, y0, x1, y1]] of JOBS) {
  const cropped = await sharp(join(SRC, `${file}.png`))
    .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
    .png()
    .toBuffer();
  if (FALLBACK.has(name)) {
    // Square thumbnail on a light background (the photo's own background is kept)
    const sq = Math.max(x1 - x0, y1 - y0);
    const thumb = sharp(cropped).resize(sq, sq, { fit: "cover" });
    await exportSizes(thumb, name, true);
    console.log(`▢ ${name} (thumbnail)`);
    continue;
  }
  const blob = await removeBackground(new Blob([cropped], { type: "image/png" }), { model: "medium", output: { format: "image/png" } });
  const cut = Buffer.from(await blob.arrayBuffer());
  const { data, info } = await sharp(cut).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Firmer edges: faint halo → transparent, washed-out parts of the garment → opaque
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] < 40 ? 0 : data[i] > 150 ? 255 : Math.round(((data[i] - 40) / 110) * 255);
  for (const [key, poly] of Object.entries(ERASE))
    if (key.split(":")[0] === file)
      for (let y = 0; y < info.height; y++)
        for (let x = 0; x < info.width; x++) if (inside(x + x0, y + y0, poly)) data[(y * info.width + x) * 4 + 3] = 0;
  const share = keepLargest(data, info.width, info.height);
  const clean = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
  const trimmed = await sharp(clean).trim({ threshold: 1 }).png().toBuffer();
  await exportSizes(sharp(trimmed), name, false);
  console.log(`✓ ${name} (garment ${(share * 100).toFixed(0)} % of the crop)`);
}
