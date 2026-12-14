/**
 * Mobile tap-target and text-size check (390 × 844, touch).
 *
 *   npm run a11y:mobile                          → http://localhost:3000
 *   npm run a11y:mobile -- https://my-site.app   → any address
 *
 * Lists every visible clickable element smaller than 44 × 44 px and every visible text
 * rendered under 12 px, on the home page and the legal pages. Exit code 1 if anything is found.
 * Exceptions (with their reason) are listed in EXCEPTIONS below.
 * Needs `npx playwright install chromium` once.
 */
import { chromium, type Page } from "playwright";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PAGES = ["/", "/legal", "/privacy", "/demos/straitdrive", "/demos/brume", "/demos/brume/produit/hoodie-reverie", "/demos/brume/cabine", "/demos/brume-admin"];
const MIN_TARGET = 44;
const MIN_TEXT = 12;

/** CSS selectors that are allowed to break the rules, and why. */
const EXCEPTIONS: { selector: string; reason: string }[] = [
  // WCAG 2.5.8 exception: a link inside a sentence is sized by the text around it
  { selector: "main p a, main li a", reason: "inline link inside running text (legal pages)" },
];

type Finding = { page: string; kind: "target" | "text"; what: string; size: string };

async function audit(page: Page, path: string): Promise<Finding[]> {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  // Scroll through the page so lazy / scroll-triggered content is laid out, then back to the top
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);

  return page.evaluate(
    ({ path, MIN_TARGET, MIN_TEXT, exceptions }) => {
      const out: { page: string; kind: "target" | "text"; what: string; size: string }[] = [];
      const excepted = (el: Element) => exceptions.some((sel) => el.matches(sel));
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) return false; // collapsed
        for (let n: Element | null = el; n; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false;
          // visually hidden (sr-only: clip rect(0 0 0 0) / clip-path inset(50%))
          if (s.position === "absolute" && (s.clip === "rect(0px, 0px, 0px, 0px)" || s.clipPath === "inset(50%)")) return false;
        }
        return !el.closest("[inert], dialog:not([open])");
      };
      const label = (el: Element) =>
        `<${el.tagName.toLowerCase()}> "${(el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 50)}"`;

      // 1. Tap targets
      const clickable = document.querySelectorAll<HTMLElement>(
        'a[href], button, summary, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])',
      );
      for (const el of clickable) {
        if (!visible(el) || excepted(el)) continue;
        if (el.getAttribute("tabindex") === "-1" && el.getAttribute("aria-hidden") === "true") continue; // decorative duplicate
        const r = el.getBoundingClientRect();
        if (r.height < MIN_TARGET - 0.5 || r.width < MIN_TARGET - 0.5)
          out.push({ page: path, kind: "target", what: label(el), size: `${Math.round(r.width)}×${Math.round(r.height)}px` });
      }

      // 2. Text size (each element that directly holds visible text)
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const seen = new Set<Element>();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el || seen.has(el) || !n.textContent?.trim()) continue;
        seen.add(el);
        if (el.closest("script, style, noscript, svg") || !visible(el) || excepted(el)) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < MIN_TEXT - 0.01) out.push({ page: path, kind: "text", what: label(el), size: `${size}px` });
      }
      return out;
    },
    { path, MIN_TARGET, MIN_TEXT, exceptions: EXCEPTIONS.map((e) => e.selector) },
  );
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
const findings: Finding[] = [];
for (const path of PAGES) findings.push(...(await audit(page, path)));
await browser.close();

console.log(`Mobile check (390 px) on ${BASE}`);
console.log(`Exceptions: ${EXCEPTIONS.map((e) => `${e.selector} (${e.reason})`).join("; ") || "none"}`);
if (!findings.length) {
  console.log(`✓ No tap target under ${MIN_TARGET}×${MIN_TARGET}px, no text under ${MIN_TEXT}px.`);
} else {
  console.log(`✖ ${findings.length} issue(s):`);
  for (const f of findings) console.log(`  [${f.page}] ${f.kind === "target" ? "tap target" : "text"} ${f.size}  ${f.what}`);
  process.exitCode = 1;
}
