'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, CheckCircle, XCircle, Clock, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react';

interface Subscription {
  id: string;
  user_id: string;
  package_id: string;
  company_name: string;
  plan_name: string;
  status: 'active' | 'expired' | 'cancelled';
  start_date: string;
  end_date: string;
  jobs_used: number;
  created_at: string;
}

const statusConfig = {
  active: { label: 'Active', icon: CheckCircle, cls: 'bg-green-100 text-green-700' },
  expired: { label: 'Expired', icon: Clock, cls: 'bg-gray-100 text-gray-500' },
  cancelled: { label: 'Cancelled', icon: XCircle, cls: 'bg-red-100 text-red-600' },
};

export default function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const PER_PAGE = 15;

  const load = async () => {
    setLoading(true);
    let q = supabase.from('subscriptions').select('*', { count: 'exact' });
    if (filterStatus) q = q.eq('status', filterStatus);
    q = q.order('created_at', { ascending: false }).range((page-1)*PER_PAGE, page*PER_PAGE-1);
    const { data, count } = await q;
    setSubs(data || []);
    setTotal(count || 0);
    const { count: ac } = await supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active');
    setActiveCount(ac || 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filterStatus, page]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('subscriptions').update({ status }).eq('id', id);
    setSubs(prev => prev.map(s => s.id === id ? { ...s, status: status as Subscription['status'] } : s));
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subscriptions</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total subscriptions</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-[#006A4E]" />
          <div>
            <p className="text-xs text-gray-500">Active Subscriptions</p>
            <p className="text-lg font-bold text-[#006A4E]">{activeCount}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Company</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Plan</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Start</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Expires</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Jobs Used</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}>{Array(7).fill(0).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /></td>)}</tr>
              )) : subs.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No subscriptions found</td></tr>
              ) : subs.map(sub => {
                const s = statusConfig[sub.status] || statusConfig.expired;
                const Icon = s.icon;
                return (
                  <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{sub.company_name || '—'}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-gray-600 dark:text-gray-300">{sub.plan_name || '—'}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                      {sub.start_date ? new Date(sub.start_date).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">
                      {sub.end_date ? new Date(sub.end_date).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{sub.jobs_used ?? 0}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${s.cls}`}>
                        <Icon className="w-3 h-3" /> {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <select value={sub.status} onChange={e => updateStatus(sub.id, e.target.value)}
                          className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 bg-transparent focus:outline-none focus:ring-1 focus:ring-[#006A4E]">
                          <option value="active">Set Active</option>
                          <option value="expired">Set Expired</option>
                          <option value="cancelled">Set Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm text-gray-500">Showing {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, total)} of {total}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}><ChevronLeft className="w-4 h-4" /></Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
