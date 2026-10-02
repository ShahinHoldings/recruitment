export interface ProfileData {
  id: string;
  full_name: string;
  father_name: string;
  mother_name: string;
  date_of_birth: string;
  gender: string;
  marital_status: string;
  nationality: string;
  nid_number: string;
  religion: string;
  blood_group: string;
  current_address: string;
  permanent_address: string;
  career_objective: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  profile_photo_url: string;
  phone: string;
  district: string;
  education: string;
  preferred_category: string;
  account_type: string;
  cv_url: string;
  blue_collar_profile: boolean;
  blue_collar_categories: string[];
  blue_collar_skills: string[];
  blue_collar_experience_years: number;
  blue_collar_experience_summary: string;
  blue_collar_previous_company: string;
  blue_collar_preferred_location: string;
  blue_collar_availability: string;
  blue_collar_visibility: 'hidden' | 'employers_only' | 'public';
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  board_university: string;
  result: string;
  passing_year: string;
  duration: string;
  sort_order: number;
}

export interface WorkExperience {
  id: string;
  job_title: string;
  company_name: string;
  department: string;
  location: string;
  start_date: string;
  end_date: string;
  currently_working: boolean;
  responsibilities: string;
  sort_order: number;
}

export interface Skill {
  id: string;
  skill_name: string;
  proficiency: string;
  sort_order: number;
}

export interface Language {
  id: string;
  language: string;
  proficiency: string;
  sort_order: number;
}

export interface Certification {
  id: string;
  course_name: string;
  institute: string;
  year: string;
  duration: string;
  sort_order: number;
}

export interface Reference {
  id: string;
  ref_name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;
  sort_order: number;
}

export interface CVData {
  profile: ProfileData | null;
  email: string;
  education: Education[];
  experience: WorkExperience[];
  skills: Skill[];
  languages: Language[];
  certifications: Certification[];
  references: Reference[];
}

export function calcCVCompleteness(data: CVData): number {
  let score = 0;
  const p = data.profile;
  if (!p) return 0;
  if (p.full_name && data.email && p.phone) score += 15;
  if (p.profile_photo_url) score += 10;
  if (p.date_of_birth && p.gender && p.nationality) score += 5;
  if (p.current_address) score += 5;
  if (p.career_objective) score += 10;
  if (data.education.length > 0) score += 15;
  if (data.experience.length > 0) score += 15;
  if (data.skills.length >= 3) score += 10;
  if (data.languages.length > 0) score += 5;
  if (data.references.length >= 2) score += 10;
  return Math.min(score, 100);
}
