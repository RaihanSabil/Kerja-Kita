export interface CareerExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

export interface CareerEducation {
  id: string;
  degree: string;
  institution: string;
  period: string;
  gpa: string;
}

export interface CareerProject {
  id: string;
  name: string;
  role: string;
  period: string;
  link: string;
  description: string;
}

export interface CareerCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface MasterCareerProfile {
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  linkedin: string;
  portfolioUrl: string;
  location: string;
  summary: string;
  experiences: CareerExperience[];
  educations: CareerEducation[];
  projects: CareerProject[];
  certifications: CareerCertification[];
  skills: string;
  updatedAt?: string;
}

export interface SavedCVVersion {
  id: string;
  title: string;
  targetRole: string;
  content: MasterCareerProfile;
  updatedAt: string;
}

export interface ApplicationStatusEvent {
  status: string;
  date: string;
  note?: string;
}

export const EMPTY_MASTER_PROFILE: MasterCareerProfile = {
  fullName: '',
  headline: '',
  phone: '',
  email: '',
  linkedin: '',
  portfolioUrl: '',
  location: '',
  summary: '',
  experiences: [{ id: '1', role: '', company: '', period: '', bullets: '' }],
  educations: [{ id: '1', degree: '', institution: '', period: '', gpa: '' }],
  projects: [],
  certifications: [],
  skills: '',
};
