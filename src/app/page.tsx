"use client";

import { useState } from 'react';
import Link from 'next/link';
import AuthModal from '@/components/AuthModal';
import {
  Check,
  ArrowRight,
  UserCheck,
  FileText,
  FileSearch,
  Mic,
  Briefcase,
  BarChart3,
  CalendarDays,
  MailPlus,
  Bot,
  ShieldCheck,
  Sparkles,
  Layers,
} from 'lucide-react';

export default function LandingPage() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const openAuthModal = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const pillars = [
    {
      badge: 'Career Studio',
      title: 'Master Profile & CV ATS Multi-Versi',
      desc: 'Isi riwayat karier cukup satu kali di Master Profile, lalu tarik datanya untuk membuat berbagai versi CV ATS-friendly sesuai posisi yang dilamar.',
      icon: FileText,
      highlights: ['Single Source of Truth', 'Ekspor PDF Siap Cetak', 'Cover Letter & Email Generator'],
    },
    {
      badge: 'AI Career Tools',
      title: 'JD Matcher & Interview Simulator STAR',
      desc: 'Ukur kecocokan CV dengan deskripsi lowongan, temukan kata kunci yang kurang, dan latih jawaban wawancara HR/User dengan evaluasi metode STAR.',
      icon: Sparkles,
      highlights: ['Skor Kecocokan JD', 'Evaluasi S-T-A-R Otomatis', 'AI Career Assistant Kontekstual'],
    },
    {
      badge: 'Workspace & Analytics',
      title: 'Job Tracker, Kalender & Funnel Analytics',
      desc: 'Pantau seluruh tahapan seleksi dalam papan Kanban, kelola jadwal psikotes/interview di kalender, dan evaluasi rasio konversi lamaran Anda.',
      icon: BarChart3,
      highlights: ['Kanban & Reminder Follow-Up', 'Kalender Jadwal Seleksi', 'Laporan Progres CSV & PDF'],
    },
  ];

  const allFeatures = [
    {
      name: 'Master Career Profile',
      desc: 'Bank data pengalaman, proyek, pendidikan, dan keahlian terpusat.',
      icon: UserCheck,
    },
    {
      name: 'CV Builder Multi-Versi',
      desc: 'Simpan variasi CV berbeda untuk tiap target peran tanpa mengetik ulang.',
      icon: Layers,
    },
    {
      name: 'Job Description Matcher',
      desc: 'Deteksi kata kunci lowongan yang sudah masuk maupun belum ada di CV.',
      icon: FileSearch,
    },
    {
      name: 'AI Interview Simulator',
      desc: 'Simulasi pertanyaan HR & User lengkap dengan skor dan saran perbaikan STAR.',
      icon: Mic,
    },
    {
      name: 'Job Application Tracker',
      desc: 'Lacak status lamaran dari Administrasi, Psikotes, Interview hingga Offering.',
      icon: Briefcase,
    },
    {
      name: 'Career Calendar & Reminder',
      desc: 'Kalender jadwal tes dan pengingat otomatis untuk follow-up recruiter (>7 hari).',
      icon: CalendarDays,
    },
    {
      name: 'Cover Letter & Email',
      desc: 'Susun surat lamaran, email follow-up, dan thank you note dalam hitungan detik.',
      icon: MailPlus,
    },
    {
      name: 'Funnel Conversion Analytics',
      desc: 'Ukur tingkat kelolosan tiap tahap dan efektivitas portal lowongan.',
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Check className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Our<span className="text-indigo-600">Kerja</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#ekosistem" className="hover:text-indigo-600">
              Ekosistem
            </a>
            <a href="#fitur" className="hover:text-indigo-600">
              Fitur Lengkap
            </a>
            <a href="#alur-kerja" className="hover:text-indigo-600">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Masuk
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Coba Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              All-in-One Career Ecosystem & ATS Tracker
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.15]">
              Kelola Seluruh Perjalanan Karier Anda dalam{' '}
              <span className="text-indigo-600">Satu Ruang Kerja Cerdas</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              <strong>OurKerja</strong> menyatukan <em>Master Career Profile</em>, pembuatan CV ATS multi-versi, pencocokan <em>Job Description</em>, simulasi wawancara STAR, hingga pelacakan progres lamaran dan analitik konversi.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
              >
                Mulai Gratis Sekarang <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
              >
                Jelajahi Mode Pratinjau
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Kontrol Privasi Data AI
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-indigo-600" />
                Format CV Standar ATS
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-indigo-600" />
                Ekspor Laporan PDF & CSV
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pilar Utama OurKerja */}
      <section id="ekosistem" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Tiga Pilar Ekosistem OurKerja
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Dirancang agar setiap tahapan pencarian kerja saling terhubung tanpa pekerjaan berulang.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
                        {pillar.badge}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pillar.desc}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-700">
                    {pillar.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grid Semua Fitur */}
      <section id="fitur" className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Modul Lengkap Siap Pakai
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Seluruh perangkat yang Anda butuhkan dari persiapan berkas hingga negosiasi offering.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {allFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.name}
                  className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5 transition hover:border-indigo-200 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-slate-900">{feat.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alur Kerja Terpadu */}
      <section id="alur-kerja" className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-8">
          <div className="rounded-3xl bg-slate-900 px-6 py-12 text-white sm:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Bot className="h-3.5 w-3.5" /> Alur Kerja Terintegrasi
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Empat Langkah Lebih Terarah Menuju Offering
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: '01',
                  title: 'Isi Master Profile',
                  desc: 'Catat riwayat pengalaman, proyek, dan keahlian utama Anda satu kali.',
                },
                {
                  step: '02',
                  title: 'Sesuaikan CV & JD',
                  desc: 'Tarik data ke CV Builder dan uji kecocokan kata kunci dengan JD Matcher.',
                },
                {
                  step: '03',
                  title: 'Catat & Pantau Jadwal',
                  desc: 'Simpan lamaran di Job Tracker dan pantau jadwal seleksi di Career Calendar.',
                },
                {
                  step: '04',
                  title: 'Latih STAR & Evaluasi',
                  desc: 'Simulasikan wawancara dan evaluasi corong konversi Anda di Funnel Analytics.',
                },
              ].map((s) => (
                <div key={s.step} className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5">
                  <span className="text-xs font-extrabold text-indigo-400">LANGKAH {s.step}</span>
                  <h3 className="mt-1.5 text-base font-bold text-white">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Buat Akun OurKerja Gratis <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            </div>
            <span className="font-bold text-slate-800">OurKerja</span>
            <span>— Ekosistem Karier & Pelacak Lamaran Kerja</span>
          </div>
          <p>© {new Date().getFullYear()} OurKerja. Seluruh hak cipta dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
