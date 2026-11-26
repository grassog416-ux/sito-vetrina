import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_SITE_SETTINGS,
  DEMO_GALLERY_ITEMS,
} from '@/src/config/contact';
import type { GalleryItem, ServiceCategory, SiteSettings } from '@/src/types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const GALLERY_BUCKET = 'gallery';

export async function fetchPublicGallery(): Promise<{
  items: GalleryItem[];
  fromDemo: boolean;
}> {
  if (!supabase) {
    return { items: DEMO_GALLERY_ITEMS, fromDemo: true };
  }

  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .eq('is_visible', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return { items: (data ?? []) as GalleryItem[], fromDemo: false };
}

export async function fetchAllGalleryAdmin(): Promise<GalleryItem[]> {
  if (!supabase) {
    throw new Error('Supabase non configurato.');
  }

  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as GalleryItem[];
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!supabase) {
    return { ...DEFAULT_SITE_SETTINGS };
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value');

  if (error) {
    throw error;
  }

  const merged: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  for (const row of data ?? []) {
    const key = row.key as keyof SiteSettings;
    if (key in merged && typeof row.value === 'string') {
      merged[key] = row.value;
    }
  }
  return merged;
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase non configurato.');
  }

  const rows = (Object.keys(settings) as (keyof SiteSettings)[]).map((key) => ({
    key,
    value: settings[key].trim(),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from('site_settings')
    .upsert(rows, { onConflict: 'key' });

  if (error) {
    throw error;
  }
}

export async function uploadToGalleryStorage(
  blob: Blob,
  extension: string,
  category: ServiceCategory
): Promise<{ path: string; publicUrl: string }> {
  if (!supabase) {
    throw new Error('Supabase non configurato.');
  }

  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const filePath = `${category}/${uniqueId}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(GALLERY_BUCKET)
    .upload(filePath, blob, {
      contentType: blob.type || `image/${extension}`,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(filePath);
  return {
    path: filePath,
    publicUrl: data.publicUrl,
  };
}

export async function removeFromGalleryStorage(path: string): Promise<void> {
  if (!supabase || !path) return;
  const { error } = await supabase.storage.from(GALLERY_BUCKET).remove([path]);
  if (error) {
    throw error;
  }
}
