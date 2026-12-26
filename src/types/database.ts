export type ApplicationStatus =
  | 'administrasi'
  | 'psikotes'
  | 'tes_teknik'
  | 'interview_hr'
  | 'interview_user'
  | 'offering'
  | 'rejected';

export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  summary: string | null;
  skills: string | null;
  weekly_target: number | null;
}

export interface SavedCV {
  id: string;
  user_id: string;
  title: string;
  source_type: 'builder' | 'uploaded';
  cv_data: CVData;
  ats_score: number | null;
  created_at: string;
  updated_at: string;
}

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
  next_schedule: string | null;
  schedule_note: string | null;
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
