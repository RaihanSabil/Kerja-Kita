-- =========================================================================
-- KERJA KITA - PHASE 2 DATABASE MIGRATION
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.ai_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_type TEXT NOT NULL CHECK (feature_type IN ('assistant', 'mock_interview', 'jd_matcher')),
  title TEXT DEFAULT 'Sesi AI',
  context_summary JSONB DEFAULT '{}'::jsonb,
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ai_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own ai sessions" ON public.ai_sessions;
CREATE POLICY "Users can manage own ai sessions"
  ON public.ai_sessions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
