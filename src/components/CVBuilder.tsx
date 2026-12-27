'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Printer,
  Sparkles,
  FolderOpen,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  MasterCareerProfile,
  EMPTY_MASTER_PROFILE,
  SavedCVVersion,
} from '@/types/career';

const MASTER_STORAGE_KEY = 'kerjakita_master_profile';
const SAVED_CVS_STORAGE_KEY = 'kerjakita_saved_cvs';

export default function CVBuilder() {
  const supabase = createClient();
  const [cv, setCv] = useState<MasterCareerProfile>(EMPTY_MASTER_PROFILE);
  const [cvTitle, setCvTitle] = useState('CV Utama');
  const [targetRole, setTargetRole] = useState('');
  const [savedVersions, setSavedVersions] = useState<SavedCVVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    async function initData() {
      const { data: userData } = await supabase.auth.getUser();
      const localCvs = localStorage.getItem(SAVED_CVS_STORAGE_KEY);
      if (localCvs) {
        setSavedVersions(JSON.parse(localCvs));
      }

      if (userData.user) {
        setUserId(userData.user.id);
        const { data: cvsData } = await supabase
          .from('cvs')
          .select('*')
          .eq('user_id', userData.user.id)
          .order('updated_at', { ascending: false });

        if (cvsData && cvsData.length > 0) {
          const mapped: SavedCVVersion[] = cvsData.map((item) => ({
            id: item.id,
            title: item.title,
            targetRole: item.target_role || '',
            content: { ...EMPTY_MASTER_PROFILE, ...(item.content || {}) },
            updatedAt: item.updated_at,
          }));
          setSavedVersions(mapped);
        }
      }
    }
    initData();
  }, [supabase]);

  // Tarik data langsung dari Master Career Profile
  const handleImportFromMaster = async () => {
    if (userId) {
      const { data } = await supabase
        .from('career_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (data) {
        setCv({
          fullName: data.full_name || '',
          headline: data.headline || '',
          phone: data.phone || '',
          email: data.email || '',
          linkedin: data.linkedin || '',
          portfolioUrl: data.portfolio_url || '',
          location: data.location || '',
          summary: data.summary || '',
          experiences:
            Array.isArray(data.experiences) && data.experiences.length > 0
              ? data.experiences
              : EMPTY_MASTER_PROFILE.experiences,
          educations:
            Array.isArray(data.educations) && data.educations.length > 0
              ? data.educations
              : EMPTY_MASTER_PROFILE.educations,
          projects: Array.isArray(data.projects) ? data.projects : [],
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          skills: data.skills || '',
        });
        showToast('Data berhasil ditarik dari Master Career Profile!');
        return;
      }
    }

    const localMaster = localStorage.getItem(MASTER_STORAGE_KEY);
    if (localMaster) {
      setCv({ ...EMPTY_MASTER_PROFILE, ...JSON.parse(localMaster) });
      showToast('Data berhasil ditarik dari Master Career Profile!');
    } else {
      showToast('Master Career Profile masih kosong. Silakan isi di menu Master Profile.');
    }
  };

  // Simpan sebagai Versi CV (Multi-Versi per Posisi)
  const handleSaveVersion = async () => {
    const versionTitle = cvTitle.trim() || 'CV Tanpa Judul';
    const newVersion: SavedCVVersion = {
      id: selectedVersionId || Date.now().toString(),
      title: versionTitle,
      targetRole: targetRole.trim(),
      content: cv,
      updatedAt: new Date().toISOString(),
    };

    const nextList = [
      newVersion,
      ...savedVersions.filter((v) => v.id !== newVersion.id),
    ];
    setSavedVersions(nextList);
    setSelectedVersionId(newVersion.id);
    localStorage.setItem(SAVED_CVS_STORAGE_KEY, JSON.stringify(nextList));

    if (userId) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        newVersion.id
      );
      if (isUuid) {
        await supabase
          .from('cvs')
          .update({
            title: versionTitle,
            target_role: targetRole.trim(),
            content: cv,
            updated_at: new Date().toISOString(),
          })
          .eq('id', newVersion.id);
      } else {
        const { data: inserted } = await supabase
          .from('cvs')
          .insert({
            user_id: userId,
            title: versionTitle,
            target_role: targetRole.trim(),
            content: cv,
          })
          .select()
          .single();

        if (inserted) {
          setSelectedVersionId(inserted.id);
        }
      }
    }

    showToast(`Versi "${versionTitle}" berhasil disimpan!`);
  };

  const handleSelectVersion = (id: string) => {
    setSelectedVersionId(id);
    if (!id) {
      setCv(EMPTY_MASTER_PROFILE);
      setCvTitle('CV Baru');
      setTargetRole('');
      return;
    }
    const found = savedVersions.find((v) => v.id === id);
    if (found) {
      setCv({ ...EMPTY_MASTER_PROFILE, ...found.content });
      setCvTitle(found.title);
      setTargetRole(found.targetRole);
      showToast(`Memuat versi "${found.title}"`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full text-slate-900">
      {/* Header & Toolbar Multi-Versi */}
      <div className="mb-6 flex flex-col justify-between gap-4 xl:flex-row xl:items-center print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            CV Builder ATS-Friendly
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tarik data dari Master Profile dan kelola beberapa versi CV untuk posisi berbeda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleImportFromMaster}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Sparkles className="h-4 w-4" />
            Tarik dari Master Profile
          </button>

          <button
            type="button"
            onClick={handleSaveVersion}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Save className="h-4 w-4 text-indigo-600" />
            Simpan Versi CV
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Printer className="h-4 w-4" />
            Simpan PDF / Cetak
          </button>
        </div>
      </div>

      {/* Bar Manajemen Versi CV */}
      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3 print:hidden">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <FolderOpen className="h-3.5 w-3.5 text-indigo-600" /> Pilih / Buat Versi CV
          </label>
          <select
            value={selectedVersionId}
            onChange={(e) => handleSelectVersion(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">+ Buat Draft CV Baru</option>
            {savedVersions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title} {v.targetRole ? `(${v.targetRole})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Nama Versi CV
          </label>
          <input
            type="text"
            value={cvTitle}
            onChange={(e) => setCvTitle(e.target.value)}
            placeholder="Misal: CV Data Analyst 2026"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Target Posisi (Opsional)
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Misal: QA Engineer / Data Analyst"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {toastMsg && (
        <div className="mb-6 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 print:hidden">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toastMsg}
          </span>
          <Link href="/career-profile" className="font-bold underline">
            Kelola Master Profile →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2 print:block">
        {/* KOLOM KIRI: FORMULIR INPUT */}
        <div className="space-y-6 print:hidden">
          {/* 1. Informasi Pribadi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              1. Informasi Pribadi & Kontak
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Gunakan nama lengkap asli dan kontak aktif yang mudah dihubungi HRD.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={cv.fullName}
                  onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  value={cv.phone}
                  onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                  placeholder="Contoh: 0812-3456-7890"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Profesional
                </label>
                <input
                  type="email"
                  value={cv.email}
                  onChange={(e) => setCv({ ...cv, email: e.target.value })}
                  placeholder="Contoh: budi.santoso@email.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tautan LinkedIn / Portofolio
                </label>
                <input
                  type="text"
                  value={cv.linkedin}
                  onChange={(e) => setCv({ ...cv, linkedin: e.target.value })}
                  placeholder="Contoh: linkedin.com/in/budisantoso"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Domisili (Kota, Provinsi)
                </label>
                <input
                  type="text"
                  value={cv.location}
                  onChange={(e) => setCv({ ...cv, location: e.target.value })}
                  placeholder="Contoh: Jakarta Selatan, DKI Jakarta"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Ringkasan Profesional */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              2. Ringkasan Profesional (Summary)
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Sesuaikan 2–3 kalimat ringkasan ini dengan posisi yang sedang dilamar.
            </p>
            <textarea
              rows={3}
              value={cv.summary}
              onChange={(e) => setCv({ ...cv, summary: e.target.value })}
              placeholder="Contoh: Lulusan Sistem Informasi dengan pengalaman magang 6 bulan di bidang analisis data..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </section>

          {/* 3. Pengalaman Kerja / Magang */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. Pengalaman Kerja / Magang
                </h2>
                <p className="text-xs text-slate-500">
                  Urutkan dari pengalaman terbaru dengan pencapaian terukur.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCv({
                    ...cv,
                    experiences: [
                      ...cv.experiences,
                      { id: Date.now().toString(), role: '', company: '', period: '', bullets: '' },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>

            <div className="space-y-5">
              {cv.experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pengalaman #{index + 1}
                    </span>
                    {cv.experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCv({
                            ...cv,
                            experiences: cv.experiences.filter((x) => x.id !== exp.id),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          experiences: cv.experiences.map((x) =>
                            x.id === exp.id ? { ...x, role: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Posisi / Jabatan"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          experiences: cv.experiences.map((x) =>
                            x.id === exp.id ? { ...x, company: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Nama Perusahaan"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          experiences: cv.experiences.map((x) =>
                            x.id === exp.id ? { ...x, period: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Periode Kerja (Jan 2026 – Apr 2026)"
                      className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <textarea
                      rows={4}
                      value={exp.bullets}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          experiences: cv.experiences.map((x) =>
                            x.id === exp.id ? { ...x, bullets: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Deskripsi tugas & pencapaian (pisahkan tiap poin dengan Enter)..."
                      className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Riwayat Pendidikan */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  4. Riwayat Pendidikan
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCv({
                    ...cv,
                    educations: [
                      ...cv.educations,
                      { id: Date.now().toString(), degree: '', institution: '', period: '', gpa: '' },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>

            <div className="space-y-4">
              {cv.educations.map((edu, index) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pendidikan #{index + 1}
                    </span>
                    {cv.educations.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCv({
                            ...cv,
                            educations: cv.educations.filter((x) => x.id !== edu.id),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          educations: cv.educations.map((x) =>
                            x.id === edu.id ? { ...x, degree: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Jenjang & Jurusan (S1 Teknik Informatika)"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          educations: cv.educations.map((x) =>
                            x.id === edu.id ? { ...x, institution: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Nama Universitas / Sekolah"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          educations: cv.educations.map((x) =>
                            x.id === edu.id ? { ...x, period: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Tahun Masuk – Lulus (2022 – 2026)"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={edu.gpa}
                      onChange={(e) =>
                        setCv({
                          ...cv,
                          educations: cv.educations.map((x) =>
                            x.id === edu.id ? { ...x, gpa: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="IPK / Nilai Akhir (Opsional)"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Proyek (Jika ada dari Master Profile) */}
          {cv.projects && cv.projects.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">5. Proyek Pilihan</h2>
                <button
                  type="button"
                  onClick={() => setCv({ ...cv, projects: [] })}
                  className="text-xs font-medium text-red-500 hover:underline"
                >
                  Hapus Bagian Proyek
                </button>
              </div>
              <div className="space-y-3">
                {cv.projects.map((proj) => (
                  <div key={proj.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
                    <p className="font-bold text-slate-800">{proj.name} {proj.role ? `— ${proj.role}` : ''}</p>
                    <p className="mt-1 text-slate-600">{proj.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 6. Keahlian */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              Keahlian & Perangkat Lunak (Skills)
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Pisahkan setiap keahlian dengan tanda koma (,).
            </p>
            <textarea
              rows={3}
              value={cv.skills}
              onChange={(e) => setCv({ ...cv, skills: e.target.value })}
              placeholder="Contoh: Microsoft Excel, SQL, Python, Tableau, Analisis Data"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </section>
        </div>

        {/* KOLOM KANAN: PRATINJAU DOKUMEN CV ATS */}
        <div className="print:w-full">
          <div className="sticky top-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm print:static print:border-none print:p-0 print:shadow-none">
            <div className="mx-auto max-w-[210mm] font-sans text-black">
              <div className="border-b-2 border-black pb-3 text-center">
                <h1 className="text-2xl font-bold uppercase tracking-wide">
                  {cv.fullName || 'NAMA LENGKAP ANDA'}
                </h1>
                <p className="mt-1 text-xs text-slate-700">
                  {[cv.location, cv.phone, cv.email, cv.linkedin]
                    .filter(Boolean)
                    .join(' | ') ||
                    'Domisili | Nomor Telepon | Email | LinkedIn'}
                </p>
              </div>

              {cv.summary && (
                <div className="mt-4">
                  <h2 className="border-b border-black pb-0.5 text-xs font-bold uppercase tracking-wider">
                    Ringkasan Profesional
                  </h2>
                  <p className="mt-1.5 text-justify text-xs leading-relaxed">
                    {cv.summary}
                  </p>
                </div>
              )}

              {cv.experiences.some(
                (e) => e.role || e.company || e.period || e.bullets
              ) && (
                <div className="mt-4">
                  <h2 className="border-b border-black pb-0.5 text-xs font-bold uppercase tracking-wider">
                    Pengalaman Kerja
                  </h2>
                  <div className="mt-2 space-y-3">
                    {cv.experiences.map((exp) => {
                      if (!exp.role && !exp.company && !exp.bullets) return null;
                      return (
                        <div key={exp.id}>
                          <div className="flex items-baseline justify-between text-xs font-bold">
                            <span>{exp.role}</span>
                            <span>{exp.period}</span>
                          </div>
                          {exp.company && (
                            <div className="text-xs font-medium text-slate-700">
                              {exp.company}
                            </div>
                          )}
                          {exp.bullets && (
                            <div className="mt-1 whitespace-pre-line text-xs leading-relaxed">
                              {exp.bullets}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {cv.projects && cv.projects.some((p) => p.name || p.description) && (
                <div className="mt-4">
                  <h2 className="border-b border-black pb-0.5 text-xs font-bold uppercase tracking-wider">
                    Proyek & Portofolio
                  </h2>
                  <div className="mt-2 space-y-2">
                    {cv.projects.map((proj) => {
                      if (!proj.name && !proj.description) return null;
                      return (
                        <div key={proj.id}>
                          <div className="flex items-baseline justify-between text-xs font-bold">
                            <span>
                              {proj.name}
                              {proj.role ? ` — ${proj.role}` : ''}
                            </span>
                            {proj.link && (
                              <span className="font-normal text-slate-600">{proj.link}</span>
                            )}
                          </div>
                          {proj.description && (
                            <p className="mt-0.5 text-xs leading-relaxed">{proj.description}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {cv.educations.some(
                (e) => e.degree || e.institution || e.period
              ) && (
                <div className="mt-4">
                  <h2 className="border-b border-black pb-0.5 text-xs font-bold uppercase tracking-wider">
                    Pendidikan
                  </h2>
                  <div className="mt-2 space-y-2">
                    {cv.educations.map((edu) => {
                      if (!edu.degree && !edu.institution) return null;
                      return (
                        <div key={edu.id}>
                          <div className="flex items-baseline justify-between text-xs font-bold">
                            <span>{edu.institution}</span>
                            <span>{edu.period}</span>
                          </div>
                          <div className="text-xs">
                            {edu.degree}
                            {edu.gpa ? ` — ${edu.gpa}` : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {cv.skills && (
                <div className="mt-4">
                  <h2 className="border-b border-black pb-0.5 text-xs font-bold uppercase tracking-wider">
                    Keahlian
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed">{cv.skills}</p>
                </div>
              )}

              {!cv.fullName &&
                !cv.summary &&
                !cv.skills &&
                !cv.experiences.some((e) => e.role || e.company) &&
                !cv.educations.some((e) => e.degree || e.institution) && (
                  <div className="mt-12 rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 print:hidden">
                    Pratinjau CV ATS Anda akan muncul secara otomatis di sini. Klik <strong>&quot;Tarik dari Master Profile&quot;</strong> atau isi formulir di sebelah kiri.
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
