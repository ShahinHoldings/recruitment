'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAdmin } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import {
  Briefcase, Users, Building2, CreditCard, TrendingUp,
  Eye, Plus, Clock, CheckCircle, XCircle, Star, Newspaper,
  ArrowRight, ArrowUpRight, FileText,
} from 'lucide-react';

interface Stats {
  total_jobs: number;
  pending_jobs: number;
  total_users: number;
  total_companies: number;
  total_revenue: number;
  total_blog_posts: number;
  featured_jobs: number;
  active_subscriptions: number;
  total_applications: number;
  new_signups_today: number;
}

interface RecentJob {
  id: string;
  slug: string;
  title_en: string;
  org_name: string;
  posted_date: string;
  is_featured: boolean;
}

interface RecentPayment {
  id: string;
  amount: number;
  status: string;
  payer_name: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { admin } = useAdmin();
  const [stats, setStats] = useState<Stats>({
    total_jobs: 0, pending_jobs: 0, total_users: 0, total_companies: 0,
    total_revenue: 0, total_blog_posts: 0, featured_jobs: 0, active_subscriptions: 0,
    total_applications: 0, new_signups_today: 0,
  });
  const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
  const [recentPayments, setRecentPayments] = useState<RecentPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const today = new Date().toISOString().split('T')[0];
      const [
        { count: jobCount },
        { count: featuredCount },
        { count: blogCount },
        { count: companyCount },
        { count: subCount },
        { count: userCount },
        { count: appCount },
        { count: signupCount },
        { data: jobsData },
        { data: paymentsData },
        { data: revenueData },
      ] = await Promise.all([
        supabase.from('jobs').select('*', { count: 'exact', head: true }),
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_featured', true),
        supabase.from('blog_posts').select('*', { count: 'exact', head: true }),
        supabase.from('companies').select('*', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('job_applications').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', today),
        supabase.from('jobs').select('id,slug,title_en,org_name,posted_date,is_featured').order('created_at', { ascending: false }).limit(5),
        supabase.from('payments').select('id,amount,status,payer_name,created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('payments').select('amount').eq('status', 'completed'),
      ]);

      const totalRevenue = (revenueData || []).reduce((s: number, p: any) => s + (p.amount || 0), 0);

      setStats({
        total_jobs: jobCount || 0,
        pending_jobs: 0,
        total_users: userCount || 0,
        total_companies: companyCount || 0,
        total_revenue: totalRevenue,
        total_blog_posts: blogCount || 0,
        featured_jobs: featuredCount || 0,
        active_subscriptions: subCount || 0,
        total_applications: appCount || 0,
        new_signups_today: signupCount || 0,
      });
      setRecentJobs(jobsData || []);
      setRecentPayments(paymentsData || []);
      setLoading(false);
    };
    loadDashboard();
  }, []);

  const statCards = [
    { label: 'Total Jobs', value: stats.total_jobs, icon: Briefcase, color: '#006A4E', href: '/admin/jobs' },
    { label: 'Featured Jobs', value: stats.featured_jobs, icon: Star, color: '#E67E22', href: '/admin/jobs' },
    { label: 'Blog Posts', value: stats.total_blog_posts, icon: Newspaper, color: '#3498DB', href: '/admin/blog' },
    { label: 'Companies', value: stats.total_companies, icon: Building2, color: '#8E44AD', href: '/admin/companies' },
    { label: 'Active Subscriptions', value: stats.active_subscriptions, icon: TrendingUp, color: '#17A589', href: '/admin/subscriptions' },
    { label: 'Total Revenue (৳)', value: stats.total_revenue.toLocaleString(), icon: CreditCard, color: '#F42A41', href: '/admin/payments' },
    { label: 'Total Users', value: stats.total_users, icon: Users, color: '#2563EB', href: '/admin/users' },
    { label: 'Total Applications', value: stats.total_applications, icon: FileText, color: '#7C3AED', href: '/admin/jobs' },
    { label: 'New Signups Today', value: stats.new_signups_today, icon: Users, color: '#D97706', href: '/admin/users' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back!</h1>
          <p className="text-gray-500 text-sm mt-1">
            {admin?.user.email} · <span className="text-[#006A4E] font-semibold capitalize">{admin?.role}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/jobs/new">
            <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
              <Plus className="w-4 h-4" /> Post Job
            </Button>
          </Link>
          <Link href="/admin/blog/new">
            <Button variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> New Post
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: card.color + '18' }}
                  >
                    <Icon className="w-5 h-5" style={{ color: card.color }} />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-gray-400" />
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-extrabold text-gray-900 dark:text-white">
                    {loading ? '—' : card.value}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Recent Jobs</h2>
            <Link href="/admin/jobs">
              <Button variant="ghost" size="sm" className="text-[#006A4E] gap-1 text-xs">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
              ))
            ) : recentJobs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No jobs yet</p>
            ) : (
              recentJobs.map((job) => (
                <div key={job.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-[#006A4E]/10 flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4 text-[#006A4E]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{job.title_en}</p>
                    <p className="text-xs text-gray-500 truncate">{job.org_name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {job.is_featured && <Star className="w-3.5 h-3.5 text-yellow-500" />}
                    <Link href={`/admin/jobs/${job.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-[#006A4E]">Edit</Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Recent Payments</h2>
            <Link href="/admin/payments">
              <Button variant="ghost" size="sm" className="text-[#006A4E] gap-1 text-xs">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
              ))
            ) : recentPayments.length === 0 ? (
              <div className="text-center py-6">
                <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No payments yet</p>
              </div>
            ) : (
              recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    payment.status === 'completed' ? 'bg-green-100' : payment.status === 'failed' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    {payment.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : payment.status === 'failed' ? (
                      <XCircle className="w-4 h-4 text-red-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-yellow-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{payment.payer_name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{new Date(payment.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-sm text-[#006A4E]">৳{payment.amount.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Post New Job', href: '/admin/jobs/new', icon: Plus, color: '#006A4E' },
            { label: 'Write Blog Post', href: '/admin/blog/new', icon: Newspaper, color: '#3498DB' },
            { label: 'Add Company', href: '/admin/companies', icon: Building2, color: '#8E44AD' },
            { label: 'Site Settings', href: '/admin/settings', icon: CreditCard, color: '#E67E22' },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href}>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-[#006A4E] hover:shadow-sm transition-all cursor-pointer text-center">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: action.color + '15' }}>
                    <Icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{action.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
