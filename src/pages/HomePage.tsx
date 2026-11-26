import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/src/config/contact';
import { fetchPublicGallery, fetchSiteSettings } from '@/src/lib/supabase';
import { Navbar } from '@/src/components/Navbar';
import { Hero } from '@/src/components/Hero';
import { ServicesSection } from '@/src/components/ServicesSection';
import { GallerySection } from '@/src/components/GallerySection';
import { AboutAndContact } from '@/src/components/AboutAndContact';
import { Footer } from '@/src/components/Footer';
import { FloatingWhatsAppButton } from '@/src/components/WhatsAppIcon';
import type { GalleryItem, SiteSettings } from '@/src/types';

export function HomePage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [galleryResult, loadedSettings] = await Promise.all([
          fetchPublicGallery(),
          fetchSiteSettings(),
        ]);
        if (!active) return;
        setItems(galleryResult.items);
        setSettings(loadedSettings);
      } catch {
        if (!active) return;
        setError('Impossibile caricare la galleria in questo momento.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const featuredItems = useMemo(
    () => items.filter((item) => item.is_featured),
    [items]
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar whatsappMessage={settings.whatsapp_default_message} />

      <main>
        <Hero
          featuredItems={featuredItems}
          whatsappMessage={settings.whatsapp_default_message}
        />
        <ServicesSection />
        <GallerySection items={items} loading={loading} error={error} />
        <AboutAndContact settings={settings} />
      </main>

      <Footer settings={settings} />
      <FloatingWhatsAppButton message={settings.whatsapp_default_message} />
    </div>
  );
}
