import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;
    const apiKey = process.env.GEMINI_API_KEY;
    const hasGemini = apiKey && apiKey !== 'your-gemini-api-key';

    // 1. ACTION: Enhance CV Bullet Points (Menerima array/string, mengembalikan array bullet bersih tanpa simbol ganda)
    if (action === 'enhance_bullets') {
      const { role, company, bullets } = body;
      const rawPoints: string[] = Array.isArray(bullets)
        ? bullets.map((b) => String(b).trim()).filter(Boolean)
        : String(bullets || '')
            .split('\n')
            .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
            .filter(Boolean);

      if (rawPoints.length === 0) {
        return NextResponse.json({ error: 'Isi minimal satu poin pengalaman terlebih dahulu.' }, { status: 400 });
      }

      if (hasGemini) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `Kamu adalah pakar penyusun CV ATS profesional Indonesia.
Ubah poin-poin pengalaman kerja berikut menjadi 2-4 poin pencapaian standar ATS dalam Bahasa Indonesia yang kuat, diawali kata kerja aktif (Action Verbs), dan menekankan dampak terukur (tambahkan placeholder angka seperti [X%] jika belum ada angka).
ATURAN PENTING: Kembalikan HANYA array JSON berisi string kalimat polos TANPA simbol bullet (•, -, *) di awal kalimat, dan TANPA markdown backticks. Contoh:
["Mengembangkan sistem analisis data...", "Meningkatkan efisiensi kerja tim sebesar 20%..."]

Posisi: ${role || '-'}
Perusahaan: ${company || '-'}
Draf awal:
${rawPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;

        const result = await model.generateContent(prompt);
        const cleaned = result.response.text().replace(/```json|```/g, '').trim();
        try {
          const parsedArray = JSON.parse(cleaned);
          if (Array.isArray(parsedArray)) {
            const normalized = parsedArray
              .map((item) => String(item).replace(/^[•\-*]\s*/, '').trim())
              .filter(Boolean);
            return NextResponse.json({ points: normalized, result: normalized.join('\n') });
          }
        } catch {
          const fallbackLines = cleaned
            .split('\n')
            .map((l) => l.replace(/^[•\-*\d.]+\s*/, '').trim())
            .filter(Boolean);
          return NextResponse.json({ points: fallbackLines, result: fallbackLines.join('\n') });
        }
      }

      const enhancedPoints = rawPoints.map(
        (line) =>
          `Mengoptimalkan proses ${line.charAt(0).toLowerCase() + line.slice(1)} secara terstruktur sehingga meningkatkan efisiensi operasional tim sebesar [X%].`
      );
      return NextResponse.json({ points: enhancedPoints, result: enhancedPoints.join('\n') });
    }

    // 2. ACTION: Generate Cover Letter / Application Email
    if (action === 'cover_letter') {
      const { fullName, position, companyName, jobDescription, summary, skills, language = 'id' } = body;

      if (hasGemini) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `Buatkan draf Email Lamaran Kerja (Cover Letter singkat & profesional) dalam ${
          language === 'en' ? 'Bahasa Inggris' : 'Bahasa Indonesia'
        } siap kirim.
Sertakan baris Subjek Email di baris pertama, lalu isi email yang ringkas, meyakinkan, dan relevan dengan posisi yang dilamar.

Nama Pelamar: ${fullName || 'Pelamar'}
Posisi: ${position}
Perusahaan: ${companyName}
Ringkasan Profil: ${summary || '-'}
Keahlian: ${skills || '-'}
Deskripsi Lowongan: ${jobDescription || '-'}`;

        const result = await model.generateContent(prompt);
        return NextResponse.json({ result: result.response.text().trim() });
      }

      const fallbackText =
        language === 'en'
          ? `Subject: Application for ${position} - ${fullName || 'Applicant'}

Dear Hiring Manager at ${companyName},

I am writing to express my strong interest in the ${position} position at ${companyName}. With a solid background in ${
              skills || 'relevant analytical and technical skills'
            }, I am confident in my ability to contribute effectively to your team.

${summary || 'I am highly motivated, adaptable, and eager to bring strong problem-solving capabilities to this role.'}

Attached is my CV for your review. Thank you for your time and consideration. I look forward to the opportunity to discuss how my skills align with ${companyName}'s goals.

Best regards,
${fullName || 'Applicant'}`
          : `Subjek: Lamaran Pekerjaan Posisi ${position} - ${fullName || 'Nama Lengkap'}

Yth. Tim Rekrutmen / HRD ${companyName},

Perkenalkan, saya ${fullName || 'pelamar'}. Melalui email ini, saya bermaksud mengajukan lamaran untuk posisi ${position} di ${companyName}.

${
  summary ||
  'Saya memiliki latar belakang dan ketertarikan kuat di bidang terkait serta terbiasa bekerja secara analitis dan kolaboratif.'
} Saya juga menguasai beberapa keahlian yang relevan dengan posisi ini, antara lain: ${
              skills || 'analisis data, pemecahan masalah, dan komunikasi tim'
            }.

Sebagai bahan pertimbangan, saya telah melampirkan CV terbaru saya. Besar harapan saya untuk dapat berdiskusi lebih lanjut mengenai bagaimana saya dapat berkontribusi bagi ${companyName}.

Hormat saya,
${fullName || 'Nama Lengkap'}`;

      return NextResponse.json({ result: fallbackText });
    }

    // 3. ACTION: Mock Interview Questions & Answer Tips
    if (action === 'mock_interview') {
      const { position, companyName, jobDescription, skills } = body;

      if (hasGemini) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `Kamu adalah HR & User Interviewer senior di Indonesia.
Buatkan 5 prediksi pertanyaan interview paling relevan (kombinasi HR & User/Teknis) untuk posisi "${position}" di "${companyName}".
Untuk setiap pertanyaan, berikan juga "Kisi-kisi Jawaban (STAR Method)" secara singkat dan praktis dalam Bahasa Indonesia.

Deskripsi Lowongan: ${jobDescription || '-'}
Keahlian Kandidat: ${skills || '-'}`;

        const result = await model.generateContent(prompt);
        return NextResponse.json({ result: result.response.text().trim() });
      }

      const fallbackQuestions = `1. Ceritakan tentang diri Anda dan mengapa Anda tertarik melamar posisi ${position} di ${companyName}?
   💡 Kisi-kisi: Kaitkan latar belakang pendidikan/proyek Anda dengan kebutuhan posisi ${position}, lalu sebutkan alasan spesifik mengagumi operasional atau reputasi ${companyName}.

2. Bagaimana pengalaman Anda menggunakan keahlian (${skills || 'keahlian utama Anda'}) dalam menyelesaikan sebuah proyek atau studi kasus?
   💡 Kisi-kisi: Gunakan metode STAR (Situation, Task, Action, Result). Fokus pada langkah teknis yang Anda ambil dan hasil terukurnya.

3. Tantangan terbesar apa yang pernah Anda hadapi saat bekerja dalam tim atau mengolah pekerjaan dengan tenggat waktu ketat?
   💡 Kisi-kisi: Ceritakan situasi nyata secara objektif, jelaskan bagaimana Anda memprioritaskan tugas dan berkomunikasi dengan tim hingga selesai tepat waktu.

4. Jika Anda diterima sebagai ${position}, kontribusi apa yang bisa Anda berikan dalam 3 bulan pertama?
   💡 Kisi-kisi: Tunjukkan kemauan belajar cepat (adaptability), memahami alur kerja tim di ${companyName}, dan mengeksekusi tugas awal dengan rapi.

5. Apakah ada pertanyaan yang ingin Anda ajukan kepada kami?
   💡 Kisi-kisi: Tanyakan tentang ekspektasi utama untuk posisi ${position} dalam 6 bulan ke depan atau budaya kolaborasi di tim tersebut.`;

      return NextResponse.json({ result: fallbackQuestions });
    }

    return NextResponse.json({ error: 'Aksi AI tidak dikenali.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memproses permintaan AI.' }, { status: 500 });
  }
}
