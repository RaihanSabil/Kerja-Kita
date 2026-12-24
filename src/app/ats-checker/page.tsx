'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import { ATSAnalysisResult } from '@/types/database';
import { CheckCircle2, AlertCircle, Sparkles, Loader2 } from 'lucide-react';

export default function ATSCheckerPage() {
  const [cvText, setCvText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/ats-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvText, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memeriksa CV');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Cek Kelayakan CV ATS</h1>
        <p className="text-sm text-slate-500">
          Salin isi CV kamu dan tempel deskripsi lowongan untuk melihat skor ATS serta kata kunci yang kurang.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Input */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/90 space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              1. Salin & Tempel Isi CV Kamu *
            </label>
            <textarea
              rows={8}
              required
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder="Buka file PDF/Word CV kamu, tekan Ctrl+A lalu Ctrl+C, dan tempel teksnya di sini..."
              className="w-full p-3.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              2. Deskripsi Pekerjaan / Kualifikasi Lowongan (Opsional)
            </label>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Tempel kualifikasi posisi yang dilamar (misal: Scientific Analytic Engineer) untuk mencocokkan kata kunci..."
              className="w-full p-3.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Menganalisis CV...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Cek Skor ATS Sekarang
              </>
            )}
          </button>
        </form>

        {/* Hasil Analisis */}
        <div className="lg:col-span-6">
          {!result ? (
            <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center">
              <p className="text-sm font-bold text-slate-700">Hasil Analisis ATS Akan Muncul di Sini</p>
              <p className="text-xs text-slate-500 mt-1">
                Sistem akan memeriksa kelengkapan kontak, struktur bagian standar, metrik pencapaian, dan kecocokan kata kunci.
              </p>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-5">
              {/* Skor Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Skor Kesiapan ATS
                  </span>
                  <p className="text-sm text-slate-600 mt-1">{result.summaryFeedback}</p>
                </div>
                <div
                  className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold border ${
                    result.score >= 75
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  <span className="text-2xl">{result.score}</span>
                  <span className="text-[10px]">/ 100</span>
                </div>
              </div>

              {/* Checklist */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Pemeriksaan Struktur
                </h3>
                <div className="space-y-2.5">
                  {result.formatChecks.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      {item.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-bold text-slate-800">{item.label}</p>
                        <p className="text-slate-500">{item.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Keywords */}
              {result.missingKeywords.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Kata Kunci yang Disarankan Ditambahkan
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Saran Perbaikan */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Saran Optimasi
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {result.improvements.map((imp, i) => (
                    <li key={i}>{imp}</li>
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
