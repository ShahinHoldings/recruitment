import { supabase, DbJob } from './supabase';
import { Job } from './mockData';
import { todayInBangladesh } from './jobDeadline';

function dbJobToJob(db: DbJob): Job {
  return {
    id: db.id,
    slug: db.slug,
    title_en: db.title_en,
    title_bn: db.title_bn,
    org_name: db.org_name,
    org_name_bn: db.org_name_bn,
    org_type: db.org_type,
    category: db.category,
    location: db.location,
    vacancies: db.vacancies,
    salary_min: db.salary_min,
    salary_max: db.salary_max,
    deadline: db.deadline,
    posted_date: db.posted_date,
    description: db.description,
    requirements: {
      education: db.education_req,
      experience: db.experience_req,
      age_limit: db.age_limit ?? '',
      gender: db.gender ?? undefined,
    },
    how_to_apply: db.how_to_apply ?? '',
    is_featured: db.is_featured,
    logo_color: db.logo_color,
    logo_initials: db.logo_initials,
    job_type: db.job_type?.toLowerCase().replace(/^contractual$/, 'contract'),
    show_salary: db.show_salary ?? true,
    apply_method: db.apply_method ?? 'internal',
    apply_url: db.apply_url ?? undefined,
    apply_email: db.apply_email ?? undefined,
    screening_questions: db.screening_questions ?? undefined,
  };
}

export async function fetchAllJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .order('is_pinned', { ascending: false })
    .order('posted_date', { ascending: false });
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchFeaturedJobs(limit = 6): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .eq('is_featured', true)
    .order('posted_date', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchLatestJobs(limit = 12): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .order('posted_date', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchJobBySlug(slug: string): Promise<Job | null> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  if (error || !data) return null;
  return dbJobToJob(data);
}

export async function fetchJobsByCategory(category: string): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('category', category)
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .order('is_pinned', { ascending: false })
    .order('posted_date', { ascending: false });
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchRelatedJobs(category: string, excludeId: string, limit = 4): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('category', category)
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .neq('id', excludeId)
    .order('posted_date', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchAllSlugs(): Promise<string[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('slug')
    .eq('status', 'published');
  if (error || !data) return [];
  return data.map(d => d.slug);
}

export async function searchJobs(query: string, signal?: AbortSignal): Promise<Job[]> {
  if (!query.trim()) return [];
  const pattern = query.trim().replace(/[\\%_]/g, '\\$&');
  const q = pattern.replace(/[\\"]/g, '\\$&');
  const request = supabase
    .from('jobs')
    .select('*')
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh())
    .or(
      `title_en.ilike."%${q}%",title_bn.ilike."%${q}%",org_name.ilike."%${q}%",org_name_bn.ilike."%${q}%",description.ilike."%${q}%"`
    )
    .order('posted_date', { ascending: false });
  if (signal) request.abortSignal(signal);
  const { data, error } = await request;
  if (error || !data) return [];
  return data.map(dbJobToJob);
}

export async function fetchCategoryCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from('jobs')
    .select('category')
    .eq('status', 'published')
    .gte('deadline', todayInBangladesh());
  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.category] = (counts[row.category] || 0) + 1;
  }
  return counts;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  title_bn?: string;
  excerpt?: string;
  cover_image?: string;
  category?: string;
  view_count: number;
  published_at?: string;
  created_at: string;
}

export async function fetchLatestBlogPosts(limit = 6): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('id, slug, title, title_bn, excerpt, cover_image, category, view_count, published_at, created_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data;
}
