'use client';

import { useLanguage } from '@/lib/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const sections = [
  {
    num: '1', title_en: 'Acceptance of Terms', title_bn: 'শর্তাবলী গ্রহণ',
    body_en: 'By accessing or using recruitment.bd ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Platform. We reserve the right to update these terms at any time.',
    body_bn: 'recruitment.bd ("প্ল্যাটফর্ম") অ্যাক্সেস বা ব্যবহার করে আপনি এই পরিষেবার শর্তাবলীতে সম্মত হন। আপনি যদি সম্মত না হন, দয়া করে প্ল্যাটফর্মটি ব্যবহার করবেন না।',
  },
  {
    num: '2', title_en: 'User Accounts', title_bn: 'ব্যবহারকারীর অ্যাকাউন্ট',
    body_en: 'You must register with accurate information. You are responsible for maintaining the confidentiality of your account credentials and all activities under your account. Notify us immediately of any unauthorized use.',
    body_bn: 'আপনাকে সঠিক তথ্য দিয়ে নিবন্ধন করতে হবে। আপনি আপনার অ্যাকাউন্টের গোপনীয়তা বজায় রাখার জন্য দায়ী।',
  },
  {
    num: '3', title_en: 'Job Seekers', title_bn: 'চাকরিপ্রার্থী',
    body_en: 'Job seekers may create profiles, upload CVs, and apply for jobs. You warrant that all information in your profile is accurate. You may not misrepresent your qualifications or experience.',
    body_bn: 'চাকরিপ্রার্থীরা প্রোফাইল তৈরি করতে, সিভি আপলোড করতে এবং চাকরির জন্য আবেদন করতে পারেন। আপনার প্রোফাইলের সমস্ত তথ্য সঠিক হতে হবে।',
  },
  {
    num: '4', title_en: 'Employers', title_bn: 'নিয়োগকর্তা',
    body_en: 'Employers may post job listings subject to our content guidelines. Job postings must be genuine and lawful. We reserve the right to remove any posting that violates our guidelines or applicable law.',
    body_bn: 'নিয়োগকর্তারা আমাদের বিষয়বস্তু নির্দেশিকা সাপেক্ষে চাকরির বিজ্ঞপ্তি পোস্ট করতে পারেন। সমস্ত পোস্টিং বৈধ এবং প্রকৃত হতে হবে।',
  },
  {
    num: '5', title_en: 'Prohibited Conduct', title_bn: 'নিষিদ্ধ আচরণ',
    body_en: 'You may not: post false information, spam, harass other users, scrape or automate data collection, attempt to breach security, post discriminatory or illegal content, or use the platform for any unlawful purpose.',
    body_bn: 'আপনি মিথ্যা তথ্য পোস্ট করতে, স্প্যাম করতে, অন্যান্য ব্যবহারকারীদের হয়রান করতে, অথবা যেকোনো বেআইনি উদ্দেশ্যে প্ল্যাটফর্ম ব্যবহার করতে পারবেন না।',
  },
  {
    num: '6', title_en: 'Intellectual Property', title_bn: 'মেধাস্বত্ব',
    body_en: 'All content on the Platform including text, graphics, logos, and software is owned by recruitment.bd or its licensors and protected by applicable intellectual property laws.',
    body_bn: 'প্ল্যাটফর্মে সমস্ত বিষয়বস্তু recruitment.bd বা এর লাইসেন্সদাতাদের মালিকানাধীন এবং প্রযোজ্য মেধাস্বত্ব আইন দ্বারা সুরক্ষিত।',
  },
  {
    num: '7', title_en: 'Disclaimer of Warranties', title_bn: 'ওয়ারেন্টির অস্বীকৃতি',
    body_en: 'The Platform is provided "as is" without any warranties of any kind. We do not guarantee the accuracy of job listings, the conduct of employers or seekers, or employment outcomes.',
    body_bn: 'প্ল্যাটফর্মটি কোনো ওয়ারেন্টি ছাড়াই "যেমন আছে" প্রদান করা হয়। আমরা চাকরির তালিকার নির্ভুলতা বা কর্মসংস্থানের ফলাফলের গ্যারান্টি দিই না।',
  },
  {
    num: '8', title_en: 'Limitation of Liability', title_bn: 'দায়বদ্ধতার সীমাবদ্ধতা',
    body_en: 'To the maximum extent permitted by law, recruitment.bd shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Platform.',
    body_bn: 'আইন দ্বারা অনুমোদিত সর্বোচ্চ পরিমাণে, recruitment.bd প্ল্যাটফর্ম ব্যবহার থেকে উদ্ভূত কোনো পরোক্ষ বা আনুষঙ্গিক ক্ষতির জন্য দায়বদ্ধ থাকবে না।',
  },
  {
    num: '9', title_en: 'Privacy', title_bn: 'গোপনীয়তা',
    body_en: 'Your use of the Platform is also governed by our Privacy Policy, which is incorporated into these Terms by reference.',
    body_bn: 'প্ল্যাটফর্মের ব্যবহার আমাদের গোপনীয়তা নীতি দ্বারাও পরিচালিত হয়।',
  },
  {
    num: '10', title_en: 'Governing Law', title_bn: 'প্রযোজ্য আইন',
    body_en: 'These Terms are governed by the laws of Bangladesh. Any disputes shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh.',
    body_bn: 'এই শর্তাবলী বাংলাদেশের আইন দ্বারা পরিচালিত। যেকোনো বিরোধ ঢাকা, বাংলাদেশের আদালতের একচেটিয়া এখতিয়ারের অধীন।',
  },
  {
    num: '11', title_en: 'Contact', title_bn: 'যোগাযোগ',
    body_en: 'For questions about these Terms, contact us at legal@recruitment.bd or visit our Contact page.',
    body_bn: 'এই শর্তাবলী সম্পর্কে প্রশ্নের জন্য, legal@recruitment.bd-এ আমাদের সাথে যোগাযোগ করুন।',
  },
];

export default function TermsClient() {
  const { lang } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <h1 className={`text-4xl font-extrabold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {lang === 'en' ? 'Terms of Service' : 'পরিষেবার শর্তাবলী'}
          </h1>
          <p className="text-sm text-gray-400">Last updated: June 2026</p>
        </div>
        <div className="space-y-8">
          {sections.map(s => (
            <div key={s.num} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {s.num}. {lang === 'en' ? s.title_en : s.title_bn}
              </h2>
              <p className={`text-gray-600 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {lang === 'en' ? s.body_en : s.body_bn}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
