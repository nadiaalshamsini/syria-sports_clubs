"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { areas, days, sports } from "./catalog";
import { getClubById, getClubs, saveClubs } from "./clubs";
import {
  clearAdminCookie,
  isAdmin,
  passwordOk,
  requireAdmin,
  setAdminCookie,
} from "./auth";
import type { Club, DayKey, FormState, ScheduleSlot } from "./types";

const dayIds = new Set(days.map((day) => day.id));
const areaIds = new Set(areas.map((area) => area.id));
const sportIds = new Set(sports.map((sport) => sport.id));

function refresh() {
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/admin");
}

function text(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `club-${Date.now()}`;
}

function uniqueSlug(base: string, clubs: Club[], currentId?: string) {
  let slug = base;
  let n = 2;
  while (clubs.some((club) => club.slug === slug && club.id !== currentId)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

function parseSchedule(raw: string): ScheduleSlot[] | string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return "تعذر قراءة المواعيد.";
  }
  if (!Array.isArray(parsed) || parsed.length > 20) {
    return "المواعيد غير صالحة.";
  }

  const slots: ScheduleSlot[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== "object") return "موعد غير صالح.";
    const row = item as Record<string, unknown>;
    const day = String(row.day ?? "");
    const start = String(row.start ?? "").slice(0, 5);
    const end = String(row.end ?? "").slice(0, 5);
    const activityAr = String(row.activityAr ?? "").trim().slice(0, 80);
    const activityEn = String(row.activityEn ?? "").trim().slice(0, 80);
    if (!dayIds.has(day as DayKey)) return "يوم غير صالح.";
    if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || end <= start) {
      return "وقت الموعد غير صالح.";
    }
    if (!activityAr || !activityEn) return "اكتب اسم الحصة بالعربي والإنجليزي.";
    slots.push({
      day: day as DayKey,
      start,
      end,
      activity: { ar: activityAr, en: activityEn },
    });
  }
  return slots;
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (!passwordOk(password)) {
    return { error: "كلمة المرور غير صحيحة." };
  }
  await setAdminCookie();
  redirect("/admin");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/admin/login");
}

export async function saveClub(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }

  const id = text(formData, "id", 40);
  const nameAr = text(formData, "nameAr", 80);
  const nameEn = text(formData, "nameEn", 80);
  const area = text(formData, "area", 40);
  const sport = text(formData, "sport", 40);
  const addressAr = text(formData, "addressAr", 140);
  const addressEn = text(formData, "addressEn", 140);
  const descriptionAr = text(formData, "descriptionAr", 500);
  const descriptionEn = text(formData, "descriptionEn", 500);
  const phone = text(formData, "phone", 20);
  const whatsapp = text(formData, "whatsapp", 20).replace(/\D/g, "");
  const priceAr = text(formData, "priceAr", 80);
  const priceEn = text(formData, "priceEn", 80);
  const featured = formData.get("featured") === "on";
  const published = formData.get("published") === "on";
  const schedule = parseSchedule(String(formData.get("schedule") ?? "[]"));

  if (!nameAr || !nameEn) return { error: "اسم النادي مطلوب بالعربي والإنجليزي." };
  if (!areaIds.has(area as (typeof areas)[number]["id"])) return { error: "اختر منطقة صحيحة." };
  if (!sportIds.has(sport as (typeof sports)[number]["id"])) return { error: "اختر لعبة صحيحة." };
  if (!addressAr || !addressEn || !descriptionAr || !descriptionEn) {
    return { error: "العنوان والوصف مطلوبان باللغتين." };
  }
  if (!phone && !whatsapp) return { error: "أدخل هاتفاً أو رقم واتساب." };
  if (phone && !/^[+0-9\s-]{6,20}$/.test(phone)) return { error: "رقم الهاتف غير صالح." };
  if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) {
    return { error: "رقم واتساب غير صالح." };
  }
  if (typeof schedule === "string") return { error: schedule };

  const clubs = getClubs();
  if (clubs.length >= 500 && !id) return { error: "وصل الدليل إلى الحد الأقصى." };

  const existing = id ? getClubById(id) : undefined;
  if (id && !existing) return { error: "النادي غير موجود." };

  const club: Club = {
    id: existing?.id ?? crypto.randomUUID(),
    slug: existing?.slug ?? uniqueSlug(slugify(nameEn), clubs),
    name: { ar: nameAr, en: nameEn },
    area,
    sport,
    address: { ar: addressAr, en: addressEn },
    description: { ar: descriptionAr, en: descriptionEn },
    phone,
    whatsapp,
    priceNote: { ar: priceAr, en: priceEn },
    featured,
    published,
    schedule,
  };

  const next = existing
    ? clubs.map((item) => (item.id === existing.id ? club : item))
    : [...clubs, club];
  saveClubs(next);
  refresh();
  redirect("/admin?saved=1");
}

export async function deleteClub(id: string) {
  if (!(await isAdmin())) redirect("/admin/login");
  const clubs = getClubs().filter((club) => club.id !== id);
  saveClubs(clubs);
  refresh();
  redirect("/admin?deleted=1");
}
