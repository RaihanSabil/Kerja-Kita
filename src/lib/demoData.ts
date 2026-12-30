import { Application } from '@/types/database';

export const DEMO_MASTER_PROFILE = {
  photoUrl: '',
  fullName: 'Budi Santoso (Akun Demo)',
  headline: 'Product & Data Analyst | Business Intelligence Enthusiast',
  phone: '0812-0000-0000',
  email: 'budi.demo@ourkerja.id',
  linkedin: 'linkedin.com/in/budisantoso-demo',
  location: 'Jakarta Selatan, DKI Jakarta',
  summary:
    'Lulusan Sistem Informasi dengan pengalaman 2+ tahun mengolah data bisnis, membangun dashboard interaktif, dan menyusun rekomendasi strategis berbasis SQL dan Python. Ini adalah profil contoh untuk pratinjau Demo Mode.',
  skills: [
    'Data & Analytics: SQL (PostgreSQL, BigQuery), Python (Pandas), Looker Studio, Tableau',
    'Product & Operations: A/B Testing, Funnel Analysis, Requirement Gathering, Agile/Scrum',
    'Tools: Microsoft Excel (Pivot, XLOOKUP), Git, JIRA, Notion',
  ].join('\n'),
  experiences: [
    {
      id: 'demo-exp-1',
      role: 'Junior Data Analyst',
      company: 'PT Digital Nusantara Teknologi',
      period: '02/2024 - Sekarang',
      description: [
        '• Membangun dashboard monitoring retensi pengguna harian yang mempercepat evaluasi tim produk hingga 35%.',
        '• Melakukan analisis cohort dan funnel konversi untuk 150.000+ pengguna aktif bulanan.',
      ].join('\n'),
    },
    {
      id: 'demo-exp-2',
      role: 'Business Operations Intern',
      company: 'PT Kreasi Solusi Bersama',
      period: '07/2023 - 12/2023',
      description: [
        '• Mengotomatisasi laporan mingguan operasional menggunakan SQL dan Google Sheets sehingga menghemat 5 jam kerja manual per minggu.',
      ].join('\n'),
    },
  ],
  educations: [
    {
      id: 'demo-edu-1',
      institution: 'Universitas Indonesia',
      degree: 'S1 Sistem Informasi',
      period: '2019 - 2023',
      gpa: '3.78',
    },
  ],
  certificates: [
    {
      id: 'demo-cert-1',
      name: 'Google Data Analytics Professional Certificate',
      issuer: 'Coursera / Google',
      year: '2023',
    },
  ],
};

export const DEMO_CV_VERSIONS = [
  {
    id: 'demo-cv-1',
    title: 'CV Data Analyst (Contoh Demo)',
    targetRole: 'Data Analyst',
    lang: 'id' as const,
    updatedAt: new Date().toISOString(),
    cv: {
      ...DEMO_MASTER_PROFILE,
      languages: [
        { id: 'lang-1', name: 'Bahasa Indonesia', level: 'Native / Penutur Asli' },
        { id: 'lang-2', name: 'Bahasa Inggris', level: 'Professional Working' },
      ],
    },
    design: {
      template: 'classic-ats' as const,
      fontFamily: 'inter' as const,
      accentColor: '#1e293b',
      fontSize: 'md' as const,
      spacing: 'normal' as const,
      showPhoto: false,
      photoShape: 'circle' as const,
      photoSize: 80,
      showContactIcons: true,
      headingUppercase: true,
      headingUnderline: true,
      visibleSections: {
        summary: true,
        experience: true,
        education: true,
        skills: true,
        languages: true,
        certificates: true,
      },
      sectionOrder: [
        'summary',
        'experience',
        'education',
        'skills',
        'languages',
        'certificates',
      ] as Array<'summary' | 'experience' | 'education' | 'skills' | 'languages' | 'certificates'>,
    },
  },
];

export const DEMO_APPLICATIONS: Application[] = [
  {
    id: 'demo-app-1',
    user_id: 'demo',
    cv_id: 'demo-cv-1',
    company_name: 'PT Teknologi Finansial Asia',
    position: 'Product Data Analyst',
    status: 'interview_hr',
    job_portal: 'LinkedIn',
    job_url: null,
    job_description: 'Menganalisis metrik produk, funnel akuisisi, dan menyusun eksperimen A/B testing menggunakan SQL dan Python.',
    notes: 'HR sudah menghubungi via WhatsApp untuk jadwal interview online.',
    next_schedule: new Date(Date.now() + 2 * 86400000).toISOString(),
    schedule_note: 'Interview HR via Google Meet (30 menit)',
    applied_date: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  },
  {
    id: 'demo-app-2',
    user_id: 'demo',
    cv_id: 'demo-cv-1',
    company_name: 'PT Logistik Pintar Indonesia',
    position: 'Business Intelligence Analyst',
    status: 'psikotes',
    job_portal: 'JobStreet',
    job_url: null,
    job_description: 'Membuat dashboard operasional harian dan laporan KPI manajemen.',
    notes: 'Lolos administrasi, menunggu jadwal tes logika & SQL.',
    next_schedule: new Date(Date.now() + 4 * 86400000).toISOString(),
    schedule_note: 'Tes Kemampuan Dasar & Logika Online',
    applied_date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  },
  {
    id: 'demo-app-3',
    user_id: 'demo',
    cv_id: 'demo-cv-1',
    company_name: 'PT Retail Modern Nusantara',
    position: 'Operations Data Specialist',
    status: 'administrasi',
    job_portal: 'Website Resmi',
    job_url: null,
    job_description: 'Evaluasi stok, forecasting permintaan, dan pelaporan mingguan.',
    notes: 'Lamaran terkirim melalui career portal perusahaan.',
    next_schedule: null,
    schedule_note: null,
    applied_date: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_USER_PROFILE = {
  full_name: 'Budi Santoso (Akun Demo)',
  email: 'budi.demo@ourkerja.id',
  phone: '0812-0000-0000',
  location: 'Jakarta Selatan, DKI Jakarta',
  linkedin_url: 'linkedin.com/in/budisantoso-demo',
  portfolio_url: 'budisantoso-demo.vercel.app',
  summary: DEMO_MASTER_PROFILE.summary,
  skills: DEMO_MASTER_PROFILE.skills,
  weekly_target: 5,
};
