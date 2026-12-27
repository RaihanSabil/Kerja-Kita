'use client';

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
      setFeedback(data.reply || 'Evaluasi selesai.');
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
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          Metode STAR (Situation • Task • Action • Result)
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          AI Interview Simulator
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Latih jawaban interview HR maupun User dan dapatkan evaluasi struktur STAR secara instan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Panel Simulasi */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tahap Simulasi
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setStageType('hr');
                    setFeedback(null);
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    stageType === 'hr'
                      ? 'bg-white text-indigo-600 shadow-sm'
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
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    stageType === 'user'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Interview User
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Posisi yang Dilamar
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Contoh: QA Engineer / Management Trainee"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Kartu Pertanyaan */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <Mic className="h-4 w-4" /> Pertanyaan Pewawancara
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Ganti Pertanyaan
              </button>
            </div>
            <p className="mt-2.5 text-base font-bold text-slate-900">
              &ldquo;{currentQuestion}&rdquo;
            </p>
          </div>

          {/* Input Jawaban */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Jawaban Anda (Gunakan alur Situation → Task → Action → Result)
            </label>
            <textarea
              rows={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Tuliskan jawaban Anda seolah-olah sedang berbicara langsung dengan pewawancara..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleEvaluate}
            disabled={loading || !answer.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading ? 'Mengevaluasi Jawaban...' : 'Evaluasi Jawaban dengan Kerangka STAR'}
          </button>
        </div>

        {/* Panel Umpan Balik */}
        <div className="lg:col-span-5">
          {!feedback ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Panduan Kerangka STAR
              </h2>
              <div className="mt-4 space-y-3 text-xs text-slate-600">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-slate-900">S — Situation (Situasi)</p>
                  <p className="mt-0.5">Jelaskan konteks proyek, tim, atau tantangan yang sedang terjadi.</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-slate-900">T — Task (Tugas)</p>
                  <p className="mt-0.5">Sebutkan tanggung jawab atau target spesifik Anda dalam situasi tersebut.</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-slate-900">A — Action (Tindakan)</p>
                  <p className="mt-0.5">Uraikan langkah nyata yang Anda lakukan secara pribadi (gunakan kata &quot;Saya&quot;).</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-slate-900">R — Result (Hasil)</p>
                  <p className="mt-0.5">Tutup dengan dampak terukur (angka, persentase, atau pembelajaran nyata).</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-indigo-600">
                <Sparkles className="h-4 w-4" />
                Hasil Evaluasi & Saran Perbaikan
              </div>
              <div className="whitespace-pre-line text-xs leading-relaxed text-slate-700">
                {feedback}
              </div>
              <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                Catatan: Hasil evaluasi AI bersifat saran latihan dan tidak mengarang pengalaman di luar data Anda.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
