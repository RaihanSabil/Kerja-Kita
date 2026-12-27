'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import {
  MasterCareerProfile,
  EMPTY_MASTER_PROFILE,
} from '@/types/career';
import {
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  FileText,
  FolderGit2,
  Award,
  Briefcase,
  GraduationCap,
  User,
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'kerjakita_master_profile';

export default function MasterCareerProfilePage() {
  const supabase = createClient();
  const [profile, setProfile] = useState<MasterCareerProfile>(EMPTY_MASTER_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        const local = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (local) {
          setProfile({ ...EMPTY_MASTER_PROFILE, ...JSON.parse(local) });
        }
        setLoading(false);
        return;
      }

      setUserId(userData.user.id);
      const { data } = await supabase
        .from('career_profiles')
        .select('*')
        .eq('user_id', userData.user.id)
        .single();

      if (data) {
        setProfile({
          fullName: data.full_name || '',
          headline: data.headline || '',
          phone: data.phone || '',
          email: data.email || userData.user.email || '',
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
      } else {
        const local = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (local) {
          setProfile({ ...EMPTY_MASTER_PROFILE, ...JSON.parse(local) });
        } else if (userData.user.email) {
          setProfile((prev) => ({ ...prev, email: userData.user!.email! }));
        }
      }
      setLoading(false);
    }
    loadProfile();
  }, [supabase]);

  const handleSave = async () => {
    setSaving(true);
    const updated = { ...profile, updatedAt: new Date().toISOString() };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));

    if (userId) {
      await supabase.from('career_profiles').upsert({
        user_id: userId,
        full_name: profile.fullName,
        headline: profile.headline,
        phone: profile.phone,
        email: profile.email,
        linkedin: profile.linkedin,
        portfolio_url: profile.portfolioUrl,
        location: profile.location,
        summary: profile.summary,
        experiences: profile.experiences,
        educations: profile.educations,
        projects: profile.projects,
        certifications: profile.certifications,
        skills: profile.skills,
        updated_at: new Date().toISOString(),
      });
    }

    setSaving(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3500);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
            Fondasi Data Ekosistem
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Master Career Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Isi riwayat karier Anda satu kali di sini. Data otomatis siap dipakai di CV Builder, ATS Checker, dan persiapan interview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/cv-builder"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-indigo-600" />
            Buka CV Builder
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan Master Profile'}
          </button>
        </div>
      </div>

      {savedToast && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Master Career Profile berhasil disimpan! Anda dapat langsung menarik data ini di menu CV Builder.
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          Memuat Master Career Profile...
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Identitas & Kontak */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <User className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Identitas & Kontak Utama
                </h2>
                <p className="text-xs text-slate-500">
                  Informasi dasar yang akan tampil di bagian atas setiap CV Anda.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Target Posisi / Headline Profesional
                </label>
                <input
                  type="text"
                  value={profile.headline}
                  onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                  placeholder="Contoh: Data Analyst | Business Intelligence"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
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
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  placeholder="Contoh: budi.santoso@email.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tautan LinkedIn
                </label>
                <input
                  type="text"
                  value={profile.linkedin}
                  onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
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
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  placeholder="Contoh: Depok, Jawa Barat"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ringkasan Profesional Baku (Master Summary)
                </label>
                <textarea
                  rows={3}
                  value={profile.summary}
                  onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
                  placeholder="Tuliskan ringkasan pengalaman utama, kompetensi inti, dan pencapaian terukur Anda..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Pengalaman Kerja & Magang */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Bank Pengalaman Kerja & Magang
                  </h2>
                  <p className="text-xs text-slate-500">
                    Catat seluruh pengalaman Anda. Anda bisa memilih mana yang ditampilkan di tiap versi CV.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    experiences: [
                      ...profile.experiences,
                      { id: Date.now().toString(), role: '', company: '', period: '', bullets: '' },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Pengalaman
              </button>
            </div>

            <div className="space-y-4">
              {profile.experiences.map((exp, idx) => (
                <div key={exp.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pengalaman #{idx + 1}
                    </span>
                    {profile.experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProfile({
                            ...profile,
                            experiences: profile.experiences.filter((x) => x.id !== exp.id),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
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
                        setProfile({
                          ...profile,
                          experiences: profile.experiences.map((x) =>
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
                        setProfile({
                          ...profile,
                          experiences: profile.experiences.map((x) =>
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
                        setProfile({
                          ...profile,
                          experiences: profile.experiences.map((x) =>
                            x.id === exp.id ? { ...x, period: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Periode (Jan 2025 – Sekarang)"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={exp.bullets}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          experiences: profile.experiences.map((x) =>
                            x.id === exp.id ? { ...x, bullets: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Poin pencapaian terukur (gunakan angka/persentase)..."
                      className="sm:col-span-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Pendidikan */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Riwayat Pendidikan</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    educations: [
                      ...profile.educations,
                      { id: Date.now().toString(), degree: '', institution: '', period: '', gpa: '' },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Pendidikan
              </button>
            </div>

            <div className="space-y-3">
              {profile.educations.map((edu) => (
                <div key={edu.id} className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-4">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        educations: profile.educations.map((x) =>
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
                      setProfile({
                        ...profile,
                        educations: profile.educations.map((x) =>
                          x.id === edu.id ? { ...x, institution: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Nama Kampus / Sekolah"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={edu.period}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        educations: profile.educations.map((x) =>
                          x.id === edu.id ? { ...x, period: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Tahun (2022 – 2026)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={edu.gpa}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          educations: profile.educations.map((x) =>
                            x.id === edu.id ? { ...x, gpa: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="IPK (Opsional)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    {profile.educations.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProfile({
                            ...profile,
                            educations: profile.educations.filter((x) => x.id !== edu.id),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Proyek & Portofolio */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <FolderGit2 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Proyek & Portofolio</h2>
                  <p className="text-xs text-slate-500">
                    Sangat berguna untuk melamar posisi teknis, produk, atau fresh graduate.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    projects: [
                      ...profile.projects,
                      { id: Date.now().toString(), name: '', role: '', period: '', link: '', description: '' },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Proyek
              </button>
            </div>

            {profile.projects.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                Belum ada proyek ditambahkan. Klik &quot;+ Tambah Proyek&quot; untuk mencatat karya atau studi kasus Anda.
              </p>
            ) : (
              <div className="space-y-3">
                {profile.projects.map((proj) => (
                  <div key={proj.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                    <div className="mb-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setProfile({
                            ...profile,
                            projects: profile.projects.filter((x) => x.id !== proj.id),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            projects: profile.projects.map((x) =>
                              x.id === proj.id ? { ...x, name: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Nama Proyek"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={proj.role}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            projects: profile.projects.map((x) =>
                              x.id === proj.id ? { ...x, role: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Peran / Tech Stack"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={proj.link}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            projects: profile.projects.map((x) =>
                              x.id === proj.id ? { ...x, link: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Link GitHub / Demo (Opsional)"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            projects: profile.projects.map((x) =>
                              x.id === proj.id ? { ...x, description: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Deskripsi singkat hasil dan dampak proyek..."
                        className="sm:col-span-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. Keahlian & Sertifikasi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Keahlian Utama (Master Skills)
                </h2>
                <p className="text-xs text-slate-500">
                  Pisahkan setiap keahlian dengan tanda koma (,).
                </p>
              </div>
            </div>
            <textarea
              rows={3}
              value={profile.skills}
              onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
              placeholder="Contoh: SQL, Python, Microsoft Excel, Quality Assurance, Automated Testing, JIRA, Git, Bahasa Inggris"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </section>
        </div>
      )}
    </AppShell>
  );
}
