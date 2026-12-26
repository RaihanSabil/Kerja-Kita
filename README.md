# KerjaKita v3 — Job Tracker & AI ATS Career Studio

Seluruh fitur lengkap untuk memaksimalkan pencarian kerja:
1. **Asisten Karir AI (`/api/ai-assistant`):**
   - Generator **Email Lamaran / Cover Letter** (Bahasa Indonesia & Inggris) langsung dari detail lamaran di Tracker.
   - **Simulasi Pertanyaan Interview & Kisi-kisi STAR** berdasarkan posisi & deskripsi lowongan.
   - **Sempurnakan AI (Bullet Point Enhancer)** di CV Builder untuk mengubah deskripsi pengalaman menjadi poin ATS berdampak.
2. **Multi-Versi CV & Kanban Board:**
   - Simpan banyak versi CV di **CV Builder** dan tautkan versi CV yang dipakai saat mencatat lamaran di **Tracker**.
   - Tampilan **Grid** & **Kanban Drag-and-Drop** di halaman Tracker.
3. **Analitik & Jadwal di Dashboard:**
   - Widget **Target Lamaran Mingguan**, **Jadwal Tes & Interview Terdekat**, serta grafik **Distribusi Tahapan Rekrutmen**.

## Langkah Update Database (Wajib)
Jalankan seluruh isi **`supabase/schema.sql`** di **Supabase > SQL Editor** agar kolom `next_schedule`, `schedule_note`, dan `weekly_target` ditambahkan ke tabel Anda.
