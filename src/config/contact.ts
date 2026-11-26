import type { GalleryItem, ServiceCategory, ServiceDefinition, SiteSettings } from '@/src/types';

// Singola costante di configurazione per il numero WhatsApp
export const WHATSAPP_NUMBER = '393770871748';
export const WHATSAPP_DISPLAY = '+39 377 087 1748';
export const DEFAULT_WHATSAPP_MESSAGE =
  'Ciao! Vorrei maggiori informazioni sui vostri servizi.';

export const BRAND_LOGO_SRC = '/src/assets/images/pg_custom_logo_1795733098838.jpg';
export const HERO_FALLBACK_SRC = '/src/assets/images/hero_wrap_supercar_1795733100823.jpg';

export const DEFAULT_ABOUT_TEXT =
  'In PG Custom Lab trasformiamo la passione per i motori in dettagli su misura. Dalla scelta delle pellicole più performanti alla cura artigianale in fase di verniciatura e oscuramento, seguiamo ogni veicolo con precisione, materiali certificati e attenzione maniacale alle finiture.';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsapp_default_message: DEFAULT_WHATSAPP_MESSAGE,
  about_text: DEFAULT_ABOUT_TEXT,
  address: '',
  opening_hours: '',
  email: '',
  instagram_url: '',
  facebook_url: '',
};

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  wrap: 'Wrap',
  verniciatura: 'Verniciatura',
  'vetri-oscurati': 'Vetri oscurati',
  'fari-oscurati': 'Fari oscurati',
};

export const CATEGORY_OPTIONS: { value: ServiceCategory; label: string }[] = [
  { value: 'wrap', label: 'Wrap' },
  { value: 'verniciatura', label: 'Verniciatura' },
  { value: 'vetri-oscurati', label: 'Vetri oscurati' },
  { value: 'fari-oscurati', label: 'Fari oscurati' },
];

export const SERVICES: ServiceDefinition[] = [
  {
    id: 'wrap',
    number: '01',
    title: 'Wrap',
    description:
      'Cambia colore o finitura della tua auto con pellicole di qualità, protezione inclusa.',
    whatsappMessage: 'Ciao! Vorrei informazioni sul servizio di wrap.',
  },
  {
    id: 'verniciatura',
    number: '02',
    title: 'Verniciatura',
    description:
      'Verniciature complete o parziali con finiture impeccabili.',
    whatsappMessage: 'Ciao! Vorrei informazioni sul servizio di verniciatura.',
  },
  {
    id: 'vetri-oscurati',
    number: '03',
    title: 'Vetri oscurati',
    description:
      'Pellicole oscuranti per privacy, comfort e un look più deciso.',
    whatsappMessage: 'Ciao! Vorrei informazioni sul servizio di vetri oscurati.',
  },
  {
    id: 'fari-oscurati',
    number: '04',
    title: 'Fari oscurati',
    description:
      'Oscuramento dei fari per un aspetto aggressivo e personalizzato.',
    whatsappMessage: 'Ciao! Vorrei informazioni sul servizio di fari oscurati.',
  },
];

export function buildWhatsAppUrl(message?: string | null): string {
  const cleanMessage = (message ?? '').trim() || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cleanMessage)}`;
}

export function sanitizeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getGalleryImageAlt(item: Pick<GalleryItem, 'title' | 'category'>): string {
  if (item.title && item.title.trim()) {
    return `${item.title.trim()} – PG Custom Lab`;
  }
  return `Lavoro di ${CATEGORY_LABELS[item.category]} – PG Custom Lab`;
}

// Elementi dimostrativi mostrati esclusivamente quando Supabase non è ancora configurato
export const DEMO_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'demo-1',
    title: 'Wrapping completo Satin Stealth Charcoal',
    description: 'Pellicola protettiva satinata con finitura opaca ad alta resistenza.',
    category: 'wrap',
    image_path: 'demo/hero_wrap_supercar.jpg',
    image_url: '/src/assets/images/hero_wrap_supercar_1795733100823.jpg',
    is_featured: true,
    is_visible: true,
    sort_order: 0,
    created_at: '2026-10-01T10:00:00Z',
  },
  {
    id: 'demo-2',
    title: 'Car Wrapping Verde Smeraldo Opaco',
    description: 'Cambio colore integrale con pellicola cast satinata metallizzata.',
    category: 'wrap',
    image_path: 'demo/work_wrap_satin.jpg',
    image_url: '/src/assets/images/work_wrap_satin_1795733101067.jpg',
    is_featured: false,
    is_visible: true,
    sort_order: 1,
    created_at: '2026-10-02T10:00:00Z',
  },
  {
    id: 'demo-3',
    title: 'Verniciatura integrale Rosso Corsa',
    description: 'Ciclo completo in cabina con trasparente ceramico ad alta brillantezza.',
    category: 'verniciatura',
    image_path: 'demo/work_verniciatura.jpg',
    image_url: '/src/assets/images/work_verniciatura_1795733101566.jpg',
    is_featured: true,
    is_visible: true,
    sort_order: 2,
    created_at: '2026-10-03T10:00:00Z',
  },
  {
    id: 'demo-4',
    title: 'Vetri e fari oscurati Total Black',
    description: 'Pellicola privacy posteriore e trattamento fumé protettivo sui gruppi ottici.',
    category: 'vetri-oscurati',
    image_path: 'demo/work_vetri_fari.jpg',
    image_url: '/src/assets/images/work_vetri_fari_1795733102110.jpg',
    is_featured: false,
    is_visible: true,
    sort_order: 3,
    created_at: '2026-10-04T10:00:00Z',
  },
  {
    id: 'demo-5',
    title: 'Oscuramento fari anteriori Smoke PPF',
    description: 'Pellicola protettiva fumé otticamente trasparente con protezione UV.',
    category: 'fari-oscurati',
    image_path: 'demo/work_vetri_fari_fari.jpg',
    image_url: '/src/assets/images/work_vetri_fari_1795733102110.jpg',
    is_featured: false,
    is_visible: true,
    sort_order: 4,
    created_at: '2026-10-05T10:00:00Z',
  },
];
