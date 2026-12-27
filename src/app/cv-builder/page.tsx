'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { CVData, SavedCV } from '@/types/database';
import {
  Printer,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  Save,
  Wand2,
  Loader2,
  FolderOpen,
  CheckCircle2,
  List,
  ListOrdered,
  X,
} from 'lucide-react';

// Helper untuk memecah string bullets lama (jika ada dari database v3.0/3.1) menjadi array poin bersih
function parseBulletPoints(raw: string): string[] {
  if (!raw || !raw.trim()) return [''];
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/^[•\-*\d.)]+\s*/, '').trim())
    .filter((l, idx, arr) => l.length > 0 || arr.length === 1);
  return lines.length > 0 ? lines : [''];
}

// Helper mendeteksi apakah teks memakai format angka (1. ) atau bullet (• )
function detectListStyle(raw: string): 'bullet' | 'number' {
  if (/^\s*1[.)]\s+/m.test(raw)) return 'number';
  return 'bullet';
}

// Helper menggabungkan array poin kembali ke format string sesuai mode list
function formatBulletPoints(points: string[], style: 'bullet' | 'number'): string {
  return points
    .map((p, idx) => {
      const clean = p.replace(/^[•\-*\d.)]+\s*/, '').trim();
      if (!clean) return '';
      return style === 'number' ? `${idx + 1}. ${clean}` : `• ${clean}`;
    })
    .filter(Boolean)
    .join('\n');
}

const DEFAULT_CV: CVData = {
  fullName: 'Raka Pratama',
  email: 'raka.pratama@email.com',
  phone: '+62 812-3456-7890',
  location: 'Jakarta, Indonesia',
  linkedin: 'linkedin.com/in/rakapratama',
  portfolio: 'github.com/rakapratama',
  summary:
    'Lulusan Teknik / Sains dengan ketertarikan kuat pada analisis data, pemodelan statistik, dan pemecahan masalah berbasis data. Terbiasa mengolah dataset besar menggunakan Python dan SQL.',
  experiences: [
    {
      id: 'exp-1',
      role: 'Data & Analytic Intern',
      company: 'PT Solusi Digital Nusantara',
      period: 'Jan 2026 – Apr 2026',
      bullets:
        '• Menganalisis lebih dari 50.000 baris data operasional untuk mengidentifikasi pola efisiensi sebesar 14%.\n• Membangun dashboard otomatis menggunakan Python dan SQL sehingga memangkas waktu pelaporan mingguan hingga 3 jam.',
    },
  ],
  educations: [
    {
      id: 'edu-1',
      institution: 'Universitas Indonesia',
      degree: 'S1 Teknik / Sains Data',
      period: '2022 – 2026',
      gpa: '3.78 / 4.00',
    },
  ],
  skills: 'Python, SQL, Pandas, Scikit-Learn, Microsoft Excel, Data Visualization, Statistical Modeling',
};

export default function CVBuilderPage() {
  const supabase = createClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [savedCVs, setSavedCVs] = useState<SavedCV[]>([]);
  const [activeCvId, setActiveCvId] = useState<string | null>(null);
  const [cvTitle, setCvTitle] = useState('CV Utama - Data & Analytic');
  const [cv, setCv] = useState<CVData>(DEFAULT_CV);

  // Menyimpan gaya list per pengalaman ('bullet' = • atau 'number' = 1. 2. 3.)
  const [listStyles, setListStyles] = useState<Record<string, 'bullet' | 'number'>>({
    'exp-1': 'bullet',
  });

  const [syncing, setSyncing] = useState(false);
  const [savingCV, setSavingCV] = useState(false);
  const [enhancingIdx, setEnhancingIdx] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    initData();
  }, []);

  const syncListStylesFromCV = (cvObj: CVData) => {
    const map: Record<string, 'bullet' | 'number'> = {};
    cvObj.experiences.forEach((exp) => {
      map[exp.id] = detectListStyle(exp.bullets);
    });
    setListStyles(map);
  };

  async function initData() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      const localCVs = localStorage.getItem('kerjakita_demo_cvs');
      if (localCVs) setSavedCVs(JSON.parse(localCVs));
      syncFromProfile(null);
      return;
    }

    setUserId(auth.user.id);
    const { data: cvsData } = await supabase
      .from('cvs')
      .select('*')
      .order('updated_at', { ascending: false });

    if (cvsData && cvsData.length > 0) {
      setSavedCVs(cvsData as SavedCV[]);
      const first = cvsData[0] as SavedCV;
      setActiveCvId(first.id);
      setCvTitle(first.title);
      if (first.cv_data && first.cv_data.fullName) {
        setCv(first.cv_data);
        syncListStylesFromCV(first.cv_data);
        return;
      }
    }
    syncFromProfile(auth.user.id);
  }

  const syncFromProfile = async (uid: string | null = userId) => {
    setSyncing(true);
    if (!uid) {
      const local = localStorage.getItem('kerjakita_demo_profile');
      if (local) {
        const p = JSON.parse(local);
        setCv((prev) => ({
          ...prev,
          fullName: p.full_name || prev.fullName,
          email: p.email || prev.email,
          phone: p.phone || prev.phone,
          location: p.location || prev.location,
          linkedin: p.linkedin_url || prev.linkedin,
          portfolio: p.portfolio_url || prev.portfolio,
          summary: p.summary || prev.summary,
          skills: p.skills || prev.skills,
        }));
      }
      setSyncing(false);
      return;
    }

    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
    if (data) {
      setCv((prev) => ({
        ...prev,
        fullName: data.full_name || prev.fullName,
        email: data.email || prev.email,
        phone: data.phone || prev.phone,
        location: data.location || prev.location,
        linkedin: data.linkedin_url || prev.linkedin,
        portfolio: data.portfolio_url || prev.portfolio,
        summary: data.summary || prev.summary,
        skills: data.skills || prev.skills,
      }));
    }
    setSyncing(false);
  };

  const handleSaveCV = async () => {
    setSavingCV(true);
    setToastMsg(null);

    if (!userId) {
      const id = activeCvId || crypto.randomUUID();
      const newEntry: SavedCV = {
        id,
        user_id: 'demo',
        title: cvTitle,
        source_type: 'builder',
        cv_data: cv,
        ats_score: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const updated = activeCvId
        ? savedCVs.map((c) => (c.id === activeCvId ? newEntry : c))
        : [newEntry, ...savedCVs];
      setSavedCVs(updated);
      setActiveCvId(id);
      localStorage.setItem('kerjakita_demo_cvs', JSON.stringify(updated));
      setToastMsg(`Versi "${cvTitle}" tersimpan!`);
      setSavingCV(false);
      return;
    }

    if (activeCvId) {
      await supabase
        .from('cvs')
        .update({ title: cvTitle, cv_data: cv, updated_at: new Date().toISOString() })
        .eq('id', activeCvId);
    } else {
      const { data } = await supabase
        .from('cvs')
        .insert([{ user_id: userId, title: cvTitle, source_type: 'builder', cv_data: cv }])
        .select()
        .single();
      if (data) setActiveCvId(data.id);
    }

    const { data: refreshed } = await supabase
      .from('cvs')
      .select('*')
      .order('updated_at', { ascending: false });
    if (refreshed) setSavedCVs(refreshed as SavedCV[]);
    setToastMsg(`Versi "${cvTitle}" berhasil disimpan ke akun!`);
    setSavingCV(false);
  };

  const handleCreateNewVersion = () => {
    setActiveCvId(null);
    setCvTitle(`CV Baru #${savedCVs.length + 1}`);
    syncFromProfile();
  };

  const handleSelectSavedCV = (item: SavedCV) => {
    setActiveCvId(item.id);
    setCvTitle(item.title);
    if (item.cv_data) {
      setCv(item.cv_data);
      syncListStylesFromCV(item.cv_data);
    }
  };

  // Mengubah gaya list (Bullet • vs Angka 1. 2. 3.)
  const handleToggleListStyle = (expIdx: number, style: 'bullet' | 'number') => {
    const exp = cv.experiences[expIdx];
    const points = parseBulletPoints(exp.bullets);
    setListStyles((prev) => ({ ...prev, [exp.id]: style }));
    const updated = [...cv.experiences];
    updated[expIdx].bullets = formatBulletPoints(points, style);
    setCv({ ...cv, experiences: updated });
  };

  // Mengubah teks salah satu baris poin
  const handlePointChange = (expIdx: number, pointIdx: number, newValue: string) => {
    const exp = cv.experiences[expIdx];
    const style = listStyles[exp.id] || 'bullet';
    const points = parseBulletPoints(exp.bullets);
    points[pointIdx] = newValue;
    const updated = [...cv.experiences];
    // Simpan menjaga baris kosong sementara agar input tetap tampil saat sedang diketik
    updated[expIdx].bullets = points
      .map((p, i) => {
        const clean = p.replace(/^[•\-*\d.)]+\s*/, '');
        return style === 'number' ? `${i + 1}. ${clean}` : `• ${clean}`;
      })
      .join('\n');
    setCv({ ...cv, experiences: updated });
  };

  // Menambah baris poin baru otomatis (dengan simbol • atau nomor urutan berikutnya)
  const handleAddPoint = (expIdx: number) => {
    const exp = cv.experiences[expIdx];
    const style = listStyles[exp.id] || 'bullet';
    const points = parseBulletPoints(exp.bullets);
    points.push('');
    const updated = [...cv.experiences];
    updated[expIdx].bullets = points
      .map((p, i) => {
        const clean = p.replace(/^[•\-*\d.)]+\s*/, '');
        return style === 'number' ? `${i + 1}. ${clean}` : `• ${clean}`;
      })
      .join('\n');
    setCv({ ...cv, experiences: updated });
  };

  // Menghapus baris poin tertentu
  const handleRemovePoint = (expIdx: number, pointIdx: number) => {
    const exp = cv.experiences[expIdx];
    const style = listStyles[exp.id] || 'bullet';
    const points = parseBulletPoints(exp.bullets);
    if (points.length <= 1) {
      handlePointChange(expIdx, 0, '');
      return;
    }
    points.splice(pointIdx, 1);
    const updated = [...cv.experiences];
    updated[expIdx].bullets = points
      .map((p, i) => {
        const clean = p.replace(/^[•\-*\d.)]+\s*/, '');
        return style === 'number' ? `${i + 1}. ${clean}` : `• ${clean}`;
      })
      .join('\n');
    setCv({ ...cv, experiences: updated });
  };

  const handleEnhanceBullet = async (idx: number) => {
    setEnhancingIdx(idx);
    try {
      const exp = cv.experiences[idx];
      const style = listStyles[exp.id] || 'bullet';
      const points = parseBulletPoints(exp.bullets).filter(Boolean);

      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'enhance_bullets',
          role: exp.role,
          company: exp.company,
          bullets: points,
        }),
      });
      const data = await res.json();
      if (data.points && Array.isArray(data.points)) {
        const updated = [...cv.experiences];
        updated[idx].bullets = formatBulletPoints(data.points, style);
        setCv({ ...cv, experiences: updated });
      }
    } finally {
      setEnhancingIdx(null);
    }
  };

  const addExperience = () => {
    const newId = crypto.randomUUID();
    setListStyles((prev) => ({ ...prev, [newId]: 'bullet' }));
    setCv({
      ...cv,
      experiences: [
        ...cv.experiences,
        {
          id: newId,
          role: '',
          company: '',
          period: '',
          bullets: '• ',
        },
      ],
    });
  };

  const removeExperience = (id: string) => {
    setCv({
      ...cv,
      experiences: cv.experiences.filter((e) => e.id !== id),
    });
  };

  return (
    <AppShell>
      {toastMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toastMsg}
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 bg-white p-4 rounded-2xl border border-slate-200/90">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <FolderOpen className="w-4 h-4 text-brand-600" /> Versi CV:
          </div>
          <select
            value={activeCvId || 'new'}
            onChange={(e) => {
              if (e.target.value === 'new') {
                handleCreateNewVersion();
              } else {
                const found = savedCVs.find((c) => c.id === e.target.value);
                if (found) handleSelectSavedCV(found);
              }
            }}
            className="text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800"
          >
            {savedCVs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
            <option value="new">+ Buat Versi CV Baru</option>
          </select>

          <input
            type="text"
            value={cvTitle}
            onChange={(e) => setCvTitle(e.target.value)}
            placeholder="Nama versi CV..."
            className="text-xs font-semibold border border-slate-300 rounded-xl px-3 py-2 w-52"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => syncFromProfile()}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-xl transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Tarik Profil
          </button>

          <button
            onClick={handleSaveCV}
            disabled={savingCV}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
          >
            {savingCV ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Simpan Versi CV
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5 bg-white p-5 rounded-2xl border border-slate-200/90">
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-3">1. Informasi Kontak</h2>
            <div className="space-y-3">
              <input
                type="text"
                value={cv.fullName}
                onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                placeholder="Nama Lengkap"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={cv.email}
                  onChange={(e) => setCv({ ...cv, email: e.target.value })}
                  placeholder="Email"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  value={cv.phone}
                  onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                  placeholder="No. HP / WA"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cv.location}
                  onChange={(e) => setCv({ ...cv, location: e.target.value })}
                  placeholder="Kota Domisili"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  value={cv.linkedin}
                  onChange={(e) => setCv({ ...cv, linkedin: e.target.value })}
                  placeholder="URL LinkedIn"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-2">2. Ringkasan Profesional</h2>
            <textarea
              rows={3}
              value={cv.summary}
              onChange={(e) => setCv({ ...cv, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-900">3. Pengalaman Kerja / Magang</h2>
              <button
                type="button"
                onClick={addExperience}
                className="text-xs font-semibold text-brand-600 flex items-center gap-1 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Pengalaman
              </button>
            </div>
            <div className="space-y-4">
              {cv.experiences.map((exp, idx) => {
                const currentStyle = listStyles[exp.id] || 'bullet';
                const pointList = parseBulletPoints(exp.bullets);

                return (
                  <div key={exp.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-slate-500">Pengalaman #{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEnhanceBullet(idx)}
                          disabled={enhancingIdx === idx}
                          className="text-[11px] font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition"
                        >
                          {enhancingIdx === idx ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Wand2 className="w-3 h-3" />
                          )}
                          Sempurnakan AI
                        </button>
                        {cv.experiences.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeExperience(exp.id)}
                            className="text-rose-500 hover:text-rose-700"
                            title="Hapus pengalaman ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => {
                        const updated = [...cv.experiences];
                        updated[idx].role = e.target.value;
                        setCv({ ...cv, experiences: updated });
                      }}
                      placeholder="Posisi / Peran (misal: Data Analyst Intern)"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...cv.experiences];
                          updated[idx].company = e.target.value;
                          setCv({ ...cv, experiences: updated });
                        }}
                        placeholder="Nama Perusahaan"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => {
                          const updated = [...cv.experiences];
                          updated[idx].period = e.target.value;
                          setCv({ ...cv, experiences: updated });
                        }}
                        placeholder="Periode (Jan 2026 – Apr 2026)"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                    </div>

                    {/* Toolbar Format Poin Otomatis (Bullet • / Angka 1. 2. 3.) */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold text-slate-600">
                          Uraian Tugas & Pencapaian:
                        </span>
                        <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => handleToggleListStyle(idx, 'bullet')}
                            title="Gunakan Poin Bullet (•)"
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              currentStyle === 'bullet'
                                ? 'bg-brand-600 text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <List className="w-3 h-3" /> Bullet (•)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleListStyle(idx, 'number')}
                            title="Gunakan Poin Angka (1, 2, 3)"
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              currentStyle === 'number'
                                ? 'bg-brand-600 text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <ListOrdered className="w-3 h-3" /> Angka (1.)
                          </button>
                        </div>
                      </div>

                      {/* Daftar Input Poin Terstruktur (Otomatis muncul • atau 1., 2., dst) */}
                      <div className="space-y-1.5">
                        {pointList.map((pt, pIdx) => (
                          <div key={pIdx} className="flex items-start gap-1.5">
                            <span className="mt-1.5 w-5 text-center text-xs font-bold text-brand-600 select-none shrink-0">
                              {currentStyle === 'number' ? `${pIdx + 1}.` : '•'}
                            </span>
                            <input
                              type="text"
                              value={pt}
                              onChange={(e) => handlePointChange(idx, pIdx, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddPoint(idx);
                                }
                              }}
                              placeholder="Tulis pencapaian (tekan Enter atau klik + Tambah Poin)..."
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePoint(idx, pIdx)}
                              title="Hapus poin ini"
                              className="mt-1.5 text-slate-400 hover:text-rose-500 p-0.5"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddPoint(idx)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50/80 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition"
                      >
                        <Plus className="w-3 h-3" /> Tambah Poin
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-2">4. Pendidikan</h2>
            {cv.educations.map((edu, idx) => (
              <div key={edu.id} className="space-y-2">
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => {
                    const updated = [...cv.educations];
                    updated[idx].institution = e.target.value;
                    setCv({ ...cv, educations: updated });
                  }}
                  placeholder="Nama Kampus / Sekolah"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const updated = [...cv.educations];
                      updated[idx].degree = e.target.value;
                      setCv({ ...cv, educations: updated });
                    }}
                    placeholder="Jurusan / Gelar"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                  <input
                    type="text"
                    value={edu.gpa}
                    onChange={(e) => {
                      const updated = [...cv.educations];
                      updated[idx].gpa = e.target.value;
                      setCv({ ...cv, educations: updated });
                    }}
                    placeholder="IPK / Nilai"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-2">5. Keahlian (Skills)</h2>
            <textarea
              rows={2}
              value={cv.skills}
              onChange={(e) => setCv({ ...cv, skills: e.target.value })}
              placeholder="Pisahkan dengan koma..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Format 100% ATS-Friendly (Siap ditautkan ke lamaran di Tracker)
          </div>

          <div
            id="ats-cv-preview"
            className="bg-white p-8 sm:p-10 rounded-xl border border-slate-200 shadow-sm text-slate-900 leading-relaxed"
          >
            <div className="border-b-2 border-slate-900 pb-3 mb-4">
              <h1 className="text-2xl font-bold uppercase tracking-wide">{cv.fullName}</h1>
              <p className="text-xs text-slate-700 mt-1">
                {cv.location} | {cv.phone} | {cv.email}
                {cv.linkedin ? ` | ${cv.linkedin}` : ''}
                {cv.portfolio ? ` | ${cv.portfolio}` : ''}
              </p>
            </div>

            {cv.summary && (
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-1.5">
                  Ringkasan Profesional
                </h2>
                <p className="text-xs text-slate-800">{cv.summary}</p>
              </div>
            )}

            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                Pengalaman Kerja & Proyek
              </h2>
              <div className="space-y-3">
                {cv.experiences.map((exp) => {
                  const style = listStyles[exp.id] || detectListStyle(exp.bullets);
                  const cleanLines = parseBulletPoints(exp.bullets).filter((l) => l.trim().length > 0);

                  return (
                    <div key={exp.id}>
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-bold">{exp.role || 'Posisi'}</span>
                        <span className="text-[11px] text-slate-600">{exp.period}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700">{exp.company}</p>
                      {cleanLines.length > 0 && (
                        style === 'number' ? (
                          <ol className="list-decimal pl-5 mt-1 space-y-0.5 text-xs text-slate-800">
                            {cleanLines.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ol>
                        ) : (
                          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-xs text-slate-800">
                            {cleanLines.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                Pendidikan
              </h2>
              {cv.educations.map((edu) => (
                <div key={edu.id} className="flex justify-between items-baseline">
                  <div>
                    <p className="text-xs font-bold">{edu.institution}</p>
                    <p className="text-xs text-slate-700">
                      {edu.degree} {edu.gpa ? `— IPK: ${edu.gpa}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-600">{edu.period}</span>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-1.5">
                Keahlian (Skills)
              </h2>
              <p className="text-xs text-slate-800">{cv.skills}</p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
