'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, CheckCircle, XCircle, Clock, ChevronLeft, ChevronRight, CreditCard } from 'lucide-react';

interface Payment {
  id: string;
  payer_name: string;
  payer_phone: string;
  amount: number;
  method: string;
  status: 'completed' | 'pending' | 'failed';
  transaction_id: string;
  created_at: string;
}

const statusConfig = {
  completed: { label: 'Completed', icon: CheckCircle, cls: 'bg-green-100 text-green-700' },
  pending: { label: 'Pending', icon: Clock, cls: 'bg-yellow-100 text-yellow-700' },
  failed: { label: 'Failed', icon: XCircle, cls: 'bg-red-100 text-red-700' },
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const PER_PAGE = 15;

  const load = async () => {
    setLoading(true);
    let q = supabase.from('payments').select('*', { count: 'exact' });
    if (search) q = q.ilike('payer_name', `%${search}%`);
    if (filterStatus) q = q.eq('status', filterStatus);
    q = q.order('created_at', { ascending: false }).range((page-1)*PER_PAGE, page*PER_PAGE-1);
    const { data, count } = await q;
    setPayments(data || []);
    setTotal(count || 0);
    const { data: rev } = await supabase.from('payments').select('amount').eq('status', 'completed');
    setTotalRevenue((rev || []).reduce((s, p) => s + (p.amount || 0), 0));
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, filterStatus, page]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('payments').update({ status }).eq('id', id);
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: status as Payment['status'] } : p));
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
          <p className="text-gray-500 text-sm mt-1">{total} transactions</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center gap-3">
          <CreditCard className="w-5 h-5 text-[#006A4E]" />
          <div>
            <p className="text-xs text-gray-500">Total Revenue</p>
            <p className="text-lg font-bold text-[#006A4E]">৳{totalRevenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input placeholder="Search by payer name..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 focus-visible:ring-[#006A4E]" />
        </div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
          <option value="">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Payer</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Method</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Transaction ID</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}>{Array(7).fill(0).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /></td>)}</tr>
              )) : payments.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No payments found</td></tr>
              ) : payments.map(payment => {
                const s = statusConfig[payment.status] || statusConfig.pending;
                const Icon = s.icon;
                return (
                  <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{payment.payer_name || 'Unknown'}</p>
                      {payment.payer_phone && <p className="text-xs text-gray-400">{payment.payer_phone}</p>}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell font-bold text-[#006A4E]">৳{payment.amount?.toLocaleString()}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-500">{payment.method || '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-400 font-mono text-xs">{payment.transaction_id || '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">
                      {new Date(payment.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${s.cls}`}>
                        <Icon className="w-3 h-3" /> {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <select value={payment.status} onChange={e => updateStatus(payment.id, e.target.value)}
                          className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 bg-transparent focus:outline-none focus:ring-1 focus:ring-[#006A4E]">
                          <option value="completed">Mark Completed</option>
                          <option value="pending">Mark Pending</option>
                          <option value="failed">Mark Failed</option>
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
