'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Shield, Search, ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  User, Clock, Filter,
} from 'lucide-react';

interface AuditLog {
  id: string;
  admin_id: string;
  target_type: string | null;
  target_id: string | null;
  action: string;
  changes: Record<string, unknown> | null;
  created_at: string;
  admin_email?: string;
}

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-green-100 text-green-700',
  update: 'bg-blue-100 text-blue-700',
  delete: 'bg-red-100 text-red-700',
  suspend: 'bg-orange-100 text-orange-700',
  activate: 'bg-emerald-100 text-emerald-700',
  impersonate: 'bg-purple-100 text-purple-700',
  login: 'bg-gray-100 text-gray-700',
  assign: 'bg-teal-100 text-teal-700',
  override: 'bg-yellow-100 text-yellow-700',
};

const PER_PAGE = 20;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actions, setActions] = useState<string[]>([]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('audit_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);

      if (actionFilter) query = query.eq('action', actionFilter);

      const { data, count, error } = await query;
      if (error) throw error;

      // Enrich with profile emails
      const logs = data || [];
      const adminIds = Array.from(new Set(logs.map((l: AuditLog) => l.admin_id).filter(Boolean)));
      let emailMap: Record<string, string> = {};
      if (adminIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', adminIds as string[]);
        (profiles || []).forEach((p: any) => { emailMap[p.id] = p.full_name || p.id; });
      }

      const enriched = logs.map((l: AuditLog) => ({
        ...l,
        admin_email: emailMap[l.admin_id] || l.admin_id?.slice(0, 8) + '...',
      }));

      // Apply search filter client-side (email/action)
      const filtered = search
        ? enriched.filter(l =>
            l.admin_email?.toLowerCase().includes(search.toLowerCase()) ||
            l.action?.toLowerCase().includes(search.toLowerCase()) ||
            l.target_type?.toLowerCase().includes(search.toLowerCase())
          )
        : enriched;

      setLogs(filtered);
      setTotal(search ? filtered.length : (count || 0));
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadActions = async () => {
    const { data } = await supabase.from('audit_logs').select('action');
    if (data) {
      setActions(Array.from(new Set(data.map((d: any) => d.action))).filter(Boolean) as string[]);
    }
  };

  useEffect(() => { loadActions(); }, []);
  useEffect(() => { loadLogs(); }, [page, actionFilter, search]);

  const totalPages = Math.ceil(total / PER_PAGE);

  const getActionColor = (action: string) => {
    const key = Object.keys(ACTION_COLORS).find(k => action?.toLowerCase().includes(k));
    return key ? ACTION_COLORS[key] : 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-[#006A4E]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Log</h1>
            <p className="text-sm text-gray-500">{total} entries — immutable record of all admin actions</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search admin, action, target..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 focus-visible:ring-[#006A4E]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={actionFilter}
            onChange={e => { setActionFilter(e.target.value); setPage(1); }}
            className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
          >
            <option value="">All Actions</option>
            {actions.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Time</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Admin</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Action</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Target Type</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Target ID</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                Array(8).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(6).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <Shield className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 font-medium">No audit logs yet</p>
                    <p className="text-xs text-gray-400 mt-1">Admin actions will appear here</p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <>
                    <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span className="text-xs">
                            {new Date(log.created_at).toLocaleString('en-GB', {
                              day: '2-digit', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-[#006A4E]/10 flex items-center justify-center">
                            <User className="w-3 h-3 text-[#006A4E]" />
                          </div>
                          <span className="text-gray-700 dark:text-gray-300 font-medium text-xs">{log.admin_email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-gray-600 dark:text-gray-400 text-xs">{log.target_type || '—'}</span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-gray-500 text-xs font-mono">
                          {log.target_id ? log.target_id.slice(0, 8) + '...' : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {log.changes ? (
                          <button
                            onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                            className="flex items-center gap-1 text-xs text-[#006A4E] hover:text-[#005040] font-medium"
                          >
                            View
                            {expandedId === log.id ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                    {expandedId === log.id && log.changes && (
                      <tr key={`${log.id}-detail`} className="bg-gray-50 dark:bg-gray-800/30">
                        <td colSpan={6} className="px-4 py-3">
                          <pre className="text-xs text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 overflow-x-auto">
                            {JSON.stringify(log.changes, null, 2)}
                          </pre>
                        </td>
                      </tr>
                    )}
                  </>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
        <p className="text-sm text-yellow-800 dark:text-yellow-300 font-medium">
          This log is read-only and cannot be edited or deleted by anyone, including super admins.
        </p>
      </div>
    </div>
  );
}
