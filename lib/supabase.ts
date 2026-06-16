import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type DbJob = {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string;
  org_name: string;
  org_name_bn: string;
  org_type: 'govt' | 'bank' | 'ngo' | 'private';
  category: string;
  location: string;
  vacancies: number;
  salary_min: number;
  salary_max: number;
  deadline: string;
  posted_date: string;
  description: string;
  education_req: string;
  experience_req: string;
  age_limit: string | null;
  gender: string | null;
  how_to_apply: string | null;
  is_featured: boolean;
  logo_color: string;
  logo_initials: string;
  view_count: number;
  created_at: string;
  updated_at: string;
  posted_by: string | null;
  status: string;
  job_type: string | null;
  workplace: string | null;
  is_negotiable: boolean | null;
  show_salary: boolean | null;
  skills: string[] | null;
  apply_method: 'internal' | 'external' | 'email' | null;
  apply_url: string | null;
  apply_email: string | null;
  screening_questions: string[] | null;
  responsibilities: string | null;
  is_pinned: boolean | null;
  company_id: string | null;
  employer_company_id: string | null;
};

export type DbSavedJob = {
  id: string;
  user_id: string;
  job_id: string;
  created_at: string;
  jobs?: DbJob;
};

export type DbApplication = {
  id: string;
  user_id: string;
  job_id: string;
  status: 'Applied' | 'Shortlisted' | 'Rejected';
  applied_at: string;
  jobs?: DbJob;
};

export type DbJobAlert = {
  id: string;
  user_id: string;
  keywords: string;
  categories: string[];
  district: string;
  sms_enabled: boolean;
  email_enabled: boolean;
};

export type DbProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  district: string | null;
  education: string | null;
  preferred_category: string | null;
  cv_url: string | null;
};
