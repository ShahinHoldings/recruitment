'use client';

import { useLanguage } from '@/lib/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Shield, UserCheck, Building2, Lock, Bell, FileText, Eye, Trash2, AlertCircle, Cookie, Mail } from 'lucide-react';
import Link from 'next/link';

const sections = [
  {
    icon: Shield,
    title_en: 'Information We Collect',
    title_bn: 'আমরা যে তথ্য সংগ্রহ করি',
    body_en: 'When you register and use recruitment.bd, we collect the following information:',
    body_bn: 'আপনি যখন recruitment.bd-তে নিবন্ধন করেন এবং ব্যবহার করেন, আমরা নিম্নলিখিত তথ্য সংগ্রহ করি:',
    items_en: [
      'Personal identification: Full name, email address, phone number, date of birth, nationality, NID number, father/mother name',
      'Professional information: Education qualifications, work experience, skills, career objectives, expected salary',
      'Contact details: Current address, permanent address, district',
      'Profile information: Profile photo, CV/resume documents, portfolio links, social media links (LinkedIn, GitHub)',
      'Account preferences: Preferred job categories, job alert settings, notification preferences',
      'Technical data: IP address, browser type, device information, cookies, usage logs'
    ],
    items_bn: [
      'ব্যক্তিগত পরিচয়: পুরো নাম, ইমেইল ঠিকানা, ফোন নম্বর, জন্ম তারিখ, জাতীয়তা, এনআইডি নম্বর, পিতা/মাতার নাম',
      'পেশাদার তথ্য: শিক্ষাগত যোগ্যতা, কর্ম অভিজ্ঞতা, দক্ষতা, ক্যারিয়ার উদ্দেশ্য, প্রত্যাশিত বেতন',
      'যোগাযোগের বিবরণ: বর্তমান ঠিকানা, স্থায়ী ঠিকানা, জেলা',
      'প্রোফাইল তথ্য: প্রোফাইল ছবি, সিভি/রেজুমে ডকুমেন্ট, পোর্টফোলিও লিংক, সোশ্যাল মিডিয়া লিংক',
      'অ্যাকাউন্ট পছন্দ: পছন্দের চাকরির ক্যাটাগরি, জব অ্যালার্ট সেটিংস, নোটিফিকেশন পছন্দ',
      'প্রযুক্তিগত ডেটা: আইপি ঠিকানা, ব্রাউজার প্রকার, ডিভাইস তথ্য, কুকি, ব্যবহারের লগ'
    ]
  },
  {
    icon: UserCheck,
    title_en: 'How We Use Your Information',
    title_bn: 'আমরা আপনার তথ্য কীভাবে ব্যবহার করি',
    body_en: 'We use your personal information for the following purposes:',
    body_bn: 'আমরা নিম্নলিখিত উদ্দেশ্যে আপনার ব্যক্তিগত তথ্য ব্যবহার করি:',
    items_en: [
      'To create and manage your user account on our platform',
      'To match you with relevant job opportunities based on your profile',
      'To allow employers to view your profile and CV when you apply for jobs',
      'To send you job alerts, application updates, and relevant notifications via email and SMS',
      'To provide customer support and respond to your inquiries',
      'To improve our services, analyze usage patterns, and develop new features',
      'To prevent fraud, spam, and ensure platform security',
      'To comply with legal obligations and respond to lawful requests'
    ],
    items_bn: [
      'আমাদের প্ল্যাটফর্মে আপনার ব্যবহারকারী অ্যাকাউন্ট তৈরি ও পরিচালনা করতে',
      'আপনার প্রোফাইলের উপর ভিত্তি করে আপনাকে প্রাসঙ্গিক চাকরির সুযোগের সাথে মেলাতে',
      'আপনি চাকরির জন্য আবেদন করলে নিয়োগকর্তাদের আপনার প্রোফাইল ও সিভি দেখতে দিতে',
      'ইমেইল ও এসএমএসের মাধ্যমে জব অ্যালার্ট, আবেদন আপডেট এবং প্রাসঙ্গিক নোটিফিকেশন পাঠাতে',
      'গ্রাহক সেবা প্রদান এবং আপনার প্রশ্নের উত্তর দিতে',
      'আমাদের সেবা উন্নত করতে, ব্যবহারের ধরণ বিশ্লেষণ করতে এবং নতুন বৈশিষ্ট্য তৈরি করতে',
      'প্রতারণা, স্প্যাম রোধ এবং প্ল্যাটফর্ম নিরাপত্তা নিশ্চিত করতে',
      'আইনি বাধ্যবাধকতা পালন এবং বৈধ অনুরোধে সাড়া দিতে'
    ]
  },
  {
    icon: Building2,
    title_en: 'Information Sharing with Employers',
    title_bn: 'নিয়োগকর্তাদের সাথে তথ্য শেয়ার করা',
    body_en: 'As a core function of our job portal, we share your information with employers in the following situations:',
    body_bn: 'আমাদের চাকরি পোর্টালের মূল কার্যকলাপ হিসেবে, আমরা নিম্নলিখিত পরিস্থিতিতে নিয়োগকর্তাদের সাথে আপনার তথ্য শেয়ার করি:',
    items_en: [
      'When you apply for a job: Your profile information, CV, contact details, and cover letter are shared with the employer',
      'When your profile is in CV Bank: Employers can search and view your profile if you have enabled CV Bank visibility',
      'When you accept an interview: Additional contact information may be shared for scheduling purposes',
      'When you use the "Quick Apply" feature: Your basic profile information is sent to the employer',
      'Your name, email, phone, education, experience, and skills are always visible to employers receiving your application'
    ],
    items_bn: [
      'যখন আপনি চাকরির জন্য আবেদন করেন: আপনার প্রোফাইল তথ্য, সিভি, যোগাযোগের বিবরণ এবং কভার লেটার নিয়োগকর্তার সাথে শেয়ার করা হয়',
      'যখন আপনার প্রোফাইল সিভি ব্যাংকে থাকে: আপনি সিভি ব্যাংক দৃশ্যমানতা সক্ষম করলে নিয়োগকর্তারা আপনার প্রোফাইল অনুসন্ধান ও দেখতে পারেন',
      'যখন আপনি ইন্টারভিউ গ্রহণ করেন: সময়সূচির জন্য অতিরিক্ত যোগাযোগের তথ্য শেয়ার করা হতে পারে',
      'যখন আপনি "কুইক অ্যাপ্লাই" ব্যবহার করেন: আপনার মৌলিক প্রোফাইল তথ্য নিয়োগকর্তাকে পাঠানো হয়',
      'আপনার নাম, ইমেইল, ফোন, শিক্ষা, অভিজ্ঞতা এবং দক্ষতা সবসময় আবেদন প্রাপ্ত নিয়োগকর্তাদের কাছে দৃশ্যমান'
    ]
  },
  {
    icon: Lock,
    title_en: 'When We Do NOT Share Your Information',
    title_bn: 'আমরা যখন আপনার তথ্য শেয়ার করি না',
    body_en: 'We respect your privacy and do not share your information in these cases:',
    body_bn: 'আমরা আপনার গোপনীয়তার সম্মান করি এবং এই ক্ষেত্রে আপনার তথ্য শেয়ার করি না:',
    items_en: [
      'We do NOT sell your personal data to third parties',
      'We do NOT share your information with employers for jobs you have NOT applied to (unless CV Bank is enabled)',
      'We do NOT share sensitive information like NID number, exact date of birth with employers',
      'We do NOT share your information with other job seekers or general public',
      'We do NOT share your data for marketing purposes without your explicit consent'
    ],
    items_bn: [
      'আমরা আপনার ব্যক্তিগত ডেটা তৃতীয় পক্ষের কাছে বিক্রি করি না',
      'আপনি যেসব চাকরিতে আবেদন করেননি সেসব নিয়োগকর্তাদের সাথে আপনার তথ্য শেয়ার করি না (সিভি ব্যাংক সক্ষম না হলে)',
      'এনআইডি নম্বর, সঠিক জন্ম তারিখের মতো সংবেদনশীল তথ্য নিয়োগকর্তাদের সাথে শেয়ার করি না',
      'আমরা আপনার তথ্য অন্য চাকরিপ্রার্থী বা সাধারণ জনগণের সাথে শেয়ার করি না',
      'আপনার স্পষ্ট সম্মতি ছাড়া আমরা মার্কেটিং উদ্দেশ্যে আপনার ডেটা শেয়ার করি না'
    ]
  },
  {
    icon: Eye,
    title_en: 'Your Privacy Choices',
    title_bn: 'আপনার গোপনীয়তার পছন্দ',
    body_en: 'You have control over your privacy settings:',
    body_bn: 'আপনার গোপনীয়তা সেটিংসের উপর আপনার নিয়ন্ত্রণ আছে:',
    items_en: [
      'CV Bank Visibility: Choose between Public, Employers Only, or Hidden',
      'Profile Visibility: Control which information is shown to employers',
      'Job Alerts: Enable or disable email and SMS notifications',
      'Application History: View and delete your application records',
      'Account Deletion: Request complete removal of your data'
    ],
    items_bn: [
      'সিভি ব্যাংক দৃশ্যমানতা: পাবলিক, শুধুমাত্র নিয়োগকর্তা, বা লুকানো এর মধ্যে বেছে নিন',
      'প্রোফাইল দৃশ্যমানতা: কোন তথ্য নিয়োগকর্তাদের কাছে দেখাবেন তা নিয়ন্ত্রণ করুন',
      'জব অ্যালার্ট: ইমেইল ও এসএমএস নোটিফিকেশন সক্ষম বা নিষ্ক্রিয় করুন',
      'আবেদনের ইতিহাস: আপনার আবেদনের রেকর্ড দেখুন এবং মুছে ফেলুন',
      'অ্যাকাউন্ট মুছে ফেলা: আপনার ডেটা সম্পূর্ণরূপে মুছে ফেলার অনুরোধ করুন'
    ]
  },
  {
    icon: Cookie,
    title_en: 'Cookies and Tracking',
    title_bn: 'কুকি এবং ট্র্যাকিং',
    body_en: 'We use cookies and similar technologies to enhance your experience:',
    body_bn: 'আমরা আপনার অভিজ্ঞতা উন্নত করতে কুকি এবং অনুরূপ প্রযুক্তি ব্যবহার করি:',
    items_en: [
      'Essential cookies: Required for login, security, and core functionality',
      'Preference cookies: Remember your language, theme, and settings',
      'Analytics cookies: Help us understand how users interact with the platform',
      'You can manage cookies through your browser settings or our cookie consent banner'
    ],
    items_bn: [
      'প্রয়োজনীয় কুকি: লগইন, নিরাপত্তা এবং মূল কার্যকলাপের জন্য প্রয়োজন',
      'পছন্দ কুকি: আপনার ভাষা, থিম এবং সেটিংস মনে রাখে',
      'অ্যানালিটিক্স কুকি: ব্যবহারকারীরা কীভাবে প্ল্যাটফর্মের সাথে যোগাযোগ করে তা বুঝতে সাহায্য করে',
      'আপনি আপনার ব্রাউজার সেটিংস বা আমাদের কুকি সম্মতি ব্যানারের মাধ্যমে কুকি পরিচালনা করতে পারেন'
    ]
  },
  {
    icon: Shield,
    title_en: 'Data Security',
    title_bn: 'ডেটা নিরাপত্তা',
    body_en: 'We implement robust security measures to protect your data:',
    body_bn: 'আমরা আপনার ডেটা সুরক্ষিত রাখতে শক্তিশালী নিরাপত্তা ব্যবস্থা বাস্তবায়ন করি:',
    items_en: [
      'End-to-end encryption for all data transmission (HTTPS/TLS)',
      'Secure password storage using industry-standard hashing algorithms',
      'Regular security audits and vulnerability assessments',
      'Access controls limiting who can view user data',
      'However, no system is 100% secure - please protect your account credentials'
    ],
    items_bn: [
      'সমস্ত ডেটা ট্রান্সমিশনের জন্য এন্ড-টু-এন্ড এনক্রিপশন (HTTPS/TLS)',
      'শিল্প-মান হ্যাশিং অ্যালগরিদম ব্যবহার করে নিরাপদ পাসওয়ার্ড সংরক্ষণ',
      'নিয়মিত নিরাপত্তা অডিট এবং দুর্বলতা মূল্যায়ন',
      'কে ব্যবহারকারীর ডেটা দেখতে পারে তা সীমিত করে অ্যাক্সেস নিয়ন্ত্রণ',
      'তবে কোনো সিস্টেম ১০০% নিরাপদ নয় - অনুগ্রহ করে আপনার অ্যাকাউন্টের তথ্য সুরক্ষিত রাখুন'
    ]
  },
  {
    icon: Trash2,
    title_en: 'Data Retention and Deletion',
    title_bn: 'ডেটা সংরক্ষণ এবং মুছে ফেলা',
    body_en: 'We retain your data as follows:',
    body_bn: 'আমরা নিম্নরূপ আপনার ডেটা ধরে রাখি:',
    items_en: [
      'Active account: All data retained while your account is active',
      'Deactivated account: Data retained for 2 years in case of reactivation',
      'Job applications: Retained for 5 years for reference purposes',
      'You can request complete deletion at any time by contacting privacy@recruitment.bd'
    ],
    items_bn: [
      'সক্রিয় অ্যাকাউন্ট: আপনার অ্যাকাউন্ট সক্রিয় থাকাকালীন সমস্ত ডেটা ধরে রাখা হয়',
      'নিষ্ক্রিয় অ্যাকাউন্ট: পুনরায় সক্রিয় করার ক্ষেত্রে ২ বছরের জন্য ডেটা ধরে রাখা হয়',
      'চাকরির আবেদন: রেফারেন্সের জন্য ৫ বছরের জন্য ধরে রাখা হয়',
      'আপনি privacy@recruitment.bd-এ যোগাযোগ করে যেকোনো সময় সম্পূর্ণ মুছে ফেলার অনুরোধ করতে পারেন'
    ]
  },
  {
    icon: FileText,
    title_en: 'Your Legal Rights',
    title_bn: 'আপনার আইনি অধিকার',
    body_en: 'Under applicable data protection laws, you have the following rights:',
    body_bn: 'প্রযোজ্য ডেটা সুরক্ষা আইনের অধীনে, আপনার নিম্নলিখিত অধিকার রয়েছে:',
    items_en: [
      'Right to Access: Request a copy of all personal data we hold about you',
      'Right to Rectification: Request correction of inaccurate or incomplete data',
      'Right to Erasure: Request deletion of your personal data',
      'Right to Restrict Processing: Limit how we use your data',
      'Right to Data Portability: Receive your data in a structured format',
      'Right to Object: Object to processing of your data for certain purposes'
    ],
    items_bn: [
      'অ্যাক্সেসের অধিকার: আমরা আপনার সম্পর্কে যে সমস্ত ব্যক্তিগত ডেটা রাখি তার একটি অনুলিপি অনুরোধ করুন',
      'সংশোধনের অধিকার: ভুল বা অসম্পূর্ণ ডেটা সংশোধনের অনুরোধ করুন',
      'মুছে ফেলার অধিকার: আপনার ব্যক্তিগত ডেটা মুছে ফেলার অনুরোধ করুন',
      'প্রক্রিয়াকরণ সীমিত করার অধিকার: আমরা কীভাবে আপনার ডেটা ব্যবহার করি তা সীমিত করুন',
      'ডেটা পোর্টেবিলিটির অধিকার: সংগঠিত ফরম্যাটে আপনার ডেটা পান',
      'আপত্তি জানানোর অধিকার: নির্দিষ্ট উদ্দেশ্যে আপনার ডেটা প্রক্রিয়াকরণে আপত্তি জানান'
    ]
  }
];

export default function PrivacyClient() {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 bg-[#006A4E]/10 text-[#006A4E] text-xs font-bold px-4 py-1.5 rounded-full mb-4">
            <Shield className="w-4 h-4" />
            {t('YOUR PRIVACY MATTERS', 'আপনার গোপনীয়তা গুরুত্বপূর্ণ')}
          </div>
          <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Privacy Policy', 'গোপনীয়তা নীতি')}
          </h1>
          <p className={`text-gray-500 max-w-2xl mx-auto leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Learn how we collect, use, and protect your personal information. By registering, you agree to this policy.', 'আমরা কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার এবং সুরক্ষিত করি তা জানুন। নিবন্ধন করে আপনি এই নীতিতে সম্মত হন।')}
          </p>
          <p className={`text-sm text-gray-400 mt-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Last updated: June 2026', 'সর্বশেষ আপডেট: জুন ২০২৬')}
          </p>
        </div>

        {/* Important Notice */}
        <div className="bg-gradient-to-r from-[#006A4E]/5 to-[#006A4E]/10 border border-[#006A4E]/20 rounded-2xl p-5 sm:p-6 mb-10">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#006A4E] flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className={`font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Important Notice for Job Seekers', 'চাকরিপ্রার্থীদের জন্য গুরুত্বপূর্ণ নোটিশ')}
              </h3>
              <p className={`text-sm text-gray-600 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('By registering on recruitment.bd and applying for jobs, you authorize us to share your profile information, CV, and contact details with employers. This is essential for the job application process. You can control some visibility settings from your dashboard.', 'recruitment.bd-তে নিবন্ধন করে এবং চাকরির জন্য আবেদন করে আপনি আমাদেরকে আপনার প্রোফাইল তথ্য, সিভি এবং যোগাযোগের বিবরণ নিয়োগকর্তাদের সাথে শেয়ার করার অনুমোদন দেন। এটি চাকরির আবেদন প্রক্রিয়ার জন্য অপরিহার্য। আপনি আপনার ড্যাশবোর্ড থেকে কিছু দৃশ্যমানতা সেটিং নিয়ন্ত্রণ করতে পারেন।')}
              </p>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6 sm:space-y-8">
          {sections.map((section, index) => {
            const Icon = section.icon;
            const items = lang === 'en' ? section.items_en : section.items_bn;
            const title = lang === 'en' ? section.title_en : section.title_bn;
            const body = lang === 'en' ? section.body_en : section.body_bn;

            return (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="flex items-center gap-4 p-5 sm:p-6 pb-0">
                  <div className="w-11 h-11 rounded-xl bg-[#006A4E]/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#006A4E]" />
                  </div>
                  <h2 className={`text-lg sm:text-xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {title}
                  </h2>
                </div>
                <div className="p-5 sm:p-6 pt-3">
                  <p className={`text-gray-600 dark:text-gray-400 mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {body}
                  </p>
                  <ul className="space-y-2.5">
                    {items.map((item, i) => (
                      <li key={i} className={`flex items-start gap-3 text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#006A4E] mt-2 shrink-0" />
                        <span className="text-gray-600 dark:text-gray-400">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Section */}
        <div className="mt-10 sm:mt-14 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="w-5 h-5 text-[#006A4E]" />
            <h3 className={`font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Contact for Privacy Concerns', 'গোপনীয়তা সংক্রান্ত যোগাযোগ')}
            </h3>
          </div>
          <p className={`text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('For any privacy-related questions, concerns, or to exercise your data rights, please contact our Data Protection Officer:', 'গোপনীয়তা সংক্রান্ত কোনো প্রশ্ন, উদ্বেগ বা আপনার ডেটা অধিকার প্রয়োগ করতে, অনুগ্রহ করে আমাদের ডেটা প্রোটেকশন অফিসারের সাথে যোগাযোগ করুন:')}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:privacy@recruitment.bd" className="inline-flex items-center gap-2 text-sm text-[#006A4E] font-semibold hover:underline">
              privacy@recruitment.bd
            </a>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-[#006A4E] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#005040] transition-colors">
              {t('Contact Page', 'যোগাযোগ পেজ')}
            </Link>
          </div>
        </div>

        {/* Footer Links */}
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <Link href="/terms" className="text-[#006A4E] hover:underline font-medium">
            {t('Terms of Service', 'সেবার শর্তাবলী')}
          </Link>
          <span className="text-gray-300">|</span>
          <Link href="/disclaimer" className="text-[#006A4E] hover:underline font-medium">
            {t('Disclaimer', 'দাবিত্বাগুচ্ছ')}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
