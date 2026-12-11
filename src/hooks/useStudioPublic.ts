import { useEffect, useState } from 'react';
import {
  getGalleryPhotos,
  getPublicCollections,
} from '@/lib/supabase-queries';
import type { GalleryPhoto } from '@/lib/supabase-queries';
import type { ServiceCollection } from '@/types';
import { isExampleProfileId } from '@/lib/templateDemos';

interface UseStudioPublicResult {
  photos: GalleryPhoto[];
  collections: ServiceCollection[];
}

// Reviews come from booking_reviews (StudioReviews) and opening days from the availabilities the
// booking sheet reads. The old `testimonials` and `business_hours` tables were never created:
// asking for them returned a 404 on every page load.
export function useStudioPublic(profileId: string): UseStudioPublicResult {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [collections, setCollections] = useState<ServiceCollection[]>([]);

  useEffect(() => {
    if (!profileId || isExampleProfileId(profileId)) return;
    void Promise.all([
      getGalleryPhotos(profileId).then(setPhotos),
      getPublicCollections(profileId).then(setCollections).catch(() => setCollections([])),
    ]);
  }, [profileId]);

  return { photos, collections };
}
