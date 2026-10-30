'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import { Facebook, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-md bg-brand-green flex items-center justify-center">
                <span className="text-white font-bold text-sm">RBD</span>
              </div>
              <div>
                <span className="text-white font-bold text-lg">recruitment</span>
                <span className="text-brand-red font-bold text-lg">.bd</span>
              </div>
            </div>
            <p className={`text-sm text-gray-400 leading-relaxed mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t(
                'Bangladesh\'s premier job recruitment portal. Find government, bank, NGO, and private sector jobs.',
                'বাংলাদেশের শীর্ষস্থানীয় চাকরির পোর্টাল। সরকারি, ব্যাংক, এনজিও এবং বেসরকারি চাকরি খুঁজুন।'
              )}
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-brand-green transition-colors">
                  <Icon className="w-4 h-4 text-gray-400 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`font-bold text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Quick Links', 'দ্রুত লিঙ্ক')}
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: '/jobs', en: 'All Jobs', bn: 'সকল চাকরি' },
                { href: '/category/govt-jobs', en: 'Govt Jobs', bn: 'সরকারি চাকরি' },
                { href: '/category/bank-jobs', en: 'Bank Jobs', bn: 'ব্যাংক চাকরি' },
                { href: '/jobs-news', en: 'Job News', bn: 'চাকরির সংবাদ' },
                { href: '/employers', en: 'Know the Employers', bn: 'নিয়োগকর্তা সম্পর্কে' },
                { href: '/post-job', en: 'Post a Job', bn: 'চাকরি পোস্ট করুন' },
                { href: '/about', en: 'About Us', bn: 'আমাদের সম্পর্কে' },
                { href: '/contact', en: 'Contact Us', bn: 'যোগাযোগ' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`text-sm text-gray-400 hover:text-white transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? link.en : link.bn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className={`font-bold text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Job Categories', 'চাকরির ক্যাটাগরি')}
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: '/category/ngo-jobs', en: 'NGO Jobs', bn: 'এনজিও চাকরি' },
                { href: '/category/defence-jobs', en: 'Defence Jobs', bn: 'প্রতিরক্ষা চাকরি' },
                { href: '/category/teaching-jobs', en: 'Teaching Jobs', bn: 'শিক্ষকতা' },
                { href: '/category/it-jobs', en: 'IT Jobs', bn: 'আইটি চাকরি' },
                { href: '/category/health-jobs', en: 'Health Jobs', bn: 'স্বাস্থ্য চাকরি' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`text-sm text-gray-400 hover:text-white transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? link.en : link.bn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className={`font-bold text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Contact Us', 'যোগাযোগ')}
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-gray-400">
                <MapPin className="w-4 h-4 mt-0.5 text-brand-green shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-gray-400">
                <Phone className="w-4 h-4 text-brand-green shrink-0" />
                <a href="tel:+8801400001007" className="hover:text-white transition-colors">+880 1400-001007</a>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-gray-400">
                <Mail className="w-4 h-4 text-brand-green shrink-0" />
                <a href="mailto:care@recruitment.bd" className="hover:text-white transition-colors">care@recruitment.bd</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className={`text-sm text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t(`© ${new Date().getFullYear()} recruitment.bd — All rights reserved.`, `© ${new Date().getFullYear()} recruitment.bd — সকল অধিকার সংরক্ষিত।`)}
            <span className="ml-2 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-semibold">BETA</span>
          </p>
          <div className="flex gap-4 text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-white transition-colors">{t('Privacy Policy', 'গোপনীয়তা নীতি')}</Link>
            <Link href="/terms" className="hover:text-white transition-colors">{t('Terms of Service', 'সেবার শর্তাবলী')}</Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors">{t('Disclaimer', 'দাবিত্বাগুচ্ছ')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
