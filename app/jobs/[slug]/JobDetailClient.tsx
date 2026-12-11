'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JobCard from '@/components/JobCard';
import OrgLogo from '@/components/OrgLogo';
import DeadlineTimer from '@/components/DeadlineTimer';
import { useLanguage } from '@/lib/LanguageContext';
import { Job, formatTaka } from '@/lib/mockData';
import { isJobClosed } from '@/lib/jobDeadline';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { MapPin, Users, Briefcase, GraduationCap, Clock, Share2, Bookmark, BookmarkCheck, Download, ChevronRight, Facebook, MessageCircle, Link2, DollarSign, CircleCheck as CheckCircle, Loader as Loader2, LogIn, CircleAlert as AlertCircle } from 'lucide-react';

interface Props {
  job: Job;
  related: Job[];
  initiallyClosed: boolean;
}

export default function JobDetailClient({ job, related, initiallyClosed }: Props) {
  const { lang, t } = useLanguage();
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [applying, setApplying] = useState(false);
  const [closed, setClosed] = useState(initiallyClosed);
  const [applyError, setApplyError] = useState('');
  const [applyMsg, setApplyMsg] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [screeningAnswers, setScreeningAnswers] = useState<string[]>([]);

  useEffect(() => {
    const checkDeadline = () => setClosed(isJobClosed(job.deadline));
    checkDeadline();
    const timer = setInterval(checkDeadline, 1000);
    return () => clearInterval(timer);
  }, [job.deadline]);

  useEffect(() => {
    const loadState = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const [{ data: saved }, { data: applied }] = await Promise.all([
        supabase.from('saved_jobs').select('id').eq('user_id', user.id).eq('job_id', job.id).maybeSingle(),
        supabase.from('job_applications').select('id').eq('user_id', user.id).eq('job_id', job.id).maybeSingle(),
      ]);
      if (saved) { setIsSaved(true); setSavedRowId(saved.id); }
      if (applied) setHasApplied(true);

      // Track recently viewed jobs in localStorage
      try {
        const recentlyViewed = JSON.parse(localStorage.getItem('recently_viewed_jobs') || '[]');
        const filtered = recentlyViewed.filter((id: string) => id !== job.id);
        const updated = [job.id, ...filtered].slice(0, 10);
        localStorage.setItem('recently_viewed_jobs', JSON.stringify(updated));
      } catch (e) {
        // Ignore localStorage errors
      }
    };
    loadState();
  }, [job.id]);

  const handleToggleSave = async () => {
    if (!userId) { router.push('/login'); return; }
    setSavingJob(true);
    if (isSaved && savedRowId) {
      await supabase.from('saved_jobs').delete().eq('id', savedRowId);
      setIsSaved(false);
      setSavedRowId(null);
    } else {
      const { data } = await supabase.from('saved_jobs').insert({ user_id: userId, job_id: job.id }).select('id').single();
      if (data) { setIsSaved(true); setSavedRowId(data.id); }
    }
    setSavingJob(false);
  };

  const handleApply = async () => {
    if (!userId) { router.push('/login'); return; }
    if (hasApplied || applying || isJobClosed(job.deadline)) return;
    setApplyError('');
    if (job.screening_questions?.some((_, index) => !screeningAnswers[index]?.trim())) {
      setApplyError(t('Answer every screening question before submitting.', 'জমা দেওয়ার আগে সব স্ক্রীনিং প্রশ্নের উত্তর দিন।'));
      return;
    }
    setApplying(true);
    const insertData: Record<string, unknown> = {
      user_id: userId,
      job_id: job.id,
      status: 'Applied',
      cover_letter: coverLetter || null,
    };
    if (screeningAnswers.length > 0) {
      insertData.screening_answers = screeningAnswers;
    }
    const { error } = await supabase.from('job_applications').insert(insertData);
    setApplying(false);
    if (error) {
      setApplyError(t('Your application could not be submitted. Please try again.', 'আবেদন জমা দেওয়া যায়নি। আবার চেষ্টা করুন।'));
    } else {
      setHasApplied(true);
      setShowApplyForm(false);
      setApplyMsg(t('Application submitted! Check your dashboard for status updates.', 'আবেদন জমা দেওয়া হয়েছে! স্ট্যাটাস আপডেটের জন্য ড্যাশবোর্ড চেক করুন।'));
    }
  };

  const handleExternalApply = () => {
    if (!userId) { router.push('/login'); return; }
    if (!isJobClosed(job.deadline) && job.apply_url) {
      window.open(job.apply_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleEmailApply = () => {
    if (!userId) { router.push('/login'); return; }
    if (!isJobClosed(job.deadline) && job.apply_email) {
      window.location.href = `mailto:${job.apply_email}`;
    }
  };

  const getApplyMethodBadge = () => {
    if (job.apply_method === 'external' && job.apply_url) {
      return { label: t('Apply externally', 'বাহ্যিক আবেদন'), color: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' };
    }
    if (job.apply_method === 'email' && job.apply_email) {
      return { label: t('Apply via email', 'ইমেইলে আবেদন'), color: 'bg-orange-100 text-orange-700', dotColor: 'bg-orange-500' };
    }
    return { label: t('Apply on this portal', 'এই পোর্টালে আবেদন করুন'), color: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' };
  };

  const handleCopyLink = () => { navigator.clipboard.writeText(window.location.href); };

  const orgTypeLabel = {
    govt: t('Government', 'সরকারি'),
    Government: t('Government', 'সরকারি'),
    bank: t('Bank', 'ব্যাংক'),
    ngo: t('NGO', 'এনজিও'),
    NGO: t('NGO', 'এনজিও'),
    private: t('Private', 'বেসরকারি'),
    Private: t('Private', 'বেসরকারি'),
    Public: t('Public', 'পাবলিক'),
    Multinational: t('Multinational', 'বহুজাতিক'),
  }[job.org_type] || t('Organization', 'প্রতিষ্ঠান');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-[#006A4E]">{t('Home', 'হোম')}</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/jobs" className="hover:text-[#006A4E]">{t('Jobs', 'চাকরি')}</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 dark:text-gray-200 font-medium truncate max-w-xs">{job.title_en}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Job header card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex gap-4 items-start">
                <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#006A4E]/10 text-[#006A4E]">
                      {orgTypeLabel}
                    </span>
                    {job.is_featured && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700">
                        ★ {t('Featured', 'ফিচার্ড')}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
                    {lang === 'en' ? job.title_en : job.title_bn}
                  </h1>
                  {lang === 'en' && (
                    <p className="font-bengali text-gray-500 mt-1">{job.title_bn}</p>
                  )}
                  <p className="text-gray-600 dark:text-gray-400 font-semibold mt-2">
                    {lang === 'en' ? job.org_name : job.org_name_bn}
                  </p>
                </div>
              </div>

              {/* Key-info summary table — semantic HTML for crawlers */}
              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <caption className="sr-only">Job Summary: {job.title_en} at {job.org_name}</caption>
                  <tbody>
                    {[
                      { label: t('Post Name', 'পদের নাম'), value: lang === 'en' ? job.title_en : job.title_bn },
                      { label: t('Organization', 'প্রতিষ্ঠান'), value: lang === 'en' ? job.org_name : job.org_name_bn },
                      { label: t('Vacancies', 'পদ সংখ্যা'), value: String(job.vacancies) },
                      { label: t('Salary', 'বেতন'), value: job.show_salary === false ? t('Undisclosed', 'অপ্রকাশিত') : `${formatTaka(job.salary_min)} – ${formatTaka(job.salary_max)}` },
                      { label: t('Location', 'অবস্থান'), value: job.location },
                      { label: t('Employment Type', 'চাকরির ধরন'), value: t('Full-time', 'পূর্ণকালীন') },
                      { label: t('Application Deadline', 'আবেদনের শেষ তারিখ'), value: new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) },
                    ].map((row, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-gray-50 dark:bg-gray-800/50' : 'bg-white dark:bg-gray-900'}>
                        <th scope="row" className={`text-left px-4 py-2.5 font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap w-44 border-b border-gray-100 dark:border-gray-800 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {row.label}
                        </th>
                        <td className={`px-4 py-2.5 text-gray-800 dark:text-gray-200 font-medium border-b border-gray-100 dark:border-gray-800 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Countdown timer */}
              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                <p className={`text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Application Deadline Countdown', 'আবেদনের শেষ তারিখ পর্যন্ত')}
                </p>
                <DeadlineTimer deadline={job.deadline} />
                <p className="text-xs text-gray-500 mt-2">
                  {t('Deadline:', 'শেষ তারিখ:')} {new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Job Description', 'চাকরির বিবরণ')}
              </h2>
              <p className={`text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {job.description}
              </p>
            </div>

            {/* Requirements */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Requirements', 'যোগ্যতা')}
              </h2>
              <div className="space-y-4">
                {[
                  { icon: GraduationCap, label: t('Education', 'শিক্ষাগত যোগ্যতা'), value: job.requirements?.education },
                  { icon: Briefcase, label: t('Experience', 'অভিজ্ঞতা'), value: job.requirements?.experience },
                  { icon: Clock, label: t('Age Limit', 'বয়সসীমা'), value: job.requirements?.age_limit },
                  ...(job.requirements?.gender ? [{ icon: Users, label: t('Gender', 'লিঙ্গ'), value: job.requirements.gender }] : []),
                ].map((req, i) => {
                  const Icon = req.icon;
                  return (
                    <div key={i} className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#006A4E]/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#006A4E]" />
                      </div>
                      <div>
                        <p className={`text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5 ${lang === 'bn' ? 'font-bengali normal-case' : ''}`}>{req.label}</p>
                        <p className={`text-gray-800 dark:text-gray-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>{req.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Screening Questions */}
            {job.screening_questions && job.screening_questions.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Screening Questions', 'স্ক্রীনিং প্রশ্ন')}
                </h2>
                <div className="space-y-3">
                  {job.screening_questions.map((q: string, i: number) => (
                    <div key={i} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#006A4E]/10 flex items-center justify-center text-xs font-semibold text-[#006A4E]">{i + 1}</span>
                      <p className={`text-gray-700 dark:text-gray-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>{q}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* How to Apply */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('How to Apply', 'আবেদন পদ্ধতি')}
              </h2>
              <div className="bg-[#006A4E]/5 dark:bg-[#006A4E]/10 rounded-xl p-4 mb-4">
                <p className={`text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {job.how_to_apply}
                </p>
              </div>

              {/* Apply method badge */}
              {(() => {
                const badge = getApplyMethodBadge();
                return (
                  <div className={`mb-4 inline-flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm ${badge.color}`}>
                    <div className={`w-2 h-2 rounded-full ${badge.dotColor}`} />
                    {badge.label}
                  </div>
                );
              })()}

              {/* Apply success message */}
              {applyMsg && (
                <div className="mb-4 flex items-start gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                  <p className={`text-sm text-green-700 dark:text-green-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>{applyMsg}</p>
                </div>
              )}

              {/* External apply note */}
              {job.apply_method === 'external' && job.apply_url && (
                <div className="mb-4 flex items-start gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <p className={`text-sm text-blue-700 dark:text-blue-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('This job redirects you to an external application page', 'এই চাকরি আপনাকে একটি বাহ্যিক আবেদন পৃষ্ঠায় পুনর্নির্দেশ করবে')}
                  </p>
                </div>
              )}

              {/* Application Form */}
              {!closed && showApplyForm && !hasApplied && userId && job.apply_method !== 'external' && job.apply_method !== 'email' && (
                <div className="mb-4 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4">
                  <h3 className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Complete Your Application', 'আপনার আবেদন সম্পন্ন করুন')}
                  </h3>
                  {job.screening_questions && job.screening_questions.length > 0 && (
                    <div className="space-y-3">
                      <p className={`text-sm font-medium text-gray-700 dark:text-gray-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {t('Answer the screening questions:', 'স্ক্রীনিং প্রশ্নের উত্তর দিন:')}
                      </p>
                      {job.screening_questions.map((q: string, i: number) => (
                        <div key={i}>
                          <label className={`text-sm text-gray-600 dark:text-gray-400 block mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                            {i + 1}. {q}
                          </label>
                          <textarea
                            rows={2}
                            value={screeningAnswers[i] || ''}
                            onChange={(e) => {
                              const ans = [...screeningAnswers];
                              ans[i] = e.target.value;
                              setScreeningAnswers(ans);
                            }}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <label className={`text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Cover Letter (optional)', 'কভার লেটার (ঐচ্ছিক)')}
                    </label>
                    <textarea
                      rows={4}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder={t('Write a brief cover letter...', 'একটি সংক্ষিপ্ত কভার লেটার লিখুন...')}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]"
                    />
                  </div>
                  {applyError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{applyError}</p>}
                  <div className="flex gap-3">
                    <Button onClick={handleApply} disabled={applying} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                      {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      {t('Submit Application', 'আবেদন জমা দিন')}
                    </Button>
                    <Button variant="outline" onClick={() => setShowApplyForm(false)}>
                      {t('Cancel', 'বাতিল')}
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {hasApplied && job.apply_method === 'internal' ? (
                  <Button className="bg-green-600 hover:bg-green-700 text-white border-0 gap-2" disabled>
                    <CheckCircle className="w-4 h-4" />
                    {t('Applied', 'আবেদন করা হয়েছে')}
                  </Button>
                ) : closed ? (
                  <Button disabled>{t('Applications Closed', 'আবেদন বন্ধ')}</Button>
                ) : job.apply_method === 'external' && job.apply_url ? (
                  userId ? (
                    <Button onClick={handleExternalApply} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {t('Apply on External Site', 'বাহ্যিক সাইটে আবেদন করুন')}
                    </Button>
                  ) : (
                    <Link href="/login">
                      <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                        <LogIn className="w-4 h-4" />
                        {t('Login to Apply', 'আবেদন করতে লগইন করুন')}
                      </Button>
                    </Link>
                  )
                ) : job.apply_method === 'email' && job.apply_email ? (
                  userId ? (
                    <Button onClick={handleEmailApply} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {t('Apply via Email', 'ইমেইলের মাধ্যমে আবেদন করুন')}
                    </Button>
                  ) : (
                    <Link href="/login">
                      <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                        <LogIn className="w-4 h-4" />
                        {t('Login to Apply', 'আবেদন করতে লগইন করুন')}
                      </Button>
                    </Link>
                  )
                ) : userId ? (
                  <Button onClick={() => setShowApplyForm(true)} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {t('Apply Now', 'এখন আবেদন করুন')}
                  </Button>
                ) : (
                  <Link href="/login">
                    <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                      <LogIn className="w-4 h-4" />
                      {t('Login to Apply', 'আবেদন করতে লগইন করুন')}
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  onClick={handleToggleSave}
                  disabled={savingJob}
                  className={`gap-2 transition-colors ${isSaved ? 'border-[#006A4E] bg-[#006A4E]/5 text-[#006A4E]' : 'border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5'}`}
                >
                  {savingJob
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {isSaved ? t('Saved', 'সেভ হয়েছে') : t('Save Job', 'সেভ করুন')}
                </Button>
              </div>
            </div>

            {/* Similar Jobs — below main content, above sidebar on mobile */}
            {related.length > 0 && (
              <section aria-label="Similar Jobs">
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                  <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Similar Jobs You May Like', 'আপনার পছন্দের সমজাতীয় চাকরি')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {related.slice(0, 4).map((j) => (
                      <Link
                        key={j.id}
                        href={`/jobs/${j.slug}`}
                        aria-label={`View ${j.title_en} job at ${j.org_name}`}
                        className="group flex gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-[#006A4E]/30 hover:bg-[#006A4E]/3 transition-all"
                      >
                        <OrgLogo name={j.org_name} color={j.logo_color} initials={j.logo_initials} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-[#006A4E] transition-colors line-clamp-2 leading-snug">
                            {j.title_en} at {j.org_name}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {j.location} · Apply by {new Date(j.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={`/category/${job.category}`}
                    className="mt-5 flex items-center gap-1.5 text-sm text-[#006A4E] font-semibold hover:underline"
                  >
                    Browse all {job.category.replace(/-/g, ' ')} jobs <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 space-y-6">
            {/* Share buttons */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className={`font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Share This Job', 'এই চাকরি শেয়ার করুন')}
              </h3>
              <div className="flex gap-3">
                <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors">
                  <Facebook className="w-4 h-4" />
                  Facebook
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-green-500 text-white text-sm hover:bg-green-600 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </button>
                <button onClick={handleCopyLink} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-200 transition-colors">
                  <Link2 className="w-4 h-4" />
                  {t('Copy', 'কপি')}
                </button>
              </div>
            </div>

            {/* CTA for not logged in */}
            {!userId && (
              <div className="bg-[#006A4E]/5 border border-[#006A4E]/20 rounded-2xl p-5">
                <p className={`font-semibold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Want to apply?', 'আবেদন করতে চান?')}
                </p>
                <p className={`text-sm text-gray-500 mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Create a free account to apply and track your applications.', 'আবেদন করতে এবং আপনার আবেদন ট্র্যাক করতে বিনামূল্যে অ্যাকাউন্ট তৈরি করুন।')}
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/register"><Button className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0">{t('Register Free', 'বিনামূল্যে নিবন্ধন')}</Button></Link>
                  <Link href="/login"><Button variant="outline" className="w-full">{t('Login', 'লগইন')}</Button></Link>
                </div>
              </div>
            )}

            {/* Organization card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className={`font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('About the Organization', 'প্রতিষ্ঠান সম্পর্কে')}
              </h3>
              <div className="flex gap-3 items-center mb-3">
                <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="md" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{job.org_name}</p>
                  <p className="text-xs text-gray-500 font-bengali">{job.org_name_bn}</p>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1.5">
                <div className="flex justify-between">
                  <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Type', 'ধরন')}</span>
                  <span className="font-medium">{orgTypeLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Location', 'অবস্থান')}</span>
                  <span className="font-medium">{job.location}</span>
                </div>
              </div>
            </div>

            {/* Related Jobs */}
            {related.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
                <h3 className={`font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Related Jobs', 'সম্পর্কিত চাকরি')}
                </h3>
                <div className="space-y-3">
                  {related.map((j) => (
                    <Link key={j.id} href={`/jobs/${j.slug}`} className="flex gap-3 group p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <OrgLogo name={j.org_name} color={j.logo_color} initials={j.logo_initials} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-[#006A4E] truncate">
                          {lang === 'en' ? j.title_en : j.title_bn}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{j.org_name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Sticky mobile CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 z-40">
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleToggleSave}
            disabled={savingJob}
            className={`flex-1 gap-2 ${isSaved ? 'border-[#006A4E] bg-[#006A4E]/5 text-[#006A4E]' : 'border-[#006A4E] text-[#006A4E]'}`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {isSaved ? t('Saved', 'সেভ হয়েছে') : t('Save', 'সেভ করুন')}
          </Button>
          {hasApplied ? (
            <Button className="flex-1 bg-green-600 text-white border-0" disabled>
              <CheckCircle className="w-4 h-4 mr-1" /> {t('Applied', 'আবেদন করা হয়েছে')}
            </Button>
          ) : (
            <Button onClick={userId ? handleApply : () => router.push('/login')} disabled={applying} className="flex-1 bg-[#006A4E] hover:bg-[#005040] text-white border-0">
              {applying ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              {userId ? t('Apply Now', 'এখন আবেদন করুন') : t('Login to Apply', 'লগইন করুন')}
            </Button>
          )}
        </div>
      </div>

      <div className="lg:pb-0 pb-20">
        <Footer />
      </div>
    </div>
  );
}
