'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import { CVData } from '@/types/database';
import { Printer, Plus, Trash2, Sparkles } from 'lucide-react';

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
        '• Menganalisis lebih dari 50.000 baris data operasional untuk mengidentifikasi pola efisiensi sebesar 14%.
• Membangun dashboard otomatis menggunakan Python dan SQL sehingga memangkas waktu pelaporan mingguan hingga 3 jam.',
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
  const [cv, setCv] = useState<CVData>(DEFAULT_CV);

  const handlePrintPDF = () => {
    window.print();
  };

  const addExperience = () => {
    setCv({
      ...cv,
      experiences: [
        ...cv.experiences,
        {
          id: crypto.randomUUID(),
          role: 'Posisi / Peran',
          company: 'Nama Perusahaan / Organisasi',
          period: 'Bulan Tahun – Bulan Tahun',
          bullets: '• Jelaskan pencapaian terukur dengan angka...',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">ATS CV Builder</h1>
          <p className="text-sm text-slate-500">
            Format 1 kolom standar ATS. Edit di kiri, lihat hasil langsung di kanan, lalu simpan sebagai PDF.
          </p>
        </div>
        <button
          onClick={handlePrintPDF}
          className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Printer className="w-4 h-4" />
          Download / Cetak PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Editor (Kiri) */}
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
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>
            <div className="space-y-4">
              {cv.experiences.map((exp, idx) => (
                <div key={exp.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-400">Pengalaman #{idx + 1}</span>
                    {cv.experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const updated = [...cv.experiences];
                      updated[idx].role = e.target.value;
                      setCv({ ...cv, experiences: updated });
                    }}
                    placeholder="Posisi"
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
                      placeholder="Perusahaan"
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
                      placeholder="Periode"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={exp.bullets}
                    onChange={(e) => {
                      const updated = [...cv.experiences];
                      updated[idx].bullets = e.target.value;
                      setCv({ ...cv, experiences: updated });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              ))}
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

        {/* Live Preview Kertas A4 ATS (Kanan) */}
        <div className="lg:col-span-7">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Format 100% ATS-Friendly (Tanpa tabel/ikon rumit yang merusak parsing)
          </div>

          <div
            id="ats-cv-preview"
            className="bg-white p-8 sm:p-10 rounded-xl border border-slate-200 shadow-sm text-slate-900 leading-relaxed"
          >
            {/* Header CV */}
            <div className="border-b-2 border-slate-900 pb-3 mb-4">
              <h1 className="text-2xl font-bold uppercase tracking-wide">{cv.fullName}</h1>
              <p className="text-xs text-slate-700 mt-1">
                {cv.location} | {cv.phone} | {cv.email}
                {cv.linkedin ? ` | ${cv.linkedin}` : ''}
              </p>
            </div>

            {/* Summary */}
            {cv.summary && (
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-1.5">
                  Ringkasan Profesional
                </h2>
                <p className="text-xs text-slate-800">{cv.summary}</p>
              </div>
            )}

            {/* Experience */}
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                Pengalaman Kerja & Proyek
              </h2>
              <div className="space-y-3">
                {cv.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold">{exp.role}</span>
                      <span className="text-[11px] text-slate-600">{exp.period}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">{exp.company}</p>
                    <p className="text-xs text-slate-800 whitespace-pre-line mt-1">{exp.bullets}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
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

            {/* Skills */}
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
