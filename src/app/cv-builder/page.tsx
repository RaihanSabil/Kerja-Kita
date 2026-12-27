'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Printer, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  gpa: string;
}

interface CVData {
  fullName: string;
  phone: string;
  email: string;
  linkedin: string;
  location: string;
  summary: string;
  experiences: Experience[];
  educations: Education[];
  skills: string;
}

const initialCVData: CVData = {
  fullName: '',
  phone: '',
  email: '',
  linkedin: '',
  location: '',
  summary: '',
  experiences: [
    {
      id: '1',
      role: '',
      company: '',
      period: '',
      bullets: '',
    },
  ],
  educations: [
    {
      id: '1',
      degree: '',
      institution: '',
      period: '',
      gpa: '',
    },
  ],
  skills: '',
};

export default function CVBuilderPage() {
  const [cv, setCv] = useState<CVData>(initialCVData);

  const handleBasicChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCv((prev) => ({ ...prev, [name]: value }));
  };

  const addExperience = () => {
    setCv((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: Date.now().toString(),
          role: '',
          company: '',
          period: '',
          bullets: '',
        },
      ],
    }));
  };

  const removeExperience = (id: string) => {
    setCv((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== id),
    }));
  };

  const handleExperienceChange = (
    id: string,
    field: keyof Experience,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const addEducation = () => {
    setCv((prev) => ({
      ...prev,
      educations: [
        ...prev.educations,
        {
          id: Date.now().toString(),
          degree: '',
          institution: '',
          period: '',
          gpa: '',
        },
      ],
    }));
  };

  const removeEducation = (id: string) => {
    setCv((prev) => ({
      ...prev,
      educations: prev.educations.filter((edu) => edu.id !== id),
    }));
  };

  const handleEducationChange = (
    id: string,
    field: keyof Education,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      educations: prev.educations.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header Navigasi (Disembunyikan saat Print) */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-4 print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Tracker
            </Link>
            <h1 className="text-lg font-bold text-slate-900">
              CV Builder ATS-Friendly
            </h1>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            Simpan sebagai PDF / Cetak
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 p-6 lg:grid-cols-2 print:block print:p-0">
        {/* KOLOM KIRI: FORMULIR INPUT */}
        <div className="space-y-6 print:hidden">
          {/* 1. Informasi Pribadi */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              1. Informasi Pribadi & Kontak
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Gunakan nama lengkap asli dan kontak aktif yang mudah dihubungi HRD.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={cv.fullName}
                  onChange={handleBasicChange}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  name="phone"
                  value={cv.phone}
                  onChange={handleBasicChange}
                  placeholder="Contoh: 0812-3456-7890"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Profesional
                </label>
                <input
                  type="email"
                  name="email"
                  value={cv.email}
                  onChange={handleBasicChange}
                  placeholder="Contoh: budi.santoso@email.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tautan LinkedIn / Portofolio
                </label>
                <input
                  type="text"
                  name="linkedin"
                  value={cv.linkedin}
                  onChange={handleBasicChange}
                  placeholder="Contoh: linkedin.com/in/budisantoso"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Domisili (Kota, Provinsi)
                </label>
                <input
                  type="text"
                  name="location"
                  value={cv.location}
                  onChange={handleBasicChange}
                  placeholder="Contoh: Jakarta Selatan, DKI Jakarta"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Ringkasan Profesional */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              2. Ringkasan Profesional (Summary)
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Tulis 2–3 kalimat singkat mengenai latar belakang, keahlian utama, dan pencapaian/tujuan karier Anda.
            </p>
            <textarea
              name="summary"
              rows={3}
              value={cv.summary}
              onChange={handleBasicChange}
              placeholder="Contoh: Lulusan Sistem Informasi dengan pengalaman magang 6 bulan di bidang analisis data. Terampil mengolah data menggunakan SQL dan Python untuk mendukung keputusan bisnis..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </section>

          {/* 3. Pengalaman Kerja / Magang / Organisasi */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. Pengalaman Kerja / Magang
                </h2>
                <p className="text-xs text-slate-500">
                  Urutkan dari pengalaman terbaru. Gunakan poin-poin pencapaian terukur (angka/persentase).
                </p>
              </div>
              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>

            <div className="space-y-6">
              {cv.experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className="relative rounded-lg border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pengalaman #{index + 1}
                    </span>
                    {cv.experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Hapus pengalaman ini"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Posisi / Jabatan
                      </label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) =>
                          handleExperienceChange(exp.id, 'role', e.target.value)
                        }
                        placeholder="Contoh: Data Analyst Intern"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nama Perusahaan / Instansi
                      </label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          handleExperienceChange(
                            exp.id,
                            'company',
                            e.target.value
                          )
                        }
                        placeholder="Contoh: PT Maju Bersama"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Periode Kerja (Bulan Tahun – Bulan Tahun)
                      </label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) =>
                          handleExperienceChange(
                            exp.id,
                            'period',
                            e.target.value
                          )
                        }
                        placeholder="Contoh: Jan 2026 – Apr 2026 atau Mei 2026 – Sekarang"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Deskripsi Tugas & Pencapaian (Pisahkan tiap poin dengan Enter)
                      </label>
                      <textarea
                        rows={4}
                        value={exp.bullets}
                        onChange={(e) =>
                          handleExperienceChange(
                            exp.id,
                            'bullets',
                            e.target.value
                          )
                        }
                        placeholder={
                          'Contoh:\n• Mengolah 10.000+ baris data penjualan mingguan menggunakan Excel dan SQL.\n• Membuat laporan visualisasi yang mempercepat evaluasi tim sebesar 20%.'
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Pendidikan */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  4. Riwayat Pendidikan
                </h2>
                <p className="text-xs text-slate-500">
                  Cantumkan pendidikan terakhir (Sarjana, Diploma, atau SMA/SMK).
                </p>
              </div>
              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>

            <div className="space-y-4">
              {cv.educations.map((edu, index) => (
                <div
                  key={edu.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pendidikan #{index + 1}
                    </span>
                    {cv.educations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Hapus pendidikan ini"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Jenjang & Jurusan
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          handleEducationChange(edu.id, 'degree', e.target.value)
                        }
                        placeholder="Contoh: S1 Teknik Informatika"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nama Universitas / Sekolah
                      </label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          handleEducationChange(
                            edu.id,
                            'institution',
                            e.target.value
                          )
                        }
                        placeholder="Contoh: Universitas Indonesia"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tahun Masuk – Tahun Lulus
                      </label>
                      <input
                        type="text"
                        value={edu.period}
                        onChange={(e) =>
                          handleEducationChange(edu.id, 'period', e.target.value)
                        }
                        placeholder="Contoh: 2022 – 2026"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        IPK / Nilai Akhir (Opsional)
                      </label>
                      <input
                        type="text"
                        value={edu.gpa}
                        onChange={(e) =>
                          handleEducationChange(edu.id, 'gpa', e.target.value)
                        }
                        placeholder="Contoh: IPK 3.75 / 4.00"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Keahlian (Skills) */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-base font-bold text-slate-900">
              5. Keahlian & Perangkat Lunak (Skills)
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Pisahkan setiap keahlian dengan tanda koma (,). Sesuaikan kata kunci dengan lowongan yang dilamar.
            </p>
            <textarea
              name="skills"
              rows={3}
              value={cv.skills}
              onChange={handleBasicChange}
              placeholder="Contoh: Microsoft Excel, SQL, Python, Tableau, Analisis Data, Manajemen Proyek, Bahasa Inggris (Aktif)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </section>
        </div>

        {/* KOLOM KANAN: PRATINJAU DOKUMEN CV ATS (FORMAT A4) */}
        <div className="print:w-full">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-8 shadow-md print:static print:border-none print:p-0 print:shadow-none">
            <div className="mx-auto max-w-[210mm] font-serif text-black">
              {/* Header CV */}
              <div className="border-b-2 border-black pb-3 text-center">
                <h1 className="text-2xl font-bold uppercase tracking-wide">
                  {cv.fullName || 'NAMA LENGKAP ANDA'}
                </h1>
                <p className="mt-1 text-xs text-slate-800">
                  {[cv.location, cv.phone, cv.email, cv.linkedin]
                    .filter(Boolean)
                    .join(' | ') ||
                    'Domisili | Nomor Telepon | Email | LinkedIn'}
                </p>
              </div>

              {/* Ringkasan */}
              {cv.summary && (
                <div className="mt-4">
                  <h2 className="border-b border-black text-xs font-bold uppercase tracking-wider">
                    Ringkasan Profesional
                  </h2>
                  <p className="mt-1.5 text-justify text-xs leading-relaxed">
                    {cv.summary}
                  </p>
                </div>
              )}

              {/* Pengalaman */}
              {cv.experiences.some(
                (e) => e.role || e.company || e.period || e.bullets
              ) && (
                <div className="mt-4">
                  <h2 className="border-b border-black text-xs font-bold uppercase tracking-wider">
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
                            <div className="text-xs italic">{exp.company}</div>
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

              {/* Pendidikan */}
              {cv.educations.some(
                (e) => e.degree || e.institution || e.period
              ) && (
                <div className="mt-4">
                  <h2 className="border-b border-black text-xs font-bold uppercase tracking-wider">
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

              {/* Keahlian */}
              {cv.skills && (
                <div className="mt-4">
                  <h2 className="border-b border-black text-xs font-bold uppercase tracking-wider">
                    Keahlian
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed">{cv.skills}</p>
                </div>
              )}

              {/* Panduan Kosong Awal */}
              {!cv.fullName &&
                !cv.summary &&
                !cv.skills &&
                !cv.experiences.some((e) => e.role || e.company) &&
                !cv.educations.some((e) => e.degree || e.institution) && (
                  <div className="mt-12 rounded-lg border border-dashed border-slate-300 p-8 text-center font-sans text-xs text-slate-400 print:hidden">
                    Pratinjau CV ATS Anda akan muncul secara otomatis di sini saat Anda mulai mengisi formulir di sebelah kiri.
                  </div>
                )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
