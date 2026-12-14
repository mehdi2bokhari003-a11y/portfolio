/**
 * Selected projects (MY WORK section), in display order.
 *
 * type:     "client" (real client work) or "concept" (self-initiated, fictitious business).
 * liveUrl:  site opened on click (interactive window, or new tab), TODO, or null if not online.
 *           Badge: "VIEW PROJECT" (client) / "LIVE DEMO" (concept), "COMING SOON" without a URL.
 * preview:  dynamic visual in the card's browser frame:
 *           - { kind: "video", desktop, mobile? }: files recorded by `npm run record-previews`
 *             into public/previews/<slug>/ (mobile is used under 768 px)
 *           - { kind: "live", url }: the real site in a scaled-down iframe (demo URL with ?attract=1)
 * image:    static fallback when there is no preview: file in public/projects/ + alt text, or TODO.
 * features: optional short list of key features, shown on the card.
 */
import type { Todo } from "@/lib/todo";

export type VideoSource = { mp4: string; webm: string; poster: string };

export type Preview =
  | { kind: "video"; desktop: VideoSource; mobile?: VideoSource }
  | { kind: "live"; url: string; /** Image shown until the iframe is ready. */ poster?: string };

export type Project = {
  slug: string;
  type: "client" | "concept";
  /** TODO → the card shows the first part of `category` instead. */
  title: string;
  category: string;
  description: string;
  tags: string[];
  features?: string[];
  liveUrl: string | null;
  preview?: Preview;
  image: { src: string; alt: string; width: number; height: number } | Todo;
  /** Small caption on the visual (e.g. to state that data is fictitious). */
  note?: string;
  /** Second link on the card (e.g. the demo's admin), opened in a new tab. */
  extraLink?: { label: string; href: string };
};

/** Paths of the files written by scripts/record-previews.ts. */
const recorded = (slug: string, variant: "desktop" | "mobile"): VideoSource => ({
  mp4: `/previews/${slug}/${variant}.mp4`,
  webm: `/previews/${slug}/${variant}.webm`,
  poster: `/previews/${slug}/${variant}.webp`,
});

export const projects: Project[] = [
  {
    slug: "unite-fighters-tangier",
    type: "client",
    title: "Northern Fighters Tangier",
    category: "Combat sports club · Website + admin",
    description: "Public website and admin back office for a combat sports club in Tangier.",
    tags: ["Next.js", "Admin dashboard", "Responsive"],
    // Real screenshot of the live homepage (captured from the public site).
    image: { src: "/projects/uft.webp", alt: "Homepage of the Northern Fighters Tangier website", width: 1280, height: 800 },
    liveUrl: "https://www.unitefighterstangier.com",
    preview: { kind: "video", desktop: recorded("unite-fighters-tangier", "desktop"), mobile: recorded("unite-fighters-tangier", "mobile") },
  },
  {
    slug: "kinedoc",
    type: "client",
    title: "KINEDOC",
    category: "Physiotherapy clinic · Full-stack app",
    description: "Full-stack application for a physiotherapy clinic in Tangier.",
    tags: ["Full-stack", "Dashboard"],
    image: { src: "/previews/kinedoc/desktop.webp", alt: "Homepage of the KINEDOC physiotherapy clinic website", width: 1440, height: 900 },
    // Temporary Vercel address: replace it with the domain once bought, then run
    // `npm run record-previews -- kinedoc` (after updating the URL in scripts/record-previews.ts)
    liveUrl: "https://kinedoc-demo.vercel.app/",
    preview: { kind: "video", desktop: recorded("kinedoc", "desktop"), mobile: recorded("kinedoc", "mobile") },
  },
  {
    slug: "car-rental",
    type: "concept",
    // Fictitious agency (no real "StraitDrive" / "Strait Drive" rental agency found in Tangier)
    title: "StraitDrive",
    category: "Car rental platform · Concept project",
    description:
      "A booking site for a fictional car rental agency in Tangier: coastal road hero, time-of-day sky, cars as the menu, 3D models, road trips. Stop a passing car, turn it around in 3D, then book it with a live price and a pre-filled WhatsApp message.",
    features: [
      "Coastal road hero: the sky follows the chosen pick-up time (morning, afternoon, sunset, night)",
      "Cars as the menu: click a passing car to stop it and see its card",
      "3D models with colour swatches and augmented reality",
      "Road trips from Tangier, with the recommended car and its 3-day price",
      "Live price calculator and booking on WhatsApp, French / English",
    ],
    tags: ["Next.js", "TypeScript", "TailwindCSS", "SVG", "3D / model-viewer"],
    image: { src: "/projects/straitdrive.webp", alt: "StraitDrive website: the Tangier corniche at sunset, cars driving along the coastal road with their daily price", width: 1600, height: 1000 },
    // A route of this portfolio: app/(demos)/demos/straitdrive
    liveUrl: "/demos/straitdrive",
    preview: { kind: "live", url: "/demos/straitdrive?attract=1&lang=en", poster: "/projects/straitdrive.webp" },
  },
  {
    slug: "real-estate",
    type: "concept",
    // Fictitious residence (no real residence or agency named "Les Voiles" found in Tangier)
    title: "Les Voiles",
    category: "Real estate website · Concept project",
    description:
      "A sales website for a fictional seafront residence in Tangier where the tower itself is the menu: hover a floor to see its apartment, price and status, then zoom into an interactive 3D floor plan.",
    features: [
      "Interactive tower: 24 apartments with live status (available, reserved, sold)",
      "Animated zoom into an isometric 3D floor plan, room by room",
      "Four price ranges by height, generated from a single data file",
      "Shareable floor links, full keyboard navigation, French / English",
      "Viewing request form pre-filled with the chosen floor",
    ],
    tags: ["Next.js", "TypeScript", "TailwindCSS", "SVG"],
    image: { src: "/projects/les-voiles.webp", alt: "Les Voiles website: a glass tower at dusk facing the Strait, each floor clickable", width: 1600, height: 1000 },
    // Built by the les-voiles project (npm run export:portfolio) into public/demos/les-voiles/
    liveUrl: "/demos/les-voiles",
    // English preview (the portfolio is in English); the demo itself stays French by default
    preview: { kind: "live", url: "/demos/les-voiles?attract=1&lang=en", poster: "/projects/les-voiles.webp" },
  },
  {
    slug: "fashion",
    type: "concept",
    // Fictional multi-brand shop (no "BRUME" streetwear shop found in Tangier). Garment photos:
    // a real Tangier shop's pieces, used with its permission (its name and accounts are not shown).
    title: "BRUME",
    category: "Fashion e-commerce · Concept project",
    description:
      "An online shop and its admin for a fictional multi-brand streetwear store in Tangier: best-sellers on a clothing rack, a fitting room to build an outfit, and orders sent on WhatsApp. The owner runs prices, stock, orders and the till from a phone.",
    features: [
      "Best-sellers on an interactive clothing rack, product pages with colours and front / back view",
      "Fitting room: pick a top, trousers and sneakers, turn the outfit around",
      "Cash-on-delivery checkout on WhatsApp, promo codes, sold-out sizes",
      "Admin: orders, stock by size, products and photos with background removal, till, promos",
      "The shop follows the admin live (demo data kept in the browser)",
    ],
    tags: ["Next.js", "TypeScript", "TailwindCSS", "PWA"],
    image: { src: "/projects/brume.webp", alt: "BRUME website: best-sellers hanging on a clothing rack, hoodies and t-shirts", width: 1600, height: 1000 },
    // Routes of this portfolio: app/(demos)/demos/brume and app/(demos)/demos/brume-admin
    liveUrl: "/demos/brume",
    extraLink: { label: "Open the admin", href: "/demos/brume-admin" },
    preview: { kind: "live", url: "/demos/brume?attract=1", poster: "/projects/brume.webp" },
  },
];
