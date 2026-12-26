'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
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

export default function DashboardPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [weeklyTarget, setWeeklyTarget] = useState<number>(5);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setIsDemoMode(true);
        const local = localStorage.getItem('kerjakita_demo_apps');
        setApplications(local ? JSON.parse(local) : SAMPLE_APPS);
        setLoading(false);
        return;
      }

      const [appsRes, profileRes] = await Promise.all([
        supabase.from('applications').select('*').order('updated_at', { ascending: false }),
        supabase.from('profiles').select('weekly_target').eq('id', userData.user.id).single(),
      ]);

      if (appsRes.data) setApplications(appsRes.data as Application[]);
      if (profileRes.data?.weekly_target) setWeeklyTarget(profileRes.data.weekly_target);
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

  // Hitung lamaran 7 hari terakhir untuk Target Mingguan
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const appsThisWeek = applications.filter(
    (a) => new Date(a.applied_date) >= sevenDaysAgo
  ).length;
  const targetPct = Math.min(100, Math.round((appsThisWeek / Math.max(1, weeklyTarget)) * 100));

  // Jadwal Tes / Interview Terdekat
  const upcomingSchedules = applications
    .filter((a) => a.next_schedule && new Date(a.next_schedule) >= new Date(Date.now() - 3600000))
    .sort((a, b) => new Date(a.next_schedule!).getTime() - new Date(b.next_schedule!).getTime())
    .slice(0, 4);

  return (
    <AppShell>
      {isDemoMode && (
        <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-800">
          <span>
            <strong>Mode Pratinjau (Belum Login):</strong> Data disimpan sementara di browser. Masuk agar tersimpan permanen di cloud.
          </span>
          <Link href="/login" className="font-bold underline shrink-0">
            Login / Daftar Sekarang →
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Ringkasan Karir</h1>
          <p className="text-sm text-slate-500">Pantau target mingguan, jadwal tes, dan statistik lamaranmu.</p>
        </div>
        <Link
          href="/tracker?new=1"
          className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Catat Lamaran Baru
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Lamaran</span>
            <Briefcase className="w-4 h-4 text-brand-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{totalApps}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Tahap Tes / Interview</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{inProgress}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Lolos Administrasi</span>
            <FileCheck2 className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{passAdminRate}%</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Offering Diterima</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{offerings}</p>
        </div>
      </div>

      {/* Middle Row: Target Mingguan + Jadwal Terdekat & Funnel Tahapan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Kolom Kiri: Target Mingguan & Jadwal Terdekat */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weekly Target Widget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Target Lamaran Mingguan</h2>
                  <p className="text-[11px] text-slate-500">7 hari terakhir</p>
                </div>
              </div>
              <Link href="/profile" className="text-[11px] font-semibold text-brand-600 hover:underline">
                Ubah Target
              </Link>
            </div>

            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-xl font-extrabold text-slate-900">
                {appsThisWeek} <span className="text-xs font-normal text-slate-500">/ {weeklyTarget} lamaran</span>
              </span>
              <span className="text-xs font-bold text-brand-600">{targetPct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-600 rounded-full transition-all duration-500"
                style={{ width: `${targetPct}%` }}
              />
            </div>
          </div>

          {/* Upcoming Schedules Widget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-500" />
                Jadwal Tes & Interview Terdekat
              </h2>
              <Link href="/tracker" className="text-[11px] font-semibold text-brand-600 hover:underline">
                Atur Jadwal
              </Link>
            </div>

            {upcomingSchedules.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  Belum ada jadwal tes/interview mendatang. Tambahkan tanggal jadwal pada kartu lamaran di <strong>Tracker</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingSchedules.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.company_name}</p>
                      <p className="text-[11px] text-slate-600">{item.position}</p>
                      {item.schedule_note && (
                        <p className="text-[11px] font-medium text-amber-800 mt-1">{item.schedule_note}</p>
                      )}
                    </div>
                    <span className="text-[11px] font-bold bg-white px-2.5 py-1 rounded-lg border border-amber-200 text-amber-700 shrink-0">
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
        </div>

        {/* Kolom Kanan: Distribusi Tahapan / Funnel Lamaran */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-brand-600" />
                <h2 className="text-sm font-bold text-slate-900">Distribusi Tahapan Rekrutmen</h2>
              </div>
              <span className="text-xs text-slate-400">{totalApps} total lamaran</span>
            </div>

            <div className="space-y-3.5">
              {STATUS_LIST.map((st) => {
                const count = applications.filter((a) => a.status === st.value).length;
                const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
                return (
                  <div key={st.value}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700">{st.label}</span>
                      <span className="text-slate-500 font-medium">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${st.barClass}`}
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

      {/* Recent Applications */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-base">Aktivitas Lamaran Terbaru</h2>
          <Link
            href="/tracker"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Memuat data lamaran...</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center">
            <img src="/assets/empty-state.svg" alt="Kosong" className="h-32 mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-800">Belum ada lamaran yang dicatat</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Mulai catat lamaran pertamamu agar mudah dipantau progresnya.
            </p>
            <Link
              href="/tracker?new=1"
              className="inline-flex items-center gap-1.5 bg-brand-600 text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              <Plus className="w-4 h-4" /> Tambah Lamaran
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 5).map((app) => {
              const badge = STATUS_CONFIG[app.status];
              return (
                <div
                  key={app.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{app.position}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {app.company_name} • Dilamar {app.applied_date}
                    </p>
                  </div>
                  <span
                    className={`self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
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
