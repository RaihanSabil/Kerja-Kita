"use client";

import { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { DEMO_USER_PROFILE } from '@/lib/demoData';
import { Save, Loader2, CheckCircle2, UserCircle } from 'lucide-react';

export default function ProfilePage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    linkedin_url: '',
    portfolio_url: '',
    summary: '',
    skills: '',
    weekly_target: 5,
  });

  useEffect(() => {
    async function loadProfile() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        localStorage.removeItem('kerjakita_demo_profile');
        setForm(DEMO_USER_PROFILE);
        setLoading(false);
        return;
      }

      setUserId(auth.user.id);
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', auth.user.id)
        .single();

      if (data) {
        setForm({
          full_name: data.full_name || '',
          email: data.email || auth.user.email || '',
          phone: data.phone || '',
          location: data.location || '',
          linkedin_url: data.linkedin_url || '',
          portfolio_url: data.portfolio_url || '',
          summary: data.summary || '',
          skills: data.skills || '',
          weekly_target: data.weekly_target || 5,
        });
      } else {
        setForm((prev) => ({
          ...prev,
          full_name: auth.user?.user_metadata?.full_name || '',
          email: auth.user?.email || '',
        }));
      }
      setLoading(false);
    }
    loadProfile();
  }, [supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    if (!userId) {
      localStorage.setItem('kerjakita_demo_profile', JSON.stringify(form));
      setSavedMsg('Profil tersimpan di browser dan siap digunakan di CV Builder & Asisten AI.');
      setSaving(false);
      return;
    }

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      ...form,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setErrorMsg(`Gagal menyimpan profil: ${error.message}`);
    } else {
      setSavedMsg('Profil & target mingguan berhasil disimpan!');
    }
    setSaving(false);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-sm">
          <h1 className="flex items-center gap-2.5 text-xl font-black tracking-tight sm:text-2xl">
            <UserCircle className="h-7 w-7" /> Profil & Target Mingguan
          </h1>
          <p className="mt-1 text-xs text-indigo-100">
            Atur target lamaran mingguan Anda untuk dipantau secara otomatis di Dashboard Ringkasan Karir.
          </p>
        </div>

        {savedMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {savedMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-bold text-rose-800">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-400">
            Memuat data profil...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Contoh: Raihan Pratama"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Email Profesional *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="raihan@email.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">No. HP / WhatsApp</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+62 812-xxxx-xxxx"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Kota Domisili</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Depok, Jawa Barat"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">URL LinkedIn</label>
                <input
                  type="text"
                  value={form.linkedin_url}
                  onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                  placeholder="linkedin.com/in/username"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Target Lamaran per Minggu</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.weekly_target}
                  onChange={(e) => setForm({ ...form, weekly_target: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Ringkasan Diri (About Me)</label>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Ceritakan singkat latar belakang pendidikan, minat karir, dan keunggulan utamamu..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Keahlian Utama (Skills)</label>
              <textarea
                rows={2}
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Python, SQL, Excel, Data Analysis, Communication..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Profil
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
