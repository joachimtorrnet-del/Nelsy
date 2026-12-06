import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { DbProfile, DbService } from '@/lib/supabase';
import type { Merchant, Service } from '@/types';
import { getMerchantBySlug } from '@/lib/mockData';
import { attachAddons, fetchAddonsByService } from '@/lib/addonsApi';
import { noShowFromPublicProfile } from '@/lib/noShow';
import type { PublicNoShowFields } from '@/lib/noShow';

// ----------------------------------------------------------------
// Adapters: Supabase DB rows → App types
// ----------------------------------------------------------------

function dbServiceToService(s: DbService): Service {
  return {
    id: s.id,
    name: s.name,
    description: s.description ?? '',
    price: Number(s.price_total),
    duration: s.duration_minutes,
    deposit: Number(s.deposit_amount),
    category: s.category ?? undefined,
    display_order: s.display_order ?? undefined,
    image_url: s.image_url ?? undefined,
    is_featured: s.is_featured,
    card_style: s.card_style ?? undefined,
    card_subtitle: s.card_subtitle ?? undefined,
    card_cta_text: s.card_cta_text ?? undefined,
    payment_mode: s.payment_mode ?? undefined,
    on_arrival_methods: s.on_arrival_methods ?? undefined,
    location_type: s.location_type ?? undefined,
  };
}

export function dbProfileToMerchant(profile: DbProfile, services: DbService[]): Merchant {
  return {
    id: profile.id,
    slug: profile.slug,
    currency: (profile.business_currency ?? 'EUR').toUpperCase(),
    salon_name: profile.salon_name,
    name: profile.full_name,
    bio: profile.bio ?? '',
    logo_url: profile.logo_url ?? undefined,
    cover_url: profile.cover_url ?? undefined,
    specialty: profile.specialty ?? undefined,
    location: profile.location ?? undefined,
    instagram: profile.instagram_url
      ? profile.instagram_url.replace(/^https?:\/\/(www\.)?instagram\.com\//, '')
      : undefined,
    tiktok: profile.tiktok_url ?? undefined,
    pinterest_url: profile.pinterest_url ?? undefined,
    website_url: profile.website_url ?? undefined,
    color_accent: profile.color_accent ?? undefined,
    theme_preset: profile.theme_preset ?? 'soft',
    color_background: profile.color_background ?? undefined,
    font_family: profile.font_family ?? undefined,
    timezone: profile.timezone ?? undefined,
    noShow: noShowFromPublicProfile(profile as unknown as PublicNoShowFields),
    services: services.map(dbServiceToService),
  };
}

// ----------------------------------------------------------------
// Hook
// ----------------------------------------------------------------

interface UseStudioResult {
  merchant: Merchant | null;
  loading: boolean;
  error: string | null;
  usingMockData: boolean;
  /** The slug exists but the page is not live (draft, or paused after the plan or free trial ended). */
  unavailable: boolean;
}

export function useStudio(slug: string): UseStudioResult {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingMockData, setUsingMockData] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchStudio() {
      setLoading(true);
      setError(null);
      setUnavailable(false);

      // Capture module-level var in local const so TypeScript can narrow it
      const client = supabase;

      // --- Fallback to mock data when Supabase is not configured ---
      if (!isSupabaseConfigured || !client) {
        const mock = getMerchantBySlug(slug);
        if (!cancelled) {
          setMerchant(mock ?? null);
          setUsingMockData(true);
          setLoading(false);
        }
        return;
      }

      try {
        // Fetch profile via public_profiles view — never reads financial/Stripe columns
        const { data: profileData, error: profileError } = await client
          .from('public_profiles')
          .select('*')
          .eq('slug', slug)
          .single();

        if (profileError) {
          if (!cancelled) {
            setError('Studio introuvable');
            setMerchant(null);
            setLoading(false);
          }
          return;
        }

        // Draft studios (no plan yet) and paused ones (plan ended, e.g. a free trial that ended
        // without a card) are not publicly accessible. Same rule as the products / kit RPCs.
        if (!profileData.subscription_status || ['inactive', 'incomplete', 'canceled', 'cancelled'].includes(profileData.subscription_status)) {
          if (!cancelled) {
            setError('Studio introuvable');
            setUnavailable(true);
            setMerchant(null);
            setLoading(false);
          }
          return;
        }

        // Fetch active services
        const { data: servicesData, error: servicesError } = await client
          .from('services')
          .select('*')
          .eq('profile_id', profileData.id)
          .eq('active', true)
          .order('display_order', { ascending: true });

        if (servicesError) throw servicesError;

        // Extras offered on each service. Never blocks the page: no extras on any error.
        const addonsByService = await fetchAddonsByService(client, profileData.id, { activeOnly: true });

        if (!cancelled) {
          const merchant = dbProfileToMerchant(profileData, servicesData ?? []);
          setMerchant({ ...merchant, services: attachAddons(merchant.services, addonsByService) });
          setUsingMockData(false);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erreur inconnue');
          setMerchant(null);
          setLoading(false);
        }
      }
    }

    void fetchStudio();
    return () => { cancelled = true; };
  }, [slug]);

  return { merchant, loading, error, usingMockData, unavailable };
}
