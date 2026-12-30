'use client';

import React, { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import PhotoCropperModal from '@/components/PhotoCropperModal';
import { createClient } from '@/lib/supabase/client';
import { DEMO_CV_VERSIONS } from '@/lib/demoData';
import {
  FileText,
  Palette,
  Download,
  Languages,
  Sparkles,
  Plus,
  Trash2,
  ListPlus,
  Camera,
  Eye,
  EyeOff,
  Check,
  LayoutTemplate,
  ChevronRight,
  ChevronDown,
  Save,
  CheckCircle2,
  Phone,
  Mail,
  Globe,
  MapPin,
  ArrowUp,
  ArrowDown,
  X,
  FolderOpen,
  Crop,
  Loader2,
  Lock,
} from 'lucide-react';

interface ExpItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

interface EduItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  gpa: string;
}

interface LangItem {
  id: string;
  name: string;
  level: string;
}

interface CertItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

interface CvContentState {
  photoUrl: string;
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  linkedin: string;
  location: string;
  summary: string;
  experiences: ExpItem[];
  educations: EduItem[];
  skills: string;
  languages: LangItem[];
  certificates: CertItem[];
}

type TemplateId = 'classic-ats' | 'modern-split' | 'executive-clean' | 'minimal-grid';

interface DesignSettings {
  template: TemplateId;
  fontFamily: 'inter' | 'georgia' | 'montserrat' | 'mono';
  accentColor: string;
  fontSize: 'sm' | 'md' | 'lg';
  spacing: 'compact' | 'normal' | 'relaxed';
  showPhoto: boolean;
  photoShape: 'circle' | 'rounded' | 'square';
  photoSize: number; // pixel width/height (e.g. 64 - 140)
  showContactIcons: boolean;
  headingUppercase: boolean;
  headingUnderline: boolean;
  visibleSections: {
    summary: boolean;
    experience: boolean;
    education: boolean;
    skills: boolean;
    languages: boolean;
    certificates: boolean;
  };
  sectionOrder: Array<'summary' | 'experience' | 'education' | 'skills' | 'languages' | 'certificates'>;
}

interface SavedCvVersion {
  id: string;
  title: string;
  targetRole: string;
  lang: 'id' | 'en';
  updatedAt: string;
  cv: CvContentState;
  design: DesignSettings;
}

const DEFAULT_CV: CvContentState = {
  photoUrl: '',
  fullName: 'Nama Lengkap Anda',
  headline: 'Posisi Target / Bidang Keahlian',
  phone: '081234567890',
  email: 'nama@email.com',
  linkedin: 'linkedin.com/in/username',
  location: 'Jakarta, Indonesia',
  summary:
    'Profesional yang berorientasi pada hasil dengan pengalaman dalam analisis data, pengelolaan sistem, dan kolaborasi lintas tim untuk mendorong efisiensi operasional.',
  experiences: [
    {
      id: 'exp-1',
      role: 'Data & IT Support Analyst',
      company: 'PT Teknologi Nusantara',
      period: '01/2025 - Sekarang',
      description: [
        '• Mengelola dan mengoptimalkan database relasional (PostgreSQL, MySQL) sehingga meningkatkan kecepatan query hingga 20%.',
        '• Menyelesaikan rata-rata 30+ kendala teknis per minggu dengan tingkat kepatuhan SLA sebesar 95%.',
      ].join('\n'),
    },
  ],
  educations: [
    {
      id: 'edu-1',
      institution: 'Universitas Indonesia',
      degree: 'S1 Teknik Informatika',
      period: '2020 - 2024',
      gpa: '3.85',
    },
  ],
  skills: [
    'Data & Analytics: SQL (PostgreSQL, MySQL), Python, Microsoft Excel',
    'IT & Infrastructure: Linux OS, Troubleshooting, Server Configuration',
    'Tools & Methodologies: JIRA, Git/GitHub, Agile',
  ].join('\n'),
  languages: [
    { id: 'lang-1', name: 'Bahasa Indonesia', level: 'Native / Penutur Asli' },
    { id: 'lang-2', name: 'Bahasa Inggris', level: 'Professional Working' },
  ],
  certificates: [
    {
      id: 'cert-1',
      name: 'Google Data Analytics Certificate',
      issuer: 'Coursera / Google',
      year: '2024',
    },
  ],
};

const DEFAULT_DESIGN: DesignSettings = {
  template: 'classic-ats',
  fontFamily: 'inter',
  accentColor: '#1e293b',
  fontSize: 'md',
  spacing: 'normal',
  showPhoto: true,
  photoShape: 'circle',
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
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'languages', 'certificates'],
};

const TEMPLATES: Array<{ id: TemplateId; name: string; tag: string; desc: string }> = [
  {
    id: 'classic-ats',
    name: 'Classic ATS Single-Column',
    tag: 'ATS-FRIENDLY #1',
    desc: 'Tata letak satu kolom standar industri yang paling mudah dibaca mesin ATS.',
  },
  {
    id: 'modern-split',
    name: 'Modern Two-Column Pro',
    tag: 'MODERN CLEAN',
    desc: 'Kolom utama untuk pengalaman & proyek, kolom kanan untuk keahlian, bahasa & sertifikat.',
  },
  {
    id: 'executive-clean',
    name: 'Executive Accent Header',
    tag: 'CORPORATE',
    desc: 'Garis aksen elegan di bagian atas dengan tipografi tegas untuk posisi senior & manajerial.',
  },
  {
    id: 'minimal-grid',
    name: 'Minimalist Swiss Grid',
    tag: 'TECH & STARTUP',
    desc: 'Tampilan bersih tanpa garis berlebih, menonjolkan pencapaian terukur dan keahlian teknis.',
  },
];

export default function WozberStyleCvBuilderPage() {
  const supabase = createClient();
  const [userId, setUserId] = useState<string | null>(null);
  const isDemoMode = !userId;

  // Multi-version CV management (Revisi 2)
  const [savedVersions, setSavedVersions] = useState<SavedCvVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string>('new');
  const [cvTitle, setCvTitle] = useState('CV Utama');
  const [targetRole, setTargetRole] = useState('');
  const [cvLang, setCvLang] = useState<'id' | 'en'>('id');
  const [translating, setTranslating] = useState(false);

  // UI tabs & modals
  const [rightTab, setRightTab] = useState<'editor' | 'design'>('editor');
  const [openSection, setOpenSection] = useState<string>('personal');
  const [templateModalOpen, setTemplateModalOpen] = useState(false);

  // Photo Cropper
  const [rawPhotoForCrop, setRawPhotoForCrop] = useState('');
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const [cv, setCv] = useState<CvContentState>(DEFAULT_CV);
  const [design, setDesign] = useState<DesignSettings>(DEFAULT_DESIGN);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3400);
  };

  const normalizeCvObject = (raw: Record<string, unknown>): CvContentState => {
    const rawExps = Array.isArray(raw.experiences) ? raw.experiences : [];
    const experiences: ExpItem[] = rawExps.map((item: unknown, idx: number) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const descVal = obj.description ?? obj.achievements ?? obj.details ?? '';
      return {
        id: String(obj.id || `exp-${Date.now()}-${idx}`),
        role: String(obj.role || obj.position || obj.title || ''),
        company: String(obj.company || obj.organization || ''),
        period: String(obj.period || obj.duration || ''),
        description: Array.isArray(descVal) ? descVal.join('\n') : String(descVal || ''),
      };
    });

    const rawEdus = Array.isArray(raw.educations) ? raw.educations : [];
    const educations: EduItem[] = rawEdus.map((item: unknown, idx: number) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: String(obj.id || `edu-${Date.now()}-${idx}`),
        institution: String(obj.institution || obj.school || obj.university || ''),
        degree: String(obj.degree || obj.major || ''),
        period: String(obj.period || obj.year || ''),
        gpa: String(obj.gpa || ''),
      };
    });

    const skillsVal = raw.skills;
    const skills = Array.isArray(skillsVal)
      ? skillsVal.join('\n')
      : typeof skillsVal === 'string'
      ? skillsVal
      : DEFAULT_CV.skills;

    return {
      photoUrl: String(raw.photoUrl || raw.photo_url || ''),
      fullName: String(raw.fullName || raw.full_name || DEFAULT_CV.fullName),
      headline: String(raw.headline || DEFAULT_CV.headline),
      phone: String(raw.phone || DEFAULT_CV.phone),
      email: String(raw.email || DEFAULT_CV.email),
      linkedin: String(raw.linkedin || DEFAULT_CV.linkedin),
      location: String(raw.location || DEFAULT_CV.location),
      summary: String(raw.summary || DEFAULT_CV.summary),
      experiences: experiences.length ? experiences : DEFAULT_CV.experiences,
      educations: educations.length ? educations : DEFAULT_CV.educations,
      skills,
      languages:
        Array.isArray(raw.languages) && raw.languages.length
          ? (raw.languages as LangItem[])
          : DEFAULT_CV.languages,
      certificates:
        Array.isArray(raw.certificates) && raw.certificates.length
          ? (raw.certificates as CertItem[])
          : DEFAULT_CV.certificates,
    };
  };

  useEffect(() => {
    async function init() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        localStorage.removeItem('kerjakita_cv_versions');
        localStorage.removeItem('kerjakita_master_profile');
        localStorage.removeItem('ourkerja_active_cv');
        const demoVer = DEMO_CV_VERSIONS[0];
        setSavedVersions(DEMO_CV_VERSIONS);
        setSelectedVersionId(demoVer.id);
        setCvTitle(demoVer.title);
        setTargetRole(demoVer.targetRole);
        setCvLang(demoVer.lang);
        setCv(normalizeCvObject(demoVer.cv as unknown as Record<string, unknown>));
        setDesign({ ...DEFAULT_DESIGN, ...demoVer.design });
        return;
      }

      setUserId(userData.user.id);

      // Load saved versions from localStorage first for logged-in user
      const localListRaw = localStorage.getItem('kerjakita_cv_versions');
      let localList: SavedCvVersion[] = [];
      if (localListRaw) {
        try {
          localList = JSON.parse(localListRaw);
          setSavedVersions(localList);
        } catch {
          // ignore
        }
      }

      if (localList.length > 0) {
        const latest = localList[0];
        setSelectedVersionId(latest.id);
        setCvTitle(latest.title);
        setTargetRole(latest.targetRole || '');
        setCvLang(latest.lang || 'id');
        setCv(normalizeCvObject(latest.cv as unknown as Record<string, unknown>));
        setDesign({ ...DEFAULT_DESIGN, ...latest.design });
      } else {
        const master = localStorage.getItem('kerjakita_master_profile');
        if (master) {
          try {
            pullFromMasterObject(JSON.parse(master));
          } catch {
            // ignore
          }
        }
      }

      const { data: dbCvs } = await supabase
        .from('cvs')
        .select('*')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false });

      if (dbCvs && dbCvs.length > 0) {
        const mapped: SavedCvVersion[] = dbCvs.map((row: Record<string, unknown>) => {
          const contentObj = (row.content || {}) as Record<string, unknown>;
          const innerCv = (contentObj.cv || contentObj) as Record<string, unknown>;
          const innerDesign = (contentObj.design || {}) as Partial<DesignSettings>;
          return {
            id: String(row.id),
            title: String(row.title || 'CV Tersimpan'),
            targetRole: String(row.target_role || ''),
            lang: (contentObj.lang === 'en' ? 'en' : 'id') as 'id' | 'en',
            updatedAt: String(row.created_at || new Date().toISOString()),
            cv: normalizeCvObject(innerCv),
            design: { ...DEFAULT_DESIGN, ...innerDesign },
          };
        });
        setSavedVersions(mapped);
        localStorage.setItem('kerjakita_cv_versions', JSON.stringify(mapped));
      }
    }
    init();
  }, [supabase]);

  const pullFromMasterObject = (p: Record<string, unknown>) => {
    const normalized = normalizeCvObject(p);
    setCv((prev) => ({
      ...prev,
      ...normalized,
      photoUrl: normalized.photoUrl || prev.photoUrl,
      languages:
        Array.isArray(p.languages) && p.languages.length
          ? (p.languages as LangItem[])
          : prev.languages,
      certificates:
        Array.isArray(p.certificates) && p.certificates.length
          ? (p.certificates as CertItem[])
          : prev.certificates,
    }));
  };

  const handleSelectVersion = (verId: string) => {
    setSelectedVersionId(verId);
    if (verId === 'new') {
      setCvTitle('CV Baru');
      setTargetRole('');
      setCvLang('id');
      const master = localStorage.getItem('kerjakita_master_profile');
      if (master) {
        try {
          pullFromMasterObject(JSON.parse(master));
          showToast('Draft CV baru dibuat dari Master Profile!');
          return;
        } catch {
          // ignore
        }
      }
      setCv(DEFAULT_CV);
      setDesign(DEFAULT_DESIGN);
      return;
    }

    const found = savedVersions.find((v) => v.id === verId);
    if (found) {
      setCvTitle(found.title);
      setTargetRole(found.targetRole || '');
      setCvLang(found.lang || 'id');
      setCv(normalizeCvObject(found.cv as unknown as Record<string, unknown>));
      setDesign({ ...DEFAULT_DESIGN, ...found.design });
      showToast(`Memuat versi "${found.title}"`);
    }
  };

  const handleDeleteVersion = async (verId: string) => {
    if (verId === 'new') return;
    const filtered = savedVersions.filter((v) => v.id !== verId);
    setSavedVersions(filtered);
    localStorage.setItem('kerjakita_cv_versions', JSON.stringify(filtered));
    if (userId) {
      await supabase.from('cvs').delete().eq('id', verId);
    }
    handleSelectVersion(filtered[0]?.id || 'new');
    showToast('Versi CV berhasil dihapus.');
  };

  const handleSyncFromMaster = async () => {
    const localMaster = localStorage.getItem('kerjakita_master_profile');
    if (localMaster) {
      pullFromMasterObject(JSON.parse(localMaster));
    }
    if (userId) {
      const { data } = await supabase
        .from('career_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (data) pullFromMasterObject(data);
    }
    showToast('Data berhasil ditarik dari Master Career Profile!');
  };

  // Revisi 3: Translate seluruh isi konten CV (bukan hanya judul section)
  const handleLanguageSwitch = async (target: 'id' | 'en') => {
    if (target === cvLang || translating) return;
    setTranslating(true);
    try {
      const res = await fetch('/api/ai/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'translate_cv',
          payload: { targetLang: target, cvData: cv },
        }),
      });
      const data = await res.json();
      if (data.translated) {
        const normalizedTranslated = normalizeCvObject(data.translated);
        setCv((prev) => ({
          ...prev,
          ...normalizedTranslated,
          photoUrl: prev.photoUrl, // keep original base64 photo intact
        }));
        setCvLang(target);
        showToast(
          target === 'en'
            ? 'Seluruh isi CV & judul section diterjemahkan ke Bahasa Inggris (EN)!'
            : 'Seluruh isi CV & judul section diterjemahkan ke Bahasa Indonesia (ID)!'
        );
      } else {
        showToast(data.error || 'Gagal menerjemahkan CV.');
      }
    } catch {
      showToast('Terjadi kesalahan koneksi saat menerjemahkan CV.');
    } finally {
      setTranslating(false);
    }
  };

  const handlePhotoFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawPhotoForCrop(String(reader.result || ''));
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenReCrop = () => {
    if (!cv.photoUrl) return;
    setRawPhotoForCrop(cv.photoUrl);
    setCropModalOpen(true);
  };

  const addBulletToExp = (expId: string) => {
    const NL = String.fromCharCode(10);
    setCv((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) => {
        if (item.id !== expId) return item;
        const trimmed = String(item.description || '').trim();
        return {
          ...item,
          description: trimmed ? `${trimmed}${NL}• ` : '• ',
        };
      }),
    }));
  };

  const handleSaveCv = async () => {
    const isNew = selectedVersionId === 'new';
    const versionId = isNew ? `cv-${Date.now()}` : selectedVersionId;
    const newEntry: SavedCvVersion = {
      id: versionId,
      title: cvTitle.trim() || 'CV Tanpa Judul',
      targetRole: targetRole.trim() || cv.headline,
      lang: cvLang,
      updatedAt: new Date().toISOString(),
      cv,
      design,
    };

    const updatedList = isNew
      ? [newEntry, ...savedVersions]
      : savedVersions.map((v) => (v.id === versionId ? newEntry : v));

    setSavedVersions(updatedList);
    setSelectedVersionId(versionId);
    localStorage.setItem('kerjakita_cv_versions', JSON.stringify(updatedList));
    localStorage.setItem('ourkerja_active_cv', JSON.stringify(cv));

    if (userId) {
      if (isNew) {
        const { data } = await supabase
          .from('cvs')
          .insert({
            user_id: userId,
            title: newEntry.title,
            target_role: newEntry.targetRole,
            content: { cv, design, lang: cvLang },
          })
          .select('id')
          .single();
        if (data?.id) {
          const dbId = String(data.id);
          const synced = updatedList.map((v) => (v.id === versionId ? { ...v, id: dbId } : v));
          setSavedVersions(synced);
          setSelectedVersionId(dbId);
          localStorage.setItem('kerjakita_cv_versions', JSON.stringify(synced));
        }
      } else {
        await supabase
          .from('cvs')
          .update({
            title: newEntry.title,
            target_role: newEntry.targetRole,
            content: { cv, design, lang: cvLang },
          })
          .eq('id', versionId);
      }
    }

    showToast(`Versi "${newEntry.title}" berhasil disimpan!`);
  };

  const moveSectionOrder = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= design.sectionOrder.length) return;
    const copy = [...design.sectionOrder];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    setDesign((prev) => ({ ...prev, sectionOrder: copy }));
  };

  const labels =
    cvLang === 'en'
      ? {
          summary: 'SUMMARY',
          experience: 'EXPERIENCE',
          education: 'EDUCATION',
          skills: 'SKILLS',
          languages: 'LANGUAGES',
          certificates: 'CERTIFICATES',
          gpa: 'GPA',
        }
      : {
          summary: 'RINGKASAN PROFESIONAL',
          experience: 'PENGALAMAN KERJA',
          education: 'PENDIDIKAN',
          skills: 'KEAHLIAN & PERANGKAT LUNAK',
          languages: 'BAHASA',
          certificates: 'SERTIFIKASI',
          gpa: 'IPK',
        };

  const fontClass =
    design.fontFamily === 'georgia'
      ? 'font-serif'
      : design.fontFamily === 'mono'
      ? 'font-mono'
      : 'font-sans';

  const baseTextClass =
    design.fontSize === 'sm'
      ? 'text-[10.5px] leading-[1.45]'
      : design.fontSize === 'lg'
      ? 'text-[12.5px] leading-[1.6]'
      : 'text-[11.5px] leading-[1.52]';

  const sectionGapClass =
    design.spacing === 'compact'
      ? 'space-y-3'
      : design.spacing === 'relaxed'
      ? 'space-y-6'
      : 'space-y-4';

  const photoRadiusClass =
    design.photoShape === 'circle'
      ? 'rounded-full'
      : design.photoShape === 'rounded'
      ? 'rounded-2xl'
      : 'rounded-none';

  const renderBulletLines = (raw?: string | null) => {
    const lines = String(raw || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return null;
    return (
      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
        {lines.map((line, i) => (
          <li key={i}>{line.replace(/^[•\-*]\s*/, '')}</li>
        ))}
      </ul>
    );
  };

  const renderSkillLines = (raw?: string | null) => {
    const lines = String(raw || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return (
      <div className="space-y-1 text-slate-700">
        {lines.map((line, idx) => {
          const colonIdx = line.indexOf(':');
          if (colonIdx > 0 && colonIdx < 35) {
            const cat = line.slice(0, colonIdx);
            const rest = line.slice(colonIdx + 1);
            return (
              <p key={idx}>
                <strong className="font-semibold text-slate-900">{cat}:</strong>
                {rest}
              </p>
            );
          }
          return <p key={idx}>{line}</p>;
        })}
      </div>
    );
  };

  const renderSectionBlock = (secKey: DesignSettings['sectionOrder'][number]) => {
    if (!design.visibleSections[secKey]) return null;

    const Heading = ({ title }: { title: string }) => (
      <h3
        style={{
          color: design.accentColor,
          borderColor: design.headingUnderline ? '#cbd5e1' : 'transparent',
        }}
        className={`mb-2 pb-1 text-[11px] font-extrabold tracking-wider ${
          design.headingUppercase ? 'uppercase' : ''
        } ${design.headingUnderline ? 'border-b' : ''}`}
      >
        {title}
      </h3>
    );

    if (secKey === 'summary' && String(cv.summary || '').trim()) {
      return (
        <section key="summary">
          <Heading title={labels.summary} />
          <p className="whitespace-pre-line text-slate-700">{cv.summary}</p>
        </section>
      );
    }

    if (secKey === 'experience' && cv.experiences.length > 0) {
      return (
        <section key="experience">
          <Heading title={labels.experience} />
          <div className="space-y-3">
            {cv.experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">{exp.role}</p>
                  <span className="shrink-0 text-[10px] font-medium text-slate-500">
                    {exp.period}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-500">{exp.company}</p>
                {renderBulletLines(exp.description)}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (secKey === 'education' && cv.educations.length > 0) {
      return (
        <section key="education">
          <Heading title={labels.education} />
          <div className="space-y-2">
            {cv.educations.map((edu) => (
              <div key={edu.id} className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{edu.institution}</p>
                  <p className="text-slate-700">
                    {edu.degree}
                    {edu.gpa ? ` — ${labels.gpa}: ${edu.gpa}` : ''}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-medium text-slate-500">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (secKey === 'skills' && String(cv.skills || '').trim()) {
      return (
        <section key="skills">
          <Heading title={labels.skills} />
          {renderSkillLines(cv.skills)}
        </section>
      );
    }

    if (secKey === 'languages' && cv.languages.length > 0) {
      return (
        <section key="languages">
          <Heading title={labels.languages} />
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            {cv.languages.map((l) => (
              <div key={l.id} className="flex justify-between text-slate-700">
                <span className="font-semibold text-slate-900">{l.name}</span>
                <span className="text-slate-500">{l.level}</span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (secKey === 'certificates' && cv.certificates.length > 0) {
      return (
        <section key="certificates">
          <Heading title={labels.certificates} />
          <div className="space-y-1">
            {cv.certificates.map((c) => (
              <div key={c.id} className="flex justify-between text-slate-700">
                <span>
                  <strong className="font-semibold text-slate-900">{c.name}</strong>
                  {c.issuer ? ` — ${c.issuer}` : ''}
                </span>
                <span className="text-slate-500">{c.year}</span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <AppShell>
      {/* Top Studio Header + Multi-Version Bar (Career OS Style) */}
      <div className="mb-5 space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">CV Builder ATS-Friendly</h1>
            <p className="text-xs text-slate-500">
              Tarik data dari Master Profile dan kelola beberapa versi CV untuk posisi berbeda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncFromMaster}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Tarik dari Master Profile
            </button>

            {/* Toggle Bahasa ID <-> EN (Full Translate) */}
            <div
              title={isDemoMode ? 'Login untuk menggunakan Translate AI' : undefined}
              className={`flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 ${
                isDemoMode ? 'pointer-events-none opacity-45' : ''
              }`}
            >
              <Languages className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
              <button
                type="button"
                disabled={translating || isDemoMode}
                onClick={() => handleLanguageSwitch('id')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  cvLang === 'id'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                disabled={translating || isDemoMode}
                onClick={() => handleLanguageSwitch('en')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  cvLang === 'en'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {translating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'EN'}
              </button>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setRightTab('editor')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'editor'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Editor
              </button>
              <button
                type="button"
                onClick={() => setRightTab('design')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'design'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                Design
              </button>
            </div>

            <button
              type="button"
              disabled={isDemoMode}
              onClick={handleSaveCv}
              title={isDemoMode ? 'Login untuk menyimpan versi CV' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                isDemoMode
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isDemoMode ? <Lock className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5 text-indigo-600" />}
              Simpan Versi CV
            </button>

            <button
              type="button"
              disabled={isDemoMode}
              onClick={() => window.print()}
              title={isDemoMode ? 'Login untuk mengekspor CV ke PDF' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm ${
                isDemoMode
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isDemoMode ? <Lock className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
              {isDemoMode ? 'Login untuk Unduh PDF' : 'Simpan PDF / Cetak'}
            </button>
          </div>
        </div>

        {/* Multi-Version Selector Bar (Sesuai screenshot sebelumnya) */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              <FolderOpen className="h-3.5 w-3.5" /> Pilih / Buat Versi CV
            </label>
            <div className="flex items-center gap-1.5">
              <select
                value={selectedVersionId}
                onChange={(e) => handleSelectVersion(e.target.value)}
                className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                <option value="new">+ Buat Draft CV Baru</option>
                {savedVersions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.lang.toUpperCase()})
                  </option>
                ))}
              </select>
              {selectedVersionId !== 'new' && (
                <button
                  type="button"
                  onClick={() => handleDeleteVersion(selectedVersionId)}
                  title="Hapus Versi CV ini"
                  className="rounded-xl border border-red-200 bg-white p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Nama Versi CV
            </label>
            <input
              type="text"
              value={cvTitle}
              onChange={(e) => setCvTitle(e.target.value)}
              placeholder="Misal: CV Utama / CV Data Analyst"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800"
            />
          </div>

          <div className="md:col-span-4">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Target Posisi (Opsional)
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Misal: QA Engineer / Data Analyst"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800"
            />
          </div>
        </div>
      </div>

      {toastMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 print:hidden">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          {toastMsg}
        </div>
      )}

      {/* Workspace 2 Kolom (Scrollable Independent Panels) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
        {/* KIRI: Lembar Pratinjau Dokumen CV */}
        <div className="lg:col-span-7 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-1.5 print:max-h-none print:overflow-visible print:w-full">
          <div
            id="cv-print-sheet"
            className={`mx-auto min-h-[960px] w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 print:min-h-0 print:max-w-none print:border-none print:p-0 ${fontClass} ${baseTextClass}`}
          >
            {design.template === 'executive-clean' && (
              <div
                style={{ backgroundColor: design.accentColor }}
                className="-mx-8 -mt-8 mb-6 h-2.5 sm:-mx-10 sm:-mt-10 print:mx-0 print:mt-0"
              />
            )}

            <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                {design.showPhoto && cv.photoUrl && (
                  <img
                    src={cv.photoUrl}
                    alt={cv.fullName}
                    style={{
                      width: `${design.photoSize}px`,
                      height: `${design.photoSize}px`,
                    }}
                    className={`shrink-0 border border-slate-200 object-cover ${photoRadiusClass}`}
                  />
                )}
                <div>
                  <h1
                    style={{ color: design.accentColor }}
                    className="text-2xl font-extrabold tracking-tight"
                  >
                    {cv.fullName}
                  </h1>
                  {cv.headline && (
                    <p className="mt-0.5 text-sm font-medium text-slate-600">{cv.headline}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-slate-600">
                {cv.phone && (
                  <p className="flex items-center gap-1.5">
                    {design.showContactIcons && <Phone className="h-3 w-3 text-slate-400" />}
                    <span>{cv.phone}</span>
                  </p>
                )}
                {cv.email && (
                  <p className="flex items-center gap-1.5">
                    {design.showContactIcons && <Mail className="h-3 w-3 text-slate-400" />}
                    <span>{cv.email}</span>
                  </p>
                )}
                {cv.linkedin && (
                  <p className="flex items-center gap-1.5">
                    {design.showContactIcons && <Globe className="h-3 w-3 text-slate-400" />}
                    <span>{cv.linkedin}</span>
                  </p>
                )}
                {cv.location && (
                  <p className="flex items-center gap-1.5">
                    {design.showContactIcons && <MapPin className="h-3 w-3 text-slate-400" />}
                    <span>{cv.location}</span>
                  </p>
                )}
              </div>
            </header>

            {design.template === 'modern-split' ? (
              <div className="grid grid-cols-12 gap-6">
                <div className={`col-span-8 ${sectionGapClass}`}>
                  {design.sectionOrder
                    .filter((k) => ['summary', 'experience', 'education'].includes(k))
                    .map((k) => renderSectionBlock(k))}
                </div>
                <div className={`col-span-4 border-l border-slate-100 pl-4 ${sectionGapClass}`}>
                  {design.sectionOrder
                    .filter((k) => ['skills', 'languages', 'certificates'].includes(k))
                    .map((k) => renderSectionBlock(k))}
                </div>
              </div>
            ) : (
              <div className={sectionGapClass}>
                {design.sectionOrder.map((secKey) => renderSectionBlock(secKey))}
              </div>
            )}
          </div>
        </div>

        {/* KANAN: Panel Editor & Design */}
        <div className="lg:col-span-5 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-1 print:hidden">
          {rightTab === 'editor' ? (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Resume Sections</h2>
                <span className="text-[11px] font-medium text-slate-400">
                  Klik bagian untuk mengedit
                </span>
              </div>

              {/* Accordion 1: Personal Details + Photo Crop */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'personal' ? '' : 'personal')}
                  className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3 text-left text-xs font-bold text-slate-800 hover:bg-slate-100/70"
                >
                  <span>Personal Details & Foto</span>
                  {openSection === 'personal' ? (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {openSection === 'personal' && (
                  <div className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
                        <Camera className="h-3.5 w-3.5" />
                        {cv.photoUrl ? 'Ganti Foto' : 'Unggah Foto'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoFileSelected}
                          className="hidden"
                        />
                      </label>

                      {cv.photoUrl && (
                        <button
                          type="button"
                          onClick={handleOpenReCrop}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Crop className="h-3.5 w-3.5" /> Sesuaikan Bingkai
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setDesign((prev) => ({ ...prev, showPhoto: !prev.showPhoto }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        {design.showPhoto ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-emerald-600" /> Tampil
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5 text-slate-400" /> Sembunyi
                          </>
                        )}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={cv.fullName}
                      onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                      placeholder="Nama Lengkap"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={cv.headline}
                      onChange={(e) => setCv({ ...cv, headline: e.target.value })}
                      placeholder="Headline / Posisi Target"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cv.phone}
                        onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                        placeholder="No. Telepon"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                      <input
                        type="email"
                        value={cv.email}
                        onChange={(e) => setCv({ ...cv, email: e.target.value })}
                        placeholder="Email"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={cv.linkedin}
                        onChange={(e) => setCv({ ...cv, linkedin: e.target.value })}
                        placeholder="LinkedIn / GitHub"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={cv.location}
                        onChange={(e) => setCv({ ...cv, location: e.target.value })}
                        placeholder="Kota, Negara"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion 2: Summary */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'summary' ? '' : 'summary')}
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Summary
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          summary: !d.visibleSections.summary,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.summary ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'summary' && (
                  <div className="p-4">
                    <textarea
                      rows={4}
                      value={cv.summary}
                      onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed"
                    />
                  </div>
                )}
              </div>

              {/* Accordion 3: Experience */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSection(openSection === 'experience' ? '' : 'experience')
                    }
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Experience ({cv.experiences.length})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          experience: !d.visibleSections.experience,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.experience ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'experience' && (
                  <div className="space-y-3 p-4">
                    {cv.experiences.map((exp, idx) => (
                      <div key={exp.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500">
                            Pengalaman #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCv((prev) => ({
                                ...prev,
                                experiences: prev.experiences.filter((x) => x.id !== exp.id),
                              }))
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              experiences: prev.experiences.map((x) =>
                                x.id === exp.id ? { ...x, role: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Jabatan"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                experiences: prev.experiences.map((x) =>
                                  x.id === exp.id ? { ...x, company: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder="Perusahaan"
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                experiences: prev.experiences.map((x) =>
                                  x.id === exp.id ? { ...x, period: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder="Periode"
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] font-semibold text-slate-500">
                            Poin Pencapaian:
                          </span>
                          <button
                            type="button"
                            onClick={() => addBulletToExp(exp.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-600 hover:bg-indigo-100"
                          >
                            <ListPlus className="h-3 w-3" /> + Pointer (•)
                          </button>
                        </div>
                        <textarea
                          rows={4}
                          value={exp.description || ''}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              experiences: prev.experiences.map((x) =>
                                x.id === exp.id ? { ...x, description: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 p-2 text-xs leading-relaxed"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setCv((prev) => ({
                          ...prev,
                          experiences: [
                            ...prev.experiences,
                            {
                              id: `exp-${Date.now()}`,
                              role: '',
                              company: '',
                              period: '',
                              description: '• ',
                            },
                          ],
                        }))
                      }
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-300 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pengalaman
                    </button>
                  </div>
                )}
              </div>

              {/* Accordion 4: Education */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'education' ? '' : 'education')}
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Education ({cv.educations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          education: !d.visibleSections.education,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.education ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'education' && (
                  <div className="space-y-3 p-4">
                    {cv.educations.map((edu) => (
                      <div key={edu.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              educations: prev.educations.map((x) =>
                                x.id === edu.id ? { ...x, institution: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Universitas / Institusi"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                educations: prev.educations.map((x) =>
                                  x.id === edu.id ? { ...x, degree: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder="Jurusan"
                            className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={edu.gpa}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                educations: prev.educations.map((x) =>
                                  x.id === edu.id ? { ...x, gpa: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder="IPK"
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={edu.period}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              educations: prev.educations.map((x) =>
                                x.id === edu.id ? { ...x, period: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="2020 - 2024"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion 5: Skills */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'skills' ? '' : 'skills')}
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Skills (Multi-Baris)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          skills: !d.visibleSections.skills,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.skills ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'skills' && (
                  <div className="p-4">
                    <p className="mb-1.5 text-[11px] text-slate-500">
                      Tekan <strong>Enter</strong> untuk membuat baris baru di CV.
                    </p>
                    <textarea
                      rows={5}
                      value={cv.skills}
                      onChange={(e) => setCv({ ...cv, skills: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed"
                    />
                  </div>
                )}
              </div>

              {/* Accordion 6: Languages */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'languages' ? '' : 'languages')}
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Languages ({cv.languages.length})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          languages: !d.visibleSections.languages,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.languages ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'languages' && (
                  <div className="space-y-2 p-4">
                    {cv.languages.map((lang) => (
                      <div key={lang.id} className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={lang.name}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              languages: prev.languages.map((x) =>
                                x.id === lang.id ? { ...x, name: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Bahasa"
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={lang.level}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              languages: prev.languages.map((x) =>
                                x.id === lang.id ? { ...x, level: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Tingkat (Fluent / Native)"
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setCv((prev) => ({
                          ...prev,
                          languages: [
                            ...prev.languages,
                            { id: `lang-${Date.now()}`, name: '', level: '' },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Tambah Bahasa
                    </button>
                  </div>
                )}
              </div>

              {/* Accordion 7: Certificates */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSection(openSection === 'certificates' ? '' : 'certificates')
                    }
                    className="flex-1 text-left text-xs font-bold text-slate-800"
                  >
                    Certificates ({cv.certificates.length})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDesign((d) => ({
                        ...d,
                        visibleSections: {
                          ...d.visibleSections,
                          certificates: !d.visibleSections.certificates,
                        },
                      }))
                    }
                    className="mr-2 text-slate-400 hover:text-indigo-600"
                  >
                    {design.visibleSections.certificates ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
                {openSection === 'certificates' && (
                  <div className="space-y-2 p-4">
                    {cv.certificates.map((cert) => (
                      <div key={cert.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={cert.name}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((x) =>
                                x.id === cert.id ? { ...x, name: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Nama Sertifikat"
                          className="col-span-6 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((x) =>
                                x.id === cert.id ? { ...x, issuer: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Penerbit"
                          className="col-span-4 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={cert.year}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((x) =>
                                x.id === cert.id ? { ...x, year: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Tahun"
                          className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setCv((prev) => ({
                          ...prev,
                          certificates: [
                            ...prev.certificates,
                            { id: `cert-${Date.now()}`, name: '', issuer: '', year: '' },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Tambah Sertifikat
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* TAB DESIGN (Revisi 4: Photo Size Slider + Frame Shape) */
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Template ATS
                </p>
                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
                      <LayoutTemplate className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {TEMPLATES.find((t) => t.id === design.template)?.name}
                      </p>
                      <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {TEMPLATES.find((t) => t.id === design.template)?.tag}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600">Ganti →</span>
                </button>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pengaturan Foto & Bingkai
                </p>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Bentuk Bingkai (Frame)</span>
                  <div className="flex rounded-lg bg-slate-100 p-0.5">
                    {(
                      [
                        { id: 'circle', label: 'Bulat' },
                        { id: 'rounded', label: 'Rounded' },
                        { id: 'square', label: 'Kotak' },
                      ] as const
                    ).map((shp) => (
                      <button
                        key={shp.id}
                        type="button"
                        onClick={() => setDesign({ ...design, photoShape: shp.id })}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          design.photoShape === shp.id
                            ? 'bg-white text-indigo-600 shadow-2xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {shp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Ukuran Foto</span>
                    <span className="font-bold text-indigo-600">{design.photoSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={56}
                    max={140}
                    step={4}
                    value={design.photoSize}
                    onChange={(e) =>
                      setDesign({ ...design, photoSize: parseInt(e.target.value, 10) })
                    }
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Tipografi & Warna
                </p>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Font Utama</span>
                  <select
                    value={design.fontFamily}
                    onChange={(e) =>
                      setDesign({
                        ...design,
                        fontFamily: e.target.value as DesignSettings['fontFamily'],
                      })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="inter">Inter / Sans Modern</option>
                    <option value="montserrat">Montserrat / Geometric</option>
                    <option value="georgia">Georgia / Classic Serif</option>
                    <option value="mono">Monospace / Tech</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Ukuran Teks</span>
                  <div className="flex rounded-lg bg-slate-100 p-0.5">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setDesign({ ...design, fontSize: sz })}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase ${
                          design.fontSize === sz
                            ? 'bg-white text-indigo-600 shadow-2xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Section Spacing</span>
                  <select
                    value={design.spacing}
                    onChange={(e) =>
                      setDesign({
                        ...design,
                        spacing: e.target.value as DesignSettings['spacing'],
                      })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="compact">Compact (Padat)</option>
                    <option value="normal">Default (50%)</option>
                    <option value="relaxed">Relaxed (Lega)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Title Colour</span>
                  <div className="flex items-center gap-1.5">
                    {['#1e293b', '#4f46e5', '#0f766e', '#1d4ed8', '#7c2d12'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setDesign({ ...design, accentColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`h-5 w-5 rounded-full border ${
                          design.accentColor === hex
                            ? 'ring-2 ring-indigo-500 ring-offset-1'
                            : 'border-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Heading Underlines</span>
                  <input
                    type="checkbox"
                    checked={design.headingUnderline}
                    onChange={(e) =>
                      setDesign({ ...design, headingUnderline: e.target.checked })
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Contact Icons</span>
                  <input
                    type="checkbox"
                    checked={design.showContactIcons}
                    onChange={(e) =>
                      setDesign({ ...design, showContactIcons: e.target.checked })
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Section Order (Urutan Bagian)
                </p>
                <div className="space-y-1.5">
                  {design.sectionOrder.map((sec, idx) => (
                    <div
                      key={sec}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    >
                      <span className="font-semibold capitalize text-slate-700">{sec}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, -1)}
                          className="rounded p-1 text-slate-500 hover:bg-white"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, 1)}
                          className="rounded p-1 text-slate-500 hover:bg-white"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Pemilihan Template CV */}
      {templateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:hidden">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Select a Template</h2>
                <p className="text-xs text-slate-500">
                  Pilih tata letak CV profesional standar ATS yang siap disesuaikan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTemplateModalOpen(false)}
                className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {TEMPLATES.map((tpl) => {
                const selected = design.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setDesign({ ...design, template: tpl.id });
                      setTemplateModalOpen(false);
                    }}
                    className={`relative flex flex-col items-start rounded-2xl border-2 p-5 text-left transition ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/30'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {tpl.tag}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{tpl.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{tpl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal Crop & Pan Foto */}
      <PhotoCropperModal
        isOpen={cropModalOpen}
        imageSrc={rawPhotoForCrop}
        initialShape={design.photoShape}
        onClose={() => setCropModalOpen(false)}
        onConfirm={(croppedUrl) => {
          setCv((prev) => ({ ...prev, photoUrl: croppedUrl }));
          setCropModalOpen(false);
          showToast('Bingkai foto CV berhasil diperbarui!');
        }}
      />
    </AppShell>
  );
}
