'use client';

import React, { useState } from 'react';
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
  Check,
  Menu,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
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

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between overflow-y-auto px-4 py-5">
      <div>
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="mb-6 flex items-center gap-2.5 px-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Check className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Kerja<span className="text-indigo-600">Kita</span>
            </span>
            <span className="block -mt-1 text-[10px] font-medium text-slate-400">
              Career Platform
            </span>
          </div>
        </Link>

        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <nav className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm transition-colors ${
                        active
                          ? 'bg-indigo-50 font-semibold text-indigo-600'
                          : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4 text-slate-400" />
          Keluar Akun
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 print:block print:bg-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 bg-white lg:block print:hidden">
        <SidebarContent />
      </aside>

      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden print:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Check className="h-4 w-4 stroke-[2.5]" />
          </div>
          <span className="text-base font-extrabold text-slate-900">
            Kerja<span className="text-indigo-600">Kita</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-xs bg-white shadow-xl">
            <SidebarContent />
          </div>
        </div>
      )}

      <main className="flex-1 pt-14 lg:pl-60 lg:pt-0 print:pl-0 print:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8 print:max-w-none print:p-0">
          {children}
        </div>
      </main>
    </div>
  );
}
