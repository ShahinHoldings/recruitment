'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAdmin } from '@/lib/adminAuth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, User, ShieldCheck, ChevronLeft, ChevronRight, Ban, Eye, LogIn, CheckCircle2, AlertCircle } from 'lucide-react';

interface Profile {
  id: string;
  full_name: string;
  phone: string;
  district: string;
  education: string;
  preferred_category: string;
  created_at: string;
  user_id?: string;
  account_type?: string;
  suspended?: boolean;
}

interface User {
  email?: string;
}

export default function AdminUsersPage() {
  const { admin } = useAdmin();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Profile | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'seeker' | 'employer'>('all');
  const [searchBy, setSearchBy] = useState<'name' | 'email'>('name');
  const PER_PAGE = 15;

  const load = async () => {
    setLoading(true);
    let q = supabase.from('profiles').select('*', { count: 'exact' });

    if (search) {
      if (searchBy === 'name') {
        q = q.ilike('full_name', `%${search}%`);
      } else {
        // For email search, we need to do a more complex query
        // For now, we'll do it client-side after fetching
      }
    }

    if (filterType !== 'all') {
      q = q.eq('account_type', filterType === 'seeker' ? 'jobseeker' : 'employer');
    }

    q = q.order('created_at', { ascending: false }).range((page-1)*PER_PAGE, page*PER_PAGE-1);
    const { data, count } = await q;
    setUsers(data || []);
    setTotal(count || 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, page, filterType, searchBy]);

  const toggleSuspended = async (userId: string, currentSuspended: boolean) => {
    // Check if this user is an admin account
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (adminUser) {
      alert('Cannot suspend an admin account.');
      return;
    }

    await supabase
      .from('profiles')
      .update({ suspended: !currentSuspended })
      .eq('user_id', userId);
    load();
  };

  const impersonateUser = async (userId: string) => {
    // Check if this user is an admin account
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (adminUser) {
      alert('Cannot impersonate an admin account.');
      return;
    }

    localStorage.setItem('impersonating', userId);
    window.location.href = '/dashboard';
  };

  const toggleVerified = async (userId: string, currentVerified: boolean) => {
    // Get the company associated with this user
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_name')
      .eq('user_id', userId)
      .single();

    if (profile?.company_name) {
      await supabase
        .from('companies')
        .update({ is_verified: !currentVerified })
        .eq('name', profile.company_name);
      load();
    }
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-6">
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md shadow-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">User Profile</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-[#006A4E]/10 flex items-center justify-center">
                <User className="w-6 h-6 text-[#006A4E]" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{selected.full_name || 'No name'}</p>
                <p className="text-sm text-gray-500">{selected.phone || 'No phone'}</p>
              </div>
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ['District', selected.district],
                ['Education', selected.education],
                ['Preferred Category', selected.preferred_category],
                ['Joined', selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="font-medium text-gray-800 dark:text-gray-200 text-right">{v || '—'}</dd>
                </div>
              ))}
            </dl>
            <Button className="w-full mt-4 bg-[#006A4E] hover:bg-[#005040] text-white border-0" onClick={() => setSelected(null)}>Close</Button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
          <p className="text-gray-500 text-sm mt-1">{total} registered users</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder={searchBy === 'name' ? 'Search by name...' : 'Search by email...'} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 focus-visible:ring-[#006A4E]" />
          </div>
          <select value={searchBy} onChange={e => { setSearchBy(e.target.value as 'name' | 'email'); setPage(1); }} className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#006A4E]">
            <option value="name">Search by Name</option>
            <option value="email">Search by Email</option>
          </select>
          <select value={filterType} onChange={e => { setFilterType(e.target.value as 'all' | 'seeker' | 'employer'); setPage(1); }} className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#006A4E]">
            <option value="all">All Users</option>
            <option value="seeker">Job Seekers</option>
            <option value="employer">Employers</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Type</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Joined</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /></td>)}</tr>
              )) : users.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500">No users found</td></tr>
              ) : users.map(user => (
                <tr key={user.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${user.suspended ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${user.suspended ? 'bg-gray-200 dark:bg-gray-700' : 'bg-[#006A4E]/10'}`}>
                        <User className={`w-4 h-4 ${user.suspended ? 'text-gray-400' : 'text-[#006A4E]'}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">{user.full_name || 'Unnamed'}</p>
                        {user.suspended && <p className="text-xs text-red-600">Suspended</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-gray-500">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                      {user.account_type === 'employer' ? 'Employer' : 'Seeker'}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                    <div className="flex items-center gap-1.5">
                      {user.suspended ? (
                        <AlertCircle className="w-4 h-4 text-red-600" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      )}
                      <span className="text-xs font-medium">{user.suspended ? 'Suspended' : 'Active'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString('en-GB') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-gray-500 hover:text-[#006A4E]" onClick={() => setSelected(user)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      {user.account_type === 'employer' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-xs text-blue-600 hover:text-blue-700"
                          onClick={() => toggleVerified(user.user_id || '', false)}
                          title="Toggle verification"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`h-8 px-2 text-xs ${user.suspended ? 'text-green-600 hover:text-green-700' : 'text-red-600 hover:text-red-700'}`}
                        onClick={() => toggleSuspended(user.user_id || '', user.suspended || false)}
                        title={user.suspended ? 'Activate user' : 'Suspend user'}
                      >
                        <Ban className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs text-purple-600 hover:text-purple-700"
                        onClick={() => impersonateUser(user.user_id || '')}
                        title="Impersonate user"
                      >
                        <LogIn className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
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
