/**
 * Maison Ambre demo: the menu of a fictional ember-grill restaurant in Tangier.
 * Base data (prices in DH). The manager view (/demos/maison-ambre/gerant) can change a price or mark
 * a dish as sold out: those changes are kept in the browser (store.ts) and applied on top of this.
 * Photos: Pexels (free licence), downloaded into public/demos/maison-ambre/.
 */

export const LANGS = ["fr", "ar", "en"] as const;
export type Lang = (typeof LANGS)[number];
/** A text in the three languages of the menu. */
export type T3 = Record<Lang, string>;

export const CATEGORY_SLUGS = ["grillades", "tajines", "snacks", "boissons"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORIES: Record<CategorySlug, T3> = {
  grillades: { fr: "Grillades", en: "Grills", ar: "المشاوي" },
  tajines: { fr: "Tajines", en: "Tajines", ar: "الطواجن" },
  snacks: { fr: "Snacks et desserts", en: "Snacks & desserts", ar: "وجبات خفيفة وحلويات" },
  boissons: { fr: "Boissons", en: "Drinks", ar: "المشروبات" },
};

export type Photo = { src: string; width: number; height: number; alt: T3 };

export type Dish = {
  slug: string;
  category: CategorySlug;
  /** Base price in DH (the manager may override it). */
  price: number;
  name: T3;
  description: T3;
  photo: Photo;
  /** Sides (food) or options (drinks) the guest picks when ordering with the waiter. */
  choices: T3[];
  /** Three short facts shown on the dish page. */
  minutes: number;
  serves: number;
  tag: T3;
};

const photo = (slug: string, width: number, height: number, alt: T3): Photo => ({ src: `/demos/maison-ambre/${slug}.jpg`, width, height, alt });

const CHARCOAL: T3 = { fr: "Cuit au charbon de bois", en: "Cooked over charcoal", ar: "مطهو على الفحم" };
const FRIES: T3 = { fr: "Frites maison", en: "Homemade fries", ar: "بطاطس مقلية منزلية" };
const RICE: T3 = { fr: "Riz parfumé", en: "Fragrant rice", ar: "أرز معطر" };
const SALAD: T3 = { fr: "Salade marocaine", en: "Moroccan salad", ar: "سلطة مغربية" };
const VEG: T3 = { fr: "Légumes grillés", en: "Grilled vegetables", ar: "خضر مشوية" };
const BREAD: T3 = { fr: "Pain maison", en: "Homemade bread", ar: "خبز منزلي" };

export const DISHES: Dish[] = [
  {
    slug: "kefta",
    category: "grillades",
    price: 75,
    name: { fr: "Brochettes de kefta", en: "Kefta skewers", ar: "أسياخ الكفتة" },
    description: {
      fr: "Bœuf et agneau hachés au cumin, persil et oignon, grillés sur la braise.",
      en: "Minced beef and lamb with cumin, parsley and onion, grilled over the embers.",
      ar: "لحم بقري وغنمي مفروم بالكمون والبقدونس والبصل، مشوي على الجمر.",
    },
    photo: photo("kefta", 800, 800, {
      fr: "Brochettes de kefta sur une assiette blanche, avec frites et légumes grillés",
      en: "Kefta skewers on a white plate with fries and grilled vegetables",
      ar: "أسياخ كفتة في صحن أبيض مع بطاطس مقلية وخضر مشوية",
    }),
    choices: [FRIES, RICE, SALAD],
    minutes: 15,
    serves: 1,
    tag: CHARCOAL,
  },
  {
    slug: "cotelettes",
    category: "grillades",
    price: 110,
    name: { fr: "Côtelettes d'agneau", en: "Lamb chops", ar: "ريش الخروف" },
    description: {
      fr: "Côtelettes marinées à l'ail et au thym, grillées à point, avec poivron et tomate rôtis.",
      en: "Chops marinated with garlic and thyme, grilled medium, with roasted pepper and tomato.",
      ar: "ريش متبلة بالثوم والزعتر، مشوية على النحو المطلوب، مع فلفل وطماطم مشوية.",
    },
    photo: photo("cotelettes", 800, 533, {
      fr: "Côtelettes d'agneau grillées sur du pain, avec poivron et tomate grillés",
      en: "Grilled lamb chops on flatbread with grilled pepper and tomato",
      ar: "ريش خروف مشوية فوق الخبز مع فلفل وطماطم مشوية",
    }),
    choices: [FRIES, VEG, BREAD],
    minutes: 20,
    serves: 1,
    tag: CHARCOAL,
  },
  {
    slug: "poulet",
    category: "grillades",
    price: 70,
    name: { fr: "Poulet à la braise", en: "Ember-roasted chicken", ar: "دجاج على الجمر" },
    description: {
      fr: "Demi-poulet mariné au citron, paprika et ail, rôti lentement au-dessus des braises.",
      en: "Half a chicken marinated with lemon, paprika and garlic, slowly roasted over the embers.",
      ar: "نصف دجاجة متبلة بالليمون والفلفل الحلو والثوم، تُشوى ببطء فوق الجمر.",
    },
    photo: photo("poulet", 800, 532, {
      fr: "Poulets entiers qui dorent sur une grille au-dessus du feu",
      en: "Whole chickens browning on a grill above the fire",
      ar: "دجاج كامل يتحمّر على شواية فوق النار",
    }),
    choices: [FRIES, RICE, SALAD],
    minutes: 25,
    serves: 1,
    tag: CHARCOAL,
  },
  {
    slug: "entrecote",
    category: "grillades",
    price: 140,
    name: { fr: "Entrecôte", en: "Rib-eye steak", ar: "أنتريكوت" },
    description: {
      fr: "Environ 300 g de bœuf saisi sur la braise et tranché, sauce au poivre et jeunes pousses.",
      en: "About 300 g of beef seared over the embers and sliced, pepper sauce and baby greens.",
      ar: "حوالي 300 غ من لحم البقر يُشوى على الجمر ويُقطّع شرائح، مع صلصة الفلفل وأوراق خضراء طرية.",
    },
    photo: photo("entrecote", 800, 1199, {
      fr: "Entrecôte tranchée nappée de sauce, avec des pousses fraîches, sur un plat ovale",
      en: "Sliced rib-eye with sauce and fresh greens on an oval platter",
      ar: "أنتريكوت مقطّع شرائح مع الصلصة وأوراق خضراء في طبق بيضوي",
    }),
    choices: [FRIES, VEG, SALAD],
    minutes: 20,
    serves: 1,
    tag: CHARCOAL,
  },
  {
    slug: "mixte",
    category: "grillades",
    price: 160,
    name: { fr: "Grillade mixte pour deux", en: "Mixed grill for two", ar: "مشاوي مشكّلة لشخصين" },
    description: {
      fr: "Kefta, brochettes de bœuf et viande marinée, avec tomates grillées et oignon rouge. À partager.",
      en: "Kefta, beef skewers and marinated meat, with grilled tomatoes and red onion. To share.",
      ar: "كفتة وأسياخ لحم بقري ولحم متبل، مع طماطم مشوية وبصل أحمر. للمشاركة.",
    },
    photo: photo("mixte", 800, 1199, {
      fr: "Assortiment de viandes grillées avec tomates rôties, oignon rouge et salade",
      en: "Assorted grilled meats with roasted tomatoes, red onion and lettuce",
      ar: "تشكيلة لحوم مشوية مع طماطم مشوية وبصل أحمر وخس",
    }),
    choices: [FRIES, RICE, SALAD],
    minutes: 30,
    serves: 2,
    tag: CHARCOAL,
  },
  {
    slug: "tajine-poulet",
    category: "tajines",
    price: 80,
    name: { fr: "Tajine poulet et haricots", en: "Chicken and green bean tajine", ar: "طاجين الدجاج باللوبيا الخضراء" },
    description: {
      fr: "Morceaux de poulet mijotés avec haricots verts, tomate, gingembre et coriandre fraîche.",
      en: "Chicken pieces simmered with green beans, tomato, ginger and fresh coriander.",
      ar: "قطع دجاج مطهوة على نار هادئة مع اللوبيا الخضراء والطماطم والزنجبيل والقزبر الطري.",
    },
    photo: photo("tajine-poulet", 800, 1200, {
      fr: "Poulet et haricots verts mijotés, dans une assiette en faïence bleue",
      en: "Simmered chicken and green beans in a blue earthenware plate",
      ar: "دجاج ولوبيا خضراء مطهوة في صحن من الخزف الأزرق",
    }),
    choices: [BREAD, RICE, SALAD],
    minutes: 30,
    serves: 1,
    tag: { fr: "Mijoté au tajine en terre", en: "Slow-cooked in a clay tajine", ar: "مطهو في طاجين طيني" },
  },
  {
    slug: "tajine-legumes",
    category: "tajines",
    price: 60,
    name: { fr: "Tajine de légumes", en: "Vegetable tajine", ar: "طاجين الخضر" },
    description: {
      fr: "Carottes, courgettes, haricots, pommes de terre et poivrons, mijotés au safran et au cumin.",
      en: "Carrots, courgettes, beans, potatoes and peppers, simmered with saffron and cumin.",
      ar: "جزر وكوسة ولوبيا وبطاطس وفلفل، مطهوة على نار هادئة بالزعفران والكمون.",
    },
    photo: photo("tajine-legumes", 800, 533, {
      fr: "Tajine bleu ouvert, rempli de légumes colorés",
      en: "Open blue tajine filled with colourful vegetables",
      ar: "طاجين أزرق مفتوح مليء بالخضر الملونة",
    }),
    choices: [BREAD, RICE],
    minutes: 25,
    serves: 1,
    tag: { fr: "Végétarien", en: "Vegetarian", ar: "نباتي" },
  },
  {
    slug: "burger",
    category: "snacks",
    price: 65,
    name: { fr: "Burger braise", en: "Ember burger", ar: "برغر الجمر" },
    description: {
      fr: "Steak haché grillé au charbon, cheddar fondu, salade et sauce maison, avec frites épaisses.",
      en: "Charcoal-grilled beef patty, melted cheddar, lettuce and house sauce, with thick-cut fries.",
      ar: "شريحة لحم مفروم مشوية على الفحم، جبن شيدر ذائب، خس وصلصة البيت، مع بطاطس مقلية سميكة.",
    },
    photo: photo("burger", 800, 533, {
      fr: "Burger au pain grillé avec cheddar et salade, et frites épaisses sur une planche",
      en: "Burger in a toasted bun with cheddar and lettuce, and thick fries on a board",
      ar: "برغر بخبز محمّص مع جبن الشيدر والخس، وبطاطس مقلية سميكة على لوح",
    }),
    choices: [FRIES, SALAD],
    minutes: 15,
    serves: 1,
    tag: CHARCOAL,
  },
  {
    slug: "fondant",
    category: "snacks",
    price: 40,
    name: { fr: "Fondant au chocolat", en: "Chocolate fondant", ar: "فوندان الشوكولاتة" },
    description: {
      fr: "Cœur coulant servi tiède, avec une boule de glace vanille et des fraises.",
      en: "Molten centre, served warm with a scoop of vanilla ice cream and strawberries.",
      ar: "قلب ذائب يقدَّم دافئًا مع كرة مثلجات بالفانيليا وفراولة.",
    },
    photo: photo("fondant", 800, 1199, {
      fr: "Fondant au chocolat surmonté d'une boule de glace, avec des fraises",
      en: "Chocolate fondant topped with a scoop of ice cream, with strawberries",
      ar: "فوندان شوكولاتة تعلوه كرة مثلجات مع فراولة",
    }),
    choices: [
      { fr: "Glace vanille", en: "Vanilla ice cream", ar: "مثلجات الفانيليا" },
      { fr: "Crème chantilly", en: "Whipped cream", ar: "كريمة مخفوقة" },
      { fr: "Nature", en: "Plain", ar: "بدون إضافات" },
    ],
    minutes: 12,
    serves: 1,
    tag: { fr: "Fait maison", en: "Homemade", ar: "محضّر في البيت" },
  },
  {
    slug: "the",
    category: "boissons",
    price: 15,
    name: { fr: "Thé à la menthe", en: "Mint tea", ar: "أتاي بالنعناع" },
    description: {
      fr: "Thé vert à la menthe fraîche, servi à la marocaine, dans la théière.",
      en: "Green tea with fresh mint, served the Moroccan way, in the teapot.",
      ar: "شاي أخضر بالنعناع الطري، يقدَّم على الطريقة المغربية في البرّاد.",
    },
    photo: photo("the", 800, 1203, {
      fr: "Théière argentée garnie de menthe fraîche, à côté de verres de thé",
      en: "Silver teapot topped with fresh mint, next to glasses of tea",
      ar: "برّاد فضي يعلوه نعناع طري بجانب كؤوس الشاي",
    }),
    choices: [
      { fr: "Bien sucré", en: "Sweet", ar: "بالسكر" },
      { fr: "Peu sucré", en: "Lightly sweet", ar: "قليل السكر" },
      { fr: "Sans sucre", en: "No sugar", ar: "بدون سكر" },
    ],
    minutes: 5,
    serves: 2,
    tag: { fr: "Menthe fraîche", en: "Fresh mint", ar: "نعناع طري" },
  },
  {
    slug: "jus",
    category: "boissons",
    price: 20,
    name: { fr: "Jus d'orange pressé", en: "Fresh orange juice", ar: "عصير برتقال طبيعي" },
    description: {
      fr: "Oranges pressées à la commande, sans sucre ajouté.",
      en: "Oranges squeezed to order, no added sugar.",
      ar: "برتقال يُعصر عند الطلب، بدون سكر مضاف.",
    },
    photo: photo("jus", 800, 1200, {
      fr: "Grand verre de jus d'orange décoré d'une rondelle d'orange",
      en: "Tall glass of orange juice with an orange slice",
      ar: "كأس طويلة من عصير البرتقال مع شريحة برتقال",
    }),
    choices: [
      { fr: "Avec glaçons", en: "With ice", ar: "مع الثلج" },
      { fr: "Sans glaçons", en: "Without ice", ar: "بدون ثلج" },
    ],
    minutes: 5,
    serves: 1,
    tag: { fr: "Pressé minute", en: "Freshly squeezed", ar: "معصور في الحين" },
  },
];

export const WELCOME_PHOTO = photo("accueil-braise", 800, 1422, {
  fr: "Brochettes de viande qui grillent au-dessus de braises rougeoyantes",
  en: "Meat skewers grilling above glowing embers",
  ar: "أسياخ لحم تُشوى فوق جمر متوهّج",
});

export const dishBySlug = (slug: string) => DISHES.find((d) => d.slug === slug);
export const isCategory = (v: unknown): v is CategorySlug => CATEGORY_SLUGS.includes(v as CategorySlug);
