export type ServiceCategory =
  | 'wrap'
  | 'verniciatura'
  | 'vetri-oscurati'
  | 'fari-oscurati';

export type GalleryFilter = 'tutti' | ServiceCategory;

export interface GalleryItem {
  id: string;
  title: string | null;
  description: string | null;
  category: ServiceCategory;
  image_path: string;
  image_url: string;
  is_featured: boolean;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
}

export interface SiteSettings {
  whatsapp_default_message: string;
  about_text: string;
  address: string;
  opening_hours: string;
  email: string;
  instagram_url: string;
  facebook_url: string;
}

export interface ServiceDefinition {
  id: ServiceCategory;
  number: string;
  title: string;
  description: string;
  whatsappMessage: string;
}
