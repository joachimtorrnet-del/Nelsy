-- Storage lockdown for the buckets `images`, `Images` and `avatars` (audit 2026-12-11, A1).
--
-- Before (read from pg_policies on production, 2026-12-11):
--   Images   INSERT for role public, check: bucket only   -> anonymous visitors could upload anything
--   Images   DELETE for authenticated, bucket only        -> any account could delete every file
--   images   INSERT for authenticated, bucket only        -> any path
--   images   DELETE for authenticated, bucket only        -> any account could delete every pro's photos
--   avatars  INSERT / UPDATE / DELETE already limited to the user's own folder, but declared twice and
--            for role public
--   None of the three buckets had a size limit or a MIME restriction.
--
-- After:
--   images   Public read (unchanged). A signed-in user uploads under <her user id>/..., and updates
--            or deletes only there. Files she uploaded before this change (old paths, no user id)
--            can be deleted by her alone, through storage.objects.owner_id, and cannot be modified.
--   Images   Public read only. The bucket is empty and nothing in the code writes to it, so it gets
--            no write policy at all (the service role still can).
--   avatars  Same rules as before, declared once, for signed-in users.
--   All three: 8 MB per file, and only image/jpeg, image/png, image/webp, image/gif (every object
--            stored today is a JPEG or a PNG; HEIC is left out because Chrome cannot display it).
--
-- TRANSITION, to remove later: the iPhone app 1.1 and 1.2 and any website tab opened before the new
-- website is deployed still upload to images as <folder>/<file>. The policy
-- `images_legacy_path_insert` keeps those uploads working for signed-in users only, in the five
-- folders the old code used, one level deep. It does not allow overwriting or deleting someone
-- else's file. Once the app version that uploads to <uid>/... is the minimum supported version, drop
-- it in a new migration:
--   DROP POLICY IF EXISTS images_legacy_path_insert ON storage.objects;
--
-- Careful: 5 of the 88 files stored in `images` today are over 5 MB and one is over the 8 MB limit (8.2 MB). They
-- stay and keep displaying, the limit only applies to new uploads.
--
-- Rollback (puts back the policies and bucket settings as they were):
--   BEGIN;
--   DROP POLICY IF EXISTS images_public_read        ON storage.objects;
--   DROP POLICY IF EXISTS images_owner_insert       ON storage.objects;
--   DROP POLICY IF EXISTS images_legacy_path_insert ON storage.objects;
--   DROP POLICY IF EXISTS images_owner_update       ON storage.objects;
--   DROP POLICY IF EXISTS images_owner_delete       ON storage.objects;
--   DROP POLICY IF EXISTS images_capital_public_read ON storage.objects;
--   DROP POLICY IF EXISTS avatars_public_read       ON storage.objects;
--   DROP POLICY IF EXISTS avatars_owner_insert      ON storage.objects;
--   DROP POLICY IF EXISTS avatars_owner_update      ON storage.objects;
--   DROP POLICY IF EXISTS avatars_owner_delete      ON storage.objects;
--   CREATE POLICY "Public read" ON storage.objects FOR SELECT TO public USING (bucket_id = 'images');
--   CREATE POLICY "Auth upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'images');
--   CREATE POLICY "Auth delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'images');
--   CREATE POLICY "Policy 1 — Upload (INSERT) 10a042g_0" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'Images');
--   CREATE POLICY "Policy 2 — Lecture publique (SELECT) 10a042g_0" ON storage.objects FOR SELECT TO public USING (bucket_id = 'Images');
--   CREATE POLICY "Suppression (DELETE) 10a042g_0" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'Images');
--   CREATE POLICY "Suppression (DELETE) 10a042g_1" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'Images');
--   CREATE POLICY "Public avatars are viewable by everyone" ON storage.objects FOR SELECT TO public USING (bucket_id = 'avatars');
--   CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT TO public
--     WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
--   CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE TO public
--     USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
--   CREATE POLICY "Users delete own avatar" ON storage.objects FOR DELETE TO public
--     USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
--   UPDATE storage.buckets SET file_size_limit = NULL, allowed_mime_types = NULL
--     WHERE id IN ('images', 'Images', 'avatars');
--   COMMIT;
--   (The duplicates "Public avatars viewable", "Users upload own avatar" and "Users update own avatar"
--   were identical copies and do not need to come back.)

BEGIN;

-- ── Bucket limits: 8 MB, images only ─────────────────────────────────────────
UPDATE storage.buckets
   SET file_size_limit = 8388608,
       allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
 WHERE id IN ('images', 'Images', 'avatars');

-- ── Remove the old policies ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "Public read" ON storage.objects;
DROP POLICY IF EXISTS "Auth upload" ON storage.objects;
DROP POLICY IF EXISTS "Auth delete" ON storage.objects;

DROP POLICY IF EXISTS "Policy 1 — Upload (INSERT) 10a042g_0" ON storage.objects;
DROP POLICY IF EXISTS "Policy 2 — Lecture publique (SELECT) 10a042g_0" ON storage.objects;
DROP POLICY IF EXISTS "Suppression (DELETE) 10a042g_0" ON storage.objects;
DROP POLICY IF EXISTS "Suppression (DELETE) 10a042g_1" ON storage.objects;

DROP POLICY IF EXISTS "Public avatars are viewable by everyone" ON storage.objects;
DROP POLICY IF EXISTS "Public avatars viewable" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users upload own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users update own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own avatar" ON storage.objects;

-- ── images ───────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS images_public_read ON storage.objects;
CREATE POLICY images_public_read ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'images');

DROP POLICY IF EXISTS images_owner_insert ON storage.objects;
CREATE POLICY images_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'images' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Transition only, see the header. Old clients upload to <folder>/<file>.
DROP POLICY IF EXISTS images_legacy_path_insert ON storage.objects;
CREATE POLICY images_legacy_path_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'images'
    AND array_length(storage.foldername(name), 1) = 1
    AND (storage.foldername(name))[1] IN ('avatars', 'covers', 'services', 'gallery', 'collections')
  );

DROP POLICY IF EXISTS images_owner_update ON storage.objects;
CREATE POLICY images_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'images' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'images' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Her own folder, or a file she uploaded herself to an old path (owner_id is set by the Storage API
-- from the uploader's session; every object in the bucket has one).
DROP POLICY IF EXISTS images_owner_delete ON storage.objects;
CREATE POLICY images_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'images'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR owner_id = auth.uid()::text)
  );

-- ── Images (capital I): read only ────────────────────────────────────────────
DROP POLICY IF EXISTS images_capital_public_read ON storage.objects;
CREATE POLICY images_capital_public_read ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'Images');

-- ── avatars ──────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS avatars_public_read ON storage.objects;
CREATE POLICY avatars_public_read ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS avatars_owner_insert ON storage.objects;
CREATE POLICY avatars_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS avatars_owner_update ON storage.objects;
CREATE POLICY avatars_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS avatars_owner_delete ON storage.objects;
CREATE POLICY avatars_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

COMMIT;
