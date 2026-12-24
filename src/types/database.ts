export type ApplicationStatus =
  | 'administrasi'
  | 'psikotes'
  | 'tes_teknik'
  | 'interview_hr'
  | 'interview_user'
  | 'offering'
  | 'rejected';

export interface Application {
  id: string;
  user_id: string;
  cv_id: string | null;
  company_name: string;
  position: string;
  status: ApplicationStatus;
  job_portal: string | null;
  job_url: string | null;
  job_description: string | null;
  notes: string | null;
  applied_date: string;
  updated_at: string;
}

export interface ApplicationLog {
  id: string;
  application_id: string;
  previous_status: ApplicationStatus | null;
  new_status: ApplicationStatus;
  notes: string | null;
  changed_at: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  gpa: string;
}

export interface CVData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: string;
}

export interface ATSAnalysisResult {
  score: number;
  formatChecks: { label: string; passed: boolean; note: string }[];
  missingKeywords: string[];
  improvements: string[];
  summaryFeedback: string;
}
