import { ApplicationStatus } from '@/types/database';

export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; badgeClass: string; dotClass: string; barClass: string; order: number }
> = {
  administrasi: {
    label: 'Administrasi',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500',
    barClass: 'bg-slate-500',
    order: 1,
  },
  psikotes: {
    label: 'Tes Psikotes',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    order: 2,
  },
  tes_teknik: {
    label: 'Tes Teknik',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
    barClass: 'bg-orange-500',
    order: 3,
  },
  interview_hr: {
    label: 'Interview HR',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
    barClass: 'bg-purple-500',
    order: 4,
  },
  interview_user: {
    label: 'Interview User',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
    barClass: 'bg-indigo-500',
    order: 5,
  },
  offering: {
    label: 'Offering',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
    order: 6,
  },
  rejected: {
    label: 'Ditolak / Gugur',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
    order: 7,
  },
};

export const STATUS_LIST = Object.entries(STATUS_CONFIG)
  .sort((a, b) => a[1].order - b[1].order)
  .map(([key, val]) => ({ value: key as ApplicationStatus, ...val }));
