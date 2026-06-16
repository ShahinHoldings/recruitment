'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import {
  Building2, Landmark, Heart, Briefcase, Shield,
  GraduationCap, Cpu, Stethoscope,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Building2, Landmark, Heart, Briefcase, Shield, GraduationCap, Cpu, Stethoscope,
};

interface CategoryCardProps {
  slug: string;
  name_en: string;
  name_bn: string;
  icon: string;
  color: string;
  count: number;
}

export default function CategoryCard({ slug, name_en, name_bn, icon, color, count }: CategoryCardProps) {
  const { lang } = useLanguage();
  const Icon = iconMap[icon] || Briefcase;

  return (
    <Link href={`/category/${slug}`} className="group block">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 hover:border-transparent hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-black/20 transition-all duration-300 cursor-pointer text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300"
          style={{ backgroundColor: color }}
        />
        <div
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mx-auto mb-2.5 sm:mb-3 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
          style={{ backgroundColor: color + '15' }}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" style={{ color }} />
        </div>
        <h3 className={`font-bold text-gray-900 dark:text-gray-100 text-xs sm:text-sm mb-1 leading-tight ${lang === 'bn' ? 'font-bengali' : ''}`}>
          {lang === 'en' ? name_en : name_bn}
        </h3>
        <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">
          {count} {lang === 'en' ? 'Jobs' : 'চাকরি'}
        </p>
      </div>
    </Link>
  );
}
