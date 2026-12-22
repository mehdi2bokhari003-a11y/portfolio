/**
 * Records the looping preview videos shown in the MY WORK cards.
 *
 *   npm run record-previews              → every site below that has a URL
 *   npm run record-previews -- kinedoc   → one site only
 *   npm run record-previews -- --phone   → only re-derive phone.* from every existing desktop.mp4
 *                                          (also the ones recorded by hand, e.g. insurance-agency)
 *
 * Each site is recorded at desktop size (1440×900). The phone files are the SAME recording,
 * scaled to 720 px wide: on a phone the card shows the whole page, like on a computer.
 * (A portrait 390×844 recording, cropped to the card's landscape frame, only showed the site's
 * header. Add "mobile" to RECORDED to record one again; the scenario still handles it.)
 *
 * For each recorded viewport:
 *   1. Playwright records a ~12 s scenario: page loaded at the top, slow scroll down almost
 *      immediately (so the preview visibly moves), back to the top, CTA hover (desktop) or
 *      menu open/close (mobile), short pause at the top.
 *      It starts and ends on the same frame (top of the page, nothing hovered or open),
 *      so the video loops without a visible jump.
 *   2. ffmpeg trims the page-load part and exports, without sound:
 *      <variant>.mp4 (H.264) and <variant>.webm (VP9), each ≤ 2 MB, + <variant>.webp (poster = first frame).
 *   3. From desktop.mp4: phone.mp4 / phone.webm (720 px wide, lighter for mobile data) + phone.webp.
 * Output: public/previews/<slug>/
 *
 * Demos hosted by this portfolio (url starting with "/") are recorded from a running copy of it:
 * PREVIEW_BASE=<origin> (default http://localhost:3100). Use a production server (`npm run build`
 * then `npx next start -p 3100`): the dev server adds Next's floating indicator to every page.
 * Sites whose home fits on one screen (the digital menus) play a `journey` instead of the scroll:
 * home → menu → a few taps → back home, so the loop also starts and ends on the same frame.
 *
 * Needs: `npx playwright install chromium` once, and ffmpeg on the PATH (or FFMPEG=<path to ffmpeg>).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Locator, type Page } from "playwright";

type Site = {
  slug: string;
  /** null: not online yet, skipped. "/demos/…": a demo of this portfolio, read from PREVIEW_BASE. */
  url: string | null;
  /** Main call-to-action, hovered on desktop. */
  cta?: string;
  /** Mobile menu buttons. */
  menuOpen?: string;
  menuClose?: string;
  /** Replaces the scroll scenario (≈ 12.5 s, must end on the first frame). */
  journey?: (page: Page, mobile: boolean) => Promise<void>;
};

const BASE = process.env.PREVIEW_BASE || "http://localhost:3100";

const SITES: Site[] = [
  {
    slug: "unite-fighters-tangier",
    url: "https://www.unitefighterstangier.com",
    cta: 'a:has-text("Book a free trial")',
    menuOpen: 'button[aria-label="Open menu"]',
    menuClose: 'button[aria-label="Close menu"]',
  },
  {
    // Temporary Vercel address: update it when the domain is bought
    slug: "kinedoc",
    url: "https://kinedoc-demo.vercel.app/",
    cta: 'a[href="#rdv"]:has-text("Prendre rendez-vous") >> nth=1', // hero button (nth=0 is in the header)
    menuOpen: 'button[aria-label="Ouvrir le menu"]',
    menuClose: 'button[aria-label="Fermer le menu"]',
  },
  {
    slug: "car-rental",
    url: "/demos/straitdrive?lang=fr",
    cta: 'button:has-text("Voir les voitures disponibles")',
  },
  {
    slug: "real-estate",
    url: "/demos/les-voiles?lang=fr",
    cta: 'a[href="#contact"]:has-text("Prendre rendez-vous")',
  },
  {
    slug: "fashion",
    url: "/demos/brume",
    cta: 'a[href^="/demos/brume/produit/"]',
  },
  {
    slug: "digital-menu",
    url: "/demos/maison-ambre?lang=fr",
    // Welcome → "Voir la carte" → the turning tray: next dish twice, another category → back home
    journey: async (page, mobile) => {
      await wait(page, 600);
      await press(page, page.locator('a[href="/demos/maison-ambre/carte"]').first(), mobile);
      await wait(page, 1500);
      await press(page, page.locator('button[aria-label="Plat suivant"]').first(), mobile);
      await wait(page, 1300);
      await press(page, page.locator('button[aria-label="Plat suivant"]').first(), mobile);
      await wait(page, 1300);
      await press(page, page.locator('[role="group"] button:has-text("Tajines")').first(), mobile);
      await wait(page, 1800);
      await press(page, page.locator('a[aria-label="Accueil Maison Ambre"]').first(), mobile);
      await page.mouse.move(VARIANTS.desktop.viewport.width / 2, 10);
      await wait(page, 1800); // welcome fades back in: first frame again
    },
  },
  {
    slug: "cafe-noisette",
    url: "/demos/cafe-noisette?lang=fr",
    // Welcome → "Voir la carte" → scroll the drinks, another category → back home
    journey: async (page, mobile) => {
      await wait(page, 600);
      await press(page, page.locator('a[href="/demos/cafe-noisette/carte"]').first(), mobile);
      await wait(page, 1100);
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      await scrollTo(page, Math.min(max, 700), 2200);
      await wait(page, 400);
      await scrollTo(page, 0, 1400);
      await press(page, page.locator('[role="tab"]:has-text("Glacés et jus")').first(), mobile);
      await wait(page, 1700);
      await press(page, page.locator('a[aria-label="Accueil Café Noisette"]').first(), mobile);
      await page.mouse.move(VARIANTS.desktop.viewport.width / 2, 10);
      await wait(page, 1800);
    },
  },
];

const VARIANTS = {
  desktop: { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
} as const;

/** Viewports actually recorded. */
const RECORDED: (keyof typeof VARIANTS)[] = ["desktop"];
const PHONE_WIDTH = 720; // ≈ 2.5× the card's frame width on a 390 px phone

const DURATION = 12; // seconds kept in the final video
const MAX_BYTES = 2_000_000; // ≤ 2 MB per file
const FFMPEG = process.env.FFMPEG || "ffmpeg";

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);

/** Eased scroll to `y` over `ms`, driven by requestAnimationFrame inside the page. */
async function scrollTo(page: Page, y: number, ms: number) {
  await page.evaluate(
    ([target, duration]) =>
      new Promise<void>((resolve) => {
        // The site may use `scroll-behavior: smooth`: every small step would start its own
        // smooth scroll and cancel the previous one (the page barely moves, then jumps)
        document.documentElement.style.scrollBehavior = "auto";
        document.body.style.scrollBehavior = "auto";
        const from = window.scrollY;
        const start = performance.now();
        const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          window.scrollTo({ top: from + (target - from) * ease(t), behavior: "instant" });
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    [y, ms] as const,
  );
}

/** Desktop: the pointer glides to the element, rests (hover state), clicks. Phone: a tap. */
async function press(page: Page, target: Locator, mobile: boolean) {
  if (mobile) return target.tap();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
  await wait(page, 500);
  await page.mouse.down();
  await page.mouse.up();
}

/** The scenario, ≈ 12.5 s: DURATION seconds are kept, starting 0.3 s in. Few still moments. */
async function scenario(page: Page, site: Site, mobile: boolean) {
  if (site.journey) return site.journey(page, mobile);
  const vh = mobile ? VARIANTS.mobile.viewport.height : VARIANTS.desktop.viewport.height;
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const depth = Math.min(max, vh * 2.6);

  await wait(page, 500); // top of the page (first frame of the loop)
  await scrollTo(page, depth, 4600); // slow scroll down
  await wait(page, 500);
  await scrollTo(page, 0, 2600); // back to the top
  if (!mobile && site.cta && (await page.locator(site.cta).first().isVisible())) {
    const box = (await page.locator(site.cta).first().boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
    await wait(page, 1300);
    await page.mouse.move(box.x + box.width / 2, 10, { steps: 10 }); // leave: hover state off again
    await wait(page, 600);
  } else if (mobile && site.menuOpen && (await page.locator(site.menuOpen).first().isVisible())) {
    await page.locator(site.menuOpen).first().tap();
    await wait(page, 1300);
    // Close: dedicated button if there is one, else the same toggle, else Escape
    const close = site.menuClose ? page.locator(site.menuClose).first() : null;
    if (close && (await close.isVisible())) await close.tap();
    else if (await page.locator(site.menuOpen).first().isVisible()) await page.locator(site.menuOpen).first().tap();
    else await page.keyboard.press("Escape");
    await wait(page, 700);
  } else {
    await wait(page, 2000);
  }
  await wait(page, 1300); // back on the first frame
}

function encode(raw: string, offset: number, outDir: string, variant: string) {
  const size = (f: string) => statSync(f).size;
  const run = (args: string[]) => execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args]);
  const trim = ["-ss", offset.toFixed(2), "-t", String(DURATION), "-i", raw, "-an"];

  const mp4 = join(outDir, `${variant}.mp4`);
  for (const crf of [24, 27, 30, 33, 36, 40]) {
    run([...trim, "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
    if (size(mp4) <= MAX_BYTES) break;
  }

  const webm = join(outDir, `${variant}.webm`);
  for (const crf of [34, 38, 42, 46, 50]) {
    run([...trim, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf), "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", webm]);
    if (size(webm) <= MAX_BYTES) break;
  }

  // Poster = first frame of the final video, so the switch poster → video is seamless
  const poster = join(outDir, `${variant}.webp`);
  run(["-i", mp4, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", poster]);

  for (const f of [mp4, webm, poster]) {
    const kb = Math.round(size(f) / 1024);
    console.log(`  ${f}  ${kb} kB${size(f) > MAX_BYTES ? "  ⚠ over 2 MB" : ""}`);
  }
}

/** phone.* = desktop.mp4 scaled down (same frames, same loop), for screens under 768 px. */
function encodePhone(outDir: string) {
  const size = (f: string) => statSync(f).size;
  const run = (args: string[]) => execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args]);
  const src = join(outDir, "desktop.mp4");
  const scale = ["-vf", `scale=${PHONE_WIDTH}:-2:flags=lanczos`, "-an"];
  const mp4 = join(outDir, "phone.mp4");
  run(["-i", src, ...scale, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
  const webm = join(outDir, "phone.webm");
  run(["-i", src, ...scale, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", webm]);
  const poster = join(outDir, "phone.webp");
  run(["-i", mp4, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", poster]);
  for (const f of [mp4, webm, poster]) console.log(`  ${f}  ${Math.round(size(f) / 1024)} kB`);
}

async function record(site: Site & { url: string }) {
  const browser = await chromium.launch();
  const outDir = join("public", "previews", site.slug);
  mkdirSync(outDir, { recursive: true });

  for (const variant of RECORDED) {
    const opts = VARIANTS[variant];
    const tmp = mkdtempSync(join(tmpdir(), "preview-"));
    const context = await browser.newContext({ ...opts, recordVideo: { dir: tmp, size: opts.viewport } });
    const created = Date.now(); // the video starts (about) now
    const page = await context.newPage();
    await page.goto(new URL(site.url, BASE).href, { waitUntil: "networkidle" });
    await wait(page, 2500); // let entrance animations finish
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.mouse.move(opts.viewport.width / 2, 10);
    await wait(page, 300);

    const offset = (Date.now() - created) / 1000 + 0.3;
    await scenario(page, site, opts.isMobile);
    await context.close(); // writes the raw video

    const raw = join(tmp, readdirSync(tmp).find((f) => f.endsWith(".webm"))!);
    console.log(`${site.slug} / ${variant}`);
    encode(raw, offset, outDir, variant);
    rmSync(tmp, { recursive: true, force: true });
  }
  await browser.close();
  console.log(`${site.slug} / phone`);
  encodePhone(outDir);
}

const only = process.argv[2];
if (only === "--phone") {
  const root = join("public", "previews");
  for (const slug of readdirSync(root)) {
    if (!existsSync(join(root, slug, "desktop.mp4"))) continue;
    console.log(`${slug} / phone`);
    encodePhone(join(root, slug));
  }
  process.exit(0);
}
for (const site of SITES) {
  if (only && site.slug !== only) continue;
  if (!site.url) {
    console.warn(`⚠ ${site.slug}: no URL yet, skipped`);
    continue;
  }
  await record(site as Site & { url: string });
}
