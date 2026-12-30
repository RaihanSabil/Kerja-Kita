'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import {
  FileCheck2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  Target,
  Tag,
  ArrowUpRight,
  Layers,
  Award,
  BarChart3,
  Briefcase,
  Check,
  AlertCircle,
  Wand2,
} from 'lucide-react';

interface SavedCvVersion {
  id: string;
  title: string;
  targetRole: string;
  lang: 'id' | 'en';
  updatedAt?: string;
  cv: Record<string, unknown>;
}

interface AtsAnalysisResult {
  overallScore: number;
  grade: string;
  breakdown: {
    structureAndContact: number;
    impactAndMetrics: number;
    keywordMatch: number;
    readability: number;
  };
  strengths: string[];
  missingKeywords: string[];
  improvements: Array<{
    section: string;
    issue: string;
    suggestion: string;
  }>;
  summaryVerdict: string;
}

export default function AtsCheckerPage() {
  const supabase = createClient();

  const [savedVersions, setSavedVersions] = useState<SavedCvVersion[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<string>('');
  const [loadingCvs, setLoadingCvs] = useState<boolean>(true);

  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<AtsAnalysisResult | null>(null);

  const serializeCvToPlainText = (cvObj: Record<string, unknown>): string => {
    const lines: string[] = [];
    if (cvObj.fullName) lines.push(`NAMA: ${cvObj.fullName}`);
    if (cvObj.headline) lines.push(`HEADLINE: ${cvObj.headline}`);
    lines.push(
      `KONTAK: ${[cvObj.phone, cvObj.email, cvObj.linkedin, cvObj.location]
        .filter(Boolean)
        .join(' | ')}`
    );
    if (cvObj.summary) lines.push(`\nSUMMARY:\n${cvObj.summary}`);

    if (Array.isArray(cvObj.experiences) && cvObj.experiences.length > 0) {
      lines.push('\nEXPERIENCE:');
      cvObj.experiences.forEach((e: Record<string, unknown>) => {
        lines.push(`${e.role || ''} - ${e.company || ''} (${e.period || ''})`);
        if (e.description) lines.push(String(e.description));
      });
    }

    if (Array.isArray(cvObj.educations) && cvObj.educations.length > 0) {
      lines.push('\nEDUCATION:');
      cvObj.educations.forEach((ed: Record<string, unknown>) => {
        lines.push(
          `${ed.institution || ''} - ${ed.degree || ''} (${ed.period || ''}) ${
            ed.gpa ? `GPA: ${ed.gpa}` : ''
          }`
        );
      });
    }

    if (cvObj.skills) lines.push(`\nSKILLS:\n${cvObj.skills}`);

    if (Array.isArray(cvObj.languages) && cvObj.languages.length > 0) {
      lines.push(
        `\nLANGUAGES:\n${cvObj.languages
          .map((l: Record<string, unknown>) => `${l.name}: ${l.level}`)
          .join(', ')}`
      );
    }

    if (Array.isArray(cvObj.certificates) && cvObj.certificates.length > 0) {
      lines.push(
        `\nCERTIFICATES:\n${cvObj.certificates
          .map((c: Record<string, unknown>) => `${c.name} (${c.issuer}, ${c.year})`)
          .join('\n')}`
      );
    }

    return lines.join('\n');
  };

  useEffect(() => {
    async function loadSavedCvs() {
      setLoadingCvs(true);
      const localRaw = localStorage.getItem('kerjakita_cv_versions');
      let list: SavedCvVersion[] = [];
      if (localRaw) {
        try {
          list = JSON.parse(localRaw);
        } catch {
          // ignore
        }
      }

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { data: dbCvs } = await supabase
          .from('cvs')
          .select('*')
          .eq('user_id', userData.user.id)
          .order('created_at', { ascending: false });

        if (dbCvs && dbCvs.length > 0) {
          list = dbCvs.map((row: Record<string, unknown>) => {
            const contentObj = (row.content || {}) as Record<string, unknown>;
            return {
              id: String(row.id),
              title: String(row.title || 'CV Tersimpan'),
              targetRole: String(row.target_role || ''),
              lang: (contentObj.lang === 'en' ? 'en' : 'id') as 'id' | 'en',
              updatedAt: row.updated_at ? String(row.updated_at) : undefined,
              cv: (contentObj.cv || contentObj) as Record<string, unknown>,
            };
          });
        }
      }

      setSavedVersions(list);
      if (list.length > 0) {
        setSelectedCvId(list[0].id);
        if (list[0].targetRole) setTargetRole(list[0].targetRole);
      }
      setLoadingCvs(false);
    }
    loadSavedCvs();
  }, [supabase]);

  const selectedCvObj = savedVersions.find((v) => v.id === selectedCvId);

  const handleRunAnalysis = async () => {
    setErrorMsg('');

    if (!selectedCvObj) {
      setErrorMsg('Pilih salah satu versi CV dari CV Builder terlebih dahulu.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze_ats',
          payload: {
            cvText: serializeCvToPlainText(selectedCvObj.cv),
            targetRole,
            jobDescription,
          },
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setResult(data.analysis);
      } else {
        setErrorMsg(data.error || 'Gagal menganalisis CV.');
      }
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat menganalisis CV.');
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreTheme = (score: number) => {
    if (score >= 80) {
      return {
        stroke: '#10b981',
        track: '#d1fae5',
        text: 'text-emerald-600',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        bar: 'bg-emerald-500',
        label: 'Sangat Baik',
      };
    }
    if (score >= 60) {
      return {
        stroke: '#f59e0b',
        track: '#fef3c7',
        text: 'text-amber-600',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
        bar: 'bg-amber-500',
        label: 'Cukup Baik',
      };
    }
    return {
      stroke: '#ef4444',
      track: '#fee2e2',
      text: 'text-red-600',
      badge: 'bg-red-50 text-red-700 border-red-200',
      bar: 'bg-red-500',
      label: 'Perlu Optimasi',
    };
  };

  const score = result?.overallScore ?? 0;
  const theme = getScoreTheme(score);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const breakdownItems = result
    ? [
        {
          key: 'structure',
          label: 'Struktur & Kontak',
          val: result.breakdown?.structureAndContact ?? 0,
          color: 'bg-indigo-500',
        },
        {
          key: 'keywords',
          label: 'Kecocokan Keyword',
          val: result.breakdown?.keywordMatch ?? 0,
          color: 'bg-violet-500',
        },
        {
          key: 'impact',
          label: 'Dampak & Angka',
          val: result.breakdown?.impactAndMetrics ?? 0,
          color: 'bg-emerald-500',
        },
        {
          key: 'readability',
          label: 'Keterbacaan ATS',
          val: result.breakdown?.readability ?? 0,
          color: 'bg-sky-500',
        },
      ]
    : [];

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 pb-14">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white shadow-md sm:p-7">
          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>AI ATS Readiness & Keyword Scorer</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Cek Skor & Optimasi ATS CV
              </h1>
              <p className="max-w-2xl text-xs leading-relaxed text-indigo-100 sm:text-sm">
                Evaluasi kelayakan versi CV dari CV Builder Anda terhadap algoritma penyaringan HR
                & deskripsi lowongan incaran secara instan.
              </p>
            </div>

            <Link
              href="/cv-builder"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              <Wand2 className="h-4 w-4" /> Buka CV Builder
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-violet-400/20 blur-2xl" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="mb-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">1. Pilih Versi CV</h2>
                    <p className="text-[11px] text-slate-500">
                      Tersinkronisasi langsung dengan CV Builder
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  {savedVersions.length} Versi
                </span>
              </div>

              {loadingCvs ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 py-8 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  <span>Memuat daftar CV Anda...</span>
                </div>
              ) : savedVersions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 p-5 text-center">
                  <FileText className="mx-auto mb-2 h-8 w-8 text-indigo-500" />
                  <p className="text-xs font-bold text-slate-800">Belum Ada CV Tersimpan</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Buat dan simpan CV terlebih dahulu di CV Builder untuk mulai mengecek skor ATS
                    Anda.
                  </p>
                  <Link
                    href="/cv-builder"
                    className="mt-3 inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Buat CV Sekarang <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedVersions.map((v) => {
                    const active = v.id === selectedCvId;
                    const fullName = String(v.cv?.fullName || '');
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedCvId(v.id);
                          if (v.targetRole) setTargetRole(v.targetRole);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/15'
                            : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                              active
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-slate-900">
                              {v.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {fullName || v.targetRole || 'Siap dianalisis ATS'}
                            </p>
                          </div>
                        </div>

                        <div className="ml-2 flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              v.lang === 'en'
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {v.lang}
                          </span>
                          {active && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">2. Target Lowongan</h2>
                  <p className="text-[11px] text-slate-500">
                    Bantu AI menyesuaikan bobot kata kunci posisi
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Target className="h-3.5 w-3.5 text-indigo-600" /> Posisi yang Dilamar
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Contoh: Data Analyst / Product Manager"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-medium text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Deskripsi Lowongan / JD</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    Opsional
                  </span>
                </label>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Tempel kualifikasi atau job description lowongan di sini agar AI mencocokkan keyword yang kurang..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={analyzing || savedVersions.length === 0}
                onClick={handleRunAnalysis}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-xs font-extrabold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Menganalisis Skor ATS...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Hitung Skor & Analisis ATS
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            {!result ? (
              <div className="flex h-full min-h-[480px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 shadow-2xs">
                  <FileCheck2 className="h-8 w-8" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Siap Menguji Kelayakan CV Anda
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                  Pilih versi CV dari panel sebelah kiri, isi posisi incaran Anda, lalu klik{' '}
                  <strong className="text-indigo-600">Hitung Skor & Analisis ATS</strong> untuk
                  melihat rincian skor, kata kunci yang hilang, dan saran perbaikan.
                </p>

                <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2.5 text-left">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                    <BarChart3 className="mb-1.5 h-4 w-4 text-indigo-600" />
                    <p className="text-[11px] font-bold text-slate-800">Skor 0–100</p>
                    <p className="text-[10px] text-slate-500">Gauge kesiapan ATS</p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                    <Tag className="mb-1.5 h-4 w-4 text-amber-500" />
                    <p className="text-[11px] font-bold text-slate-800">Cek Keyword</p>
                    <p className="text-[10px] text-slate-500">Kata kunci penting</p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                    <Award className="mb-1.5 h-4 w-4 text-emerald-600" />
                    <p className="text-[11px] font-bold text-slate-800">Saran Audit</p>
                    <p className="text-[10px] text-slate-500">Perbaikan per bagian</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-center shadow-xs sm:col-span-5">
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">Skor ATS</span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${theme.badge}`}
                      >
                        {theme.label}
                      </span>
                    </div>

                    <div className="relative my-3 flex h-32 w-32 items-center justify-center">
                      <svg className="h-32 w-32 -rotate-90 transform" viewBox="0 0 108 108">
                        <circle
                          cx="54"
                          cy="54"
                          r={radius}
                          fill="transparent"
                          stroke={theme.track}
                          strokeWidth="10"
                        />
                        <circle
                          cx="54"
                          cy="54"
                          r={radius}
                          fill="transparent"
                          stroke={theme.stroke}
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="transition-all duration-700 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-slate-900">
                          {result.overallScore}
                        </span>
                        <span className={`text-[11px] font-bold ${theme.text}`}>
                          dari 100
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/cv-builder"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
                    >
                      Optimasi CV di Builder <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:col-span-7">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Rincian Parameter ATS
                        </h3>
                        <span className="text-[11px] font-bold text-indigo-600">
                          {result.grade}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {breakdownItems.map((item) => {
                          const passed = item.val >= 70;
                          return (
                            <div key={item.key} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="flex items-center gap-1.5 font-bold text-slate-700">
                                  {passed ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                  ) : (
                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                  )}
                                  {item.label}
                                </span>
                                <span className="font-extrabold text-slate-900">{item.val}%</span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                                  style={{ width: `${Math.min(100, Math.max(0, item.val))}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-slate-700">
                      {result.summaryVerdict}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-5 shadow-xs">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                      Keunggulan CV Anda
                    </h3>
                    {result.strengths?.length > 0 ? (
                      <ul className="space-y-2 text-xs text-slate-700">
                        {result.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                            <span className="leading-relaxed">{s}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">Belum ada catatan keunggulan.</p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white p-5 shadow-xs">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                        <Tag className="h-3.5 w-3.5" />
                      </span>
                      Keyword Disarankan
                    </h3>
                    {result.missingKeywords?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {result.missingKeywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-800 shadow-2xs"
                          >
                            <span className="text-amber-500">+</span> {kw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Kata kunci CV Anda sudah sangat relevan!
                      </p>
                    )}
                  </div>
                </div>

                {result.improvements?.length > 0 && (
                  <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="mb-3.5 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                          <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        Rekomendasi Perbaikan Detail
                      </h3>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        {result.improvements.length} Poin Audit
                      </span>
                    </div>

                    <div className="space-y-3">
                      {result.improvements.map((imp, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs transition hover:border-indigo-200 hover:bg-indigo-50/20"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center rounded-lg bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                              {imp.section}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              #{idx + 1}
                            </span>
                          </div>
                          <p className="mt-2 font-bold text-slate-900">{imp.issue}</p>
                          <div className="mt-2 rounded-xl border border-emerald-100 bg-white p-2.5 text-slate-700">
                            <span className="font-extrabold text-emerald-700">Saran Aksi: </span>
                            {imp.suggestion}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
