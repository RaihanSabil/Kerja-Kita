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
  AlertCircle,
  Sparkles,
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

export default function DashboardPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [weeklyTarget, setWeeklyTarget] = useState<number>(5);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [hasMasterProfile, setHasMasterProfile] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: userData } = await supabase.auth.getUser();
      const localMaster = localStorage.getItem('kerjakita_master_profile');

      if (!userData.user) {
        setIsDemoMode(true);
        const local = localStorage.getItem('kerjakita_demo_apps');
        setApplications(local ? JSON.parse(local) : SAMPLE_APPS);
        setHasMasterProfile(Boolean(localMaster));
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

  // Lamaran aktif yang belum diperbarui > 7 hari (rekomendasi follow-up)
  const needsFollowUp = applications
    .filter((a) => {
      if (a.status === 'offering' || a.status === 'rejected') return false;
      const lastUpdate = new Date(a.updated_at || a.applied_date);
      return lastUpdate < sevenDaysAgo;
    })
    .slice(0, 3);

  return (
    <AppShell>
      {isDemoMode && (
        <div className="mb-6 flex flex-col justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 sm:flex-row sm:items-center">
          <span>
            <strong>Mode Pratinjau (Belum Login):</strong> Data disimpan sementara di browser. Masuk agar tersimpan permanen di cloud.
          </span>
          <Link href="/login" className="shrink-0 font-bold underline">
            Login / Daftar Sekarang →
          </Link>
        </div>
      )}

      {/* Banner Aksi Cepat: Lengkapi Master Career Profile */}
      {!loading && !hasMasterProfile && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Lengkapi Master Career Profile Anda
              </p>
              <p className="text-xs text-slate-600">
                Isi data pengalaman & keahlian satu kali untuk membuat berbagai versi CV ATS secara instan.
              </p>
            </div>
          </div>
          <Link
            href="/career-profile"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Isi Master Profile →
          </Link>
        </div>
      )}

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Ringkasan Karir</h1>
          <p className="text-sm text-slate-500">
            Pantau target mingguan, jadwal tes, dan tindak lanjut lamaranmu.
          </p>
        </div>
        <Link
          href="/tracker?new=1"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Catat Lamaran Baru
        </Link>
      </div>

      {/* Kartu Metrik Utama */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Lamaran</span>
            <Briefcase className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{totalApps}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Tahap Tes / Interview</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{inProgress}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Lolos Administrasi</span>
            <FileCheck2 className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{passAdminRate}%</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Offering Diterima</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{offerings}</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Target Mingguan */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Target Lamaran Mingguan</h2>
                  <p className="text-[11px] text-slate-500">7 hari terakhir</p>
                </div>
              </div>
              <Link href="/profile" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                Ubah Target
              </Link>
            </div>

            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-xl font-extrabold text-slate-900">
                {appsThisWeek} <span className="text-xs font-normal text-slate-500">/ {weeklyTarget} lamaran</span>
              </span>
              <span className="text-xs font-bold text-indigo-600">{targetPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${targetPct}%` }}
              />
            </div>
          </div>

          {/* Jadwal Terdekat */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CalendarClock className="h-4 w-4 text-amber-500" />
                Jadwal Tes & Interview Terdekat
              </h2>
              <Link href="/tracker" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                Atur Jadwal
              </Link>
            </div>

            {upcomingSchedules.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
                <p className="text-xs text-slate-500">
                  Belum ada jadwal tes/interview mendatang. Tambahkan tanggal jadwal pada kartu lamaran di <strong>Tracker</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingSchedules.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.company_name}</p>
                      <p className="text-[11px] text-slate-600">{item.position}</p>
                      {item.schedule_note && (
                        <p className="mt-1 text-[11px] font-medium text-amber-800">{item.schedule_note}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-700">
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

          {/* Perlu Ditindaklanjuti (Follow-up Action Center) */}
          {needsFollowUp.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <AlertCircle className="h-4 w-4 text-rose-500" />
                  Perlu Follow-Up (&gt;7 Hari)
                </h2>
                <Link href="/tracker" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                  Buka Tracker
                </Link>
              </div>
              <div className="space-y-2">
                {needsFollowUp.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{item.company_name}</p>
                      <p className="text-[11px] text-slate-500">{item.position}</p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200">
                      {STATUS_CONFIG[item.status]?.label || item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Distribusi Tahapan Rekrutmen (Fixed Bar Chart) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">Distribusi Tahapan Rekrutmen</h2>
              </div>
              <span className="text-xs text-slate-400">{totalApps} total lamaran</span>
            </div>

            <div className="space-y-3.5">
              {STATUS_LIST.map((st) => {
                const count = applications.filter((a) => a.status === st.value).length;
                const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
                const barColor = STAGE_BAR_COLORS[st.value] || 'bg-indigo-600';

                return (
                  <div key={st.value}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{st.label}</span>
                      <span className="font-medium text-slate-500">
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

      {/* Aktivitas Terbaru */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Aktivitas Lamaran Terbaru</h2>
          <Link
            href="/tracker"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Lihat Semua <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Memuat data lamaran...</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">Belum ada lamaran yang dicatat</p>
            <p className="mb-4 mt-1 text-xs text-slate-500">
              Mulai catat lamaran pertamamu agar mudah dipantau progresnya.
            </p>
            <Link
              href="/tracker?new=1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Tambah Lamaran
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 5).map((app) => {
              const badge = STATUS_CONFIG[app.status];
              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{app.position}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {app.company_name} • Dilamar {app.applied_date}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3 py-1 text-xs font-semibold sm:self-center ${badge.badgeClass}`}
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
