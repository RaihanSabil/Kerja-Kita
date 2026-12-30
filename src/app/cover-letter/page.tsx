"use client";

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
      setGeneratedText(data.reply || data.error || '');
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
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-5 text-white shadow-sm print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
          Career Studio
        </span>
        <h1 className="mt-1.5 text-xl font-black tracking-tight sm:text-2xl">
          Cover Letter & Email Generator
        </h1>
        <p className="mt-0.5 text-xs text-indigo-100">
          Susun surat lamaran kerja, email follow-up recruiter, atau ucapan terima kasih pasca-interview otomatis dari Master Profile Anda.
        </p>
      </div>

      {savedToast && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Dokumen berhasil disimpan ke arsip akun Anda!
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
        <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-5 print:hidden">
          {applications.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Tarik dari Job Tracker (Opsional)
              </label>
              <select
                value={selectedAppId}
                onChange={(e) => handleSelectApplication(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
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
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Jenis Dokumen / Pesan
            </label>
            <select
              value={docType}
              onChange={(e) =>
                setDocType(
                  e.target.value as 'cover_letter' | 'followup_email' | 'thank_you_note'
                )
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
            >
              <option value="cover_letter">Surat Lamaran Kerja (Cover Letter)</option>
              <option value="followup_email">Email / Pesan Follow-Up Recruiter</option>
              <option value="thank_you_note">Email Terima Kasih Pasca-Interview</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Nama Perusahaan *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="PT Teknologi Nusantara"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Posisi Tujuan *
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Data Analyst"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Gaya Bahasa
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTone('profesional')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  tone === 'profesional'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                Formal & Profesional
              </button>
              <button
                type="button"
                onClick={() => setTone('antusias')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  tone === 'antusias'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                Hangat & Antusias
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Poin Tambahan / Fokus Lowongan (Opsional)
            </label>
            <textarea
              rows={3}
              value={jobNotes}
              onChange={(e) => setJobNotes(e.target.value)}
              placeholder="Misal: Fokus pada pengalaman SQL & dashboarding atau referensi dari acara career fair..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !companyName.trim() || !position.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Menyusun Draf...' : 'Buat Draf Otomatis'}
          </button>
        </div>

        <div className="lg:col-span-7 print:w-full">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs print:border-none print:p-0 print:shadow-none">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 print:hidden">
              <span className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <MailPlus className="h-4 w-4 text-indigo-600" />
                Hasil Draf (Dapat Diedit Langsung)
              </span>
              {generatedText && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Tersalin' : 'Salin Teks'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDocument}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5 text-indigo-600" />
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Cetak PDF
                  </button>
                </div>
              )}
            </div>

            {!generatedText ? (
              <div className="flex h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-400">
                Isi nama perusahaan dan posisi di sebelah kiri, lalu klik <strong>&quot;Buat Draf Otomatis&quot;</strong>.
              </div>
            ) : (
              <>
                <textarea
                  rows={16}
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  className="max-h-[calc(100vh-16rem)] w-full rounded-2xl border border-slate-200 bg-slate-50/40 p-4 font-sans text-xs leading-relaxed text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none print:hidden"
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
