import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

const isValidHttpUrl = (value: string) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured =
  isValidHttpUrl(rawUrl) && rawAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey)
  : null;

export function getClubPhotoUrl(storagePath?: string | null): string {
  if (!storagePath) return '/images/clubs/gym-luxury.jpg';
  if (storagePath.startsWith('http') || storagePath.startsWith('/')) {
    return storagePath;
  }

  const cleanPath = storagePath.replace(/^club-photos\//, '');

  if (!supabase) {
    return `/images/clubs/${cleanPath}`;
  }

  const { data } = supabase.storage.from('club-photos').getPublicUrl(cleanPath);
  return data.publicUrl;
}
