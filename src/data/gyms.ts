import rawClubs from '../../data/clubs.json';

export type SyrianCity =
  | 'حمص'
  | 'دمشق'
  | 'حلب'
  | 'اللاذقية'
  | 'طرطوس'
  | 'حماة'
  | 'أخرى';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ScheduleSlot {
  day: string;
  start: string;
  end: string;
  activity: LocalizedText;
}

export interface ClubRecord {
  id: string;
  slug: string;
  name: LocalizedText;
  area: string;
  sport: string;
  address: LocalizedText;
  description: LocalizedText;
  phone: string;
  whatsapp: string;
  priceNote: LocalizedText;
  featured: boolean;
  published: boolean;
  schedule: ScheduleSlot[];
  city?: SyrianCity;
}

export const SYRIAN_CITIES: SyrianCity[] = [
  'حمص',
  'دمشق',
  'حلب',
  'اللاذقية',
  'طرطوس',
  'حماة',
  'أخرى',
];

export const AREA_LABELS: Record<string, string> = {
  ghouta: 'الغوطة',
  inshaat: 'الإنشاءات',
  'al-waer': 'الوعر',
  hamra: 'الحمراء',
  akrama: 'عكرمة',
  'karm-zeitoun': 'كرم الزيتون',
  'baba-amr': 'بابا عمرو',
  'city-center': 'وسط المدينة',
};

export const SPORT_LABELS: Record<string, string> = {
  football: 'كرة قدم',
  swimming: 'سباحة',
  basketball: 'كرة سلة',
  'martial-arts': 'فنون قتالية',
  fitness: 'لياقة وجيم',
  volleyball: 'كرة طائرة',
  tennis: 'تنس',
  'table-tennis': 'تنس طاولة',
};

export const DAY_LABELS: Record<string, string> = {
  sat: 'السبت',
  sun: 'الأحد',
  mon: 'الإثنين',
  tue: 'الثلاثاء',
  wed: 'الأربعاء',
  thu: 'الخميس',
  fri: 'الجمعة',
};

export const SYRIA_NEIGHBORHOODS: Record<SyrianCity, string[]> = {
  حمص: Object.keys(AREA_LABELS),
  دمشق: [],
  حلب: [],
  اللاذقية: [],
  طرطوس: [],
  حماة: [],
  أخرى: [],
};

// قراءة النوادي المنشورة فقط من ملف clubs.json وإسناد مدينة "حمص" لها افتراضياً
export const INITIAL_CLUBS: (ClubRecord & { city: SyrianCity })[] = (
  rawClubs as ClubRecord[]
)
  .filter((club) => club.published)
  .map((club) => ({
    ...club,
    city: club.city ?? 'حمص',
  }));
