import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
  try {
    const { cvText, jobDescription } = await request.json();

    if (!cvText || cvText.trim().length < 30) {
      return NextResponse.json(
        { error: 'Teks CV terlalu singkat. Masukkan isi CV minimal 30 karakter.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Jika GEMINI_API_KEY tersedia, gunakan AI untuk analisis mendalam
    if (apiKey && apiKey !== 'your-gemini-api-key') {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Kamu adalah sistem ATS (Applicant Tracking System) & HR Recruiter profesional Indonesia.
Analisis teks CV berikut dan bandingkan dengan Job Description (jika ada).
Berikan respons HANYA dalam format JSON valid tanpa markdown backticks dengan struktur persis seperti ini:
{
  "score": number (0-100),
  "formatChecks": [
    {"label": "Kontak & Identitas Jelas", "passed": boolean, "note": "penjelasan singkat"},
    {"label": "Struktur Bagian Standar (Pengalaman/Pendidikan/Skill)", "passed": boolean, "note": "penjelasan singkat"},
    {"label": "Penggunaan Kata Kerja Aktif & Metrik Angka", "passed": boolean, "note": "penjelasan singkat"}
  ],
  "missingKeywords": ["keyword1", "keyword2"],
  "improvements": ["saran perbaikan konkret 1", "saran perbaikan konkret 2", "saran perbaikan konkret 3"],
  "summaryFeedback": "Ringkasan evaluasi 2 kalimat dalam Bahasa Indonesia."
}

TEKS CV:
${cvText}

JOB DESCRIPTION:
${jobDescription || 'Tidak disertakan (evaluasi standar ATS umum).'}`;

      const result = await model.generateContent(prompt);
      const rawText = result.response.text().replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(rawText);
      return NextResponse.json(parsed);
    }

    // Fallback: Evaluasi Heuristik Lokal (Tetap jalan meski tanpa API Key)
    const lowerCV = cvText.toLowerCase();
    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(lowerCV);
    const hasPhone = /(\+62|08)[0-9\s-]{8,}/.test(lowerCV);
    const hasSections =
      (lowerCV.includes('pengalaman') || lowerCV.includes('experience')) &&
      (lowerCV.includes('pendidikan') || lowerCV.includes('education')) &&
      (lowerCV.includes('skill') || lowerCV.includes('keahlian'));
    const hasMetrics = /\d+%|\d+\s*(proyek|project|tim|user|klien|data)/.test(lowerCV);

    let score = 45;
    if (hasEmail && hasPhone) score += 15;
    if (hasSections) score += 20;
    if (hasMetrics) score += 15;

    const missingKeywords: string[] = [];
    if (jobDescription) {
      const words = jobDescription
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w: string) => w.length > 5);
      const uniqueWords = Array.from(new Set(words)) as string[];
      for (const word of uniqueWords) {
        if (!lowerCV.includes(word) && missingKeywords.length < 8) {
          missingKeywords.push(word);
        }
      }
      if (missingKeywords.length <= 3) score = Math.min(96, score + 5);
    }

    return NextResponse.json({
      score,
      formatChecks: [
        {
          label: 'Kontak Email & Nomor HP',
          passed: hasEmail && hasPhone,
          note: hasEmail && hasPhone ? 'Email dan nomor telepon terdeteksi jelas.' : 'Pastikan email dan nomor WhatsApp aktif tercantum di bagian atas.',
        },
        {
          label: 'Kelengkapan Bagian Utama ATS',
          passed: hasSections,
          note: hasSections ? 'Bagian Pendidikan, Pengalaman, dan Skill ditemukan.' : 'Gunakan judul bagian standar: Ringkasan, Pengalaman, Pendidikan, dan Keahlian.',
        },
        {
          label: 'Pencapaian Terukur (Angka/Metrik)',
          passed: hasMetrics,
          note: hasMetrics ? 'Sudah mencantumkan angka pencapaian.' : 'Tambahkan angka/persentase hasil kerja agar lebih menonjol di sistem ATS.',
        },
      ],
      missingKeywords,
      improvements: [
        'Gunakan format 1 kolom tanpa tabel atau grafik rumit agar mudah diparsing mesin ATS.',
        'Awali setiap poin pengalaman dengan kata kerja aktif (Mengembangkan, Menganalisis, Mengelola).',
        'Sesuaikan kata kunci pada bagian Skill dengan istilah yang tertulis di deskripsi lowongan.',
      ],
      summaryFeedback:
        'Struktur dasar CV sudah terbaca oleh sistem. Tambahkan metrik pencapaian dan kata kunci spesifik posisi untuk meningkatkan skor kecocokan.',
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Gagal memproses analisis ATS. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
