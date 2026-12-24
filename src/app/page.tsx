import Link from 'next/link';
import { CheckCircle2, FileCheck2, Kanban, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/assets/logo.svg" alt="KerjaKita Logo" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-3 py-2"
            >
              Masuk
            </Link>
            <Link
              href="/login?mode=register"
              className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 md:pt-24 md:pb-28 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            100% Gratis untuk Fresh Graduate & Jobseeker
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Pantau Progres Lamaran & Loloskan CV-mu dari <span className="text-brand-600">Sistem ATS</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Tidak perlu lagi pusing mencatat status tes psikotes, tes teknik, atau interview di catatan terpisah. Susun CV standar ATS dan cek kecocokannya dengan posisi impianmu.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3.5 rounded-xl shadow-md shadow-brand-500/20 transition"
            >
              Coba Sekarang Gratis
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-6 py-3.5 rounded-xl transition"
            >
              Lihat Demo Dashboard
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center mb-4">
                <Kanban className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Job Application Tracker</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Catat lamaran dari tahap Administrasi, Tes Psikotes, Tes Teknik, hingga Offering lengkap dengan riwayat tanggal perubahan status.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">ATS CV Builder</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Isi profil sekali, langsung jadi template CV 1-kolom bersih yang mudah dibaca mesin pencari kandidat HRD dan siap cetak PDF.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">ATS Score & Job Matcher</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Tempel teks CV kamu dan bandingkan dengan kualifikasi lowongan untuk melihat skor ATS serta kata kunci yang masih kurang.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-8 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <ShieldCheck className="w-4 h-4 text-brand-600" />
          <span>Data lamaran & CV tersimpan aman di akun pribadimu</span>
        </div>
        <p>© {new Date().getFullYear()} KerjaKita. Dibuat untuk membantu pejuang kerja Indonesia.</p>
      </footer>
    </div>
  );
}
