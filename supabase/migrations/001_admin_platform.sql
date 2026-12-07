-- =============================================================================
-- Myria255 Portfolio — Admin Platform Schema, RLS & Storage
-- Run in Supabase SQL Editor or via Supabase CLI migrations
-- =============================================================================

-- 1. Admin whitelist (only auth.users listed here can write)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Helper function used by all RLS and Storage policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Projects & practical training
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  kind text NOT NULL DEFAULT 'project' CHECK (kind IN ('project', 'training')),
  status text NOT NULL DEFAULT 'in_development' CHECK (status IN ('in_development', 'completed', 'active', 'archived')),
  category_fr text NOT NULL,
  category_en text NOT NULL,
  title_fr text NOT NULL,
  title_en text NOT NULL,
  description_fr text NOT NULL,
  description_en text NOT NULL,
  technologies text[] NOT NULL DEFAULT '{}',
  github_url text,
  demo_url text,
  icon_name text NOT NULL DEFAULT 'code',
  tone text NOT NULL DEFAULT 'wine' CHECK (tone IN ('wine', 'berry', 'rose', 'petal')),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_public_order
  ON public.projects (is_published, is_featured DESC, display_order ASC, created_at DESC);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Multiple screenshots per project
CREATE TABLE IF NOT EXISTS public.project_screenshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  public_url text NOT NULL,
  caption_fr text,
  caption_en text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_screenshots_project
  ON public.project_screenshots (project_id, display_order ASC);

-- 4. Journey (academic & professional timeline)
CREATE TABLE IF NOT EXISTS public.journey_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_type text NOT NULL DEFAULT 'education' CHECK (entry_type IN ('education', 'experience')),
  title_fr text NOT NULL,
  title_en text NOT NULL,
  organization text NOT NULL,
  location text,
  start_date date NOT NULL,
  end_date date,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  description_fr text NOT NULL,
  description_en text NOT NULL,
  skills text[] NOT NULL DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_journey_public_order
  ON public.journey_entries (is_published, start_date DESC, display_order ASC);

DROP TRIGGER IF EXISTS trg_journey_updated_at ON public.journey_entries;
CREATE TRIGGER trg_journey_updated_at
  BEFORE UPDATE ON public.journey_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Certificates & credentials
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_fr text NOT NULL,
  title_en text NOT NULL,
  issuer text NOT NULL,
  issue_date date NOT NULL,
  expiry_date date,
  credential_url text,
  file_path text,
  file_url text,
  file_type text CHECK (file_type IS NULL OR file_type IN ('pdf', 'image')),
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certificates_public_order
  ON public.certificates (is_published, issue_date DESC, display_order ASC);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- admin_users: authenticated users can only verify their own admin membership
DROP POLICY IF EXISTS "admin_users_select_self" ON public.admin_users;
CREATE POLICY "admin_users_select_self"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- projects
DROP POLICY IF EXISTS "projects_select_public_or_admin" ON public.projects;
CREATE POLICY "projects_select_public_or_admin"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "projects_insert_admin" ON public.projects;
CREATE POLICY "projects_insert_admin"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_update_admin" ON public.projects;
CREATE POLICY "projects_update_admin"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_delete_admin" ON public.projects;
CREATE POLICY "projects_delete_admin"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- project_screenshots
DROP POLICY IF EXISTS "screenshots_select_public_or_admin" ON public.project_screenshots;
CREATE POLICY "screenshots_select_public_or_admin"
  ON public.project_screenshots FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.is_published = true
    )
  );

DROP POLICY IF EXISTS "screenshots_insert_admin" ON public.project_screenshots;
CREATE POLICY "screenshots_insert_admin"
  ON public.project_screenshots FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "screenshots_update_admin" ON public.project_screenshots;
CREATE POLICY "screenshots_update_admin"
  ON public.project_screenshots FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "screenshots_delete_admin" ON public.project_screenshots;
CREATE POLICY "screenshots_delete_admin"
  ON public.project_screenshots FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- journey_entries
DROP POLICY IF EXISTS "journey_select_public_or_admin" ON public.journey_entries;
CREATE POLICY "journey_select_public_or_admin"
  ON public.journey_entries FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "journey_insert_admin" ON public.journey_entries;
CREATE POLICY "journey_insert_admin"
  ON public.journey_entries FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "journey_update_admin" ON public.journey_entries;
CREATE POLICY "journey_update_admin"
  ON public.journey_entries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "journey_delete_admin" ON public.journey_entries;
CREATE POLICY "journey_delete_admin"
  ON public.journey_entries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- certificates
DROP POLICY IF EXISTS "certificates_select_public_or_admin" ON public.certificates;
CREATE POLICY "certificates_select_public_or_admin"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "certificates_insert_admin" ON public.certificates;
CREATE POLICY "certificates_insert_admin"
  ON public.certificates FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "certificates_update_admin" ON public.certificates;
CREATE POLICY "certificates_update_admin"
  ON public.certificates FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "certificates_delete_admin" ON public.certificates;
CREATE POLICY "certificates_delete_admin"
  ON public.certificates FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =============================================================================
-- Supabase Storage Buckets & Policies
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'project-screenshots',
    'project-screenshots',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage policies: public read, admin-only write/update/delete
DROP POLICY IF EXISTS "storage_project_screenshots_public_read" ON storage.objects;
CREATE POLICY "storage_project_screenshots_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'project-screenshots');

DROP POLICY IF EXISTS "storage_project_screenshots_admin_write" ON storage.objects;
CREATE POLICY "storage_project_screenshots_admin_write"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'project-screenshots' AND public.is_admin());

DROP POLICY IF EXISTS "storage_project_screenshots_admin_update" ON storage.objects;
CREATE POLICY "storage_project_screenshots_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'project-screenshots' AND public.is_admin())
  WITH CHECK (bucket_id = 'project-screenshots' AND public.is_admin());

DROP POLICY IF EXISTS "storage_project_screenshots_admin_delete" ON storage.objects;
CREATE POLICY "storage_project_screenshots_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'project-screenshots' AND public.is_admin());

DROP POLICY IF EXISTS "storage_certificates_public_read" ON storage.objects;
CREATE POLICY "storage_certificates_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'certificates');

DROP POLICY IF EXISTS "storage_certificates_admin_write" ON storage.objects;
CREATE POLICY "storage_certificates_admin_write"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'certificates' AND public.is_admin());

DROP POLICY IF EXISTS "storage_certificates_admin_update" ON storage.objects;
CREATE POLICY "storage_certificates_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'certificates' AND public.is_admin())
  WITH CHECK (bucket_id = 'certificates' AND public.is_admin());

DROP POLICY IF EXISTS "storage_certificates_admin_delete" ON storage.objects;
CREATE POLICY "storage_certificates_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'certificates' AND public.is_admin());
