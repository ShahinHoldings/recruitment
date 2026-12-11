'use client';

import { useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobCard from '@/components/JobCard';
import FilterPanel from '@/components/FilterPanel';
import { useLanguage } from '@/lib/LanguageContext';
import { Job } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal, X } from 'lucide-react';

type SortKey = 'newest' | 'deadline' | 'relevance';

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

const JOBS_PER_PAGE = 10;

interface Props {
  initialJobs: Job[];
}

export default function JobsClient({ initialJobs }: Props) {
  const { lang, t } = useLanguage();
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [page, setPage] = useState(1);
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

  const filteredJobs = useMemo(() => {
    let result = [...initialJobs];
    if (filters.categories.length > 0) {
      result = result.filter(j => filters.categories.includes(j.category));
    }
    if (filters.orgTypes.length > 0) {
      result = result.filter(j => filters.orgTypes.some(ot => ot.toLowerCase() === (j.org_type || '').toLowerCase()));
    }
    if (filters.location) {
      result = result.filter(j => j.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.salaryMin > 0) result = result.filter(j => j.show_salary !== false && j.salary_max >= filters.salaryMin);
    if (filters.salaryMax < 200000) result = result.filter(j => j.show_salary !== false && j.salary_min <= filters.salaryMax);
    if (filters.dateRange) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - Number(filters.dateRange));
      result = result.filter(j => new Date(j.posted_date) >= cutoff);
    }
    if (filters.education) {
      const edu = filters.education.toLowerCase();
      result = result.filter(j => j.requirements?.education?.toLowerCase().includes(edu));
    }
    if (filters.applyMethod) {
      result = result.filter(j => j.apply_method === filters.applyMethod);
    }
    if (filters.experience) {
      const exp = filters.experience.toLowerCase();
      result = result.filter(j => j.requirements?.experience?.toLowerCase().includes(exp));
    }
    if (filters.jobType) {
      result = result.filter(j => j.job_type === filters.jobType);
    }
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.posted_date).getTime() - new Date(a.posted_date).getTime());
    } else if (sortBy === 'deadline') {
      result.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    }
    return result;
  }, [initialJobs, filters, sortBy]);

  const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
  const paginatedJobs = filteredJobs.slice((page - 1) * JOBS_PER_PAGE, page * JOBS_PER_PAGE);

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className={`text-2xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('All Job Circulars', 'সকল নিয়োগ বিজ্ঞপ্তি')}
          </h1>
          <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {filteredJobs.length} {t('jobs found', 'টি চাকরি পাওয়া গেছে')}
          </p>
        </div>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 shrink-0">
            <FilterPanel filters={filters} onFilterChange={handleFilterChange} />
          </aside>

          <div className="flex-1 min-w-0">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium text-gray-600 dark:text-gray-400 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Sort by:', 'সাজান:')}
                </span>
                <div className="flex gap-1">
                  {(['newest', 'deadline', 'relevance'] as SortKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSortBy(key)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        sortBy === key
                          ? 'bg-[#006A4E] text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                      }`}
                    >
                      {key === 'newest' ? t('Newest', 'নতুন')
                        : key === 'deadline' ? t('Deadline', 'শেষ তারিখ')
                        : t('Relevance', 'প্রাসঙ্গিক')}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden gap-2 text-xs"
                onClick={() => setShowMobileFilter(true)}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {t('Filters', 'ফিল্টার')}
                {(filters.categories.length + filters.orgTypes.length + (filters.location ? 1 : 0)) > 0 && (
                  <span className="bg-[#F42A41] text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
                    {filters.categories.length + filters.orgTypes.length + (filters.location ? 1 : 0)}
                  </span>
                )}
              </Button>
            </div>

            {paginatedJobs.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className={`text-xl font-bold text-gray-700 dark:text-gray-300 mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('No jobs found', 'কোনো চাকরি পাওয়া যায়নি')}
                </h3>
                <p className={`text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Try adjusting your filters', 'আপনার ফিল্টার পরিবর্তন করে দেখুন')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {paginatedJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                  {t('Previous', 'আগে')}
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={p === page ? 'bg-[#006A4E] text-white border-0' : ''}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                  {t('Next', 'পরে')}
                </Button>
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
              <button onClick={() => setShowMobileFilter(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <FilterPanel filters={filters} onFilterChange={(f) => { handleFilterChange(f); setShowMobileFilter(false); }} />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
