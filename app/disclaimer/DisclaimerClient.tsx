'use client';

import { useLanguage } from '@/lib/LanguageContext';
import Link from 'next/link';
import { Shield, TriangleAlert as AlertTriangle, Info, CircleCheck as CheckCircle, ExternalLink, CircleAlert as AlertCircle } from 'lucide-react';

export default function DisclaimerClient() {
  const { lang, t } = useLanguage();

  const sections = [
    {
      icon: AlertTriangle,
      title: { en: 'General Disclaimer', bn: 'সাধারণ দাবিত্বাগুচ্ছ' },
      content: {
        en: 'recruitment.bd is a job information portal that aggregates and displays job circulars, recruitment notices, and employment-related information from various sources. We act solely as an intermediary platform connecting job seekers with employers and do not guarantee the accuracy, completeness, or reliability of any information posted on this platform.',
        bn: 'recruitment.bd একটি চাকরির তথ্য পোর্টাল যা বিভিন্ন উৎস থেকে চাকরির বিজ্ঞপ্তি, নিয়োগ নোটিশ এবং কর্মসংস্থান সংক্রান্ত তথ্য সংগ্রহ ও প্রদর্শন করে। আমরা কেবল চাকরিপ্রার্থীদের নিয়োগকর্তাদের সাথে সংযোগকারী মধ্যস্থতাকারী প্ল্যাটফর্ম হিসেবে কাজ করি এবং এই প্ল্যাটফর্মে পোস্ট করা কোনো তথ্যের সঠিকতা, সম্পূর্ণতা বা নির্ভরযোগ্যতা নিশ্চিত করি না।'
      }
    },
    {
      icon: AlertCircle,
      title: { en: 'Beta Version Notice', bn: 'বিটা সংস্করণ নোটিশ' },
      content: {
        en: 'This platform is currently in BETA version. We are using automated tools and systems to collect, process, and display job information. Due to the automated nature of our processes, there may be errors, inaccuracies, or outdated information. Users are advised to exercise caution and verify all information independently.',
        bn: 'এই প্ল্যাটফর্মটি বর্তমানে বিটা সংস্করণে রয়েছে। আমরা চাকরির তথ্য সংগ্রহ, প্রক্রিয়াকরণ এবং প্রদর্শনের জন্য স্বয়ংক্রিয় সরঞ্জাম এবং সিস্টেম ব্যবহার করছি। আমাদের প্রক্রিয়াগুলির স্বয়ংক্রিয় প্রকৃতির কারণে ত্রুটি, ভুল তথ্য বা পুরানো তথ্য থাকতে পারে। ব্যবহারকারীদের সতর্কতা অবলম্বন করতে এবং সমস্ত তথ্য স্বাধীনভাবে যাচাই করতে পরামর্শ দেওয়া হয়।'
      }
    },
    {
      icon: Shield,
      title: { en: 'No Liability for Content', bn: 'বিষয়বস্তুর জন্য কোনো দায়বদ্ধতা নেই' },
      content: {
        en: 'recruitment.bd, its owners, administrators, developers, and affiliates shall NOT be held responsible or liable for any information posted on this platform. The responsibility for the accuracy and authenticity of any job circular, recruitment notice, or any other content lies solely with the original publisher or employer who posted the information.',
        bn: 'recruitment.bd, এর মালিক, প্রশাসক, ডেভেলপার এবং অ্যাফিলিয়েটরা এই প্ল্যাটফর্মে পোস্ট করা কোনো তথ্যের জন্য দায়ী বা দায়বদ্ধ হবেন না। যেকোনো চাকরির বিজ্ঞপ্তি, নিয়োগ নোটিশ বা অন্য কোনো বিষয়বস্তুর সঠিকতা এবং সত্যতার দায় একমাত্র মূল প্রকাশক বা নিয়োগকর্তার যিনি তথ্য পোস্ট করেছেন।'
      }
    },
    {
      icon: ExternalLink,
      title: { en: 'Cross-Verification Required', bn: 'ক্রস-ভেরিফিকেশন প্রয়োজন' },
      content: {
        en: 'All users are strongly advised to verify any job circular or recruitment information directly from the official website of the respective organization or employer before applying. Do not rely solely on the information provided on this portal. Cross-check deadlines, eligibility criteria, application procedures, and other details with the original source.',
        bn: 'সকল ব্যবহারকারীদের আবেদন করার আগে যেকোনো চাকরির বিজ্ঞপ্তি বা নিয়োগ সংক্রান্ত তথ্য সংশ্লিষ্ট সংস্থা বা নিয়োগকর্তার অফিসিয়াল ওয়েবসাইট থেকে সরাসরি যাচাই করার জন্য জোরালোভাবে পরামর্শ দেওয়া হয়। শুধুমাত্র এই পোর্টালে প্রদত্ত তথ্যের উপর নির্ভর করবেন না। সময়সীমা, যোগ্যতার মান, আবেদন পদ্ধতি এবং অন্যান্য বিবরণ মূল উৎসের সাথে ক্রস-চেক করুন।'
      }
    },
    {
      icon: Info,
      title: { en: 'User Responsibility', bn: 'ব্যবহারকারীর দায়িত্ব' },
      content: {
        en: 'By using this platform, you acknowledge and agree that: (1) You are responsible for verifying all information before taking any action; (2) You will not hold recruitment.bd liable for any losses, damages, or consequences arising from the use of information on this platform; (3) You understand that this is a beta version and may contain errors; (4) You will report any inaccurate or misleading content to our support team.',
        bn: 'এই প্ল্যাটফর্ম ব্যবহার করে, আপনি স্বীকার করেন এবং সম্মত হন যে: (১) কোনো পদক্ষেপ নেওয়ার আগে আপনি সমস্ত তথ্য যাচাই করার জন্য দায়ী; (২) এই প্ল্যাটফর্মের তথ্য ব্যবহার থেকে উদ্ভূত কোনো ক্ষতি, ক্ষয়ক্ষতি বা পরিণতির জন্য আপনি recruitment.bd কে দায়ী করবেন না; (৩) আপনি বুঝতে পারেন যে এটি একটি বিটা সংস্করণ এবং এতে ত্রুটি থাকতে পারে; (৪) আপনি কোনো ভুল বা বিভ্রান্তিকর বিষয়বস্তু আমাদের সাপোর্ট টিমে রিপোর্ট করবেন।'
      }
    },
    {
      icon: CheckCircle,
      title: { en: 'Our Mission', bn: 'আমাদের লক্ষ্য' },
      content: {
        en: 'recruitment.bd aims to reduce unemployment in Bangladesh by creating a bridge between job seekers and employers. We provide this platform free of charge to job seekers to help them discover employment opportunities across government, bank, NGO, and private sectors. Our goal is to make job information accessible to everyone and contribute to the economic development of Bangladesh.',
        bn: 'recruitment.bd এর লক্ষ্য চাকরিপ্রার্থী এবং নিয়োগকর্তাদের মধ্যে একটি সেতু তৈরি করে বাংলাদেশে বেকারত্ব কমানো। আমরা চাকরিপ্রার্থীদের সরকারি, ব্যাংক, এনজিও এবং বেসরকারি খাতে কর্মসংস্থানের সুযোগ আবিষ্কার করতে সাহায্য করার জন্য বিনামূল্যে এই প্ল্যাটফর্ম সরবরাহ করি। আমাদের লক্ষ্য চাকরির তথ্য সবার কাছে সুলভ করা এবং বাংলাদেশের অর্থনৈতিক উন্নয়নে অবদান রাখা।'
      }
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-bold px-4 py-1.5 rounded-full mb-4">
            <AlertTriangle className="w-4 h-4" />
            {t('IMPORTANT NOTICE', 'গুরুত্বপূর্ণ নোটিশ')}
          </div>
          <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Disclaimer', 'দাবিত্বাগুচ্ছ')}
          </h1>
          <p className={`text-gray-500 max-w-2xl mx-auto ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Please read this disclaimer carefully before using recruitment.bd', 'recruitment.bd ব্যবহার করার আগে অনুগ্রহ করে এই দাবিত্বাগুচ্ছটি সাবধানে পড়ুন')}
          </p>
          <p className={`text-sm text-gray-400 mt-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Last updated: June 2026', 'সর্বশেষ আপডেট: জুন ২০২৬')}
          </p>
        </div>

        {/* Alert Banner */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-5 sm:p-6 mb-10">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-yellow-900" />
            </div>
            <div>
              <h3 className={`font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('This is a Beta Version', 'এটি একটি বিটা সংস্করণ')}
              </h3>
              <p className={`text-sm text-gray-700 dark:text-gray-300 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('This platform is under active development. Some features may not work as expected. Information may be automatically collected and may contain errors. Always verify with official sources.', 'এই প্ল্যাটফর্মটি সক্রিয় উন্নয়নের অধীনে রয়েছে। কিছু বৈশিষ্ট্য প্রত্যাশিত হিসাবে কাজ নাও করতে পারে। তথ্য স্বয়ংক্রিয়ভাবে সংগ্রহ করা হতে পারে এবং এতে ত্রুটি থাকতে পারে। সর্বদা অফিসিয়াল উৎস দিয়ে যাচাই করুন।')}
              </p>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6 sm:space-y-8">
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#006A4E]/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#006A4E]" />
                  </div>
                  <h2 className={`text-lg sm:text-xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? section.title.en : section.title.bn}
                  </h2>
                </div>
                <p className={`text-gray-600 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {lang === 'en' ? section.content.en : section.content.bn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Contact Section */}
        <div className="mt-10 sm:mt-14 bg-gradient-to-br from-[#006A4E] to-[#004D38] rounded-2xl p-6 sm:p-8 text-white">
          <h3 className={`font-bold text-lg mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Report Inaccurate Information', 'ভুল তথ্য রিপোর্ট করুন')}
          </h3>
          <p className={`text-green-100 text-sm leading-relaxed mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('If you find any inaccurate, misleading, or fraudulent job posting, please report it to us immediately. Your feedback helps us improve the platform for everyone.', 'আপনি যদি কোনো ভুল, বিভ্রান্তিকর বা প্রতারণামূলক চাকরির পোস্টিং খুঁজে পান, অনুগ্রহ করে অবিলম্বে আমাদের কাছে রিপোর্ট করুন। আপনার প্রতিক্রিয়া আমাদের সবার জন্য প্ল্যাটফর্ম উন্নত করতে সাহায্য করে।')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="inline-flex items-center gap-2 bg-white text-[#006A4E] text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-green-50 transition-colors">
              {t('Contact Support', 'সাপোর্টে যোগাযোগ')}
            </Link>
            <a href="mailto:care@recruitment.bd" className="inline-flex items-center gap-2 bg-white/10 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-white/20 transition-colors border border-white/20">
              care@recruitment.bd
            </a>
          </div>
        </div>

        {/* Bottom Links */}
        <div className="mt-10 flex flex-wrap justify-center gap-4 text-sm">
          <Link href="/privacy" className="text-[#006A4E] hover:underline font-medium">
            {t('Privacy Policy', 'গোপনীয়তা নীতি')}
          </Link>
          <span className="text-gray-300">|</span>
          <Link href="/terms" className="text-[#006A4E] hover:underline font-medium">
            {t('Terms of Service', 'সেবার শর্তাবলী')}
          </Link>
        </div>
      </div>
    </div>
  );
}
