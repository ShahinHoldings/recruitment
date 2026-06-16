'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Target, Users, Building2, MapPin, Mail, Phone,
  CheckCircle, Briefcase,
} from 'lucide-react';

const stats = [
  { value: '20,000+', label_en: 'Total Jobs', label_bn: 'মোট চাকরি', icon: Briefcase },
  { value: '500K+', label_en: 'Registered Users', label_bn: 'নিবন্ধিত ব্যবহারকারী', icon: Users },
  { value: '1,200+', label_en: 'Organizations', label_bn: 'প্রতিষ্ঠান', icon: Building2 },
  { value: '64', label_en: 'Districts Covered', label_bn: 'জেলা কভার', icon: MapPin },
];

const team = [
  { name: 'Ahmed Hassan', role_en: 'Founder & CEO', role_bn: 'প্রতিষ্ঠাতা ও সিইও', initials: 'AH', color: '#006A4E' },
  { name: 'Fatema Begum', role_en: 'Head of Operations', role_bn: 'অপারেশন প্রধান', initials: 'FB', color: '#1B4F72' },
  { name: 'Rafiqul Islam', role_en: 'Technology Lead', role_bn: 'প্রযুক্তি প্রধান', initials: 'RI', color: '#8E44AD' },
  { name: 'Nasrin Akter', role_en: 'Content Manager', role_bn: 'কন্টেন্ট ম্যানেজার', initials: 'NA', color: '#E67E22' },
];

export default function AboutClient() {
  const { lang, t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#006A4E] to-[#003830] text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
            <Target className="w-8 h-8 text-white" />
          </div>
          <h1 className={`text-4xl font-extrabold mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('About recruitment.bd', 'recruitment.bd সম্পর্কে')}
          </h1>
          <p className="font-bengali text-green-200 text-xl mb-6">চাকরির নিয়োগ বিজ্ঞপ্তি</p>
          <p className={`text-green-100 text-lg max-w-2xl mx-auto leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t(
              "Bangladesh's most trusted job recruitment portal, connecting job seekers with opportunities across all sectors and districts.",
              'বাংলাদেশের সবচেয়ে বিশ্বস্ত চাকরির পোর্টাল, সকল সেক্টর ও জেলায় চাকরিপ্রার্থীদের সাথে সুযোগ সংযুক্ত করছে।'
            )}
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-20">

        {/* Mission */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className={`text-3xl font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Our Mission', 'আমাদের লক্ষ্য')}
            </h2>
            <p className={`text-gray-600 dark:text-gray-400 leading-relaxed mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t(
                'recruitment.bd was founded with a singular mission: to make job hunting accessible, transparent, and efficient for every Bangladeshi citizen regardless of where they live.',
                'recruitment.bd একটি লক্ষ্য নিয়ে প্রতিষ্ঠিত হয়েছিল: বাংলাদেশের প্রতিটি নাগরিকের জন্য চাকরি খোঁজাকে সহজলভ্য, স্বচ্ছ এবং কার্যকর করা।'
              )}
            </p>
            <p className={`text-gray-600 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t(
                'We aggregate job circulars from government, banks, NGOs, and private sector organizations, presenting them in a clean bilingual interface.',
                'আমরা সরকারি, ব্যাংক, এনজিও এবং বেসরকারি প্রতিষ্ঠান থেকে নিয়োগ বিজ্ঞপ্তি সংগ্রহ করি এবং সেগুলো একটি পরিষ্কার দ্বিভাষিক ইন্টারফেসে উপস্থাপন করি।'
              )}
            </p>
            <div className="mt-6 space-y-3">
              {[
                t('Free for all job seekers', 'সকল চাকরিপ্রার্থীদের জন্য বিনামূল্যে'),
                t('Bilingual — Bengali & English', 'দ্বিভাষিক — বাংলা ও ইংরেজি'),
                t('SMS alerts for rural communities', 'গ্রামীণ সম্প্রদায়ের জন্য এসএমএস অ্যালার্ট'),
                t('Covering all 64 districts', 'সকল ৬৪টি জেলা কভার করা'),
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#006A4E] shrink-0" />
                  <span className={`text-gray-700 dark:text-gray-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#006A4E]/10 to-[#006A4E]/5 rounded-2xl p-8 text-center">
            <p className="font-bengali text-3xl font-bold text-[#006A4E] mb-2">স্বপ্নের চাকরি</p>
            <p className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-6">Your Dream Job Awaits</p>
            <div className="w-24 h-24 rounded-full bg-[#006A4E] text-white flex items-center justify-center text-2xl font-bold mx-auto">
              RBD
            </div>
          </div>
        </section>

        {/* Stats */}
        <section>
          <h2 className={`text-3xl font-bold text-gray-900 dark:text-white text-center mb-10 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Our Impact', 'আমাদের প্রভাব')}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 text-center shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-[#006A4E]" />
                  </div>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? stat.label_en : stat.label_bn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Team */}
        <section>
          <h2 className={`text-3xl font-bold text-gray-900 dark:text-white text-center mb-10 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Our Team', 'আমাদের দল')}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.name} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 text-center shadow-sm">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3"
                  style={{ backgroundColor: member.color }}
                >
                  {member.initials}
                </div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{member.name}</p>
                <p className={`text-gray-500 text-xs mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {lang === 'en' ? member.role_en : member.role_bn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className={`text-3xl font-bold text-gray-900 dark:text-white mb-6 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Contact Us', 'যোগাযোগ করুন')}
            </h2>
            <div className="space-y-4">
              {[
                { icon: MapPin, label: 'Dhaka, Bangladesh' },
                { icon: Phone, label: '+880 1400-001007' },
                { icon: Mail, label: 'care@recruitment.bd' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <div className="w-9 h-9 rounded-lg bg-[#006A4E]/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#006A4E]" />
                    </div>
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-[#006A4E] mx-auto mb-3" />
                <p className={`text-lg font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Message sent!', 'বার্তা পাঠানো হয়েছে!')}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Your Name', 'আপনার নাম')}</Label>
                  <Input value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Email', 'ইমেইল')}</Label>
                  <Input type="email" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Message', 'বার্তা')}</Label>
                  <Textarea value={contactForm.message} onChange={e => setContactForm({...contactForm, message: e.target.value})} rows={4} className="focus-visible:ring-[#006A4E] resize-none" />
                </div>
                <Button onClick={() => setSubmitted(true)} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0">
                  {t('Send Message', 'বার্তা পাঠান')}
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
