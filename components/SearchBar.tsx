'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/LanguageContext';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Briefcase, ChevronDown } from 'lucide-react';
import { districts } from '@/lib/mockData';

export default function SearchBar() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (location) params.set('location', location);
    if (category) params.set('category', category);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2">
        {/* Job title search */}
        <div className="flex-1 flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl sm:rounded-none sm:bg-transparent sm:dark:bg-transparent">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Job title, keyword...', 'পদের নাম, কীওয়ার্ড...')}
            className={`flex-1 bg-transparent text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}
          />
        </div>

        <div className="hidden sm:block w-px bg-gray-200 dark:bg-gray-700 my-2" />

        {/* Location */}
        <div className="flex-1 flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl sm:rounded-none sm:bg-transparent sm:dark:bg-transparent">
          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 shrink-0" />
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex-1 bg-transparent text-gray-800 dark:text-gray-200 outline-none text-sm appearance-none cursor-pointer"
          >
            <option value="">{t('All Districts', 'সকল জেলা')}</option>
            {districts.slice(0, 20).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <ChevronDown className="w-3 h-3 text-gray-400 sm:hidden" />
        </div>

        <div className="hidden sm:block w-px bg-gray-200 dark:bg-gray-700 my-2" />

        {/* Category */}
        <div className="flex-1 flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl sm:rounded-none sm:bg-transparent sm:dark:bg-transparent">
          <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 shrink-0" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex-1 bg-transparent text-gray-800 dark:text-gray-200 outline-none text-sm appearance-none cursor-pointer"
          >
            <option value="">{t('All Categories', 'সকল ক্যাটাগরি')}</option>
            <option value="govt-jobs">{t('Govt Jobs', 'সরকারি চাকরি')}</option>
            <option value="bank-jobs">{t('Bank Jobs', 'ব্যাংক চাকরি')}</option>
            <option value="ngo-jobs">{t('NGO Jobs', 'এনজিও চাকরি')}</option>
            <option value="private-jobs">{t('Private Jobs', 'বেসরকারি চাকরি')}</option>
            <option value="defence-jobs">{t('Defence Jobs', 'প্রতিরক্ষা চাকরি')}</option>
            <option value="teaching-jobs">{t('Teaching Jobs', 'শিক্ষকতা চাকরি')}</option>
            <option value="it-jobs">{t('IT Jobs', 'আইটি চাকরি')}</option>
            <option value="health-jobs">{t('Health Jobs', 'স্বাস্থ্য চাকরি')}</option>
          </select>
          <ChevronDown className="w-3 h-3 text-gray-400 sm:hidden" />
        </div>

        {/* Search button */}
        <Button
          type="submit"
          className="bg-[#F42A41] hover:bg-[#D42A39] text-white border-0 px-6 sm:px-8 py-3 rounded-xl font-semibold text-sm gap-2 shrink-0 shadow-lg shadow-[#F42A41]/20"
        >
          <Search className="w-4 h-4" />
          <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Search', 'খুঁজুন')}</span>
        </Button>
      </div>
    </form>
  );
}
