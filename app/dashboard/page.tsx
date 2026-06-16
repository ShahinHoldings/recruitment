'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  User, Bookmark, Briefcase, Bell, Settings, X, CheckCircle,
  Clock, XCircle, ChevronRight, Edit, ToggleLeft, ToggleRight,
  Loader2, Save, ShieldCheck, Building2, Plus, Eye, Users,
  FileText, Upload, ExternalLink,
} from 'lucide-react';
import OrgLogo from '@/components/OrgLogo';
import Link from 'next/link';
import JobSeekerDashboard from './JobSeekerDashboard';

interface Profile {
  id: string;
  full_name: string;
  phone: string;
  district: string;
  education: string;
  preferred_category: string;
  cv_url: string;
  account_type: 'jobseeker' | 'employer';
  company_name: string;
  company_type: string;
  company_website: string;
  company_description: string;
}

interface SavedJobRow {
  id: string;
  job_id: string;
  jobs: { id: string; slug: string; title_en: string; title_bn: string; org_name: string; logo_color: string; logo_initials: string } | null;
}

interface ApplicationRow {
  id: string;
  job_id: string;
  status: string;
  applied_at: string;
  jobs: { id: string; slug: string; title_en: string; title_bn: string; org_name: string; logo_color: string; logo_initials: string } | null;
}

interface PostedJob {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string;
  org_name: string;
  logo_color: string;
  logo_initials: string;
  deadline: string | null;
  vacancies: number;
  is_featured: boolean;
  posted_date: string;
  view_count: number;
  applicationCount?: number;
}

const statusConfig: Record<string, { label_en: string; label_bn: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  Applied: { label_en: 'Applied', label_bn: 'আবেদন করা', color: 'bg-blue-100 text-blue-700', icon: Clock },
  Shortlisted: { label_en: 'Shortlisted', label_bn: 'শর্টলিস্টেড', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  Rejected: { label_en: 'Rejected', label_bn: 'প্রত্যাখ্যাত', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function DashboardPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [accountType, setAccountType] = useState<'jobseeker' | 'employer' | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Employer-specific state
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [savedJobs, setSavedJobs] = useState<SavedJobRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [postedJobs, setPostedJobs] = useState<PostedJob[]>([]);
  const [smsAlert, setSmsAlert] = useState(true);
  const [emailAlert, setEmailAlert] = useState(true);
  const [alertKeywords, setAlertKeywords] = useState('');
  const [savingAlerts, setSavingAlerts] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Profile>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [cvUploading, setCvUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserId(user.id);
      setUserEmail(user.email || '');

      const [{ data: prof }, { data: saved }, { data: apps }, { data: alert }, { data: adminRow }, { data: posted }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('saved_jobs').select('id, job_id, jobs(id, slug, title_en, title_bn, org_name, logo_color, logo_initials)').eq('user_id', user.id),
        supabase.from('job_applications').select('id, job_id, status, applied_at, jobs(id, slug, title_en, title_bn, org_name, logo_color, logo_initials)').eq('user_id', user.id).order('applied_at', { ascending: false }),
        supabase.from('job_alerts').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('admin_users').select('role').eq('user_id', user.id).maybeSingle(),
        supabase.from('jobs').select('id, slug, title_en, title_bn, org_name, logo_color, logo_initials, deadline, vacancies, is_featured, posted_date, view_count').eq('posted_by', user.id).order('posted_date', { ascending: false }),
      ]);

      const type = (prof?.account_type as 'jobseeker' | 'employer') || 'jobseeker';
      setAccountType(type);
      setProfile(prof || null);
      setEditForm(prof || {});
      setSavedJobs((saved || []) as unknown as SavedJobRow[]);
      setApplications((apps || []) as unknown as ApplicationRow[]);
      setIsAdmin(!!adminRow);

      if (posted && posted.length > 0) {
        const jobIds = posted.map((j: PostedJob) => j.id);
        const { data: appCounts } = await supabase
          .from('job_applications')
          .select('job_id')
          .in('job_id', jobIds);
        const countMap: Record<string, number> = {};
        (appCounts || []).forEach((a: { job_id: string }) => {
          countMap[a.job_id] = (countMap[a.job_id] || 0) + 1;
        });
        setPostedJobs((posted || []).map((j: PostedJob) => ({ ...j, applicationCount: countMap[j.id] || 0 })));
      } else {
        setPostedJobs([]);
      }

      if (alert) {
        setSmsAlert(alert.sms_enabled ?? true);
        setEmailAlert(alert.email_enabled ?? true);
        setAlertKeywords(alert.keywords || '');
      }
      setLoading(false);
    };
    load();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#006A4E]" />
        </div>
        <Footer />
      </div>
    );
  }

  // Route job seekers to the full CV builder dashboard
  if (accountType === 'jobseeker') {
    return <JobSeekerDashboard userId={userId} userEmail={userEmail} isAdmin={isAdmin} />;
  }

  // Route employers to the dedicated employer panel
  if (accountType === 'employer') {
    router.push('/employer/dashboard');
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#F42A41]" />
        </div>
        <Footer />
      </div>
    );
  }

  // ===== EMPLOYER DASHBOARD (fallback) =====
  const saveProfile = async () => {
    setSavingProfile(true);
    await supabase.from('profiles').upsert({ ...editForm, id: userId });
    setProfile(editForm as Profile);
    setSavingProfile(false);
    setEditMode(false);
  };

  const saveAlerts = async () => {
    setSavingAlerts(true);
    await supabase.from('job_alerts').upsert({ user_id: userId, keywords: alertKeywords, sms_enabled: smsAlert, email_enabled: emailAlert }, { onConflict: 'user_id' });
    setSavingAlerts(false);
  };

  const removeSavedJob = async (savedId: string) => {
    await supabase.from('saved_jobs').delete().eq('id', savedId);
    setSavedJobs(prev => prev.filter(j => j.id !== savedId));
  };

  const handleCvUpload = async (file: File) => {
    setCvUploading(true);
    const ext = file.name.split('.').pop();
    const path = `cvs/${userId}/cv.${ext}`;
    const { error: upErr } = await supabase.storage.from('cvs').upload(path, file, { upsert: true });
    if (!upErr) {
      const { data: urlData } = supabase.storage.from('cvs').getPublicUrl(path);
      await supabase.from('profiles').update({ cv_url: urlData.publicUrl }).eq('id', userId);
      setProfile(prev => prev ? { ...prev, cv_url: urlData.publicUrl } : prev);
    }
    setCvUploading(false);
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : userEmail.slice(0, 2).toUpperCase();

  const profileCompletion = profile ? [
    profile.full_name, profile.phone,
    profile.company_name, profile.company_type, profile.company_website,
  ].filter(Boolean).length * 20 : 0;

  const employerSidebar = [
    { id: 'overview', icon: Building2, label_en: 'Company Profile', label_bn: 'কোম্পানি প্রোফাইল' },
    { id: 'posted', icon: Briefcase, label_en: 'Posted Jobs', label_bn: 'পোস্ট করা চাকরি' },
    { id: 'settings', icon: Settings, label_en: 'Settings', label_bn: 'সেটিংস' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

        {isAdmin && (
          <div className="mb-6 flex items-center justify-between bg-gradient-to-r from-[#F42A41] to-red-700 text-white rounded-2xl px-6 py-4 shadow-md">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 shrink-0" />
              <div>
                <p className="font-bold text-sm">Admin Account Detected</p>
                <p className="text-xs text-red-100">You have admin privileges. Manage jobs, users, blog, and site settings.</p>
              </div>
            </div>
            <Link href="/admin">
              <Button size="sm" className="bg-white text-[#F42A41] hover:bg-red-50 border-0 font-bold gap-1.5 shrink-0">
                <ShieldCheck className="w-4 h-4" /> Go to Admin Panel
              </Button>
            </Link>
          </div>
        )}

        <div className="mb-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-[#F42A41]">
            <Building2 className="w-3 h-3" />
            {t('Employer Account', 'নিয়োগকর্তা অ্যাকাউন্ট')}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-64 shrink-0">
            <div className="rounded-2xl border bg-white dark:bg-gray-900 border-red-100 dark:border-gray-700 p-5 mb-4 text-center">
              <div className="w-16 h-16 rounded-full text-white flex items-center justify-center text-xl font-bold mx-auto mb-3 bg-[#F42A41]">
                {initials}
              </div>
              <p className="font-bold text-gray-900 dark:text-white">{profile?.full_name || userEmail.split('@')[0]}</p>
              <p className="text-xs text-gray-500 mb-3">{userEmail}</p>
              {profile?.company_name && (
                <p className="text-xs font-semibold text-[#F42A41] mb-3">{profile.company_name}</p>
              )}
              <div className="mb-1 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>{t('Profile Complete', 'প্রোফাইল সম্পন্ন')}</span>
                <span className="font-semibold text-[#F42A41]">{profileCompletion}%</span>
              </div>
              <Progress value={profileCompletion} className="h-2" />
              <Button size="sm" variant="outline" onClick={() => { setActiveTab('overview'); setEditMode(true); }}
                className="mt-3 w-full gap-1 text-xs border-[#F42A41] text-[#F42A41] hover:bg-[#F42A41]/5">
                <Edit className="w-3 h-3" />
                {t('Edit Profile', 'প্রোফাইল সম্পাদনা')}
              </Button>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {employerSidebar.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors border-l-2 ${lang === 'bn' ? 'font-bengali' : ''}`}
                    style={activeTab === item.id
                      ? { borderLeftColor: '#F42A41', color: '#F42A41', backgroundColor: 'rgba(244,42,65,0.05)' }
                      : { borderLeftColor: 'transparent' }}>
                    <Icon className="w-4 h-4 shrink-0" />
                    {lang === 'en' ? item.label_en : item.label_bn}
                    <ChevronRight className="w-3 h-3 ml-auto" />
                  </button>
                );
              })}
            </div>

            <Link href="/post-job" className="mt-4 block">
              <Button className="w-full bg-[#F42A41] hover:bg-red-700 text-white border-0 gap-2">
                <Plus className="w-4 h-4" />
                {t('Post a New Job', 'নতুন চাকরি পোস্ট করুন')}
              </Button>
            </Link>
          </aside>

          <div className="flex-1 min-w-0">
            {activeTab === 'overview' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('Company Profile', 'কোম্পানি প্রোফাইল')}</h2>
                  {!editMode && (
                    <Button size="sm" variant="outline" onClick={() => setEditMode(true)} className="gap-1.5 text-xs">
                      <Edit className="w-3 h-3" /> {t('Edit', 'সম্পাদনা')}
                    </Button>
                  )}
                </div>
                {editMode ? (
                  <div className="space-y-4">
                    {[
                      { key: 'full_name', label: t('Contact Name', 'যোগাযোগকারীর নাম') },
                      { key: 'phone', label: t('Phone', 'ফোন') },
                      { key: 'company_name', label: t('Company Name', 'কোম্পানির নাম') },
                      { key: 'company_website', label: t('Website', 'ওয়েবসাইট') },
                      { key: 'company_description', label: t('About Company', 'কোম্পানি সম্পর্কে') },
                    ].map(({ key, label }) => (
                      <div key={key} className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
                        <Input
                          value={(editForm[key as keyof Profile] as string) || ''}
                          onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                          className="focus-visible:ring-[#F42A41]"
                        />
                      </div>
                    ))}
                    <div className="flex gap-3 pt-2">
                      <Button onClick={saveProfile} disabled={savingProfile} className="bg-[#F42A41] hover:bg-red-700 text-white border-0 gap-2">
                        {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {t('Save', 'সংরক্ষণ')}
                      </Button>
                      <Button variant="outline" onClick={() => { setEditMode(false); setEditForm(profile || {}); }}>{t('Cancel', 'বাতিল')}</Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: t('Contact Name', 'যোগাযোগকারীর নাম'), value: profile?.full_name },
                      { label: t('Email', 'ইমেইল'), value: userEmail },
                      { label: t('Phone', 'ফোন'), value: profile?.phone },
                      { label: t('Company Name', 'কোম্পানির নাম'), value: profile?.company_name },
                      { label: t('Company Type', 'কোম্পানির ধরন'), value: profile?.company_type },
                      { label: t('Website', 'ওয়েবসাইট'), value: profile?.company_website },
                    ].map((f, i) => (
                      <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                        <p className="text-xs text-gray-500 mb-1">{f.label}</p>
                        <p className="font-semibold text-gray-900 dark:text-gray-100 break-all">{f.value || '—'}</p>
                      </div>
                    ))}
                    {profile?.company_description && (
                      <div className="sm:col-span-2 bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                        <p className="text-xs text-gray-500 mb-1">{t('About', 'সম্পর্কে')}</p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm">{profile.company_description}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'posted' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {t('Posted Jobs', 'পোস্ট করা চাকরি')} ({postedJobs.length})
                  </h2>
                  <Link href="/post-job">
                    <Button size="sm" className="bg-[#F42A41] hover:bg-red-700 text-white border-0 gap-1.5">
                      <Plus className="w-3 h-3" /> {t('Post New Job', 'নতুন পোস্ট করুন')}
                    </Button>
                  </Link>
                </div>
                {postedJobs.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 mb-4">{t("You haven't posted any jobs yet.", 'এখনো কোনো চাকরি পোস্ট করেননি।')}</p>
                    <Link href="/post-job">
                      <Button className="bg-[#F42A41] hover:bg-red-700 text-white border-0">{t('Post Your First Job', 'প্রথম চাকরি পোস্ট করুন')}</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {postedJobs.map((job) => (
                      <div key={job.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                        <div className="flex gap-4 items-start">
                          <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="md" />
                          <div className="flex-1 min-w-0">
                            <Link href={`/jobs/${job.slug}`} className="font-semibold text-gray-900 dark:text-gray-100 hover:text-[#F42A41] block truncate">
                              {lang === 'en' ? job.title_en : job.title_bn}
                            </Link>
                            <p className="text-sm text-gray-500">{job.org_name}</p>
                            <div className="flex flex-wrap gap-3 mt-2">
                              <span className="flex items-center gap-1 text-xs text-gray-500">
                                <Users className="w-3 h-3" /> {job.applicationCount || 0} {t('applicants', 'আবেদনকারী')}
                              </span>
                              <span className="flex items-center gap-1 text-xs text-gray-500">
                                <Eye className="w-3 h-3" /> {job.view_count} {t('views', 'ভিউ')}
                              </span>
                              {job.deadline && (
                                <span className="text-xs text-red-500">
                                  {t('Deadline:', 'শেষ তারিখ:')} {new Date(job.deadline).toLocaleDateString('en-GB')}
                                </span>
                              )}
                              {job.is_featured && (
                                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">Featured</span>
                              )}
                            </div>
                          </div>
                          <Link href={`/jobs/${job.slug}`} target="_blank">
                            <Button size="sm" variant="ghost" className="text-gray-400 hover:text-[#006A4E] gap-1">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{t('Account Settings', 'অ্যাকাউন্ট সেটিংস')}</h2>
                <div className="space-y-4">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <User className="w-4 h-4" />
                    {t('Change Password', 'পাসওয়ার্ড পরিবর্তন করুন')}
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Bell className="w-4 h-4" />
                    {t('Notification Settings', 'নোটিফিকেশন সেটিংস')}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 text-red-600 border-red-200 hover:bg-red-50"
                    onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}
                  >
                    <XCircle className="w-4 h-4" />
                    {t('Sign Out', 'সাইন আউট')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
