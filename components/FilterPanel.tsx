'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { districts } from '@/lib/mockData';
import { Button } from '@/components/ui/button';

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

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

const categories = [
  { value: 'govt-jobs', label_en: 'Govt Jobs', label_bn: 'সরকারি চাকরি' },
  { value: 'bank-jobs', label_en: 'Bank Jobs', label_bn: 'ব্যাংক চাকরি' },
  { value: 'ngo-jobs', label_en: 'NGO Jobs', label_bn: 'এনজিও চাকরি' },
  { value: 'private-jobs', label_en: 'Private Jobs', label_bn: 'বেসরকারি চাকরি' },
  { value: 'defence-jobs', label_en: 'Defence Jobs', label_bn: 'প্রতিরক্ষা চাকরি' },
  { value: 'teaching-jobs', label_en: 'Teaching Jobs', label_bn: 'শিক্ষকতা চাকরি' },
  { value: 'it-jobs', label_en: 'IT Jobs', label_bn: 'আইটি চাকরি' },
  { value: 'health-jobs', label_en: 'Health Jobs', label_bn: 'স্বাস্থ্য চাকরি' },
];

const orgTypes = [
  { value: 'govt', label_en: 'Government', label_bn: 'সরকারি' },
  { value: 'bank', label_en: 'Bank', label_bn: 'ব্যাংক' },
  { value: 'ngo', label_en: 'NGO', label_bn: 'এনজিও' },
  { value: 'private', label_en: 'Private', label_bn: 'বেসরকারি' },
  { value: 'Public', label_en: 'Public', label_bn: 'পাবলিক' },
  { value: 'Multinational', label_en: 'Multinational', label_bn: 'বহুজাতিক' },
];

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function FilterSection({ title, children }: SectionProps) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-gray-100 dark:border-gray-800 pb-4 mb-4 last:border-0 last:mb-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left mb-3"
      >
        <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

export default function FilterPanel({ filters, onFilterChange }: FilterPanelProps) {
  const { lang, t } = useLanguage();

  const toggleCategory = (val: string) => {
    const next = filters.categories.includes(val)
      ? filters.categories.filter(c => c !== val)
      : [...filters.categories, val];
    onFilterChange({ ...filters, categories: next });
  };

  const toggleOrgType = (val: string) => {
    const next = filters.orgTypes.includes(val)
      ? filters.orgTypes.filter(o => o !== val)
      : [...filters.orgTypes, val];
    onFilterChange({ ...filters, orgTypes: next });
  };

  const clearAll = () => {
    onFilterChange({ categories: [], orgTypes: [], location: '', salaryMin: 0, salaryMax: 200000, dateRange: '', experience: '', jobType: '', education: '', applyMethod: '' });
  };

  const hasFilters = filters.categories.length > 0 || filters.orgTypes.length > 0 || filters.location !== '' || filters.dateRange !== '' || filters.experience !== '' || filters.jobType !== '' || filters.salaryMin > 0 || filters.salaryMax < 200000 || filters.education !== '' || filters.applyMethod !== '';

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className={`font-bold text-gray-900 dark:text-gray-100 ${lang === 'bn' ? 'font-bengali' : ''}`}>
          {t('Filters', 'ফিল্টার')}
        </h2>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-brand-red hover:underline flex items-center gap-1">
            <X className="w-3 h-3" />
            {t('Clear All', 'সব মুছুন')}
          </button>
        )}
      </div>

      <FilterSection title={t('Category', 'ক্যাটাগরি')}>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.categories.includes(cat.value)}
                onChange={() => toggleCategory(cat.value)}
                className="w-4 h-4 rounded text-brand-green accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? cat.label_en : cat.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Organization Type', 'প্রতিষ্ঠানের ধরন')}>
        <div className="space-y-2">
          {orgTypes.map((org) => (
            <label key={org.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.orgTypes.includes(org.value)}
                onChange={() => toggleOrgType(org.value)}
                className="w-4 h-4 rounded text-brand-green accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? org.label_en : org.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Location / District', 'অবস্থান / জেলা')}>
        <select
          value={filters.location}
          onChange={(e) => onFilterChange({ ...filters, location: e.target.value })}
          className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-green"
        >
          <option value="">{t('All Districts', 'সকল জেলা')}</option>
          {districts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </FilterSection>

      <FilterSection title={t('Published', 'প্রকাশিত')}>
        <div className="space-y-2">
          {[
            { value: '1', label_en: 'Today', label_bn: 'আজকে' },
            { value: '7', label_en: 'Last 7 days', label_bn: 'গত ৭ দিন' },
            { value: '30', label_en: 'Last 30 days', label_bn: 'গত ৩০ দিন' },
          ].map((d) => (
            <label key={d.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="dateRange"
                value={d.value}
                checked={filters.dateRange === d.value}
                onChange={(e) => onFilterChange({ ...filters, dateRange: e.target.value })}
                className="w-4 h-4 accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? d.label_en : d.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Salary Range (BDT)', 'বেতন (টাকা)')}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">{t('Minimum', 'সর্বনিম্ন')}</label>
            <input
              type="range"
              min={0}
              max={200000}
              step={5000}
              value={filters.salaryMin}
              onChange={e => onFilterChange({ ...filters, salaryMin: Number(e.target.value) })}
              className="w-full accent-[#006A4E]"
            />
            <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{filters.salaryMin.toLocaleString()} BDT</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">{t('Maximum', 'সর্বোচ্চ')}</label>
            <input
              type="range"
              min={0}
              max={200000}
              step={5000}
              value={filters.salaryMax}
              onChange={e => onFilterChange({ ...filters, salaryMax: Number(e.target.value) })}
              className="w-full accent-[#006A4E]"
            />
            <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{filters.salaryMax.toLocaleString()} BDT</p>
          </div>
        </div>
      </FilterSection>

      <FilterSection title={t('Experience Level', 'অভিজ্ঞতা')}>
        <div className="space-y-2">
          {[
            { value: '', label_en: 'Any', label_bn: 'যেকোনো' },
            { value: 'fresher', label_en: 'Fresher (0-1 yrs)', label_bn: 'নতুন (০-১ বছর)' },
            { value: 'junior', label_en: 'Junior (1-3 yrs)', label_bn: 'জুনিয়র (১-৩ বছর)' },
            { value: 'mid', label_en: 'Mid (3-5 yrs)', label_bn: 'মিড (৩-৫ বছর)' },
            { value: 'senior', label_en: 'Senior (5+ yrs)', label_bn: 'সিনিয়র (৫+ বছর)' },
          ].map((exp) => (
            <label key={exp.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="experience"
                value={exp.value}
                checked={filters.experience === exp.value}
                onChange={e => onFilterChange({ ...filters, experience: e.target.value })}
                className="w-4 h-4 accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? exp.label_en : exp.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Job Type', 'চাকরির ধরন')}>
        <div className="space-y-2">
          {[
            { value: '', label_en: 'Any', label_bn: 'যেকোনো' },
            { value: 'full-time', label_en: 'Full-time', label_bn: 'পূর্ণকালীন' },
            { value: 'part-time', label_en: 'Part-time', label_bn: 'খণ্ডকালীন' },
            { value: 'contract', label_en: 'Contract', label_bn: 'চুক্তিভিত্তিক' },
            { value: 'remote', label_en: 'Remote', label_bn: 'রিমোট' },
          ].map((jt) => (
            <label key={jt.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="jobType"
                value={jt.value}
                checked={filters.jobType === jt.value}
                onChange={e => onFilterChange({ ...filters, jobType: e.target.value })}
                className="w-4 h-4 accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? jt.label_en : jt.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Education Level', 'শিক্ষার স্তর')}>
        <div className="space-y-2">
          {[
            { value: '', label_en: 'Any', label_bn: 'যেকোনো' },
            { value: 'ssc', label_en: 'SSC', label_bn: 'এসএসসি' },
            { value: 'hsc', label_en: 'HSC', label_bn: 'এইচএসসি' },
            { value: 'diploma', label_en: 'Diploma', label_bn: 'ডিপ্লোমা' },
            { value: 'bachelor', label_en: "Bachelor's", label_bn: "স্নাতক" },
            { value: 'master', label_en: "Master's", label_bn: "স্নাতকোত্তর" },
            { value: 'phd', label_en: 'PhD', label_bn: 'পিএইচডি' },
          ].map((edu) => (
            <label key={edu.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="education"
                value={edu.value}
                checked={filters.education === edu.value}
                onChange={e => onFilterChange({ ...filters, education: e.target.value })}
                className="w-4 h-4 accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? edu.label_en : edu.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('Application Mode', 'আবেদনের পদ্ধতি')}>
        <div className="space-y-2">
          {[
            { value: '', label_en: 'Any', label_bn: 'যেকোনো' },
            { value: 'portal', label_en: 'Portal Only', label_bn: 'শুধুমাত্র পোর্টাল' },
            { value: 'external', label_en: 'External Only', label_bn: 'শুধুমাত্র বাহ্যিক' },
          ].map((mode) => (
            <label key={mode.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="applyMethod"
                value={mode.value}
                checked={filters.applyMethod === mode.value}
                onChange={e => onFilterChange({ ...filters, applyMethod: e.target.value })}
                className="w-4 h-4 accent-brand-green cursor-pointer"
              />
              <span className={`text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? mode.label_en : mode.label_bn}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}
