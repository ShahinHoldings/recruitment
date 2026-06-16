'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobCard from '@/components/JobCard';
import { useLanguage } from '@/lib/LanguageContext';
import { Job } from '@/lib/mockData';
import {
  Building2, Landmark, Heart, Briefcase, Shield,
  GraduationCap, Cpu, Stethoscope,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2, Landmark, Heart, Briefcase, Shield, GraduationCap, Cpu, Stethoscope,
};

interface CategoryInfo {
  slug: string;
  name_en: string;
  name_bn: string;
  icon: string;
  color: string;
  count: number;
}

interface Props {
  category: CategoryInfo;
  jobs: Job[];
}

export default function CategoryPageClient({ category, jobs }: Props) {
  const { lang, t } = useLanguage();
  const Icon = iconMap[category.icon] || Briefcase;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Banner */}
      <div
        className="py-16 text-white"
        style={{ background: `linear-gradient(135deg, ${category.color}, ${category.color}CC)` }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-4">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <h1 className={`text-3xl font-extrabold mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {lang === 'en' ? category.name_en : category.name_bn}
          </h1>
          <p className="text-white/80">
            {jobs.length} {t('jobs available', 'টি চাকরি পাওয়া গেছে')}
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {jobs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <h3 className={`text-xl font-bold text-gray-700 dark:text-gray-300 mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('No jobs in this category yet', 'এই ক্যাটাগরিতে এখনো কোনো চাকরি নেই')}
            </h3>
            <p className={`text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Check back soon for new circulars', 'নতুন বিজ্ঞপ্তির জন্য শীঘ্রই আবার দেখুন')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
