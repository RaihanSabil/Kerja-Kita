-- =========================================================================
-- SKEMA DATABASE SUPABASE UNTUK KERJAKITA v3 (JOB TRACKER + AI CAREER SUITE)
-- Jalankan seluruh script ini di SQL Editor pada dashboard Supabase Anda
-- =========================================================================

-- 1. Tabel Profiles (Master Data User & Target Mingguan)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  summary TEXT,
  skills TEXT,
  weekly_target INT4 DEFAULT 5,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS skills TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS weekly_target INT4 DEFAULT 5;

-- 2. Tabel CVs (Manajemen Multi-Versi CV Builder)
CREATE TABLE IF NOT EXISTS public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'CV Utama',
  source_type TEXT NOT NULL DEFAULT 'builder' CHECK (source_type IN ('builder', 'uploaded')),
  cv_data JSONB DEFAULT '{}'::jsonb,
  file_url TEXT,
  ats_score INT4,
  ats_feedback JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Applications (Tracker Lamaran Kerja + Jadwal Tes/Interview + Tautan CV)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  cv_id UUID REFERENCES public.cvs(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  position TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'administrasi' CHECK (
    status IN ('administrasi', 'psikotes', 'tes_teknik', 'interview_hr', 'interview_user', 'offering', 'rejected')
  ),
  job_portal TEXT,
  job_url TEXT,
  job_description TEXT,
  notes TEXT,
  next_schedule TIMESTAMPTZ,
  schedule_note TEXT,
  applied_date DATE DEFAULT CURRENT_DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS next_schedule TIMESTAMPTZ;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS schedule_note TEXT;

-- 4. Tabel Application Logs (Riwayat Perubahan Status)
CREATE TABLE IF NOT EXISTS public.application_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  notes TEXT,
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- HAK AKSES (GRANT) & ROW LEVEL SECURITY (RLS)
-- =========================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can manage own CVs" ON public.cvs;
CREATE POLICY "Users can manage own CVs" ON public.cvs FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own applications" ON public.applications;
CREATE POLICY "Users can manage own applications" ON public.applications FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view logs of own applications" ON public.application_logs;
CREATE POLICY "Users can view logs of own applications" ON public.application_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = application_logs.application_id
      AND applications.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert logs for own applications" ON public.application_logs;
CREATE POLICY "Users can insert logs for own applications" ON public.application_logs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = application_logs.application_id
      AND applications.user_id = auth.uid()
    )
  );

-- =========================================================================
-- TRIGGER OTOMATIS SAAT USER BARU REGISTER & BACKFILL USER LAMA
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (id, full_name, email)
SELECT id, COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)), email
FROM auth.users
ON CONFLICT (id) DO NOTHING;
