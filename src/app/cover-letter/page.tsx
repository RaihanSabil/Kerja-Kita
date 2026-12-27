'use client';

import React, { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Application } from '@/types/database';
import {
  MailPlus,
  Sparkles,
  Copy,
  Check,
  Printer,
  Save,
  CheckCircle2,
} from 'lucide-react';

export default function CoverLetterGeneratorPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [docType, setDocType] = useState<'cover_letter' | 'followup_email' | 'thank_you_note'>('cover_letter');
  const [tone, setTone] = useState<'profesional' | 'antusias'>('profesional');
  const [jobNotes, setJobNotes] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        const localApps = localStorage.getItem('kerjakita_demo_apps');
        if (localApps) setApplications(JSON.parse(localApps));
        return;
      }
      setUserId(userData.user.id);
      const { data } = await supabase
        .from('applications')
        .select('*')
        .order('updated_at', { ascending: false });
      if (data) setApplications(data as Application[]);
    }
    load();
  }, [supabase]);

  const handleSelectApplication = (appId: string) => {
    setSelectedAppId(appId);
    const found = applications.find((a) => a.id === appId);
    if (found) {
      setCompanyName(found.company_name);
      setPosition(found.position);
      setJobNotes(found.job_description || found.notes || '');
    }
  };

  const handleGenerate = async () => {
    if (!companyName.trim() || !position.trim()) return;
    setLoading(true);

    let profile: Record<string, unknown> = {};
    const localMaster = localStorage.getItem('kerjakita_master_profile');
    if (localMaster) profile = JSON.parse(localMaster);

    if (userId) {
      const { data } = await supabase
        .from('career_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (data) {
        profile = {
          fullName: data.full_name,
          headline: data.headline,
          phone: data.phone,
          email: data.email,
          linkedin: data.linkedin,
          location: data.location,
          summary: data.summary,
          skills: data.skills,
          experiences: data.experiences,
        };
      }
    }

    try {
      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cover_letter',
          payload: {
            companyName,
            position,
            docType,
            tone,
            jobNotes,
            profile,
          },
        }),
      });
      const data = await res.json();
      setGeneratedText(data.reply || '');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveDocument = async () => {
    if (!generatedText.trim()) return;
    if (userId) {
      await supabase.from('cover_letters').insert({
        user_id: userId,
        application_id: selectedAppId || null,
        company_name: companyName,
        position,
        doc_type: docType,
        tone,
        content: generatedText,
      });
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <AppShell>
      <div className="mb-6 print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          Career Studio
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Cover Letter & Email Generator
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Susun surat lamaran kerja, email follow-up recruiter, atau ucapan terima kasih pasca-interview otomatis dari Master Profile Anda.
        </p>
      </div>

      {savedToast && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Dokumen berhasil disimpan ke arsip akun Anda!
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:block">
        {/* Form Pengaturan */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 print:hidden">
          {applications.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tarik dari Job Tracker (Opsional)
              </label>
              <select
                value={selectedAppId}
                onChange={(e) => handleSelectApplication(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="">-- Pilih Lamaran Tersimpan --</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.company_name} — {app.position}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Jenis Dokumen / Pesan
            </label>
            <select
              value={docType}
              onChange={(e) =>
                setDocType(
                  e.target.value as 'cover_letter' | 'followup_email' | 'thank_you_note'
                )
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="cover_letter">Surat Lamaran Kerja (Cover Letter)</option>
              <option value="followup_email">Email / Pesan Follow-Up Recruiter</option>
              <option value="thank_you_note">Email Terima Kasih Pasca-Interview</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Nama Perusahaan *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="PT Teknologi Nusantara"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Posisi Tujuan *
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Data Analyst"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Gaya Bahasa
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTone('profesional')}
                className={`rounded-lg py-1.5 text-xs font-semibold ${
                  tone === 'profesional'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Formal & Profesional
              </button>
              <button
                type="button"
                onClick={() => setTone('antusias')}
                className={`rounded-lg py-1.5 text-xs font-semibold ${
                  tone === 'antusias'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Hangat & Antusias
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Poin Tambahan / Fokus Lowongan (Opsional)
            </label>
            <textarea
              rows={3}
              value={jobNotes}
              onChange={(e) => setJobNotes(e.target.value)}
              placeholder="Misal: Fokus pada pengalaman SQL & dashboarding atau referensi dari acara career fair..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !companyName.trim() || !position.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Menyusun Draf...' : 'Buat Draf Otomatis'}
          </button>
        </div>

        {/* Editor & Preview */}
        <div className="lg:col-span-7 print:w-full">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:border-none print:p-0 print:shadow-none">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 print:hidden">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MailPlus className="h-4 w-4 text-indigo-600" />
                Hasil Draf (Dapat Diedit Langsung)
              </span>
              {generatedText && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Tersalin' : 'Salin Teks'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDocument}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5 text-indigo-600" />
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Cetak PDF
                  </button>
                </div>
              )}
            </div>

            {!generatedText ? (
              <div className="flex h-80 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                Isi nama perusahaan dan posisi di sebelah kiri, lalu klik <strong>&quot;Buat Draf Otomatis&quot;</strong>.
              </div>
            ) : (
              <>
                <textarea
                  rows={18}
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-4 font-sans text-xs leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none print:hidden"
                />
                <div className="hidden whitespace-pre-line font-sans text-xs leading-relaxed text-black print:block">
                  {generatedText}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
