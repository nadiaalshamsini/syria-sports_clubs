import { supabase, getClubPhotoUrl } from './supabase';

export interface ClubScheduleRow {
  day: 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';
  start_time: string;
  end_time: string;
  is_closed: boolean;
  activity: { ar?: string; en?: string } | null;
}

export interface ClubItem {
  id: string;
  slug: string;
  nameAr: string;
  addressAr: string;
  closedNoteAr: string | null;
  gender: 'men' | 'women' | 'separate_hours' | 'all';
  featured: boolean;
  amenities: {
    ac: boolean;
    solar: boolean;
    shower: boolean;
    modernEquipment: boolean;
    parking: boolean;
    trainers: boolean;
    lockers: boolean;
  };
  coverUrl: string;
  schedules: ClubScheduleRow[];
}

interface RawPhoto {
  storage_path: string;
  is_cover: boolean;
  sort_order: number;
}

interface RawClubRow {
  id: string;
  slug: string;
  name: { ar?: string; en?: string } | null;
  address: { ar?: string; en?: string } | null;
  closed_note: { ar?: string; en?: string } | null;
  gender: ClubItem['gender'];
  featured: boolean | null;
  has_ac: boolean | null;
  has_solar: boolean | null;
  has_shower: boolean | null;
  has_modern_equipment: boolean | null;
  has_parking: boolean | null;
  has_trainers: boolean | null;
  has_lockers: boolean | null;
  club_photos: RawPhoto[] | null;
  club_schedules: ClubScheduleRow[] | null;
}

export async function fetchApprovedClubs(): Promise<ClubItem[]> {
   if (!supabase) {
  console.warn('[Supabase] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  return [];
}

const { data, error } = await supabase
  .from('clubs')
  .select(`
    id,
    slug,
    name,
    address,
    closed_note,
    gender,
    featured,
    has_ac,
    has_solar,
    has_shower,
    has_modern_equipment,
    has_parking,
    has_trainers,
    has_lockers,
    areas (slug, name),
    club_photos (storage_path, is_cover, sort_order),
    club_schedules (day, start_time, end_time, is_closed, activity)
  `)
  .eq('status', 'approved')
  .order('featured', { ascending: false })
  .order('created_at', { ascending: false });


  if (error) {
    console.error('Error fetching clubs:', error.message);
    return [];
  }

  return ((data ?? []) as RawClubRow[]).map((row) => {
    const photos = [...(row.club_photos ?? [])].sort(
      (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order
    );

    return {
      id: row.id,
      slug: row.slug,
      nameAr: row.name?.ar ?? row.slug,
      addressAr: row.address?.ar ?? '',
      closedNoteAr: row.closed_note?.ar ?? null,
      gender: row.gender,
      featured: Boolean(row.featured),
      amenities: {
        ac: Boolean(row.has_ac),
        solar: Boolean(row.has_solar),
        shower: Boolean(row.has_shower),
        modernEquipment: Boolean(row.has_modern_equipment),
        parking: Boolean(row.has_parking),
        trainers: Boolean(row.has_trainers),
        lockers: Boolean(row.has_lockers),
      },
      coverUrl: getClubPhotoUrl(photos[0]?.storage_path),
      schedules: row.club_schedules ?? [],
    };
  });
}
