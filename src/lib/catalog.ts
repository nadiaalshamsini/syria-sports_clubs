import type { DayKey, Locale } from "./types";

export const locales: Locale[] = ["ar", "en"];

export function isLocale(value: string): value is Locale {
  return value === "ar" || value === "en";
}

export const areas = [
  { id: "ghouta", ar: "الغوطة", en: "Ghouta" },
  { id: "inshaat", ar: "الإنشاءات", en: "Inshaat" },
  { id: "al-waer", ar: "الوعر", en: "Al-Waer" },
  { id: "hamra", ar: "الحمراء", en: "Hamra" },
  { id: "akrama", ar: "العكرمة", en: "Akrama" },
  { id: "baba-amr", ar: "بابا عمرو", en: "Baba Amr" },
  { id: "karm-zeitoun", ar: "كرم الزيتون", en: "Karm al-Zeitoun" },
  { id: "city-center", ar: "وسط المدينة", en: "City center" },
] as const;

export const sports = [
  { id: "football", ar: "كرة قدم", en: "Football" },
  { id: "basketball", ar: "كرة سلة", en: "Basketball" },
  { id: "swimming", ar: "سباحة", en: "Swimming" },
  { id: "martial-arts", ar: "فنون قتالية", en: "Martial arts" },
  { id: "fitness", ar: "لياقة", en: "Fitness" },
  { id: "volleyball", ar: "كرة طائرة", en: "Volleyball" },
  { id: "tennis", ar: "تنس", en: "Tennis" },
  { id: "table-tennis", ar: "تنس طاولة", en: "Table tennis" },
] as const;

export const days: { id: DayKey; ar: string; en: string }[] = [
  { id: "sat", ar: "السبت", en: "Saturday" },
  { id: "sun", ar: "الأحد", en: "Sunday" },
  { id: "mon", ar: "الإثنين", en: "Monday" },
  { id: "tue", ar: "الثلاثاء", en: "Tuesday" },
  { id: "wed", ar: "الأربعاء", en: "Wednesday" },
  { id: "thu", ar: "الخميس", en: "Thursday" },
  { id: "fri", ar: "الجمعة", en: "Friday" },
];

export function labelOf(
  list: readonly { id: string; ar: string; en: string }[],
  id: string,
  locale: Locale,
) {
  return list.find((item) => item.id === id)?.[locale] ?? id;
}

export const messages = {
  ar: {
    brand: "نوادي حمص",
    tagline: "دليل النوادي الرياضية في حمص",
    hero: "لاقِ النادي المناسب في حيّك",
    subtitle:
      "ابحث حسب اللعبة أو المنطقة، شوف المواعيد، وتواصل مباشرة عبر واتساب أو الهاتف.",
    sample:
      "بيانات تجريبية للعرض. الأسماء والأسعار والمواعيد غير نهائية إلى أن تُجمع معلومات النوادي الحقيقية.",
    search: "ابحث باسم النادي أو الحي",
    allSports: "كل الألعاب",
    allAreas: "كل المناطق",
    results: "نتيجة",
    featured: "مميز",
    draft: "مسودة",
    whatsapp: "واتساب",
    call: "اتصال",
    details: "التفاصيل",
    schedule: "المواعيد",
    address: "العنوان",
    price: "السعر",
    noResults: "ما في نوادي مطابقة. جرّب لعبة أو منطقة ثانية.",
    back: "رجوع إلى الدليل",
    map: "افتح العنوان على الخريطة",
    emptySchedule: "لا توجد مواعيد مضافة بعد.",
    stepsTitle: "كيف تستخدم الدليل",
    step1: "اختَر اللعبة والمنطقة",
    step2: "قارن الوصف والمواعيد",
    step3: "تواصل مع النادي مباشرة",
    footer: "دليل النوادي الرياضية في حمص. نسخة تجريبية ببيانات وهمية.",
    admin: "لوحة الإدارة",
    clubs: "النوادي",
    sportsCount: "ألعاب",
    areasCount: "مناطق",
  },
  en: {
    brand: "Homs Clubs",
    tagline: "Sports club directory for Homs",
    hero: "Find a club in your neighborhood",
    subtitle:
      "Search by sport or area, check the weekly schedule, and contact the club on WhatsApp or by phone.",
    sample:
      "Sample data for demonstration. Names, prices, and schedules are placeholders until real club information is added.",
    search: "Search by club or neighborhood",
    allSports: "All sports",
    allAreas: "All areas",
    results: "results",
    featured: "Featured",
    draft: "Draft",
    whatsapp: "WhatsApp",
    call: "Call",
    details: "Details",
    schedule: "Schedule",
    address: "Address",
    price: "Price",
    noResults: "No clubs match these filters. Try another sport or area.",
    back: "Back to the directory",
    map: "Open the address on the map",
    emptySchedule: "No sessions have been added yet.",
    stepsTitle: "How to use the directory",
    step1: "Choose a sport and area",
    step2: "Compare the description and schedule",
    step3: "Contact the club directly",
    footer: "Homs sports club directory. Demo version with sample data.",
    admin: "Admin",
    clubs: "Clubs",
    sportsCount: "sports",
    areasCount: "areas",
  },
} as const;
