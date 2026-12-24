'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Application } from '@/types/database';
import { STATUS_CONFIG } from '@/lib/constants';
import { Plus, Briefcase, Clock, Award, FileCheck2, ArrowUpRight } from 'lucide-react';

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
    notes: 'Lolos administrasi! Jadwal psikotes online minggu depan.',
    applied_date: new Date().toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  },
];

export default function DashboardPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setIsDemoMode(true);
        setApplications(SAMPLE_APPS);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('applications')
        .select('*')
        .order('updated_at', { ascending: false });

      if (data) setApplications(data as Application[]);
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

  return (
    <AppShell>
      {isDemoMode && (
        <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-800">
          <span>
            <strong>Mode Pratinjau (Belum Login):</strong> Data contoh ditampilkan. Masuk agar progres tersimpan permanen.
          </span>
          <Link href="/login" className="font-bold underline shrink-0">
            Login / Daftar Sekarang →
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Ringkasan Karir</h1>
          <p className="text-sm text-slate-500">Pantau seluruh status lamaran dan kesiapan CV ATS kamu.</p>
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
