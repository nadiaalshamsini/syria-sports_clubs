import type { ClubItem as LegacyClubItem } from '@/data/gyms';
import type { ClubItem as DbClubItem } from '@/lib/clubs';

export function adaptDbClubToLegacy(db: DbClubItem): LegacyClubItem {
  return {
    id: db.id,
    city: 'حمص',
    area: db.slug,
    sport: 'fitness',
    name: { ar: db.nameAr, en: db.nameAr },
    description: {
      ar: db.closedNoteAr
        ? `${db.addressAr} • ${db.closedNoteAr}`
        : db.addressAr,
      en: db.addressAr,
    },
    image: db.coverUrl,
    hasAC: db.amenities.ac,
    hasSolar: db.amenities.solar,
    featured: db.featured,
    priceNote: { ar: 'ضمن باقة Syria Pass', en: 'Included in Syria Pass' },
    whatsapp: '96383108225',
  } as LegacyClubItem;
}
