import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (openaiKey) {
      const prompt = buildPrompt(action, payload);
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'Kamu adalah AI Career Assistant untuk platform Kerja Kita. Jawab dalam Bahasa Indonesia yang profesional, praktis, jujur berdasarkan konteks data pengguna, dan jangan pernah mengarang pengalaman atau pencapaian yang tidak ada di data pengguna.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content || '';
        return NextResponse.json({ reply, source: 'openai' });
      }
    } else if (geminiKey) {
      const prompt = buildPrompt(action, payload);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return NextResponse.json({ reply, source: 'gemini' });
      }
    }

    const fallbackReply = runSmartFallback(action, payload);
    return NextResponse.json({ reply: fallbackReply, source: 'smart-engine' });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses permintaan AI Career Tool.' },
      { status: 500 }
    );
  }
}

function buildPrompt(action: string, payload: Record<string, unknown>): string {
  const NL = String.fromCharCode(10);
  if (action === 'cover_letter') {
    return [
      `Buatkan dokumen ${payload.docType} dengan gaya bahasa ${payload.tone}.`,
      `Perusahaan Tujuan: ${payload.companyName}`,
      `Posisi Tujuan: ${payload.position}`,
      `Catatan/JD Tambahan: ${payload.jobNotes || '-'}`,
      `Data Kandidat (gunakan fakta berikut saja, jangan mengarang):`,
      JSON.stringify(payload.profile, null, 2),
    ].join(NL);
  }
  if (action === 'assistant') {
    return [
      `Konteks Pengguna (hanya gunakan data berikut, jangan mengarang):`,
      JSON.stringify(payload.context, null, 2),
      ``,
      `Pertanyaan/Permintaan Pengguna:`,
      String(payload.message || ''),
    ].join(NL);
  }
  if (action === 'interview_eval') {
    return [
      `Evaluasi jawaban kandidat berikut menggunakan metode STAR (Situation, Task, Action, Result).`,
      `Posisi: ${payload.position}`,
      `Pertanyaan Interview: ${payload.question}`,
      `Jawaban Kandidat: ${payload.answer}`,
      `Konteks Profil: ${JSON.stringify(payload.profile)}`,
      ``,
      `Berikan: 1) Skor STAR (1-100), 2) Analisis komponen S-T-A-R mana yang sudah kuat dan mana yang kurang, 3) Contoh perbaikan jawaban yang lebih tajam tanpa mengarang fakta.`,
    ].join(NL);
  }
  return JSON.stringify(payload);
}

function runSmartFallback(action: string, payload: Record<string, unknown>): string {
  const NL = String.fromCharCode(10);

  if (action === 'cover_letter') {
    const profile = (payload.profile || {}) as Record<string, unknown>;
    const name = String(profile.fullName || '[Nama Lengkap Anda]');
    const phone = String(profile.phone || '[Nomor Telepon]');
    const email = String(profile.email || '[Email Anda]');
    const linkedin = String(profile.linkedin || '');
    const location = String(profile.location || 'Indonesia');
    const skills = String(profile.skills || 'analisis data, pemecahan masalah, dan kerja tim');
    const summary = String(profile.summary || '');
    const company = String(payload.companyName || '[Nama Perusahaan]');
    const position = String(payload.position || '[Posisi yang Dilamar]');
    const docType = String(payload.docType || 'cover_letter');
    const tone = String(payload.tone || 'profesional');

    const today = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    if (docType === 'followup_email') {
      return [
        `Subjek: Follow-Up Lamaran Posisi ${position} – ${name}`,
        ``,
        `Yth. Tim Rekrutmen ${company},`,
        ``,
        `Perkenalkan, saya ${name}. Melalui email ini, saya bermaksud menindaklanjuti lamaran saya untuk posisi ${position} di ${company} yang telah saya kirimkan sebelumnya.`,
        ``,
        `Saya tetap sangat antusias untuk dapat berkontribusi bagi tim ${company}, khususnya dengan bekal kompetensi saya di bidang ${skills}. Apabila Bapak/Ibu membutuhkan informasi tambahan, portofolio, maupun penjadwalan diskusi lebih lanjut, saya siap menyesuaikan waktu.`,
        ``,
        `Terima kasih banyak atas waktu dan perhatian yang diberikan.`,
        ``,
        `Hormat saya,`,
        `${name}`,
        `${phone} | ${email}`,
      ].join(NL);
    }

    if (docType === 'thank_you_note') {
      return [
        `Subjek: Terima Kasih – Sesi Interview Posisi ${position} – ${name}`,
        ``,
        `Yth. Bapak/Ibu Pewawancara & Tim Rekrutmen ${company},`,
        ``,
        `Terima kasih atas waktu dan kesempatan berdiskusi mengenai posisi ${position} di ${company}. Saya sangat terkesan dengan visi dan tantangan tim yang Bapak/Ibu paparkan selama sesi wawancara.`,
        ``,
        `Diskusi tersebut semakin memperkuat keyakinan saya bahwa pengalaman serta keahlian saya dalam ${skills} dapat memberikan kontribusi nyata bagi ${company}.`,
        ``,
        `Saya menantikan kabar baik untuk tahapan selanjutnya. Terima kasih sekali lagi atas kesempatan yang diberikan.`,
        ``,
        `Salam hangat,`,
        `${name}`,
        `${phone} | ${email}`,
      ].join(NL);
    }

    const opening =
      tone === 'antusias'
        ? `Dengan penuh antusiasme, saya mengajukan lamaran untuk bergabung sebagai ${position} di ${company}.`
        : `Melalui surat lamaran ini, saya bermaksud mengajukan diri untuk mengisi posisi ${position} di ${company}.`;

    return [
      `${location}, ${today}`,
      ``,
      `Kepada Yth.`,
      `Tim Rekrutmen / HRD ${company}`,
      `Di Tempat`,
      ``,
      `Dengan hormat,`,
      ``,
      `${opening} ${
        summary
          ? summary
          : `Saya memiliki latar belakang dan ketertarikan kuat pada bidang yang relevan dengan posisi ${position}, dengan fokus pada kualitas kerja serta kolaborasi tim.`
      }`,
      ``,
      `Dalam perjalanan akademik maupun profesional saya, saya terbiasa mengaplikasikan keahlian di bidang ${skills} untuk menyelesaikan target secara terukur dan tepat waktu. Saya percaya kombinasi kemampuan analitis, ketelitian, serta semangat belajar yang cepat akan membantu saya beradaptasi dengan ritme kerja di ${company}.`,
      ``,
      `Sebagai bahan pertimbangan, saya lampirkan Curriculum Vitae (CV) terbaru yang memuat rincian pengalaman serta proyek yang pernah saya kerjakan. Besar harapan saya untuk dapat berdiskusi lebih lanjut melalui sesi wawancara.`,
      ``,
      `Atas waktu, perhatian, dan kesempatan yang Bapak/Ibu berikan, saya ucapkan terima kasih.`,
      ``,
      `Hormat saya,`,
      ``,
      `${name}`,
      `${[phone, email, linkedin].filter(Boolean).join(' | ')}`,
    ].join(NL);
  }

  if (action === 'interview_eval') {
    const answer = String(payload.answer || '').trim();
    const position = String(payload.position || 'posisi yang dilamar');
    const words = answer.split(/\s+/).filter(Boolean).length;
    const hasNumbers = /\d+%|\d+/.test(answer);
    const hasActionVerbs = /(membuat|mengelola|menganalisis|mengembangkan|menyelesaikan|meningkatkan|menguji|memimpin)/i.test(
      answer
    );

    let score = 55;
    if (words >= 40) score += 15;
    if (hasActionVerbs) score += 15;
    if (hasNumbers) score += 15;

    return [
      `### Evaluasi Metode STAR (Skor: ${Math.min(100, score)}/100)`,
      ``,
      `**1. Situation & Task (Konteks & Tanggung Jawab):**`,
      words >= 25
        ? `• Anda sudah memberikan gambaran situasi awal. Pastikan menyebutkan skala tim atau tantangan spesifik yang dihadapi pada peran ${position}.`
        : `• Jawaban masih terlalu singkat (${words} kata). Tambahkan 1–2 kalimat pembuka mengenai latar belakang masalah dan target tugas Anda.`,
      ``,
      `**2. Action (Tindakan Nyata):**`,
      hasActionVerbs
        ? `• Bagus! Anda sudah menggunakan kata kerja aktif untuk menjelaskan langkah yang diambil.`
        : `• Gunakan kata kerja aktif spesifik (contoh: "Menganalisis...", "Merancang...", "Mengkoordinasikan...") alih-alih kata kerja pasif atau "kami".`,
      ``,
      `**3. Result (Hasil Terukur):**`,
      hasNumbers
        ? `• Sangat baik! Anda sudah menyertakan metrik/angka dampak dari tindakan Anda.`
        : `• Tambahkan hasil terukur (persentase efisiensi, waktu yang dihemat, jumlah data/pengguna, atau kualitas output) agar jawaban jauh lebih meyakinkan recruiter.`,
    ].join(NL);
  }

  const message = String(payload.message || '').toLowerCase();
  const ctx = (payload.context || {}) as Record<string, unknown>;
  const profile = (ctx.profile || {}) as Record<string, unknown>;
  const apps = (ctx.applications || []) as Array<Record<string, string>>;

  const name = String(profile.fullName || 'Kandidat');
  const headline = String(profile.headline || 'Profesional');
  const skills = String(profile.skills || 'belum diisi di Master Profile');

  if (message.includes('follow-up') || message.includes('follow up') || message.includes('respons')) {
    const targetApp = apps[0];
    const company = targetApp?.company_name || '[Nama Perusahaan]';
    const pos = targetApp?.position || '[Posisi yang Dilamar]';
    return [
      `Berikut draf pesan *follow-up* sopan yang disesuaikan dengan data lamaran Anda:`,
      ``,
      `**Subjek:** Follow-Up Status Lamaran – ${pos} – ${name}`,
      ``,
      `Halo Tim Rekrutmen ${company},`,
      ``,
      `Perkenalkan, saya ${name}. Saya ingin menindaklanjuti lamaran saya untuk posisi **${pos}** yang telah saya kirimkan sebelumnya.`,
      ``,
      `Saya sangat antusias dengan kesempatan berkontribusi di ${company}, khususnya dengan latar belakang keahlian saya di bidang ${skills}. Apabila terdapat informasi tambahan atau portofolio yang diperlukan untuk proses seleksi, saya dengan senang hati akan menyediakannya.`,
      ``,
      `Terima kasih atas waktu dan perhatian Bapak/Ibu.`,
      ``,
      `Salam hangat,`,
      `**${name}**`,
    ].join(NL);
  }

  if (message.includes('perkenalan') || message.includes('tell me about yourself') || message.includes('diri')) {
    return [
      `Berikut struktur **Perkenalan Diri (60 Detik)** berdasarkan Master Profile Anda:`,
      ``,
      `> "Halo, terima kasih atas kesempatannya. Nama saya **${name}**, berfokus di bidang **${headline}**. ${
        profile.summary
          ? String(profile.summary)
          : `Saya memiliki keahlian utama pada ${skills} dan terbiasa menyelesaikan masalah secara terstruktur.`
      } Saat ini saya sangat tertarik untuk berkontribusi dan berkembang lebih jauh melalui posisi yang sedang dibuka di perusahaan ini."`,
      ``,
      `*Tips:* Sesuaikan 1 kalimat terakhir dengan produk atau proyek utama perusahaan tujuan Anda.`,
    ].join(NL);
  }

  return [
    `Halo **${name}**! Saya sudah membaca konteks data yang Anda izinkan:`,
    `• **Headline:** ${headline}`,
    `• **Keahlian:** ${skills}`,
    `• **Lamaran Aktif di Tracker:** ${apps.length} lamaran`,
    ``,
    `Berdasarkan data Anda, berikut langkah prioritas yang disarankan:`,
    `1. Pastikan versi CV Anda memuat kata kunci utama dari *Job Description* (cek lewat menu **JD Matcher**).`,
    `2. Latih jawaban perilaku Anda menggunakan kerangka **STAR** di menu **Interview Simulator**.`,
    `3. Untuk lamaran yang sudah lebih dari 7 hari belum mendapat kabar, kirimkan pesan *follow-up* singkat kepada HRD.`,
  ].join(NL);
}
