'use client';

import React, { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { createClient } from '@/lib/supabase/client';
import { Bot, Send, ShieldCheck, Sparkles, User } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Buatkan perkenalan diri 60 detik untuk interview berdasarkan CV saya.',
  'Saya belum mendapat respons dari recruiter. Bantu susun pesan follow-up yang sopan.',
  'Berdasarkan pengalaman dan skill saya, posisi apa saja yang paling relevan?',
  'Apa saja yang perlu saya persiapkan untuk tahap interview berikutnya?',
];

export default function CareerAssistantPage() {
  const supabase = createClient();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Halo! Saya AI Career Assistant Kerja Kita. Saya hanya menggunakan konteks data yang Anda izinkan di panel sebelah kanan dan tidak pernah mengarang pengalaman Anda. Apa yang ingin kita siapkan hari ini?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Kontrol Privasi Konteks Pengguna
  const [allowProfile, setAllowProfile] = useState(true);
  const [allowTracker, setAllowTracker] = useState(true);

  const [profileData, setProfileData] = useState<Record<string, unknown>>({});
  const [appsData, setAppsData] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    async function loadContext() {
      const localMaster = localStorage.getItem('kerjakita_master_profile');
      if (localMaster) setProfileData(JSON.parse(localMaster));

      const localApps = localStorage.getItem('kerjakita_demo_apps');
      if (localApps) setAppsData(JSON.parse(localApps));

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const [pRes, aRes] = await Promise.all([
          supabase.from('career_profiles').select('*').eq('user_id', userData.user.id).single(),
          supabase.from('applications').select('company_name, position, status, next_schedule').limit(10),
        ]);
        if (pRes.data) {
          setProfileData({
            fullName: pRes.data.full_name,
            headline: pRes.data.headline,
            summary: pRes.data.summary,
            skills: pRes.data.skills,
            experiences: pRes.data.experiences,
          });
        }
        if (aRes.data) setAppsData(aRes.data);
      }
    }
    loadContext();
  }, [supabase]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: query }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    const context: Record<string, unknown> = {};
    if (allowProfile) context.profile = profileData;
    if (allowTracker) context.applications = appsData;

    try {
      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'assistant',
          payload: { message: query, context },
        }),
      });
      const data = await res.json();
      setMessages([
        ...nextMessages,
        { role: 'assistant', content: data.reply || 'Maaf, coba ulangi pertanyaan Anda.' },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        { role: 'assistant', content: 'Terjadi gangguan jaringan saat menghubungi asisten.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          Kontekstual & Transparan
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          AI Career Assistant
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Asisten karier pribadi yang memahami profil, versi CV, dan progres lamaran Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Area Chat */}
        <div className="flex h-[560px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${
                  m.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    m.role === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}
                >
                  {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-400">Asisten sedang menyusun jawaban...</div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-100 p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan persiapan interview, pesan follow-up, atau analisis CV..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Panel Kanan: Kontrol Privasi & Prompt Cepat */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Kendali Konteks Data (Privasi)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Pilih sumber data yang diizinkan untuk dibaca oleh AI Career Assistant:
            </p>
            <div className="mt-3 space-y-2.5 text-xs">
              <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                <span className="font-semibold text-slate-700">Master Career Profile</span>
                <input
                  type="checkbox"
                  checked={allowProfile}
                  onChange={(e) => setAllowProfile(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                <span className="font-semibold text-slate-700">Data Lamaran (Job Tracker)</span>
                <input
                  type="checkbox"
                  checked={allowTracker}
                  onChange={(e) => setAllowTracker(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Pertanyaan Cepat
            </h2>
            <div className="space-y-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
