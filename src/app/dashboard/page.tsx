"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import AuthModal from '@/components/AuthModal';
import { createClient } from '@/lib/supabase/client';
import { DEMO_APPLICATIONS } from '@/lib/demoData';
import { Application } from '@/types/database';
import { STATUS_CONFIG, STATUS_LIST } from '@/lib/constants';
import {
  Plus,
  Briefcase,
  Clock,
  Award,
  FileCheck2,
  ArrowUpRight,
  CalendarClock,
  Target,
  BarChart3,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const SAMPLE_APPS: Application[] = [
  {
    id: 'demo-1',
    user_id: 'demo',
    cv_id: null,
    company_name: 'PT Pamapersada Nusantara',
    position: 'Scientific Analytic Engineer',
    status: 'psikotes',
    job_portal: 'Website Resmi',
    job_url: null,
    job_description: 'Mengolah data operasional tambang menggunakan Python, SQL, dan machine learning.',
    notes: 'Lolos administrasi! Persiapkan tes numerik & logika.',
    next_schedule: new Date(Date.now() + 2 * 86400000).toISOString(),
    schedule_note: 'Psikotes Online Tahap 1 via Zoom',
    applied_date: new Date().toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  },
];

const STAGE_BAR_COLORS: Record<string, string> = {
  administrasi: 'bg-indigo-600',
  psikotes: 'bg-sky-500',
  tes_teknik: 'bg-amber-500',
  interview_hr: 'bg-violet-600',
  interview_user: 'bg-purple-600',
  offering: 'bg-emerald-500',
  rejected: 'bg-rose-500',
};

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-600',
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-purple-500 to-fuchsia-600',
];

export default function DashboardPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [weeklyTarget, setWeeklyTarget] = useState<number>(5);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [hasMasterProfile, setHasMasterProfile] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: userData } = await supabase.auth.getUser();
      const localMaster = localStorage.getItem('kerjakita_master_profile');

      if (!userData.user) {
        setIsDemoMode(true);
        localStorage.removeItem('kerjakita_demo_apps');
        localStorage.removeItem('kerjakita_master_profile');
        setApplications(DEMO_APPLICATIONS);
        setHasMasterProfile(true);
        setLoading(false);
        return;
      }

      const [appsRes, profileRes, masterRes] = await Promise.all([
        supabase.from('applications').select('*').order('updated_at', { ascending: false }),
        supabase.from('profiles').select('weekly_target').eq('id', userData.user.id).single(),
        supabase.from('career_profiles').select('user_id').eq('user_id', userData.user.id).single(),
      ]);

      if (appsRes.data) setApplications(appsRes.data as Application[]);
      if (profileRes.data?.weekly_target) setWeeklyTarget(profileRes.data.weekly_target);
      setHasMasterProfile(Boolean(masterRes.data || localMaster));
      setLoading(false);
    }
    loadData();
  }, [supabase]);

  const totalApps = applications.length;
  const inProgress = applications.filter((a) =>
    ['psikotes', 'tes_teknik', 'interview_hr', 'interview_user'].includes(a.status)
  ).length;
  const offerings = applications.filter((a) => a.status === 'offering').length;
  const passAdminRate =
    totalApps > 0
      ? Math.round(
          (applications.filter((a) => a.status !== 'administrasi' && a.status !== 'rejected').length /
            totalApps) *
            100
        )
      : 0;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const appsThisWeek = applications.filter(
    (a) => new Date(a.applied_date) >= sevenDaysAgo
  ).length;
  const targetPct = Math.min(100, Math.round((appsThisWeek / Math.max(1, weeklyTarget)) * 100));

  const upcomingSchedules = applications
    .filter((a) => a.next_schedule && new Date(a.next_schedule) >= new Date(Date.now() - 3600000))
    .sort((a, b) => new Date(a.next_schedule!).getTime() - new Date(b.next_schedule!).getTime())
    .slice(0, 4);

  const needsFollowUp = applications
    .filter((a) => {
      if (a.status === 'offering' || a.status === 'rejected') return false;
      const lastUpdate = new Date(a.updated_at || a.applied_date);
      return lastUpdate < sevenDaysAgo;
    })
    .slice(0, 3);

  return (
    <AppShell>
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} initialMode="login" />
      {isDemoMode && (
        <div className="mb-5 flex flex-col justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 sm:flex-row sm:items-center">
          <span>
            <strong>Mode Pratinjau (Belum Login):</strong> Data disimpan sementara di browser. Masuk agar tersimpan permanen di cloud.
          </span>
          <button type="button" onClick={() => setAuthModalOpen(true)} className="shrink-0 font-bold underline">
            Login / Daftar Sekarang →
          </button>
        </div>
      )}

      {!loading && !hasMasterProfile && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-4 shadow-2xs sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Lengkapi Master Career Profile Anda
              </p>
              <p className="text-xs text-slate-600">
                Isi data pengalaman & keahlian satu kali untuk membuat berbagai versi CV ATS secara instan.
              </p>
            </div>
          </div>
          <Link
            href="/career-profile"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700"
          >
            Isi Master Profile →
          </Link>
        </div>
      )}

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Ringkasan Karir
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Pantau target mingguan, jadwal tes, dan tindak lanjut lamaranmu dalam satu workspace.
          </p>
        </div>
        <Link
          href="/tracker?new=1"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-indigo-200 transition hover:from-indigo-700 hover:to-violet-700"
        >
          <Plus className="h-4 w-4" />
          Catat Lamaran Baru
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-indigo-600">{totalApps}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xs font-extrabold text-slate-800">Total Lamaran</p>
          <p className="text-[11px] text-slate-400">Semua posisi tercatat</p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-amber-600">{inProgress}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xs font-extrabold text-slate-800">Tahap Tes / Interview</p>
          <p className="text-[11px] text-slate-400">Seleksi aktif berjalan</p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-violet-600">{passAdminRate}%</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xs font-extrabold text-slate-800">Lolos Administrasi</p>
          <p className="text-[11px] text-slate-400">Rasio lolos CV screening</p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-emerald-600">{offerings}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xs font-extrabold text-slate-800">Offering Diterima</p>
          <p className="text-[11px] text-slate-400">Penawaran kerja masuk</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">Target Lamaran Mingguan</h2>
                  <p className="text-[11px] text-slate-500">Momentum 7 hari terakhir</p>
                </div>
              </div>
              <Link href="/profile" className="text-[11px] font-bold text-indigo-600 hover:underline">
                Ubah Target
              </Link>
            </div>

            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-xl font-black text-slate-900">
                {appsThisWeek}{' '}
                <span className="text-xs font-semibold text-slate-500">/ {weeklyTarget} lamaran</span>
              </span>
              <span className="text-xs font-extrabold text-indigo-600">{targetPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: `${targetPct}%` }}
              />
            </div>
            <div className="mt-3.5 flex items-center gap-4 text-[11px] font-semibold text-slate-600">
              <span className="flex items-center gap-1">
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${hasMasterProfile ? 'text-emerald-500' : 'text-slate-300'}`}
                />
                Master Profile
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${totalApps > 0 ? 'text-emerald-500' : 'text-slate-300'}`}
                />
                Lamaran Aktif
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <CalendarClock className="h-4 w-4 text-amber-500" />
                Jadwal Tes & Interview Terdekat
              </h2>
              <Link href="/calendar" className="text-[11px] font-bold text-indigo-600 hover:underline">
                Buka Kalender
              </Link>
            </div>

            {upcomingSchedules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                <p className="text-xs text-slate-500">
                  Belum ada jadwal tes/interview mendatang. Tambahkan tanggal jadwal pada kartu lamaran di <strong>Tracker</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingSchedules.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{item.company_name}</p>
                      <p className="text-[11px] text-slate-600">{item.position}</p>
                      {item.schedule_note && (
                        <p className="mt-1 text-[11px] font-semibold text-amber-800">{item.schedule_note}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-xl border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-amber-700">
                      {new Date(item.next_schedule!).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {needsFollowUp.length > 0 && (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <AlertCircle className="h-4 w-4 text-rose-500" />
                  Perlu Follow-Up (&gt;7 Hari)
                </h2>
                <Link href="/cover-letter" className="text-[11px] font-bold text-indigo-600 hover:underline">
                  Buat Email
                </Link>
              </div>
              <div className="space-y-2">
                {needsFollowUp.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{item.company_name}</p>
                      <p className="text-[11px] text-slate-500">{item.position}</p>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {STATUS_CONFIG[item.status]?.label || item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <BarChart3 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">Distribusi Tahapan Rekrutmen</h2>
                  <p className="text-[11px] text-slate-400">Sebaran status lamaran saat ini</p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {totalApps} total lamaran
              </span>
            </div>

            <div className="space-y-4">
              {STATUS_LIST.map((st) => {
                const count = applications.filter((a) => a.status === st.value).length;
                const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
                const barColor = STAGE_BAR_COLORS[st.value] || 'bg-indigo-600';

                return (
                  <div key={st.value}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-bold text-slate-700">{st.label}</span>
                      <span className="font-semibold text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Aktivitas Lamaran Terbaru</h2>
            <p className="text-[11px] text-slate-400">Pembaruan status terakhir dari Job Tracker</p>
          </div>
          <Link
            href="/tracker"
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100"
          >
            Lihat Semua <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Memuat data lamaran...</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-bold text-slate-800">Belum ada lamaran yang dicatat</p>
            <p className="mb-4 mt-1 text-xs text-slate-500">
              Mulai catat lamaran pertamamu agar mudah dipantau progresnya.
            </p>
            <Link
              href="/tracker?new=1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Tambah Lamaran
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 5).map((app, idx) => {
              const badge = STATUS_CONFIG[app.status];
              const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
              const initials = app.company_name.slice(0, 2).toUpperCase();
              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${grad} text-xs font-black text-white shadow-2xs`}
                    >
                      {initials}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{app.position}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {app.company_name} • Dilamar {app.applied_date}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3 py-1 text-xs font-bold sm:self-center ${badge.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`} />
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
