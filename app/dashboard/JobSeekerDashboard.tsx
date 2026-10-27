'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import OrgLogo from '@/components/OrgLogo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import PersonalInfoSection from '@/components/cv/PersonalInfoSection';
import EducationSection from '@/components/cv/EducationSection';
import ExperienceSection from '@/components/cv/ExperienceSection';
import SkillsSection from '@/components/cv/SkillsSection';
import CertRefSection from '@/components/cv/CertRefSection';
import ObjectiveSocialSection from '@/components/cv/ObjectiveSocialSection';
import { calcCVCompleteness } from '@/components/cv/types';
import type { CVData, Education, WorkExperience, Skill, Language, Certification, Reference, ProfileData } from '@/components/cv/types';
import {
  User, Bookmark, Briefcase, Bell, Settings, FileText, Eye,
  ChevronRight, X, CheckCircle, Clock, XCircle, ToggleLeft,
  ToggleRight, Loader2, Save, ShieldCheck, Edit, Download,
  GraduationCap, Target, Link2, Zap, Award, Users, LogOut, Lock,
  LayoutDashboard, MapPin, Phone, Mail, Calendar, ChevronDown,
  Briefcase as JobIcon, Heart, Star, AlertCircle, Search, Plus,
} from 'lucide-react';

interface Props {
  userId: string;
  userEmail: string;
  isAdmin: boolean;
}

type MainTab = 'overview' | 'cv' | 'saved' | 'applied' | 'alerts' | 'settings' | 'recommended' | 'saved_searches';
type CVTab = 'personal' | 'objective' | 'education' | 'experience' | 'skills' | 'certs' | 'preview';

const cvTabs: { id: CVTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'objective', label: 'Objective & Links', icon: Target },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'skills', label: 'Skills & Languages', icon: Zap },
  { id: 'certs', label: 'Certifications & Refs', icon: Award },
  { id: 'preview', label: 'Preview & Download', icon: Eye },
];

const statusConfig: Record<string, { color: string; bg: string; icon: React.ComponentType<{ className?: string }> }> = {
  Applied: { color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', icon: Clock },
  Reviewed: { color: 'text-gray-700', bg: 'bg-gray-50 border-gray-200', icon: Eye },
  Shortlisted: { color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: CheckCircle },
  Interview: { color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', icon: Calendar },
  Hired: { color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', icon: Star },
  Rejected: { color: 'text-red-700', bg: 'bg-red-50 border-red-200', icon: XCircle },
};

export default function JobSeekerDashboard({ userId, userEmail, isAdmin }: Props) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<MainTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cvTab, setCvTab] = useState<CVTab>('personal');
  const [loading, setLoading] = useState(true);
  const [cvData, setCvData] = useState<CVData>({
    profile: null, email: userEmail,
    education: [], experience: [], skills: [], languages: [], certifications: [], references: [],
  });
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [smsAlert, setSmsAlert] = useState(true);
  const [emailAlert, setEmailAlert] = useState(true);
  const [alertKeywords, setAlertKeywords] = useState('');
  const [savingAlerts, setSavingAlerts] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSaved, setPwSaved] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);
  const [openToWork, setOpenToWork] = useState(false);
  const [preferredJobType, setPreferredJobType] = useState('');
  const [expectedSalaryMin, setExpectedSalaryMin] = useState(0);
  const [expectedSalaryMax, setExpectedSalaryMax] = useState(200000);
  const [availabilityDate, setAvailabilityDate] = useState('');
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'employers_only' | 'hidden'>('hidden');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedSearches, setSavedSearches] = useState<any[]>([]);
  const [savingSearch, setSavingSearch] = useState(false);
  const [newSearchName, setNewSearchName] = useState('');
  const [newSearchQuery, setNewSearchQuery] = useState('');
  const [newSearchFilters, setNewSearchFilters] = useState({});
  const [showNewSearchForm, setShowNewSearchForm] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [{ data: prof }, { data: saved }, { data: apps }, { data: alert },
             { data: edu }, { data: exp }, { data: skills }, { data: langs },
             { data: certs }, { data: refs }, { data: searches }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('saved_jobs').select('id, job_id, jobs(id, slug, title_en, title_bn, org_name, logo_color, logo_initials)').eq('user_id', userId),
        supabase.from('job_applications').select('id, job_id, status, applied_at, withdrawn_at, jobs(id, slug, title_en, title_bn, org_name, logo_color, logo_initials)').eq('user_id', userId).order('applied_at', { ascending: false }),
        supabase.from('job_alerts').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('cv_education').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('cv_work_experience').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('cv_skills').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('cv_languages').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('cv_certifications').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('cv_references').select('*').eq('user_id', userId).order('sort_order'),
        supabase.from('saved_searches').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      ]);

      setCvData({
        profile: prof as ProfileData | null,
        email: userEmail,
        education: (edu || []) as Education[],
        experience: (exp || []) as WorkExperience[],
        skills: (skills || []) as Skill[],
        languages: (langs || []) as Language[],
        certifications: (certs || []) as Certification[],
        references: (refs || []) as Reference[],
      });
      setSavedJobs((saved || []) as any[]);
      setApplications((apps || []) as any[]);
      setSavedSearches((searches || []) as any[]);
      if (alert) { setSmsAlert(alert.sms_enabled ?? true); setEmailAlert(alert.email_enabled ?? true); setAlertKeywords(alert.keywords || ''); }

      if (prof) {
        setOpenToWork(prof.open_to_work ?? false);
        setPreferredJobType(prof.preferred_job_type || '');
        setExpectedSalaryMin(prof.expected_salary_min || 0);
        setExpectedSalaryMax(prof.expected_salary_max || 200000);
        setAvailabilityDate(prof.availability_date || '');
        setProfileVisibility(prof.profile_visibility || 'hidden');
      }

      const recentlyViewedStr = localStorage.getItem('recently_viewed_jobs');
      if (recentlyViewedStr) {
        try {
          const jobIds = JSON.parse(recentlyViewedStr).slice(0, 5);
          if (jobIds.length > 0) {
            const { data: viewedJobs } = await supabase
              .from('jobs')
              .select('id, slug, title_en, title_bn, org_name, logo_color, logo_initials')
              .in('id', jobIds);
            setRecentlyViewed(viewedJobs || []);
          }
        } catch (e) {
          // Ignore localStorage parse errors
        }
      }

      setLoading(false);
    };
    load();
  }, [userId, userEmail]);

  const completeness = calcCVCompleteness(cvData);
  const profile = cvData.profile;
  const initials = profile?.full_name ? profile.full_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() : userEmail.slice(0, 2).toUpperCase();

  const saveAlerts = async () => {
    setSavingAlerts(true);
    await supabase.from('job_alerts').upsert({ user_id: userId, keywords: alertKeywords, sms_enabled: smsAlert, email_enabled: emailAlert }, { onConflict: 'user_id' });
    setSavingAlerts(false);
  };

  const withdrawApplication = async (appId: string) => {
    await supabase.from('job_applications').update({ withdrawn_at: new Date().toISOString() }).eq('id', appId);
    setApplications(prev => prev.map(app => app.id === appId ? { ...app, withdrawn_at: new Date().toISOString() } : app));
  };

  const saveProfileSettings = async () => {
    setSavingProfile(true);
    await supabase.from('profiles').update({
      open_to_work: openToWork,
      preferred_job_type: preferredJobType,
      expected_salary_min: expectedSalaryMin,
      expected_salary_max: expectedSalaryMax,
      availability_date: availabilityDate,
      profile_visibility: profileVisibility,
    }).eq('id', userId);
    setSavingProfile(false);
  };

  const saveSearch = async () => {
    if (!newSearchName.trim()) return;
    setSavingSearch(true);
    const { data } = await supabase
      .from('saved_searches')
      .insert({
        user_id: userId,
        name: newSearchName,
        query: newSearchQuery,
        filters: newSearchFilters,
      })
      .select();
    if (data) {
      setSavedSearches(prev => [data[0], ...prev]);
      setNewSearchName('');
      setNewSearchQuery('');
      setNewSearchFilters({});
      setShowNewSearchForm(false);
    }
    setSavingSearch(false);
  };

  const deleteSearch = async (searchId: string) => {
    await supabase.from('saved_searches').delete().eq('id', searchId);
    setSavedSearches(prev => prev.filter(s => s.id !== searchId));
  };

  const applySavedSearch = (search: any) => {
    const queryParams = new URLSearchParams();
    if (search.query) queryParams.set('q', search.query);
    if (search.filters && Object.keys(search.filters).length > 0) {
      queryParams.set('filters', JSON.stringify(search.filters));
    }
    router.push(`/search?${queryParams.toString()}`);
  };

  const handleChangePassword = async () => {
    setPwError('');
    if (newPassword.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    if (newPassword !== confirmPassword) { setPwError('Passwords do not match.'); return; }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) { setPwError('Could not update your password. Please try again.'); return; }
    setPwSaved(true);
    setNewPassword(''); setConfirmPassword('');
    setTimeout(() => setPwSaved(false), 3000);
  };

  const loadRecommendations = async () => {
    if (cvData.skills.length === 0) { setRecommendedJobs([]); return; }
    setLoadingRecs(true);
    const skillNames = cvData.skills.map(s => s.skill_name.toLowerCase());
    const { data } = await supabase
      .from('jobs')
      .select('id, slug, title_en, title_bn, org_name, logo_color, logo_initials, location, salary_min, salary_max, deadline, vacancies, is_featured, skills, description')
      .eq('status', 'published')
      .order('posted_date', { ascending: false })
      .limit(50);
    if (data) {
      const scored = data.map(job => {
        const jobSkills = (job.skills || []).map((s: string) => s.toLowerCase());
        const jobText = `${job.title_en} ${job.title_bn || ''} ${job.description || ''}`.toLowerCase();
        let matchScore = 0;
        skillNames.forEach(skill => {
          if (jobSkills.includes(skill) || jobText.includes(skill)) matchScore++;
        });
        return { ...job, matchScore };
      }).filter(j => j.matchScore > 0).sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
      setRecommendedJobs(scored);
    }
    setLoadingRecs(false);
  };

  useEffect(() => {
    if (activeTab === 'recommended' && cvData.skills.length > 0 && recommendedJobs.length === 0) {
      loadRecommendations();
    }
  }, [activeTab, cvData.skills]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-[#006A4E] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Loading dashboard...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const mainSidebar = [
    { id: 'overview' as MainTab, icon: User, label: 'My Profile' },
    { id: 'cv' as MainTab, icon: FileText, label: 'My CV' },
    { id: 'recommended' as MainTab, icon: Zap, label: 'Recommended' },
    { id: 'applied' as MainTab, icon: Briefcase, label: 'Applied Jobs' },
    { id: 'saved' as MainTab, icon: Bookmark, label: 'Saved Jobs' },
    { id: 'saved_searches' as MainTab, icon: Search, label: 'Saved Searches' },
    { id: 'alerts' as MainTab, icon: Bell, label: 'Job Alerts' },
    { id: 'settings' as MainTab, icon: Settings, label: 'Settings' },
  ];

  const currentTabInfo = mainSidebar.find(t => t.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Admin banner */}
      {isAdmin && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#F42A41] to-red-700 text-white rounded-2xl px-5 py-4 shadow-md">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Admin Account Detected</p>
                <p className="text-xs text-red-100">You have superadmin privileges.</p>
              </div>
            </div>
            <Link href="/admin">
              <Button size="sm" className="bg-white text-[#F42A41] hover:bg-red-50 border-0 font-bold gap-1.5 shrink-0">
                <ShieldCheck className="w-4 h-4" /> Admin Panel
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1">
        <div className="flex flex-col lg:flex-row gap-6">

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-4">
            {/* Profile card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 text-center">
              {profile?.profile_photo_url ? (
                <img src={profile.profile_photo_url} alt={profile.full_name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 ring-2 ring-[#006A4E]/20" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#006A4E] to-[#004D38] text-white flex items-center justify-center text-xl font-bold mx-auto mb-3 ring-2 ring-[#006A4E]/20">{initials}</div>
              )}
              <p className="font-bold text-gray-900 dark:text-white text-sm">{profile?.full_name || userEmail.split('@')[0]}</p>
              <p className="text-xs text-gray-500 mb-3 truncate">{userEmail}</p>
              <div className="mb-2 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>CV Complete</span>
                <span className="font-bold text-[#006A4E]">{completeness}%</span>
              </div>
              <Progress value={completeness} className="h-2 mb-3" />
              <Button size="sm" variant="outline" onClick={() => { setActiveTab('cv'); setCvTab('personal'); }}
                className="w-full gap-1.5 text-xs border-[#006A4E]/30 text-[#006A4E] hover:bg-[#006A4E]/5 hover:border-[#006A4E]">
                <Edit className="w-3 h-3" /> Build My CV
              </Button>
              <Link href="/blue-collar/profile" className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F42A41] hover:underline">
                <Briefcase className="w-3 h-3" /> {profile?.blue_collar_profile ? 'Edit blue-collar profile' : 'Create blue-collar profile'}
              </Link>
            </div>

            {/* Nav */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {mainSidebar.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all border-l-[3px] ${
                      activeTab === item.id
                        ? 'border-l-[#006A4E] text-[#006A4E] bg-[#006A4E]/5 font-semibold'
                        : 'border-l-transparent text-gray-600 dark:text-gray-400 hover:text-[#006A4E] hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}>
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                    {activeTab === item.id && <ChevronRight className="w-3 h-3 ml-auto" />}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Mobile Tab Selector */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="w-full flex items-center justify-between bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                {currentTabInfo && (() => { const Ic = currentTabInfo.icon; return <Ic className="w-4 h-4 text-[#006A4E]" />; })()}
                <span className="font-semibold text-sm text-gray-900 dark:text-white">{currentTabInfo?.label}</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${mobileNavOpen ? 'rotate-180' : ''}`} />
            </button>

            {mobileNavOpen && (
              <div className="mt-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                {mainSidebar.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button key={item.id} onClick={() => { setActiveTab(item.id); setMobileNavOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                        activeTab === item.id
                          ? 'text-[#006A4E] bg-[#006A4E]/5 font-semibold'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}>
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mobile profile quick card */}
            <div className="mt-3 flex items-center gap-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-3">
              {profile?.profile_photo_url ? (
                <img src={profile.profile_photo_url} alt="" className="w-10 h-10 rounded-full object-cover ring-1 ring-[#006A4E]/20" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#006A4E] text-white flex items-center justify-center text-sm font-bold">{initials}</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{profile?.full_name || userEmail.split('@')[0]}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Progress value={completeness} className="h-1.5 flex-1" />
                  <span className="text-[10px] font-bold text-[#006A4E]">{completeness}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main area */}
          <div className="flex-1 min-w-0">

            {/* Overview tab */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Welcome banner */}
                <div className="bg-gradient-to-r from-[#006A4E] to-[#004D38] rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/5 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                  <h2 className="text-lg sm:text-xl font-bold mb-1">Welcome, {profile?.full_name || userEmail.split('@')[0]}!</h2>
                  <p className="text-sm text-green-100">Your profile is {completeness}% complete. {completeness < 100 && <button onClick={() => { setActiveTab('cv'); setCvTab('personal'); }} className="underline font-semibold hover:text-white">Complete it now</button>} to improve your chances.</p>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-2">
                      <Briefcase className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{applications.length}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Applied</p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
                    <div className="w-9 h-9 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-2">
                      <Bookmark className="w-4 h-4 text-green-600" />
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{savedJobs.length}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Saved</p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
                    <div className="w-9 h-9 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center mx-auto mb-2">
                      <Zap className="w-4 h-4 text-orange-600" />
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{cvData.skills.length}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Skills</p>
                  </div>
                </div>

                {/* Recently Viewed */}
                {recentlyViewed.length > 0 && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base mb-4">Recently Viewed</h3>
                    <div className="space-y-2">
                      {recentlyViewed.map((job: any) => (
                        <Link key={job.id} href={`/jobs/${job.slug}`} className="flex gap-3 items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                          <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="sm" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-[#006A4E] truncate">{job.title_en}</p>
                            <p className="text-xs text-gray-500 truncate">{job.org_name}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Profile details */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base">Profile Details</h3>
                    <Button size="sm" variant="outline" onClick={() => { setActiveTab('cv'); setCvTab('personal'); }} className="gap-1 text-xs text-[#006A4E] border-[#006A4E]/30 hover:bg-[#006A4E]/5">
                      <Edit className="w-3 h-3" /> Edit
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: 'Full Name', value: profile?.full_name, icon: User },
                      { label: 'Email', value: userEmail, icon: Mail },
                      { label: 'Phone', value: profile?.phone ? `+880${profile.phone}` : null, icon: Phone },
                      { label: 'Date of Birth', value: profile?.date_of_birth, icon: Calendar },
                      { label: 'Gender', value: profile?.gender, icon: User },
                      { label: 'Current Address', value: profile?.current_address, icon: MapPin },
                    ].map((f, i) => {
                      const FIcon = f.icon;
                      return (
                        <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3.5 flex items-start gap-3">
                          <FIcon className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-[11px] text-gray-500 mb-0.5">{f.label}</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{f.value || '—'}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Recommended Jobs */}
            {activeTab === 'recommended' && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-orange-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recommended for You</h2>
                </div>
                {cvData.skills.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <Zap className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 mb-4 text-sm">Add skills to your CV to get personalized recommendations</p>
                    <Button onClick={() => { setActiveTab('cv'); setCvTab('skills'); }} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">
                      Add Skills
                    </Button>
                  </div>
                ) : loadingRecs ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#006A4E]" />
                  </div>
                ) : recommendedJobs.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-gray-500 mb-4 text-sm">No matching jobs found right now. Check back later!</p>
                    <Link href="/jobs"><Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">Browse All Jobs</Button></Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recommendedJobs.map((job: any) => (
                      <div key={job.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex gap-3 sm:gap-4 items-center hover:border-[#006A4E]/30 hover:shadow-sm transition-all">
                        <OrgLogo name={job.org_name} color={job.logo_color} initials={job.logo_initials} size="md" />
                        <div className="flex-1 min-w-0">
                          <Link href={`/jobs/${job.slug}`} className="font-semibold text-gray-900 dark:text-gray-100 hover:text-[#006A4E] truncate block text-sm">
                            {job.title_en}
                          </Link>
                          <p className="text-xs text-gray-500 truncate">{job.org_name}</p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            <span className="text-[11px] text-gray-400">{job.location}</span>
                            <Badge className="bg-[#006A4E]/10 text-[#006A4E] border-0 text-[11px] px-1.5 py-0">{job.matchScore} skill{job.matchScore > 1 ? 's' : ''} matched</Badge>
                          </div>
                        </div>
                        <Link href={`/jobs/${job.slug}`}>
                          <Button size="sm" variant="ghost" className="text-[#006A4E] hover:bg-green-50 text-xs">View</Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CV Builder */}
            {activeTab === 'cv' && (
              <div className="space-y-4">
                {/* CV completeness bar */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white text-sm">CV Completeness</span>
                      <span className="ml-2 text-sm text-[#006A4E] font-semibold">{completeness}%</span>
                    </div>
                    <Link href="/cv/preview" target="_blank">
                      <Button size="sm" className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5 text-xs">
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </Button>
                    </Link>
                  </div>
                  <Progress value={completeness} className="h-2.5" />
                  <div className="flex gap-3 sm:gap-4 mt-3 text-[11px] text-gray-500 flex-wrap">
                    <span className={cvData.education.length > 0 ? 'text-[#006A4E] font-medium' : ''}>Education {cvData.education.length > 0 ? '✓' : '○'}</span>
                    <span className={cvData.experience.length > 0 ? 'text-[#006A4E] font-medium' : ''}>Experience {cvData.experience.length > 0 ? '✓' : '○'}</span>
                    <span className={cvData.skills.length >= 3 ? 'text-[#006A4E] font-medium' : ''}>Skills {cvData.skills.length >= 3 ? '✓' : '○'}</span>
                    <span className={cvData.references.length >= 2 ? 'text-[#006A4E] font-medium' : ''}>References {cvData.references.length >= 2 ? '✓' : '○'}</span>
                  </div>
                </div>

                {/* CV section tabs */}
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
                  {cvTabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button key={tab.id} onClick={() => setCvTab(tab.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                          cvTab === tab.id ? 'bg-[#006A4E] text-white shadow-sm' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-[#006A4E]/30 hover:text-[#006A4E]'
                        }`}>
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Section content */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  {cvTab === 'personal' && (
                    <PersonalInfoSection
                      profile={cvData.profile as unknown as Record<string, unknown> || {}}
                      email={userEmail}
                      userId={userId}
                      onSaved={updated => setCvData(d => ({ ...d, profile: updated as unknown as ProfileData }))}
                    />
                  )}
                  {cvTab === 'objective' && (
                    <ObjectiveSocialSection
                      profile={cvData.profile as unknown as Record<string, unknown> || {}}
                      userId={userId}
                      onSaved={updated => setCvData(d => ({ ...d, profile: updated as unknown as ProfileData }))}
                    />
                  )}
                  {cvTab === 'education' && (
                    <EducationSection
                      userId={userId}
                      items={cvData.education}
                      onChange={items => setCvData(d => ({ ...d, education: items }))}
                    />
                  )}
                  {cvTab === 'experience' && (
                    <ExperienceSection
                      userId={userId}
                      items={cvData.experience}
                      onChange={items => setCvData(d => ({ ...d, experience: items }))}
                    />
                  )}
                  {cvTab === 'skills' && (
                    <SkillsSection
                      userId={userId}
                      skills={cvData.skills}
                      languages={cvData.languages}
                      onSkillsChange={skills => setCvData(d => ({ ...d, skills }))}
                      onLanguagesChange={languages => setCvData(d => ({ ...d, languages }))}
                    />
                  )}
                  {cvTab === 'certs' && (
                    <CertRefSection
                      userId={userId}
                      certifications={cvData.certifications}
                      references={cvData.references}
                      onCertsChange={certifications => setCvData(d => ({ ...d, certifications }))}
                      onRefsChange={references => setCvData(d => ({ ...d, references }))}
                    />
                  )}
                  {cvTab === 'preview' && (
                    <div className="text-center py-10">
                      <Eye className="w-14 h-14 text-[#006A4E]/30 mx-auto mb-4" />
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Your CV is ready!</h3>
                      <p className="text-gray-500 mb-6 text-sm">Open the full preview and download it as PDF.</p>
                      <Link href="/cv/preview" target="_blank">
                        <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 px-6 py-3 h-auto">
                          <Download className="w-4 h-4" /> Open Preview & Download
                        </Button>
                      </Link>
                      <p className="text-xs text-gray-400 mt-3">Use Ctrl+P (or ⌘+P) and select &quot;Save as PDF&quot;.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Applied Jobs */}
            {activeTab === 'applied' && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Applied Jobs ({applications.length})</h2>
                </div>
                <div className="space-y-3">
                  {applications.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                      <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-gray-500 mb-4 text-sm">No applications yet</p>
                      <Link href="/jobs"><Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">Browse Jobs</Button></Link>
                    </div>
                  ) : applications.map((app: any) => {
                    const status = statusConfig[app.status] || statusConfig['Applied'];
                    const StatusIcon = status.icon;
                    const isWithdrawn = !!app.withdrawn_at;
                    const canWithdraw = !isWithdrawn && app.status === 'Applied';
                    return app.jobs ? (
                      <div key={app.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex gap-3 sm:gap-4 items-start sm:items-center flex-col sm:flex-row hover:border-[#006A4E]/30 transition-all">
                        <div className="flex gap-3 sm:gap-4 items-center flex-1 min-w-0 w-full">
                          <OrgLogo name={app.jobs.org_name} color={app.jobs.logo_color} initials={app.jobs.logo_initials} size="md" />
                          <div className="flex-1 min-w-0">
                            <Link href={`/jobs/${app.jobs.slug}`} className="font-semibold text-gray-900 dark:text-gray-100 hover:text-[#006A4E] truncate block text-sm">{app.jobs.title_en}</Link>
                            <p className="text-xs text-gray-500 truncate">{app.jobs.org_name}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{isWithdrawn ? `Withdrawn on ${new Date(app.withdrawn_at).toLocaleDateString('en-GB')}` : `Applied on ${new Date(app.applied_at).toLocaleDateString('en-GB')}`}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <span className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${isWithdrawn ? 'bg-red-50 border-red-200 text-red-700' : status.bg + ' ' + status.color}`}>
                            <StatusIcon className="w-3 h-3" />{isWithdrawn ? 'Withdrawn' : app.status}
                          </span>
                          {canWithdraw && (
                            <Button size="sm" variant="outline" onClick={() => withdrawApplication(app.id)} className="text-xs text-red-600 border-red-200 hover:bg-red-50">
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            {/* Saved Jobs */}
            {activeTab === 'saved' && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                    <Bookmark className="w-4 h-4 text-green-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Saved Jobs ({savedJobs.length})</h2>
                </div>
                <div className="space-y-3">
                  {savedJobs.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                      <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-gray-500 mb-4 text-sm">No saved jobs yet</p>
                      <Link href="/jobs"><Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">Browse Jobs</Button></Link>
                    </div>
                  ) : savedJobs.map((row: any) => row.jobs && (
                    <div key={row.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex gap-3 sm:gap-4 items-center hover:border-[#006A4E]/30 transition-all">
                      <OrgLogo name={row.jobs.org_name} color={row.jobs.logo_color} initials={row.jobs.logo_initials} size="md" />
                      <div className="flex-1 min-w-0">
                        <Link href={`/jobs/${row.jobs.slug}`} className="font-semibold text-gray-900 dark:text-gray-100 hover:text-[#006A4E] truncate block text-sm">{row.jobs.title_en}</Link>
                        <p className="text-xs text-gray-500 truncate">{row.jobs.org_name}</p>
                      </div>
                      <button onClick={async () => { await supabase.from('saved_jobs').delete().eq('id', row.id); setSavedJobs(prev => prev.filter((j: any) => j.id !== row.id)); }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Saved Searches */}
            {activeTab === 'saved_searches' && (
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
                      <Search className="w-4 h-4 text-indigo-600" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Saved Searches ({savedSearches.length})</h2>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setShowNewSearchForm(!showNewSearchForm)}
                    className={`gap-1.5 text-xs rounded-xl ${
                      showNewSearchForm
                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300'
                        : 'bg-[#006A4E] hover:bg-[#005040] text-white'
                    }`}
                  >
                    <Plus className="w-3 h-3" /> {showNewSearchForm ? 'Cancel' : 'New Search'}
                  </Button>
                </div>

                {/* New Search Form */}
                {showNewSearchForm && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 mb-5">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm">Save Your Current Search</h3>
                    <div className="space-y-4 max-w-lg">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Search Name</label>
                        <input
                          type="text"
                          value={newSearchName}
                          onChange={(e) => setNewSearchName(e.target.value)}
                          placeholder="e.g., Senior Developer Jobs"
                          className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Search Query</label>
                        <input
                          type="text"
                          value={newSearchQuery}
                          onChange={(e) => setNewSearchQuery(e.target.value)}
                          placeholder="e.g., React Developer"
                          className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Filters (JSON)</label>
                        <textarea
                          value={JSON.stringify(newSearchFilters, null, 2)}
                          onChange={(e) => {
                            try {
                              setNewSearchFilters(JSON.parse(e.target.value));
                            } catch {
                              // Invalid JSON, don't update
                            }
                          }}
                          placeholder='{"location": "Dhaka", "salary_min": 50000}'
                          className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E] min-h-20"
                        />
                      </div>
                      <Button
                        onClick={saveSearch}
                        disabled={savingSearch || !newSearchName.trim()}
                        className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 rounded-xl"
                      >
                        {savingSearch ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Search
                      </Button>
                    </div>
                  </div>
                )}

                {/* Saved Searches List */}
                <div className="space-y-3">
                  {savedSearches.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                      <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-gray-500 mb-4 text-sm">No saved searches yet</p>
                      <Button
                        onClick={() => setShowNewSearchForm(true)}
                        className="bg-[#006A4E] hover:bg-[#005040] text-white border-0"
                      >
                        Create Your First Saved Search
                      </Button>
                    </div>
                  ) : (
                    savedSearches.map((search: any) => (
                      <div
                        key={search.id}
                        className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 hover:border-[#006A4E]/30 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base mb-1 truncate">
                              {search.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                              Query: <span className="font-medium">{search.query || 'All jobs'}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              onClick={() => applySavedSearch(search)}
                              className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 text-xs rounded-lg gap-1"
                            >
                              <Search className="w-3 h-3" /> Apply
                            </Button>
                            <button
                              onClick={() => deleteSearch(search.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Filters Summary */}
                        {search.filters && Object.keys(search.filters).length > 0 && (
                          <div className="mb-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <p className="text-xs text-gray-500 mb-2 font-medium">Filters:</p>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(search.filters).map(([key, value]: [string, any]) => (
                                <Badge
                                  key={key}
                                  className="bg-[#006A4E]/10 text-[#006A4E] border-0 text-xs px-2 py-1"
                                >
                                  {key}: {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Created Date */}
                        <p className="text-xs text-gray-400">
                          Saved on {new Date(search.created_at).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Alerts */}
            {activeTab === 'alerts' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-[#006A4E]/10 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-[#006A4E]" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Job Alert Preferences</h2>
                </div>
                <div className="space-y-5">
                  {[
                    { label: 'SMS Alerts', desc: 'Receive job alerts via SMS', value: smsAlert, set: setSmsAlert },
                    { label: 'Email Alerts', desc: 'Receive job alerts via email', value: emailAlert, set: setEmailAlert },
                  ].map(({ label, desc, value, set }) => (
                    <div key={label} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <div><p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{label}</p><p className="text-xs text-gray-500">{desc}</p></div>
                      <button onClick={() => set(!value)}>{value ? <ToggleRight className="w-10 h-10 text-[#006A4E]" /> : <ToggleLeft className="w-10 h-10 text-gray-400" />}</button>
                    </div>
                  ))}
                  <div className="space-y-2 pt-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Alert Keywords</label>
                    <input value={alertKeywords} onChange={e => setAlertKeywords(e.target.value)} placeholder="BPSC, Officer, Teacher" className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]" />
                  </div>
                  <Button onClick={saveAlerts} disabled={savingAlerts} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 rounded-xl">
                    {savingAlerts ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Preferences
                  </Button>
                </div>
              </div>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <div className="space-y-5">
                {/* Open to Work & Profile Settings */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h2 className="font-bold text-gray-900 dark:text-white">Open to Work</h2>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800">
                      <div><p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Looking for opportunities</p><p className="text-xs text-gray-500">Let employers find your profile</p></div>
                      <button onClick={() => setOpenToWork(!openToWork)}>{openToWork ? <ToggleRight className="w-10 h-10 text-[#006A4E]" /> : <ToggleLeft className="w-10 h-10 text-gray-400" />}</button>
                    </div>
                    {openToWork && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Preferred Job Type</label>
                          <input type="text" value={preferredJobType} onChange={e => setPreferredJobType(e.target.value)} placeholder="e.g. Full-time, Remote" className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Expected Salary Min</label>
                            <input type="number" value={expectedSalaryMin} onChange={e => setExpectedSalaryMin(Number(e.target.value))} placeholder="0" className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Expected Salary Max</label>
                            <input type="number" value={expectedSalaryMax} onChange={e => setExpectedSalaryMax(Number(e.target.value))} placeholder="200000" className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Availability Date</label>
                          <input type="date" value={availabilityDate} onChange={e => setAvailabilityDate(e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Profile Visibility */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                      <Eye className="w-4 h-4 text-purple-600" />
                    </div>
                    <h2 className="font-bold text-gray-900 dark:text-white">Profile Visibility</h2>
                  </div>
                  <div className="space-y-3">
                    {[
                      { value: 'hidden' as const, label: 'Hidden', desc: 'Only visible to you' },
                      { value: 'employers_only' as const, label: 'Employers Only', desc: 'Only employers can see' },
                      { value: 'public' as const, label: 'Public', desc: 'Anyone can see your profile' },
                    ].map((opt) => (
                      <label key={opt.value} className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                        <input type="radio" name="visibility" value={opt.value} checked={profileVisibility === opt.value} onChange={e => setProfileVisibility(e.target.value as 'public' | 'employers_only' | 'hidden')} className="w-4 h-4 accent-[#006A4E]" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{opt.label}</p>
                          <p className="text-xs text-gray-500">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Save Settings Button */}
                <Button onClick={saveProfileSettings} disabled={savingProfile} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 rounded-xl w-full">
                  {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Profile Settings
                </Button>

                {/* Change password */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-[#006A4E]/10 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-[#006A4E]" />
                    </div>
                    <h2 className="font-bold text-gray-900 dark:text-white">Change Password</h2>
                  </div>
                  {pwError && <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700">{pwError}</div>}
                  {pwSaved && <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 text-sm text-green-700">Password updated successfully!</div>}
                  <div className="space-y-3 max-w-sm">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                      <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 8 characters" className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
                      <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat new password" className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                    </div>
                    <Button onClick={handleChangePassword} disabled={changingPassword} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 rounded-xl">
                      {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />} Update Password
                    </Button>
                  </div>
                </div>

                {/* Account actions */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
                  <h2 className="font-bold text-gray-900 dark:text-white mb-4">Account Actions</h2>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2 text-gray-700 dark:text-gray-300 rounded-xl" onClick={async () => { await supabase.auth.signOut(); window.location.href = '/'; }}>
                      <LogOut className="w-4 h-4" /> Sign Out
                    </Button>
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
                      <p className="text-xs text-gray-500 mb-2">Permanently delete your account and all data. This cannot be undone.</p>
                      <Button variant="outline" className="w-full justify-start gap-2 text-red-600 border-red-200 hover:bg-red-50 rounded-xl" onClick={() => setDeletingAccount(true)}>
                        <XCircle className="w-4 h-4" /> Delete Account
                      </Button>
                      {deletingAccount && (
                        <div className="mt-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200">
                          <p className="text-sm font-semibold text-red-700 mb-3">Are you absolutely sure? This will delete all your CV data, applications, and account.</p>
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white border-0 rounded-xl" onClick={async () => {
                              const tables = ['cv_education', 'cv_work_experience', 'cv_skills', 'cv_languages', 'cv_certifications', 'cv_references', 'saved_jobs', 'job_applications', 'job_alerts', 'profiles'];
                              await Promise.all(tables.map(t => supabase.from(t).delete().eq('user_id', userId)));
                              await supabase.auth.signOut();
                              window.location.href = '/';
                            }}>
                              Yes, Delete
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setDeletingAccount(false)} className="rounded-xl">Cancel</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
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
