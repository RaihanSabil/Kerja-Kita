# KerjaKita — Job Application Tracker & ATS CV Studio

Aplikasi web modern dan responsif untuk membantu pencari kerja mencatat progres lamaran (Administrasi, Tes Psikotes, Tes Teknik, Interview, Offering), menyusun CV ramah ATS, serta memeriksa skor kecocokan CV.

## Tech Stack (100% Gratis)
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend & Auth:** Supabase (PostgreSQL + Google/Email Auth + Row Level Security)
- **AI ATS Analyzer:** Google Gemini 1.5 Flash API (dilengkapi fallback evaluasi lokal otomatis)
- **Hosting:** Vercel

## Cara Menjalankan di Lokal

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database Supabase (Gratis)**
   - Buat proyek baru di [supabase.com](https://supabase.com).
   - Buka menu **SQL Editor**, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
   - Salin `Project URL` dan `anon public key` dari menu **Project Settings > API**.

3. **Konfigurasi Environment Variables**
   - Salin file `.env.example` menjadi `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `GEMINI_API_KEY` (opsional, dapatkan gratis di [aistudio.google.com](https://aistudio.google.com)).

4. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.
