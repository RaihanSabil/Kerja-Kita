'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Application, ApplicationLog, ApplicationStatus, SavedCV, UserProfile } from '@/types/database';
import { STATUS_CONFIG, STATUS_LIST } from '@/lib/constants';
import {
  Plus,
  Search,
  Building2,
  Calendar,
  History,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  LayoutGrid,
  Kanban,
  Wand2,
  MessageSquareText,
  Copy,
  Check,
  CalendarClock,
  FileText,
} from 'lucide-react';

function TrackerContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();

  const [applications, setApplications] = useState<Application[]>([]);
  const [savedCVs, setSavedCVs] = useState<SavedCV[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'kanban'>('grid');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);

  // Modal Tambah Lamaran
  const [showAddModal, setShowAddModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('administrasi');
  const [jobPortal, setJobPortal] = useState('LinkedIn');
  const [selectedCvId, setSelectedCvId] = useState<string>('');
  const [nextSchedule, setNextSchedule] = useState('');
  const [scheduleNote, setScheduleNote] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [notes, setNotes] = useState('');

  // Drawer Detail & AI Tools
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [drawerTab, setDrawerTab] = useState<'detail' | 'cover_letter' | 'interview'>('detail');
  const [logs, setLogs] = useState<ApplicationLog[]>([]);
  const [statusNote, setStatusNote] = useState('');

  // AI States inside Drawer
  const [aiLoading, setAiLoading] = useState(false);
  const [coverLetterLang, setCoverLetterLang] = useState<'id' | 'en'>('id');
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState('');
  const [generatedInterview, setGeneratedInterview] = useState('');
  const [copied, setCopied] = useState(false);

  // Schedule edit inside Drawer
  const [editSchedule, setEditSchedule] = useState('');
  const [editScheduleNote, setEditScheduleNote] = useState('');

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setShowAddModal(true);
    }
    fetchInitialData();
  }, [searchParams]);

  async function fetchInitialData() {
    setLoading(true);
    setErrorBanner(null);
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      const localApps = localStorage.getItem('kerjakita_demo_apps');
      const localCVs = localStorage.getItem('kerjakita_demo_cvs');
      const localProf = localStorage.getItem('kerjakita_demo_profile');
      if (localApps) setApplications(JSON.parse(localApps));
      if (localCVs) setSavedCVs(JSON.parse(localCVs));
      if (localProf) setUserProfile(JSON.parse(localProf));
      setLoading(false);
      return;
    }

    setUserId(auth.user.id);
    const [appsRes, cvsRes, profRes] = await Promise.all([
      supabase.from('applications').select('*').order('updated_at', { ascending: false }),
      supabase.from('cvs').select('*').order('updated_at', { ascending: false }),
      supabase.from('profiles').select('*').eq('id', auth.user.id).single(),
    ]);

    if (appsRes.error) {
      setErrorBanner(`Gagal memuat data: ${appsRes.error.message}. Pastikan supabase/schema.sql v3 sudah dijalankan.`);
    } else if (appsRes.data) {
      setApplications(appsRes.data as Application[]);
    }

    if (cvsRes.data) setSavedCVs(cvsRes.data as SavedCV[]);
    if (profRes.data) setUserProfile(profRes.data as UserProfile);
    setLoading(false);
  }

  async function handleAddApplication(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorBanner(null);

    const payload = {
      company_name: companyName,
      position,
      status,
      job_portal: jobPortal,
      cv_id: selectedCvId || null,
      next_schedule: nextSchedule ? new Date(nextSchedule).toISOString() : null,
      schedule_note: scheduleNote || null,
      job_description: jobDescription,
      notes,
      applied_date: new Date().toISOString().split('T')[0],
    };

    if (!userId) {
      const demoItem: Application = {
        ...(payload as Application),
        id: crypto.randomUUID(),
        user_id: 'demo',
        job_url: null,
        updated_at: new Date().toISOString(),
      };
      const updated = [demoItem, ...applications];
      setApplications(updated);
      localStorage.setItem('kerjakita_demo_apps', JSON.stringify(updated));
    } else {
      const { data: auth } = await supabase.auth.getUser();
      await supabase.from('profiles').upsert(
        {
          id: userId,
          email: auth.user?.email,
          full_name: auth.user?.user_metadata?.full_name || auth.user?.email?.split('@')[0],
        },
        { onConflict: 'id', ignoreDuplicates: true }
      );

      const { data, error } = await supabase
        .from('applications')
        .insert([{ ...payload, user_id: userId }])
        .select()
        .single();

      if (error) {
        setErrorBanner(`Gagal menyimpan lamaran: ${error.message}`);
        setSaving(false);
        return;
      }

      if (data) {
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

    setSaving(false);
    setCompanyName('');
    setPosition('');
    setStatus('administrasi');
    setSelectedCvId('');
    setNextSchedule('');
    setScheduleNote('');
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

    if (error) {
      setErrorBanner(`Gagal memperbarui status: ${error.message}`);
      return;
    }

    await supabase.from('application_logs').insert([
      {
        application_id: app.id,
        previous_status: app.status,
        new_status: newStatus,
        notes: statusNote || `Status diperbarui ke ${STATUS_CONFIG[newStatus].label}`,
      },
    ]);
    setStatusNote('');
    fetchInitialData();
    if (selectedApp?.id === app.id) {
      const updatedApp = { ...app, status: newStatus };
      setSelectedApp(updatedApp);
      openDetail(updatedApp);
    }
  }

  async function handleUpdateSchedule() {
    if (!selectedApp) return;
    const iso = editSchedule ? new Date(editSchedule).toISOString() : null;

    if (!userId) {
      const updated = applications.map((a) =>
        a.id === selectedApp.id ? { ...a, next_schedule: iso, schedule_note: editScheduleNote } : a
      );
      setApplications(updated);
      localStorage.setItem('kerjakita_demo_apps', JSON.stringify(updated));
      setSelectedApp({ ...selectedApp, next_schedule: iso, schedule_note: editScheduleNote });
      return;
    }

    await supabase
      .from('applications')
      .update({ next_schedule: iso, schedule_note: editScheduleNote })
      .eq('id', selectedApp.id);

    fetchInitialData();
    setSelectedApp({ ...selectedApp, next_schedule: iso, schedule_note: editScheduleNote });
  }

  async function openDetail(app: Application) {
    setSelectedApp(app);
    setDrawerTab('detail');
    setGeneratedCoverLetter('');
    setGeneratedInterview('');
    setEditSchedule(app.next_schedule ? new Date(app.next_schedule).toISOString().slice(0, 16) : '');
    setEditScheduleNote(app.schedule_note || '');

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

  async function handleGenerateAI(type: 'cover_letter' | 'mock_interview') {
    if (!selectedApp) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: type,
          fullName: userProfile?.full_name || '',
          position: selectedApp.position,
          companyName: selectedApp.company_name,
          jobDescription: selectedApp.job_description || '',
          summary: userProfile?.summary || '',
          skills: userProfile?.skills || '',
          language: coverLetterLang,
        }),
      });
      const data = await res.json();
      if (type === 'cover_letter') setGeneratedCoverLetter(data.result || '');
      if (type === 'mock_interview') setGeneratedInterview(data.result || '');
    } finally {
      setAiLoading(false);
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

  const getCVTitle = (cvId: string | null) => {
    if (!cvId) return null;
    return savedCVs.find((c) => c.id === cvId)?.title || 'CV Tersimpan';
  };

  return (
    <AppShell>
      {errorBanner && (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div>{errorBanner}</div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tracker Lamaran</h1>
          <p className="text-sm text-slate-500">
            Pantau progres dalam tampilan Grid atau Kanban, atur jadwal tes, dan buat email lamaran AI.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="bg-white border border-slate-200 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Grid
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === 'kanban' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Kanban
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Lamaran
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari perusahaan atau posisi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {viewMode === 'grid' && (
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
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">
          Memuat daftar lamaran...
        </div>
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="flex gap-4 overflow-x-auto pb-4 items-start">
          {STATUS_LIST.map((col) => {
            const colApps = applications.filter(
              (a) =>
                a.status === col.value &&
                (a.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  a.position.toLowerCase().includes(searchQuery.toLowerCase()))
            );

            return (
              <div
                key={col.value}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedAppId) {
                    const targetApp = applications.find((a) => a.id === draggedAppId);
                    if (targetApp) handleStatusChange(targetApp, col.value);
                    setDraggedAppId(null);
                  }
                }}
                className="w-72 shrink-0 bg-slate-100/80 border border-slate-200/80 rounded-2xl p-3"
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                    {col.label}
                  </span>
                  <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-full text-slate-600 border border-slate-200">
                    {colApps.length}
                  </span>
                </div>

                <div className="space-y-2.5 min-h-[220px]">
                  {colApps.map((app) => (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={() => setDraggedAppId(app.id)}
                      onClick={() => openDetail(app)}
                      className="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-xs hover:border-brand-400 cursor-grab active:cursor-grabbing transition"
                    >
                      <p className="font-bold text-slate-900 text-xs leading-snug">{app.position}</p>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {app.company_name}
                      </p>

                      {app.next_schedule && (
                        <div className="mt-2 px-2 py-1 rounded-md bg-amber-50 text-amber-800 text-[10px] font-semibold flex items-center gap-1">
                          <CalendarClock className="w-3 h-3 shrink-0" />
                          {new Date(app.next_schedule).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
          <img src="/assets/empty-state.svg" alt="Kosong" className="h-32 mx-auto mb-4" />
          <h3 className="text-base font-bold text-slate-800">Belum ada data lamaran di kategori ini</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Klik tombol &ldquo;Tambah Lamaran&rdquo; untuk mencatat perusahaan dan posisi yang baru saja kamu lamar.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 bg-brand-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Tambah Lamaran Sekarang
          </button>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((app) => {
            const badge = STATUS_CONFIG[app.status];
            const cvTitle = getCVTitle(app.cv_id);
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

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cvTitle && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[11px] font-semibold">
                        <FileText className="w-3 h-3" /> {cvTitle}
                      </span>
                    )}
                    {app.next_schedule && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-semibold">
                        <CalendarClock className="w-3 h-3" />
                        {new Date(app.next_schedule).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>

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
      )}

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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Versi CV yang Dipakai</label>
                  <select
                    value={selectedCvId}
                    onChange={(e) => setSelectedCvId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="">-- Pilih CV (Opsional) --</option>
                    {savedCVs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jadwal Tes / Interview (Opsional)
                  </label>
                  <input
                    type="datetime-local"
                    value={nextSchedule}
                    onChange={(e) => setNextSchedule(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Jadwal</label>
                  <input
                    type="text"
                    value={scheduleNote}
                    onChange={(e) => setScheduleNote(e.target.value)}
                    placeholder="Misal: Psikotes Zoom 09.00"
                    className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Pekerjaan (Untuk AI Cover Letter & Interview)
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
                  placeholder="Misal: Apply via web karir"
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
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl inline-flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Simpan Lamaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer Detail Lamaran & Asisten Karir AI */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{selectedApp.position}</h2>
                  <p className="text-xs font-medium text-slate-500">{selectedApp.company_name}</p>
                </div>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl my-4">
                <button
                  onClick={() => setDrawerTab('detail')}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    drawerTab === 'detail' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Status & Jadwal
                </button>
                <button
                  onClick={() => setDrawerTab('cover_letter')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition ${
                    drawerTab === 'cover_letter' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" /> Email Lamaran
                </button>
                <button
                  onClick={() => setDrawerTab('interview')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition ${
                    drawerTab === 'interview' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <MessageSquareText className="w-3.5 h-3.5" /> Latihan Interview
                </button>
              </div>

              {/* TAB 1: DETAIL, JADWAL & LOGS */}
              {drawerTab === 'detail' && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Tahapan Rekrutmen Saat Ini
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

                  {/* Jadwal Tes / Interview */}
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-2.5">
                    <label className="block text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4 text-amber-600" />
                      Jadwal Tes / Interview Berikutnya
                    </label>
                    <input
                      type="datetime-local"
                      value={editSchedule}
                      onChange={(e) => setEditSchedule(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-amber-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editScheduleNote}
                      onChange={(e) => setEditScheduleNote(e.target.value)}
                      placeholder="Keterangan (misal: Interview HR via Google Meet)"
                      className="w-full px-3 py-2 text-xs bg-white border border-amber-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleUpdateSchedule}
                      className="text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-lg transition"
                    >
                      Simpan Jadwal
                    </button>
                  </div>

                  <div>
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
              )}

              {/* TAB 2: AI COVER LETTER GENERATOR */}
              {drawerTab === 'cover_letter' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={coverLetterLang}
                      onChange={(e) => setCoverLetterLang(e.target.value as 'id' | 'en')}
                      className="text-xs font-semibold border border-slate-300 rounded-xl px-3 py-2 bg-white"
                    >
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">Bahasa Inggris (English)</option>
                    </select>
                    <button
                      onClick={() => handleGenerateAI('cover_letter')}
                      disabled={aiLoading}
                      className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                      Buat Draf Email Lamaran
                    </button>
                  </div>

                  {generatedCoverLetter && (
                    <div className="relative bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <button
                        onClick={() => copyToClipboard(generatedCoverLetter)}
                        className="absolute top-3 right-3 text-xs font-semibold bg-white border border-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1 hover:bg-slate-100"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Tersalin' : 'Salin'}
                      </button>
                      <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed pt-6">
                        {generatedCoverLetter}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: AI MOCK INTERVIEW */}
              {drawerTab === 'interview' && (
                <div className="space-y-4">
                  <button
                    onClick={() => handleGenerateAI('mock_interview')}
                    disabled={aiLoading}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5"
                  >
                    {aiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MessageSquareText className="w-4 h-4" />
                    )}
                    Buat Prediksi Pertanyaan & Kisi-kisi Interview
                  </button>

                  {generatedInterview && (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
                        {generatedInterview}
                      </pre>
                    </div>
                  )}
                </div>
              )}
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

export default function TrackerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Memuat Tracker...</div>}>
      <TrackerContent />
    </Suspense>
  );
}
