# KerjaKita — Job Application Tracker & AI ATS Career Studio

**KerjaKita** adalah aplikasi web terpadu yang dirancang untuk membantu pencari kerja (khususnya *fresh graduate* dan profesional muda di Indonesia) mencatat progres lamaran kerja secara terstruktur, menyusun CV standar ATS (*Applicant Tracking System*), mengecek kecocokan kata kunci lowongan, serta menyiapkan surat lamaran dan latihan *interview* berbasis AI.

---

## Ringkasan Evolusi Versi (Changelog Lengkap)

### Versi 1.0 — Fondasi MVP (Job Tracker, ATS CV Builder & ATS Checker)
* **Sistem Autentikasi & Penyimpanan Cloud:** Integrasi **Supabase Auth** (Login/Register Email & Google OAuth) serta database PostgreSQL dengan kebijakan *Row Level Security* (RLS) agar data tiap pengguna terisolasi dengan aman. Mendukung *Mode Pratinjau (Local Storage)* bagi pengguna yang belum login.
* **Job Application Tracker (Tampilan Grid):** Pencatatan perusahaan, posisi, portal lowongan, deskripsi pekerjaan, catatan pribadi, serta pembaruan tahapan seleksi (*Administrasi*, *Tes Psikotes*, *Tes Teknik*, *Interview HR*, *Interview User*, *Offering*, hingga *Ditolak/Gugur*) lengkap dengan log riwayat perubahan status (`application_logs`).
* **ATS CV Builder:** Editor CV 1-kolom bersih yang mengikuti standar mesin pemindai ATS dengan pratinjau langsung kertas A4 (*Live Preview*) dan fitur **Download PDF** siap cetak (`@media print`).
* **Cek Kelayakan CV ATS (`/api/ats-check`):** Analisis kelengkapan kontak, struktur bagian standar, metrik pencapaian angka, skor kesiapan (0–100), serta rekomendasi kata kunci (*missing keywords*) menggunakan **Google Gemini 1.5 Flash** (dilengkapi mesin analisis heuristik *fallback* jika API Key belum diisi).

### Versi 2.0 — Master Data Profil & Sinkronisasi Otomatis
* **Halaman Profil (`/profile`):** Penyimpanan master data identitas pelamar (Nama Lengkap, Email, No. WhatsApp, Domisili, LinkedIn, Portofolio, Ringkasan Diri, dan Keahlian Utama) ke tabel `profiles` Supabase.
* **Trigger Otomatis Database:** Penambahan trigger PostgreSQL (`handle_new_user`) agar setiap akun yang baru mendaftar otomatis dibuatkan baris profil di tabel `public.profiles`.
* **Sinkronisasi 1-Klik ke CV Builder:** Tombol **"Tarik Profil"** pada CV Builder untuk mengisi otomatis bagian kontak, ringkasan, dan *skills* tanpa mengetik ulang.

### Versi 3.0 & 3.1 — AI Career Suite, Kanban Board, Multi-Versi CV & Dashboard Analitik
* **Asisten Karir AI (`/api/ai-assistant`):**
  * **Generator Cover Letter & Email Lamaran:** Pembuatan draf email lamaran profesional (Bahasa Indonesia & Bahasa Inggris) langsung dari panel detail lamaran di Tracker dengan menggabungkan data Profil dan *Job Description*.
  * **Simulasi Pertanyaan Interview (Mock Interview Prep):** Menghasilkan 5 prediksi pertanyaan HR & User yang relevan beserta kisi-kisi jawaban menggunakan metode **STAR** (*Situation, Task, Action, Result*).
  * **AI Bullet Point Enhancer:** Tombol **"Sempurnakan AI"** di setiap pengalaman kerja pada CV Builder untuk mengubah deskripsi tugas biasa menjadi kalimat aktif berorientasi dampak standar ATS.
* **Manajemen Multi-Versi CV & Kanban Board:**
  * **Simpan Banyak Versi CV:** Pengguna dapat membuat dan menyimpan berbagai versi CV (misalnya *CV Data Analyst*, *CV Software Engineer*) ke tabel `cvs` Supabase dan menautkannya (`cv_id`) saat mencatat lamaran di Tracker.
  * **Kanban Board (Drag & Drop):** Pengalih tampilan **Grid / Kanban** di halaman Tracker untuk memindahkan kartu lamaran antar-tahapan seleksi secara visual.
  * **Penjadwalan Tes & Interview:** Penambahan kolom `next_schedule` dan `schedule_note` untuk mencatat tanggal, jam, serta tautan/keterangan psikotes maupun interview.
* **Dashboard Analitik & Target Mingguan:**
  * **Target Lamaran Mingguan:** Widget progres pencapaian target lamaran dalam 7 hari terakhir (target mingguan dapat diatur di halaman Profil).
  * **Jadwal Terdekat:** Daftar otomatis jadwal tes/interview mendatang di halaman Dashboard.
  * **Distribusi Tahapan Rekrutmen:** Grafik *progress bar* proporsi lamaran di setiap tahap seleksi.
* **Perbaikan Stabilitas & Build (`v3.1`):** Penambahan izin eksplisit (`GRANT`) skema `public` untuk peran `authenticated` di Supabase serta perbaikan sintaks *multiline string* (`\n`) untuk kelancaran kompilasi produksi di Vercel.

---

## Arsitektur & Teknologi

* **Frontend & Backend API:** Next.js 14 (App Router), React 18, TypeScript
* **Styling & UI:** Tailwind CSS, Lucide Icons, Font Plus Jakarta Sans
* **Database & Autentikasi:** Supabase (PostgreSQL, Row Level Security, Supabase Auth)
* **Kecerdasan Buatan (AI):** Google Generative AI SDK (`@google/generative-ai` — model `gemini-1.5-flash`) dengan sistem *fallback* template cerdas tanpa API Key

---

## Panduan Instalasi & Deployment

### 1. Konfigurasi Database Supabase
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor** di dashboard Supabase.
3. Salin dan jalankan seluruh isi file **`supabase/schema.sql`** (script ini bersifat *idempotent* sehingga aman dijalankan baik untuk proyek baru maupun pembaruan dari versi sebelumnya).

### 2. Pengaturan Environment Variables
Salin file `.env.example` menjadi `.env.local` (untuk lokal) dan masukkan variabel yang sama ke menu **Settings > Environment Variables** di dashboard **Vercel**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Menjalankan di Lokal & Deploy ke Vercel
```bash
# Install dependensi
npm install

# Jalankan server development
npm run dev

# Uji kompilasi produksi (memastikan bebas error sebelum push)
npm run build
```

Untuk memperbarui repository GitHub yang sudah terhubung ke Vercel:
```bash
git add .
git commit -m "chore: update KerjaKita v3.1 with build fix and unified README"
git push
```
