'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Menu, X, Search, LogIn, Briefcase, LayoutDashboard,
  ShieldCheck, LogOut, ChevronDown, Sparkles, Bell,
} from 'lucide-react';

const navLinks = [
  { href: '/jobs', label_en: 'All Jobs', label_bn: 'সকল চাকরি', icon: Briefcase },
  { href: '/category/govt-jobs', label_en: 'Govt Jobs', label_bn: 'সরকারি চাকরি' },
  { href: '/category/bank-jobs', label_en: 'Bank Jobs', label_bn: 'ব্যাংক চাকরি' },
  { href: '/category/ngo-jobs', label_en: 'NGO Jobs', label_bn: 'এনজিও চাকরি' },
  { href: '/jobs-news', label_en: 'Job News', label_bn: 'চাকরির সংবাদ' },
  { href: '/employers', label_en: 'Know the Employers', label_bn: 'নিয়োগকর্তা সম্পর্কে' },
  { href: '/about', label_en: 'About', label_bn: 'আমাদের সম্পর্কে' },
  { href: '/contact', label_en: 'Contact', label_bn: 'যোগাযোগ' },
];

interface AuthState {
  email: string;
  initials: string;
  isAdmin: boolean;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { lang, toggleLang, t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadAuth = async (userId: string, email: string) => {
      const [adminRes, notifRes] = await Promise.all([
        supabase.from('admin_users').select('role').eq('user_id', userId).maybeSingle(),
        supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('is_read', false),
      ]);
      if (cancelled) return;
      const initials = email.slice(0, 2).toUpperCase();
      setAuth({ email, initials, isAdmin: !!adminRes.data });
      setUnreadCount(notifRes.count || 0);
      setAuthReady(true);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      if (session?.user) {
        loadAuth(session.user.id, session.user.email || '');
      } else {
        setAuth(null);
        setUnreadCount(0);
        setAuthReady(true);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAuth(null);
    router.push('/');
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg shadow-gray-900/5' : 'bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800'}`} role="banner">
      {/* Skip to content link for accessibility */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#006A4E] focus:text-white focus:rounded">
        Skip to main content
      </a>
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-[#006A4E] via-[#00A86B] to-[#F42A41]" />

      {/* Announcement bar */}
      <div className="bg-gradient-to-r from-[#006A4E] to-[#005040] text-white text-xs py-2 px-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3 h-3 text-yellow-300" />
          <span className={lang === 'bn' ? 'font-bengali' : ''}>
            {t("Bangladesh's #1 Job Portal", 'বাংলাদেশের #১ চাকরি পোর্টাল')}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {!authReady ? (
            <div className="w-20 h-4 bg-white/20 rounded animate-pulse" />
          ) : !auth ? (
            <Link href="/register" prefetch={true} className="hover:underline font-medium">
              {t('Register Free', 'বিনামূল্যে নিবন্ধন')}
            </Link>
          ) : null}
          <Link href="/post-job" className="hidden sm:inline-flex items-center gap-1 hover:underline font-medium">
            <Briefcase className="w-3 h-3" />
            {t('Post a Job', 'চাকরি পোস্ট করুন')}
          </Link>
        </div>
      </div>

      {/* Main nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="recruitment.bd - Home">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006A4E] to-[#004D38] flex items-center justify-center shadow-lg shadow-[#006A4E]/20 group-hover:scale-105 transition-transform">
                <span className="text-white font-bold text-sm">RBD</span>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#F42A41] rounded-full border-2 border-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-[#006A4E] font-bold text-xl leading-none">recruitment</span>
              <span className="text-[#F42A41] font-bold text-xl leading-none">.bd</span>
            </div>
          </Link>

          {/* Search bar (desktop) */}
          <div className="hidden md:flex flex-1 max-w-lg mx-4">
            <div className="relative w-full group">
              <div className="absolute inset-0 bg-gradient-to-r from-[#006A4E]/20 to-[#F42A41]/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="relative flex items-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 group-focus-within:border-[#006A4E] group-focus-within:ring-2 group-focus-within:ring-[#006A4E]/20 transition-all">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <form onSubmit={(e) => { e.preventDefault(); if (searchQuery.trim()) window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`; }} className="flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('Search jobs, companies, keywords...', 'চাকরি, প্রতিষ্ঠান খুঁজুন...')}
                    className={`w-full pl-11 pr-4 py-2.5 text-sm bg-transparent focus:outline-none ${lang === 'bn' ? 'font-bengali' : ''}`}
                    aria-label={t('Search jobs, companies, keywords...', 'চাকরি, প্রতিষ্ঠান খুঁজুন...')}
                  />
                </form>
                <div className="hidden sm:flex items-center gap-1 pr-3 text-xs text-gray-400">
                  <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[10px] font-medium">⌘</kbd>
                  <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[10px] font-medium">K</kbd>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={`relative px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-[#006A4E] dark:hover:text-[#00A86B] rounded-lg transition-colors group ${lang === 'bn' ? 'font-bengali' : ''}`}
              >
                {lang === 'en' ? link.label_en : link.label_bn}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-[#006A4E] rounded-full group-hover:w-3/4 transition-all duration-200" />
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Lang toggle */}
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border-2 border-[#006A4E] text-[#006A4E] rounded-full hover:bg-[#006A4E] hover:text-white transition-all duration-200"
              aria-label={lang === 'en' ? 'Switch to Bengali' : 'Switch to English'}
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            {/* Notification bell */}
            {authReady && auth && (
              <Link href="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:text-[#006A4E] hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label={t('Notifications', 'বিজ্ঞপ্তি')}>
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-[#F42A41] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {!authReady ? (
              <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
            ) : auth ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 focus:outline-none group">
                    <div className={`relative w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg ${auth.isAdmin ? 'bg-gradient-to-br from-[#F42A41] to-[#C42A39] shadow-[#F42A41]/30' : 'bg-gradient-to-br from-[#006A4E] to-[#004D38] shadow-[#006A4E]/30'} group-hover:scale-105 transition-transform`}>
                      {auth.initials}
                    </div>
                    {auth.isAdmin && (
                      <span className="hidden md:flex items-center gap-1 text-xs font-semibold text-[#F42A41] bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-800">
                        <ShieldCheck className="w-3 h-3" />
                        Admin
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  <div className="px-3 py-2.5 mb-1 bg-gradient-to-r from-[#006A4E]/10 to-transparent rounded-lg">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{auth.email}</p>
                    {auth.isAdmin && (
                      <p className="text-xs text-[#F42A41] font-medium flex items-center gap-1 mt-0.5">
                        <ShieldCheck className="w-3 h-3" /> Super Admin
                      </p>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {auth.isAdmin && (
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                      <Link href="/admin" className="flex items-center gap-2 text-[#F42A41] font-semibold">
                        <ShieldCheck className="w-4 h-4" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                    <Link href="/dashboard" className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      {t('Dashboard', 'ড্যাশবোর্ড')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="flex items-center gap-2 cursor-pointer text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <LogOut className="w-4 h-4" />
                    {t('Sign Out', 'সাইন আউট')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login" prefetch={true} className="hidden sm:flex">
                <Button variant="outline" size="sm" className="gap-2 border-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E] hover:text-white font-semibold">
                  <LogIn className="w-4 h-4" />
                  <span className={`hidden md:inline ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Login', 'লগইন')}
                  </span>
                </Button>
              </Link>
            )}

            {/* Post job CTA */}
            <Link href="/post-job" prefetch={true} className="hidden sm:flex">
              <Button size="sm" className="gap-2 bg-gradient-to-r from-[#F42A41] to-[#C42A39] hover:from-[#D42A39] hover:to-[#A42A39] text-white border-0 shadow-lg shadow-[#F42A41]/30 font-semibold">
                <Briefcase className="w-4 h-4" />
                <span className={`hidden md:inline ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Post Job', 'চাকরি দিন')}
                </span>
              </Button>
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-4 space-y-2 animate-in slide-in-from-top-5 duration-200">
          {/* Mobile search */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <form onSubmit={(e) => { e.preventDefault(); if (searchQuery.trim()) { window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`; setOpen(false); } }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search jobs...', 'চাকরি খুঁজুন...')}
                className={`w-full pl-11 pr-4 py-3 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#006A4E] ${lang === 'bn' ? 'font-bengali' : ''}`}
              />
            </form>
          </div>

          {/* Nav links */}
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-[#006A4E] hover:bg-[#006A4E]/5 rounded-xl transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}
              >
                {lang === 'en' ? link.label_en : link.label_bn}
              </Link>
            ))}
          </div>

          <div className="pt-3 mt-3 flex flex-col gap-2 border-t border-gray-100 dark:border-gray-800">
            {auth ? (
              <>
                {auth.isAdmin && (
                  <Link href="/admin" onClick={() => setOpen(false)}>
                    <Button size="sm" className="w-full bg-gradient-to-r from-[#F42A41] to-[#C42A39] hover:from-[#D42A39] hover:to-[#A42A39] text-white border-0 gap-2 font-semibold">
                      <ShieldCheck className="w-4 h-4" /> Admin Panel
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard" onClick={() => setOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full gap-2 border-2">
                    <LayoutDashboard className="w-4 h-4" /> {t('Dashboard', 'ড্যাশবোর্ড')}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full gap-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut className="w-4 h-4" /> {t('Sign Out', 'সাইন আউট')}
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full border-2 font-semibold">{t('Login', 'লগইন')}</Button>
                </Link>
                <Link href="/post-job" className="flex-1" onClick={() => setOpen(false)}>
                  <Button size="sm" className="w-full bg-gradient-to-r from-[#F42A41] to-[#C42A39] hover:from-[#D42A39] hover:to-[#A42A39] text-white border-0 font-semibold">
                    {t('Post Job', 'চাকরি দিন')}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
