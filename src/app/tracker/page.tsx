'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Application, ApplicationLog, ApplicationStatus } from '@/types/database';
import { STATUS_CONFIG, STATUS_LIST } from '@/lib/constants';
import { Plus, Search, Building2, Calendar, History, Trash2, X } from 'lucide-react';

export default function TrackerPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);

  // Modal Tambah Lamaran
  const [showAddModal, setShowAddModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('administrasi');
  const [jobPortal, setJobPortal] = useState('LinkedIn');
  const [jobDescription, setJobDescription] = useState('');
  const [notes, setNotes] = useState('');

  // Drawer Detail & Riwayat Status
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [logs, setLogs] = useState<ApplicationLog[]>([]);
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      // Demo local state jika belum login
      const local = localStorage.getItem('kerjakita_demo_apps');
      if (local) {
        setApplications(JSON.parse(local));
      } else {
        const initial: Application[] = [
          {
            id: '1',
            user_id: 'demo',
            cv_id: null,
            company_name: 'PT Pamapersada Nusantara',
            position: 'Scientific Analytic Engineer',
            status: 'administrasi',
            job_portal: 'Website Resmi',
            job_url: null,
            job_description: 'Data analysis, predictive modeling, Python, SQL.',
            notes: 'Berkas dikirim via karir Pama.',
            applied_date: new Date().toISOString().split('T')[0],
            updated_at: new Date().toISOString(),
          },
        ];
        setApplications(initial);
        localStorage.setItem('kerjakita_demo_apps', JSON.stringify(initial));
      }
      return;
    }

    setUserId(auth.user.id);
    const { data } = await supabase
      .from('applications')
      .select('*')
      .order('updated_at', { ascending: false });
    if (data) setApplications(data as Application[]);
  }

  async function handleAddApplication(e: React.FormEvent) {
    e.preventDefault();
    const newItem: Partial<Application> = {
      company_name: companyName,
      position,
      status,
      job_portal: jobPortal,
      job_description: jobDescription,
      notes,
      applied_date: new Date().toISOString().split('T')[0],
    };

    if (!userId) {
      const demoItem: Application = {
        ...(newItem as Application),
        id: crypto.randomUUID(),
        user_id: 'demo',
        cv_id: null,
        job_url: null,
        updated_at: new Date().toISOString(),
      };
      const updated = [demoItem, ...applications];
      setApplications(updated);
      localStorage.setItem('kerjakita_demo_apps', JSON.stringify(updated));
    } else {
      const { data, error } = await supabase
        .from('applications')
        .insert([{ ...newItem, user_id: userId }])
        .select()
        .single();

      if (!error && data) {
        await supabase.from('application_logs').insert([
          {
            application_id: data.id,
            previous_status: null,
            new_status: status,
            notes: 'Lamaran pertama kali dicatat',
          },
        ]);
        setApplications([data as Application, ...applications]);
      }
    }

    setCompanyName('');
    setPosition('');
    setStatus('administrasi');
    setJobDescription('');
    setNotes('');
    setShowAddModal(false);
  }

  async function handleStatusChange(app: Application, newStatus: ApplicationStatus) {
    if (app.status === newStatus) return;

    if (!userId) {
      const updated = applications.map((item) =>
        item.id === app.id
          ? { ...item, status: newStatus, updated_at: new Date().toISOString() }
          : item
      );
      setApplications(updated);
      localStorage.setItem('kerjakita_demo_apps', JSON.stringify(updated));
      if (selectedApp?.id === app.id) {
        setSelectedApp({ ...app, status: newStatus });
      }
      return;
    }

    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', app.id);

    if (!error) {
      await supabase.from('application_logs').insert([
        {
          application_id: app.id,
          previous_status: app.status,
          new_status: newStatus,
          notes: statusNote || `Status diperbarui ke ${STATUS_CONFIG[newStatus].label}`,
        },
      ]);
      setStatusNote('');
      fetchApplications();
      if (selectedApp?.id === app.id) {
        setSelectedApp({ ...app, status: newStatus });
        openDetail(app);
      }
    }
  }

  async function openDetail(app: Application) {
    setSelectedApp(app);
    if (!userId) {
      setLogs([
        {
          id: 'log-1',
          application_id: app.id,
          previous_status: null,
          new_status: app.status,
          notes: 'Status terkini',
          changed_at: app.updated_at,
        },
      ]);
      return;
    }

    const { data } = await supabase
      .from('application_logs')
      .select('*')
      .eq('application_id', app.id)
      .order('changed_at', { ascending: false });
    if (data) setLogs(data as ApplicationLog[]);
  }

  async function handleDelete(id: string) {
    if (!userId) {
      const updated = applications.filter((a) => a.id !== id);
      setApplications(updated);
      localStorage.setItem('kerjakita_demo_apps', JSON.stringify(updated));
      setSelectedApp(null);
      return;
    }
    await supabase.from('applications').delete().eq('id', id);
    setApplications(applications.filter((a) => a.id !== id));
    setSelectedApp(null);
  }

  const filtered = applications.filter((app) => {
    const matchStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchSearch =
      app.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.position.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tracker Lamaran</h1>
          <p className="text-sm text-slate-500">
            Ubah status tahapan lamaranmu kapan saja dari Administrasi hingga Offering.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Lamaran
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari perusahaan (misal: Pama Persada) atau posisi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 border transition ${
              filterStatus === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Semua ({applications.length})
          </button>
          {STATUS_LIST.map((st) => (
            <button
              key={st.value}
              onClick={() => setFilterStatus(st.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 border transition ${
                filterStatus === st.value
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Application Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((app) => {
          const badge = STATUS_CONFIG[app.status];
          return (
            <div
              key={app.id}
              onClick={() => openDetail(app)}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-brand-300 hover:shadow-md transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
                    {badge.label}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {app.applied_date}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base leading-snug">{app.position}</h3>
                <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5 mt-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {app.company_name}
                </p>

                {app.notes && (
                  <p className="mt-3 text-xs text-slate-500 line-clamp-2 bg-slate-50 p-2.5 rounded-lg">
                    {app.notes}
                  </p>
                )}
              </div>

              {/* Quick Status Switcher */}
              <div
                className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[11px] font-semibold text-slate-400">Ubah Tahap:</span>
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(app, e.target.value as ApplicationStatus)}
                  className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {STATUS_LIST.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Tambah Lamaran */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Catat Lamaran Baru</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Perusahaan *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Contoh: PT Pamapersada Nusantara"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Posisi yang Dilamar *</label>
                <input
                  type="text"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Contoh: Scientific Analytic Engineer"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Awal</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    {STATUS_LIST.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Lowongan</label>
                  <input
                    type="text"
                    value={jobPortal}
                    onChange={(e) => setJobPortal(e.target.value)}
                    placeholder="LinkedIn / JobStreet / Web"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Pekerjaan (Opsional — untuk cek ATS)
                </label>
                <textarea
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Tempel kualifikasi lowongan di sini..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Misal: Apply via web karir, tunggu pengumuman admin"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl"
                >
                  Simpan Lamaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer Detail Lamaran & Riwayat Progres */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Detail Lamaran
                </span>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5">
                <h2 className="text-xl font-extrabold text-slate-900">{selectedApp.position}</h2>
                <p className="text-sm font-medium text-slate-600 mt-1">{selectedApp.company_name}</p>

                <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Update Tahapan Rekrutmen
                  </label>
                  <select
                    value={selectedApp.status}
                    onChange={(e) =>
                      handleStatusChange(selectedApp, e.target.value as ApplicationStatus)
                    }
                    className="w-full px-3 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl"
                  >
                    {STATUS_LIST.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Timeline Riwayat */}
                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                    <History className="w-4 h-4" /> Riwayat Progres
                  </h3>
                  <div className="space-y-3 border-l-2 border-brand-200 ml-2 pl-4">
                    {logs.map((log) => (
                      <div key={log.id} className="relative">
                        <span className="w-2.5 h-2.5 rounded-full bg-brand-600 absolute -left-[21px] top-1" />
                        <p className="text-xs font-bold text-slate-800">
                          {STATUS_CONFIG[log.new_status]?.label || log.new_status}
                        </p>
                        {log.notes && <p className="text-xs text-slate-500 mt-0.5">{log.notes}</p>}
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(log.changed_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 mt-6">
              <button
                onClick={() => handleDelete(selectedApp.id)}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition"
              >
                <Trash2 className="w-4 h-4" /> Hapus Catatan Lamaran
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
