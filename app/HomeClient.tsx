'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SearchBar from '@/components/SearchBar';
import JobCard from '@/components/JobCard';
import CategoryCard from '@/components/CategoryCard';
import OrgLogo from '@/components/OrgLogo';
import { useLanguage } from '@/lib/LanguageContext';
import { Job } from '@/lib/mockData';
import { BlogPost } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Bell, Users, Building2, MapPin, Briefcase, Search, Star, CircleCheck as CheckCircle, TrendingUp, Award, Zap, ChevronRight, Clock, Newspaper, Eye, Calendar } from 'lucide-react';

const tickerItems = [
  'BPSC 46th BCS Circular 2026',
  'Bangladesh Bank Officer Recruitment',
  'DSS Social Worker Recruitment',
  'Grameen Bank Field Officer 2026',
  'Ministry of Education Teacher Recruitment',
  'IFIC Bank MTO Circular',
  'RAB Constable Recruitment 2026',
  'BRAC Program Organizer',
  'Teletalk Assistant Manager',
  'Dutch-Bangla Bank Officer (Cash)',
];

const stats = [
  { value: '20,000+', label_en: 'Total Jobs', label_bn: 'মোট চাকরি', icon: Briefcase },
  { value: '500K+', label_en: 'Registered Users', label_bn: 'নিবন্ধিত ব্যবহারকারী', icon: Users },
  { value: '1,200+', label_en: 'Companies', label_bn: 'প্রতিষ্ঠান', icon: Building2 },
  { value: '64', label_en: 'Districts Covered', label_bn: 'জেলা কভার', icon: MapPin },
];

const employerLogos = [
  { name: 'BPSC', color: '#006A4E', initials: 'BPSC' },
  { name: 'Bangladesh Bank', color: '#1B4F72', initials: 'BB' },
  { name: 'BRAC', color: '#E67E22', initials: 'BRAC' },
  { name: 'Grameen Bank', color: '#17A589', initials: 'GB' },
  { name: 'IFIC Bank', color: '#C0392B', initials: 'IFIC' },
  { name: 'Teletalk', color: '#2C3E50', initials: 'TT' },
  { name: 'Robi', color: '#E74C3C', initials: 'ROBI' },
  { name: 'UNICEF', color: '#1A5276', initials: 'UN' },
];

const whyUsItems = [
  { icon: TrendingUp, label_en: 'Daily Updates', label_bn: 'প্রতিদিন আপডেট', desc_en: 'Fresh circulars added every day', desc_bn: 'প্রতিদিন নতুন বিজ্ঞপ্তি যোগ হয়' },
  { icon: Zap, label_en: 'Instant Alerts', label_bn: 'তাৎক্ষণিক অ্যালার্ট', desc_en: 'SMS & email notifications', desc_bn: 'এসএমএস ও ইমেইল বিজ্ঞপ্তি' },
  { icon: Award, label_en: 'Trusted Source', label_bn: 'বিশ্বস্ত উৎস', desc_en: 'Verified government & bank jobs', desc_bn: 'যাচাইকৃত সরকারি ও ব্যাংক চাকরি' },
  { icon: CheckCircle, label_en: 'Free Forever', label_bn: 'চিরকাল বিনামূল্যে', desc_en: 'No hidden charges for seekers', desc_bn: 'চাকরিপ্রার্থীদের কোনো গোপন চার্জ নেই' },
];

interface Props {
  featuredJobs: Job[];
  latestJobs: Job[];
  categories: { slug: string; name_en: string; name_bn: string; icon: string; color: string; count: number }[];
  latestBlogPosts: BlogPost[];
}

const CATEGORY_COLORS: Record<string, string> = {
  'job circular': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'circular': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'exam notice': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'notice': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'admit card': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  'result': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'career tips': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'tips': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'news': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  'education': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

function categoryColor(cat?: string): string {
  if (!cat) return 'bg-[#006A4E]/10 text-[#006A4E]';
  return CATEGORY_COLORS[cat.toLowerCase()] || 'bg-[#006A4E]/10 text-[#006A4E]';
}

export default function HomeClient({ featuredJobs, latestJobs, categories, latestBlogPosts }: Props) {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Live ticker */}
      <div className="bg-green-50 dark:bg-green-950/20 border-b border-green-200 dark:border-green-900 py-2 overflow-hidden">
        <div className="flex items-center gap-3 px-4">
          <span className="shrink-0 bg-[#F42A41] text-white text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse inline-block" />
            {t('LIVE', 'লাইভ')}
          </span>
          <div className="overflow-hidden flex-1">
            <div className="flex gap-12 animate-ticker whitespace-nowrap">
              {[...tickerItems, ...tickerItems].map((item, i) => (
                <span key={i} className="text-sm text-[#006A4E] dark:text-green-400 font-medium">
                  &#9679; {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#006A4E] via-[#005040] to-[#003830] text-white overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-white/5 -translate-y-1/3 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-[#F42A41]/10 translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6 animate-fade-in-up">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className={lang === 'bn' ? 'font-bengali' : ''}>
                {t("Bangladesh's premier job recruitment portal", 'বাংলাদেশের শীর্ষস্থানীয় চাকরি নিয়োগ পোর্টাল')}
              </span>
            </div>

            {/* Main heading */}
            <h1 className={`text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold leading-tight mb-3 animate-fade-in-up ${lang === 'bn' ? 'font-bengali' : ''}`} style={{ animationDelay: '0.1s' }}>
              {t('Find Your Dream Job', 'আপনার স্বপ্নের চাকরি খুঁজুন')}
            </h1>
            <p className="text-xl sm:text-2xl font-bengali text-green-200 mb-2 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
              চাকরির নিয়োগ বিজ্ঞপ্তি
            </p>
            <p className={`text-sm sm:text-base text-green-100 mb-8 max-w-2xl mx-auto animate-fade-in-up ${lang === 'bn' ? 'font-bengali' : ''}`} style={{ animationDelay: '0.2s' }}>
              {t(
                'Access thousands of government, bank, NGO, and private sector job circulars across all 64 districts of Bangladesh.',
                'বাংলাদেশের ৬৪টি জেলায় হাজার হাজার সরকারি, ব্যাংক, এনজিও এবং বেসরকারি চাকরির বিজ্ঞপ্তি দেখুন।'
              )}
            </p>

            {/* Search bar */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <SearchBar />
            </div>

            {/* Popular tags */}
            <div className="flex flex-wrap justify-center gap-3 mt-6 text-sm text-green-200 animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
              <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Popular:', 'জনপ্রিয়:')}</span>
              {['BPSC', 'Bangladesh Bank', 'BRAC', 'Govt Jobs'].map((tag) => (
                <Link key={tag} href={`/search?q=${tag}`} className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 80L60 68C120 56 240 32 360 24C480 16 600 24 720 32C840 40 960 48 1080 48C1200 48 1320 40 1380 36L1440 32V80H1380C1320 80 1200 80 1080 80C960 80 840 80 720 80C600 80 480 80 360 80C240 80 120 80 60 80H0Z" fill="#F8F9FA" className="dark:fill-gray-950" />
          </svg>
        </div>
      </section>

      {/* Stats strip */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm -mt-4 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="flex items-center gap-3 py-4 sm:py-5 px-3 sm:px-6 lg:px-8 border-r last:border-r-0 border-gray-100 dark:border-gray-800 group">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#006A4E]/10 flex items-center justify-center shrink-0 group-hover:bg-[#006A4E]/20 transition-colors">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#006A4E]" />
                  </div>
                  <div>
                    <p className="text-lg sm:text-2xl font-extrabold text-gray-900 dark:text-white leading-none">{stat.value}</p>
                    <p className={`text-xs text-gray-500 mt-0.5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {lang === 'en' ? stat.label_en : stat.label_bn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-20">

        {/* Job Categories */}
        <section>
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-1 bg-[#006A4E] rounded-full" />
                <span className={`text-xs font-semibold text-[#006A4E] uppercase tracking-wider ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Explore', 'অন্বেষণ')}
                </span>
              </div>
              <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Browse by Category', 'ক্যাটাগরি অনুযায়ী ব্রাউজ করুন')}
              </h2>
              <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Find jobs in your preferred sector', 'আপনার পছন্দের সেক্টরে চাকরি খুঁজুন')}
              </p>
            </div>
            <Link href="/jobs" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="text-[#006A4E] hover:bg-green-50 gap-1">
                {t('View All', 'সব দেখুন')} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.slug} {...cat} />
            ))}
          </div>
          <div className="mt-4 sm:hidden text-center">
            <Link href="/jobs">
              <Button variant="outline" size="sm" className="text-[#006A4E] border-[#006A4E]/30 gap-1">
                {t('View All Categories', 'সব ক্যাটাগরি দেখুন')} <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Latest Govt. Job Circulars (Blog Posts) — PRIMARY SECTION */}
        {latestBlogPosts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-1 bg-[#F42A41] rounded-full" />
                  <span className={`text-xs font-semibold text-[#F42A41] uppercase tracking-wider ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Latest News', 'সর্বশেষ খবর')}
                  </span>
                </div>
                <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Latest Govt. Job Circulars', 'সর্বশেষ সরকারি চাকরির বিজ্ঞপ্তি')}
                </h2>
                <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Government job news & updates', 'সরকারি চাকরির খবর ও আপডেট')}
                </p>
              </div>
              <Link href="/jobs-news" className="hidden sm:block">
                <Button variant="ghost" size="sm" className="text-[#006A4E] hover:bg-green-50 gap-1">
                  {t('View All News', 'সব খবর দেখুন')} <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {latestBlogPosts.map((post) => (
                <Link key={post.id} href={`/jobs-news/${post.slug}`} className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:border-[#006A4E]/30 hover:shadow-lg transition-all">
                  {post.cover_image ? (
                    <div className="aspect-[16/9] overflow-hidden relative">
                      <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      {post.category && (
                        <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${categoryColor(post.category)}`}>
                          {post.category}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-[16/9] bg-gradient-to-br from-[#006A4E]/10 to-[#006A4E]/5 flex items-center justify-center relative">
                      <Newspaper className="w-12 h-12 text-[#006A4E]/30" />
                      {post.category && (
                        <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${categoryColor(post.category)}`}>
                          {post.category}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-4 sm:p-5">
                    <h3 className={`font-bold text-gray-900 dark:text-white text-sm sm:text-base line-clamp-2 leading-snug group-hover:text-[#006A4E] transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {lang === 'bn' && post.title_bn ? post.title_bn : post.title}
                    </h3>
                    {post.excerpt && (
                      <p className={`text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <span className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.published_at || post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Eye className="w-3.5 h-3.5" />
                        {(post.view_count || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/jobs-news">
                <Button className="bg-[#F42A41] hover:bg-[#d42236] text-white border-0 px-8 py-3 h-auto gap-2 text-sm sm:text-base font-semibold rounded-xl shadow-lg shadow-[#F42A41]/20 hover:shadow-xl hover:shadow-[#F42A41]/30 transition-all">
                  {t('View All Govt. Circulars', 'সব সরকারি বিজ্ঞপ্তি দেখুন')} <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* Featured Jobs */}
        {featuredJobs.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-1 bg-[#F42A41] rounded-full" />
                  <span className={`text-xs font-semibold text-[#F42A41] uppercase tracking-wider ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Top Picks', 'শীর্ষ নির্বাচন')}
                  </span>
                </div>
                <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Featured Circulars', 'ফিচার্ড বিজ্ঞপ্তি')}
                </h2>
                <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Top picks curated for you', 'আপনার জন্য বাছাই করা শীর্ষ চাকরি')}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </section>
        )}

        {/* Latest Jobs */}
        <section>
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-1 bg-[#006A4E] rounded-full" />
                <span className={`text-xs font-semibold text-[#006A4E] uppercase tracking-wider ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Just Posted', 'সদ্য পোস্ট')}
                </span>
              </div>
              <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Latest Job Circulars', 'সর্বশেষ নিয়োগ বিজ্ঞপ্তি')}
              </h2>
              <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Freshly posted today', 'আজকে নতুন পোস্ট করা')}
              </p>
            </div>
            <Link href="/jobs" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="text-[#006A4E] hover:bg-green-50 gap-1">
                {t('View All Jobs', 'সব চাকরি দেখুন')} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/jobs">
              <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 px-8 py-3 h-auto gap-2 text-sm sm:text-base font-semibold rounded-xl shadow-lg shadow-[#006A4E]/20 hover:shadow-xl hover:shadow-[#006A4E]/30 transition-all">
                {t('See All Circulars', 'সকল বিজ্ঞপ্তি দেখুন')} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Blue-collar pathway */}
        <section className="relative overflow-hidden rounded-2xl border border-orange-200 dark:border-orange-900/50 bg-gradient-to-br from-orange-50 via-white to-green-50 dark:from-orange-950/20 dark:via-gray-900 dark:to-green-950/20 p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-[#F42A41]/10 pointer-events-none" />
          <div className="absolute -left-12 -bottom-20 w-48 h-48 rounded-full bg-[#006A4E]/10 pointer-events-none" />
          <div className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F42A41]/10 text-[#F42A41] px-3 py-1.5 text-xs font-bold uppercase tracking-wider mb-4">
                <Briefcase className="w-3.5 h-3.5" /> {t('Work with your skills', 'দক্ষতা দিয়ে কাজ খুঁজুন')}
              </div>
              <h2 className={`text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('No long CV? No problem.', 'লম্বা সিভি নেই? সমস্যা নেই।')}
              </h2>
              <p className={`text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Create a simple worker profile with your practical skills, experience, location, and availability. Find opportunities for security, cleaning, plumbing, electrical, driving, machine operation, RMG, factory, and industrial work.', 'আপনার ব্যবহারিক দক্ষতা, অভিজ্ঞতা, অবস্থান ও কাজের সময় দিয়ে সহজ প্রোফাইল তৈরি করুন। নিরাপত্তা, ক্লিনিং, প্লাম্বিং, ইলেকট্রিক, ড্রাইভিং, মেশিন অপারেশন, গার্মেন্টস, কারখানা ও শিল্প খাতে কাজ খুঁজুন।')}
              </p>
              <div className="flex flex-wrap gap-2 mt-5">
                {['Security', 'Cleaner', 'Plumber', 'Electrician', 'Operator', 'RMG & Factory'].map(label => <span key={label} className="rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">{label}</span>)}
              </div>
            </div>
            <div className="bg-white/85 dark:bg-gray-900/85 rounded-2xl border border-white dark:border-gray-700 p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3 mb-5"><div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 text-[#006A4E] flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></div><div><h3 className="font-bold text-gray-900 dark:text-white">{t('Two simple ways to get started', 'শুরু করার দুটি সহজ উপায়')}</h3><p className="text-xs text-gray-500 mt-1">{t('Built for workers and employers', 'কর্মী ও নিয়োগকর্তাদের জন্য তৈরি')}</p></div></div>
              <div className="space-y-3 mb-5"><div className="flex gap-3"><span className="w-6 h-6 rounded-full bg-[#006A4E] text-white text-xs font-bold flex items-center justify-center shrink-0">1</span><p className="text-sm text-gray-700 dark:text-gray-300">{t('Job seekers: build a lightweight profile in minutes.', 'চাকরিপ্রার্থী: কয়েক মিনিটে সহজ প্রোফাইল তৈরি করুন।')}</p></div><div className="flex gap-3"><span className="w-6 h-6 rounded-full bg-[#F42A41] text-white text-xs font-bold flex items-center justify-center shrink-0">2</span><p className="text-sm text-gray-700 dark:text-gray-300">{t('Employers: search practical workers by skill and location.', 'নিয়োগকর্তা: দক্ষতা ও অবস্থান অনুযায়ী কর্মী খুঁজুন।')}</p></div></div>
              <div className="flex flex-col sm:flex-row gap-3"><Link href="/register" className="flex-1"><Button className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2"><Users className="w-4 h-4" /> {t('Create Profile', 'প্রোফাইল তৈরি করুন')}</Button></Link><Link href="/employer/blue-collar" className="flex-1"><Button variant="outline" className="w-full border-[#F42A41] text-[#F42A41] hover:bg-red-50 gap-2"><Search className="w-4 h-4" /> {t('For Employers', 'নিয়োগকর্তাদের জন্য')}</Button></Link></div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section>
          <div className="text-center mb-8 sm:mb-10">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-8 h-1 bg-[#006A4E] rounded-full" />
              <span className={`text-xs font-semibold text-[#006A4E] uppercase tracking-wider ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Why Us', 'কেন আমরা')}
              </span>
              <div className="w-8 h-1 bg-[#006A4E] rounded-full" />
            </div>
            <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Why Choose recruitment.bd?', 'recruitment.bd কেন বেছে নিবেন?')}
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {whyUsItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 text-center hover:shadow-lg hover:border-[#006A4E]/20 transition-all group">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:bg-[#006A4E]/20 transition-colors">
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-[#006A4E]" />
                  </div>
                  <h3 className={`font-bold text-gray-900 dark:text-white text-sm sm:text-base mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? item.label_en : item.label_bn}
                  </h3>
                  <p className={`text-xs sm:text-sm text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? item.desc_en : item.desc_bn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Employer logos */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
          <h2 className={`text-center text-base sm:text-lg font-bold text-gray-500 dark:text-gray-400 mb-6 sm:mb-8 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Top Employers & Organizations', 'শীর্ষ নিয়োগকর্তা ও প্রতিষ্ঠান')}
          </h2>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {employerLogos.map((emp) => (
              <OrgLogo key={emp.name} name={emp.name} color={emp.color} initials={emp.initials} size="lg" />
            ))}
          </div>
        </section>

        {/* Job Alert CTA */}
        <section className="relative overflow-hidden bg-gradient-to-r from-[#006A4E] to-[#004D38] rounded-2xl p-6 sm:p-8 lg:p-12 text-white">
          <div className="absolute right-0 top-0 w-64 h-64 rounded-full bg-white/5 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
          <div className="absolute left-0 bottom-0 w-48 h-48 rounded-full bg-[#F42A41]/10 -translate-x-1/3 translate-y-1/3 pointer-events-none" />
          <div className="relative max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-yellow-400/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-yellow-400" />
              </div>
              <span className={`font-semibold text-green-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Job Alerts via SMS', 'এসএমএস জব অ্যালার্ট')}
              </span>
            </div>
            <h2 className={`text-2xl lg:text-3xl font-extrabold mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Never Miss a Job Circular', 'কোনো চাকরির বিজ্ঞপ্তি মিস করবেন না')}
            </h2>
            <p className={`text-green-100 mb-6 text-sm sm:text-base ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t(
                'Create a free profile and get instant job alerts via SMS and email. 100% free for job seekers.',
                'বিনামূল্যে প্রোফাইল তৈরি করুন এবং এসএমএস ও ইমেইলে তাৎক্ষণিক জব অ্যালার্ট পান।'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              {[
                t('Free job alerts via SMS', 'বিনামূল্যে এসএমএস জব অ্যালার্ট'),
                t('Personalized recommendations', 'ব্যক্তিগতকৃত সুপারিশ'),
                t('CV builder included', 'সিভি বিল্ডার অন্তর্ভুক্ত'),
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-300 shrink-0" />
                  <span className={`text-sm text-green-100 ${lang === 'bn' ? 'font-bengali' : ''}`}>{feat}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/register">
                <Button className="bg-white text-[#006A4E] hover:bg-gray-100 border-0 font-bold px-8 py-3 h-auto rounded-xl shadow-lg">
                  {t('Create Free Account', 'বিনামূল্যে অ্যাকাউন্ট তৈরি করুন')}
                </Button>
              </Link>
              <Link href="/jobs">
                <Button variant="outline" className="border-white/40 text-white hover:bg-white/10 bg-transparent py-3 h-auto rounded-xl">
                  {t('Browse Jobs', 'চাকরি ব্রাউজ করুন')}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
