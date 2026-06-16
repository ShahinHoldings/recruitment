'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Briefcase, CheckCircle, Users, Eye, Plus, ArrowRight,
  ShieldCheck, AlertCircle, Clock, ChevronRight, BarChart3,
  TrendingUp, UserCheck, Calendar,
} from 'lucide-react';
import type { Company, Applicant } from '@/components/employer/types';
import Link from 'next/link';

export default function EmployerDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    profileViews: 0,
  });
  const [recentApplications, setRecentApplications] = useState<Applicant[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) { router.push('/login'); return; }
        setUser(authUser);

        const { data: companyData, error: companyError } = await supabase
          .from('companies').select('*').eq('user_id', authUser.id).maybeSingle();
        if (companyError) throw companyError;
        setCompany(companyData);

        if (!companyData) { setLoading(false); return; }

        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs').select('id, status')
          .or(`employer_company_id.eq.${companyData.id},posted_by.eq.${authUser.id}`);
        if (jobsError) throw jobsError;

        const totalJobs = jobsData?.length || 0;
        const activeJobs = jobsData?.filter((j: any) => j.status === 'published').length || 0;

        const { count: applicationsCount } = await supabase
          .from('job_applications').select('*', { count: 'exact', head: true })
          .in('job_id', jobsData?.map((j: any) => j.id) || []);

        const { data: applicationsData } = await supabase
          .from('job_applications')
          .select(`id, user_id, job_id, status, applied_at,
            profiles:user_id(full_name, profile_photo_url),
            jobs:job_id(title_en, slug)`)
          .in('job_id', jobsData?.map((j: any) => j.id) || [])
          .order('applied_at', { ascending: false }).limit(5);

        setStats({ totalJobs, activeJobs, totalApplications: applicationsCount || 0, profileViews: companyData.profile_views || 0 });
        setRecentApplications((applicationsData || []) as unknown as Applicant[]);
        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard:', error);
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const getInitials = (name: string): string => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const getStatusBadgeColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'applied': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'shortlisted': return 'bg-green-50 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-200';
      case 'interview': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'hired': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const formatDate = (dateString: string): string => {
    try { return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch { return dateString; }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-[#F42A41] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Loading dashboard...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 py-12 px-4">
          <div className="max-w-lg mx-auto">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600 p-8 sm:p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 text-[#F42A41]" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">Complete Your Company Profile</h2>
              <p className="text-gray-500 mb-6 text-sm max-w-md mx-auto">Before you can start posting jobs, we need some information about your company.</p>
              <Link href="/employer/profile">
                <Button className="bg-[#F42A41] hover:bg-[#D42A39] text-white border-0 gap-2 px-6 py-3 h-auto rounded-xl font-semibold shadow-lg shadow-[#F42A41]/20">
                  Complete Profile <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Jobs', value: stats.totalJobs, icon: Briefcase, color: 'bg-[#F42A41]', lightColor: 'bg-red-50 dark:bg-red-900/20', textColor: 'text-red-600' },
    { label: 'Active Jobs', value: stats.activeJobs, icon: CheckCircle, color: 'bg-[#006A4E]', lightColor: 'bg-green-50 dark:bg-green-900/20', textColor: 'text-green-600' },
    { label: 'Applications', value: stats.totalApplications, icon: Users, color: 'bg-blue-500', lightColor: 'bg-blue-50 dark:bg-blue-900/20', textColor: 'text-blue-600' },
    { label: 'Profile Views', value: stats.profileViews, icon: Eye, color: 'bg-orange-500', lightColor: 'bg-orange-50 dark:bg-orange-900/20', textColor: 'text-orange-600' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Welcome, {company.name}!</h1>
              {company.is_verified && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" />
                  <span className="text-xs font-medium text-[#006A4E]">Verified</span>
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">Manage your jobs, applications, and company profile.</p>
          </div>
          <Link href="/employer/post-job">
            <Button className="bg-[#F42A41] hover:bg-[#D42A39] text-white border-0 gap-2 px-5 py-2.5 h-auto rounded-xl font-semibold shadow-lg shadow-[#F42A41]/20 w-full sm:w-auto">
              <Plus className="w-4 h-4" /> Post New Job
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          {statCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 hover:shadow-sm transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${card.lightColor} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${card.textColor}`} />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{card.label}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <Link href="/employer/post-job" className="group">
            <div className="bg-gradient-to-r from-[#F42A41] to-[#D42A39] rounded-2xl p-4 sm:p-5 text-white flex items-center gap-4 hover:shadow-lg hover:shadow-[#F42A41]/20 transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm sm:text-base">Post New Job</p>
                <p className="text-xs text-red-100">Create and publish a job circular</p>
              </div>
              <ArrowRight className="w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
          <Link href="/employer/jobs" className="group">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 flex items-center gap-4 hover:border-[#006A4E]/30 hover:shadow-sm transition-all">
              <div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-[#006A4E]" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">View All Jobs</p>
                <p className="text-xs text-gray-500">Manage your job listings</p>
              </div>
              <ArrowRight className="w-5 h-5 ml-auto text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
        </div>

        {/* Recent Applications */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">Recent Applications</h2>
                  <p className="text-xs text-gray-500">Latest candidates who applied</p>
                </div>
              </div>
              <Link href="/employer/jobs">
                <Button variant="ghost" size="sm" className="text-[#006A4E] hover:bg-green-50 gap-1 text-xs">
                  View All <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </div>

          {recentApplications.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No applications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentApplications.map((app) => (
                <div key={app.id} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-[#F42A41]/10 flex items-center justify-center text-[#F42A41] font-semibold text-sm shrink-0">
                    {getInitials(app.profiles?.full_name || 'C')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{app.profiles?.full_name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 truncate">{app.jobs?.title_en || 'Unknown Job'}</p>
                  </div>
                  <div className="hidden sm:block text-xs text-gray-500">{formatDate(app.applied_at)}</div>
                  <Badge className={`${getStatusBadgeColor(app.status)} border text-[11px] font-semibold`}>{app.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
