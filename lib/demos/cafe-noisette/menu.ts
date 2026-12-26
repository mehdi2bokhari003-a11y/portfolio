/**
 * Café Noisette demo: the menu of a fictional coffee shop in Tangier, read after scanning the QR code
 * of the table. Information only: no ordering, no cart, no option that changes the price.
 * Base data (prices in DH). The manager view (/demos/cafe-noisette/gerant) can change a price, mark an
 * item as sold out and switch some options: those changes are kept in the browser (store.ts).
 * Photos: Pexels (free licence), downloaded into public/demos/cafe-noisette/.
 */

export const LANGS = ["fr", "ar", "en"] as const;
export type Lang = (typeof LANGS)[number];
/** A text in the three languages of the menu. */
export type T3 = Record<Lang, string>;

export const CATEGORY_SLUGS = ["cafes", "glaces", "matin"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type Category = {
  name: T3;
  /** The two big words on each side of the round photo, on the beige band of the menu. */
  band: Record<Lang, [string, string]>;
  /** Item whose photo sits between the two words. */
  bandPhoto: string;
};

export const CATEGORIES: Record<CategorySlug, Category> = {
  cafes: {
    name: { fr: "Cafés chauds", en: "Hot coffee", ar: "قهوة ساخنة" },
    band: { fr: ["CAFÉ", "CHAUD"], en: ["HOT", "BREW"], ar: ["قهوة", "ساخنة"] },
    bandPhoto: "cappuccino",
  },
  glaces: {
    name: { fr: "Glacés et jus", en: "Iced drinks & juice", ar: "مشروبات باردة وعصير" },
    band: { fr: ["ICED", "LATTE"], en: ["ICED", "LATTE"], ar: ["لاتيه", "مثلّج"] },
    bandPhoto: "iced-latte",
  },
  matin: {
    name: { fr: "Thé et petit-déj", en: "Tea & breakfast", ar: "أتاي وفطور" },
    band: { fr: ["BON", "MATIN"], en: ["RISE", "SHINE"], ar: ["صباح", "الخير"] },
    bandPhoto: "petitdej",
  },
};

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: T3;
  /** object-position, so the cup stays in the middle of round crops. */
  focus?: string;
};

export type Item = {
  slug: string;
  category: CategorySlug;
  /** Base price in DH (the manager may override it). */
  price: number;
  /** Sizes, as a price added to the base price (S is the base price). Shown for information only. */
  sizes?: { label: "S" | "M" | "L"; extra: number }[];
  name: T3;
  description: T3;
  /** What is in the cup or on the plate. */
  ingredients: T3[];
  /** Drink or food: changes the title of the ingredients box. */
  kind: "drink" | "food";
  /** Made with milk: the page reminds that oat or lactose-free milk can be asked for (if the manager offers it). */
  milk: boolean;
  photo: Photo;
};

const photo = (slug: string, width: number, height: number, alt: T3, focus?: string): Photo => ({
  src: `/demos/cafe-noisette/${slug}.jpg`,
  width,
  height,
  alt,
  focus,
});

/* Ingredients used in several items */
const ESPRESSO: T3 = { fr: "Espresso", en: "Espresso", ar: "إسبريسو" };
const DOUBLE: T3 = { fr: "Double espresso", en: "Double espresso", ar: "إسبريسو مزدوج" };
const MILK: T3 = { fr: "Lait frais", en: "Fresh milk", ar: "حليب طازج" };
const FOAM: T3 = { fr: "Mousse de lait", en: "Milk foam", ar: "رغوة الحليب" };
const ICE: T3 = { fr: "Glaçons", en: "Ice cubes", ar: "مكعبات الثلج" };
const MSEMEN: T3 = { fr: "Msemen", en: "Msemen flatbread", ar: "مسمن" };

export const ITEMS: Item[] = [
  /* ---------- Cafés chauds ---------- */
  {
    slug: "espresso",
    category: "cafes",
    price: 12,
    kind: "drink",
    milk: false,
    name: { fr: "Espresso", en: "Espresso", ar: "إسبريسو" },
    description: {
      fr: "Un café court et intense, avec sa crème noisette. Notre mélange est torréfié à Tanger chaque semaine.",
      en: "A short, intense coffee with a hazel crema. Our blend is roasted in Tangier every week.",
      ar: "قهوة قصيرة ومركّزة بكريمتها البندقية. خلطتنا تُحمَّص في طنجة كل أسبوع.",
    },
    ingredients: [
      { fr: "Café arabica et robusta torréfié à Tanger", en: "Arabica and robusta coffee roasted in Tangier", ar: "قهوة أرابيكا وروبوستا محمّصة في طنجة" },
      { fr: "Eau filtrée", en: "Filtered water", ar: "ماء مصفّى" },
    ],
    photo: photo("espresso", 800, 1421, {
      fr: "Tasse d'espresso sur une soucoupe en bois, posée sur une table en marbre",
      en: "Cup of espresso on a wooden saucer, on a marble table",
      ar: "فنجان إسبريسو على صحن خشبي فوق طاولة من الرخام",
    }),
  },
  {
    slug: "cappuccino",
    category: "cafes",
    price: 20,
    kind: "drink",
    milk: true,
    name: { fr: "Cappuccino", en: "Cappuccino", ar: "كابتشينو" },
    description: {
      fr: "Espresso, lait chaud et une mousse épaisse, avec un dessin fait à la main par le barista.",
      en: "Espresso, steamed milk and a thick foam, with a pattern poured by hand by the barista.",
      ar: "إسبريسو وحليب ساخن ورغوة كثيفة، مع رسمة يصنعها الباريستا باليد.",
    },
    ingredients: [ESPRESSO, MILK, FOAM],
    photo: photo(
      "cappuccino",
      800,
      1200,
      {
        fr: "Cappuccino vu de près, avec un cœur dessiné dans la mousse de lait",
        en: "Close-up of a cappuccino with a heart drawn in the milk foam",
        ar: "كابتشينو عن قرب، مع قلب مرسوم في رغوة الحليب",
      },
      "70% 22%",
    ),
  },
  {
    slug: "nosnos",
    category: "cafes",
    price: 14,
    kind: "drink",
    milk: true,
    name: { fr: "Nos-nos", en: "Nos-nos", ar: "نص نص" },
    description: {
      fr: "Le classique des cafés marocains : moitié café, moitié lait, servi dans un verre.",
      en: "The Moroccan café classic: half coffee, half milk, served in a glass.",
      ar: "كلاسيكية المقاهي المغربية: نصف قهوة ونصف حليب، يُقدَّم في كأس.",
    },
    ingredients: [ESPRESSO, MILK],
    // Photo: Esra Afşar, Pexels (free licence), cropped.
    // https://www.pexels.com/photo/elegant-cortado-on-marble-table-in-istanbul-cafe-33669195/
    photo: photo("nosnos-verre", 800, 1200, {
      fr: "Verre de café au lait sur une soucoupe blanche, posé sur une table en marbre",
      en: "Glass of coffee with milk on a white saucer, on a marble table",
      ar: "كأس قهوة بالحليب على صحن أبيض فوق طاولة من الرخام",
    }),
  },
  {
    slug: "chocolat",
    category: "cafes",
    price: 22,
    kind: "drink",
    milk: true,
    name: { fr: "Chocolat chaud", en: "Hot chocolate", ar: "شوكولاتة ساخنة" },
    description: {
      fr: "Chocolat noir fondu dans du lait entier, épais et peu sucré.",
      en: "Dark chocolate melted into whole milk, thick and not too sweet.",
      ar: "شوكولاتة داكنة مذابة في حليب كامل الدسم، كثيفة وقليلة السكر.",
    },
    ingredients: [
      { fr: "Chocolat noir", en: "Dark chocolate", ar: "شوكولاتة داكنة" },
      { fr: "Lait entier", en: "Whole milk", ar: "حليب كامل الدسم" },
      { fr: "Une pointe de cannelle", en: "A pinch of cinnamon", ar: "رشة قرفة" },
    ],
    photo: photo("chocolat", 800, 1200, {
      fr: "Tasse blanche de chocolat chaud qui coule sur les bords, entourée de fleurs de coton",
      en: "White mug of hot chocolate dripping down the sides, surrounded by cotton flowers",
      ar: "فنجان أبيض من الشوكولاتة الساخنة تسيل على جوانبه، تحيط به أزهار القطن",
    }),
  },

  /* ---------- Glacés et jus ---------- */
  {
    slug: "iced-latte",
    category: "glaces",
    price: 25,
    kind: "drink",
    milk: true,
    name: { fr: "Iced latte", en: "Iced latte", ar: "آيس لاتيه" },
    description: {
      fr: "Lait froid et espresso versé sur la glace, pour les après-midi chauds.",
      en: "Cold milk and espresso poured over ice, for hot afternoons.",
      ar: "حليب بارد وإسبريسو يُسكب على الثلج، لأيام الصيف الحارة.",
    },
    ingredients: [ICE, MILK, DOUBLE],
    photo: photo("iced-latte", 800, 1063, {
      fr: "Grand verre d'iced latte posé sur une table en bois, devant une banquette",
      en: "Tall glass of iced latte on a wooden table, in front of a bench",
      ar: "كأس طويلة من الآيس لاتيه على طاولة خشبية أمام مقعد",
    }),
  },
  {
    slug: "spanish-latte",
    category: "glaces",
    price: 30,
    sizes: [
      { label: "S", extra: 0 },
      { label: "M", extra: 4 },
      { label: "L", extra: 8 },
    ],
    kind: "drink",
    milk: true,
    name: { fr: "Spanish latte glacé", en: "Iced Spanish latte", ar: "سبانيش لاتيه مثلّج" },
    description: {
      fr: "Notre nouveauté : un latte glacé adouci au lait concentré sucré, onctueux et caramélisé.",
      en: "Our newest drink: an iced latte sweetened with condensed milk, creamy and caramel-like.",
      ar: "جديدنا: لاتيه مثلّج محلّى بالحليب المركّز، كريمي وبنكهة الكراميل.",
    },
    ingredients: [ICE, MILK, { fr: "Lait concentré sucré", en: "Sweetened condensed milk", ar: "حليب مركّز محلّى" }, DOUBLE],
    photo: photo(
      "spanish-latte",
      800,
      1200,
      {
        fr: "Verre de spanish latte glacé avec des glaçons, sur une table crème",
        en: "Glass of iced Spanish latte with ice cubes, on a cream-coloured table",
        ar: "كأس سبانيش لاتيه مثلّج بمكعبات الثلج على طاولة بلون كريمي",
      },
      "50% 62%",
    ),
  },
  {
    slug: "frappe",
    category: "glaces",
    price: 32,
    kind: "drink",
    milk: true,
    name: { fr: "Frappé chocolat", en: "Chocolate frappé", ar: "فرابيه بالشوكولاتة" },
    description: {
      fr: "Chocolat, lait et glace mixés, chantilly et biscuit au cacao sur le dessus.",
      en: "Chocolate, milk and ice blended, topped with whipped cream and a cocoa biscuit.",
      ar: "شوكولاتة وحليب وثلج مخلوطة، تعلوها كريمة مخفوقة وبسكويت بالكاكاو.",
    },
    ingredients: [
      { fr: "Sauce chocolat", en: "Chocolate sauce", ar: "صلصة الشوكولاتة" },
      MILK,
      { fr: "Glace pilée", en: "Crushed ice", ar: "ثلج مجروش" },
      { fr: "Chantilly", en: "Whipped cream", ar: "كريمة مخفوقة" },
      { fr: "Biscuit au cacao", en: "Cocoa biscuit", ar: "بسكويت بالكاكاو" },
    ],
    photo: photo("frappe", 800, 1200, {
      fr: "Frappé au chocolat surmonté de chantilly et d'un biscuit, tenu par une main gantée",
      en: "Chocolate frappé topped with whipped cream and a biscuit, held by a gloved hand",
      ar: "فرابيه بالشوكولاتة تعلوه كريمة مخفوقة وبسكويت، تمسكه يد بقفاز",
    }),
  },
  {
    slug: "jus",
    category: "glaces",
    price: 18,
    kind: "drink",
    milk: false,
    name: { fr: "Jus d'orange pressé", en: "Fresh orange juice", ar: "عصير برتقال طبيعي" },
    description: {
      fr: "Oranges du Gharb pressées devant vous, sans sucre ajouté.",
      en: "Oranges from the Gharb squeezed in front of you, no added sugar.",
      ar: "برتقال الغرب يُعصر أمامكم، بدون سكر مضاف.",
    },
    ingredients: [{ fr: "Oranges fraîches pressées", en: "Freshly squeezed oranges", ar: "برتقال طازج معصور" }],
    photo: photo("jus", 800, 1200, {
      fr: "Grand verre de jus d'orange décoré d'une demi-rondelle d'orange",
      en: "Tall glass of orange juice with half an orange slice on the rim",
      ar: "كأس طويلة من عصير البرتقال مزيّنة بنصف شريحة برتقال",
    }),
  },

  /* ---------- Thé et petit-déj ---------- */
  {
    slug: "the",
    category: "matin",
    price: 15,
    kind: "drink",
    milk: false,
    name: { fr: "Thé à la menthe", en: "Mint tea", ar: "أتاي بالنعناع" },
    description: {
      fr: "Thé vert et menthe fraîche, servi à la marocaine dans la théière, avec ses verres.",
      en: "Green tea and fresh mint, served the Moroccan way in the teapot, with its glasses.",
      ar: "شاي أخضر ونعناع طري، يُقدَّم على الطريقة المغربية في البرّاد مع كؤوسه.",
    },
    ingredients: [
      { fr: "Thé vert gunpowder", en: "Gunpowder green tea", ar: "شاي أخضر" },
      { fr: "Menthe fraîche", en: "Fresh mint", ar: "نعناع طري" },
      { fr: "Sucre, à votre goût", en: "Sugar, as you like it", ar: "سكر حسب الذوق" },
    ],
    photo: photo("the", 800, 1203, {
      fr: "Théière argentée garnie de menthe fraîche, à côté de verres de thé décorés",
      en: "Silver teapot topped with fresh mint, next to decorated tea glasses",
      ar: "برّاد فضي يعلوه نعناع طري بجانب كؤوس شاي مزخرفة",
    }),
  },
  {
    slug: "petitdej",
    category: "matin",
    price: 45,
    kind: "food",
    milk: true,
    name: { fr: "Petit-déj marocain", en: "Moroccan breakfast", ar: "فطور مغربي" },
    description: {
      fr: "Msemen tiède, beurre, miel et fromage frais, avec un café au lait ou un thé à la menthe.",
      en: "Warm msemen, butter, honey and fresh cheese, with a coffee with milk or a mint tea.",
      ar: "مسمن دافئ وزبدة وعسل وجبن طري، مع قهوة بالحليب أو أتاي بالنعناع.",
    },
    ingredients: [
      MSEMEN,
      { fr: "Beurre et miel", en: "Butter and honey", ar: "زبدة وعسل" },
      { fr: "Fromage frais", en: "Fresh cheese", ar: "جبن طري" },
      { fr: "Olives", en: "Olives", ar: "زيتون" },
      { fr: "Café au lait ou thé à la menthe", en: "Coffee with milk or mint tea", ar: "قهوة بالحليب أو أتاي بالنعناع" },
    ],
    photo: photo("petitdej", 800, 1200, {
      fr: "Table de petit-déjeuner marocain avec msemen, pain, verres de café et vaisselle peinte",
      en: "Moroccan breakfast table with msemen, bread, glasses of coffee and painted dishes",
      ar: "مائدة فطور مغربي فيها مسمن وخبز وكؤوس قهوة وأوانٍ مزخرفة",
    }),
  },
  {
    slug: "formule-croissant",
    category: "matin",
    price: 25,
    kind: "food",
    milk: true,
    name: { fr: "Formule croissant", en: "Croissant set", ar: "عرض الكرواسون" },
    description: {
      fr: "Un croissant pur beurre, un café et un petit jus d'orange pressé.",
      en: "An all-butter croissant, a coffee and a small fresh orange juice.",
      ar: "كرواسون بالزبدة وقهوة وكأس صغيرة من عصير البرتقال الطبيعي.",
    },
    ingredients: [
      { fr: "Croissant pur beurre", en: "All-butter croissant", ar: "كرواسون بالزبدة" },
      { fr: "Espresso ou nos-nos", en: "Espresso or nos-nos", ar: "إسبريسو أو نص نص" },
      { fr: "Petit jus d'orange", en: "Small orange juice", ar: "كأس صغيرة من عصير البرتقال" },
    ],
    photo: photo("formule-croissant", 800, 1000, {
      fr: "Croissants dans une corbeille blanche, avec une tasse de café et un verre de jus d'orange",
      en: "Croissants in a white basket, with a cup of coffee and a glass of orange juice",
      ar: "كرواسون في سلة بيضاء مع فنجان قهوة وكأس عصير برتقال",
    }),
  },
  {
    slug: "croissant",
    category: "matin",
    price: 10,
    kind: "food",
    milk: false,
    name: { fr: "Croissant", en: "Croissant", ar: "كرواسون" },
    description: {
      fr: "Croissant pur beurre, feuilleté et doré, cuit le matin même.",
      en: "All-butter croissant, flaky and golden, baked the same morning.",
      ar: "كرواسون بالزبدة، هشّ وذهبي، يُخبز في الصباح نفسه.",
    },
    ingredients: [
      { fr: "Farine", en: "Flour", ar: "دقيق" },
      { fr: "Beurre", en: "Butter", ar: "زبدة" },
      { fr: "Levain", en: "Leaven", ar: "خميرة" },
    ],
    photo: photo("croissant", 800, 1422, {
      fr: "Croissants dorés vus de près, avec quelques miettes",
      en: "Close-up of golden croissants, with a few crumbs",
      ar: "كرواسون ذهبي عن قرب مع بعض الفتات",
    }),
  },
];

/** The new drink highlighted on the pink box of the menu (the "Nouveau" box). */
export const NEW_ITEM = "spanish-latte";
/** The photo of the welcome screen. */
export const WELCOME_ITEM = "cappuccino";
/** Price of the morning set shown on the welcome screen (hot drink, juice and msemen). */
export const MORNING_PRICE = 45;

export const itemBySlug = (slug: string) => ITEMS.find((d) => d.slug === slug);
export const isCategory = (v: unknown): v is CategorySlug => CATEGORY_SLUGS.includes(v as CategorySlug);
