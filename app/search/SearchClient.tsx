'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobCard from '@/components/JobCard';
import FilterPanel from '@/components/FilterPanel';
import { useLanguage } from '@/lib/LanguageContext';
import { Job } from '@/lib/mockData';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, X, Loader2 } from 'lucide-react';

interface FilterState {
  categories: string[];
  orgTypes: string[];
  location: string;
  salaryMin: number;
  salaryMax: number;
  dateRange: string;
  experience: string;
  jobType: string;
  education: string;
  applyMethod: string;
}

function dbJobToJob(db: any): Job {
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
      age_limit: db.age_limit,
      gender: db.gender,
    },
    how_to_apply: db.how_to_apply,
    is_featured: db.is_featured,
    logo_color: db.logo_color,
    logo_initials: db.logo_initials,
  };
}

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const { lang, t } = useLanguage();
  const [results, setResults] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    orgTypes: [],
    location: '',
    salaryMin: 0,
    salaryMax: 200000,
    dateRange: '',
    experience: '',
    jobType: '',
    education: '',
    applyMethod: '',
  });

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    setLoading(true);
    const q = query.toLowerCase();
    supabase
      .from('jobs')
      .select('*')
      .or(`title_en.ilike.%${q}%,title_bn.ilike.%${q}%,org_name.ilike.%${q}%,org_name_bn.ilike.%${q}%,description.ilike.%${q}%`)
      .order('posted_date', { ascending: false })
      .then(({ data }) => {
        setResults(data ? data.map(dbJobToJob) : []);
        setLoading(false);
      });
  }, [query]);

  const filteredResults = useMemo(() => {
    let r = [...results];
    if (filters.categories.length > 0) r = r.filter(j => filters.categories.includes(j.category));
    if (filters.orgTypes.length > 0) r = r.filter(j => filters.orgTypes.some(ot => ot.toLowerCase() === (j.org_type || '').toLowerCase()));
    if (filters.location) r = r.filter(j => j.location.toLowerCase().includes(filters.location.toLowerCase()));
    if (filters.salaryMin > 0) r = r.filter(j => j.salary_max >= filters.salaryMin);
    if (filters.salaryMax < 200000) r = r.filter(j => j.salary_min <= filters.salaryMax);
    if (filters.dateRange) {
      const days = parseInt(filters.dateRange);
      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days);
      r = r.filter(j => new Date(j.posted_date) >= cutoff);
    }
    if (filters.education) {
      const edu = filters.education.toLowerCase();
      r = r.filter(j => j.requirements?.education?.toLowerCase().includes(edu));
    }
    if (filters.applyMethod) {
      r = r.filter(j => (j as any).apply_method === filters.applyMethod);
    }
    if (filters.experience) {
      const exp = filters.experience.toLowerCase();
      r = r.filter(j => j.requirements?.experience?.toLowerCase().includes(exp));
    }
    if (filters.jobType) {
      r = r.filter(j => (j as any).job_type === filters.jobType);
    }
    return r;
  }, [results, filters]);

  const suggestion = query && !loading && filteredResults.length === 0 ? (
    query.toLowerCase().includes('bank') ? 'Bangladesh Bank' :
    query.toLowerCase().includes('govt') ? 'BPSC' :
    query.toLowerCase().includes('ngo') ? 'BRAC' : null
  ) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Search className="w-5 h-5 text-gray-400" />
            <h1 className={`text-xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Search Results for', 'অনুসন্ধান ফলাফল')} &ldquo;{query}&rdquo;
            </h1>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className={`text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Searching...', 'খোঁজা হচ্ছে...')}</span>
            </div>
          ) : (
            <p className={`text-gray-500 text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {filteredResults.length} {t('results found', 'টি ফলাফল পাওয়া গেছে')}
            </p>
          )}
          {suggestion && (
            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 inline-flex items-center gap-2">
              <span className={`text-sm text-blue-700 dark:text-blue-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Did you mean:', 'আপনি কি বলতে চেয়েছিলেন:')}
              </span>
              <Link href={`/search?q=${suggestion}`} className="text-sm font-semibold text-[#006A4E] hover:underline">
                {suggestion}
              </Link>
            </div>
          )}
        </div>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 shrink-0">
            <FilterPanel filters={filters} onFilterChange={setFilters} />
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex justify-end mb-4 lg:hidden">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowMobileFilter(true)}>
                <SlidersHorizontal className="w-4 h-4" />
                {t('Filters', 'ফিল্টার')}
              </Button>
            </div>

            {!loading && filteredResults.length === 0 && query ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className={`text-xl font-bold text-gray-700 dark:text-gray-300 mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('No jobs found', 'কোনো চাকরি পাওয়া যায়নি')}
                </h3>
                <p className={`text-gray-500 mb-6 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Try a different keyword or browse all jobs', 'ভিন্ন কীওয়ার্ড দিয়ে চেষ্টা করুন')}
                </p>
                <Link href="/jobs">
                  <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">
                    {t('Browse All Jobs', 'সব চাকরি দেখুন')}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredResults.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showMobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilter(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-gray-900 overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">{t('Filters', 'ফিল্টার')}</h3>
              <button onClick={() => setShowMobileFilter(false)}><X className="w-5 h-5" /></button>
            </div>
            <FilterPanel filters={filters} onFilterChange={(f) => { setFilters(f); setShowMobileFilter(false); }} />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function SearchClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA]" />}>
      <SearchResults />
    </Suspense>
  );
}
