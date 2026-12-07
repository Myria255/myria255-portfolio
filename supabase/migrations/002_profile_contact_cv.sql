-- =============================================================================
-- Myria255 Portfolio — Module 04: Profile, Contact & Resume (CV) Management
-- Run in Supabase SQL Editor after 001_admin_platform.sql
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profile_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name text NOT NULL DEFAULT 'Myria255',
  headline_fr text NOT NULL DEFAULT 'Étudiante en Master · Cybersécurité & IA',
  headline_en text NOT NULL DEFAULT 'Master''s Student · Cybersecurity & AI',
  bio_fr text NOT NULL DEFAULT 'En Master Cybersécurité et Intelligence Artificielle, je développe une approche qui relie la sécurité des systèmes, l’analyse des menaces et les méthodes d’IA. J’aime apprendre par l’expérimentation, documenter mes démarches et transformer les problèmes concrets en solutions.',
  bio_en text NOT NULL DEFAULT 'As a Master''s student in Cybersecurity and Artificial Intelligence, I am developing an approach that connects system security, threat analysis and AI methods. I enjoy learning through experimentation, documenting my process and turning real problems into solutions.',
  location text,
  show_availability boolean NOT NULL DEFAULT true,
  availability_fr text NOT NULL DEFAULT 'Ouverte aux opportunités',
  availability_en text NOT NULL DEFAULT 'Open to opportunities',
  avatar_path text,
  avatar_url text,

  -- Contact details
  email text,
  phone text,
  linkedin_url text,
  github_url text DEFAULT 'https://github.com/myria255',
  other_links jsonb NOT NULL DEFAULT '[]'::jsonb,

  -- Resume / CV management (FR & EN)
  cv_public boolean NOT NULL DEFAULT false,
  default_cv_lang text NOT NULL DEFAULT 'fr' CHECK (default_cv_lang IN ('fr', 'en')),
  cv_fr_path text,
  cv_fr_name text,
  cv_fr_published boolean NOT NULL DEFAULT false,
  cv_en_path text,
  cv_en_name text,
  cv_en_published boolean NOT NULL DEFAULT false,

  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profile_settings_updated_at ON public.profile_settings;
CREATE TRIGGER trg_profile_settings_updated_at
  BEFORE UPDATE ON public.profile_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Ensure the singleton row exists
INSERT INTO public.profile_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profile_select_public" ON public.profile_settings;
CREATE POLICY "profile_select_public"
  ON public.profile_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "profile_insert_admin" ON public.profile_settings;
CREATE POLICY "profile_insert_admin"
  ON public.profile_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profile_update_admin" ON public.profile_settings;
CREATE POLICY "profile_update_admin"
  ON public.profile_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================================
-- Supabase Storage Buckets & Access Policies
-- 1) profile-assets : public read for profile photo, admin write
-- 2) resumes        : PRIVATE bucket — public download ONLY for published CVs
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-assets',
    'profile-assets',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'resumes',
    'resumes',
    false,
    10485760,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- profile-assets policies
DROP POLICY IF EXISTS "storage_profile_assets_public_read" ON storage.objects;
CREATE POLICY "storage_profile_assets_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'profile-assets');

DROP POLICY IF EXISTS "storage_profile_assets_admin_insert" ON storage.objects;
CREATE POLICY "storage_profile_assets_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'profile-assets' AND public.is_admin());

DROP POLICY IF EXISTS "storage_profile_assets_admin_update" ON storage.objects;
CREATE POLICY "storage_profile_assets_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'profile-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'profile-assets' AND public.is_admin());

DROP POLICY IF EXISTS "storage_profile_assets_admin_delete" ON storage.objects;
CREATE POLICY "storage_profile_assets_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'profile-assets' AND public.is_admin());

-- resumes policies (private bucket: public download allowed ONLY if CV is published)
DROP POLICY IF EXISTS "storage_resumes_published_or_admin_read" ON storage.objects;
CREATE POLICY "storage_resumes_published_or_admin_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'resumes'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1
        FROM public.profile_settings p
        WHERE p.id = 1
          AND p.cv_public = true
          AND (
            (p.cv_fr_published = true AND p.cv_fr_path = name)
            OR (p.cv_en_published = true AND p.cv_en_path = name)
          )
      )
    )
  );

DROP POLICY IF EXISTS "storage_resumes_admin_insert" ON storage.objects;
CREATE POLICY "storage_resumes_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'resumes' AND public.is_admin());

DROP POLICY IF EXISTS "storage_resumes_admin_update" ON storage.objects;
CREATE POLICY "storage_resumes_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'resumes' AND public.is_admin())
  WITH CHECK (bucket_id = 'resumes' AND public.is_admin());

DROP POLICY IF EXISTS "storage_resumes_admin_delete" ON storage.objects;
CREATE POLICY "storage_resumes_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'resumes' AND public.is_admin());
