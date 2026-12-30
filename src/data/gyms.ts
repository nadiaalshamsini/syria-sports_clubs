import rawClubs from '../../data/clubs.json';

export type SyrianCity =
  | 'حمص'
  | 'دمشق'
  | 'حلب'
  | 'اللاذقية'
  | 'طرطوس'
  | 'حماة'
  | 'أخرى';

export type GenderPolicy = 'رجال' | 'سيدات' | 'أوقات منفصلة';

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

export interface RawClubRecord {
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
  gender?: GenderPolicy;
  hasAC?: boolean;
  hasSolar?: boolean;
  image?: string;
}

export interface ClubItem extends RawClubRecord {
  city: SyrianCity;
  gender: GenderPolicy;
  hasAC: boolean;
  hasSolar: boolean;
  image: string;
}

export const SYRIAN_CITIES: SyrianCity[] = [
  'حمص',
  'دمشق',
  'حلب',
  'اللاذقية',
  'طرطوس',
  'حماة',
];

export const AREA_LABELS: Record<string, string> = {
  inshaat: 'الإنشاءات',
  hadara: 'الحضارة',
  'al-waer': 'الوعر',
  hamra: 'الحمرا',
  akrama: 'عكرمة',
  ghouta: 'الغوطة',
  dablan: 'الدبلان',
  'karm-zeitoun': 'كرم الزيتون',
  'baba-amr': 'بابا عمرو',
  'city-center': 'وسط المدينة',
};

export const SYRIA_NEIGHBORHOODS: Record<SyrianCity, string[]> = {
  حمص: ['الإنشاءات', 'الحضارة', 'الوعر', 'الحمرا', 'عكرمة', 'الغوطة', 'الدبلان'],
  دمشق: [],
  حلب: [],
  اللاذقية: [],
  طرطوس: [],
  حماة: [],
  أخرى: [],
};

export const SPORT_LABELS: Record<string, string> = {
  fitness: 'بناء أجسام ولياقة',
  swimming: 'سباحة',
  football: 'كرة قدم',
  'martial-arts': 'فنون قتالية',
  basketball: 'كرة سلة',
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

export const SPORT_IMAGES: Record<string, string> = {
  fitness:
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
  swimming:
    'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=1000&q=80',
  football:
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
  'martial-arts':
    'https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=1000&q=80',
  basketball:
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80',
  volleyball:
    'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1000&q=80',
  tennis:
    'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1000&q=80',
  'table-tennis':
    'https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=1000&q=80',
};

export const SPORTS_CATEGORIES = [
  {
    id: 'fitness',
    title: 'بناء أجسام',
    subtitle: 'صالات الحديد والأجهزة الحديثة',
    image:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
    genderFilter: undefined as GenderPolicy | undefined,
  },
  {
    id: 'swimming',
    title: 'سباحة',
    subtitle: 'مسابح مغلقة وحصص تدريب',
    image:
      'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=1000&q=80',
    genderFilter: undefined as GenderPolicy | undefined,
  },
  {
    id: 'football',
    title: 'كرة قدم',
    subtitle: 'أكاديميات وملاعب عشب صناعي',
    image:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
    genderFilter: undefined as GenderPolicy | undefined,
  },
  {
    id: 'martial-arts',
    title: 'فنون قتالية',
    subtitle: 'كاراتيه، تايكوندو، دفاع عن النفس',
    image:
      'https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=1000&q=80',
    genderFilter: undefined as GenderPolicy | undefined,
  },
  {
    id: 'fitness',
    title: 'لياقة وسيدات',
    subtitle: 'حصص كارديو، زومبا، وبيلاتس',
    image:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1000&q=80',
    genderFilter: 'سيدات' as GenderPolicy,
  },
];

// قيم افتراضية منطقية للعرض في حال لم تُضف الحقول الجديدة بعد داخل clubs.json
const GENDER_BY_INDEX: GenderPolicy[] = ['رجال', 'أوقات منفصلة', 'سيدات'];

export const INITIAL_CLUBS: ClubItem[] = (rawClubs as RawClubRecord[])
  .filter((club) => club.published)
  .map((club, index) => ({
    ...club,
    city: club.city ?? 'حمص',
    gender: club.gender ?? GENDER_BY_INDEX[index % GENDER_BY_INDEX.length],
    hasAC: club.hasAC ?? index % 2 === 0,
    hasSolar: club.hasSolar ?? index % 3 !== 0,
    image: club.image ?? SPORT_IMAGES[club.sport] ?? SPORT_IMAGES.fitness,
  }));
