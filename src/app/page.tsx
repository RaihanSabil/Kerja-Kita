"use client";

import { useState } from 'react';
import Link from 'next/link';
import AuthModal from '@/components/AuthModal';
import BrandLogo from '@/components/BrandLogo';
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
  TrendingUp,
  CheckCircle2,
  Clock,
  Award,
  LayoutGrid,
  Compass,
} from 'lucide-react';

export default function LandingPage() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [activePreviewTab, setActivePreviewTab] = useState<'dashboard' | 'cv' | 'tracker'>('dashboard');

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
      gradient: 'from-indigo-500 to-blue-600',
      highlights: ['Single Source of Truth', 'Ekspor PDF Siap Cetak', 'Cover Letter & Email Generator'],
    },
    {
      badge: 'AI Career Tools',
      title: 'JD Matcher & Interview Simulator STAR',
      desc: 'Ukur kecocokan CV dengan deskripsi lowongan, temukan kata kunci yang kurang, dan latih jawaban wawancara HR/User dengan evaluasi metode STAR.',
      icon: Sparkles,
      gradient: 'from-violet-500 to-purple-600',
      highlights: ['Skor Kecocokan JD', 'Evaluasi S-T-A-R Otomatis', 'AI Career Assistant Kontekstual'],
    },
    {
      badge: 'Workspace & Analytics',
      title: 'Job Tracker, Kalender & Funnel Analytics',
      desc: 'Pantau seluruh tahapan seleksi dalam papan Kanban, kelola jadwal psikotes/interview di kalender, dan evaluasi rasio konversi lamaran Anda.',
      icon: BarChart3,
      gradient: 'from-fuchsia-500 to-pink-600',
      highlights: ['Kanban & Reminder Follow-Up', 'Kalender Jadwal Seleksi', 'Laporan Progres CSV & PDF'],
    },
  ];

  const allFeatures = [
    {
      name: 'Master Career Profile',
      desc: 'Bank data pengalaman, proyek, pendidikan, dan keahlian terpusat.',
      icon: UserCheck,
      accent: 'from-indigo-500 to-violet-500',
    },
    {
      name: 'CV Builder Multi-Versi',
      desc: 'Simpan variasi CV berbeda untuk tiap target peran tanpa mengetik ulang.',
      icon: Layers,
      accent: 'from-blue-500 to-cyan-500',
    },
    {
      name: 'Job Description Matcher',
      desc: 'Deteksi kata kunci lowongan yang sudah masuk maupun belum ada di CV.',
      icon: FileSearch,
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      name: 'AI Interview Simulator',
      desc: 'Simulasi pertanyaan HR & User lengkap dengan skor dan saran perbaikan STAR.',
      icon: Mic,
      accent: 'from-amber-500 to-orange-500',
    },
    {
      name: 'Job Application Tracker',
      desc: 'Lacak status lamaran dari Administrasi, Psikotes, Interview hingga Offering.',
      icon: Briefcase,
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      name: 'Career Calendar & Reminder',
      desc: 'Kalender jadwal tes dan pengingat otomatis untuk follow-up recruiter (>7 hari).',
      icon: CalendarDays,
      accent: 'from-sky-500 to-indigo-500',
    },
    {
      name: 'Cover Letter & Email',
      desc: 'Susun surat lamaran, email follow-up, dan thank you note dalam hitungan detik.',
      icon: MailPlus,
      accent: 'from-purple-500 to-pink-500',
    },
    {
      name: 'Funnel Conversion Analytics',
      desc: 'Ukur tingkat kelolosan tiap tahap dan efektivitas portal lowongan.',
      icon: BarChart3,
      accent: 'from-rose-500 to-orange-500',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F8FAFC] text-slate-900">
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Ambient Background Mesh Gradients */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-indigo-400/20 via-violet-400/15 to-transparent blur-3xl" />
        <div className="absolute right-[-120px] top-[180px] h-[480px] w-[480px] rounded-full bg-gradient-to-bl from-fuchsia-400/15 via-sky-400/15 to-transparent blur-3xl" />
        <div className="absolute bottom-[-150px] left-1/3 h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-emerald-300/15 via-indigo-300/15 to-transparent blur-3xl" />
      </div>

      {/* Navbar Glassmorphism */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="transition hover:opacity-90">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#pratinjau-workspace" className="transition hover:text-indigo-600">
              Pratinjau Aplikasi
            </a>
            <a href="#ekosistem" className="transition hover:text-indigo-600">
              Ekosistem
            </a>
            <a href="#fitur" className="transition hover:text-indigo-600">
              Fitur Lengkap
            </a>
            <a href="#alur-kerja" className="transition hover:text-indigo-600">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="rounded-xl border border-slate-200/80 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 backdrop-blur transition hover:border-indigo-200 hover:bg-white hover:text-indigo-600"
            >
              Masuk
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
            >
              Coba Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section: Asymmetric Split dengan Ilustrasi & Floating Glass Cards */}
      <section className="relative overflow-hidden border-b border-slate-200/60 bg-gradient-to-b from-white/70 via-indigo-50/30 to-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                All-in-One Career Ecosystem & ATS Tracker
              </span>

              <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.13]">
                Kelola Seluruh Perjalanan Karier Anda dalam{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                  Satu Ruang Kerja Cerdas
                </span>
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                <strong>OurKerja</strong> menyatukan <em>Master Career Profile</em>, pembuatan CV ATS multi-versi, pencocokan <em>Job Description</em>, simulasi wawancara STAR, hingga pelacakan progres lamaran dan analitik konversi.
              </p>

              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:translate-y-[-1px] hover:opacity-95 sm:w-auto"
                >
                  Mulai Gratis Sekarang <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white/80 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-2xs backdrop-blur transition hover:border-indigo-200 hover:bg-white sm:w-auto"
                >
                  Jelajahi Mode Pratinjau
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Kontrol Privasi Data AI
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-indigo-600" />
                  Format CV Standar ATS
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-violet-600" />
                  Ekspor Laporan PDF & CSV
                </span>
              </div>
            </div>

            {/* Right Visual: Ilustrasi Profesional Bekerja + Floating Glassmorphism UI Cards */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-indigo-500/25 via-violet-500/20 to-fuchsia-500/25 blur-2xl" />

                <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 p-5 shadow-2xl shadow-indigo-950/10 backdrop-blur-xl sm:p-6">
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-5 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      </div>
                      <span className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold backdrop-blur">
                        Career OS v6 • AI Ready
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-12 items-center gap-3">
                      <div className="col-span-7">
                        <svg
                          viewBox="0 0 320 220"
                          className="h-auto w-full drop-shadow-md"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <rect x="14" y="18" width="118" height="62" rx="12" fill="white" fillOpacity="0.14" />
                          <rect x="26" y="30" width="54" height="8" rx="4" fill="#A5B4FC" />
                          <rect x="26" y="45" width="90" height="6" rx="3" fill="white" fillOpacity="0.65" />
                          <rect x="26" y="57" width="70" height="6" rx="3" fill="#34D399" />

                          <rect x="184" y="12" width="122" height="68" rx="12" fill="white" fillOpacity="0.14" />
                          <circle cx="206" cy="36" r="12" fill="#34D399" fillOpacity="0.85" />
                          <path d="M201 36L205 40L212 32" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          <rect x="226" y="28" width="66" height="8" rx="4" fill="white" />
                          <rect x="226" y="42" width="48" height="6" rx="3" fill="#C4B5FD" />
                          <rect x="196" y="58" width="96" height="8" rx="4" fill="#FBBF24" fillOpacity="0.9" />

                          <rect x="24" y="186" width="272" height="12" rx="6" fill="#1E1B4B" fillOpacity="0.6" />

                          <path
                            d="M104 186C104 146 128 124 160 124C192 124 216 146 216 186H104Z"
                            fill="#F8FAFC"
                          />
                          <path
                            d="M138 126L160 148L182 126"
                            stroke="#6366F1"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          <circle cx="160" cy="92" r="24" fill="#FDBA74" />
                          <path
                            d="M136 89C136 72 148 62 162 62C177 62 186 73 185 88C180 80 171 77 160 77C149 77 141 81 136 89Z"
                            fill="#1E1B4B"
                          />
                          <circle cx="152" cy="93" r="5" stroke="#1E1B4B" strokeWidth="2" />
                          <circle cx="168" cy="93" r="5" stroke="#1E1B4B" strokeWidth="2" />
                          <line x1="157" y1="93" x2="163" y2="93" stroke="#1E1B4B" strokeWidth="2" />
                          <path d="M155 103C158 106 162 106 165 103" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />

                          <path d="M112 142H208L216 186H104L112 142Z" fill="#312E81" stroke="#A5B4FC" strokeWidth="2" />
                          <circle cx="160" cy="164" r="8" fill="#818CF8" />
                        </svg>
                      </div>

                      <div className="col-span-5 space-y-2.5">
                        <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-md">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200">
                            Skor Kecocokan ATS
                          </p>
                          <div className="mt-1 flex items-baseline justify-between">
                            <span className="text-2xl font-black text-emerald-300">94%</span>
                            <span className="text-[10px] font-bold text-emerald-200">+18% AI Boost</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/20">
                            <div className="h-full w-[94%] rounded-full bg-emerald-400" />
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-md">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200">
                            Status Lamaran
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-white">
                            3 Interview Aktif
                          </p>
                          <p className="text-[10px] text-indigo-100">
                            1 Offering sedang ditinjau
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-2.5">
                      <p className="text-base font-black text-indigo-600">Multi-CV</p>
                      <p className="text-[10px] font-semibold text-slate-500">1 Klik Tarik Data</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-2.5">
                      <p className="text-base font-black text-violet-600">STAR AI</p>
                      <p className="text-[10px] font-semibold text-slate-500">Simulasi Wawancara</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-2.5">
                      <p className="text-base font-black text-emerald-600">Kanban</p>
                      <p className="text-[10px] font-semibold text-slate-500">Tracker & Reminder</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur-xl sm:flex">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Lolos Screening HR!</p>
                    <p className="text-[11px] text-slate-500">Jadwal Interview User • Besok 10:00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Baru: Pratinjau Interaktif Halaman Setelah Login */}
      <section id="pratinjau-workspace" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
              <LayoutGrid className="h-3.5 w-3.5" /> Intip Tampilan Setelah Login
            </span>
            <h2 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              Workspace Modern yang Rapi & Siap Pakai
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Lihat bagaimana Dashboard Ringkasan Karir, CV Builder ATS, dan Kanban Job Tracker bekerja saat Anda masuk.
            </p>

            <div className="mt-6 inline-flex rounded-2xl border border-slate-200/80 bg-white/80 p-1.5 shadow-2xs backdrop-blur">
              {[
                { id: 'dashboard', label: 'Dashboard Karir' },
                { id: 'cv', label: 'CV Builder ATS' },
                { id: 'tracker', label: 'Job Tracker Kanban' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePreviewTab(tab.id as 'dashboard' | 'cv' | 'tracker')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activePreviewTab === tab.id
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-2xl shadow-indigo-950/10 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white px-4 py-1 text-[11px] font-medium text-slate-500">
                app.ourkerja.id/{activePreviewTab === 'dashboard' ? 'dashboard' : activePreviewTab === 'cv' ? 'cv-builder' : 'tracker'}
              </div>
              <Link
                href="/dashboard"
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Buka Live →
              </Link>
            </div>

            <div className="grid grid-cols-12 bg-[#F8FAFC]">
              <div className="hidden border-r border-slate-200/80 bg-white p-4 md:col-span-3 md:block">
                <div className="mb-5 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                    <Compass className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-black text-slate-900">
                    Our<span className="text-indigo-600">Kerja</span>
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[
                    { name: 'Dashboard', key: 'dashboard' },
                    { name: 'Job Tracker', key: 'tracker' },
                    { name: 'CV Builder ATS', key: 'cv' },
                    { name: 'JD Matcher AI', key: 'other1' },
                    { name: 'Interview STAR', key: 'other2' },
                  ].map((nav) => (
                    <div
                      key={nav.name}
                      className={`rounded-xl px-3 py-2 font-bold ${
                        activePreviewTab === nav.key
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {nav.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-12 p-6 md:col-span-9">
                {activePreviewTab === 'dashboard' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-black text-slate-900">Ringkasan Karir</h3>
                        <p className="text-xs text-slate-500">
                          Pantau target mingguan dan jadwal interview dalam satu tampilan.
                        </p>
                      </div>
                      <span className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">
                        + Catat Lamaran
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { label: 'Total Lamaran', val: '24', color: 'text-indigo-600', icon: Briefcase },
                        { label: 'Tahap Interview', val: '6', color: 'text-amber-600', icon: Clock },
                        { label: 'Lolos Admin', val: '78%', color: 'text-violet-600', icon: TrendingUp },
                        { label: 'Offering', val: '2', color: 'text-emerald-600', icon: Award },
                      ].map((stat) => {
                        const Icon = stat.icon;
                        return (
                          <div key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-4">
                            <div className="flex items-center justify-between">
                              <span className={`text-xl font-black ${stat.color}`}>{stat.val}</span>
                              <Icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                            <p className="mt-1.5 text-xs font-bold text-slate-700">{stat.label}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                      <p className="mb-3 text-xs font-extrabold text-slate-800">
                        Distribusi Tahapan Seleksi Aktif
                      </p>
                      <div className="space-y-2.5 text-xs">
                        <div>
                          <div className="mb-1 flex justify-between font-semibold">
                            <span>Administrasi & Screening</span>
                            <span>45%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100">
                            <div className="h-full w-[45%] rounded-full bg-indigo-600" />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between font-semibold">
                            <span>Interview HR & User</span>
                            <span>35%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100">
                            <div className="h-full w-[35%] rounded-full bg-violet-600" />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between font-semibold">
                            <span>Offering Diterima</span>
                            <span>20%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100">
                            <div className="h-full w-[20%] rounded-full bg-emerald-500" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'cv' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:col-span-5">
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                        Editor Multi-Versi
                      </span>
                      <div className="space-y-2 text-xs">
                        <div className="rounded-xl border border-slate-200 p-2.5">
                          <p className="font-bold text-slate-800">Versi CV: Product Data Analyst</p>
                          <p className="text-[11px] text-slate-500">Bahasa: Indonesia & English</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-2.5">
                          <p className="font-bold text-slate-800">Template: Classic ATS Single-Column</p>
                          <p className="text-[11px] text-emerald-600">✓ Lolos Parsing ATS 100%</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:col-span-7">
                      <div className="border-b border-slate-200 pb-3">
                        <p className="text-base font-black text-slate-900">Budi Santoso</p>
                        <p className="text-xs font-semibold text-indigo-600">
                          Product & Data Analyst • Jakarta
                        </p>
                      </div>
                      <div className="mt-3 space-y-2 text-[11px] text-slate-600">
                        <p className="font-extrabold uppercase tracking-wider text-slate-800">
                          Pengalaman Kerja
                        </p>
                        <p className="font-bold text-slate-900">
                          Junior Data Analyst — PT Digital Nusantara
                        </p>
                        <p>• Membangun dashboard retensi pengguna yang mempercepat evaluasi tim hingga 35%.</p>
                        <p>• Analisis cohort & funnel untuk 150.000+ pengguna aktif bulanan.</p>
                      </div>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'tracker' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        col: 'Administrasi',
                        badge: 'bg-indigo-100 text-indigo-700',
                        items: [
                          { role: 'Data Analyst', co: 'PT Fintech Asia' },
                          { role: 'Product Ops', co: 'PT Retail Nusantara' },
                        ],
                      },
                      {
                        col: 'Interview HR / User',
                        badge: 'bg-violet-100 text-violet-700',
                        items: [{ role: 'BI Specialist', co: 'PT Logistik Pintar' }],
                      },
                      {
                        col: 'Offering',
                        badge: 'bg-emerald-100 text-emerald-700',
                        items: [{ role: 'Product Analyst', co: 'PT Teknologi Cerdas' }],
                      },
                    ].map((lane) => (
                      <div key={lane.col} className="rounded-2xl border border-slate-200/80 bg-white p-3.5">
                        <div className="mb-3 flex items-center justify-between">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${lane.badge}`}>
                            {lane.col}
                          </span>
                          <span className="text-xs font-bold text-slate-400">{lane.items.length}</span>
                        </div>
                        <div className="space-y-2">
                          {lane.items.map((card) => (
                            <div
                              key={card.role}
                              className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs"
                            >
                              <p className="font-bold text-slate-900">{card.role}</p>
                              <p className="text-[11px] text-slate-500">{card.co}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pilar Utama OurKerja */}
      <section id="ekosistem" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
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
                  className="group relative flex flex-col justify-between rounded-3xl border border-white/80 bg-white/75 p-7 shadow-lg shadow-slate-200/50 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
                        {pillar.badge}
                      </span>
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${pillar.gradient} text-white shadow-md`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">{pillar.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {pillar.desc}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-700">
                    {pillar.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-600" />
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
      <section id="fitur" className="border-y border-slate-200/70 bg-white/70 py-16 backdrop-blur-md sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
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
                  className="group rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${feat.accent} text-white shadow-sm`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-sm font-extrabold text-slate-900">{feat.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alur Kerja Terpadu */}
      <section id="alur-kerja" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 px-6 py-12 text-white shadow-2xl sm:px-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

            <div className="relative mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1 text-xs font-bold text-indigo-200 backdrop-blur">
                <Bot className="h-3.5 w-3.5" /> Alur Kerja Terintegrasi
              </span>
              <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                Empat Langkah Lebih Terarah Menuju Offering
              </h2>
            </div>

            <div className="relative mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                <div
                  key={s.step}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition hover:bg-white/10"
                >
                  <span className="text-xs font-black text-indigo-300">LANGKAH {s.step}</span>
                  <h3 className="mt-1.5 text-base font-bold text-white">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-10 text-center">
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-950/50 transition hover:opacity-95"
              >
                Buat Akun OurKerja Gratis <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/80 py-8 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span>— Ekosistem Karier & Pelacak Lamaran Kerja</span>
          </div>
          <p>© {new Date().getFullYear()} OurKerja. Seluruh hak cipta dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
