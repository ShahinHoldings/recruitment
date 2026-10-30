'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  Building2, MapPin, Globe, CheckCircle, Users, Calendar,
  ArrowRight, Briefcase, Search, Loader2, ChevronRight, Sparkles,
} from 'lucide-react';

interface Company {
  id: string;
  name: string;
  name_bn: string | null;
  slug: string;
  org_type: string;
  website: string;
  logo_color: string;
  logo_initials: string;
  district: string;
  description: string;
  is_verified: boolean;
  industry: string | null;
  type: string | null;
  size: string | null;
  founded_year: number | null;
  location_district: string | null;
  location_division: string | null;
  tagline: string | null;
  culture_tags: string[] | null;
  profile_views: number;
}

interface CompanyWithJobs extends Company {
  open_job_count: number;
}

const orgTypeBadge: Record<string, { en: string; bn: string; class: string }> = {
  govt: { en: 'Government', bn: 'সরকারি', class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  bank: { en: 'Banking', bn: 'ব্যাংক', class: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400' },
  ngo: { en: 'NGO', bn: 'এনজিও', class: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  private: { en: 'Private', bn: 'বেসরকারি', class: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
};

export default function EmployersClient() {
  const { lang, t } = useLanguage();
  const [companies, setCompanies] = useState<CompanyWithJobs[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('active', true)
        .order('is_verified', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading companies:', error);
        return;
      }

      const companyList = (data || []) as Company[];

      // Fetch open job counts per company in parallel
      const jobCounts = await Promise.all(
        companyList.map(async (c) => {
          const { count } = await supabase
            .from('jobs')
            .select('id', { count: 'exact', head: true })
            .eq('employer_company_id', c.id)
            .eq('status', 'published');
          return { companyId: c.id, count: count || 0 };
        })
      );

      const countMap = new Map(jobCounts.map((j) => [j.companyId, j.count]));

      setCompanies(
        companyList.map((c) => ({
          ...c,
          open_job_count: countMap.get(c.id) || 0,
        }))
      );
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.industry || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || c.org_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#006A4E] via-[#005040] to-[#003830] text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-white/5 -translate-y-1/3 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-[#F42A41]/10 translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-5">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className={lang === 'bn' ? 'font-bengali' : ''}>
                {t('Know Who You Can Work For', 'যাদের জন্য কাজ করতে পারেন জেনে নিন')}
              </span>
            </div>
            <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Know the Employers', 'নিয়োগকর্তা সম্পর্কে জানুন')}
            </h1>
            <p className={`text-sm sm:text-base text-green-100 mb-6 max-w-2xl ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t(
                "Explore Bangladesh's top companies and organizations. Learn about their work culture, employee strength, founding story, and current job openings — all in one place.",
                'বাংলাদেশের শীর্ষ প্রতিষ্ঠান ও কোম্পানি সম্পর্কে জানুন। তাদের কাজের পরিবেশ, কর্মী সংখ্যা, প্রতিষ্ঠার ইতিহাস এবং বর্তমান চাকরির বিজ্ঞপ্তি — সব একসাথে।'
              )}
            </p>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 sm:gap-8">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-yellow-300" />
                <span className="font-bold text-lg">{companies.length}</span>
                <span className={`text-sm text-green-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Companies', 'প্রতিষ্ঠান')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-yellow-300" />
                <span className="font-bold text-lg">
                  {companies.reduce((sum, c) => sum + c.open_job_count, 0)}
                </span>
                <span className={`text-sm text-green-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Open Jobs', 'চাকরি')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-yellow-300" />
                <span className="font-bold text-lg">
                  {companies.filter((c) => c.is_verified).length}
                </span>
                <span className={`text-sm text-green-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Verified', 'যাচাইকৃত')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Search + filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search by company name or industry...', 'প্রতিষ্ঠান বা শিল্পের নামে খুঁজুন...')}
              className={`w-full pl-11 pr-4 py-3 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E] transition-all ${lang === 'bn' ? 'font-bengali' : ''}`}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { key: 'all', label_en: 'All', label_bn: 'সব' },
              { key: 'govt', label_en: 'Government', label_bn: 'সরকারি' },
              { key: 'bank', label_en: 'Banking', label_bn: 'ব্যাংক' },
              { key: 'ngo', label_en: 'NGO', label_bn: 'এনজিও' },
              { key: 'private', label_en: 'Private', label_bn: 'বেসরকারি' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilterType(f.key)}
                className={`px-4 py-3 text-sm font-medium rounded-xl whitespace-nowrap transition-all ${
                  filterType === f.key
                    ? 'bg-[#006A4E] text-white border-2 border-[#006A4E]'
                    : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700 hover:border-[#006A4E]/40'
                } ${lang === 'bn' ? 'font-bengali' : ''}`}
              >
                {lang === 'en' ? f.label_en : f.label_bn}
              </button>
            ))}
          </div>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#006A4E] animate-spin" />
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-20">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className={`text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('No companies found matching your search.', 'আপনার অনুসন্ধানের সাথে কোনো প্রতিষ্ঠান পাওয়া যায়নি।')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {filteredCompanies.map((company) => {
              const badge = orgTypeBadge[company.org_type] || orgTypeBadge.private;
              const location = company.location_district || company.district;
              const displayName = lang === 'bn' && company.name_bn ? company.name_bn : company.name;
              return (
                <Link
                  key={company.id}
                  href={`/company/${company.slug}`}
                  className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:border-[#006A4E]/30 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-black/20 transition-all duration-300"
                >
                  {/* Color header strip */}
                  <div className="h-2" style={{ backgroundColor: company.logo_color }} />

                  <div className="p-5 sm:p-6">
                    <div className="flex items-start gap-4 mb-4">
                      {/* Logo */}
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-md"
                        style={{ backgroundColor: company.logo_color }}
                      >
                        {company.logo_initials}
                      </div>
                      {/* Name + badges */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`font-bold text-lg text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                            {displayName}
                          </h3>
                          {company.is_verified && (
                            <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full font-semibold">
                              <CheckCircle className="w-3 h-3" /> {t('Verified', 'যাচাইকৃত')}
                            </span>
                          )}
                        </div>
                        <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${badge.class}`}>
                          {lang === 'en' ? badge.en : badge.bn}
                        </span>
                        {company.tagline && (
                          <p className={`text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                            {company.tagline}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Info row */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
                      {company.industry && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" /> {company.industry}
                        </span>
                      )}
                      {company.size && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {company.size} {t('employees', 'কর্মী')}
                        </span>
                      )}
                      {company.founded_year && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {t('Founded', 'প্রতিষ্ঠিত')} {company.founded_year}
                        </span>
                      )}
                      {location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {location}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className={`text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3 mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {company.description}
                    </p>

                    {/* Footer row */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-3">
                        {company.open_job_count > 0 ? (
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] bg-[#006A4E]/10 px-2.5 py-1 rounded-full">
                            <Briefcase className="w-3.5 h-3.5" />
                            {company.open_job_count} {company.open_job_count === 1 ? t('Open Job', 'চাকরি') : t('Open Jobs', 'চাকরি')}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">{t('No open positions', 'কোনো চাকরি নেই')}</span>
                        )}
                        {company.website && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Globe className="w-3.5 h-3.5" /> Website
                          </span>
                        )}
                      </div>
                      <span className={`flex items-center gap-1 text-sm font-semibold text-[#006A4E] group-hover:gap-2 transition-all ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {t('View Profile', 'প্রোফাইল দেখুন')} <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Info callout */}
        {!loading && companies.length > 0 && (
          <div className="mt-12 bg-gradient-to-r from-[#006A4E]/5 to-[#F42A41]/5 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 text-center">
            <Building2 className="w-8 h-8 text-[#006A4E] mx-auto mb-3" />
            <h3 className={`font-bold text-gray-900 dark:text-white mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('More employers coming soon', 'আরও নিয়োগকর্তা আসছে')}
            </h3>
            <p className={`text-sm text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('We are gradually adding all major companies across Bangladesh. Stay tuned!', 'আমরা ধীরে ধীরে বাংলাদেশের সকল বড় প্রতিষ্ঠান যোগ করছি। সাথেই থাকুন!')}
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}