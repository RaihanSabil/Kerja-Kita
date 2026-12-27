'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Application } from '@/types/database';
import { STATUS_CONFIG } from '@/lib/constants';
import {
  CalendarDays,
  Clock,
  BellRing,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

export default function CareerCalendarPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        const local = localStorage.getItem('kerjakita_demo_apps');
        setApplications(local ? JSON.parse(local) : []);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('applications')
        .select('*')
        .order('next_schedule', { ascending: true });
      if (data) setApplications(data as Application[]);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const scheduledApps = applications.filter((a) => Boolean(a.next_schedule));

  // Reminder H-1 / Mendatang
  const upcomingReminders = scheduledApps
    .filter((a) => new Date(a.next_schedule!) >= new Date(Date.now() - 86400000))
    .sort((a, b) => new Date(a.next_schedule!).getTime() - new Date(b.next_schedule!).getTime());

  // Follow-up reminder (>7 hari tanpa update)
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const followUpReminders = applications.filter(
    (a) =>
      a.status !== 'offering' &&
      a.status !== 'rejected' &&
      new Date(a.updated_at || a.applied_date) < sevenDaysAgo
  );

  const monthName = currentDate.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const getEventsForDay = (day: number) => {
    return scheduledApps.filter((app) => {
      const d = new Date(app.next_schedule!);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Career Calendar & Reminder
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau jadwal psikotes, interview HR/User, dan pengingat follow-up recruiter dalam satu kalender.
          </p>
        </div>
        <Link
          href="/tracker"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Atur Jadwal di Tracker <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kalender Bulanan */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold capitalize text-slate-900">
              <CalendarDays className="h-5 w-5 text-indigo-600" />
              {monthName}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentDate(new Date())}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 pb-2 text-center text-xs font-bold text-slate-400">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-24 rounded-xl bg-slate-50/40" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const events = getEventsForDay(day);
              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={day}
                  className={`h-24 overflow-y-auto rounded-xl border p-1.5 text-xs ${
                    isToday
                      ? 'border-indigo-400 bg-indigo-50/40'
                      : 'border-slate-100 bg-white'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      isToday ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    {day}
                  </span>
                  <div className="mt-1 space-y-1">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        title={`${ev.company_name} - ${ev.position}`}
                        className="truncate rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900"
                      >
                        {new Date(ev.next_schedule!).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        {ev.company_name}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Panel Kanan: Agenda & Pengingat Follow-up */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <BellRing className="h-4 w-4 text-amber-500" />
              Agenda Seleksi Mendatang
            </h2>
            {loading ? (
              <p className="text-xs text-slate-400">Memuat jadwal...</p>
            ) : upcomingReminders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                Belum ada jadwal tes atau interview yang tercatat.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingReminders.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-amber-200 bg-amber-50/60 p-3"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-amber-800">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(item.next_schedule!).toLocaleDateString('id-ID', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px]">
                        {STATUS_CONFIG[item.status]?.label || item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-900">
                      {item.company_name}
                    </p>
                    <p className="text-[11px] text-slate-600">{item.position}</p>
                    {item.schedule_note && (
                      <p className="mt-1 text-[11px] font-medium text-amber-900">
                        Catatan: {item.schedule_note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              Pengingat Follow-Up Recruiter
            </h2>
            {followUpReminders.length === 0 ? (
              <p className="text-xs text-slate-500">
                Semua lamaran aktif Anda masih baru diperbarui dalam 7 hari terakhir.
              </p>
            ) : (
              <div className="space-y-2.5">
                {followUpReminders.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <p className="font-bold text-slate-900">{item.company_name}</p>
                    <p className="text-[11px] text-slate-500">{item.position}</p>
                    <Link
                      href="/assistant"
                      className="mt-2 inline-block text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      Buat Pesan Follow-up dengan AI →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
