'use client';

import React, { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import PhotoCropperModal from '@/components/PhotoCropperModal';
import { createClient } from '@/lib/supabase/client';
import { DEMO_MASTER_PROFILE } from '@/lib/demoData';
import {
  User,
  Briefcase,
  GraduationCap,
  Award,
  Plus,
  Trash2,
  Save,
  Camera,
  CheckCircle2,
  ListPlus,
  Languages,
  Crop,
  AlertTriangle,
  Loader2,
  Lock,
} from 'lucide-react';

interface ExpItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

interface EduItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  gpa: string;
}

interface CertItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export default function MasterCareerProfilePage() {
  const supabase = createClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Photo & Cropper states
  const [photoUrl, setPhotoUrl] = useState('');
  const [rawPhotoForCrop, setRawPhotoForCrop] = useState('');
  const [cropModalOpen, setCropModalOpen] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState('');

  const [experiences, setExperiences] = useState<ExpItem[]>([
    {
      id: 'exp-1',
      role: '',
      company: '',
      period: '',
      description: '• ',
    },
  ]);

  const [educations, setEducations] = useState<EduItem[]>([
    {
      id: 'edu-1',
      institution: '',
      degree: '',
      period: '',
      gpa: '',
    },
  ]);

  const [certificates, setCertificates] = useState<CertItem[]>([]);

  // Translate confirmation modal states
  const [confirmTranslateLang, setConfirmTranslateLang] = useState<'id' | 'en' | null>(null);
  const [translatingMaster, setTranslatingMaster] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const normalizeExperiences = (raw: unknown): ExpItem[] => {
    if (!Array.isArray(raw) || raw.length === 0) return [];
    return raw.map((item: unknown, idx: number) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const descVal = obj.description ?? obj.achievements ?? obj.details ?? '';
      return {
        id: String(obj.id || `exp-${Date.now()}-${idx}`),
        role: String(obj.role || obj.position || obj.title || ''),
        company: String(obj.company || obj.organization || ''),
        period: String(obj.period || obj.duration || ''),
        description: Array.isArray(descVal) ? descVal.join('\n') : String(descVal || ''),
      };
    });
  };

  const normalizeEducations = (raw: unknown): EduItem[] => {
    if (!Array.isArray(raw) || raw.length === 0) return [];
    return raw.map((item: unknown, idx: number) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: String(obj.id || `edu-${Date.now()}-${idx}`),
        institution: String(obj.institution || obj.school || obj.university || ''),
        degree: String(obj.degree || obj.major || ''),
        period: String(obj.period || obj.year || ''),
        gpa: String(obj.gpa || ''),
      };
    });
  };

  const hydrateProfile = (p: Record<string, unknown>) => {
    if (p.photoUrl || p.photo_url) setPhotoUrl(String(p.photoUrl || p.photo_url));
    if (p.fullName || p.full_name) setFullName(String(p.fullName || p.full_name));
    if (p.headline !== undefined) setHeadline(String(p.headline || ''));
    if (p.phone !== undefined) setPhone(String(p.phone || ''));
    if (p.email !== undefined) setEmail(String(p.email || ''));
    if (p.linkedin !== undefined) setLinkedin(String(p.linkedin || ''));
    if (p.location !== undefined) setLocation(String(p.location || ''));
    if (p.summary !== undefined) setSummary(String(p.summary || ''));

    if (Array.isArray(p.skills)) {
      setSkills(p.skills.join('\n'));
    } else if (typeof p.skills === 'string') {
      setSkills(p.skills);
    }

    const normExps = normalizeExperiences(p.experiences);
    if (normExps.length > 0) setExperiences(normExps);

    const normEdus = normalizeEducations(p.educations);
    if (normEdus.length > 0) setEducations(normEdus);

    if (Array.isArray(p.certificates)) {
      setCertificates(
        p.certificates.map((c: unknown, idx: number) => {
          const obj = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
          return {
            id: String(obj.id || `cert-${Date.now()}-${idx}`),
            name: String(obj.name || ''),
            issuer: String(obj.issuer || ''),
            year: String(obj.year || ''),
          };
        })
      );
    }
  };

  useEffect(() => {
    async function loadProfile() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setIsDemoMode(true);
        localStorage.removeItem('kerjakita_master_profile');
        hydrateProfile(DEMO_MASTER_PROFILE);
        return;
      }

      setIsDemoMode(false);
      setUserId(userData.user.id);
      const local = localStorage.getItem('kerjakita_master_profile');
      if (local) {
        try {
          hydrateProfile(JSON.parse(local));
        } catch {
          // ignore
        }
      }

      const { data } = await supabase
        .from('career_profiles')
        .select('*')
        .eq('user_id', userData.user.id)
        .single();
      if (data) {
        hydrateProfile(data);
      }
    }
    loadProfile();
  }, [supabase]);

  const addBulletPoint = (expId: string) => {
    const NL = String.fromCharCode(10);
    setExperiences((prev) =>
      prev.map((item) => {
        if (item.id !== expId) return item;
        const current = String(item.description || '').trim();
        const nextText = current ? `${current}${NL}• ` : '• ';
        return { ...item, description: nextText };
      })
    );
  };

  const handlePhotoFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawPhotoForCrop(String(reader.result || ''));
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenReCrop = () => {
    if (!photoUrl) return;
    setRawPhotoForCrop(photoUrl);
    setCropModalOpen(true);
  };

  const handleExecuteMasterTranslate = async () => {
    if (!confirmTranslateLang || translatingMaster) return;
    const targetLang = confirmTranslateLang;
    setTranslatingMaster(true);
    try {
      const currentPayload = {
        headline,
        location,
        summary,
        skills,
        experiences: normalizeExperiences(experiences),
        educations: normalizeEducations(educations),
        certificates,
      };

      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'translate_cv',
          payload: { targetLang, cvData: currentPayload },
        }),
      });
      const data = await res.json();
      if (data.translated) {
        hydrateProfile(data.translated);
        showToast(
          targetLang === 'en'
            ? 'Seluruh isi Master Profile berhasil diterjemahkan ke Bahasa Inggris! Klik Simpan untuk mempermanenkan.'
            : 'Seluruh isi Master Profile berhasil diterjemahkan ke Bahasa Indonesia! Klik Simpan untuk mempermanenkan.'
        );
      } else {
        showToast(data.error || 'Gagal menerjemahkan Master Profile.');
      }
    } catch {
      showToast('Terjadi kesalahan saat menerjemahkan.');
    } finally {
      setTranslatingMaster(false);
      setConfirmTranslateLang(null);
    }
  };

  const handleSave = async () => {
    if (isDemoMode) return;
    setSaving(true);
    try {
      const payload = {
        photoUrl,
        fullName,
        headline,
        phone,
        email,
        linkedin,
        location,
        summary,
        skills,
        experiences: normalizeExperiences(experiences),
        educations: normalizeEducations(educations),
        certificates,
      };

      localStorage.setItem('kerjakita_master_profile', JSON.stringify(payload));

      if (userId) {
        await supabase.from('career_profiles').upsert(
          {
            user_id: userId,
            full_name: fullName,
            headline,
            phone,
            email,
            linkedin,
            location,
            summary,
            skills,
            experiences: payload.experiences,
            educations: payload.educations,
            photo_url: photoUrl,
          },
          { onConflict: 'user_id' }
        );
      }
      showToast('Master Career Profile berhasil disimpan!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        {/* Header */}
        <div className="sticky top-3 z-20 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-indigo-100 bg-white/95 p-5 shadow-sm backdrop-blur-md">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Master Career Profile</h1>
            <p className="mt-1 text-xs text-slate-500">
              Satu sumber data utama yang otomatis dapat ditarik ke berbagai versi CV di CV Builder.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Translate Master Data with Confirmation */}
            <div
              title={isDemoMode ? 'Login untuk menggunakan fitur Translate AI' : undefined}
              className={`flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 ${
                isDemoMode ? 'pointer-events-none opacity-45' : ''
              }`}
            >
              <Languages className="ml-2 h-3.5 w-3.5 text-slate-500" />
              <span className="px-1 text-[11px] font-medium text-slate-500">Translate Isi:</span>
              <button
                type="button"
                disabled={isDemoMode}
                onClick={() => setConfirmTranslateLang('id')}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs hover:bg-indigo-50 hover:text-indigo-600"
              >
                → ID
              </button>
              <button
                type="button"
                disabled={isDemoMode}
                onClick={() => setConfirmTranslateLang('en')}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs hover:bg-indigo-50 hover:text-indigo-600"
              >
                → EN
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || isDemoMode}
              title={isDemoMode ? 'Login untuk menyimpan Master Profile' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm ${
                isDemoMode
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60'
              }`}
            >
              {isDemoMode ? <Lock className="h-3.5 w-3.5" /> : <Save className="h-4 w-4" />}
              {isDemoMode ? 'Login untuk Menyimpan' : saving ? 'Menyimpan...' : 'Simpan Master Profile'}
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {toastMsg}
          </div>
        )}

        {/* Section 1: Data Pribadi & Foto */}
        <section className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">1. Identitas & Kontak Utama</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Foto Profil"
                className="h-20 w-20 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                <Camera className="h-6 w-6" />
              </div>
            )}
            <div className="space-y-1.5">
              <div className={`flex flex-wrap items-center gap-2 ${isDemoMode ? 'pointer-events-none opacity-45' : ''}`}>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Camera className="h-3.5 w-3.5 text-indigo-600" />
                  {photoUrl ? 'Ganti Foto' : 'Unggah Foto CV (Opsional)'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isDemoMode}
                    onChange={handlePhotoFileSelected}
                    className="hidden"
                  />
                </label>

                {photoUrl && (
                  <button
                    type="button"
                    onClick={handleOpenReCrop}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Crop className="h-3.5 w-3.5" /> Sesuaikan Bingkai
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Anda dapat menggeser & mengatur zoom foto agar pas di tengah bingkai sebelum disimpan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nama Lengkap</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Raihan Pratama"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Headline / Target Posisi
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Contoh: Data Analyst | IT Support Specialist"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                No. WhatsApp / HP
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                LinkedIn / Portfolio URL
              </label>
              <input
                type="text"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="linkedin.com/in/username"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Domisili</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Depok, Jawa Barat"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ringkasan Profesional (Summary)
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Tuliskan ringkasan pengalaman, keahlian utama, dan pencapaian terukur Anda..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed"
            />
          </div>
        </section>

        {/* Section 2: Pengalaman Kerja */}
        <section className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-extrabold text-slate-900">2. Riwayat Pengalaman Kerja</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setExperiences((prev) => [
                  ...prev,
                  {
                    id: `exp-${Date.now()}`,
                    role: '',
                    company: '',
                    period: '',
                    description: '• ',
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Pengalaman
            </button>
          </div>

          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <div
                key={exp.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Pengalaman #{idx + 1}</span>
                  {experiences.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExperiences((prev) => prev.filter((item) => item.id !== exp.id))
                      }
                      className="text-xs font-medium text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      setExperiences((prev) =>
                        prev.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x))
                      )
                    }
                    placeholder="Posisi / Jabatan"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) =>
                      setExperiences((prev) =>
                        prev.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x))
                      )
                    }
                    placeholder="Nama Perusahaan"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) =>
                      setExperiences((prev) =>
                        prev.map((x) => (x.id === exp.id ? { ...x, period: e.target.value } : x))
                      )
                    }
                    placeholder="Contoh: 01/2024 - Sekarang"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Deskripsi & Pencapaian (Gunakan bullet point)
                    </label>
                    <button
                      type="button"
                      onClick={() => addBulletPoint(exp.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100"
                    >
                      <ListPlus className="h-3.5 w-3.5" /> + Tambahkan Point
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={exp.description || ''}
                    onChange={(e) =>
                      setExperiences((prev) =>
                        prev.map((x) =>
                          x.id === exp.id ? { ...x, description: e.target.value } : x
                        )
                      )
                    }
                    placeholder="• Mengelola database sehingga meningkatkan performa query sebesar 25%..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Pendidikan */}
        <section className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-extrabold text-slate-900">3. Pendidikan</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setEducations((prev) => [
                  ...prev,
                  {
                    id: `edu-${Date.now()}`,
                    institution: '',
                    degree: '',
                    period: '',
                    gpa: '',
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Pendidikan
            </button>
          </div>

          <div className="space-y-3">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) =>
                    setEducations((prev) =>
                      prev.map((x) => (x.id === edu.id ? { ...x, institution: e.target.value } : x))
                    )
                  }
                  placeholder="Nama Universitas / Sekolah"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) =>
                    setEducations((prev) =>
                      prev.map((x) => (x.id === edu.id ? { ...x, degree: e.target.value } : x))
                    )
                  }
                  placeholder="Gelar & Jurusan (Contoh: S1 Teknik Informatika)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={edu.period}
                  onChange={(e) =>
                    setEducations((prev) =>
                      prev.map((x) => (x.id === edu.id ? { ...x, period: e.target.value } : x))
                    )
                  }
                  placeholder="2020 - 2024"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  value={edu.gpa}
                  onChange={(e) =>
                    setEducations((prev) =>
                      prev.map((x) => (x.id === edu.id ? { ...x, gpa: e.target.value } : x))
                    )
                  }
                  placeholder="IPK"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Keahlian & Sertifikasi */}
        <section className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">4. Keahlian & Sertifikasi</h2>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Daftar Keahlian (Tekan Enter untuk baris kategori baru di CV)
            </label>
            <textarea
              rows={4}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder={`Data & Analytics: SQL, Python, Excel\nTools: Git, JIRA, Docker`}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed"
            />
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Sertifikasi (Opsional)</span>
              <button
                type="button"
                onClick={() =>
                  setCertificates((prev) => [
                    ...prev,
                    { id: `cert-${Date.now()}`, name: '', issuer: '', year: '' },
                  ])
                }
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                + Tambah Sertifikat
              </button>
            </div>
            {certificates.map((cert) => (
              <div key={cert.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) =>
                    setCertificates((prev) =>
                      prev.map((x) => (x.id === cert.id ? { ...x, name: e.target.value } : x))
                    )
                  }
                  placeholder="Nama Sertifikat"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-6"
                />
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) =>
                    setCertificates((prev) =>
                      prev.map((x) => (x.id === cert.id ? { ...x, issuer: e.target.value } : x))
                    )
                  }
                  placeholder="Penerbit"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={cert.year}
                  onChange={(e) =>
                    setCertificates((prev) =>
                      prev.map((x) => (x.id === cert.id ? { ...x, year: e.target.value } : x))
                    )
                  }
                  placeholder="Tahun"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-2"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal Konfirmasi Translate Master Data */}
      {confirmTranslateLang && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Konfirmasi Terjemahkan Master Data
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Seluruh teks pada <strong>Master Career Profile</strong> (Headline, Ringkasan,
                  Pengalaman Kerja, Pendidikan, Keahlian & Sertifikasi) akan diterjemahkan ke{' '}
                  <strong>
                    {confirmTranslateLang === 'en' ? 'Bahasa Inggris (EN)' : 'Bahasa Indonesia (ID)'}
                  </strong>
                  . Lanjutkan?
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={translatingMaster}
                onClick={() => setConfirmTranslateLang(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={translatingMaster}
                onClick={handleExecuteMasterTranslate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {translatingMaster && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {translatingMaster ? 'Menerjemahkan...' : 'Ya, Terjemahkan Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Crop & Pan Foto */}
      <PhotoCropperModal
        isOpen={cropModalOpen}
        imageSrc={rawPhotoForCrop}
        initialShape="circle"
        onClose={() => setCropModalOpen(false)}
        onConfirm={(croppedUrl) => {
          setPhotoUrl(croppedUrl);
          setCropModalOpen(false);
          showToast('Bingkai foto berhasil disesuaikan!');
        }}
      />
    </AppShell>
  );
}
