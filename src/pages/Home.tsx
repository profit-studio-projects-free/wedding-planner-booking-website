import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Service } from '../lib/types';
import { demoServices } from '../lib/demo';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import Services from '../components/public/Services';
import Story from '../components/public/Story';
import About from '../components/public/About';
import Booking from '../components/public/Booking';
import Footer from '../components/public/Footer';

export default function Home() {
  const { settings } = useBusinessSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) {
        setServices(demoServices.filter((s) => s.is_active));
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      setServices((data as Service[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-ivory-50">
      <Navbar settings={settings} />
      <main>
        <Hero />
        <Services
          services={services}
          loading={loading}
          onSelect={(s) => setPreselectedServiceId(s.id)}
        />
        <Story />
        <About />
        <Booking
          services={services}
          settings={settings}
          preselectedServiceId={preselectedServiceId}
          clearPreselect={() => setPreselectedServiceId(null)}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
