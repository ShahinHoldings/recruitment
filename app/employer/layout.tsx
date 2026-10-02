'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Loader2, LayoutDashboard, Building2, Briefcase, Users, Settings, LogOut, ChevronRight, Plus, Menu, X, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import type { Company } from '@/components/employer/types';

const navItems = [
  { href: '/employer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employer/profile', label: 'Company Profile', icon: Building2 },
  { href: '/employer/jobs', label: 'Manage Jobs', icon: Briefcase },
  { href: '/employer/blue-collar', label: 'Blue-collar Workers', icon: Users },
  { href: '/employer/post-job', label: 'Post a Job', icon: Plus },
  { href: '/employer/settings', label: 'Settings', icon: Settings },
];

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<Company | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserEmail(user.email || '');

      const [{ data: prof }, { data: comp }, { data: adminRow }] = await Promise.all([
        supabase.from('profiles').select('account_type').eq('id', user.id).maybeSingle(),
        supabase.from('companies').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('admin_users').select('role').eq('user_id', user.id).maybeSingle(),
      ]);

      if (prof?.account_type !== 'employer' && !adminRow) {
        router.push('/dashboard');
        return;
      }

      setCompany(comp as Company | null);
      setIsAdmin(!!adminRow);
      setLoading(false);
    };
    check();
  }, [router, pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#F42A41]" />
        </div>
        <Footer />
      </div>
    );
  }

  const initials = company?.name
    ? company.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : userEmail.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Mobile nav toggle */}
      <div className="lg:hidden sticky top-16 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setMobileOpen(o => !o)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <span className="font-semibold text-sm text-gray-700 dark:text-gray-300">Employer Panel</span>
        {isAdmin && (
          <Link href="/admin" className="ml-auto">
            <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-[#F42A41] px-2 py-1 rounded-full font-semibold">
              <ShieldCheck className="w-3 h-3" /> Admin
            </span>
          </Link>
        )}
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col w-64 shrink-0 gap-4 fixed lg:static inset-0 top-28 lg:top-auto z-20 bg-[#F8F9FA] dark:bg-gray-950 lg:bg-transparent p-4 lg:p-0 overflow-y-auto`}>
            {/* Profile card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-red-100 dark:border-gray-700 p-5 text-center">
              <div className="w-16 h-16 rounded-xl overflow-hidden mx-auto mb-3 bg-[#F42A41] flex items-center justify-center">
                {company?.logo_url ? (
                  <img src={company.logo_url} alt={company.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xl font-bold">{initials}</span>
                )}
              </div>
              <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{company?.name || 'Your Company'}</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{userEmail}</p>
              {company?.is_verified && (
                <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold mt-1.5">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              )}
              {!company && (
                <p className="text-xs text-[#F42A41] font-medium mt-1.5">Setup profile first</p>
              )}
            </div>

            {/* Nav */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== '/employer/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm border-l-2 transition-colors"
                    style={active
                      ? { borderLeftColor: '#F42A41', color: '#F42A41', backgroundColor: 'rgba(244,42,65,0.05)', fontWeight: 600 }
                      : { borderLeftColor: 'transparent', color: undefined }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                    <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                  </Link>
                );
              })}
            </div>

            {isAdmin && (
              <Link href="/admin">
                <Button className="w-full bg-[#F42A41] hover:bg-red-700 text-white border-0 gap-2" size="sm">
                  <ShieldCheck className="w-4 h-4" /> Admin Panel
                </Button>
              </Link>
            )}

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </aside>

          {/* Mobile overlay */}
          {mobileOpen && (
            <div className="fixed inset-0 bg-black/20 z-10 lg:hidden" onClick={() => setMobileOpen(false)} />
          )}

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
