"use client";

import React, { useState } from 'react';
import AppShell from '@/components/AppShell';
import { Mic, Send, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

const QUESTION_BANK: Record<string, string[]> = {
  hr: [
    'Ceritakan tentang diri Anda dan mengapa Anda tertarik melamar posisi ini?',
    'Ceritakan pengalaman ketika Anda menghadapi tenggat waktu (deadline) yang sangat ketat. Bagaimana Anda mengatasinya?',
    'Apa pencapaian terbesar Anda dalam pekerjaan atau proyek terakhir, dan bagaimana Anda mencapainya?',
    'Ceritakan situasi ketika terjadi perbedaan pendapat di dalam tim. Apa tindakan yang Anda ambil?',
  ],
  user: [
    'Jelaskan proyek atau studi kasus teknis paling menantang yang pernah Anda kerjakan dari awal hingga hasil akhirnya.',
    'Bagaimana cara Anda memastikan kualitas dan akurasi pekerjaan Anda sebelum diserahkan ke tim atau klien?',
    'Ceritakan saat Anda menemukan masalah atau bug/anomali penting. Bagaimana proses analisis hingga solusinya?',
  ],
};

export default function InterviewSimulatorPage() {
  const [stageType, setStageType] = useState<'hr' | 'user'>('hr');
  const [position, setPosition] = useState('');
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const questions = QUESTION_BANK[stageType];
  const currentQuestion = questions[qIndex % questions.length];

  const handleEvaluate = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    setFeedback(null);

    const localMaster = localStorage.getItem('kerjakita_master_profile');
    const profile = localMaster ? JSON.parse(localMaster) : {};

    try {
      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'interview_eval',
          payload: {
            position: position || 'Posisi Target',
            question: currentQuestion,
            answer,
            profile,
          },
        }),
      });
      const data = await res.json();
      setFeedback(data.reply || data.error || 'Evaluasi selesai.');
    } catch {
      setFeedback('Terjadi kendala saat mengevaluasi jawaban.');
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    setQIndex((prev) => prev + 1);
    setAnswer('');
    setFeedback(null);
  };

  return (
    <AppShell>
      <div className="mb-5 flex flex-col justify-between gap-3 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
            Metode STAR (Situation • Task • Action • Result)
          </span>
          <h1 className="mt-1.5 text-xl font-black tracking-tight sm:text-2xl">
            AI Interview Simulator
          </h1>
          <p className="mt-0.5 text-xs text-indigo-100">
            Latih jawaban interview HR maupun User dan dapatkan evaluasi struktur STAR secara instan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Tahap Simulasi
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setStageType('hr');
                    setFeedback(null);
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    stageType === 'hr'
                      ? 'bg-white text-indigo-600 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  Interview HR
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStageType('user');
                    setFeedback(null);
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    stageType === 'user'
                      ? 'bg-white text-indigo-600 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  Interview User
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Posisi yang Dilamar
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Contoh: QA Engineer / Management Trainee"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-violet-50/60 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                <Mic className="h-3.5 w-3.5" /> Pertanyaan Pewawancara
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
              >
                <RefreshCw className="h-3 w-3" /> Ganti Pertanyaan
              </button>
            </div>
            <p className="mt-2 text-sm font-extrabold leading-snug text-slate-900">
              &ldquo;{currentQuestion}&rdquo;
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Jawaban Anda (Gunakan alur Situation → Task → Action → Result)
            </label>
            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Tuliskan jawaban Anda seolah-olah sedang berbicara langsung dengan pewawancara..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-xs leading-relaxed focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleEvaluate}
            disabled={loading || !answer.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {loading ? 'Mengevaluasi Jawaban...' : 'Evaluasi Jawaban dengan Kerangka STAR'}
          </button>
        </div>

        <div className="lg:col-span-5">
          {!feedback ? (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Panduan Kerangka STAR
              </h2>
              <div className="mt-3.5 space-y-2.5 text-xs text-slate-600">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="font-extrabold text-indigo-700">S — Situation (Situasi)</p>
                  <p className="mt-0.5 text-[11px]">Jelaskan konteks proyek, tim, atau tantangan yang sedang terjadi.</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="font-extrabold text-violet-700">T — Task (Tugas)</p>
                  <p className="mt-0.5 text-[11px]">Sebutkan tanggung jawab atau target spesifik Anda dalam situasi tersebut.</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="font-extrabold text-sky-700">A — Action (Tindakan)</p>
                  <p className="mt-0.5 text-[11px]">Uraikan langkah nyata yang Anda lakukan secara pribadi (gunakan kata &quot;Saya&quot;).</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="font-extrabold text-emerald-700">R — Result (Hasil)</p>
                  <p className="mt-0.5 text-[11px]">Tutup dengan dampak terukur (angka, persentase, atau pembelajaran nyata).</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex max-h-[calc(100vh-13rem)] flex-col rounded-3xl border border-indigo-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex shrink-0 items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-indigo-600">
                  <Sparkles className="h-4 w-4" />
                  Hasil Evaluasi & Saran Perbaikan
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  STAR Audit
                </span>
              </div>
              <div className="flex-1 overflow-y-auto pr-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                {feedback}
              </div>
              <p className="mt-3 shrink-0 border-t border-slate-100 pt-2.5 text-[10px] text-slate-400">
                Catatan: Hasil evaluasi AI bersifat saran latihan dan tidak mengarang pengalaman di luar data Anda.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
