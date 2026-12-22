/** Interface texts of the Café Noisette demo, in French (default), Arabic (right to left) and English. */
import type { Lang } from "./menu";
import type { OptionKey } from "./store";

const fr = {
  langName: "Français",
  home: "Accueil Café Noisette",
  table: "Table 04 · vous avez scanné le QR code",
  welcome: "Un café, et on s'installe.",
  subtitle: "Torréfié à Tanger · ouvert dès 7h",
  morning: {
    title: "Formule du matin",
    hours: "7h à 11h",
    content: "Boisson chaude, jus et msemen",
    now: "Servie en ce moment",
    later: "Servie chaque jour de 7h à 11h",
  },
  seeMenu: "Voir la carte",
  languages: "Langue",
  menu: "La carte",
  categories: "Catégories",
  price: (n: number) => `${n} DH`,
  back: "Retour à la carte",
  soldOut: "Épuisé aujourd'hui",
  newLabel: "Nouveau",
  inGlass: "Ce qu'il y a dans le verre",
  onPlate: "Ce qu'il y a dans l'assiette",
  sizes: "Tailles",
  sizeName: { S: "Petit", M: "Moyen", L: "Grand" },
  milkNote: (oat: boolean, lactoseFree: boolean): string | null =>
    oat && lactoseFree
      ? "Lait d'avoine ou sans lactose possible, demandez au comptoir."
      : oat
        ? "Lait d'avoine possible, demandez au comptoir."
        : lactoseFree
          ? "Lait sans lactose possible, demandez au comptoir."
          : null,
  howToOrder: "Cette carte se consulte seulement : pour commander, adressez-vous au comptoir.",
  photos: "Photos :",
  fictional: "café fictif, projet de démonstration",
  madeBy: "Réalisé par",
  manager: "Espace gérant",
  mgr: {
    title: "Espace gérant",
    intro: "Options, prix et disponibilités de la carte. Démo : vos changements restent dans ce navigateur.",
    optionsTitle: "Ingrédients et options",
    options: {
      oatMilk: "Lait d'avoine",
      lactoseFree: "Lait sans lactose",
      morningSet: "Formule du matin visible de 7h à 11h",
    } satisfies Record<OptionKey, string>,
    optionHints: {
      oatMilk: "Rappelé sur les boissons au lait.",
      lactoseFree: "Rappelé sur les boissons au lait.",
      morningSet: "Encart de la page d'accueil.",
    } satisfies Record<OptionKey, string>,
    on: "Activé",
    off: "Désactivé",
    menuTitle: "Carte et prix",
    priceLabel: (name: string) => `Prix de ${name}, en DH`,
    available: "Disponible",
    soldOut: "Épuisé",
    save: "Enregistrer",
    saved: "Enregistré : la carte est à jour.",
    unsaved: "Modifications non enregistrées",
    invalid: (name: string) => `Prix invalide pour ${name} : un nombre entier entre 1 et 9999 DH.`,
    reset: "Remettre la démo à zéro",
    confirmReset: "Remettre les prix, disponibilités et options d'origine ?",
    resetDone: "Démo remise à zéro : prix, disponibilités et options d'origine.",
    openMenu: "Ouvrir la carte client",
  },
  meta: { home: "Café Noisette — la carte", menu: "La carte — Café Noisette", manager: "Espace gérant — Café Noisette" },
};

export type Dict = typeof fr;

const en: Dict = {
  langName: "English",
  home: "Café Noisette home",
  table: "Table 04 · you scanned the QR code",
  welcome: "Have a coffee, take a seat.",
  subtitle: "Roasted in Tangier · open from 7 am",
  morning: {
    title: "Morning set",
    hours: "7 to 11 am",
    content: "Hot drink, juice and msemen",
    now: "Served right now",
    later: "Served every day from 7 to 11 am",
  },
  seeMenu: "See the menu",
  languages: "Language",
  menu: "The menu",
  categories: "Categories",
  price: (n) => `${n} DH`,
  back: "Back to the menu",
  soldOut: "Sold out today",
  newLabel: "New",
  inGlass: "What's in the glass",
  onPlate: "What's on the plate",
  sizes: "Sizes",
  sizeName: { S: "Small", M: "Medium", L: "Large" },
  milkNote: (oat, lactoseFree) =>
    oat && lactoseFree
      ? "Oat or lactose-free milk available, just ask at the counter."
      : oat
        ? "Oat milk available, just ask at the counter."
        : lactoseFree
          ? "Lactose-free milk available, just ask at the counter."
          : null,
  howToOrder: "This menu is for reading only: to order, please go to the counter.",
  photos: "Photos:",
  fictional: "fictional café, demo project",
  madeBy: "Made by",
  manager: "Manager area",
  mgr: {
    title: "Manager area",
    intro: "Options, prices and availability of the menu. Demo: your changes stay in this browser.",
    optionsTitle: "Ingredients and options",
    options: {
      oatMilk: "Oat milk",
      lactoseFree: "Lactose-free milk",
      morningSet: "Morning set shown from 7 to 11 am",
    },
    optionHints: {
      oatMilk: "Reminded on milk drinks.",
      lactoseFree: "Reminded on milk drinks.",
      morningSet: "Box on the welcome page.",
    },
    on: "On",
    off: "Off",
    menuTitle: "Menu and prices",
    priceLabel: (name) => `Price of ${name}, in DH`,
    available: "Available",
    soldOut: "Sold out",
    save: "Save",
    saved: "Saved: the menu is up to date.",
    unsaved: "Unsaved changes",
    invalid: (name) => `Invalid price for ${name}: a whole number between 1 and 9999 DH.`,
    reset: "Reset the demo",
    confirmReset: "Restore the original prices, availability and options?",
    resetDone: "Demo reset: original prices, availability and options.",
    openMenu: "Open the guest menu",
  },
  meta: { home: "Café Noisette — the menu", menu: "The menu — Café Noisette", manager: "Manager area — Café Noisette" },
};

const ar: Dict = {
  langName: "العربية",
  home: "الصفحة الرئيسية لـ Café Noisette",
  table: "الطاولة 04 · لقد مسحتم رمز QR",
  welcome: "قهوة، ونجلس براحتنا.",
  subtitle: "محمّصة في طنجة · مفتوح من 7 صباحًا",
  morning: {
    title: "عرض الصباح",
    hours: "من 7 إلى 11 صباحًا",
    content: "مشروب ساخن وعصير ومسمن",
    now: "متوفر الآن",
    later: "يُقدَّم كل يوم من 7 إلى 11 صباحًا",
  },
  seeMenu: "عرض القائمة",
  languages: "اللغة",
  menu: "القائمة",
  categories: "الأصناف",
  price: (n) => `${n} درهم`,
  back: "العودة إلى القائمة",
  soldOut: "نفد اليوم",
  newLabel: "جديد",
  inGlass: "ما في الكأس",
  onPlate: "ما في الصحن",
  sizes: "الأحجام",
  sizeName: { S: "صغير", M: "متوسط", L: "كبير" },
  milkNote: (oat, lactoseFree) =>
    oat && lactoseFree
      ? "حليب الشوفان أو الحليب الخالي من اللاكتوز متوفر، اطلبوه عند الكونتوار."
      : oat
        ? "حليب الشوفان متوفر، اطلبوه عند الكونتوار."
        : lactoseFree
          ? "الحليب الخالي من اللاكتوز متوفر، اطلبوه عند الكونتوار."
          : null,
  howToOrder: "هذه القائمة للاطلاع فقط: للطلب، توجهوا إلى الكونتوار.",
  photos: "الصور:",
  fictional: "مقهى خيالي، مشروع تجريبي",
  madeBy: "من إنجاز",
  manager: "فضاء المسيّر",
  mgr: {
    title: "فضاء المسيّر",
    intro: "خيارات القائمة وأسعارها وتوفّرها. نسخة تجريبية: تبقى تعديلاتكم في هذا المتصفح.",
    optionsTitle: "المكوّنات والخيارات",
    options: {
      oatMilk: "حليب الشوفان",
      lactoseFree: "حليب خالٍ من اللاكتوز",
      morningSet: "عرض الصباح ظاهر من 7 إلى 11 صباحًا",
    },
    optionHints: {
      oatMilk: "يُذكَّر به في المشروبات بالحليب.",
      lactoseFree: "يُذكَّر به في المشروبات بالحليب.",
      morningSet: "الإطار في الصفحة الرئيسية.",
    },
    on: "مفعّل",
    off: "معطّل",
    menuTitle: "القائمة والأسعار",
    priceLabel: (name) => `سعر ${name} بالدرهم`,
    available: "متوفر",
    soldOut: "نفد",
    save: "حفظ",
    saved: "تم الحفظ: القائمة محدّثة.",
    unsaved: "تعديلات غير محفوظة",
    invalid: (name) => `سعر غير صالح لـ ${name}: عدد صحيح بين 1 و9999 درهم.`,
    reset: "إعادة النسخة التجريبية إلى البداية",
    confirmReset: "استرجاع الأسعار والتوفّر والخيارات الأصلية؟",
    resetDone: "تمت إعادة الضبط: الأسعار والتوفّر والخيارات الأصلية.",
    openMenu: "فتح قائمة الزبائن",
  },
  meta: { home: "Café Noisette — القائمة", menu: "القائمة — Café Noisette", manager: "فضاء المسيّر — Café Noisette" },
};

export const DICTS: Record<Lang, Dict> = { fr, en, ar };
