-- =========================================================================
-- KERJA KITA - PHASE 1 DATABASE MIGRATION
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================================

-- 1. Tabel Master Career Profile (Sumber data tunggal untuk CV, Cover Letter, AI)
CREATE TABLE IF NOT EXISTS public.career_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT DEFAULT '',
  headline TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  portfolio_url TEXT DEFAULT '',
  location TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  experiences JSONB DEFAULT '[]'::jsonb,
  educations JSONB DEFAULT '[]'::jsonb,
  projects JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  skills TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.career_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own career profile" ON public.career_profiles;
CREATE POLICY "Users can manage own career profile"
  ON public.career_profiles
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Tabel Multi-Versi CV (Mendukung banyak versi CV per target posisi)
CREATE TABLE IF NOT EXISTS public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'CV Utama',
  target_role TEXT DEFAULT '',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  ats_score INT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own cvs" ON public.cvs;
CREATE POLICY "Users can manage own cvs"
  ON public.cvs
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Perluasan Tabel Applications (Timeline riwayat status, kontak recruiter, alasan penolakan)
ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS recruiter_name TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS recruiter_contact TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS status_history JSONB DEFAULT '[]'::jsonb;
