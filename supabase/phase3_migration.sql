-- =========================================================================
-- KERJA KITA - PHASE 3 DATABASE MIGRATION
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================================

-- 1. Tabel Cover Letters & Follow-up Templates tersimpan
CREATE TABLE IF NOT EXISTS public.cover_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  application_id UUID DEFAULT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT '',
  doc_type TEXT NOT NULL DEFAULT 'cover_letter' CHECK (doc_type IN ('cover_letter', 'followup_email', 'thank_you_note')),
  tone TEXT NOT NULL DEFAULT 'profesional',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own cover letters" ON public.cover_letters;
CREATE POLICY "Users can manage own cover letters"
  ON public.cover_letters
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Perbarui constraint ai_sessions agar mendukung generator dokumen
ALTER TABLE public.ai_sessions
  DROP CONSTRAINT IF EXISTS ai_sessions_feature_type_check;

ALTER TABLE public.ai_sessions
  ADD CONSTRAINT ai_sessions_feature_type_check
  CHECK (feature_type IN ('assistant', 'mock_interview', 'jd_matcher', 'cover_letter'));
