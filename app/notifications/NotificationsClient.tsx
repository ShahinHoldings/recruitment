'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Bell, CheckCircle, AlertCircle, Info, MessageSquare, CheckCheck,
  ChevronRight, Clock,
} from 'lucide-react';

interface Notification {
  id: string;
  user_id: string;
  type: 'job_applied' | 'job_posted' | 'message' | 'update' | 'alert';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  link?: string;
  data?: Record<string, unknown>;
}

export default function NotificationsClient({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const { lang, t } = useLanguage();

  const loadNotifications = async () => {
    setLoading(true);
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (filter === 'unread') query = query.eq('is_read', false);
    const { data, error } = await query;
    if (!error && data) setNotifications(data);
    setLoading(false);
  };

  useEffect(() => { loadNotifications(); }, [filter, userId]);

  const markAsRead = async (notifId: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
    loadNotifications();
  };

  const markAllAsRead = async () => {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
    loadNotifications();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'job_applied': return <CheckCircle className="w-5 h-5 text-[#006A4E]" />;
      case 'job_posted': return <AlertCircle className="w-5 h-5 text-[#F42A41]" />;
      case 'message': return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'update': return <Info className="w-5 h-5 text-teal-500" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  const timeAgo = (date: string) => {
    const secs = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (secs < 60) return t('just now', 'এখনই');
    if (secs < 3600) return `${Math.floor(secs / 60)}${t('m ago', 'মি আগে')}`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}${t('h ago', 'ঘ আগে')}`;
    if (secs < 604800) return `${Math.floor(secs / 86400)}${t('d ago', 'দিন আগে')}`;
    return new Date(date).toLocaleDateString('en-GB');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center">
                <Bell className="w-6 h-6 text-[#006A4E]" />
              </div>
              <div>
                <h1 className={`text-3xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Notifications', 'বিজ্ঞপ্তি')}
                </h1>
                <p className={`text-sm text-gray-600 dark:text-gray-400 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {unreadCount > 0 ? t(`${unreadCount} unread`, `${unreadCount} অপঠিত`) : t('All caught up', 'সব আপডেট')}
                </p>
              </div>
            </div>
            {unreadCount > 0 && (
              <Button onClick={markAllAsRead} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 rounded-lg gap-2">
                <CheckCheck className="w-4 h-4" />
                {t('Mark all read', 'সব পড়া চিহ্নিত করুন')}
              </Button>
            )}
          </div>
          <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
            {(['all', 'unread'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-3 font-semibold text-sm border-b-2 transition-colors relative ${filter === f ? 'border-[#006A4E] text-[#006A4E]' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'}`}>
                {f === 'all' ? t('All', 'সব') : t('Unread', 'অপঠিত')}
                {f === 'unread' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-2 w-5 h-5 bg-[#F42A41] text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {loading ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 animate-pulse" />
            ))
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className={`text-lg font-semibold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('No notifications', 'কোনো বিজ্ঞপ্তি নেই')}
              </h3>
            </div>
          ) : notifications.map(notif => (
            <div key={notif.id} className={`group relative bg-white dark:bg-gray-900 rounded-2xl border transition-all duration-200 ${notif.is_read ? 'border-gray-200 dark:border-gray-800' : 'border-l-4 border-l-[#006A4E] border-gray-200 dark:border-gray-800'} hover:shadow-md overflow-hidden`}>
              <div className="flex items-start gap-4 p-4 sm:p-5">
                <div className="flex-shrink-0 mt-0.5">{getIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`font-semibold text-gray-900 dark:text-white line-clamp-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>{notif.title}</h3>
                    {!notif.is_read && <span className="flex-shrink-0 w-2.5 h-2.5 rounded-full bg-[#006A4E] mt-1" />}
                  </div>
                  <p className={`text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>{notif.message}</p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />{timeAgo(notif.created_at)}
                    </div>
                    {notif.link && (
                      <Link href={notif.link} className="text-xs font-semibold text-[#006A4E] hover:text-[#005040] flex items-center gap-1">
                        {t('View', 'দেখুন')}<ChevronRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
                {!notif.is_read && (
                  <button onClick={() => markAsRead(notif.id)}
                    className="flex-shrink-0 p-2 text-gray-400 hover:text-[#006A4E] hover:bg-[#006A4E]/5 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    aria-label={t('Mark as read', 'পড়া চিহ্নিত করুন')}>
                    <CheckCircle className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
