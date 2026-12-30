"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { EMPTY_MASTER_PROFILE, MasterCareerProfile, SavedCVVersion } from '@/types/career';
import {
  FileSearch,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface MatchResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendations: string[];
}

const STOPWORDS = new Set([
  'dan', 'atau', 'yang', 'dengan', 'untuk', 'dalam', 'pada', 'dari', 'ke', 'di',
  'adalah', 'sebagai', 'akan', 'dapat', 'memiliki', 'pengalaman', 'minimal',
  'tahun', 'kerja', 'tim', 'baik', 'mampu', 'serta', 'secara', 'the', 'and',
  'with', 'for', 'to', 'in', 'of', 'a', 'is', 'are', 'as', 'on', 'at', 'by',
  'experience', 'skills', 'ability', 'work', 'team', 'years', 'knowledge',
]);

export default function JDMatcherPage() {
  const supabase = createClient();
  const [savedCvs, setSavedCvs] = useState<SavedCVVersion[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<string>('master');
  const [masterProfile, setMasterProfile] = useState<MasterCareerProfile>(EMPTY_MASTER_PROFILE);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    async function load() {
      const localMaster = localStorage.getItem('kerjakita_master_profile');
      if (localMaster) setMasterProfile({ ...EMPTY_MASTER_PROFILE, ...JSON.parse(localMaster) });

      const localCvs = localStorage.getItem('kerjakita_saved_cvs');
      if (localCvs) setSavedCvs(JSON.parse(localCvs));

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const [masterRes, cvsRes] = await Promise.all([
          supabase.from('career_profiles').select('*').eq('user_id', userData.user.id).single(),
          supabase.from('cvs').select('*').eq('user_id', userData.user.id),
        ]);
        if (masterRes.data) {
          setMasterProfile({
            fullName: masterRes.data.full_name || '',
            headline: masterRes.data.headline || '',
            phone: masterRes.data.phone || '',
            email: masterRes.data.email || '',
            linkedin: masterRes.data.linkedin || '',
            portfolioUrl: masterRes.data.portfolio_url || '',
            location: masterRes.data.location || '',
            summary: masterRes.data.summary || '',
            experiences: masterRes.data.experiences || [],
            educations: masterRes.data.educations || [],
            projects: masterRes.data.projects || [],
            certifications: masterRes.data.certifications || [],
            skills: masterRes.data.skills || '',
          });
        }
        if (cvsRes.data && cvsRes.data.length > 0) {
          setSavedCvs(
            cvsRes.data.map((c) => ({
              id: c.id,
              title: c.title,
              targetRole: c.target_role || '',
              content: { ...EMPTY_MASTER_PROFILE, ...(c.content || {}) },
              updatedAt: c.updated_at,
            }))
          );
        }
      }
    }
    load();
  }, [supabase]);

  const handleAnalyze = () => {
    if (!jobDescription.trim()) return;

    const sourceData =
      selectedCvId === 'master'
        ? masterProfile
        : savedCvs.find((c) => c.id === selectedCvId)?.content || masterProfile;

    const cvCorpus = [
      sourceData.headline,
      sourceData.summary,
      sourceData.skills,
      ...sourceData.experiences.map((e) => `${e.role} ${e.bullets}`),
      ...sourceData.educations.map((e) => e.degree),
      ...(sourceData.projects || []).map((p) => `${p.name} ${p.role} ${p.description}`),
    ]
      .join(' ')
      .toLowerCase();

    const rawTokens = jobDescription
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

    const freq = new Map<string, number>();
    rawTokens.forEach((tok) => freq.set(tok, (freq.get(tok) || 0) + 1));

    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18)
      .map(([word]) => word);

    const matched: string[] = [];
    const missing: string[] = [];

    topKeywords.forEach((kw) => {
      if (cvCorpus.includes(kw)) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const score =
      topKeywords.length > 0
        ? Math.min(98, Math.max(15, Math.round((matched.length / topKeywords.length) * 100)))
        : 50;

    const recommendations: string[] = [];
    if (missing.length > 0) {
      recommendations.push(
        `Tambahkan kata kunci relevan seperti "${missing.slice(0, 5).join(', ')}" ke bagian Keahlian (Skills) atau poin pengalaman kerja bila Anda memang menguasainya.`
      );
    }
    if (jobTitle && !sourceData.summary.toLowerCase().includes(jobTitle.toLowerCase())) {
      recommendations.push(
        `Sertakan frasa posisi "${jobTitle}" secara eksplisit pada kalimat pertama Ringkasan Profesional (Summary) CV Anda.`
      );
    }
    recommendations.push(
      'Pastikan setiap poin pengalaman menggunakan angka/metrik terukur yang relevan dengan tanggung jawab utama di Job Description.'
    );

    setResult({
      score,
      matchedKeywords: matched,
      missingKeywords: missing,
      recommendations,
    });
  };

  return (
    <AppShell>
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-5 text-white shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
          Smart Career Tools
        </span>
        <h1 className="mt-1.5 text-xl font-black tracking-tight sm:text-2xl">
          Job Description Matcher
        </h1>
        <p className="mt-0.5 text-xs text-indigo-100">
          Bandingkan isi CV Anda dengan deskripsi lowongan untuk melihat tingkat kecocokan dan kata kunci yang belum masuk.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-6">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              1. Pilih Sumber Data CV
            </label>
            <select
              value={selectedCvId}
              onChange={(e) => setSelectedCvId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
            >
              <option value="master">Master Career Profile (Data Utama)</option>
              {savedCvs.map((cv) => (
                <option key={cv.id} value={cv.id}>
                  Versi CV: {cv.title} {cv.targetRole ? `(${cv.targetRole})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              2. Nama Posisi yang Dilamar
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Contoh: Data Analyst / Software QA Engineer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              3. Tempel Deskripsi Pekerjaan (Job Description)
            </label>
            <textarea
              rows={7}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Salin kualifikasi dan tanggung jawab dari portal lowongan lalu tempel di sini..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!jobDescription.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
          >
            <FileSearch className="h-4 w-4" />
            Analisis Kecocokan CV & JD
          </button>
        </div>

        <div className="lg:col-span-6 lg:max-h-[calc(100vh-13rem)] lg:overflow-y-auto lg:pr-1">
          {!result ? (
            <div className="flex h-[390px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <FileSearch className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-extrabold text-slate-700">
                Belum Ada Hasil Analisis
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Pilih versi CV Anda dan tempel deskripsi lowongan di sebelah kiri untuk memetakan kecocokan kata kunci.
              </p>
            </div>
          ) : (
            <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                    Tingkat Kecocokan
                  </p>
                  <p className="mt-0.5 text-3xl font-black text-slate-900">
                    {result.score}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    {result.score >= 70
                      ? 'Sangat relevan! Tinggal poles sedikit kata kunci.'
                      : 'Perlu penyesuaian kata kunci sebelum mengirim lamaran.'}
                  </p>
                </div>
                <Link
                  href="/cv-builder"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Edit CV <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Kata Kunci Sudah Ada di CV ({result.matchedKeywords.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchedKeywords.length === 0 ? (
                    <span className="text-xs text-slate-400">Belum ada kata kunci utama yang cocok.</span>
                  ) : (
                    result.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        {kw}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700">
                  <XCircle className="h-4 w-4 text-rose-600" />
                  Kata Kunci Belum Ditemukan ({result.missingKeywords.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords.length === 0 ? (
                    <span className="text-xs text-emerald-600">Semua kata kunci utama sudah tercakup!</span>
                  ) : (
                    result.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800"
                      >
                        + {kw}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  Rekomendasi Penyesuaian CV
                </h3>
                <ul className="list-disc space-y-1.5 pl-4 text-xs text-slate-600">
                  {result.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
