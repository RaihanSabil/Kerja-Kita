'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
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
        const local = localStorage.getItem('kerjakita_demo_profile');
        if (local) setForm(JSON.parse(local));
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
      <div className="max-w-3xl">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <UserCircle className="w-7 h-7 text-brand-600" /> Profil & Master Data Karir
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Data ini digunakan otomatis oleh <strong>CV Builder</strong> dan <strong>Asisten AI Cover Letter</strong>.
          </p>
        </div>

        {savedMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {savedMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-sm text-slate-400">
            Memuat data profil...
          </div>
        ) : (
          <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Contoh: Raihan Pratama"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Profesional *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="raihan@email.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">No. HP / WhatsApp</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+62 812-xxxx-xxxx"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kota Domisili</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Depok, Jawa Barat"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">URL LinkedIn</label>
                <input
                  type="text"
                  value={form.linkedin_url}
                  onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                  placeholder="linkedin.com/in/username"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Lamaran per Minggu</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.weekly_target}
                  onChange={(e) => setForm({ ...form, weekly_target: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ringkasan Diri (About Me)</label>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Ceritakan singkat latar belakang pendidikan, minat karir, dan keunggulan utamamu..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Keahlian Utama (Skills)</label>
              <textarea
                rows={2}
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Python, SQL, Excel, Data Analysis, Communication..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Simpan Profil
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
