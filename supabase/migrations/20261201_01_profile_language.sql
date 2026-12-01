-- =============================================================================
-- Migration: 20261201_01_profile_language.sql
--
-- The language a pro uses Nelsy in (en, fr, es, pt, de). Saved at signup from the
-- language of the site she came from; her dashboard and her emails follow it.
-- Null = English. The pro can write it herself (it is not a financial field).
-- =============================================================================

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS language text
  CHECK (language IS NULL OR language IN ('en', 'fr', 'es', 'pt', 'de'));
