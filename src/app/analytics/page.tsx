"use client";

import React, { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { DEMO_APPLICATIONS } from '@/lib/demoData';
import { Application } from '@/types/database';
import { STATUS_CONFIG } from '@/lib/constants';
import {
  BarChart3,
  Download,
  Printer,
  TrendingUp,
  Layers,
  Award,
  Briefcase,
} from 'lucide-react';

export default function FunnelAnalyticsPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        localStorage.removeItem('kerjakita_demo_apps');
        setApplications(DEMO_APPLICATIONS);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('applications')
        .select('*')
        .order('applied_date', { ascending: false });
      if (data) setApplications(data as Application[]);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const total = applications.length;
  const passedScreening = applications.filter(
    (a) => a.status !== 'administrasi' && a.status !== 'rejected'
  ).length;
  const reachedInterview = applications.filter((a) =>
    ['interview_hr', 'interview_user', 'offering'].includes(a.status)
  ).length;
  const offers = applications.filter((a) => a.status === 'offering').length;

  const pct = (num: number) => (total > 0 ? Math.round((num / total) * 100) : 0);

  const portalMap = new Map<string, { total: number; interview: number }>();
  applications.forEach((app) => {
    const portal = app.job_portal || 'Lainnya';
    const curr = portalMap.get(portal) || { total: 0, interview: 0 };
    curr.total += 1;
    if (['psikotes', 'tes_teknik', 'interview_hr', 'interview_user', 'offering'].includes(app.status)) {
      curr.interview += 1;
    }
    portalMap.set(portal, curr);
  });
  const portalStats = Array.from(portalMap.entries()).sort((a, b) => b[1].total - a[1].total);

  const handleExportCSV = () => {
    const NL = String.fromCharCode(10);
    const headers = ['Perusahaan', 'Posisi', 'Status', 'Portal', 'Tanggal Lamar', 'Jadwal Berikutnya'];
    const rows = applications.map((a) => [
      `"${a.company_name.replace(/"/g, '""')}"`,
      `"${a.position.replace(/"/g, '""')}"`,
      `"${STATUS_CONFIG[a.status]?.label || a.status}"`,
      `"${a.job_portal || '-'}"`,
      `"${a.applied_date}"`,
      `"${a.next_schedule ? new Date(a.next_schedule).toLocaleString('id-ID') : '-'}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join(NL);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Lamaran_OurKerja_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const funnelSteps = [
    { label: '1. Total Lamaran Terkirim', count: total, rate: 100, color: 'bg-indigo-600' },
    { label: '2. Lolos Seleksi Administrasi / Tes', count: passedScreening, rate: pct(passedScreening), color: 'bg-sky-500' },
    { label: '3. Tahap Interview (HR / User)', count: reachedInterview, rate: pct(reachedInterview), color: 'bg-violet-600' },
    { label: '4. Offering Diterima', count: offers, rate: pct(offers), color: 'bg-emerald-500' },
  ];

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center print:hidden">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
            Growth & Intelligence
          </span>
          <h1 className="mt-1.5 text-2xl font-black tracking-tight text-slate-900">
            Funnel Conversion Analytics
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Evaluasi efektivitas strategi melamar kerja Anda dari kirim CV hingga offering, serta unduh laporan progres.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={applications.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-indigo-600" />
            Unduh CSV / Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700"
          >
            <Printer className="h-4 w-4" />
            Cetak Laporan PDF
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-indigo-600">{total}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xs font-extrabold text-slate-800">Total Lamaran</p>
        </div>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-sky-600">{pct(passedScreening)}%</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xs font-extrabold text-slate-800">Screening → Tes</p>
        </div>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-violet-600">{pct(reachedInterview)}%</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xs font-extrabold text-slate-800">Rasio Interview</p>
        </div>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-emerald-600">{pct(offers)}%</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xs font-extrabold text-slate-800">Offer Conversion</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7">
          <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-slate-900">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            Corong Konversi Rekrutmen (Hiring Funnel)
          </h2>

          {loading ? (
            <p className="text-xs text-slate-400">Memuat data analitik...</p>
          ) : (
            <div className="space-y-4">
              {funnelSteps.map((step) => (
                <div key={step.label}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-bold text-slate-800">{step.label}</span>
                    <span className="font-semibold text-slate-600">
                      {step.count} lamaran ({step.rate}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${step.color}`}
                      style={{ width: `${step.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-5">
          <h2 className="mb-4 text-base font-extrabold text-slate-900">
            Efektivitas Portal Lowongan
          </h2>
          {portalStats.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada data portal lowongan.</p>
          ) : (
            <div className="space-y-3">
              {portalStats.map(([portal, stat]) => {
                const respRate = Math.round((stat.interview / Math.max(1, stat.total)) * 100);
                return (
                  <div
                    key={portal}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-slate-900">{portal}</p>
                      <p className="text-[11px] text-slate-500">
                        {stat.total} lamaran dikirim • {stat.interview} lanjut tahap seleksi
                      </p>
                    </div>
                    <span className="rounded-xl bg-indigo-50 px-2.5 py-1 font-extrabold text-indigo-600">
                      {respRate}% respons
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
