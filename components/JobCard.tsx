'use client';

import { memo } from 'react';
import Link from 'next/link';
import { Job, getDaysUntilDeadline, getDeadlineBadgeColor, formatTaka } from '@/lib/mockData';
import { useLanguage } from '@/lib/LanguageContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Users, Bookmark, ArrowRight } from 'lucide-react';
import OrgLogo from './OrgLogo';

interface JobCardProps {
  job: Job;
  variant?: 'default' | 'compact' | 'featured';
}

const orgTypeLabels: Record<string, { en: string; bn: string; color: string }> = {
  govt: { en: 'Government', bn: 'সরকারি', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  Government: { en: 'Government', bn: 'সরকারি', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  bank: { en: 'Bank', bn: 'ব্যাংক', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  ngo: { en: 'NGO', bn: 'এনজিও', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
  NGO: { en: 'NGO', bn: 'এনজিও', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
  private: { en: 'Private', bn: 'বেসরকারি', color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' },
  Private: { en: 'Private', bn: 'বেসরকারি', color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' },
  Public: { en: 'Public', bn: 'পাবলিক', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  Multinational: { en: 'Multinational', bn: 'বহুজাতিক', color: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300' },
};

const fallbackOrgType = { en: 'Organization', bn: 'প্রতিষ্ঠান', color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' };

const deadlineColors: Record<string, string> = {
  red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
};

const JobCard = memo(function JobCard({ job, variant = 'default' }: JobCardProps) {
  const { lang, t } = useLanguage();
  const days = getDaysUntilDeadline(job.deadline);
  const badgeColor = getDeadlineBadgeColor(job.deadline);
  const orgType = orgTypeLabels[job.org_type] || fallbackOrgType;

  const deadlineText = days < 0
    ? t('Expired', 'মেয়াদ শেষ')
    : days === 0
    ? t('Today!', 'আজই!')
    : t(`${days} days left`, `${days} দিন বাকি`);

  return (
    <div className={`group bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-[#006A4E]/30 hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-black/20 transition-all duration-300 overflow-hidden ${job.is_featured ? 'ring-1 ring-[#006A4E]/20' : ''}`}>
      {job.is_featured && (
        <div className="bg-gradient-to-r from-[#006A4E] to-[#008B65] text-white text-xs font-semibold px-4 py-1.5 flex items-center gap-1.5">
          <span className="text-yellow-300">&#9733;</span>
          <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Featured Circular', 'ফিচার্ড বিজ্ঞপ্তি')}</span>
        </div>
      )}
      <div className="p-4 sm:p-5">
        <div className="flex gap-3 sm:gap-4">
          <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="md" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="min-w-0">
                <Link href={`/jobs/${job.slug}`} prefetch={true}>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-[#006A4E] transition-colors leading-snug line-clamp-1 text-sm sm:text-base">
                    {lang === 'en' ? job.title_en : job.title_bn}
                  </h3>
                  {lang === 'en' && job.title_bn && (
                    <p className="text-[11px] sm:text-xs text-gray-400 font-bengali mt-0.5 line-clamp-1">{job.title_bn}</p>
                  )}
                </Link>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-1 font-medium">
                  {lang === 'en' ? job.org_name : job.org_name_bn}
                </p>
              </div>
              <button className="shrink-0 p-1.5 rounded-lg text-gray-300 hover:text-[#F42A41] hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" aria-label="Save job">
                <Bookmark className="w-4 h-4" />
              </button>
            </div>

            {/* Tags row */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2.5">
              <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium ${orgType.color}`}>
                {lang === 'en' ? orgType.en : orgType.bn}
              </span>
              <span className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
                <MapPin className="w-3 h-3" />
                <span className="line-clamp-1">{job.location}</span>
              </span>
              <span className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
                <Users className="w-3 h-3" />
                {job.vacancies} {t('vacancies', 'পদ')}
              </span>
              <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium">
                {job.show_salary === false ? t('Salary undisclosed', 'বেতন অপ্রকাশিত') : `${formatTaka(job.salary_min)}–${formatTaka(job.salary_max)}`}
              </span>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-3 sm:mt-4">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-semibold ${deadlineColors[badgeColor]}`}>
                  {deadlineText}
                </span>
                <span className="hidden sm:inline text-[11px] text-gray-400">
                  {t('Deadline:', 'শেষ তারিখ:')} {new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <Link href={`/jobs/${job.slug}`} prefetch={true}>
                <Button size="sm" variant="ghost" className="text-[#006A4E] hover:bg-green-50 hover:text-[#006A4E] gap-1 text-xs h-7 px-2">
                  {t('Details', 'বিস্তারিত')}
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default JobCard;
