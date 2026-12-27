# OurKerja — Ekosistem Karier & Pelacak Lamaran Kerja Berbasis AI

**OurKerja** adalah platform manajemen karier terpadu (*all-in-one career workspace*) yang membantu pencari kerja mengelola seluruh siklus pencarian kerja dalam satu tempat: mulai dari penyimpanan data karier terpusat, pembuatan CV ATS multi-versi, pencocokan deskripsi lowongan (*Job Description Matcher*), simulasi wawancara metode STAR, hingga analitik corong rekrutmen (*Funnel Analytics*).

---

## Fitur Utama

### 1. Workspace & Produktivitas
* **Dashboard Action Center:** Ringkasan metrik progres lamaran, target mingguan, jadwal seleksi terdekat, serta daftar pengingat otomatis untuk lamaran aktif yang perlu di-*follow-up* (>7 hari).
* **Job Tracker (Kanban & Daftar):** Pencatatan lamaran kerja lintas tahapan (*Administrasi, Psikotes, Tes Teknik, Interview HR, Interview User, Offering, Rejected*) lengkap dengan catatan *recruiter* dan tautan lowongan.
* **Career Calendar & Reminder:** Kalender bulanan interaktif untuk memantau jadwal psikotes, wawancara, serta tenggat *follow-up* agar tidak ada jadwal yang terlewat.
* **Funnel Conversion Analytics:** Analisis rasio konversi tiap tahap seleksi, perbandingan efektivitas portal lowongan (LinkedIn, Glints, Kalibrr, JobStreet, dll.), serta ekspor laporan progres ke format **CSV/Excel** maupun **PDF**.

### 2. Career Studio
* **Master Career Profile:** Sumber data tunggal (*single source of truth*) untuk menyimpan identitas, ringkasan profesional, bank pengalaman kerja, pendidikan, proyek/portofolio, dan keahlian cukup satu kali.
* **CV Builder ATS-Friendly Multi-Versi:** Menarik data langsung dari *Master Profile* dan mengelola beberapa versi CV berbeda untuk tiap posisi target dengan pratinjau dokumen siap cetak PDF.
* **Cek ATS (ATS Checker):** Pemeriksaan kelengkapan struktur, kata kunci, dan keterbacaan dokumen CV sebelum dikirimkan ke sistem rekrutmen.
* **Cover Letter & Email Generator:** Pembuatan draf surat lamaran kerja, email *follow-up recruiter*, dan ucapan terima kasih pasca-interview otomatis dari data *Master Profile* dan *Job Tracker*.

### 3. AI Career Tools
* **Job Description (JD) Matcher:** Membandingkan isi CV dengan deskripsi lowongan untuk menghitung skor kecocokan, memetakan kata kunci yang sudah ada vs yang masih kurang, dan memberi rekomendasi penyesuaian CV.
* **AI Interview Simulator (Metode STAR):** Latihan simulasi pertanyaan wawancara HR maupun User yang mengevaluasi kelengkapan struktur **Situation, Task, Action, Result** serta memberikan contoh perbaikan jawaban.
* **AI Career Assistant:** Asisten karier kontekstual dengan kendali privasi data (*Master Profile* & *Job Tracker*) untuk menyusun perkenalan diri 60 detik, draf komunikasi *recruiter*, dan strategi persiapan seleksi.

---

## Teknologi yang Digunakan
* **Frontend & Framework:** Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
* **Backend & Database:** Supabase (PostgreSQL, Authentication, Row Level Security)
* **AI Engine:** OpenAI / Google Gemini API (dilengkapi *Smart Fallback Engine* bawaan)

---

## Panduan Instalasi & Pengembangan Lokal

1. **Instalasi Dependensi:**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env.local` dan lengkapi kredensial proyek Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Opsional: Aktifkan LLM eksternal untuk AI Career Tools
   OPENAI_API_KEY=your_openai_api_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Migrasi Database Supabase:**
   Jalankan skrip SQL di folder `supabase/` melalui **SQL Editor** di Dashboard Supabase untuk menyiapkan tabel `profiles`, `applications`, `career_profiles`, `cvs`, `ai_sessions`, dan `cover_letters` beserta kebijakan RLS.

4. **Jalankan Server Pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser Anda.
