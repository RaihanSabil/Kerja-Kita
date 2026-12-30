"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Briefcase,
  CalendarDays,
  BarChart3,
  FileText,
  CheckSquare,
  UserCheck,
  MailPlus,
  FileSearch,
  Mic,
  Bot,
  Settings,
  LogOut,
  Compass,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  Lock,
  ArrowLeft,
  LogIn,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import AuthModal from '@/components/AuthModal';

const DEMO_RESTRICTED_PATHS = new Set([
  '/ats-checker',
  '/cover-letter',
  '/jd-matcher',
  '/interview-simulator',
  '/assistant',
]);

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const logged = Boolean(data.user);
      setIsLoggedIn(logged);
      if (!logged) {
        // Bersihkan sisa cache data pribadi lama di localStorage saat mode demo
        localStorage.removeItem('kerjakita_master_profile');
        localStorage.removeItem('kerjakita_cv_versions');
        localStorage.removeItem('ourkerja_active_cv');
        localStorage.removeItem('kerjakita_saved_cvs');
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setIsLoggedIn(Boolean(session?.user));
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const isDemoMode = isLoggedIn === false;

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    localStorage.removeItem('kerjakita_master_profile');
    localStorage.removeItem('kerjakita_cv_versions');
    localStorage.removeItem('ourkerja_active_cv');
    localStorage.removeItem('kerjakita_saved_cvs');
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
        { name: 'Job Tracker', href: '/tracker', icon: Briefcase },
        { name: 'Career Calendar', href: '/calendar', icon: CalendarDays },
        { name: 'Funnel Analytics', href: '/analytics', icon: BarChart3 },
      ],
    },
    {
      label: 'Career Studio',
      items: [
        { name: 'Master Profile', href: '/career-profile', icon: UserCheck },
        { name: 'CV Builder', href: '/cv-builder', icon: FileText },
        { name: 'Cek ATS', href: '/ats-checker', icon: CheckSquare },
        { name: 'Cover Letter & Email', href: '/cover-letter', icon: MailPlus },
      ],
    },
    {
      label: 'AI Career Tools',
      items: [
        { name: 'JD Matcher', href: '/jd-matcher', icon: FileSearch },
        { name: 'Interview Simulator', href: '/interview-simulator', icon: Mic },
        { name: 'Career Assistant', href: '/assistant', icon: Bot },
      ],
    },
    {
      label: 'Akun',
      items: [
        { name: 'Profil & Target', href: '/profile', icon: Settings },
      ],
    },
  ];

  const isCurrentPageRestricted = isDemoMode && DEMO_RESTRICTED_PATHS.has(pathname || '');

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between overflow-y-auto px-3.5 py-5">
      <div>
        {/* Klik Logo -> Kembali ke Landing Page jika Demo Mode, atau Dashboard jika Login */}
        <Link
          href={isDemoMode ? '/' : '/dashboard'}
          onClick={() => setMobileOpen(false)}
          title={isDemoMode ? 'Kembali ke Halaman Utama (Landing Page)' : 'Ke Dashboard'}
          className="group mb-4 flex items-center justify-between rounded-2xl px-2 py-1.5 transition hover:bg-slate-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-200">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900">
                Our<span className="text-indigo-600">Kerja</span>
              </span>
              <span className="block -mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {isDemoMode ? 'Demo Preview' : 'Career OS Workspace'}
              </span>
            </div>
          </div>
          {isDemoMode && (
            <span className="rounded-lg bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600">
              Beranda
            </span>
          )}
        </Link>

        {isDemoMode && (
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="mb-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Landing Page
          </Link>
        )}

        <div className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1 px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <nav className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  const locked = isDemoMode && DEMO_RESTRICTED_PATHS.has(item.href);

                  if (locked) {
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          openAuth('login');
                        }}
                        title="Fitur khusus member login — Klik untuk masuk/daftar"
                        className="group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-400 opacity-65 transition hover:bg-slate-100/70 hover:opacity-90"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span>{item.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-500">
                          <Lock className="h-2.5 w-2.5" /> Login
                        </span>
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${
                        active
                          ? 'bg-indigo-50/95 font-extrabold text-indigo-700 ring-1 ring-indigo-500/15 shadow-2xs'
                          : 'font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                            active
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'bg-slate-100/80 text-slate-500 group-hover:bg-white group-hover:text-indigo-600'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        {item.name}
                      </span>
                      {active && <ChevronRight className="h-3.5 w-3.5 text-indigo-500" />}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-3.5">
        {isDemoMode ? (
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>Buka Semua Fitur AI</span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
              Daftar gratis untuk menyimpan profil asli, ekspor CV PDF, Cek ATS & AI Interview.
            </p>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAuth('register');
              }}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login / Daftar Gratis
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/80 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-indigo-900">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>AI Career Copilot</span>
              </div>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
                Latih interview STAR & susun cover letter berbasis profil aslimu.
              </p>
              <Link
                href="/interview-simulator"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex w-full items-center justify-center rounded-xl bg-indigo-600 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
              >
                Mulai Simulasi AI
              </Link>
            </div>

            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar Akun
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] text-slate-900 print:block print:bg-white">
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-white lg:block print:hidden">
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md lg:hidden print:hidden">
        <Link href={isDemoMode ? '/' : '/dashboard'} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-base font-black text-slate-900">
            Our<span className="text-indigo-600">Kerja</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {isDemoMode && (
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
            >
              <ArrowLeft className="h-3 w-3" /> Beranda
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-68 max-w-xs bg-white shadow-xl">
            <SidebarContent />
          </div>
        </div>
      )}

      <main className="flex-1 pt-14 lg:pl-64 lg:pt-0 print:pl-0 print:pt-0">
        {/* Global Demo Mode Top Bar */}
        {isDemoMode && (
          <div className="sticky top-14 z-20 border-b border-amber-200/90 bg-amber-50/95 px-4 py-2.5 backdrop-blur-md sm:px-7 lg:top-0 print:hidden">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900">
                <span className="rounded-md bg-amber-200/90 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                  Demo Mode
                </span>
                <span>
                  Anda sedang mencoba pratinjau dengan <strong>data contoh</strong>. Fitur penyimpanan cloud, ekspor PDF & AI Tools dikunci.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-bold text-amber-900 transition hover:bg-amber-100"
                >
                  <ArrowLeft className="h-3 w-3" /> Kembali ke Landing Page
                </Link>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                >
                  Login / Daftar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-7 print:max-w-none print:p-0">
          {isCurrentPageRestricted ? (
            <div className="mx-auto my-10 max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-black text-slate-900">
                Fitur Khusus Pengguna Terdaftar
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Fitur <strong>AI Career Tools, Cek ATS, dan Cover Letter Generator</strong> tidak tersedia di Demo Mode. Silakan masuk atau daftar akun gratis untuk menggunakannya.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Kembali ke Landing Page
                </Link>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                >
                  Login / Daftar Gratis
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}
