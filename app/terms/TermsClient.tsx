'use client';

import { useLanguage } from '@/lib/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Scale, CircleCheck as CheckCircle, UserCheck, Building2, TriangleAlert as AlertTriangle, Shield, Lock, FileText, Globe, Mail } from 'lucide-react';
import Link from 'next/link';

const sections = [
  {
    icon: CheckCircle,
    title_en: 'Acceptance of Terms',
    title_bn: 'শর্তাবলী গ্রহণ',
    body_en: 'By accessing, registering, or using recruitment.bd ("the Platform"), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must not use the Platform. By creating an account, you represent that you are at least 18 years old and have the legal capacity to enter into this agreement.',
    body_bn: 'recruitment.bd ("প্ল্যাটফর্ম") অ্যাক্সেস, নিবন্ধন বা ব্যবহার করে আপনি স্বীকার করেন যে আপনি এই পরিষেবার শর্তাবলী পড়েছেন, বুঝেছেন এবং এতে আবদ্ধ হতে সম্মত হয়েছেন। আপনি যদি এই শর্তাবলীর কোনো অংশের সাথে একমত না হন, তবে আপনি প্ল্যাটফর্মটি ব্যবহার করতে পারবেন না। অ্যাকাউন্ট তৈরি করে আপনি প্রতিনিধিত্ব করেন যে আপনি কমপক্ষে ১৮ বছর বয়সী এবং এই চুক্তিতে প্রবেশের আইনি সক্ষমতা রাখেন।'
  },
  {
    icon: UserCheck,
    title_en: 'User Registration and Accounts',
    title_bn: 'ব্যবহারকারী নিবন্ধন এবং অ্যাকাউন্ট',
    body_en: 'When you register on the Platform, you agree to provide accurate, current, and complete information. You are responsible for maintaining the security of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use or security breach. You may not create multiple accounts or share your account with others. We reserve the right to suspend or terminate accounts that violate these terms or are used for fraudulent purposes.',
    body_bn: 'আপনি যখন প্ল্যাটফর্মে নিবন্ধন করেন, আপনি সঠিক, বর্তমান এবং সম্পূর্ণ তথ্য প্রদান করতে সম্মত হন। আপনি আপনার অ্যাকাউন্টের নিরাপত্তা বজায় রাখার এবং আপনার অ্যাকাউন্টের অধীনে ঘটে যাওয়া সমস্ত ক্রিয়াকলাপের জন্য দায়ী। আপনাকে অবিলম্বে কোনো অননুমোদিত ব্যবহার বা নিরাপত্তা লঙ্ঘনের বিষয়ে আমাদের অবহিত করতে হবে। আপনি একাধিক অ্যাকাউন্ট তৈরি করতে বা আপনার অ্যাকাউন্ট অন্যদের সাথে শেয়ার করতে পারবেন না।'
  },
  {
    icon: Building2,
    title_en: 'Job Seeker Obligations',
    title_bn: 'চাকরিপ্রার্থীর দায়িত্ব',
    body_en: 'As a registered job seeker, you represent and warrant that: (1) All information in your profile, CV, and applications is accurate and truthful; (2) You will not misrepresent your qualifications, experience, or identity; (3) You will apply for jobs in good faith and respond promptly to employer communications; (4) You understand that recruitment.bd acts only as an intermediary and does not guarantee employment; (5) You agree to share your profile information with employers when you apply for jobs or enable CV Bank visibility.',
    body_bn: 'একজন নিবন্ধিত চাকরিপ্রার্থী হিসেবে আপনি প্রতিনিধিত্ব এবং নিশ্চয়তা দেন যে: (১) আপনার প্রোফাইল, সিভি এবং আবেদনের সমস্ত তথ্য সঠিক এবং সত্য; (২) আপনি আপনার যোগ্যতা, অভিজ্ঞতা বা পরিচয় ভুলভাবে উপস্থাপন করবেন না; (৩) আপনি সুবিশ্বাসে চাকরির জন্য আবেদন করবেন এবং নিয়োগকর্তার যোগাযোগে দ্রুত সাড়া দেবেন; (৪) আপনি বুঝতে পারেন যে recruitment.bd কেবল মধ্যস্থতাকারী হিসেবে কাজ করে এবং কর্মসংস্থানের নিশ্চয়তা দেয় না; (৫) আপনি চাকরির জন্য আবেদন করলে বা সিভি ব্যাংক দৃশ্যমানতা সক্রিয় করলে নিয়োগকর্তাদের সাথে আপনার প্রোফাইল তথ্য শেয়ার করতে সম্মত।'
  },
  {
    icon: Building2,
    title_en: 'Employer Obligations',
    title_bn: 'নিয়োগকর্তার দায়িত্ব',
    body_en: 'Employers using the Platform agree to: (1) Post only genuine job vacancies with accurate descriptions; (2) Comply with all applicable labor laws and non-discrimination regulations; (3) Not collect fees from job seekers; (4) Respond to applicants in a reasonable timeframe; (5) Maintain confidentiality of applicant information; (6) Not post discriminatory, fraudulent, or misleading content; (7) Verify their organization identity. We reserve the right to remove any posting that violates these requirements.',
    body_bn: 'প্ল্যাটফর্ম ব্যবহারকারী নিয়োগকর্তারা সম্মত হন: (১) শুধুমাত্র সঠিক বিবরণ সহ প্রকৃত চাকরির শূন্যপদ পোস্ট করতে; (২) সমস্ত প্রযোজ্য শ্রম আইন এবং অ-বৈষম্য বিধিমালা মেনে চলতে; (৩) চাকরিপ্রার্থীদের কাছ থেকে ফি সংগ্রহ না করতে; (৪) যুক্তিসঙ্গত সময়ে আবেদনকারীদের সাড়া দিতে; (৫) আবেদনকারীর তথ্যের গোপনীয়তা বজায় রাখতে; (৬) বৈষম্যমূলক, প্রতারণামূলক বা বিভ্রান্তিকর বিষয়বস্তু পোস্ট না করতে; (৭) তাদের সংস্থার পরিচয় যাচাই করতে। আমরা এই শর্তাবলী লঙ্ঘন করে এমন যেকোনো পোস্টিং সরানোর অধিকার সংরক্ষণ করি।'
  },
  {
    icon: AlertTriangle,
    title_en: 'Prohibited Activities',
    title_bn: 'নিষিদ্ধ কার্যকলাপ',
    body_en: 'Users may NOT: (1) Post false, misleading, or fraudulent content; (2) Impersonate another person or entity; (3) Harvest or scrape data from the Platform; (4) Use automated bots or scripts without authorization; (5) Send spam or unsolicited communications; (6) Harass, threaten, or abuse other users; (7) Post discriminatory or illegal content; (8) Attempt to breach platform security; (9) Use the Platform for any unlawful purpose; (10) Share login credentials with others.',
    body_bn: 'ব্যবহারকারীরা করতে পারবেন না: (১) মিথ্যা, বিভ্রান্তিকর বা প্রতারণামূলক বিষয়বস্তু পোস্ট করা; (২) অন্য ব্যক্তি বা সত্তার ছদ্মবেশ ধারণ করা; (৩) প্ল্যাটফর্ম থেকে ডেটা সংগ্রহ বা স্ক্র্যাপ করা; (৪) অনুমোদন ছাড়া স্বয়ংক্রিয় বট বা স্ক্রিপ্ট ব্যবহার করা; (৫) স্প্যাম বা অনাকাঙ্ক্ষিত যোগাযোগ পাঠানো; (৬) অন্যান্য ব্যবহারকারীদের হয়রানি, হুমকি বা অপব্যবহার করা; (৭) বৈষম্যমূলক বা অবৈধ বিষয়বস্তু পোস্ট করা; (৮) প্ল্যাটফর্ম নিরাপত্তা লঙ্ঘনের চেষ্টা করা; (৯) কোনো বেআইনি উদ্দেশ্যে প্ল্যাটফর্ম ব্যবহার করা; (১০) লগইন পরিচয় অন্যদের সাথে শেয়ার করা।'
  },
  {
    icon: FileText,
    title_en: 'Intellectual Property',
    title_bn: 'মেধাস্বত্ব',
    body_en: 'All content on the Platform, including text, graphics, logos, icons, images, software, and the compilation of all content, is owned by recruitment.bd or its content suppliers and is protected by Bangladesh and international copyright, trademark, and other intellectual property laws. You may not copy, reproduce, distribute, or create derivative works based on our content without written permission. User-submitted content (CVs, profiles) remains owned by users but grants recruitment.bd a worldwide license to use, display, and process such content for platform operations.',
    body_bn: 'প্ল্যাটফর্মের সমস্ত বিষয়বস্তু, যার মধ্যে টেক্সট, গ্রাফিক্স, লোগো, আইকন, চিত্র, সফটওয়্যার এবং সমস্ত বিষয়বস্তুর সংকলন অন্তর্ভুক্ত, recruitment.bd বা এর বিষয়বস্তু সরবরাহকারীদের মালিকানাধীন এবং বাংলাদেশ ও আন্তর্জাতিক কপিরাইট, ট্রেডমার্ক এবং অন্যান্য মেধাস্বত্ব আইন দ্বারা সুরক্ষিত। লিখিত অনুমতি ছাড়া আপনি আমাদের বিষয়বস্তুর উপর ভিত্তি করে অনুলিপি, পুনরুৎপাদন, বিতরণ বা অন্যান্য কাজ তৈরি করতে পারবেন না।'
  },
  {
    icon: Shield,
    title_en: 'Disclaimer of Warranties',
    title_bn: 'ওয়ারেন্টির অস্বীকৃতি',
    body_en: 'THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT: (1) The Platform will be uninterrupted or error-free; (2) Job listings are accurate, complete, or current; (3) Employers or job seekers will act in good faith; (4) Applying for jobs will result in employment; (5) The Platform will meet your specific requirements. This Platform is in BETA version and may contain bugs or errors. We are not liable for any information posted by third parties.',
    body_bn: 'প্ল্যাটফর্মটি কোনো প্রকারের ওয়ারেন্টি ছাড়াই "যেমন আছে" এবং "যেমন পাওয়া যায়" ভিত্তিতে প্রদান করা হয়। আমরা নিশ্চিত করি না যে: (১) প্ল্যাটফর্মটি নিরবচ্ছিন্ন বা ত্রুটিমুক্ত হবে; (২) চাকরির তালিকাগুলি সঠিক, সম্পূর্ণ বা বর্তমান হবে; (৩) নিয়োগকর্তা বা চাকরিপ্রার্থীরা সুবিশ্বাসে কাজ করবেন; (৪) চাকরির জন্য আবেদন করলে কর্মসংস্থান হবে; (৫) প্ল্যাটফর্মটি আপনার নির্দিষ্ট চাহিদা পূরণ করবে। এই প্ল্যাটফর্মটি বিটা সংস্করণে রয়েছে এবং এতে বাগ বা ত্রুটি থাকতে পারে।'
  },
  {
    icon: AlertTriangle,
    title_en: 'Limitation of Liability',
    title_bn: 'দায়বদ্ধতার সীমাবদ্ধতা',
    body_en: 'TO THE MAXIMUM EXTENT PERMITTED BY LAW, RECRUITMENT.BD, ITS OWNERS, OPERATORS, AND AFFILIATES SHALL NOT BE LIABLE FOR: (1) Any direct, indirect, incidental, special, or consequential damages; (2) Loss of data, profits, or employment opportunities; (3) Actions of employers, job seekers, or other third parties; (4) Inaccurate or false information posted on the Platform; (5) Any claim arising from job applications or employment relationships. Our total liability shall not exceed the amount you paid us in the past 12 months (if any).',
    body_bn: 'আইন দ্বারা অনুমোদিত সর্বোচ্চ পরিমাণে, RECRUITMENT.BD, এর মালিক, অপারেটর এবং অ্যাফিলিয়েটরা নিম্নলিখিতের জন্য দায়বদ্ধ থাকবে না: (১) কোনো প্রত্যক্ষ, পরোক্ষ, আকস্মিক, বিশেষ বা ফলস্বরূপ ক্ষতি; (২) ডেটা, মুনাফা বা কর্মসংস্থানের সুযোগ হারানো; (৩) নিয়োগকর্তা, চাকরিপ্রার্থী বা অন্যান্য তৃতীয় পক্ষের ক্রিয়াকলাপ; (৪) প্ল্যাটফর্মে পোস্ট করা ভুল বা মিথ্যা তথ্য; (৫) চাকরির আবেদন বা কর্মসংস্থান সম্পর্ক থেকে উদ্ভূত কোনো দাবি।'
  },
  {
    icon: Lock,
    title_en: 'Indemnification',
    title_bn: 'ক্ষতিপূরণ',
    body_en: 'You agree to indemnify and hold harmless recruitment.bd, its officers, directors, employees, and agents from any claims, damages, losses, or expenses (including legal fees) arising from: (1) Your use of the Platform; (2) Your violation of these Terms; (3) Your violation of any rights of another party; (4) Content you submit to the Platform; (5) Conduct of your job applications or employer relationships.',
    body_bn: 'আপনি নিম্নলিখিত থেকে উদ্ভূত যেকোনো দাবি, ক্ষতি, ক্ষয়ক্ষতি বা ব্যয় (আইনি ফি সহ) থেকে recruitment.bd, এর কর্মকর্তা, পরিচালক, কর্মচারী এবং এজেন্টদের ক্ষতিপূরণ এবং নিরাপদ রাখতে সম্মত হন: (১) আপনার প্ল্যাটফর্ম ব্যবহার; (২) এই শর্তাবলী লঙ্ঘন; (৩) অন্য কোনো পক্ষের অধিকার লঙ্ঘন; (৪) আপনি প্ল্যাটফর্মে জমা দেওয়া বিষয়বস্তু; (৫) আপনার চাকরির আবেদন বা নিয়োগকর্তা সম্পর্কের আচরণ।'
  },
  {
    icon: Globe,
    title_en: 'Governing Law and Dispute Resolution',
    title_bn: 'প্রযোজ্য আইন এবং বিরোধ নিষ্পত্তি',
    body_en: 'These Terms are governed by the laws of Bangladesh. Any disputes arising from these Terms or your use of the Platform shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh. Before initiating legal proceedings, parties agree to attempt good-faith negotiation or mediation. If litigation is necessary, the prevailing party shall be entitled to reasonable attorney fees and costs.',
    body_bn: 'এই শর্তাবলী বাংলাদেশের আইন দ্বারা পরিচালিত। এই শর্তাবলী বা আপনার প্ল্যাটফর্ম ব্যবহার থেকে উদ্ভূত যেকোনো বিরোধ ঢাকা, বাংলাদেশের আদালতের একচেটিয়া এখতিয়ারের অধীন হবে। আইনি প্রক্রিয়া শুরু করার আগে, পক্ষগণ সুবিশ্বাসে আলোচনা বা মধ্যস্থতার চেষ্টা করতে সম্মত।'
  }
];

export default function TermsClient() {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 bg-[#006A4E]/10 text-[#006A4E] text-xs font-bold px-4 py-1.5 rounded-full mb-4">
            <Scale className="w-4 h-4" />
            {t('LEGAL AGREEMENT', 'আইনি চুক্তি')}
          </div>
          <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Terms of Service', 'সেবার শর্তাবলী')}
          </h1>
          <p className={`text-gray-500 max-w-2xl mx-auto leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Please read these terms carefully. By registering, you agree to be bound by these terms.', 'অনুগ্রহ করে এই শর্তাবলী সাবধানে পড়ুন। নিবন্ধন করে আপনি এই শর্তাবলীতে আবদ্ধ হতে সম্মত হন।')}
          </p>
          <p className={`text-sm text-gray-400 mt-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Last updated: June 2026', 'সর্�্বশেষ আপডেট: জুন ২০২৬')}
          </p>
        </div>

        {/* Agreement Notice */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-5 sm:p-6 mb-10">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className={`font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Agreement to Terms', 'শর্তাবলীতে সম্মতি')}
              </h3>
              <p className={`text-sm text-gray-600 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('By creating an account on recruitment.bd, you acknowledge that you have read, understood, and agree to these Terms of Service and our Privacy Policy. You also agree to receive job-related notifications via email and SMS.', 'recruitment.bd-তে অ্যাকাউন্ট তৈরি করে আপনি স্বীকার করেন যে আপনি এই সেবার শর্তাবলী এবং আমাদের গোপনীয়তা নীতি পড়েছেন, বুঝেছেন এবং সম্মত হয়েছেন। আপনি ইমেইল এবং এসএমএসের মাধ্যমে চাকরি-সংক্রান্ত নোটিফিকেশন পেতেও সম্মত।')}
              </p>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6 sm:space-y-8">
          {sections.map((section, index) => {
            const Icon = section.icon;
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
                <div className="p-5 sm:p-6 pt-4">
                  <p className={`text-gray-600 dark:text-gray-400 leading-relaxed text-sm sm:text-base ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {body}
                  </p>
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
              {t('Questions About Terms?', 'শর্তাবলী সম্পর্কে প্রশ্ন?')}
            </h3>
          </div>
          <p className={`text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('If you have any questions about these Terms, please contact our legal team:', 'এই শর্তাবলী সম্পর্কে আপনার কোনো প্রশ্ন থাকলে, অনুগ্রহ করে আমাদের আইনি টিমের সাথে যোগাযোগ করুন:')}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:legal@recruitment.bd" className="inline-flex items-center gap-2 text-sm text-[#006A4E] font-semibold hover:underline">
              legal@recruitment.bd
            </a>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-[#006A4E] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#005040] transition-colors">
              {t('Contact Page', 'যোগাযোগ পেজ')}
            </Link>
          </div>
        </div>

        {/* Footer Links */}
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <Link href="/privacy" className="text-[#006A4E] hover:underline font-medium">
            {t('Privacy Policy', 'গোপনীয়তা নীতি')}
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
