/**
 * Selected projects (MY WORK section), in display order.
 *
 * kind:     "client" (real client work) or "demo" (self-initiated, fictitious business).
 *           Shown as a small "Client" / "Demo" pill on the card.
 * category: business sector, used by the filter buttons above the cards (see `categories`).
 * categoryLabel: the text shown on the card ("Combat sports club · Website + admin").
 * liveUrl:  site opened on click (interactive window, or new tab), TODO, or null if not online.
 *           Badge: "VIEW PROJECT" (client) / "LIVE DEMO" (concept), "COMING SOON" without a URL.
 * internal: the client's internal tool: never a link, badge "PRIVATE TOOL". Show invented data only (say so in `note`).
 * preview:  dynamic visual in the card's browser frame:
 *           - { kind: "video", desktop, phone? }: files recorded by `npm run record-previews`
 *             into public/previews/<slug>/. phone = the same recording 720 px wide, used under 768 px
 *             (the whole page, like on a computer, but lighter to download)
 *           - { kind: "live", url }: the real site in a scaled-down iframe (demo URL with ?attract=1).
 *             No project uses it any more: every card has a recorded video, demos included.
 * image:    static fallback when there is no preview: file in public/projects/ + alt text, or TODO.
 * caseStudy: shown under the name, in three tabs: need, what I built, result. Facts only: no figure
 *           or quote that the client has not confirmed. Concept projects say they are fictional.
 * Values written { en, fr } exist in both languages; getProjects(lang) returns one language.
 */
import { type L, type Lang, type Localized, localize } from "@/lib/lang";
import type { Todo } from "@/lib/todo";

/** Filter order. A category with no project gets no button. */
export const categories = ["restauration", "sante", "sport", "commerce", "immobilier", "gestion"] as const;
export type Category = (typeof categories)[number];
export type ProjectKind = "client" | "demo";

export type VideoSource = { mp4: string; webm: string; poster: string };

type PreviewSource =
  | { kind: "video"; desktop: VideoSource; phone?: VideoSource }
  | { kind: "live"; url: string | L; /** Image shown until the iframe is ready. */ poster?: string };

type ProjectSource = {
  slug: string;
  kind: ProjectKind;
  /** TODO → the card shows the first part of `categoryLabel` instead. */
  title: string | L;
  category: Category;
  categoryLabel: L;
  caseStudy: { need: L; built: L<string[]>; result: L };
  tags: string[];
  liveUrl: string | null;
  internal?: true;
  preview?: PreviewSource;
  image: { src: string; alt: L; width: number; height: number } | Todo;
  /** Small caption on the visual (e.g. to state that data is fictitious). */
  note?: L;
  /** Second link on the card (e.g. the demo's admin), opened in a new tab. */
  extraLink?: { label: L; href: string };
};

/** A project in one language, as used by the components. */
export type Project = Localized<ProjectSource>;

/** Paths of the files written by scripts/record-previews.ts. */
const recorded = (slug: string, variant: "desktop" | "phone"): VideoSource => ({
  mp4: `/previews/${slug}/${variant}.mp4`,
  webm: `/previews/${slug}/${variant}.webm`,
  poster: `/previews/${slug}/${variant}.webp`,
});

const source: ProjectSource[] = [
  {
    slug: "unite-fighters-tangier",
    kind: "client",
    category: "sport",
    title: "Northern Fighters Tangier",
    categoryLabel: { en: "Combat sports club · Website + admin", fr: "Club de sports de combat · Site + admin" },
    caseStudy: {
      need: {
        en: "A combat sports club with two gyms needed one place to present its disciplines, receive registrations and sell its gear, and to keep all of it up to date without a developer.",
        fr: "Un club de sports de combat, avec deux salles, avait besoin d'un seul endroit pour présenter ses disciplines, recevoir les inscriptions et vendre ses articles, et pour tout mettre à jour sans développeur.",
      },
      built: {
        en: [
          "Public website in English and Arabic: clubs, disciplines, free-trial registration",
          "Online shop with a page for each product",
          "Separate back office: registrations, orders, products, clubs, messages, page content",
          "Two Next.js apps sharing one Supabase database, online on the club's own domain",
        ],
        fr: [
          "Site public en anglais et en arabe : clubs, disciplines, inscription à l'essai gratuit",
          "Boutique en ligne avec une page par article",
          "Espace admin à part : inscriptions, commandes, articles, clubs, messages, contenu des pages",
          "Deux applications Next.js sur une seule base Supabase, en ligne sur le domaine du club",
        ],
      },
      result: {
        en: "The site is online on the club's own domain. What a visitor sends from the website reaches the back office, and the club changes its content there itself.",
        fr: "Le site est en ligne sur le domaine du club. Ce qu'un visiteur envoie depuis le site arrive dans l'espace admin, et le club y modifie lui-même son contenu.",
      },
    },
    tags: ["Next.js", "Supabase", "Vercel"],
    // Real screenshot of the live homepage (captured from the public site).
    image: {
      src: "/projects/uft.webp",
      alt: { en: "Homepage of the Northern Fighters Tangier website", fr: "Page d'accueil du site Northern Fighters Tangier" },
      width: 1280,
      height: 800,
    },
    liveUrl: "https://www.unitefighterstangier.com",
    preview: { kind: "video", desktop: recorded("unite-fighters-tangier", "desktop"), phone: recorded("unite-fighters-tangier", "phone") },
  },
  {
    slug: "kinedoc",
    kind: "client",
    category: "sante",
    title: "KINEDOC",
    categoryLabel: { en: "Physiotherapy clinic · Full-stack app", fr: "Cabinet de kinésithérapie · Application full-stack" },
    caseStudy: {
      need: {
        en: "A physiotherapy clinic needed a website that helps patients find the right treatment and ask for an appointment, and a single tool to run the clinic day to day.",
        fr: "Un cabinet de kinésithérapie avait besoin d'un site qui aide les patients à trouver le bon soin et à demander un rendez-vous, et d'un seul outil pour gérer le cabinet au quotidien.",
      },
      built: {
        en: [
          "Website with an interactive body map (“Where does it hurt?”) and a 3-step appointment request",
          "Dashboard: patients and records, calendar, sessions, invoices, statistics",
          "Calendar that warns when two appointments overlap",
          "Secure API with NestJS, Prisma and PostgreSQL, each clinic's data kept separate",
        ],
        fr: [
          "Site avec une silhouette interactive (« Où avez-vous mal ? ») et une demande de rendez-vous en 3 étapes",
          "Tableau de bord : patients et dossiers, agenda, séances, factures, statistiques",
          "Agenda qui prévient quand deux rendez-vous se chevauchent",
          "API sécurisée avec NestJS, Prisma et PostgreSQL, données séparées pour chaque cabinet",
        ],
      },
      result: {
        en: "One path from the first click to the invoice: a request from the website becomes an appointment, then a session, then an invoice, without typing the patient's details again.",
        fr: "Un seul parcours, du premier clic à la facture : une demande du site devient un rendez-vous, puis une séance, puis une facture, sans ressaisir les informations du patient.",
      },
    },
    tags: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
    image: {
      src: "/previews/kinedoc/desktop.webp",
      alt: { en: "Homepage of the KINEDOC physiotherapy clinic website", fr: "Page d'accueil du site du cabinet de kinésithérapie KINEDOC" },
      width: 1440,
      height: 900,
    },
    // Temporary Vercel address: replace it with the domain once bought, then run
    // `npm run record-previews -- kinedoc` (after updating the URL in scripts/record-previews.ts)
    liveUrl: "https://kinedoc-demo.vercel.app/",
    preview: { kind: "video", desktop: recorded("kinedoc", "desktop"), phone: recorded("kinedoc", "phone") },
  },
  {
    slug: "insurance-agency",
    kind: "client",
    category: "gestion",
    // Screens recorded on a separate copy filled with invented data:
    // never replace them with captures of the real application, even blurred.
    title: { en: "Wafa Assurance agency", fr: "Agence Wafa Assurance" },
    categoryLabel: { en: "Internal management tool · Web app", fr: "Outil de gestion interne · Application web" },
    caseStudy: {
      need: {
        en: "A car insurance agency kept its clients and contracts in Excel files. It needed one tool to find a file quickly, never miss a renewal and know what has been paid.",
        fr: "Une agence d'assurance auto suivait ses clients et ses contrats dans des fichiers Excel. Il lui fallait un seul outil pour retrouver vite un dossier, ne pas oublier un renouvellement et savoir ce qui est payé.",
      },
      built: {
        en: [
          "Clients, contracts, payments and documents in one place, with the Excel data imported",
          "Renewal alerts sorted by urgency",
          "Daily and monthly reports, with commissions calculated and PDF export",
          "Claims followed in 8 steps, from the declaration to the payment",
        ],
        fr: [
          "Clients, contrats, paiements et documents au même endroit, avec les données Excel reprises",
          "Alertes de renouvellement triées par urgence",
          "États du jour et du mois, avec commissions calculées et export PDF",
          "Sinistres suivis en 8 étapes, de la déclaration au règlement",
        ],
      },
      result: {
        en: "The agency uses it every day. The tool is private: the screens shown here come from a copy filled with invented data.",
        fr: "L'agence l'utilise chaque jour. L'outil est privé : les écrans montrés ici viennent d'une copie remplie de données inventées.",
      },
    },
    tags: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
    image: {
      src: "/previews/insurance-agency/desktop.webp",
      alt: { en: "Dashboard of the Wafa Assurance agency's tool, with sample data", fr: "Tableau de bord de l'outil de l'agence Wafa Assurance, avec des données fictives" },
      width: 1600,
      height: 1000,
    },
    liveUrl: null,
    internal: true,
    preview: { kind: "video", desktop: recorded("insurance-agency", "desktop"), phone: recorded("insurance-agency", "phone") },
    note: { en: "Sample data", fr: "Données fictives" },
  },
  {
    slug: "car-rental",
    kind: "demo",
    category: "commerce",
    // Fictitious agency (no real "StraitDrive" / "Strait Drive" rental agency found in Tangier)
    title: "StraitDrive",
    categoryLabel: { en: "Car rental platform · Concept project", fr: "Location de voitures · Projet concept" },
    caseStudy: {
      need: {
        en: "A fictional car rental agency. The goal: a customer sees the car properly, knows the price and books in a few taps, without calling to ask “how much?”.",
        fr: "Une agence de location fictive. Le but : le client voit vraiment la voiture, connaît le prix et réserve en quelques gestes, sans appeler pour demander « c'est combien ? ».",
      },
      built: {
        en: [
          "Full-screen night photos behind the search form, and a logo made for the brand",
          "Categories in photos with their lowest price, filtering the list of cars",
          "3D models to turn around, with colours and augmented reality",
          "Live price calculator and booking on WhatsApp, in French and English",
        ],
        fr: [
          "Photos de nuit en plein écran derrière la recherche, et un logo créé pour la marque",
          "Catégories en photos avec leur prix le plus bas, qui filtrent la liste des voitures",
          "Voitures en 3D à faire tourner, avec couleurs et réalité augmentée",
          "Prix calculé en direct et réservation sur WhatsApp, en français et en anglais",
        ],
      },
      result: {
        en: "An agency can receive complete requests on WhatsApp, with the car, the dates and the price already written, instead of answering the same questions all day.",
        fr: "Une agence peut recevoir des demandes complètes sur WhatsApp, avec la voiture, les dates et le prix déjà écrits, au lieu de répondre toute la journée aux mêmes questions.",
      },
    },
    tags: ["Next.js", "TypeScript", "TailwindCSS", "3D / model-viewer"],
    image: {
      src: "/projects/straitdrive.webp",
      alt: { en: "StraitDrive website: a car at night behind the car search form", fr: "Site StraitDrive : une voiture de nuit derrière la recherche" },
      width: 1600,
      height: 1000,
    },
    // A route of this portfolio: app/(demos)/demos/straitdrive
    liveUrl: "/demos/straitdrive",
    // Recorded from this portfolio's demo (in French) by `npm run record-previews -- car-rental`
    preview: { kind: "video", desktop: recorded("car-rental", "desktop"), phone: recorded("car-rental", "phone") },
  },
  {
    slug: "real-estate",
    kind: "demo",
    category: "immobilier",
    // Fictitious residence (no real residence or agency named "Les Voiles" found in Tangier)
    title: "Les Voiles",
    categoryLabel: { en: "Real estate website · Concept project", fr: "Site immobilier · Projet concept" },
    caseStudy: {
      need: {
        en: "A fictional seafront residence. The goal: replace the PDF brochure with a site where buyers find their apartment by themselves and see at once whether it is still available.",
        fr: "Une résidence fictive en bord de mer. Le but : remplacer la brochure PDF par un site où l'acheteur trouve son appartement tout seul et voit tout de suite s'il est encore disponible.",
      },
      built: {
        en: [
          "The tower is the menu: 24 apartments with their price and status",
          "Animated zoom into a 3D floor plan, room by room",
          "All prices and statuses come from a single data file",
          "Shareable link for each floor, viewing request pre-filled with the chosen floor",
        ],
        fr: [
          "La tour sert de menu : 24 appartements avec leur prix et leur statut",
          "Zoom animé dans un plan 3D, pièce par pièce",
          "Tous les prix et statuts viennent d'un seul fichier de données",
          "Lien à partager pour chaque étage, demande de visite déjà remplie avec l'étage choisi",
        ],
      },
      result: {
        en: "A developer can show a whole building before it is built, and receive viewing requests that already say which floor the buyer wants.",
        fr: "Un promoteur peut montrer tout un immeuble avant sa construction, et recevoir des demandes de visite qui disent déjà quel étage intéresse l'acheteur.",
      },
    },
    tags: ["Next.js", "TypeScript", "TailwindCSS", "SVG"],
    image: {
      src: "/projects/les-voiles.webp",
      alt: {
        en: "Les Voiles website: a glass tower at dusk facing the Strait, each floor clickable",
        fr: "Site Les Voiles : une tour de verre au crépuscule face au Détroit, chaque étage est cliquable",
      },
      width: 1600,
      height: 1000,
    },
    // Built by the les-voiles project (npm run export:portfolio) into public/demos/les-voiles/
    liveUrl: "/demos/les-voiles",
    // Recorded from this portfolio's demo (in French) by `npm run record-previews -- real-estate`
    preview: { kind: "video", desktop: recorded("real-estate", "desktop"), phone: recorded("real-estate", "phone") },
  },
  {
    slug: "fashion",
    kind: "demo",
    category: "commerce",
    // Fictional multi-brand shop (no "BRUME" streetwear shop found in Tangier). Garment photos:
    // a real Tangier shop's pieces, used with its permission (its name and accounts are not shown).
    title: "BRUME",
    categoryLabel: { en: "Fashion e-commerce · Concept project", fr: "Boutique de mode en ligne · Projet concept" },
    caseStudy: {
      need: {
        en: "A fictional streetwear shop that sells through messages. The goal: a real online shop for its customers, and an admin the owner can run from a phone.",
        fr: "Une boutique de streetwear fictive qui vend par messages. Le but : une vraie boutique en ligne pour ses clients, et un espace admin que le gérant utilise depuis son téléphone.",
      },
      built: {
        en: [
          "Best-sellers on an interactive clothing rack, product pages with front and back view",
          "Fitting room: build an outfit and turn it around",
          "Cash-on-delivery orders on WhatsApp, promo codes, sold-out sizes",
          "Admin: orders, stock by size, products and photos, till, promotions",
        ],
        fr: [
          "Meilleures ventes sur un portant interactif, fiches produit avec vue devant et dos",
          "Cabine d'essayage : on compose une tenue et on la fait tourner",
          "Commandes sur WhatsApp avec paiement à la livraison, codes promo, tailles épuisées",
          "Admin : commandes, stock par taille, articles et photos, caisse, promotions",
        ],
      },
      result: {
        en: "The shop and its admin work together: a price or a size changed in the admin changes in the shop straight away. In this demo, the data stays in your browser.",
        fr: "La boutique et l'admin marchent ensemble : un prix ou une taille modifiés dans l'admin changent aussitôt dans la boutique. Dans cette démo, les données restent dans votre navigateur.",
      },
    },
    tags: ["Next.js", "TypeScript", "TailwindCSS", "PWA"],
    image: {
      src: "/projects/brume.webp",
      alt: {
        en: "BRUME website: best-sellers hanging on a clothing rack, hoodies and t-shirts",
        fr: "Site BRUME : les meilleures ventes sur un portant, sweats et t-shirts",
      },
      width: 1600,
      height: 1000,
    },
    // Routes of this portfolio: app/(demos)/demos/brume and app/(demos)/demos/brume-admin
    liveUrl: "/demos/brume",
    extraLink: { label: { en: "Open the admin", fr: "Ouvrir l'admin" }, href: "/demos/brume-admin" },
    // Recorded from this portfolio's demo (in French) by `npm run record-previews -- fashion`
    preview: { kind: "video", desktop: recorded("fashion", "desktop"), phone: recorded("fashion", "phone") },
  },
  {
    slug: "digital-menu",
    kind: "demo",
    category: "restauration",
    // Fictitious restaurant (name chosen for the demo). Dish photos: Pexels (free licence).
    title: "Maison Ambre",
    categoryLabel: { en: "Restaurant digital menu · Concept project", fr: "Menu digital de restaurant · Projet concept" },
    caseStudy: {
      need: {
        en: "A fictional grill restaurant in Tangier. The goal: replace the paper menu with a menu the guest opens by scanning the QR code on the table, with photos and prices that are always up to date.",
        fr: "Un restaurant de grillades fictif à Tanger. Le but : remplacer le menu papier par une carte que le client ouvre en scannant le QR code de sa table, avec des photos et des prix toujours à jour.",
      },
      built: {
        en: [
          "A turning tray: the dishes of a category stand in a circle, the chosen one comes to the front",
          "A grid view to see the whole menu at a glance",
          "The menu in French, English and Arabic, right to left for Arabic",
          "Manager area: prices to edit and sold-out dishes, shown on the menu straight away",
        ],
        fr: [
          "Un plateau qui tourne : les plats d'une catégorie posés en cercle, le plat choisi vient devant",
          "Une vue en grille pour voir toute la carte d'un coup d'œil",
          "La carte en français, en anglais et en arabe, de droite à gauche pour l'arabe",
          "Espace gérant : prix modifiables et plats épuisés, visibles aussitôt sur la carte",
        ],
      },
      result: {
        en: "Guests see every dish in a photo, with its price, in their language. The manager changes a price or removes a sold-out dish without reprinting the menu. In this demo, the data stays in your browser.",
        fr: "Le client voit chaque plat en photo, avec son prix, dans sa langue. Le gérant change un prix ou retire un plat épuisé sans réimprimer la carte. Dans cette démo, les données restent dans votre navigateur.",
      },
    },
    tags: ["Next.js", "TypeScript", "TailwindCSS", "i18n / RTL"],
    image: {
      src: "/previews/digital-menu/desktop.webp",
      alt: {
        en: "Maison Ambre website: the welcome screen opened by the table's QR code, with a photo of the grill",
        fr: "Site Maison Ambre : l'écran d'accueil ouvert par le QR code de la table, avec une photo de la braise",
      },
      width: 1440,
      height: 900,
    },
    // Routes of this portfolio: app/(demos)/demos/maison-ambre (manager: /demos/maison-ambre/gerant)
    liveUrl: "/demos/maison-ambre",
    extraLink: { label: { en: "Open the manager area", fr: "Ouvrir l'espace gérant" }, href: "/demos/maison-ambre/gerant" },
    // Recorded from this portfolio's demo (in French) by `npm run record-previews -- digital-menu`
    preview: { kind: "video", desktop: recorded("digital-menu", "desktop"), phone: recorded("digital-menu", "phone") },
  },
  {
    slug: "cafe-noisette",
    kind: "demo",
    category: "restauration",
    // Fictitious coffee shop (name chosen for the demo). Drink photos: Pexels (free licence).
    title: "Café Noisette",
    categoryLabel: { en: "Café digital menu · Concept project", fr: "Menu digital de café · Projet concept" },
    caseStudy: {
      need: {
        en: "A fictional coffee shop in Tangier. The goal: replace the paper menu with a menu the guest opens by scanning the QR code on the table, to see every drink, its price and what is in it. No ordering: the menu is for reading.",
        fr: "Un café fictif à Tanger. Le but : remplacer le menu papier par une carte que le client ouvre en scannant le QR code de sa table, pour voir chaque boisson, son prix et ce qu'elle contient. Aucune commande : la carte se consulte.",
      },
      built: {
        en: [
          "A menu by category on 2 columns, with a photo and the price of each drink",
          "A page per drink: ingredients, sizes and their price, milk alternatives",
          "The menu in French, English and Arabic, right to left for Arabic",
          "Manager area: prices, sold-out items and options (oat milk, morning set), shown on the menu straight away",
        ],
        fr: [
          "Une carte par catégorie sur 2 colonnes, avec la photo et le prix de chaque boisson",
          "Une page par boisson : ingrédients, tailles et leur prix, laits de remplacement",
          "La carte en français, en anglais et en arabe, de droite à gauche pour l'arabe",
          "Espace gérant : prix, produits épuisés et options (lait d'avoine, formule du matin), visibles aussitôt sur la carte",
        ],
      },
      result: {
        en: "Guests read the menu in their language, with up-to-date photos and prices. The manager changes a price or marks a drink as sold out without reprinting anything. In this demo, the data stays in your browser.",
        fr: "Le client lit la carte dans sa langue, avec des photos et des prix à jour. Le gérant change un prix ou indique qu'une boisson est épuisée sans rien réimprimer. Dans cette démo, les données restent dans votre navigateur.",
      },
    },
    tags: ["Next.js", "TypeScript", "TailwindCSS", "i18n / RTL"],
    image: {
      src: "/previews/cafe-noisette/desktop.webp",
      alt: {
        en: "Café Noisette website: the welcome screen opened by the table's QR code, with a cappuccino and the morning set",
        fr: "Site Café Noisette : l'écran d'accueil ouvert par le QR code de la table, avec un cappuccino et la formule du matin",
      },
      width: 1440,
      height: 900,
    },
    // Routes of this portfolio: app/(demos)/demos/cafe-noisette (manager: /demos/cafe-noisette/gerant)
    liveUrl: "/demos/cafe-noisette",
    extraLink: { label: { en: "Open the manager area", fr: "Ouvrir l'espace gérant" }, href: "/demos/cafe-noisette/gerant" },
    // Recorded from this portfolio's demo (in French) by `npm run record-previews -- cafe-noisette`
    preview: { kind: "video", desktop: recorded("cafe-noisette", "desktop"), phone: recorded("cafe-noisette", "phone") },
  },
];

export const getProjects = (lang: Lang): Project[] => localize(source, lang);
