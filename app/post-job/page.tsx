'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { districts } from '@/lib/mockData';
import {
  Building2, Briefcase, FileText, GraduationCap,
  ClipboardList, Eye, ChevronRight, ChevronLeft,
  CheckCircle, Upload, Star, AlertCircle, Loader2,
} from 'lucide-react';

const steps = [
  { id: 1, title_en: 'Organization', title_bn: 'প্রতিষ্ঠান', icon: Building2 },
  { id: 2, title_en: 'Job Details', title_bn: 'চাকরির তথ্য', icon: Briefcase },
  { id: 3, title_en: 'Description', title_bn: 'বিবরণ', icon: FileText },
  { id: 4, title_en: 'Requirements', title_bn: 'যোগ্যতা', icon: GraduationCap },
  { id: 5, title_en: 'How to Apply', title_bn: 'আবেদন পদ্ধতি', icon: ClipboardList },
  { id: 6, title_en: 'Review', title_bn: 'পর্যালোচনা', icon: Eye },
];

const plans = [
  { id: 'free', label_en: 'Free', label_bn: 'বিনামূল্যে', price: 0, features_en: ['30 days listing', 'Basic visibility', 'Email support'], features_bn: ['৩০ দিনের লিস্টিং', 'সাধারণ দৃশ্যমানতা', 'ইমেইল সাপোর্ট'] },
  { id: 'standard', label_en: 'Standard', label_bn: 'স্ট্যান্ডার্ড', price: 500, features_en: ['60 days listing', 'Higher visibility', 'SMS alerts to seekers'], features_bn: ['৬০ দিনের লিস্টিং', 'উচ্চ দৃশ্যমানতা', 'চাকরিপ্রার্থীদের এসএমএস অ্যালার্ট'] },
  { id: 'featured', label_en: 'Featured', label_bn: 'ফিচার্ড', price: 1500, features_en: ['90 days + Featured badge', 'Homepage placement', 'Priority support'], features_bn: ['৯০ দিন + ফিচার্ড ব্যাজ', 'হোমপেজে প্রদর্শন', 'অগ্রাধিকার সাপোর্ট'] },
];

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 80) + '-' + Date.now();
}

export default function PostJobPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState('free');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState<string | null>(null);

  const [form, setForm] = useState({
    orgName: '', orgType: 'govt', website: '',
    titleEn: '', titleBn: '', category: '', vacancies: '', salaryMin: '', salaryMax: '', location: 'Nationwide', jobType: 'Full-time',
    description: '',
    education: '', experience: '', ageLimit: '', gender: 'Both',
    howToApply: '', deadline: '', smsInfo: '', officialLink: '',
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, []);

  const progress = ((step - 1) / (steps.length - 1)) * 100;

  const handlePublish = async () => {
    if (!userId) {
      setError(t('Please login to post a job.', 'চাকরি পোস্ট করতে লগইন করুন।'));
      router.push('/login');
      return;
    }
    if (!form.titleEn || !form.orgName) {
      setError(t('Organization name and job title are required.', 'প্রতিষ্ঠানের নাম ও পদের নাম আবশ্যক।'));
      return;
    }

    setSubmitting(true);
    setError('');

    const slug = generateSlug(form.titleEn);
    const isFeatured = selectedPlan === 'featured';
    const initials = form.orgName
      .split(' ')
      .slice(0, 2)
      .map((w: string) => w[0]?.toUpperCase() || '')
      .join('');

    const { error: insertErr } = await supabase.from('jobs').insert({
      slug,
      title_en: form.titleEn,
      title_bn: form.titleBn || form.titleEn,
      org_name: form.orgName,
      org_name_bn: form.orgName,
      org_type: form.orgType || 'private',
      category: form.category || 'private-jobs',
      location: form.location || 'Nationwide',
      vacancies: parseInt(form.vacancies) || 1,
      salary_min: parseInt(form.salaryMin) || 0,
      salary_max: parseInt(form.salaryMax) || 0,
      deadline: form.deadline || null,
      description: form.description,
      education_req: form.education,
      experience_req: form.experience,
      age_limit: form.ageLimit,
      gender: form.gender,
      how_to_apply: [form.howToApply, form.smsInfo, form.officialLink].filter(Boolean).join('\n\n'),
      is_featured: isFeatured,
      logo_initials: initials || 'ORG',
      logo_color: '#006A4E',
      posted_by: userId,
    });

    setSubmitting(false);

    if (insertErr) {
      setError(insertErr.message);
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 rounded-full bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-[#006A4E]" />
            </div>
            <h1 className={`text-2xl font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Job Published!', 'চাকরি প্রকাশিত হয়েছে!')}
            </h1>
            <p className={`text-gray-500 mb-6 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Your job circular has been submitted and is now live.', 'আপনার নিয়োগ বিজ্ঞপ্তি সফলভাবে প্রকাশিত হয়েছে।')}
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => router.push('/jobs')} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">
                {t('Browse Jobs', 'চাকরি দেখুন')}
              </Button>
              <Button variant="outline" onClick={() => { setSubmitted(false); setStep(1); setForm({ orgName: '', orgType: 'govt', website: '', titleEn: '', titleBn: '', category: '', vacancies: '', salaryMin: '', salaryMax: '', location: 'Nationwide', jobType: 'Full-time', description: '', education: '', experience: '', ageLimit: '', gender: 'Both', howToApply: '', deadline: '', smsInfo: '', officialLink: '' }); }}>
                {t('Post Another', 'আরও পোস্ট করুন')}
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-8">
          <h1 className={`text-2xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Post a Job Circular', 'নিয়োগ বিজ্ঞপ্তি পোস্ট করুন')}
          </h1>
          <p className={`text-gray-500 mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Reach thousands of qualified candidates', 'হাজার হাজার যোগ্য প্রার্থীর কাছে পৌঁছান')}
          </p>
        </div>

        {/* Step indicators */}
        <div className="mb-8">
          <div className="flex justify-between mb-3 overflow-x-auto gap-1">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.id} className="flex flex-col items-center gap-1 min-w-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shrink-0 ${
                    step > s.id ? 'bg-[#006A4E] text-white' : step === s.id ? 'bg-[#006A4E] text-white ring-4 ring-[#006A4E]/20' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                  }`}>
                    {step > s.id ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-xs hidden sm:block text-center ${step === s.id ? 'text-[#006A4E] font-semibold' : 'text-gray-400'} ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {lang === 'en' ? s.title_en : s.title_bn}
                  </span>
                </div>
              );
            })}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">

          {error && (
            <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Step 1: Organization */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Organization Details', 'প্রতিষ্ঠানের তথ্য')}</h2>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Organization Name', 'প্রতিষ্ঠানের নাম')} <span className="text-red-500">*</span></Label>
                <Input value={form.orgName} onChange={e => setForm({...form, orgName: e.target.value})} placeholder={t('e.g., Bangladesh Public Service Commission', 'যেমন: সরকারি কর্ম কমিশন')} className="focus-visible:ring-[#006A4E]" />
              </div>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Organization Type', 'প্রতিষ্ঠানের ধরন')}</Label>
                <select value={form.orgType} onChange={e => setForm({...form, orgType: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                  <option value="govt">{t('Government', 'সরকারি')}</option>
                  <option value="bank">{t('Bank', 'ব্যাংক')}</option>
                  <option value="ngo">NGO</option>
                  <option value="private">{t('Private', 'বেসরকারি')}</option>
                  <option value="Public">{t('Public', 'পাবলিক')}</option>
                  <option value="Multinational">{t('Multinational', 'বহুজাতিক')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Official Website', 'অফিসিয়াল ওয়েবসাইট')} ({t('optional', 'ঐচ্ছিক')})</Label>
                <Input value={form.website} onChange={e => setForm({...form, website: e.target.value})} placeholder="https://example.gov.bd" className="focus-visible:ring-[#006A4E]" />
              </div>
              <div>
                <Label className={`mb-2 block ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Organization Logo', 'প্রতিষ্ঠানের লোগো')} ({t('optional', 'ঐচ্ছিক')})</Label>
                <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-[#006A4E] transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">{t('Upload logo (PNG/JPG, max 1MB)', 'লোগো আপলোড করুন')}</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Job Details */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Job Details', 'চাকরির তথ্য')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Job Title (English)', 'পদের নাম (ইংরেজি)')} <span className="text-red-500">*</span></Label>
                  <Input value={form.titleEn} onChange={e => setForm({...form, titleEn: e.target.value})} placeholder="e.g., Assistant Director" className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className="font-bengali">{t('Job Title (Bengali)', 'পদের নাম (বাংলা)')}</Label>
                  <Input value={form.titleBn} onChange={e => setForm({...form, titleBn: e.target.value})} placeholder="যেমন: সহকারী পরিচালক" className="font-bengali focus-visible:ring-[#006A4E]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Category', 'ক্যাটাগরি')}</Label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                    <option value="">{t('Select', 'নির্বাচন করুন')}</option>
                    {[['govt-jobs','Govt Jobs'],['bank-jobs','Bank Jobs'],['ngo-jobs','NGO Jobs'],['private-jobs','Private Jobs'],['defence-jobs','Defence Jobs'],['teaching-jobs','Teaching Jobs'],['it-jobs','IT Jobs'],['health-jobs','Health Jobs']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Number of Vacancies', 'পদ সংখ্যা')}</Label>
                  <Input type="number" min="1" value={form.vacancies} onChange={e => setForm({...form, vacancies: e.target.value})} placeholder="e.g., 50" className="focus-visible:ring-[#006A4E]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Salary Min (৳)', 'ন্যূনতম বেতন (৳)')}</Label>
                  <Input type="number" min="0" value={form.salaryMin} onChange={e => setForm({...form, salaryMin: e.target.value})} placeholder="e.g., 22000" className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Salary Max (৳)', 'সর্বোচ্চ বেতন (৳)')}</Label>
                  <Input type="number" min="0" value={form.salaryMax} onChange={e => setForm({...form, salaryMax: e.target.value})} placeholder="e.g., 53000" className="focus-visible:ring-[#006A4E]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Location', 'অবস্থান')}</Label>
                  <select value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                    <option value="Nationwide">{t('Nationwide', 'সারাদেশ')}</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Job Type', 'চাকরির ধরন')}</Label>
                  <select value={form.jobType} onChange={e => setForm({...form, jobType: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Description */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Job Description', 'চাকরির বিবরণ')}</h2>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Description', 'বিবরণ')}</Label>
                <Textarea
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  rows={10}
                  placeholder={t('Enter detailed job description...', 'বিস্তারিত চাকরির বিবরণ লিখুন...')}
                  className="focus-visible:ring-[#006A4E] resize-none"
                />
                <p className="text-xs text-gray-500 text-right">{form.description.length} {t('characters', 'অক্ষর')}</p>
              </div>
            </div>
          )}

          {/* Step 4: Requirements */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Requirements', 'যোগ্যতা')}</h2>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Education Requirement', 'শিক্ষাগত যোগ্যতা')}</Label>
                <Input value={form.education} onChange={e => setForm({...form, education: e.target.value})} placeholder="e.g., Bachelor's degree in any discipline" className="focus-visible:ring-[#006A4E]" />
              </div>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Experience', 'অভিজ্ঞতা')}</Label>
                <Input value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} placeholder="e.g., 2+ years in relevant field" className="focus-visible:ring-[#006A4E]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Age Limit', 'বয়সসীমা')}</Label>
                  <Input value={form.ageLimit} onChange={e => setForm({...form, ageLimit: e.target.value})} placeholder="e.g., 18-30 years" className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Gender', 'লিঙ্গ')}</Label>
                  <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                    <option value="Both">{t('Both', 'উভয়')}</option>
                    <option value="Male only">{t('Male only', 'শুধু পুরুষ')}</option>
                    <option value="Female only">{t('Female only', 'শুধু মহিলা')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: How to Apply */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Application Instructions', 'আবেদন নির্দেশাবলী')}</h2>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('How to Apply', 'আবেদন পদ্ধতি')}</Label>
                <Textarea value={form.howToApply} onChange={e => setForm({...form, howToApply: e.target.value})} rows={5} placeholder={t('Step-by-step application instructions...', 'ধাপে ধাপে আবেদন নির্দেশাবলী...')} className="focus-visible:ring-[#006A4E] resize-none" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Application Deadline', 'আবেদনের শেষ তারিখ')}</Label>
                  <Input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} className="focus-visible:ring-[#006A4E]" />
                </div>
                <div className="space-y-2">
                  <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Official Link', 'অফিসিয়াল লিঙ্ক')}</Label>
                  <Input value={form.officialLink} onChange={e => setForm({...form, officialLink: e.target.value})} placeholder="https://..." className="focus-visible:ring-[#006A4E]" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('SMS/Teletalk Payment Info', 'এসএমএস/টেলিটক পেমেন্ট তথ্য')}</Label>
                <Input value={form.smsInfo} onChange={e => setForm({...form, smsInfo: e.target.value})} placeholder="e.g., SMS to 16222, fee ৳200" className="focus-visible:ring-[#006A4E]" />
              </div>
            </div>
          )}

          {/* Step 6: Review & Pricing */}
          {step === 6 && (
            <div className="space-y-6">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Review & Publish', 'পর্যালোচনা ও প্রকাশ')}</h2>

              {/* Preview */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <p className={`text-xs text-gray-500 mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Preview', 'পূর্বরূপ')}</p>
                <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <p className="font-bold text-gray-900 dark:text-white">{form.titleEn || t('Job Title', 'পদের নাম')}</p>
                  {form.titleBn && <p className="font-bengali text-gray-500 text-sm">{form.titleBn}</p>}
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 font-semibold">{form.orgName || t('Organization Name', 'প্রতিষ্ঠান')}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {form.location && <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{form.location}</span>}
                    {form.deadline && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">{t('Deadline:', 'শেষ তারিখ:')} {form.deadline}</span>}
                    {form.vacancies && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">{form.vacancies} {t('posts', 'পদ')}</span>}
                  </div>
                </div>
              </div>

              {/* Pricing plans */}
              <div>
                <h3 className={`font-semibold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Select a Plan', 'প্ল্যান নির্বাচন করুন')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {plans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        selectedPlan === plan.id
                          ? 'border-[#006A4E] bg-[#006A4E]/5'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {plan.id === 'featured' && <Star className="w-4 h-4 text-yellow-500 mb-2" />}
                      <p className={`font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {lang === 'en' ? plan.label_en : plan.label_bn}
                      </p>
                      <p className="text-xl font-extrabold text-[#006A4E] my-1">
                        {plan.price === 0 ? t('Free', 'বিনামূল্যে') : `৳${plan.price}`}
                      </p>
                      <ul className="space-y-1 mt-2">
                        {(lang === 'en' ? plan.features_en : plan.features_bn).map((f, i) => (
                          <li key={i} className={`text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                            <CheckCircle className="w-3 h-3 text-[#006A4E] shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>
              </div>

              {!userId && (
                <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className={`text-sm text-amber-700 dark:text-amber-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('You must be logged in to publish a job circular.', 'নিয়োগ বিজ্ঞপ্তি প্রকাশ করতে আপনাকে লগইন করতে হবে।')}{' '}
                    <a href="/login" className="font-semibold underline">{t('Login', 'লগইন')}</a>
                  </p>
                </div>
              )}

              <Button
                type="button"
                onClick={handlePublish}
                disabled={submitting}
                className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 py-6 text-base font-bold gap-2"
              >
                {submitting ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> {t('Publishing...', 'প্রকাশ করা হচ্ছে...')}</>
                ) : (
                  <><CheckCircle className="w-5 h-5" /> {t('Publish Job Circular', 'নিয়োগ বিজ্ঞপ্তি প্রকাশ করুন')}</>
                )}
              </Button>
            </div>
          )}

          {/* Navigation */}
          {step < 6 && (
            <div className="flex gap-3 mt-6">
              {step > 1 && (
                <Button variant="outline" onClick={() => setStep(s => s - 1)} className="flex-1 gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  {t('Back', 'পেছনে')}
                </Button>
              )}
              <Button onClick={() => setStep(s => s + 1)} className="flex-1 bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                {t('Continue', 'পরবর্তী')}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
          {step === 6 && (
            <Button variant="outline" onClick={() => setStep(s => s - 1)} className="mt-3 w-full gap-2">
              <ChevronLeft className="w-4 h-4" />
              {t('Back', 'পেছনে')}
            </Button>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
