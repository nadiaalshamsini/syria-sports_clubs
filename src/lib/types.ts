export type Locale = "ar" | "en";

export type Localized = {
  ar: string;
  en: string;
};

export type DayKey = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";

export type ScheduleSlot = {
  day: DayKey;
  start: string;
  end: string;
  activity: Localized;
};

export type Club = {
  id: string;
  slug: string;
  name: Localized;
  area: string;
  sport: string;
  address: Localized;
  description: Localized;
  phone: string;
  whatsapp: string;
  priceNote: Localized;
  featured: boolean;
  published: boolean;
  schedule: ScheduleSlot[];
};

export type FormState = {
  error: string;
};
