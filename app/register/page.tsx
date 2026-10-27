'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { districts } from '@/lib/mockData';
import { CircleCheck as CheckCircle, User, MapPin, FileText, ChevronRight, ChevronLeft, Upload, CircleAlert as AlertCircle, Loader as Loader2, Briefcase, Building2, ExternalLink } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

type AccountType = 'jobseeker' | 'employer';

export default function RegisterPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    district: '', education: '', category: '',
    companyName: '', companyType: 'private', companyWebsite: '', companyDescription: '',
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const handleGoogleSignUp = async (type: AccountType) => {
    setOauthLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard`, queryParams: { access_type: 'offline', prompt: 'consent' } },
    });
    if (err) { setError(t('Could not sign up with Google. Please try again.', 'গুগল দিয়ে নিবন্ধন করা যায়নি। আবার চেষ্টা করুন।')); setOauthLoading(false); }
  };

  const seekerSteps = [
    { id: 1, title_en: 'Basic Info', title_bn: 'মৌলিক তথ্য', icon: User },
    { id: 2, title_en: 'Profile', title_bn: 'প্রোফাইল', icon: MapPin },
    { id: 3, title_en: 'Upload CV', title_bn: 'সিভি আপলোড', icon: FileText },
    { id: 4, title_en: 'Finish', title_bn: 'সম্পন্ন', icon: CheckCircle },
  ];
  const employerSteps = [
    { id: 1, title_en: 'Basic Info', title_bn: 'মৌলিক তথ্য', icon: User },
    { id: 2, title_en: 'Company', title_bn: 'প্রতিষ্ঠান', icon: Building2 },
    { id: 3, title_en: 'Finish', title_bn: 'সম্পন্ন', icon: CheckCircle },
  ];
  const steps = accountType === 'employer' ? employerSteps : seekerSteps;
  const totalSteps = steps.length;
  const progress = step === 0 ? 0 : ((step - 1) / (totalSteps - 1)) * 100;

  const handleSelectType = (type: AccountType) => { setAccountType(type); setStep(1); setError(''); };

  const handleContinue = () => {
    setError('');
    if (step === 1) {
      if (!form.name || !form.email || !form.password) { setError(t('Please fill in all required fields.', 'সব তথ্য পূরণ করুন।')); return; }
      if (form.password.length < 8) { setError(t('Password must be at least 8 characters.', 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।')); return; }
      if (form.password !== form.confirmPassword) { setError(t('Passwords do not match.', 'পাসওয়ার্ড মিলছে না।')); return; }
    }
    if (accountType === 'employer' && step === 2 && !form.companyName) { setError(t('Company name is required.', 'প্রতিষ্ঠানের নাম আবশ্যক।')); return; }
    setStep(s => s + 1);
  };

  const handleCreateAccount = async () => {
    setError(''); setLoading(true);
    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
      email: form.email, password: form.password,
      options: { data: { full_name: form.name, account_type: accountType } },
    });
    if (signUpErr) { setError(t('Could not create your account. Please try again.', 'অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।')); setLoading(false); return; }
    if (signUpData.user) {
      const profileData: Record<string, unknown> = { id: signUpData.user.id, full_name: form.name, phone: form.phone, account_type: accountType };
      if (accountType === 'jobseeker') { profileData.district = form.district; profileData.education = form.education; profileData.preferred_category = form.category; }
      else { profileData.company_name = form.companyName; profileData.company_type = form.companyType; profileData.company_website = form.companyWebsite; profileData.company_description = form.companyDescription; }
      await supabase.from('profiles').upsert(profileData);
      if (photoFile && accountType === 'jobseeker') {
        const ext = photoFile.name.split('.').pop();
        const path = `${signUpData.user.id}/avatar.${ext}`;
        const { error: upErr } = await supabase.storage.from('avatars').upload(path, photoFile, { upsert: true });
        if (!upErr) { const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path); await supabase.from('profiles').update({ profile_photo_url: urlData.publicUrl }).eq('id', signUpData.user.id); }
      }
    }
    setLoading(false); setCompleted(true);
  };

  if (completed) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-[#006A4E]" />
            </div>
            <h1 className={`text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Registration Complete!', 'নিবন্ধন সম্পন্ন!')}
            </h1>
            <p className={`text-gray-500 mb-6 text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {accountType === 'employer' ? t('Your employer account is ready. Start posting jobs!', 'আপনার নিয়োগকর্তা অ্যাকাউন্ট প্রস্তুত। চাকরি পোস্ট শুরু করুন!') : t('Your account has been created. Start exploring jobs!', 'আপনার অ্যাকাউন্ট তৈরি হয়েছে। চাকরি খুঁজুন!')}
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/dashboard"><Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 rounded-xl px-6">{t('Go to Dashboard', 'ড্যাশবোর্ডে যান')}</Button></Link>
              {accountType === 'employer' ? <Link href="/post-job"><Button variant="outline" className="rounded-xl">{t('Post a Job', 'চাকরি পোস্ট করুন')}</Button></Link> : <Link href="/jobs"><Button variant="outline" className="rounded-xl">{t('Browse Jobs', 'চাকরি দেখুন')}</Button></Link>}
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
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-lg">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className={`text-xl sm:text-2xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Create Your Account', 'আপনার অ্যাকাউন্ট তৈরি করুন')}
            </h1>
            <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Free for job seekers', 'চাকরিপ্রার্থীদের জন্য বিনামূল্যে')}
            </p>
          </div>

          {/* Step 0: Account type selection */}
          {step === 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7 shadow-sm">
              <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2 text-center ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('I am a...', 'আমি একজন...')}
              </h2>
              <p className={`text-sm text-gray-500 text-center mb-5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Choose your account type to get started', 'শুরু করতে আপনার অ্যাকাউন্টের ধরন বেছে নিন')}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button onClick={() => handleSelectType('jobseeker')} className="flex flex-col items-center gap-2.5 p-5 sm:p-6 rounded-2xl border-2 border-gray-200 hover:border-[#006A4E] hover:bg-[#006A4E]/5 transition-all group">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center group-hover:bg-[#006A4E]/20 transition-colors">
                    <Briefcase className="w-6 h-6 sm:w-7 sm:h-7 text-[#006A4E]" />
                  </div>
                  <div className="text-center">
                    <p className={`font-bold text-gray-900 dark:text-white text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Job Seeker', 'চাকরিপ্রার্থী')}</p>
                    <p className={`text-[11px] text-gray-500 mt-0.5 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Find & apply for jobs', 'চাকরি খুঁজুন ও আবেদন করুন')}</p>
                  </div>
                </button>
                <button onClick={() => handleSelectType('employer')} className="flex flex-col items-center gap-2.5 p-5 sm:p-6 rounded-2xl border-2 border-gray-200 hover:border-[#F42A41] hover:bg-red-50 dark:hover:bg-red-900/10 transition-all group">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center group-hover:bg-red-100 dark:group-hover:bg-red-900/30 transition-colors">
                    <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#F42A41]" />
                  </div>
                  <div className="text-center">
                    <p className={`font-bold text-gray-900 dark:text-white text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Employer', 'নিয়োগকর্তা')}</p>
                    <p className={`text-[11px] text-gray-500 mt-0.5 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Post jobs & hire talent', 'চাকরি পোস্ট করুন')}</p>
                  </div>
                </button>
              </div>

              {/* Google OAuth */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
                <div className="relative flex justify-center text-xs"><span className="bg-white dark:bg-gray-900 px-3 text-gray-400">{t('or sign up with', 'বা সাইন আপ করুন')}</span></div>
              </div>
              <Button type="button" variant="outline" disabled={oauthLoading} onClick={() => handleGoogleSignUp(accountType!)}
                className="w-full gap-3 h-11 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium rounded-xl">
                {oauthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                )}
                <span>{t('Sign up with Google', 'Google দিয়ে সাইন আপ')}</span>
              </Button>
              <p className={`text-center text-sm text-gray-500 mt-5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Already have an account?', 'ইতিমধ্যে অ্যাকাউন্ট আছে?')}{' '}
                <Link href="/login" className="text-[#006A4E] font-semibold hover:underline">{t('Login', 'লগইন')}</Link>
              </p>
            </div>
          )}

          {/* Steps 1+ */}
          {step > 0 && accountType && (
            <>
              {/* Step indicator */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {accountType === 'employer' ? t('Employer Account', 'নিয়োগকর্তা অ্যাকাউন্ট') : t('Job Seeker Account', 'চাকরিপ্রার্থী অ্যাকাউন্ট')}
                  </span>
                  <span className="text-xs text-gray-500">{t('Step', 'ধাপ')} {step}/{totalSteps}</span>
                </div>
                <div className="flex justify-between mb-2.5">
                  {steps.map((s) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.id} className="flex flex-col items-center gap-1">
                        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all text-xs ${
                          step > s.id ? 'bg-[#006A4E] text-white' :
                          step === s.id ? (accountType === 'employer' ? 'bg-[#F42A41] text-white ring-3 ring-[#F42A41]/20' : 'bg-[#006A4E] text-white ring-3 ring-[#006A4E]/20') :
                          'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}>
                          {step > s.id ? <CheckCircle className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                        </div>
                        <span className={`text-[10px] hidden sm:block ${step === s.id ? (accountType === 'employer' ? 'text-[#F42A41] font-semibold' : 'text-[#006A4E] font-semibold') : 'text-gray-400'} ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {lang === 'en' ? s.title_en : s.title_bn}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <Progress value={progress} className="h-1.5" />
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7 shadow-sm">
                {error && (
                  <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
                    <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                  </div>
                )}

                {/* Step 1: Basic info */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Basic Information', 'মৌলিক তথ্য')}
                    </h2>
                    {accountType === 'jobseeker' && (
                      <div className="flex flex-col items-center gap-2 mb-2">
                        <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 hover:border-[#006A4E] transition-colors cursor-pointer flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-800"
                          onClick={() => document.getElementById('photo-upload')?.click()}>
                          {photoPreview ? <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" /> : <div className="text-center"><Upload className="w-4 h-4 text-gray-400 mx-auto" /><span className="text-[10px] text-gray-400 mt-0.5 block">Photo</span></div>}
                        </div>
                        <input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); } }} />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Full Name', 'পূর্ণ নাম')} *</Label>
                      <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder={t('Your full name', 'আপনার পূর্ণ নাম')} className="rounded-xl focus-visible:ring-[#006A4E] h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Email Address', 'ইমেইল ঠিকানা')} *</Label>
                      <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" className="rounded-xl focus-visible:ring-[#006A4E] h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Mobile Number', 'মোবাইল নম্বর')}</Label>
                      <div className="flex gap-2">
                        <span className="flex items-center px-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 h-11">+880</span>
                        <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="01XXXXXXXXX" className="flex-1 rounded-xl focus-visible:ring-[#006A4E] h-11" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Password', 'পাসওয়ার্ড')} *</Label>
                      <Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder={t('Min 8 characters', 'কমপক্ষে ৮ অক্ষর')} className="rounded-xl focus-visible:ring-[#006A4E] h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Confirm Password', 'পাসওয়ার্ড নিশ্চিত করুন')} *</Label>
                      <Input type="password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} placeholder={t('Re-enter password', 'পাসওয়ার্ড আবার দিন')} className={`rounded-xl focus-visible:ring-[#006A4E] h-11 ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-400' : ''}`} />
                      {form.confirmPassword && form.password !== form.confirmPassword && <p className="text-xs text-red-500">{t('Passwords do not match', 'পাসওয়ার্ড মিলছে না')}</p>}
                    </div>
                  </div>
                )}

                {/* Step 2: Job Seeker Profile */}
                {step === 2 && accountType === 'jobseeker' && (
                  <div className="space-y-4">
                    <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Your Profile', 'আপনার প্রোফাইল')}</h2>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('District', 'জেলা')}</Label>
                      <select value={form.district} onChange={e => setForm({...form, district: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                        <option value="">{t('Select your district', 'আপনার জেলা নির্বাচন করুন')}</option>
                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Education Level', 'শিক্ষাগত যোগ্যতা')}</Label>
                      <select value={form.education} onChange={e => setForm({...form, education: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                        <option value="">{t('Select education level', 'শিক্ষার স্তর নির্বাচন করুন')}</option>
                        {['SSC', 'HSC', 'Diploma', "Bachelor's", "Master's", 'PhD'].map(e => <option key={e} value={e}>{e}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Preferred Job Category', 'পছন্দের চাকরির ক্যাটাগরি')}</Label>
                      <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                        <option value="">{t('Select category', 'ক্যাটাগরি নির্বাচন করুন')}</option>
                        {[['govt-jobs','Govt Jobs'],['bank-jobs','Bank Jobs'],['ngo-jobs','NGO Jobs'],['private-jobs','Private Jobs'],['it-jobs','IT Jobs']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                  </div>
                )}

                {/* Step 3: CV Upload */}
                {step === 3 && accountType === 'jobseeker' && (
                  <div className="space-y-4">
                    <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Upload Your CV', 'আপনার সিভি আপলোড করুন')}</h2>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 sm:p-8 text-center cursor-pointer hover:border-[#006A4E] transition-colors" onClick={() => document.getElementById('cv-upload')?.click()}>
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      {cvFile ? <div><p className="font-semibold text-[#006A4E] text-sm">{cvFile.name}</p><p className="text-xs text-gray-500 mt-1">{(cvFile.size / 1024 / 1024).toFixed(2)} MB</p></div>
                        : <><p className={`font-semibold text-gray-700 dark:text-gray-300 text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Click to upload or drag & drop', 'ক্লিক করুন বা ড্র্যাগ করুন')}</p><p className="text-xs text-gray-500 mt-1">PDF, DOC up to 2MB</p></>}
                      <input id="cv-upload" type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={e => setCvFile(e.target.files?.[0] || null)} />
                    </div>
                    <p className={`text-xs text-gray-500 text-center ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Optional — you can upload later from your dashboard', 'ঐচ্ছিক — পরেও ড্যাশবোর্ড থেকে আপলোড করতে পারবেন')}</p>
                  </div>
                )}

                {/* Step 2: Employer Company */}
                {step === 2 && accountType === 'employer' && (
                  <div className="space-y-4">
                    <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Company Information', 'প্রতিষ্ঠানের তথ্য')}</h2>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Company / Organization Name', 'প্রতিষ্ঠানের নাম')} *</Label>
                      <Input value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} placeholder={t('e.g., ABC Company Ltd.', 'যেমন: এবিসি কোম্পানি লিমিটেড')} className="rounded-xl focus-visible:ring-[#F42A41] h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Organization Type', 'প্রতিষ্ঠানের ধরন')}</Label>
                      <select value={form.companyType} onChange={e => setForm({...form, companyType: e.target.value})} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                        <option value="govt">{t('Government', 'সরকারি')}</option><option value="bank">{t('Bank', 'ব্যাংক')}</option><option value="ngo">NGO</option><option value="private">{t('Private', 'বেসরকারি')}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Official Website', 'অফিসিয়াল ওয়েবসাইট')} ({t('optional', 'ঐচ্ছিক')})</Label>
                      <Input value={form.companyWebsite} onChange={e => setForm({...form, companyWebsite: e.target.value})} placeholder="https://example.com" className="rounded-xl focus-visible:ring-[#F42A41] h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('About the Company', 'প্রতিষ্ঠান সম্পর্কে')} ({t('optional', 'ঐচ্ছিক')})</Label>
                      <textarea value={form.companyDescription} onChange={e => setForm({...form, companyDescription: e.target.value})} rows={3} placeholder={t('Brief description...', 'সংক্ষিপ্ত বিবরণ...')} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41] resize-none" />
                    </div>
                  </div>
                )}

                {/* Final step */}
                {((accountType === 'jobseeker' && step === 4) || (accountType === 'employer' && step === 3)) && (
                  <div className="space-y-4">
                    <h2 className={`text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Confirm & Create Account', 'নিশ্চিত করুন ও অ্যাকাউন্ট তৈরি করুন')}</h2>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2 text-sm">
                      {[
                        [t('Name', 'নাম'), form.name], [t('Email', 'ইমেইল'), form.email],
                        [t('Account Type', 'অ্যাকাউন্টের ধরন'), accountType === 'employer' ? t('Employer', 'নিয়োগকর্তা') : t('Job Seeker', 'চাকরিপ্রার্থী')],
                        ...(accountType === 'employer' ? [[t('Company', 'প্রতিষ্ঠান'), form.companyName]] : []),
                        ...(accountType === 'jobseeker' && form.district ? [[t('District', 'জেলা'), form.district]] : []),
                      ].map(([k, v]) => (
                        <div key={k as string} className="flex justify-between"><span className="text-gray-500">{k}</span><span className="font-medium text-gray-800 dark:text-gray-200">{v}</span></div>
                      ))}
                    </div>

                    {/* Agreement Checkboxes */}
                    <div className="space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id="privacy-agree"
                          checked={agreedPrivacy}
                          onCheckedChange={(checked) => setAgreedPrivacy(checked === true)}
                          className="data-[state=checked]:bg-[#006A4E] data-[state=checked]:border-[#006A4E]"
                        />
                        <label htmlFor="privacy-agree" className={`text-sm text-gray-700 dark:text-gray-300 leading-relaxed cursor-pointer ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {t('I have read and agree to the', 'আমি পড়েছি এবং সম্মত আছি')}{' '}
                          <Link href="/privacy" target="_blank" className="text-[#006A4E] font-semibold hover:underline inline-flex items-center gap-0.5">
                            {t('Privacy Policy', 'গোপনীয়তা নীতিতে')} <ExternalLink className="w-3 h-3" />
                          </Link>
                          {t('. I understand my profile information will be shared with employers when I apply for jobs.', '। আমি বুঝতে পারছি যে চাকরির জন্য আবেদন করলে আমার প্রোফাইল তথ্য নিয়োগকর্তাদের সাথে শেয়ার করা হবে।')}
                        </label>
                      </div>
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id="terms-agree"
                          checked={agreedTerms}
                          onCheckedChange={(checked) => setAgreedTerms(checked === true)}
                          className="data-[state=checked]:bg-[#006A4E] data-[state=checked]:border-[#006A4E]"
                        />
                        <label htmlFor="terms-agree" className={`text-sm text-gray-700 dark:text-gray-300 leading-relaxed cursor-pointer ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {t('I have read and agree to the', 'আমি পড়েছি এবং সম্মত আছি')}{' '}
                          <Link href="/terms" target="_blank" className="text-[#006A4E] font-semibold hover:underline inline-flex items-center gap-0.5">
                            {t('Terms of Service', 'সেবার শর্তাবলীতে')} <ExternalLink className="w-3 h-3" />
                          </Link>
                          {t('. I agree to receive job notifications via email and SMS.', '। আমি ইমেইল এবং এসএমএসের মাধ্যমে চাকরির নোটিফিকেশন পেতে সম্মত।')}
                        </label>
                      </div>
                    </div>

                    <Button
                      onClick={handleCreateAccount}
                      disabled={loading || !agreedPrivacy || !agreedTerms}
                      className={`w-full text-white border-0 gap-2 h-11 rounded-xl font-semibold shadow-lg ${accountType === 'employer' ? 'bg-[#F42A41] hover:bg-[#D42A39] shadow-[#F42A41]/20' : 'bg-[#006A4E] hover:bg-[#005040] shadow-[#006A4E]/20'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      {t('Create My Account', 'অ্যাকাউন্ট তৈরি করুন')}
                    </Button>
                    {(!agreedPrivacy || !agreedTerms) && (
                      <p className={`text-xs text-amber-600 dark:text-amber-400 text-center ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {t('Please agree to the Privacy Policy and Terms of Service to continue.', 'চালিয়ে যেতে গোপনীয়তা নীতি এবং সেবার শর্তাবলীতে সম্মত হন।')}
                      </p>
                    )}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex gap-3 mt-5">
                  <Button variant="outline" onClick={() => { setStep(s => s - 1); setError(''); if (step === 1) setAccountType(null); }} className="flex-1 gap-2 rounded-xl h-11">
                    <ChevronLeft className="w-4 h-4" />{t('Back', 'পেছনে')}
                  </Button>
                  {!((accountType === 'jobseeker' && step === 4) || (accountType === 'employer' && step === 3)) && (
                    <Button onClick={handleContinue}
                      className={`flex-1 text-white border-0 gap-2 h-11 rounded-xl font-semibold ${accountType === 'employer' ? 'bg-[#F42A41] hover:bg-[#D42A39]' : 'bg-[#006A4E] hover:bg-[#005040]'}`}>
                      {t('Continue', 'পরবর্তী')}<ChevronRight className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <p className={`text-center text-sm text-gray-500 mt-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Already have an account?', 'ইতিমধ্যে অ্যাকাউন্ট আছে?')}{' '}
                  <Link href="/login" className="text-[#006A4E] font-semibold hover:underline">{t('Login', 'লগইন')}</Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
